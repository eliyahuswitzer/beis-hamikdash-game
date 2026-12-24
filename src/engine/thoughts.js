// The thoughts that come up at the side before an action. The player picks one, or does the action with nothing in mind.
// Only at a step with `mind` does a thought change anything, and mission.js does that. Everywhere else they are only a man's own thoughts.
import { STRAY, WHERE, REPLIES } from '../data/strays.js';
const MORE = { 'kohen-korban': { hang: 'carry', flay: 'carry', open: 'carry', corner1: 'drift', corner2: 'drift', corner3: 'drift' } }, EARLY = ['check', 'mizrak'], LATE = ['shirayim', 'hang', 'emurim'], TAMID = '“This is the tamid of all Yisrael. I do it for Hashem.”';
const group = (key, id) => WHERE[key]?.[id] || MORE[key]?.[id] || WHERE.any[id];
const rand = n => () => (n = n * 16807 % 2147483647) / 2147483647;
export class Thoughts {
  constructor(ui, on) { Object.assign(this, { ui, on, list: null, at: '', shown: false }); addEventListener('keydown', e => { if (!this.shown || ui.modal || e.repeat || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || !/^[1-9]$/.test(e.key)) return; const c = this.list[e.key - 1]; if (c) { e.preventDefault(); this.pick(c); } }); }
  // What can come to mind at this step. The same step gives the same thoughts, also after going back in time.
  offer(m) {
    const s = m.step, key = (m.def.id || '').replace(/^gadol-/, ''), seed = (m.def.seed || 1) % 9973 + 1, g = group(key, s.id); let n = m.i * 31 + seed * 7 + 1; const r = rand(n), stray = (q, k) => { const l = [...STRAY[q]], o = []; while (o.length < k && l.length) o.push({ text: l.splice(Math.floor(r() * l.length), 1)[0], stray: true }); return o; };
    r(); if (s.type !== 'do') return null; const easy = this.on.easy();
    if (s.mind) { const l = s.choices.filter(c => !c.id || this.on.allowed()).map(c => ({ ...c, mark: easy && c.mark })); l.push(...stray('drift', 1)); if (!easy) for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
    if (!g) return null; const l = stray(g, 2);
    if (key === 'shechitah' && s.id === 'shechitah' || key === 'dam' && ['catch', 'ne'].includes(s.id)) l.unshift({ text: TAMID }); else if (m.def.right && [...EARLY, ...LATE].includes(s.id)) l.splice(Math.floor(r() * 3), 0, { text: m.def.right, reply: REPLIES[EARLY.includes(s.id) ? 0 : 1] }); return l;
  }
  pick(c) { const m = this.m; if (!m?.step) return; m.thought = m.thought === c ? null : c; if (m.thought) this.on.think(c.text); this.draw(); }
  draw() { this.ui.thoughts(this.shown ? this.list : null, this.m?.thought, c => this.pick(c)); }
  // Every frame. `can` is false while a panel is open or a scene plays by itself.
  tick(m, me, can) {
    const s = m?.step; let show = false; if (can && s) { const at = `${m.i} ${s.id} ${this.on.easy()} ${this.on.allowed()}`; if (this.m !== m || this.at !== at) { this.m = m; this.at = at; this.list = this.offer(m); if (this.shown) { this.shown = false; this.draw(); } } show = !!this.list && m.soon(me); }
    if (show !== this.shown || (show && this.was !== m.thought)) { this.shown = show; this.was = m?.thought; this.draw(); }
  }
}
