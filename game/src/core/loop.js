// The frame loop: a fixed 60 Hz update so animation and walking feel the same on every display,
// then one draw. `update(dt)` gets seconds; `draw(t)` gets the total time for idle animation.
export function startLoop(update, draw) {
  const STEP = 1 / 60;
  let last = performance.now();
  let acc = 0;
  let total = 0;
  const frame = (now) => {
    acc += Math.min(0.25, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      update(STEP);
      total += STEP;
      acc -= STEP;
    }
    draw(total);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
