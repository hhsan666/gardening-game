// A gentle tip for the first two mornings, under the headline, until the player has the hang of it.
import { text, SANS } from '../render/text.js';

/** A gentle tip for the first two mornings, until the player has the hang of it. */
export function drawFirstDaysTip(ctx, st) {
  const sown = st.plots.some((p) => p.plant);
  const tip = sown
    ? 'Tip: click a sown plot to water it (R refills the can) · the water sinks one layer tonight · Enter or the moon button ends the day'
    : 'Tip: pick a seed packet (1-8), then click an empty plot to sow it · H shows every key';
  // under the headline, clear of Ottilie wherever she stands, and as wide as its words
  ctx.font = `bold 12.5px ${SANS}`;
  const w = Math.min(1000, ctx.measureText(tip).width + 28);
  ctx.fillStyle = 'rgba(30,24,18,0.62)';
  ctx.fillRect(512 - w / 2, 136, w, 24);
  text(ctx, tip, 512, 153, { size: 12.5, weight: 'bold', align: 'center', color: '#fff6e0', font: SANS });
}
