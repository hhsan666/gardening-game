// The working day in the garden. Ottilie walks the path, the player clicks plots (or uses the keys)
// and every job answers at once: water arcs from the can and darkens the topsoil, seed drops in with
// a puff of soil, a picked crop pops into the basket. The day ends at dusk or on Enter, with a
// bedtime choice first when tomorrow brings frost, storm or heat.
import { cropById } from '../data/crops-catalog.js';
import { DAY_LENGTH, JOB_MINUTES } from '../core/day-clock.js';
import { makeRng, hashSeed } from '../core/rng.js';
import { LAYERS } from '../soil/soil-layers.js';
import { rootDepthCm } from '../roots/root-depth.js';
import { GROUND_Y, PLOT_W, plotAt, workSpot, depthY, WATER_BUTT_X, STALL_X } from '../garden/beds-layout.js';
import { sowSeed, pourWater, pickCrop, clearPlot, brushPests, digGrubs, spreadCompost, laySoilMulch, fleeceBed, smartActionFor } from '../garden/actions.js';
import { refillCan } from '../player/watering-can.js';
import { cycleSeed, seedList } from '../player/inventory.js';
import { weatherOn } from '../weather/forecast.js';
import { choiceForTonight, resolveChoice } from '../events/risk-choices.js';
import { drawSky } from '../render/sky.js';
import { drawHills, drawRainButt, drawStall } from '../render/landscape.js';
import { drawSoilSection } from '../render/soil-section.js';
import { drawWorms, drawGrubs, drawBees } from '../render/critters.js';
import { drawPlotPlant } from '../render/plants/draw-plant.js';
import { drawStakeLabel } from '../render/stake-labels.js';
import { drawBedCovers } from '../render/bed-covers.js';
import { drawGardener } from '../render/gardener.js';
import { createParticles, emitWaterArc, emitSplash, emitDust, emitPick, updateParticles, drawParticles } from '../render/particles.js';
import { drawWeatherFx, drawFrostComing } from '../render/weather-fx.js';
import { drawPourStream } from '../render/water-arc.js';
import { drawSceneLight } from '../render/scene-light.js';
import { text, roundRect, SANS } from '../render/text.js';
import { drawTopBar } from '../ui/top-bar.js';
import { drawBottomBar, BOTTOM_Y } from '../ui/bottom-bar.js';
import { drawExplainCards } from '../ui/explain-cards.js';
import { drawHeadline } from '../ui/headline.js';
import { drawSoilProbe } from '../ui/soil-probe.js';
import { drawGrowthTimelapse } from '../ui/growth-timelapse.js';
import { ripeningForecast } from '../calendar/ripening-forecast.js';
import { createToast, showToast, updateToast, drawToast } from '../ui/toast.js';
import { drawMarketPanel } from '../ui/market-panel.js';
import { drawChoicePanel } from '../ui/choice-panel.js';
import { drawHelpPanel } from '../ui/help-panel.js';
import { createButtons } from '../ui/buttons.js';
import { SFX } from '../audio/sfx.js';

const WALK_SPEED = 230;
const ACT_TIME = { pour: 0.62, sow: 0.5, harvest: 0.5, clear: 0.45, pests: 0.45, grubs: 0.55, compost: 0.5, mulch: 0.45, fleece: 0.5, refill: 0.8 };
const POSE = { pour: 'pour', sow: 'plant', harvest: 'pick', clear: 'plant', pests: 'pick', grubs: 'plant', compost: 'plant', mulch: 'plant', fleece: 'plant', refill: 'refill' };

