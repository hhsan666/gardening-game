// The night between two days, played out so the day ends cleanly: dusk falls, the water visibly
// sinks a layer through every plot, the crops grow by what they drank, and a card sums it up with
// the numbers before Ottilie wakes to tomorrow's weather.
import { announce } from '../ui/announce.js';
import { DAYS_PER_SEASON } from '../data/seasons.js';
import { WEATHER } from '../data/weather-table.js';
import { runNight, startMorning } from '../garden/overnight.js';
import { drawSky } from '../render/sky.js';
import { drawHills, drawRainButt, drawStall } from '../render/landscape.js';
import { drawSoilSection } from '../render/soil-section.js';
import { drawWorms, drawGrubs } from '../render/critters.js';
import { drawPlotPlant } from '../render/plants/draw-plant.js';
import { drawStakeLabel } from '../render/stake-labels.js';
import { drawBedCovers } from '../render/bed-covers.js';
import { text, panel, SANS, SERIF } from '../render/text.js';
import { PAL } from '../render/palette.js';
import { weatherIcon } from '../ui/icons.js';
import { drawTopBar } from '../ui/top-bar.js';
import { drawBottomBar } from '../ui/bottom-bar.js';
import { SFX } from '../audio/sfx.js';

export function createNightScreen(app) {
  const s = { t: 0, report: null, before: null, after: null, growBefore: null, growAfter: null, line: null };
  const ease = (x) => x * x * (3 - 2 * x);
  return {
    enter(choiceLine) {
      announce(choiceLine || 'Night falls: the water sinks one layer');
      const st = app.state;
      s.t = 0;
      s.line = choiceLine;
      s.before = st.plots.map((p) => p.soil.water.slice());
      s.growBefore = st.plots.map((p) => (p.plant ? p.plant.growth : null));
      s.report = runNight(st);
      s.after = st.plots.map((p) => p.soil.water.slice());
      s.growAfter = st.plots.map((p) => (p.plant ? p.plant.growth : null));
      SFX.night(app.audio);
    },
    update(dt, input) {
      s.t += dt;
      if (s.t > 1.2 && (input.hit('Enter', ' ') || input.mouse.clicked)) {
        const st = app.state;
        st.day += 1;
        if (st.day > DAYS_PER_SEASON) { st.day = DAYS_PER_SEASON; app.goResults(); return; }
        const w = startMorning(st);
        SFX.morning(app.audio);
        app.goGarden(`Day ${st.day}: ${w.name}${w.rain ? ` — ${w.rain} mm of rain soaked the topsoil` : ''}`);
      }
    },
    draw(ctx, t) {
      const st = app.state;
      const night = Math.min(1, s.t / 1.0);
      const sinkF = ease(Math.max(0, Math.min(1, (s.t - 0.8) / 2.4)));
      const water = s.before.map((b, i) => b.map((v, k) => v + (s.after[i][k] - v) * sinkF));
      drawSky(ctx, { season: st.season, minutes: 840, weatherId: s.report.today, night }, t);
      drawHills(ctx, st.season, night, t);
      drawRainButt(ctx, st.butt, night);
      drawStall(ctx, night);
      drawSoilSection(ctx, st.plots, { night: night * 0.6, t, waterOverride: water });
      drawWorms(ctx, st.plots, t, night);
      drawGrubs(ctx, st.plots, t);
      st.plots.forEach((plot, i) => {
        if (!plot.plant) return;
        const real = plot.plant.growth;
        if (s.growBefore[i] != null && s.growAfter[i] != null) plot.plant.growth = s.growBefore[i] + (s.growAfter[i] - s.growBefore[i]) * sinkF;
        drawPlotPlant(ctx, plot, t, { night });
        plot.plant.growth = real;
      });
      drawBedCovers(ctx, st.plots);
      st.plots.forEach((p) => drawStakeLabel(ctx, p, night));
      // falling water markers while it sinks
      if (sinkF > 0 && sinkF < 1) {
        ctx.fillStyle = 'rgba(150,210,245,0.85)';
        st.plots.forEach((p, i) => {
          if (s.before[i][0] - s.after[i][0] < 0.5) return;
          for (let k = 0; k < 3; k += 1) {
            const y = 380 + ((sinkF * 110 + k * 37) % 120);
            ctx.beginPath(); ctx.ellipse(p.x - 10 + k * 10, y, 2, 3.2, 0, 0, Math.PI * 2); ctx.fill();
          }
        });
      }
      drawTopBar(ctx, st);
      drawBottomBar(ctx, st, null);
      if (s.t > 2.6) drawReport(ctx, st, s.report, s.line, Math.min(1, (s.t - 2.6) * 3));
      else text(ctx, 'Night falls — the water sinks one layer…', 512, 120, { size: 22, weight: 'bold', align: 'center', font: SERIF, color: '#f3ead2', shadow: 'rgba(0,0,0,0.5)' });
    },
  };
}

function drawReport(ctx, st, report, line, a) {
  ctx.globalAlpha = a;
  const x = 262;
  const y = 54;
  panel(ctx, x, y, 500, 196, { fill: 'rgba(251,246,234,0.97)' });
  text(ctx, `NIGHT ${report.day} → DAY ${report.day + 1}`, x + 18, y + 28, { size: 18, weight: 'bold', font: SERIF, color: PAL.terracotta });
  const tw = WEATHER[report.tomorrow];
  weatherIcon(ctx, report.tomorrow, x + 478, y + 22, 1.3);
  text(ctx, `Tomorrow: ${tw.name}${tw.rain ? ` +${tw.rain} mm` : ''}`, x + 460, y + 26, { size: 11, weight: 'bold', align: 'right', color: PAL.inkSoft, font: SANS });
  text(ctx, `Each plot: ${(report.sunk / 12).toFixed(1)} mm sank a layer · ${(report.evaporated / 12).toFixed(1)} mm dried off the top`, x + 18, y + 50, { size: 11.5, weight: 'bold', font: SANS, color: '#2f5a6e', maxWidth: 464 });
  const lines = [...(line ? [{ good: true, text: line }] : []), ...report.plots.slice(0, 3).map((p) => ({ good: true, text: `Plot ${p.i + 1} ${p.text}` })), ...report.lines].slice(0, 7);
  lines.forEach((l, k) => {
    ctx.fillStyle = l.good ? PAL.good : PAL.bad;
    ctx.beginPath(); ctx.arc(x + 24, y + 70 + k * 17, 3.5, 0, Math.PI * 2); ctx.fill();
    text(ctx, l.text, x + 34, y + 74 + k * 17, { size: 11.5, font: SANS, color: PAL.ink, maxWidth: 450 });
  });
  if (lines.length === 0) text(ctx, 'A quiet night. Everything drank and grew.', x + 34, y + 74, { size: 11.5, font: SANS });
  text(ctx, 'Enter / click: wake up', x + 482, y + 188, { size: 10, align: 'right', color: PAL.inkSoft, font: SANS });
  ctx.globalAlpha = 1;
}
