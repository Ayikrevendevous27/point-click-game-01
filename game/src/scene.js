// scene.js — paints the whole Warung Senja scene with canvas vector art.
// One job: draw the dusk sky, the village, the stall, Rara, Kunang and the
// little shrine. No images, no network: every shape is drawn here.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// Fixed star field so the sky never flickers between frames.
const STARS = [];
{
  let seed = 20261207;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let i = 0; i < 90; i++) {
    STARS.push({ x: rnd() * VIEW_W, y: rnd() * 300, r: 0.6 + rnd() * 1.4, tw: rnd() * Math.PI * 2 });
  }
}

// Fireflies drifting over the grass, drawn as soft amber dots.
const FLIES = [];
for (let i = 0; i < 14; i++) {
  FLIES.push({
    bx: 60 + i * 86, by: 560 + (i % 4) * 26,
    ax: 18 + (i % 3) * 10, ay: 8 + (i % 2) * 6,
    sp: 0.4 + (i % 5) * 0.12, ph: i * 1.7,
  });
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  g.addColorStop(0, '#171f3d');
  g.addColorStop(0.45, '#3a2b55');
  g.addColorStop(0.75, '#8a4a52');
  g.addColorStop(1, '#d97b45');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 470);

  for (const s of STARS) {
    const a = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.0006 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Low moon with a soft halo.
  const mg = ctx.createRadialGradient(1080, 110, 10, 1080, 110, 90);
  mg.addColorStop(0, 'rgba(255,244,200,0.85)');
  mg.addColorStop(0.35, 'rgba(255,244,200,0.28)');
  mg.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(980, 10, 200, 200);
  ctx.fillStyle = '#ffefc0';
  ctx.beginPath();
  ctx.arc(1080, 110, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,190,140,0.7)';
  ctx.beginPath();
  ctx.arc(1068, 100, 6, 0, Math.PI * 2);
  ctx.arc(1092, 120, 4, 0, Math.PI * 2);
  ctx.fill();
}

function distantVillage(ctx) {
  // Far hills.
  ctx.fillStyle = '#2c2340';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(240, 380, 520, 450);
  ctx.quadraticCurveTo(820, 520, 1080, 430);
  ctx.quadraticCurveTo(1200, 400, VIEW_W, 440);
  ctx.lineTo(VIEW_W, 470);
  ctx.closePath();
  ctx.fill();

  // Rooftops with lit windows on the left horizon.
  ctx.fillStyle = '#241b33';
  const houses = [[60, 420, 90, 46], [170, 428, 70, 38], [990, 424, 84, 42]];
  for (const [x, y, w, h] of houses) {
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x + w / 2, y - 26);
    ctx.lineTo(x + w + 8, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffca6a';
    ctx.fillRect(x + w / 2 - 6, y + 12, 12, 14);
    ctx.fillStyle = '#241b33';
  }

  // Banana-tree silhouettes framing the scene.
  drawBanana(ctx, 40, 470, 1.15);
  drawBanana(ctx, 1240, 470, 1.0);
}

function drawBanana(ctx, x, baseY, s) {
  ctx.strokeStyle = '#1d2a24';
  ctx.lineWidth = 9 * s;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + 8 * s, baseY - 90 * s, x - 4 * s, baseY - 150 * s);
  ctx.stroke();
  ctx.fillStyle = '#22382c';
  for (let i = 0; i < 6; i++) {
    const a = -0.4 - i * 0.42;
    ctx.beginPath();
    ctx.moveTo(x - 4 * s, baseY - 150 * s);
    ctx.quadraticCurveTo(
      x + Math.cos(a) * 70 * s, baseY - 150 * s + Math.sin(a) * 55 * s - 20,
      x + Math.cos(a) * 105 * s, baseY - 150 * s + Math.sin(a) * 80 * s + 26,
    );
    ctx.quadraticCurveTo(
      x + Math.cos(a) * 55 * s, baseY - 150 * s + Math.sin(a) * 45 * s + 6,
      x - 4 * s, baseY - 150 * s,
    );
    ctx.fill();
  }
}

