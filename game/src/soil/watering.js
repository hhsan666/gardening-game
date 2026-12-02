// Pouring from the can. Water lands on the topsoil at once (it darkens as you pour); what the
// topsoil cannot hold slips straight into the subsoil, and a Deep Spike sends it there directly.
import { LAYERS, MM_PER_LITRE } from './soil-layers.js';

/** Pour `litres` onto a plot's soil. Returns the millimetres that landed in each layer. */
export function pourOnSoil(soil, litres, { deep = false } = {}) {
  const mm = litres * MM_PER_LITRE;
  const landed = [0, 0, 0];
  const first = deep ? 1 : 0;
  let left = mm;
  for (let i = first; i < LAYERS.length && left > 0; i += 1) {
    const room = LAYERS[i].cap - soil.water[i];
    const take = Math.max(0, Math.min(room, left));
    soil.water[i] += take;
    landed[i] += take;
    left -= take;
  }
  return landed;
}

/** Where one litre went, in the words of the cross-section: "+4 mm in the topsoil". */
export function describeSoak(landed) {
  const [top, sub, deep] = landed.map((mm) => Math.round(mm * 10) / 10);
  if (top > 0 && sub > 0) return `+${top} mm topsoil, +${sub} mm subsoil`;
  if (top > 0) return `+${top} mm in the topsoil`;
  if (sub > 0) return `+${sub} mm straight to the subsoil`;
  if (deep > 0) return `+${deep} mm down to the clay`;
  return 'The soil here is full';
}