export function createGardenScreen(app) {
  const s = {
    focus: 4,
    job: null,
    queued: null,
    panel: null,
    choice: null,
    particles: createParticles(),
    toast: createToast(),
    buttons: createButtons(),
    pourTarget: null,
    pourLeft: 0,
    rng: makeRng(1),
  };
  const state = () => app.state;

  function startJob(action, i) {
    const st = state();
    const player = st.player;
    let target;
    if (action === 'refill') target = { x: WATER_BUTT_X + 36, facing: -1 };
    else target = workSpot(i, player.x);
    const job = { action, i, target, phase: 'walk', t: 0 };
    if (s.job && s.job.phase === 'act') s.queued = job; else s.job = job;
    if (i != null && i >= 0) s.focus = i;
  }

  function perform(job) {
    const st = state();
    const plot = st.plots[job.i];
    const at = plot ? plot.x : WATER_BUTT_X;
    let r;
    switch (job.action) {
      case 'sow': r = sowSeed(st, job.i); if (r.ok) { emitDust(s.particles, at, GROUND_Y, 9, s.rng.next); SFX.sow(app.audio); showToast(s.toast, `Sown: ${r.crop}`, at, GROUND_Y - 70); } break;
      case 'pour': r = pourWater(st, job.i, { deep: job.deep }); if (r.ok) { s.pourTarget = job.i; s.pourLeft = 0.55; SFX.pour(app.audio); showToast(s.toast, soakWords(r.landed), at, GROUND_Y - 192); } break;
      case 'harvest': r = pickCrop(st, job.i); if (r.ok) { emitPick(s.particles, at, GROUND_Y - 30, cropById(r.cropId).colors[0], s.rng.next); SFX.pick(app.audio); showToast(s.toast, `+${r.units} ${r.crop}${r.bees ? ' (bees +1)' : ''}${r.again ? ' · crops again' : ''}`, at, GROUND_Y - 90); } break;
      case 'clear': r = clearPlot(st, job.i); if (r.ok) { emitDust(s.particles, at, GROUND_Y, 8, s.rng.next); SFX.dig(app.audio); } break;
      case 'pests': r = brushPests(st, job.i); if (r.ok) { showToast(s.toast, 'Pests brushed off', at, GROUND_Y - 80); SFX.click(app.audio); } break;
      case 'grubs': r = digGrubs(st, job.i); if (r.ok) { emitDust(s.particles, at, GROUND_Y, 12, s.rng.next); SFX.dig(app.audio); showToast(s.toast, 'Grub dug out', at, GROUND_Y - 70); } break;
      case 'compost': r = spreadCompost(st, job.i); if (r.ok) { emitDust(s.particles, at, GROUND_Y, 10, s.rng.next); showToast(s.toast, 'Compost: fertility +20', at, GROUND_Y - 70); } break;
      case 'mulch': r = laySoilMulch(st, job.i); if (r.ok) showToast(s.toast, 'Straw: topsoil dries 60% slower', at, GROUND_Y - 70); break;
      case 'fleece': r = fleeceBed(st, plot.bed); if (r.ok) showToast(s.toast, `Bed ${plot.bed + 1} fleeced for tonight`, at, GROUND_Y - 90); break;
      case 'refill': r = refillCan(st); r.ok = true; SFX.refill(app.audio); showToast(s.toast, r.cost ? `Can full (tap: ${r.cost} coins)` : r.litres > 0 ? `Can full: ${r.litres} L of rainwater` : 'The can is already full', WATER_BUTT_X + 40, GROUND_Y - 120); break;
      default: r = { ok: false, why: '' };
    }
    if (!r.ok && r.why) { showToast(s.toast, r.why, at, GROUND_Y - 80, false); SFX.deny(app.audio); }
  }

  function plotInFront() {
    const p = state().player;
    let best = -1;
    let bestD = 1e9;
    state().plots.forEach((plot, i) => {
      const dx = (plot.x - p.x) * p.facing;
      if (dx > 10 && dx < 110 && dx < bestD) { bestD = dx; best = i; }
    });
    return best;
  }

  function endDay() {
    const st = state();
    // putting the tools away takes Ottilie to dusk, whatever the hour
    st.minutes = Math.max(st.minutes, DAY_LENGTH - 40);
    const choice = choiceForTonight(st);
    if (choice) { s.choice = choice; s.panel = 'choice'; return; }
    app.goNight(null);
  }

  return {
    /** True while Ottilie is walking to or doing a job (read by the capture script to pace itself). */
    isBusy: () => Boolean(s.job) || s.pourLeft > 0,
    panelOpen: () => s.panel,
    findButton: (id) => s.buttons.find(id),
    enter() { s.job = null; s.queued = null; s.panel = null; s.choice = null; if (app.morningMessage) { showToast(s.toast, app.morningMessage, 512, 210); app.morningMessage = null; } },
    update(dt, input) {
      const st = state();
      const player = st.player;
      updateParticles(s.particles, dt);
      updateToast(s.toast, dt);
      if (s.pourLeft > 0 && s.pourTarget != null) s.pourLeft -= dt;
      if (s.panel) {
        if (s.panel === 'help' && input.hit('h', 'Escape')) s.panel = null;
        else if (s.panel === 'market' && input.hit('m', 'Escape')) s.panel = null;
        else if (s.buttons.handle(input)) SFX.click(app.audio);
        return;
      }
      if (input.hit('h', 'Escape')) { s.panel = 'help'; return; }
      if (input.hit('m')) { s.panel = 'market'; return; }
      if (input.hit('b')) { app.goAlmanac(); return; }
      if (input.hit('Enter')) { endDay(); return; }
      if (s.buttons.handle(input)) return;

      // seeds
      const seeds = seedList(st);
      for (let k = 1; k <= 8; k += 1) if (input.hit(String(k)) && seeds[k - 1]) st.selectedSeed = seeds[k - 1].crop.id;
      if (input.hit('Tab') || input.mouse.wheel > 0) cycleSeed(st, 1);
      if (input.mouse.wheel < 0) cycleSeed(st, -1);

      // focus follows the mouse over a plot
      const hovered = plotAt(input.mouse.x, input.mouse.y);
      if (hovered >= 0 && input.mouse.y < BOTTOM_Y) s.focus = hovered;

      // clicks
      if (input.mouse.clicked && input.mouse.y < BOTTOM_Y && input.mouse.y > 40) {
        const mx = input.mouse.x;
        const my = input.mouse.y;
        if (mx < WATER_BUTT_X + 30 && my > GROUND_Y - 120 && my < GROUND_Y) startJob('refill');
        else if (mx > STALL_X - 44 && my > GROUND_Y - 110 && my < GROUND_Y) s.panel = 'market';
        else if (hovered >= 0) {
          const plot = st.plots[hovered];
          const inSub = my > depthY(LAYERS[1].from) && plot.soil.grubs > 0;
          startJob(inSub ? 'grubs' : smartActionFor(st, hovered), hovered);
        }
      }
      // right-click pulls up whatever grows on a plot (to make room for the next crop)
      if (input.mouse.rightClicked && hovered >= 0 && st.plots[hovered].plant) startJob('clear', hovered);
      // keys for jobs
      if (input.hit('r')) startJob('refill');
      const front = plotInFront();
      const target = hovered >= 0 ? hovered : front;
      if (input.hit(' ') && front >= 0) { startJob('pour', front); s.job.deep = input.mouse.shift || input.held.has('Shift'); }
      if (input.hit('c') && target >= 0) startJob('compost', target);
      if (input.hit('v') && target >= 0) startJob('mulch', target);
      if (input.hit('f') && target >= 0) startJob('fleece', target);
      if (input.hit('e') && target >= 0) startJob(smartActionFor(st, target), target);

      // the job in hand
      const job = s.job;
      if (job) {
        if (job.phase === 'walk') {
          const dx = job.target.x - player.x;
          const step = Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
          player.x += step;
          st.minutes += (Math.abs(step) / PLOT_W) * JOB_MINUTES.walkPerPlot;
          player.facing = Math.sign(dx) || player.facing;
          player.pose = 'walk';
          player.walkT += dt;
          if (Math.abs(dx) < 2) {
            player.facing = job.target.facing;
            job.phase = 'act';
            job.t = 0;
            player.pose = POSE[job.action];
            perform(job);
          }
        } else {
          job.t += dt;
          if (job.t >= ACT_TIME[job.action]) { s.job = s.queued; s.queued = null; player.pose = 'idle'; }
        }
      } else {
        const dir = (input.held.has('d') || input.held.has('ArrowRight') ? 1 : 0) - (input.held.has('a') || input.held.has('ArrowLeft') ? 1 : 0);
        if (dir !== 0) {
          const nx = Math.max(24, Math.min(1000, player.x + dir * WALK_SPEED * dt));
          st.minutes += (Math.abs(nx - player.x) / PLOT_W) * JOB_MINUTES.walkPerPlot;
          player.x = nx;
          player.facing = dir;
          player.pose = 'walk';
          player.walkT += dt;
        } else player.pose = 'idle';
      }
      if (st.minutes >= DAY_LENGTH && !s.job) { showToast(s.toast, 'Dusk — time to rest', 512, 200); endDay(); }
    },
    draw(ctx, t) {
      const st = state();
      const today = weatherOn(st, st.day - 1);
      drawSky(ctx, { season: st.season, minutes: st.minutes, weatherId: today.id }, t);
      drawHills(ctx, st.season, 0, t);
      drawRainButt(ctx, st.butt, 0);
      drawStall(ctx, 0);
      drawSoilSection(ctx, st.plots, { highlight: s.focus, t });
      drawWorms(ctx, st.plots, t);
      drawGrubs(ctx, st.plots, t);
      for (const plot of st.plots) drawPlotPlant(ctx, plot, t);
      drawBedCovers(ctx, st.plots);
      if (st.day < 12 && weatherOn(st, st.day).frost) drawFrostComing(ctx, st.plots, t, Math.min(1, Math.max(0, (st.minutes - 540) / 180)));
      drawBees(ctx, st.plots, t, st.season, today.id);
      const rose = drawGardener(ctx, st.player, st.can, t);
      if (s.pourLeft > 0 && rose && s.pourTarget != null) {
        // the water lands at the plant's foot, just right of its stake, so the splash stays in view
        const landX = st.plots[s.pourTarget].x + 22;
        drawPourStream(ctx, rose, landX, t, Math.min(1, s.pourLeft * 3));
        emitWaterArc(s.particles, rose, landX, s.rng.next);
        if (s.rng.next() < 0.5) emitSplash(s.particles, landX + (s.rng.next() - 0.5) * 14, GROUND_Y - 2, 2, s.rng.next);
      }
      drawParticles(ctx, s.particles);
      drawSceneLight(ctx, st.minutes, today.id);
      const focusPlot = st.plots[s.focus];
      drawSinkArrow(ctx, focusPlot);
      drawSoilProbe(ctx, focusPlot);
      // the stakes' writing stays readable over the water stream, the probe and Ottilie walking past
      const ripenIn = new Map(ripeningForecast(st).map((f) => [f.plot, f.nights]));
      for (const plot of st.plots) drawStakeLabel(ctx, plot, 0, ripenIn.get(plot.index));
      drawWeatherFx(ctx, today.id, t);
      drawHeadline(ctx, headlineNumbers(st, s.focus)); // the same plot the probe and the cards explain
      if (!s.panel || s.panel === 'choice') drawGrowthTimelapse(ctx, focusPlot, t, 796, 50); // the choice sits left, clear of it
      drawTopBar(ctx, st);
      s.buttons.clear();
      drawBottomBar(ctx, st, s.buttons);
      if (!s.panel) drawEndDayButton(ctx, s.buttons, endDay);
      drawExplainCards(ctx, st, s.focus);
      drawToast(ctx, s.toast);
      if (s.panel === 'market') drawMarketPanel(ctx, st, s.buttons, () => { s.panel = null; });
      if (s.panel === 'help') drawHelpPanel(ctx);
      if (s.panel === 'choice') drawChoicePanel(ctx, s.choice, s.buttons, (k) => {
        const line = resolveChoice(st, s.choice, k, makeRng(hashSeed('choice', st.seed, st.year, st.season, st.day)));
        s.panel = null;
        app.goNight(line);
      });
      if (!s.panel) text(ctx, 'H: how to play · M: stall · B: almanac · Enter: end day', 1014, BOTTOM_Y - 8, { size: 10, align: 'right', color: 'rgba(255,250,235,0.85)', font: SANS, shadow: 'rgba(0,0,0,0.5)' });
      if (!s.panel && st.year === 1 && st.season === 0 && st.day <= 2) drawFirstDaysTip(ctx, st);
    },
  };
}

