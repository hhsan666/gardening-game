// Click targets for panels, rebuilt every frame by whatever draws them: a rectangle and what a
// click on it does. The screen handles the click after drawing.
export function createButtons() {
  return {
    list: [],
    clear() { this.list = []; },
    add(x, y, w, h, onClick, key = null) { this.list.push({ x, y, w, h, onClick, key }); },
    /** Run the click under the mouse, or the button whose key was pressed. Returns true if one ran. */
    handle(input) {
      for (const b of this.list) {
        const hitMouse = input.mouse.clicked && input.mouse.x >= b.x && input.mouse.x <= b.x + b.w && input.mouse.y >= b.y && input.mouse.y <= b.y + b.h;
        const hitKey = b.key && input.pressed.has(b.key);
        if (hitMouse || hitKey) { b.onClick(); return true; }
      }
      return false;
    },
    hover(input) {
      return this.list.find((b) => input.mouse.x >= b.x && input.mouse.x <= b.x + b.w && input.mouse.y >= b.y && input.mouse.y <= b.y + b.h) ?? null;
    },
  };
}
