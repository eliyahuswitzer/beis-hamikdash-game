import { T } from './lang.js';
// The narrator, the mentor and the arrows, each turned on and off with one press while playing. `who` is a list of {id, name, key, on(), set(yes)}.
// The speaker button opens the switches, and on a computer the keys J, K and L do it at once.
export class Tellers {
  constructor(who, { can, say }) {
    Object.assign(this, { who }); const el = (t, id) => { const e = document.createElement(t); e.id = id; if (t === 'button') e.type = 'button'; return e; }, b = this.button = el('button', 'tellers'), box = this.box = el('div', 'tellbox'); box.hidden = true; document.getElementById('hud').append(b); document.body.append(box);
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9q2 3 0 6M18.6 6.5q4 5.5 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    this.rows = who.map(w => { const q = el('button', `tell-${w.id}`); q.append(document.createElement('span'), document.createElement('b'), document.createElement('kbd')); q.lastChild.textContent = w.key.slice(3); q.onclick = () => this.flip(w); box.append(q); return q; });
    b.onclick = () => this.open(box.hidden); addEventListener('pointerdown', e => { if (!box.hidden && !box.contains(e.target) && !b.contains(e.target)) this.open(false); }, true);
    addEventListener('keydown', e => { const w = who.find(q => q.key === e.code); if (!w || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !can() || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; this.flip(w); say(w.on() ? `${w.name} on` : `${w.name} off`); }); this.show();
  }
  open(yes) { this.box.hidden = !yes; this.button.setAttribute('aria-expanded', yes); if (yes) { this.show(); const r = this.button.getBoundingClientRect(), low = r.top > innerHeight / 2; Object.assign(this.box.style, { top: low ? '' : `${r.bottom + 8}px`, bottom: low ? `${innerHeight - r.top + 8}px` : '', left: `${Math.max(12, Math.min(innerWidth - this.box.offsetWidth - 12, r.left))}px` }); } }
  flip(w) { w.set(!w.on()); this.show(); }
  show() { this.button.setAttribute('aria-label', T('Narrator, mentor and arrows')); this.button.title = T('Narrator, mentor and arrows'); this.button.classList.toggle('off', !this.who.some(w => w.voice && w.on())); this.rows.forEach((q, i) => { const w = this.who[i], on = w.on(); q.children[0].textContent = T(w.name); q.children[1].textContent = T(on ? 'On' : 'Off'); q.setAttribute('aria-pressed', on); }); }
}
