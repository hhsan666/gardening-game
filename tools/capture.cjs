// The screenshot script: plays a spring, a summer and an autumn of Underloam with ordinary
// keyboard and mouse input in headless Chromium (no network), and takes the four screenshots at
// moments normal play reaches. It reads the game's state only to pace itself (wait for Ottilie to
// finish a job, find a plot that is ripe); every change to the garden is a click or a key press.
//
//   node serve.ts &            (serves game/ on :8080)
//   node tools/capture.cjs [outDir]
//
// Writes 1-cover.jpg (summer day 8, watering), 2-autumn-frost.jpg (the frost choice), 3-autumn-results.jpg
// and 4-almanac.jpg (1024x640 JPEG).
const { chromium } = require('playwright');
const { installTextProbe, textIssues } = require('./text-overlap.cjs');
const fs = require('node:fs');
const path = require('node:path');

const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'screenshots';
const ORIGIN = 'http://localhost:8080';
const SEED = 226;
const PLOT_X = (i) => 84 + Math.floor(i / 4) * (4 * 64 + 44) + (i % 4) * 64 + 32;
const log = (...a) => console.log(...a);

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1024, height: 640 }, deviceScaleFactor: 1 });
  // no network beyond the local static server
  await context.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
  await installTextProbe(context); // every screenshot is checked for overlapping text first
  const page = await context.newPage();
  const problems = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`request failed: ${r.url()}`));

  const st = () => page.evaluate(() => {
    const a = window.underloam;
    const s = a.state;
    return {
      screen: a.screenName, busy: a.isBusy(), panel: a.panel(), day: s.day, season: s.season, minutes: s.minutes,
      can: s.can.water, coins: s.coins, seeds: s.seeds, basket: s.basket, selected: s.selectedSeed, butt: s.butt.water,
      plots: s.plots.map((p) => ({ plant: p.plant ? { id: p.plant.id, g: p.plant.growth, dead: !!p.plant.dead, pest: p.plant.aphids || p.plant.slug } : null, water: p.soil.water, grubs: p.soil.grubs })),
    };
  });
  const wait = (ms) => page.waitForTimeout(ms);
  let pace = 1;
  const setPace = async (x) => { await page.keyboard.press('-'); await page.waitForTimeout(80); pace = 1; while (pace < x) { await page.keyboard.press('='); await page.waitForTimeout(80); pace *= 2; } };
  const idle = async () => { for (let k = 0; k < 300; k += 1) { if (!(await page.evaluate(() => window.underloam.isBusy()))) return; await wait(40); } };
  const clickPlot = async (i, button = 'left') => { await page.mouse.click(PLOT_X(i), 330, { button }); await wait(60); await idle(); };
  const key = async (k, ms = 120) => { await page.keyboard.press(k); await wait(ms); };
  const clickButton = async (id) => {
    const r = await page.evaluate((bid) => window.underloam.findButton(bid), id);
    if (!r) return false;
    await page.mouse.click(r.x + r.w / 2, r.y + r.h / 2);
    await wait(90);
    return true;
  };
  const selectSeed = async (id) => {
    for (let k = 0; k < 40; k += 1) { if ((await st()).selected === id) return true; await key('Tab', 60); }
    return false;
  };
  const sow = async (i, id) => {
    const s = await st();
    if ((s.seeds[id] ?? 0) <= 0) { log(`  (no ${id} seed for plot ${i + 1})`); return; }
    if (s.plots[i].plant) await clickPlot(i, 'right');
    await selectSeed(id);
    await clickPlot(i);
  };
  const refillIfLow = async (need = 2) => { if ((await st()).can < need) { await key('r', 100); await idle(); } };
  const water = async (i, times = 1) => { for (let k = 0; k < times; k += 1) { await refillIfLow(1); await clickPlot(i); } };
  const buy = async (id, n = 1) => { await key('m', 150); for (let k = 0; k < n; k += 1) await clickButton(`buy:${id}`); await key('m', 150); };
  const sellAll = async (keep = {}) => {
    await key('m', 150);
    const s = await st();
    // sell the surplus only: what an open order still needs stays in the basket
    for (const [id, n] of Object.entries(s.basket)) {
      const k = keep[id] ?? 0;
      if (k === 0) { if (n > 0) await clickButton(`sellall:${id}`); continue; }
      for (let j = 0; j < n - k; j += 1) await clickButton(`sell1:${id}`);
    }
    await key('m', 150);
  };
  /** Pick what is ripe (but leave `keep` crops standing), clear what died, brush pests, then water
   *  every thirsty plot up to about 70% topsoil — twice on a hot day, as a careful gardener would. */
  const tend = async (skip = [], keep = []) => {
    let s = await st();
    for (let i = 0; i < 12; i += 1) {
      const p = s.plots[i].plant;
      if (!p || skip.includes(i)) continue;
      if (p.g >= 1 && keep.includes(p.id) && !p.dead && !p.pest) continue;
      if (p.dead || p.g >= 1 || p.pest) { await clickPlot(i); s = await st(); }
    }
    for (let i = 0; i < 12; i += 1) {
      if (skip.includes(i)) continue;
      s = await st();
      const p = s.plots[i];
      if (!p.plant || p.plant.dead || p.plant.g >= 1) continue; // a click on a ripe crop picks it
      if (p.water[0] / 12 < 0.5) await water(i, 2);
      else if (p.water[0] / 12 < 0.7) await water(i, 1);
    }
  };
  /** Sow again any plot of a plan that birds or drought emptied. */
  const replant = async (plan) => {
    const s = await st();
    for (const [id, i] of plan) {
      if (s.plots[i].plant && !s.plots[i].plant.dead) continue;
      if ((s.seeds[id] ?? 0) <= 0) await buy(id, 1);
      await sow(i, id);
      await water(i);
    }
  };
  const endDay = async (onChoice) => {
    await key('Enter', 250);
    if ((await st()).panel === 'choice') {
      if (onChoice) await onChoice();
      // the first option the garden can afford: 1, else 2, else leave it (3)
      for (const k of ['1', '2', '3']) { if ((await st()).panel !== 'choice') break; await key(k, 200); }
    }
    for (let k = 0; k < 100 && (await st()).screen !== 'night'; k += 1) await wait(50);
    await wait(Math.round(3200 / pace) + 250);
    await key('Enter', 400);
  };
  const shot = async (name) => {
    const t = await textIssues(page);
    log(`  text in ${name}: ${t.texts} visible, ${t.overlaps.length} overlapping, ${t.offCanvas.length} off screen, ${t.covered.length} under graphics`);
    for (const o of t.overlaps) problems.push(`text overlap in ${name}: "${o.a}" / "${o.b}" at ${o.at} (${o.size})`);
    for (const o of t.offCanvas) problems.push(`text off screen in ${name}: "${o.s}" ${o.box}`);
    for (const o of t.covered) log(`    under graphics: "${o.s}" at ${o.at}`);
    let q = 90;
    const file = path.join(OUT, name);
    for (;;) {
      await page.screenshot({ path: file, type: 'jpeg', quality: q });
      const size = fs.statSync(file).size;
      if (size <= 250 * 1024 || q <= 50) { log(`  shot ${name}: ${size} bytes at quality ${q}`); return; }
      q -= 5;
    }
  };

  await page.goto(`${ORIGIN}/?seed=${SEED}`);
  await wait(600);
  await key('Enter', 500);
  await setPace(4); // fast-forward the routine days; screenshots are taken at normal pace

  // ---- SPRING ---- quick crops for the orders, then the summer crops go in early (day 6)
  log('spring');
  await buy('radish', 4); await buy('loamberry', 1);
  await sow(0, 'lettuce'); await sow(1, 'spinach'); await sow(2, 'peas'); await sow(3, 'peas');
  for (const i of [4, 5, 6, 8, 9, 10, 11]) await sow(i, 'radish');
  await sow(7, 'loamberry'); // Underloam's own crop: it fruits on root tips down in the deep clay
  for (let i = 0; i < 12; i += 1) await water(i);
  await endDay();
  for (let d = 2; d <= 12; d += 1) {
    await tend();
    const s = await st();
    if (d >= 7 && d <= 9) await replant([['tomato', 4], ['basil', 5], ['marigold', 6], ['loamberry', 7], ['sunflower', 8], ['beans', 9], ['corn', 10], ['pumpkin', 11]]);
    if (d === 6) {
      await sellAll({ lettuce: 3, spinach: 4, peas: 8, radish: 6 });
      for (const [id, n] of [['tomato', 1], ['basil', 1], ['sunflower', 1], ['beans', 1], ['corn', 1], ['pumpkin', 1]]) await buy(id, n);
      const early = [['tomato', 4], ['basil', 5], ['marigold', 6], ['sunflower', 8], ['beans', 9], ['corn', 10], ['pumpkin', 11]];
      for (const [id, i] of early) await sow(i, id);
      for (const [, i] of early) await water(i);
    }
    if (d >= 9) await sellAll({ lettuce: 3, peas: 8, spinach: 4 });
    log(`  spring day ${s.day}: coins ${s.coins}, can ${s.can}`);
    await endDay();
  }
  // spring results: take the first upgrade
  for (let k = 0; k < 60 && (await st()).screen !== 'results'; k += 1) await wait(50);
  await wait(400);
  await key('1', 600);

  // ---- SUMMER ----
  log('summer');
  await tend();
  await sellAll({ basil: 4, tomato: 6 });
  for (const [id, n] of [['courgette', 1], ['cucumber', 1], ['aubergine', 1], ['beetroot', 1]]) await buy(id, n);
  await sow(0, 'courgette'); await sow(1, 'cucumber'); await sow(2, 'aubergine');
  await clickPlot(3, 'right');
  for (let i = 0; i < 12; i += 1) await water(i);
  await endDay();
  for (let d = 2; d <= 12; d += 1) {
    const s = await st();
    const neglect = d >= 9 && d <= 10 ? [1] : []; // a ripe cucumber left standing for the storm shot, picked after
    await tend(neglect, d <= 10 ? ['sunflower', 'corn', 'pumpkin', ...(d >= 6 && d <= 8 ? ['tomato', 'beans'] : [])] : []);
    if (d <= 5) await replant([['courgette', 0], ['cucumber', 1], ['aubergine', 2]]);
    if (d === 6) { await sow(3, 'beetroot'); await water(3); } // in season in summer, unlike radish
    if (d === 8) {
      // the cover: a sunny summer morning, the can arcing water onto the ripe tomato beside the basil
      await key('r', 100); await idle();
      await setPace(1);
      // walk right (D) until Ottilie stands just left of the tomato, then pour with Space
      await page.keyboard.down('d');
      for (let k = 0; k < 400; k += 1) { const x = await page.evaluate(() => window.underloam.state.player.x); if (x >= PLOT_X(4) - 76) break; await wait(8); }
      await page.keyboard.up('d');
      await page.mouse.move(PLOT_X(4), 330);
      await wait(150);
      // two pours soak the dry topsoil; the third is the one in the picture
      for (let k = 0; k < 2; k += 1) { await key(' ', 20); await idle(); }
      await key(' ', 20);
      for (let k = 0; k < 100; k += 1) { const pose = await page.evaluate(() => window.underloam.state.player.pose); if (pose === 'pour') break; await wait(20); }
      await wait(280);
      await shot('1-cover.jpg');
      await idle();
      await setPace(4);
    }
    if (d >= 9) await sellAll({ tomato: 6, basil: 4, courgette: 4, corn: 2 });
    const now = await st();
    log(`  summer day ${s.day}: coins ${now.coins} | ${now.plots.map((p, i) => `${i + 1}:${p.plant ? `${p.plant.id}${p.plant.dead ? '(dead)' : ''}@${p.plant.g.toFixed(2)}` : '-'}`).join(' ')} | basket ${JSON.stringify(now.basket)}`);
    if (d === 10) {
      await key('r', 100); await idle();
      // carry the full can over to the stall under the awning before calling it a day
      await page.keyboard.down('d');
      for (let k = 0; k < 600; k += 1) { const x = await page.evaluate(() => window.underloam.state.player.x); if (x >= 948) break; await wait(8); }
      await page.keyboard.up('d');
      await setPace(1);
      await endDay(); // the storm choice: stake and tie
      await setPace(4);
    } else await endDay();
  }
  for (let k = 0; k < 60 && (await st()).screen !== 'results'; k += 1) await wait(50);
  await wait(600);
  await key('1', 600);

  // ---- AUTUMN ---- the spring pumpkin and the deep loamberries come in; kale and beetroot for the
  // village, garlic for winter; the first frost arrives on the last night and asks for a choice
  log('autumn');
  for (let d = 1; d <= 12; d += 1) {
    await tend();
    // chafer grubs found in the subsoil are dug out (a click on the grub)
    for (let i = 0; i < 12; i += 1) {
      if ((await st()).plots[i].grubs > 0) { await page.mouse.click(PLOT_X(i), 430); await wait(60); await idle(); }
    }
    if (d === 1) {
      // the summer aubergine and basil make way: kale and beetroot for the village, garlic for winter
      for (const [id, n] of [['kale', 2], ['beetroot', 2], ['garlic', 1], ['spinach', 1]]) await buy(id, n);
      await sow(8, 'kale'); await sow(1, 'kale'); await sow(0, 'beetroot'); await sow(2, 'beetroot'); await sow(5, 'garlic');
      for (const i of [8, 1]) { await page.mouse.move(PLOT_X(i), 330); await key('c', 60); await idle(); } // compost for the hungry kale
      for (const i of [8, 1, 0, 2, 5]) await water(i);
    }
    const s = await st();
    if (d >= 3 && !s.plots[11].plant) { await sow(11, 'spinach'); await water(11); }
    // a picked or lost plot goes straight back into use: quick autumn radishes and turnips
    if (d >= 2 && d <= 10) {
      for (let i = 0; i < 11; i += 1) {
        if ((await st()).plots[i].plant) continue;
        const id = d % 2 ? 'turnip' : 'radish';
        await buy(id, 1); await sow(i, id); await water(i);
      }
    }
    await sellAll({ beetroot: 6, kale: 4, loamberry: 3, pumpkin: 1, garlic: 4 });
    const now = await st();
    log(`  autumn day ${now.day}: coins ${now.coins} | ${now.plots.map((p, i) => `${i + 1}:${p.plant ? `${p.plant.id}${p.plant.dead ? '(dead)' : ''}@${p.plant.g.toFixed(2)}` : '-'}`).join(' ')} | basket ${JSON.stringify(now.basket)}`);
    if (d === 11) {
      // the frost choice before the last night, Ottilie by the stall, the probe on the loamberry
      await key('r', 100); await idle();
      await setPace(1); // walk at the normal pace so she stops beside the stall sign, not in front of it
      await page.keyboard.down('d');
      for (let k = 0; k < 600; k += 1) { const x = await page.evaluate(() => window.underloam.state.player.x); if (x >= 948) break; await wait(8); }
      await page.keyboard.up('d');
      await setPace(1);
      await page.mouse.move(PLOT_X(7), 330); // the probe on the loamberry, fruiting down in the clay
      await wait(300);
      await endDay(async () => { await wait(700); await shot('2-autumn-frost.jpg'); });
      await setPace(4);
    } else await endDay();
  }
  for (let k = 0; k < 60 && (await st()).screen !== 'results'; k += 1) await wait(50);
  await setPace(1);
  await wait(800);
  await shot('3-autumn-results.jpg');
  await key('1', 600);
  await key('b', 500);
  await shot('4-almanac.jpg');

  log(problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'no console errors, no failed requests');
  await browser.close();
  if (problems.length) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
