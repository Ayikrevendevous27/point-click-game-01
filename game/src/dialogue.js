// dialogue.js — every line anyone says, and how the lines change once the
// characters remember what the player already did. One job: given the puzzle
// state, pick the right line for a speaker.

export const INTRO_LINE = {
  speaker: 'Rara',
  text: 'Selamat datang di Warung Senja! Eh — lihat, ada roh kunang-kunang tersesat di sana. Coba ajak dia bicara.',
};

/**
 * What Kunang says when clicked. Kunang remembers: first meeting, the plea
 * for warm tea, the thanks after the tea, and the goodbye at the open door.
 */
export function kunangLine(state) {
  if (state.won) {
    return { speaker: 'Kunang', text: 'Terima kasih, Rara! Cahayaku sudah cukup terang — aku pulang sekarang. Sampai jumpa di malam lain!' };
  }
  if (state.doorOpen) {
    return { speaker: 'Kunang', text: 'Pintunya terbuka! Rumahku sudah dekat. Terima kasih sudah menemaniku malam ini.' };
  }
  if (state.teaGiven) {
    return { speaker: 'Kunang', text: 'Tehnya hangat sekali... cahayaku kembali! Lihat — ada kunci kuningan jatuh dari sayapku. Pasti kunci pintu kuil itu!' };
  }
  if (state.teaBrewed) {
    return { speaker: 'Kunang', text: 'Itu teh melati, kan? Wanginya sampai ke sini... boleh aku minta secangkir? Dingin sekali malam ini.' };
  }
  if (state.metKunang) {
    return { speaker: 'Kunang', text: 'Aku Kunang. Aku tersesat dari rombongan kunang-kunang dan cahayaku meredup... Kalau aku minum teh hangat, mungkin cahayaku kembali.' };
  }
  return { speaker: 'Kunang', text: 'Bip... bip... Tolong? Aku tersesat. Jalan pulangku lewat kuil kecil itu, tapi cahayaku terlalu redup untuk menemukannya.' };
}

/**
 * What Rara says when clicked. She tracks the same story and nudges the
 * player toward the next step instead of repeating herself.
 */
export function raraLine(state) {
  if (state.won) {
    return { speaker: 'Rara', text: 'Kunang sudah pulang! Warung Senja memang tempat paling hangat di desa ini. Besok mampir lagi, ya?' };
  }
  if (state.teaGiven) {
    return { speaker: 'Rara', text: 'Kunci kuningan itu pasti untuk pintu kuil kecil di ujung jalan. Coba buka pintunya — Kunang sudah tidak sabar pulang.' };
  }
  if (state.teaBrewed) {
    return { speaker: 'Rara', text: 'Teh melatinya sudah jadi, masih mengepul! Antarkan ke Kunang sebelum dingin.' };
  }
  if (state.metKunang) {
    return { speaker: 'Rara', text: 'Kunang butuh teh hangat. Daun melati ada di tasmu — seduh di kendi atas tungku itu, lalu beri ke dia.' };
  }
  return { speaker: 'Rara', text: 'Malam ini warung ramai oleh kunang-kunang. Yang melayang di sana itu Kunang — sepertinya dia butuh bantuan. Sapa dia dulu.' };
}

/** Hints for using an item on the wrong thing, or clicking with no plan. */
export function wrongUseLine(itemId, hotspotId) {
  if (itemId === 'key' && hotspotId !== 'shrine') {
    return { speaker: 'Rara', text: 'Kunci kuningan itu bentuknya pas untuk gembok kuil kecil, bukan untuk itu.' };
  }
  if (itemId === 'tea' && hotspotId !== 'kunang') {
    return { speaker: 'Rara', text: 'Teh hangat ini untuk Kunang — dia yang kedinginan. Jangan dibuang sia-sia.' };
  }
  if (itemId === 'leaves' && hotspotId !== 'kettle') {
    return { speaker: 'Rara', text: 'Daun melati itu harus diseduh dulu di kendi atas tungku.' };
  }
  return { speaker: 'Rara', text: 'Hmm, sepertinya bukan begitu caranya. Coba pikirkan: apa yang sebenarnya dibutuhkan?' };
}

export function kettleLine(state) {
  if (state.teaBrewed) {
    return { speaker: 'Rara', text: 'Tehnya sudah jadi. Cangkirnya masih mengepul — cepat antar ke Kunang.' };
  }
  return { speaker: 'Rara', text: 'Airnya sudah mendidih. Kalau daun melati dimasukkan ke kendi ini, jadilah teh melati hangat.' };
}

export function shrineLine(state) {
  if (state.won) {
    return { speaker: 'Kunang', text: 'Rumahku... akhirnya aku pulang. Terima kasih, teman baik!' };
  }
  if (state.doorOpen) {
    return { speaker: 'Kunang', text: 'Pintu kuil terbuka dan cahaya hangat menyambutku. Ayo, sebelum fajar tiba!' };
  }
  return { speaker: 'Rara', text: 'Kuil kecil ini terkunci rapat. Gembok kuningan itu hanya terbuka oleh kunci kuningan.' };
}
