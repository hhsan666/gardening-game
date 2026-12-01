// Keyboard and mouse, in the game's 1024x640 virtual coordinates. Screens read `pressed` (this frame)
// and `held` (still down); a click is a press of the left button with its virtual position.
export const VIEW_W = 1024;
export const VIEW_H = 640;

export function createInput(canvas) {
  const input = {
    held: new Set(),
    pressed: new Set(),
    mouse: { x: -1, y: -1, down: false, clicked: false, rightClicked: false, shift: false, wheel: 0 },
    endFrame() {
      this.pressed.clear();
      this.mouse.clicked = false;
      this.mouse.rightClicked = false;
      this.mouse.wheel = 0;
    },
    /** Whether any of the given keys went down this frame. */
    hit(...keys) { return keys.some((k) => this.pressed.has(k)); },
  };

  const toView = (e) => {
    const r = canvas.getBoundingClientRect();
    const scale = Math.min(r.width / VIEW_W, r.height / VIEW_H);
    const ox = r.left + (r.width - VIEW_W * scale) / 2;
    const oy = r.top + (r.height - VIEW_H * scale) / 2;
    input.mouse.x = (e.clientX - ox) / scale;
    input.mouse.y = (e.clientY - oy) / scale;
  };

  window.addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!input.held.has(key)) input.pressed.add(key);
    input.held.add(key);
    input.mouse.shift = e.shiftKey;
    if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.key)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    input.held.delete(key);
    input.mouse.shift = e.shiftKey;
  });
  window.addEventListener('blur', () => input.held.clear());
  canvas.addEventListener('mousemove', toView);
  canvas.addEventListener('mousedown', (e) => {
    toView(e);
    input.mouse.shift = e.shiftKey;
    if (e.button === 0) { input.mouse.down = true; input.mouse.clicked = true; }
    if (e.button === 2) input.mouse.rightClicked = true;
  });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { input.mouse.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  return input;
}
