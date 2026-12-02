// The season's end, over the garden as it stands: the harvest headline with stars, a bar for every
// crop picked, the day-by-day harvest with the weather marked, what went wrong with the numbers and
// how to fix it, and three upgrades to carry into the next season.
import { SEASONS } from '../data/seasons.js';
import { cropById } from '../data/crops-catalog.js';
import { seasonSummary } from '../season/season-results.js';
import { offerUpgrades, applyUpgrade } from '../season/upgrades.js';
import { beginNextSeason } from '../season/next-season.js';
import { startMorning } from '../garden/overnight.js';
import { drawSky } from '../render/sky.js';
import { drawHills } from '../render/landscape.js';
import { drawSoilSection } from '../render/soil-section.js';
import { drawPlotPlant } from '../render/plants/draw-plant.js';
import { text, panel, roundRect, measure, SANS, SERIF } from '../render/text.js';
import { PAL, rgbOf, mix } from '../render/palette.js';
import { cropPortrait, weatherIcon } from '../ui/icons.js';
import { createButtons } from '../ui/buttons.js';
import { drawPortrait } from '../render/portraits.js';
import { SFX } from '../audio/sfx.js';

export function createResultsScreen(app) {
  const s = { sum: null, offer: [], buttons: createButtons(), picked: -1 };
  return {
    findButton: (id) => s.buttons.find(id),
    enter() {
      s.sum = seasonSummary(app.state);
      s.offer = offerUpgrades(app.state);
      s.picked = -1;
    },
    update(dt, input) {
      if (s.buttons.handle(input)) SFX.click(app.audio);
    },
    draw(ctx, t) {
      const st = app.state;
      drawSky(ctx, { season: st.season, minutes: 760, weatherId: 'sun' }, t);
      drawHills(ctx, st.season, 0, t);
      drawSoilSection(ctx, st.plots, { t });
      for (const plot of st.plots) drawPlotPlant(ctx, plot, t);
      ctx.fillStyle = 'rgba(28,22,16,0.42)';
      ctx.fillRect(0, 0, 1024, 640);
      const sum = s.sum;
      const x = 36;
      const y = 26;
      panel(ctx, x, y, 952, 588, { fill: 'rgba(251,246,234,0.97)' });
      // the season's own colour behind the headline, so the reckoning says which season even when small
      ctx.fillStyle = SEASON_TINT[st.season];
      roundRect(ctx, x + 10, y + 10, 932, 76, 8);
      ctx.fill();
      const season = SEASONS[st.season].name.toUpperCase();
      const head = `${season} HARVEST: ${sum.kg.toFixed(1)} kg`;
      text(ctx, head, x + 24, y + 44, { size: 32, weight: 'bold', font: SERIF, color: PAL.ink });
      drawStars(ctx, x + 24 + measure(ctx, head, 32, 'bold', SERIF) + 30, y + 32, sum.stars);
      text(ctx, `target ${sum.target.toFixed(1)} kg · ${sum.coins} coins earned · orders ${sum.orders.filled}/${sum.orders.total} · ${sum.poured} L poured`, x + 26, y + 68, { size: 13, weight: 'bold', color: PAL.inkSoft, font: SANS });

      // the year so far: four seasons, the kilos each gave, and where we stand
      const names = ['Spring', 'Summer', 'Autumn', 'Winter'];
      const log = st.yearLog.filter((e) => e.year === st.year);
      names.forEach((n, k) => {
        const cx = x + 500 + k * 108;
        const cy = y + 68;
        const done = log.find((e) => e.season === k);
        const now = k === st.season;
        ctx.fillStyle = now ? '#fff3d6' : done ? '#e9efd9' : '#efe8d8';
        roundRect(ctx, cx, cy - 13, 98, 18, 9);
        ctx.fill();
        ctx.strokeStyle = now ? PAL.terracotta : '#b8ab92';
        ctx.lineWidth = now ? 2 : 1;
        ctx.stroke();
        const label = now ? `${n} ${sum.kg.toFixed(1)} kg` : done ? `${n} ${(done.kgTotal ?? 0).toFixed(1)} kg` : `${n} —`;
        text(ctx, label, cx + 49, cy, { size: 10, weight: 'bold', align: 'center', color: now ? PAL.terracotta : PAL.inkSoft, font: SANS });
        if (k < 3) text(ctx, '›', cx + 103, cy, { size: 12, weight: 'bold', color: PAL.inkSoft, font: SANS });
      });

      // medals and the comparison with last season
      const vs = sum.lastKg == null ? 'first season' : `${sum.kg - sum.lastKg >= 0 ? '+' : ''}${(sum.kg - sum.lastKg).toFixed(1)} kg vs last season`;
      text(ctx, vs, x + 926, y + 44, { size: 14, weight: 'bold', align: 'right', color: sum.lastKg == null || sum.kg >= sum.lastKg ? PAL.good : PAL.bad, font: SANS });
      sum.medals.forEach((m, k) => {
        const mx = x + 26 + (k % 3) * 150;
        const my = y + 360 + Math.floor(k / 3) * 26;
        ctx.fillStyle = m.won ? PAL.gold : '#d9cfb8';
        ctx.beginPath(); ctx.arc(mx + 8, my - 4, 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = m.won ? '#a87a1a' : '#b8ab92';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        text(ctx, m.name, mx + 22, my, { size: 11.5, weight: 'bold', color: m.won ? PAL.ink : '#a89c86', font: SANS });
      });
      text(ctx, `MEDALS ${sum.medals.filter((m) => m.won).length}/${sum.medals.length}`, x + 26, y + 344, { size: 11, weight: 'bold', color: PAL.inkSoft });

      // next season's orders, so the slow crops can go in now (a pumpkin takes longer than a season)
      const nextName = SEASONS[(st.season + 1) % 4].name.toUpperCase();
      text(ctx, `${nextName} ORDERS (by day) · the red ones must be sown now`, x + 26, y + 412, { size: 10, weight: 'bold', color: PAL.inkSoft, font: SANS });
      let ox = x + 26;
      sum.nextOrders.forEach((o, k) => {
        const crop = cropById(o.crop);
        const slow = crop.days >= o.by;
        const label = `${o.qty} ${crop.name} (${o.by})${k < sum.nextOrders.length - 1 ? ' ·' : ''}`;
        text(ctx, label, ox, y + 428, { size: 11, weight: 'bold', color: slow ? PAL.bad : PAL.ink, font: SANS });
        ox += measure(ctx, label, 11, 'bold', SANS) + 6;
      });

      // bars per crop
      text(ctx, 'PICKED, BY CROP', x + 26, y + 98, { size: 11, weight: 'bold', color: PAL.inkSoft });
      const maxKg = Math.max(0.1, ...sum.perCrop.map((c) => c.kg));
      sum.perCrop.slice(0, 7).forEach((c, i) => {
        const yy = y + 108 + i * 30;
        ctx.save();
        ctx.beginPath(); ctx.rect(x + 24, yy, 28, 28); ctx.clip();
        cropPortrait(ctx, c.crop.id, x + 38, yy + 27, 26, t);
        ctx.restore();
        text(ctx, c.crop.name, x + 58, yy + 18, { size: 12, weight: 'bold', maxWidth: 100 });
        ctx.fillStyle = barColour(c.crop);
        roundRect(ctx, x + 164, yy + 7, 196 * (c.kg / maxKg) + 4, 14, 3);
        ctx.fill();
        text(ctx, `${c.units} · ${c.kg.toFixed(1)} kg`, x + 174 + 196 * (c.kg / maxKg), yy + 18, { size: 11, color: PAL.inkSoft });
      });
      if (sum.perCrop.length === 0) text(ctx, 'Nothing picked this season.', x + 26, y + 128, { size: 12, color: PAL.inkSoft });

      // daily harvest graph with weather markers
      const gx = x + 480;
      const gy = y + 110;
      const gw = 440;
      const gh = 130;
      text(ctx, 'HARVEST BY DAY (kg)', gx, y + 98, { size: 11, weight: 'bold', color: PAL.inkSoft });
      ctx.strokeStyle = PAL.inkSoft;
      ctx.lineWidth = 1;
      ctx.strokeRect(gx, gy, gw, gh);
      const daily = sum.daily;
      const maxD = Math.max(0.5, ...daily);
      ctx.strokeStyle = PAL.terracotta;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      daily.forEach((v, i) => { const px = gx + 10 + (i / Math.max(1, 11)) * (gw - 20); const py = gy + gh - 8 - (v / maxD) * (gh - 22); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
      ctx.stroke();
      daily.forEach((v, i) => { const px = gx + 10 + (i / 11) * (gw - 20); const py = gy + gh - 8 - (v / maxD) * (gh - 22); ctx.fillStyle = PAL.terracotta; ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill(); });
      const marks = new Map(); // pests on the same day stack downwards instead of overprinting
      for (const e of sum.events.filter((ev) => ev.day >= 1 && ev.day <= 12).slice(0, 14)) {
        const px = gx + 10 + ((e.day - 1) / 11) * (gw - 20);
        if (['rain', 'storm', 'frost', 'snow'].includes(e.kind)) { weatherIcon(ctx, e.kind, px, gy + 12, 0.8); continue; }
        const letter = e.kind === 'slugs' ? 'S' : e.kind === 'aphids' ? 'A' : e.kind === 'grubs' ? 'G' : '•';
        const seen = marks.get(e.day) ?? [];
        if (seen.includes(letter)) continue;
        text(ctx, letter, px, gy + 28 + seen.length * 12, { size: 10, weight: 'bold', align: 'center', color: PAL.bad });
        marks.set(e.day, [...seen, letter]);
      }
      for (let d = 1; d <= 12; d += 1) text(ctx, String(d), gx + 10 + ((d - 1) / 11) * (gw - 20), gy + gh + 12, { size: 9, align: 'center', color: PAL.inkSoft });
      text(ctx, 'A aphids · S slugs · G grubs · • pigeons', gx + gw, y + 98, { size: 10, align: 'right', color: PAL.bad, font: SANS });

      // what went wrong, and the fix
      text(ctx, 'WHAT WENT WRONG — AND THE FIX', gx, y + 278, { size: 11, weight: 'bold', color: PAL.inkSoft });
      drawPortrait(ctx, 'hesper', gx + gw - 16, y + 270, 15);
      text(ctx, 'Old Hesper', gx + gw - 36, y + 278, { size: 10, weight: 'bold', align: 'right', color: PAL.inkSoft });
      if (sum.advice.length === 0 && sum.perCrop.length === 0) {
        text(ctx, 'Nothing grew this season.', gx, y + 300, { size: 12.5, weight: 'bold', color: PAL.bad });
        text(ctx, '→ Sow what the Almanac (B) marks green: it grows now', gx + 6, y + 315, { size: 11, color: PAL.ink, maxWidth: gw - 6 });
      } else if (sum.advice.length === 0) text(ctx, 'No losses this season. Old Hesper nods.', gx, y + 300, { size: 12.5, weight: 'bold', color: PAL.good });
      sum.advice.forEach((a, i) => {
        const yy = y + 296 + i * 44;
        text(ctx, a.why, gx, yy, { size: 12, weight: 'bold', color: PAL.bad, maxWidth: gw });
        text(ctx, `→ ${a.fix}`, gx + 6, yy + 15, { size: 11, color: PAL.ink, maxWidth: gw - 6 });
        if (a.says) text(ctx, `"${a.says}" — Old Hesper`, gx + 6, yy + 29, { size: 10, color: PAL.inkSoft, maxWidth: gw - 6 });
      });

      // upgrades for next season
      const next = SEASONS[(st.season + 1) % 4].name.toUpperCase();
      text(ctx, `CHOOSE ONE TO TAKE INTO ${next}`, x + 26, y + 458, { size: 12, weight: 'bold', color: PAL.terracotta });
      s.buttons.clear();
      s.offer.forEach((u, i) => {
        const bx = x + 26 + i * 304;
        const by = y + 468;
        const on = s.picked === i;
        ctx.fillStyle = on ? '#fff3d6' : '#efe2c2';
        roundRect(ctx, bx, by, 290, 72, 7);
        ctx.fill();
        ctx.strokeStyle = on ? PAL.terracotta : PAL.inkSoft;
        ctx.lineWidth = on ? 2.5 : 1;
        ctx.stroke();
        text(ctx, `${i + 1}  ${u.name}`, bx + 14, by + 26, { size: 15, weight: 'bold', font: SERIF });
        text(ctx, u.text, bx + 14, by + 50, { size: 11.5, color: PAL.inkSoft, maxWidth: 266 });
        s.buttons.add(bx, by, 290, 72, () => choose(i), String(i + 1), `upgrade:${i + 1}`);
      });
      text(ctx, 'Press 1, 2 or 3 to choose and begin the next season', x + 476, y + 566, { size: 11, align: 'center', color: PAL.inkSoft });
    },
  };

  function choose(i) {
    const st = app.state;
    s.picked = i;
    applyUpgrade(st, s.offer[i]);
    beginNextSeason(st);
    const w = startMorning(st);
    app.goGarden(`${SEASONS[st.season].name} begins: ${w.name}. ${s.offer[i].name} is yours.`);
  }
}

function drawStars(ctx, x, y, n) {
  for (let i = 0; i < 3; i += 1) {
    const cx = x + i * 34;
    ctx.fillStyle = i < n ? PAL.gold : '#d9cfb8';
    ctx.beginPath();
    for (let k = 0; k < 10; k += 1) {
      const r = k % 2 ? 6.5 : 15;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      ctx.lineTo(cx + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
  }
}

/** A crop's bar colour: its own colour, darkened when it is too pale to see on the paper (turnip, garlic). */
function barColour(crop) {
  const [r, g, b] = rgbOf(crop.colors[0]);
  const light = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return light > 0.85 ? mix(crop.colors[0], '#5a4a3a', 0.55) : crop.colors[0];
}

const SEASON_TINT = ['rgba(214,234,190,0.6)', 'rgba(246,224,160,0.6)', 'rgba(240,198,152,0.6)', 'rgba(208,224,240,0.7)'];
