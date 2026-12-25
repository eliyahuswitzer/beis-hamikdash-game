import { T } from '../../engine/lang.js';
// Short painted films of each building, one after the other. AI painted them over views of this game, and each was checked against the sources.
// The files are in textures/films/. None is loaded before someone opens the films.
const SETS = {
  sheini: [['sunrise', 'The Beis Hamikdash at sunrise'], ['city', 'The Beis Hamikdash and Yerushalayim'], ['nashim', 'In the Ezras Nashim'], ['azarah', 'In the Azarah'], ['mizbeach', 'The Mizbeach in the afternoon'], ['ramp', 'The Mizbeach and its ramp'], ['heichal', 'The Heichal'], ['dusk', 'After sunset'], ['night', 'The Mizbeach at night'], ['altar-night', 'By the steps of the Duchan at night']],
  mishkan: [['mishkan', 'The Mishkan at dawn'], ['mishkan-court', 'In the courtyard of the Mishkan'], ['mishkan-inside', 'Inside the Mishkan']],
  rishon: [['rishon', 'The first Beis Hamikdash'], ['rishon-yam', 'The Yam that Shlomo made'], ['rishon-heichal', 'The Heichal']],
  shlishi: [['shlishi', 'The third Beis Hamikdash'], ['shlishi-gate', 'A gate of the inner court at night']],
};
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = T(text); return e; };
const button = (text, go) => { const b = el('button', '', text); b.type = 'button'; b.onclick = go; return b; };

let box = null, film, name, note, list = [], at = 0, before = null;

function show(n) {
  at = (n + list.length) % list.length; const [id, title] = list[at];
  name.textContent = T(title) + (list.length > 1 ? ` (${at + 1}/${list.length})` : ''); note.hidden = true; box.classList.remove('ready');
  film.src = new URL(`../../../films/v-6bac2c2111/${id}.mp4`, import.meta.url).href; film.play().catch(() => { if (box && !film.error) film.controls = true; }); // a browser that wants another tap gets the player's own buttons
}
function open(w) {
  list = SETS[w.choice.building.id]; if (!list || box) return;
  before = document.activeElement; box = el('div', 'films'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T('Painted films'));
  film = document.createElement('video'); film.playsInline = true; film.volume = w.sound.volume?.world ?? 1; film.muted = !!w.sound.muted; film.loop = list.length === 1;
  film.onplaying = () => box?.classList.add('ready'); film.onended = () => { if (at < list.length - 1) show(at + 1); else close(w); };
  film.onerror = () => { if (box) note.hidden = false; };
  name = el('p', 'called'); note = el('p', 'sorry', 'This film could not be loaded. Check the connection and try again.'); note.hidden = true; note.setAttribute('role', 'status');
  const bar = el('div', 'under'), acts = el('div', 'acts'); if (list.length > 1) acts.append(button('Previous', () => show(at - 1)), button('Next', () => show(at + 1)));
  acts.append(button('Close', () => close(w))); bar.append(name, el('small', '', 'Painted by AI from a view of this game. Small details may be off.'), acts); box.append(film, note, bar); document.body.append(box);
  w.sound.under?.(.25); show(0); acts.lastChild.focus({ preventScroll: true });
}
function close(w) { if (!box) return; film.pause(); film.onerror = null; film.removeAttribute('src'); film.load(); box.remove(); box = null; w.sound.under?.(1); before?.isConnected && before.focus({ preventScroll: true }); }

const system = {
  id: 'films',
  home: { group: 'Films', groupWhat: 'The building from every side', text: 'Painted films', what: 'Short scenes that look like real life', go: open },
  start(w) {
    const css = el('link'); css.rel = 'stylesheet'; css.href = new URL('./films.9b697cbc7b.css', import.meta.url).href; document.head.append(css);
    addEventListener('keydown', e => { // while a film is open, the keys of the game do nothing
      if (!box) return; e.stopImmediatePropagation(); const b = [...box.querySelectorAll('button')], i = b.indexOf(document.activeElement);
      if (e.key === 'Escape') close(w); else if (e.key === 'ArrowRight' && b.length > 1) show(at + 1); else if (e.key === 'ArrowLeft' && b.length > 1) show(at - 1);
      else if (e.key === 'Tab') b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); else return; e.preventDefault();
    }, true);
  },
};
export default { id: 'films', systems: [system] };
