// hotspots.js — the things in the scene you can click.
// One job: know where each hotspot is, which one the mouse is over, and draw
// the soft pulse that says "this answers back".

export const HOTSPOTS = [
  {
    id: 'kunang',
    label: 'Kunang, roh kunang-kunang',
    x: 900, y: 300, r: 62,
    hint: 'Seekor roh kunang-kunang kecil melayang gelisah.',
  },
  {
    id: 'rara',
    label: 'Rara, penjaga warung',
    x: 566, y: 400, r: 78,
    hint: 'Rara tersenyum dari balik meja warung.',
  },
  {
    id: 'kettle',
    label: 'Kendi teh di atas tungku',
    x: 216, y: 512, r: 64,
    hint: 'Air di kendi mengepul pelan di atas api.',
  },
  {
    id: 'shrine',
    label: 'Pintu kuil kecil',
    x: 1105, y: 478, r: 72,
    hint: 'Kuil kecil di tepi jalan. Pintunya terkunci.',
  },
];

/** The hotspot under a logical point, or null. Topmost (last drawn) wins. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

/** Draw the gentle breathing ring that marks every usable hotspot. */
export function drawHotspotHints(ctx, t, hoveredId) {
  for (const h of HOTSPOTS) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 0.002 + h.x);
    const isHover = h.id === hoveredId;
    ctx.strokeStyle = isHover
      ? 'rgba(255,230,150,0.95)'
      : `rgba(255,230,150,${0.18 + pulse * 0.22})`;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r + (isHover ? 5 : pulse * 3), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (isHover) {
      ctx.fillStyle = 'rgba(255,230,150,0.10)';
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Draw the floating label next to the cursor for the hovered hotspot. */
export function drawHoverLabel(ctx, hotspot, mx, my) {
  ctx.font = '600 15px system-ui, sans-serif';
  const w = ctx.measureText(hotspot.label).width + 22;
  let x = mx + 18;
  let y = my - 34;
  if (x + w > 1280) x = mx - w - 14;
  if (y < 8) y = my + 24;
  ctx.fillStyle = 'rgba(20,16,28,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 28, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,150,0.7)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffe696';
  ctx.textBaseline = 'middle';
  ctx.fillText(hotspot.label, x + 11, y + 15);
}
