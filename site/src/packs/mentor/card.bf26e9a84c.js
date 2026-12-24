import { T } from '../../engine/lang.js';
// The mentor's face and words, at the side under the goal. A tap puts it away.
export class Card {
  build({ name, what }) {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('./mentor.5ce5532525.css', import.meta.url); document.head.append(css);
    const b = this.box = document.createElement('button'), img = document.createElement('img'), d = document.createElement('span'); b.id = 'mentor'; b.type = 'button'; b.hidden = true; b.onclick = () => this.hide(); img.src = new URL('./tuvyah.a13c7a84fc.jpg', import.meta.url); img.alt = ''; this.who = document.createElement('small'); this.text = document.createElement('span'); d.append(this.who, this.text); b.append(img, d); document.body.append(b); this.name = [name, what]; this.left = 0;
  }
  get shown() { return !this.box.hidden; }
  show(text) { this.who.textContent = T(this.name.join(', ')); this.text.textContent = T(text); this.box.hidden = false; this.place(); this.left = 3.5 + text.length * .06; }
  hide() { if (this.box) this.box.hidden = true; }
  // It is under the note, or beside it when there is no room above the buttons.
  place() { const n = document.getElementById('note').getBoundingClientRect(), side = document.getElementById('extras').offsetTop, low = n.height && (innerHeight <= 500 || innerWidth > 760 && n.bottom + 16 + this.box.offsetHeight > side); this.box.style.left = low ? `${Math.round(n.right + 8)}px` : ''; if (low) { this.box.style.top = `${Math.round(n.top)}px`; return; } let y = 12; for (const id of ['goal', 'note']) { const r = document.getElementById(id).getBoundingClientRect(); if (r.height) y = Math.max(y, r.bottom + 8); } this.box.style.top = `${Math.round(y)}px`; }
  tick(dt, live) { if (!this.shown) return; this.place(); if (live && this.box.getClientRects().length && (this.left -= dt) < 0) this.hide(); }
}