/** A gentle tip for the first two mornings, until the player has the hang of it. */
function drawFirstDaysTip(ctx, st) {
  const sown = st.plots.some((p) => p.plant);
  const tip = sown
    ? 'Tip: click a sown plot to water it (R refills the can) · the water sinks one layer tonight · Enter ends the day'
    : 'Tip: pick a seed packet (1-8), then click an empty plot to sow it · H shows every key';
  // under the headline, clear of Ottilie wherever she stands, and as wide as its words
  ctx.font = `bold 12.5px ${SANS}`;
  const w = Math.min(1000, ctx.measureText(tip).width + 28);
  ctx.fillStyle = 'rgba(30,24,18,0.62)';
  ctx.fillRect(512 - w / 2, 136, w, 24);
  text(ctx, tip, 512, 153, { size: 12.5, weight: 'bold', align: 'center', color: '#fff6e0', font: SANS });
}

/** The headline's second line: the soak in focus, in millimetres and centimetres. */
function headlineNumbers(st, i) {
  const plot = st.plots[i];
  if (!plot) return '';
  const spare = Math.max(0, plot.soil.water[0] - LAYERS[0].cap * LAYERS[0].keep);
  const sinks = (spare * 0.55).toFixed(1);
  if (plot.plant && !plot.plant.dead) {
    const crop = cropById(plot.plant.id);
    const d = rootDepthCm(crop, plot.plant.growth);
    const where = d > 30 ? 'the deep clay' : d > 12 ? 'the subsoil' : 'the topsoil';
    return `Plot ${i + 1}: ${sinks} mm sinks to the subsoil tonight · ${crop.name.toLowerCase()} roots at ${d} cm drink ${where}`;
  }
  return `Plot ${i + 1}: ${sinks} mm sinks to the subsoil tonight, the clay the night after`;
}

