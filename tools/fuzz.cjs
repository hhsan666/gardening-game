// Random play: several seeds, each hammered with random keys and clicks (anywhere on screen, any
// button), then pushed through a whole year of days, to catch crashes, stuck screens and NaNs.
//   node serve.ts &   then   node tools/fuzz.cjs [rounds]
const { chromium } = require('playwright');

const ORIGIN = 'http://localhost:8080';
const KEYS = ['a', 'd', 'ArrowLeft', 'ArrowRight', ' ', 'r', 'c', 'v', 'f', 'e', 'm', 'b', 'h', 'Escape', 'Tab', 'Enter', '1', '2', '3', '4', '5', '6', '7', '8'];

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

async function main() {
  const rounds = Number(process.argv[2] ?? 4);
  const browser = await chromium.launch();
  let failures = 0;
  for (let r = 0; r < rounds; r += 1) {
    const seed = 1000 + r * 977;
    const rand = rng(seed);
    const context = await browser.newContext({ viewport: { width: 1024, height: 640 } });
    await context.route('**/*', (route) => (route.request().url().startsWith(ORIGIN) ? route.continue() : route.abort()));
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    await page.goto(`${ORIGIN}/?seed=${seed}`);
    await page.waitForTimeout(400);
    await page.keyboard.press('Enter');
    // 1. random input storm
    for (let k = 0; k < 400; k += 1) {
      if (rand() < 0.55) await page.keyboard.press(KEYS[Math.floor(rand() * KEYS.length)]);
      else await page.mouse.click(Math.floor(rand() * 1024), Math.floor(rand() * 640), { button: rand() < 0.15 ? 'right' : 'left' });
      if (k % 25 === 0) await page.waitForTimeout(60);
    }
    // 2. a whole year of days: end each day, answer any bedtime choice, take an upgrade at each season's end
    let lastKey = '';
    for (let d = 0; d < 52; d += 1) {
      const s = await page.evaluate(() => ({ screen: window.underloam.screenName, panel: window.underloam.panel() }));
      if (s.screen === 'results') { await page.keyboard.press(String(1 + Math.floor(rand() * 3))); await page.waitForTimeout(200); continue; }
      if (s.screen !== 'garden') { await page.keyboard.press('Escape'); await page.keyboard.press('Enter'); await page.waitForTimeout(300); continue; }
      if (s.panel === 'market' || s.panel === 'help') { await page.keyboard.press('Escape'); continue; }
      if (s.panel === 'choice') { await page.keyboard.press(String(1 + Math.floor(rand() * 3))); await page.keyboard.press('3'); await page.waitForTimeout(150); continue; }
      await page.mouse.click(100 + Math.floor(rand() * 820), 330);
      await page.waitForTimeout(150);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(250);
      lastKey = `${d}`;
    }
    const end = await page.evaluate(() => {
      const s = window.underloam.state;
      const bad = s.plots.some((p) => p.soil.water.some((w) => !Number.isFinite(w) || w < -1e-9) || !Number.isFinite(p.soil.fert) || (p.plant && !Number.isFinite(p.plant.growth)));
      return { year: s.year, season: s.season, day: s.day, coins: s.coins, bad, screen: window.underloam.screenName };
    });
    const ok = problems.length === 0 && !end.bad && Number.isFinite(end.coins);
    console.log(`${ok ? 'PASS' : 'FAIL'} seed ${seed}: reached year ${end.year} season ${end.season} day ${end.day}, screen ${end.screen}, coins ${end.coins}${end.bad ? ', NON-FINITE STATE' : ''}${problems.length ? `\n  ${problems.slice(0, 5).join('\n  ')}` : ''} (last ${lastKey})`);
    if (!ok) failures += 1;
    await context.close();
  }
  await browser.close();
  console.log(failures ? `${failures} fuzz round(s) failed` : 'fuzz: all rounds clean');
  process.exitCode = failures ? 1 : 0;
}

main().catch((e) => { console.error(e); process.exit(1); });
