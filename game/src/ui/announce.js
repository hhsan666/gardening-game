// Screen-reader announcements: the same short news the toasts and the night show, written into the
// page's polite live region (#status), so the garden can be followed without seeing the canvas.
export function announce(words) {
  if (typeof document === 'undefined' || !words) return;
  const el = document.getElementById('status');
  if (el) el.textContent = String(words);
}
