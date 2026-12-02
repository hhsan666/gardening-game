// The garden's one rule, said once, in the sky and with its numbers: water sinks one layer a night
// (topsoil to 12 cm, subsoil to 30, clay to 60), a litre wets 4 mm, and a crop drinks only where its
// roots reach. The third line backs it with today's own numbers.
import { text, SERIF, SANS } from '../render/text.js';

export function drawHeadline(ctx, line2, night = 0) {
  const ink = night > 0.5 ? '#f3ead2' : '#2f3b2a';
  const glow = night > 0.5 ? 'rgba(0,0,0,0.45)' : 'rgba(255,250,235,0.75)';
  // the rule with its own numbers: the three layers' depths and how much a can-litre wets
  text(ctx, 'WATER SINKS ONE LAYER A NIGHT: 12 → 30 → 60 cm', 16, 72, { size: 24, weight: 'bold', font: SERIF, color: ink, shadow: glow, maxWidth: 760 });
  text(ctx, 'ROOTS DRINK ONLY WHERE THEY REACH · 1 L = 4 mm', 16, 100, { size: 24, weight: 'bold', font: SERIF, color: ink, shadow: glow, maxWidth: 760 });
  if (line2) text(ctx, line2, 17, 121, { size: 13, weight: 'bold', font: SANS, color: night > 0.5 ? '#d9e6f0' : '#2f5a6e', shadow: glow });
}
