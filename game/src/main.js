// Underloam boots here: find the canvas, read the garden's seed from the address (?seed=…), make
// the input, the app and the loop. Nothing is fetched; every picture and sound is made in code.
import { createApp } from './app.js';
import { createInput } from './core/input.js';
import { startLoop } from './core/loop.js';
import { setupCanvas } from './render/canvas.js';

function bootUnderloam() {
  const canvas = document.getElementById('garden');
  const params = new URLSearchParams(window.location.search);
  const seed = Number.parseInt(params.get('seed') ?? '226', 10) || 226;
  const surface = setupCanvas(canvas);
  const input = createInput(canvas);
  const app = createApp(seed);
  window.underloam = app;

  let clock = 0;
  startLoop(
    (dt) => {
      const scaled = dt * app.timeScale;
      clock += scaled;
      app.update(scaled, input, clock);
      input.endFrame();
    },
    (t) => {
      surface.begin();
      app.draw(surface.ctx, t);
    },
  );
}

bootUnderloam();
