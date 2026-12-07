// puzzle.js — the story's state machine.
// One job: remember what the player has done, and decide what happens when
// they use an object on a hotspot (or just click a hotspot on its own).

import { kunangLine, raraLine, wrongUseLine, kettleLine, shrineLine } from './dialogue.js';

/** A fresh game: Rara carries tea leaves and a cup; Kunang is still a stranger. */
export function freshState() {
  return {
    inventory: ['leaves', 'cup'],
    selectedId: null,
    metKunang: false,
    teaBrewed: false,
    teaGiven: false,
    keyFound: false,
    doorOpen: false,
    won: false,
    dialogue: null,
    steps: 0,
  };
}

function take(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selectedId === id) state.selectedId = null;
}

function give(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

/**
 * Resolve one click on a hotspot. Returns nothing; it mutates the state and
 * sets the dialogue line the characters answer with, at once.
 */
export function clickHotspot(state, hotspotId) {
  const used = state.selectedId;
  state.steps++;

  if (used) {
    state.selectedId = null;
    if (used === 'leaves' && hotspotId === 'kettle') return brewTea(state);
    if (used === 'tea' && hotspotId === 'kunang') return giveTea(state);
    if (used === 'key' && hotspotId === 'shrine') return unlockShrine(state);
    state.dialogue = wrongUseLine(used, hotspotId);
    return;
  }

  switch (hotspotId) {
    case 'kunang': {
      if (!state.metKunang) state.metKunang = true;
      if (state.teaBrewed && !state.teaGiven) return giveTea(state);
      state.dialogue = kunangLine(state);
      return;
    }
    case 'rara':
      state.dialogue = raraLine(state);
      return;
    case 'kettle': {
      if (!state.teaBrewed && state.inventory.includes('leaves')) return brewTea(state);
      state.dialogue = kettleLine(state);
      return;
    }
    case 'shrine': {
      if (!state.doorOpen && state.inventory.includes('key')) return unlockShrine(state);
      state.dialogue = shrineLine(state);
      return;
    }
    default:
      state.dialogue = null;
  }
}

function brewTea(state) {
  take(state, 'leaves');
  give(state, 'tea');
  state.teaBrewed = true;
  state.dialogue = {
    speaker: 'Rara',
    text: 'Sluuurp... wanginya! Teh melati hangat sudah jadi. Secangkir untuk Kunang — dia pasti langsung bersinar lagi.',
  };
}

function giveTea(state) {
  take(state, 'tea');
  state.teaGiven = true;
  state.keyFound = true;
  give(state, 'key');
  state.dialogue = {
    speaker: 'Kunang',
    text: 'Gluk... gluk... Hangatnya! Cahayaku kembali — terang sekali! Eh, kunci kuningan ini jatuh dari sayapku. Ini kunci pintu kuil!',
  };
}

function unlockShrine(state) {
  take(state, 'key');
  state.doorOpen = true;
  state.won = true;
  state.dialogue = {
    speaker: 'Kunang',
    text: 'Klik! Pintu kuil terbuka dan cahaya hangat menyambutku. Aku pulang sebelum fajar — terima kasih, Rara!',
  };
}