function ground(ctx) {
  const g = ctx.createLinearGradient(0, 460, 0, VIEW_H);
  g.addColorStop(0, '#4a3423');
  g.addColorStop(1, '#241a12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 460, VIEW_W, VIEW_H - 460);
  // Worn footpath to the stall.
  ctx.fillStyle = '#5d4630';
  ctx.beginPath();
  ctx.moveTo(560, 720);
  ctx.quadraticCurveTo(600, 560, 640, 470);
  ctx.lineTo(760, 470);
  ctx.quadraticCurveTo(720, 580, 700, 720);
  ctx.closePath();
  ctx.fill();
  // Grass tufts along the bottom edge.
  ctx.strokeStyle = '#2e4426';
  ctx.lineWidth = 3;
  for (let x = 20; x < VIEW_W; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 720);
    ctx.quadraticCurveTo(x + 4, 700, x - 2, 688);
    ctx.moveTo(x + 12, 720);
    ctx.quadraticCurveTo(x + 16, 698, x + 22, 690);
    ctx.stroke();
  }
}

function stall(ctx, t) {
  // Two posts and the striped awning.
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(330, 250, 16, 220);
  ctx.fillRect(700, 250, 16, 220);
  const sway = Math.sin(t * 0.0011) * 3;
  ctx.save();
  ctx.translate(0, sway * 0.3);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#c65a3c' : '#f2e3c6';
    const x = 300 + i * 56;
    ctx.beginPath();
    ctx.moveTo(x, 226);
    ctx.lineTo(x + 56, 226);
    ctx.lineTo(x + 50, 262);
    ctx.lineTo(x + 6, 262);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#7a3a22';
  ctx.fillRect(296, 222, 456, 8);
  ctx.restore();

  // Hanging paper lantern, warm and swaying.
  const lx = 524 + Math.sin(t * 0.0009) * 5;
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(lx, 262);
  ctx.lineTo(lx, 292);
  ctx.stroke();
  const lg = ctx.createRadialGradient(lx, 318, 6, lx, 318, 74);
  lg.addColorStop(0, 'rgba(255,190,90,0.55)');
  lg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(lx - 74, 244, 148, 148);
  ctx.fillStyle = '#ff9d45';
  ctx.beginPath();
  ctx.ellipse(lx, 318, 24, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07b28';
  ctx.fillRect(lx - 24, 312, 48, 5);
  ctx.fillRect(lx - 24, 322, 48, 5);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(lx - 8, 286, 16, 6);
  ctx.fillRect(lx - 8, 344, 16, 6);

  // Counter with jars, plates and a woven mat.
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(320, 470, 400, 18);
  ctx.fillStyle = '#54341c';
  ctx.fillRect(320, 488, 400, 84);
  ctx.fillStyle = '#7d5230';
  for (let x = 330; x < 710; x += 42) ctx.fillRect(x, 488, 4, 84);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(340, 452, 120, 18); // woven mat
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  for (let x = 348; x < 452; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 452);
    ctx.lineTo(x, 470);
    ctx.stroke();
  }
  // Jars of krupuk and sweets.
  drawJar(ctx, 620, 452, '#e8b64c');
  drawJar(ctx, 664, 452, '#c65a6a');
  // A plate of gorengan.
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.ellipse(560, 464, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98f3d';
  for (const [x, y] of [[548, 458], [562, 456], [574, 459]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawJar(ctx, x, y, color) {
  ctx.fillStyle = 'rgba(240,230,200,0.85)';
  rr(ctx, x, y - 26, 30, 34, 6);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x + 15, y - 4, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a2a';
  ctx.fillRect(x + 2, y - 32, 26, 7);
}

function stoveAndKettle(ctx, t, teaReady) {
  // Clay stove with a low fire, on the ground beside the stall.
  ctx.fillStyle = '#4c3a2c';
  rr(ctx, 166, 540, 96, 44, 8);
  ctx.fill();
  ctx.fillStyle = '#2e2118';
  rr(ctx, 178, 548, 72, 20, 5);
  ctx.fill();
  const fg = ctx.createRadialGradient(214, 566, 2, 214, 566, 26);
  fg.addColorStop(0, '#ffd76a');
  fg.addColorStop(0.6, '#ff8a3c');
  fg.addColorStop(1, 'rgba(255,90,40,0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(214, 566, 24, 0, Math.PI * 2);
  ctx.fill();

  // Brass kettle, steaming.
  ctx.fillStyle = '#b98a2e';
  ctx.beginPath();
  ctx.moveTo(188, 542);
  ctx.quadraticCurveTo(182, 508, 206, 500);
  ctx.lineTo(226, 500);
  ctx.quadraticCurveTo(250, 508, 244, 542);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6520';
  ctx.beginPath();
  ctx.moveTo(206, 500);
  ctx.lineTo(226, 500);
  ctx.lineTo(222, 490);
  ctx.lineTo(210, 490);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9ab4a';
  ctx.fillRect(214, 482, 5, 9);
  ctx.beginPath();
  ctx.arc(216, 480, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6520';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(244, 516);
  ctx.quadraticCurveTo(264, 510, 262, 528);
  ctx.stroke();
  // Steam wisps, stronger once the tea is brewed.
  ctx.strokeStyle = teaReady ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const ph = t * 0.0016 + i * 2.1;
    ctx.beginPath();
    for (let y = 0; y <= 44; y += 6) {
      const x = 216 + i * 8 - 8 + Math.sin(ph + y * 0.12) * 6;
      if (y === 0) ctx.moveTo(x, 486 - y);
      else ctx.lineTo(x, 486 - y);
    }
    ctx.stroke();
  }
}

function rara(ctx, t) {
  // Rara, the stall keeper's daughter, behind the counter.
  const bob = Math.sin(t * 0.0012) * 2;
  const cx = 566;
  const baseY = 472 + bob;
  // Back hair and bun.
  ctx.fillStyle = '#241a14';
  ctx.beginPath();
  ctx.arc(cx, baseY - 118, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, baseY - 142, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c65a3c';
  ctx.beginPath();
  ctx.arc(cx, baseY - 142, 5, 0, Math.PI * 2);
  ctx.fill();
  // Face.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(cx, baseY - 114, 21, 0, Math.PI * 2);
  ctx.fill();
  // Hair framing the face.
  ctx.fillStyle = '#241a14';
  ctx.beginPath();
  ctx.arc(cx, baseY - 122, 21, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx - 20, baseY - 108, 6, 16, 0.2, 0, Math.PI * 2);
  ctx.ellipse(cx + 20, baseY - 108, 6, 16, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eyes and smile.
  ctx.fillStyle = '#241a14';
  ctx.beginPath();
  ctx.arc(cx - 8, baseY - 114, 2.2, 0, Math.PI * 2);
  ctx.arc(cx + 8, baseY - 114, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, baseY - 106, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Kebaya top and apron.
  ctx.fillStyle = '#2e7d6b';
  ctx.beginPath();
  ctx.moveTo(cx - 34, baseY - 88);
  ctx.quadraticCurveTo(cx, baseY - 100, cx + 34, baseY - 88);
  ctx.lineTo(cx + 40, baseY - 10);
  ctx.lineTo(cx - 40, baseY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.moveTo(cx - 26, baseY - 60);
  ctx.lineTo(cx + 26, baseY - 60);
  ctx.lineTo(cx + 30, baseY - 10);
  ctx.lineTo(cx - 30, baseY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c65a3c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 26, baseY - 60);
  ctx.lineTo(cx + 26, baseY - 60);
  ctx.stroke();
  // Arms resting on the counter.
  ctx.strokeStyle = '#2e7d6b';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(cx - 32, baseY - 72);
  ctx.quadraticCurveTo(cx - 52, baseY - 40, cx - 44, baseY - 14);
  ctx.moveTo(cx + 32, baseY - 72);
  ctx.quadraticCurveTo(cx + 52, baseY - 40, cx + 44, baseY - 14);
  ctx.stroke();
}

function kunang(ctx, t, glow) {
  // Kunang, the lost firefly spirit: a small glowing orb with wings.
  const bx = 900;
  const by = 300 + Math.sin(t * 0.0013) * 14;
  const r = glow ? 30 : 20;
  const halo = ctx.createRadialGradient(bx, by, 4, bx, by, glow ? 130 : 80);
  halo.addColorStop(0, glow ? 'rgba(255,220,110,0.95)' : 'rgba(255,210,100,0.6)');
  halo.addColorStop(1, 'rgba(255,210,100,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(bx - 130, by - 130, 260, 260);
  // Wings.
  ctx.fillStyle = 'rgba(220,240,255,0.55)';
  const flap = Math.sin(t * 0.012) * 0.5;
  ctx.save();
  ctx.translate(bx, by - 8);
  ctx.rotate(-0.5 - flap * 0.3);
  ctx.beginPath();
  ctx.ellipse(-14, -12, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(bx, by - 8);
  ctx.rotate(0.5 + flap * 0.3);
  ctx.beginPath();
  ctx.ellipse(14, -12, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Body: a round spirit with a sleepy, hopeful face.
  const bg = ctx.createRadialGradient(bx - 6, by - 8, 2, bx, by, r);
  bg.addColorStop(0, '#fff6c0');
  bg.addColorStop(0.6, '#ffd76a');
  bg.addColorStop(1, '#f0a832');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a10';
  ctx.beginPath();
  ctx.arc(bx - 7, by - 3, 2.6, 0, Math.PI * 2);
  ctx.arc(bx + 7, by - 3, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a10';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(bx, by + 5, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Little feet dangling.
  ctx.strokeStyle = '#c98f2e';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(bx - 6, by + r - 2);
  ctx.lineTo(bx - 8, by + r + 9);
  ctx.moveTo(bx + 6, by + r - 2);
  ctx.lineTo(bx + 8, by + r + 9);
  ctx.stroke();
}

function shrine(ctx, doorOpen, t) {
  // The little roadside shrine at the right edge, home of the fireflies.
  const x = 1050;
  const y = 430;
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(x + 18, y + 96, 10, 44);
  ctx.fillRect(x + 82, y + 96, 10, 44);
  ctx.fillStyle = '#6b4426';
  rr(ctx, x, y, 110, 100, 6);
  ctx.fill();
  ctx.fillStyle = '#54341c';
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + 55, y - 34);
  ctx.lineTo(x + 122, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c65a3c';
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + 55, y - 34);
  ctx.lineTo(x + 122, y);
  ctx.lineTo(x + 110, y + 4);
  ctx.lineTo(x + 55, y - 26);
  ctx.lineTo(x, y + 4);
  ctx.closePath();
  ctx.fill();
  // Carved door: shut with a brass lock, or open with warm light spilling out.
  if (doorOpen) {
    const dg = ctx.createLinearGradient(x + 34, y + 30, x + 76, y + 96);
    dg.addColorStop(0, '#ffe9a8');
    dg.addColorStop(1, '#ff9d45');
    ctx.fillStyle = dg;
    ctx.fillRect(x + 34, y + 30, 42, 66);
    ctx.fillStyle = 'rgba(255,220,120,0.5)';
    ctx.beginPath();
    ctx.moveTo(x + 34, y + 96);
    ctx.lineTo(x + 76, y + 96);
    ctx.lineTo(x + 96, y + 130);
    ctx.lineTo(x + 14, y + 130);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#2e1c10';
    rr(ctx, x + 34, y + 30, 42, 66, 4);
    ctx.fill();
    ctx.strokeStyle = '#8a6520';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 38, y + 34, 34, 58);
    // Brass padlock.
    ctx.fillStyle = '#d9ab4a';
    rr(ctx, x + 47, y + 58, 16, 14, 3);
    ctx.fill();
    ctx.strokeStyle = '#d9ab4a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 55, y + 58, 6, Math.PI, 0);
    ctx.stroke();
  }
  // A tiny offering bowl beside the shrine.
  ctx.fillStyle = '#7d5230';
  ctx.beginPath();
  ctx.ellipse(x - 6, y + 128, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(x - 6, y + 124, 4, 0, Math.PI * 2);
  ctx.fill();
}

function fireflies(ctx, t) {
  for (const f of FLIES) {
    const x = f.bx + Math.sin(t * 0.0004 * f.sp + f.ph) * f.ax;
    const y = f.by + Math.cos(t * 0.0005 * f.sp + f.ph) * f.ay;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.001 + f.ph));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Draw the whole scene for the current game state. */
export function drawScene(ctx, t, state) {
  sky(ctx, t);
  distantVillage(ctx);
  ground(ctx);
  shrine(ctx, state.doorOpen, t);
  stoveAndKettle(ctx, t, state.teaBrewed);
  stall(ctx, t);
  rara(ctx, t);
  kunang(ctx, t, state.teaGiven);
  fireflies(ctx, t);
}
