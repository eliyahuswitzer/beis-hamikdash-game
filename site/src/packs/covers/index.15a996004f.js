import { mode, T } from '../../engine/lang.js';
import { MISSIONS } from '../../data/catalog.js';
// A painted picture for each story and each korban with a story: on its button, and at the top of its first screen, where some of them move.
// The pictures were painted by AI (textures/covers/). They show places, animals and things. The people of a story are not shown, or only from behind.
// All pictures are in one file, 4 in a row, in the order of ALL. All films are in one file too, 8 seconds each, in the order of FILMS. Nothing is loaded before it is needed.
const ALL = ['story-chana', 'story-shmuel', 'story-shlomo', 'story-oil', 'story-doves', 'story-stone', 'story-cloak', 'story-loan', 'story-lamb', 'story-fig', 'story-wheat', 'story-fit', 'story-hillel',
  'par-helem', 'asham-taluy', 'stubborn-ox', 'choni-bull', 'hillels-tail', 'metzora', 'shepherd-nazir', 'handful-of-flour', 'hidden-omer', 'nasis-goat', 'ezras-goats'], ROWS = 6;
const LONG = 8, FILMS = ['story-chana', 'story-shmuel', 'story-oil', 'story-doves', 'story-lamb', 'story-fig', 'story-wheat', 'story-hillel', 'stubborn-ox', 'choni-bull', 'hillels-tail', 'metzora', 'shepherd-nazir', 'hidden-omer', 'ezras-goats'];
const file = name => new URL(`../../../${name.endsWith('.mp4') ? 'films/c-08500e231e' : 'covers-f809f284e2'}/${name}`, import.meta.url).href;

function picture(id) {
  const i = ALL.indexOf(id), e = document.createElement('i'); e.className = 'cover'; e.setAttribute('aria-hidden', 'true');
  e.style.backgroundImage = `url("${file('covers.webp')}")`; e.style.backgroundPosition = `${i % 4 / 3 * 100}% ${Math.floor(i / 4) / (ROWS - 1) * 100}%`; return e;
}
// The film lies over its picture, plays once, and stays on its last moment. If it can't be loaded, or its place in the file can't be reached, the picture is there.
let playing = null;
function film(id, on) {
  const v = playing = document.createElement('video'), from = FILMS.indexOf(id) * LONG, off = () => { v.onerror = null; v.remove(); v.removeAttribute('src'); v.load(); };
  const to = from + LONG - .15, part = `#t=${from + .02},${to}`; // the browser stops at the end of its part. If it runs on, it goes back
  v.ontimeupdate = () => { if (v.currentTime > to + .1) { v.pause(); v.currentTime = to; } };
  // Some servers send only whole files, and then a place in the file can't be reached before all of it is here.
  let all = false; const whole = () => { if (all || !v.isConnected) return off(); all = true; fetch(file('covers.mp4')).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { if (v.isConnected) v.src = URL.createObjectURL(b) + part; }).catch(off); };
  v.muted = v.playsInline = v.disablePictureInPicture = true; v.preload = 'metadata'; v.tabIndex = -1; v.onerror = off;
  v.onloadedmetadata = () => { v.currentTime = from + .02; };
  v.onseeked = () => { if (v.currentTime < from || v.currentTime > to + .1) return whole(); v.onseeked = null; if (v.src.startsWith('blob:')) URL.revokeObjectURL(v.src.split('#')[0]); v.play().then(() => { v.classList.add('on'); }, off); };
  v.src = file('covers.mp4') + part; on.append(v);
}
// The names on the buttons are in the player's language, so they are looked up in that language.
let names = null, lang = '';
function idOf(b) {
  if (b.dataset.story) return b.dataset.story; if (lang !== mode() || !names) { lang = mode(); names = new Map(MISSIONS.map(m => [T(m.name), m.id])); }
  return names.get(b.querySelector('b')?.textContent);
}
let begins = null; // the mission whose first screen is about to open
function dress(w, sheet) {
  if (playing && !playing.isConnected) { playing.onerror = null; playing.removeAttribute('src'); playing.load(); playing = null; }
  for (const b of sheet.querySelectorAll('.big')) if (!b.querySelector('.cover')) { const id = idOf(b); if (ALL.includes(id)) { b.classList.add('covered'); b.prepend(picture(id)); } }
  const d = begins, h = sheet.querySelector(':scope > h2'); begins = null; if (!d || !h || !ALL.includes(d.id)) return;
  const e = picture(d.id); e.classList.add('wide'); h.before(e); if (FILMS.includes(d.id) && e.offsetHeight && !w.calm && !navigator.connection?.saveData) film(d.id, e);
}
const system = {
  id: 'covers',
  start(w) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./covers.2838e58cdb.css', import.meta.url).href; document.head.append(css);
    w.on('mission', e => { begins = e.def; });
    const sheet = document.getElementById('sheet'); new MutationObserver(() => dress(w, sheet)).observe(sheet, { childList: true });
  },
};
export default { id: 'covers', systems: [system] };
