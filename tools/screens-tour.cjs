// Every screen and panel of the game, checked for overlapping text: the title, help, the stall, the
// almanac, a sown plot, the night and the morning report, each season's garden, every choice before
// bed and every season's reckoning, through a whole year at the fast-forward pace.
//   node serve.ts &   then   node tools/screens-tour.cjs [seed]
const { chromium } = require('playwright');
const { installTextProbe, textIssues } = require('./text-overlap.cjs');

const ORIGIN = 'http://localhost:8080';
const SEED = Number(process.argv[2] ?? 4242);

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1024, height: 640 }, deviceScaleFactor: 1 });
  await context.route('**/*', (r) => (r.request().url().startsWith(ORIGIN) ? r.continue() : r.abort()));
  await installTextProbe(context);
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  const wait = (ms) => page.waitForTimeout(ms);
  const key = async (k, ms = 250) => { await page.keyboard.press(k); await wait(ms); };
  const st = () => page.evaluate(() => ({ screen: window.underloam.screenName, panel: window.underloam.panel(), day: window.underloam.state.day, season: window.underloam.state.season, year: window.underloam.state.year }));
  let checked = 0;
  const check = async (name) => {
    const t = await textIssues(page);
    checked += 1;
    const bad = t.overlaps.length + t.offCanvas.length + t.covered.length;
    console.log(`${bad ? 'FAIL' : 'ok  '}  ${name}: ${t.texts} texts, ${t.overlaps.length} overlapping, ${t.offCanvas.length} off screen, ${t.covered.length} under graphics`);
    for (const o of t.overlaps) problems.push(`${name}: "${o.a}" / "${o.b}" overlap at ${o.at} (${o.size})`);
    for (const o of t.offCanvas) problems.push(`${name}: "${o.s}" off screen ${o.box}`);
    for (const o of t.covered) problems.push(`${name}: "${o.s}" under graphics at ${o.at}`);
  };
  const PLOT_X = (i) => 84 + Math.floor(i / 4) * (4 * 64 + 44) + (i % 4) * 64 + 32;

  await page.goto(`${ORIGIN}/?seed=${SEED}`);
  await wait(700);
  await check('title');
  await key('b', 400); await check('almanac from the title'); await key('b', 300);
  await key('Enter', 700);
  await check('garden, day 1');
  await key('h', 400); await check('help'); await key('Escape');
  await key('m', 400); await check('the stall'); await key('m');
  // sow the packets in hand along the first two beds, then water them
  for (let i = 0; i < 8; i += 1) {
    await key(String((i % 6) + 1), 60);
    await page.mouse.click(PLOT_X(i), 330); await wait(700);
  }
  await check('garden after sowing (first-days tip)');
  // what the toasts say also reaches screen readers through the page's live region
  const spoken = await page.evaluate(() => document.getElementById('status')?.textContent ?? '');
  if (!spoken.trim()) problems.push('the live region (#status) stayed empty after sowing');
  else console.log(`ok    live region says: "${spoken.slice(0, 60)}"`);
  for (let i = 0; i < 8; i += 1) { await page.mouse.click(PLOT_X(i), 330); await wait(700); }
  await page.mouse.move(PLOT_X(2), 330); await wait(300);
  await check('garden after watering');
  // the first night is ended with the on-screen button, the rest with Enter
  const endBtn = await page.evaluate(() => window.underloam.findButton('endday'));
  if (!endBtn) problems.push('no end-the-day button on the garden');
  else { await page.mouse.click(endBtn.x + endBtn.w / 2, endBtn.y + endBtn.h / 2); await wait(500); }
  if ((await st()).screen !== 'night') problems.push('the end-the-day button did not bring the night');
  await check('night falls');
  for (let k = 0; k < 30 && (await st()).screen === 'night'; k += 1) { await wait(300); if (k === 6) await check('morning report'); await key('Enter', 100); }
  // a year at fast-forward: answer each choice with its first option, take the first upgrade
  await key('='); await key('=');
  const seen = new Set();
  for (let n = 0; n < 1500; n += 1) {
    const s = await st();
    if (s.year >= 2) break;
    if (s.screen === 'results') { await wait(700); await check(`results, season ${s.season + 1}`); await key('1', 700); continue; }
    if (s.panel === 'choice') { await check(`choice before night ${s.day}, season ${s.season + 1}`); await key('1', 300); continue; }
    if (s.screen === 'garden' && s.panel) { await check(`panel ${s.panel}`); await key('Escape'); continue; }
    if (s.screen === 'garden' && s.day === 6 && !seen.has(`g${s.season}`)) {
      seen.add(`g${s.season}`);
      await page.mouse.move(PLOT_X(1), 330); await wait(300);
      await check(`garden, season ${s.season + 1} day 6`);
      await key('b', 400); await check(`almanac, season ${s.season + 1}`); await key('b', 300);
    }
    if (s.screen === 'night' && !seen.has(`n${s.season}`)) { seen.add(`n${s.season}`); await wait(400); await check(`night, season ${s.season + 1}`); }
    if (s.screen === 'garden' || s.screen === 'night') await key('Enter', 200);
    else await wait(200);
  }
  console.log(`${checked} screens checked`);
  console.log(problems.length ? `PROBLEMS:\n${problems.join('\n')}` : 'no overlapping text, no console errors');
  await browser.close();
  if (problems.length) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
