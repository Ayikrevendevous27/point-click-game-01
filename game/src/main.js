// main.js — the game loop and the player's hands.
// One job: wire the canvas, the mouse and the keyboard to the scene, the
// hotspots, the dialogue, the inventory and the puzzle, and draw them all.

import { VIEW_W, VIEW_H, drawScene } from './scene.js';
import { hotspotAt, drawHotspotHints, drawHoverLabel } from './hotspots.js';
import { INTRO_LINE } from './dialogue.js';
import { drawInventory, slotAt, stripRect } from './inventory.js';
import { freshState, clickHotspot } from './puzzle.js';
import { ensureAudio, playClick, playPour, playGlow, playUnlock, playWin, playNope, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = freshState();
state.dialogue = INTRO_LINE;

let hovered = null;
let mouse = { x: -1, y: -1 };
let scale = 1;
let offsetX = 0;
let offsetY = 0;
let prevBrewed = false;
let prevGiven = false;
let prevWon = false;

const WIN_BUTTON = { x: VIEW_W / 2 - 110, y: 452, w: 220, h: 52 };

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  offsetX = (canvas.width - VIEW_W * scale) / 2;
  offsetY = (canvas.height - VIEW_H * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toLogical(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left - offsetX) / scale,
    y: (e.clientY - rect.top - offsetY) / scale,
  };
}

function setCursor() {
  canvas.style.cursor = hovered ? 'pointer' : 'default';
}

canvas.addEventListener('mousemove', (e) => {
  const p = toLogical(e);
  mouse = p;
  hovered = hotspotAt(p.x, p.y);
  if (!hovered && state.won) {
    hovered = null;
  }
  setCursor();
});

canvas.addEventListener('click', (e) => {
  ensureAudio();
  const p = toLogical(e);
  if (state.won) {
    if (p.x >= WIN_BUTTON.x && p.x <= WIN_BUTTON.x + WIN_BUTTON.w &&
        p.y >= WIN_BUTTON.y && p.y <= WIN_BUTTON.y + WIN_BUTTON.h) {
      restart();
    }
    return;
  }
  // Inventory first: picking up or putting down an object.
  const slotId = slotAt(state.inventory, p.x, p.y);
  if (slotId) {
    state.selectedId = state.selectedId === slotId ? null : slotId;
    playClick();
    return;
  }
  const h = hotspotAt(p.x, p.y);
  if (h) {
    const before = state.dialogue;
    clickHotspot(state, h.id);
    if (state.dialogue !== before) announce(state.dialogue);
    if (state.teaBrewed && !prevBrewed) playPour();
    else if (state.teaGiven && !prevGiven) playGlow();
    else if (state.won && !prevWon) { playUnlock(); playWin(); }
    else if (state.dialogue && state.dialogue.text.startsWith('Hmm')) playNope();
    else playClick();
    prevBrewed = state.teaBrewed;
    prevGiven = state.teaGiven;
    prevWon = state.won;
  } else if (p.y < stripRect().y) {
    // A click on empty scenery clears the selection, never the story.
    state.selectedId = null;
  }
});

window.addEventListener('keydown', (e) => {
  ensureAudio();
  if (e.key >= '1' && e.key <= '4') {
    const id = state.inventory[Number(e.key) - 1];
    if (id) {
      state.selectedId = state.selectedId === id ? null : id;
      playClick();
    }
  } else if (e.key === 'Escape') {
    state.selectedId = null;
  } else if (e.key.toLowerCase() === 'm') {
    toggleMute();
  }
});

function announce(line) {
  if (!line) return;
  statusEl.textContent = `${line.speaker}: ${line.text}`;
}

function restart() {
  const fresh = freshState();
  Object.assign(state, fresh);
  state.dialogue = {
    speaker: 'Rara',
    text: 'Malam yang baru, Kunang yang baru tersesat... eh, maksudku: ayo bantu dia lagi dari awal!',
  };
  prevBrewed = false;
  prevGiven = false;
  prevWon = false;
  announce(state.dialogue);
}

function drawDialogueBox(t) {
  const d = state.dialogue;
  if (!d) return;
  // Kept to the right so the kettle and stove stay visible on the left.
  const x = 330;
  const y = 536;
  const w = VIEW_W - x - 60;
  const h = 96;
  ctx.fillStyle = 'rgba(18,14,28,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,106,0.65)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffd66a';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(d.speaker, x + 20, y + 26);
  ctx.fillStyle = '#f5eedd';
  ctx.font = '16px system-ui, sans-serif';
  wrapText(d.text, x + 20, y + 50, w - 40, 21);
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawTitle() {
  ctx.fillStyle = 'rgba(18,14,28,0.55)';
  ctx.beginPath();
  ctx.roundRect(18, 14, 500, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd66a';
  ctx.font = '700 21px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Warung Senja', 32, 38);
  ctx.fillStyle = '#f5eedd';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Bantu Kunang pulang sebelum fajar', 190, 38);
}

function drawWinOverlay(t) {
  ctx.fillStyle = 'rgba(30,16,40,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const g = ctx.createLinearGradient(0, 120, 0, 480);
  g.addColorStop(0, 'rgba(255,190,110,0.95)');
  g.addColorStop(1, 'rgba(214,110,90,0.95)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 330, 150, 660, 340, 18);
  ctx.fill();
  ctx.strokeStyle = '#fff2c0';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#3a2417';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText('Kunang Pulang!', VIEW_W / 2, 224);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Sebelum fajar menyingsing, Kunang terbang pulang', VIEW_W / 2, 272);
  ctx.fillText('dengan cahaya yang kembali terang — berkat teh', VIEW_W / 2, 298);
  ctx.fillText('melati hangat dari Warung Senja.', VIEW_W / 2, 324);
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`Diselesaikan dalam ${state.steps} klik. Terima kasih sudah bermain!`, VIEW_W / 2, 366);
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.004);
  ctx.fillStyle = `rgba(58,36,23,${0.85 + pulse * 0.15})`;
  ctx.beginPath();
  ctx.roundRect(WIN_BUTTON.x, WIN_BUTTON.y, WIN_BUTTON.w, WIN_BUTTON.h, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe696';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Main Lagi', VIEW_W / 2, WIN_BUTTON.y + WIN_BUTTON.h / 2 + 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function frame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#141a2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawScene(ctx, t, state);
  drawHotspotHints(ctx, t, hovered ? hovered.id : null);
  drawTitle();
  drawDialogueBox(t);
  drawInventory(ctx, t, state.inventory, state.selectedId);
  if (hovered && mouse.x >= 0) drawHoverLabel(ctx, hovered, mouse.x, mouse.y);
  if (state.won) drawWinOverlay(t);
  requestAnimationFrame(frame);
}

announce(state.dialogue);
requestAnimationFrame(frame);

// Test hook: lets the maker drive the game from a script (screenshots,
// play-testing). Not part of play; players use mouse and keyboard.
window.__warung = {
  state,
  clickHotspot: (id) => clickHotspot(state, id),
  select: (id) => { state.selectedId = id; },
  restart,
};
