// inventory.js — the strip at the bottom of the screen and the objects in it.
// One job: hold what Rara carries, draw each object, and remember which one
// the player picked up to use.

export const ITEMS = {
  leaves: { id: 'leaves', name: 'Daun Melati', desc: 'Daun melati kering, harum sekali.' },
  cup: { id: 'cup', name: 'Cangkir', desc: 'Cangkir tanah liat kesayangan Rara.' },
  tea: { id: 'tea', name: 'Teh Melati Hangat', desc: 'Masih mengepul. Hangat sampai ke hati.' },
  key: { id: 'key', name: 'Kunci Kuningan', desc: 'Kecil, berkilau, bentuknya seperti sayap.' },
};

const SLOT_W = 92;
const SLOT_H = 64;
const STRIP_Y = 640;

export function stripRect() {
  return { x: 0, y: STRIP_Y, w: 1280, h: 80 };
}

/** Slot rectangles for the current inventory, centred in the strip. */
export function slotRects(inventory) {
  const total = inventory.length * (SLOT_W + 10) - 10;
  const startX = (1280 - total) / 2;
  return inventory.map((id, i) => ({
    id,
    x: startX + i * (SLOT_W + 10),
    y: STRIP_Y + 8,
    w: SLOT_W,
    h: SLOT_H,
  }));
}

/** Which inventory slot (if any) sits under a logical point. */
export function slotAt(inventory, x, y) {
  for (const s of slotRects(inventory)) {
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s.id;
  }
  return null;
}

function drawLeaf(ctx, cx, cy) {
  ctx.fillStyle = '#7fb069';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 16);
  ctx.quadraticCurveTo(cx + 14, cy - 6, cx + 8, cy + 12);
  ctx.quadraticCurveTo(cx - 2, cy + 18, cx - 10, cy + 8);
  ctx.quadraticCurveTo(cx - 14, cy - 6, cx, cy - 16);
  ctx.fill();
  ctx.strokeStyle = '#4e7a3f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 14);
  ctx.lineTo(cx, cy + 14);
  ctx.stroke();
}

function drawCup(ctx, cx, cy) {
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(cx - 14, cy - 8);
  ctx.lineTo(cx + 14, cy - 8);
  ctx.lineTo(cx + 10, cy + 12);
  ctx.lineTo(cx - 10, cy + 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c65a3c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx + 15, cy + 1, 7, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = '#c65a3c';
  ctx.fillRect(cx - 14, cy - 10, 28, 3);
}

function drawTea(ctx, cx, cy, t) {
  drawCup(ctx, cx, cy);
  ctx.fillStyle = '#d9a05a';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 8, 13, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    const ph = t * 0.003 + i;
    ctx.moveTo(cx + i * 7, cy - 12);
    ctx.quadraticCurveTo(cx + i * 7 + Math.sin(ph) * 3, cy - 20, cx + i * 7, cy - 26);
    ctx.stroke();
  }
}

function drawKey(ctx, cx, cy) {
  ctx.strokeStyle = '#d9ab4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx - 8, cy - 4, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 1, cy - 4);
  ctx.lineTo(cx + 16, cy - 4);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 12, cy - 4);
  ctx.lineTo(cx + 12, cy + 6);
  ctx.moveTo(cx + 16, cy - 4);
  ctx.lineTo(cx + 16, cy + 4);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,180,0.9)';
  ctx.beginPath();
  ctx.arc(cx - 11, cy - 7, 2, 0, Math.PI * 2);
  ctx.fill();
}

const DRAWERS = { leaves: drawLeaf, cup: drawCup, tea: drawTea, key: drawKey };

/** Draw the inventory strip: label, slots, objects, and the selected glow. */
export function drawInventory(ctx, t, inventory, selectedId) {
  ctx.fillStyle = 'rgba(16,12,24,0.82)';
  ctx.fillRect(0, STRIP_Y, 1280, 80);
  ctx.fillStyle = 'rgba(255,230,150,0.5)';
  ctx.fillRect(0, STRIP_Y, 1280, 2);
  ctx.fillStyle = '#ffe696';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('TAS RARA', 24, STRIP_Y + 40);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '13px system-ui, sans-serif';
  if (selectedId) {
    ctx.fillStyle = '#ffe696';
    ctx.font = 'italic 700 13px system-ui, sans-serif';
    ctx.fillText(`Memegang: ${ITEMS[selectedId].name} — klik tempat menggunakannya.`, 24, STRIP_Y + 60);
  } else {
    ctx.fillText('Klik benda untuk memilih, lalu klik tempat menggunakannya.', 24, STRIP_Y + 60);
  }

  for (const s of slotRects(inventory)) {
    const item = ITEMS[s.id];
    const selected = s.id === selectedId;
    ctx.fillStyle = selected ? 'rgba(255,214,106,0.28)' : 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.roundRect(s.x, s.y, s.w, s.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd66a' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    DRAWERS[s.id](ctx, s.x + s.w / 2, s.y + 26, t);
    ctx.fillStyle = selected ? '#ffe696' : '#e8e0d0';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, s.x + s.w / 2, s.y + s.h - 10);
    ctx.textAlign = 'left';
  }
}