/** A blue arrow across the topsoil/subsoil line of the plot in focus: tonight's sinking, in mm. */
function drawSinkArrow(ctx, plot) {
  const spare = Math.max(0, plot.soil.water[0] - LAYERS[0].cap * LAYERS[0].keep);
  if (spare < 0.3) return;
  const x = plot.x - 14;
  const y0 = depthY(4);
  const y1 = depthY(20);
  ctx.strokeStyle = 'rgba(160,215,245,0.95)';
  ctx.fillStyle = 'rgba(160,215,245,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1 - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, y1 - 8); ctx.lineTo(x + 6, y1 - 8); ctx.lineTo(x, y1); ctx.fill();
  text(ctx, `${(spare * 0.55).toFixed(1)} mm ↓`, x - 8, y1 - 2, { size: 9.5, weight: 'bold', align: 'right', color: '#e8f6ff', font: SANS, shadow: 'rgba(0,0,0,0.6)' });
}

/** Where one litre went, in the words of the cross-section: "+4 mm in the topsoil". */
function soakWords(landed) {
  const [top, sub, deep] = landed.map((mm) => Math.round(mm * 10) / 10);
  if (top > 0 && sub > 0) return `+${top} mm topsoil, +${sub} mm subsoil`;
  if (top > 0) return `+${top} mm in the topsoil`;
  if (sub > 0) return `+${sub} mm straight to the subsoil`;
  if (deep > 0) return `+${deep} mm down to the clay`;
  return 'The soil here is full';
}

/** "End the day": the night's sinking and growing, one click (or Enter) away, under the timelapse. */
function drawEndDayButton(ctx, buttons, onEnd) {
  const w = 124;
  const h = 24;
  const x = 1012 - w;
  const y = 148;
  ctx.fillStyle = '#2c2742';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.fillStyle = '#f3e7b0'; // a crescent moon
  ctx.beginPath(); ctx.arc(x + 15, y + 12, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2742';
  ctx.beginPath(); ctx.arc(x + 18.5, y + 9.5, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'End the day ⏎', x + 28, y + 16.5, { size: 11.5, weight: 'bold', color: '#fff6e0', font: SANS });
  buttons.add(x, y, w, h, onEnd, null, 'endday');
}
