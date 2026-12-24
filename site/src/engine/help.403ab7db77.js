// The list of controls. "?" opens and closes it from anywhere in the game.
export const KEYS = [['W A S D', 'Walk'], ['↑ ↓', 'Walk forward and back'], ['← →', 'Turn'], ['Mouse', 'Look around. Click the view to start, and click again to free the mouse'], ['Wheel, or + −', 'Zoom in and out. All the way in, you see through your own eyes'], ['1 2 3 4', 'Pick a thought at the side. Press it again to let it go'], ['Shift', 'Hold to run'], ['[ and ]', 'Slower or faster, for all your walking and running'], ['Space', 'Jump'], ['C', 'Crouch, and stand up again'], ['E', 'Do what the prompt says: an action, a door, or a talk. Press again to go faster'], ['F', 'Something else: other things you can do here'], ['1 to 9', 'Pick from a list'], ['J', 'Turn the narrator on or off'], ['K', 'Turn the mentor on or off'], ['R', 'After a mistake: go back in time, to just before it'], ['N', 'Skip this step. It counts as done, without points'], ['G', 'Watch it done: the avodah goes on by itself, without points. Press it again to take over, and [ and ] change the speed'], ['T', 'Your points: everything that gave or took them. Press a line to go back to it'], ['V', 'See through your own eyes, or from behind'], ['M', 'Main menu. Your place is kept'], ['P', 'Preferences: your speed, sound, reminders, shitos, and things that are assur'], ['Esc', 'Free the mouse, or step back from a choice'], ['?', 'Show or hide this list']];
const TOUCH = [['Left side', 'Drag to walk. Drag all the way to run'], ['Jump, Crouch', 'The two buttons at the bottom. Press Crouch again to stand up'], ['Right side', 'Drag to look around'], ['Two fingers', 'Pinch to zoom in and out'], ['Blue button', 'Do what it says. Press again to go faster'], ['What is on your mind?', 'Touch a thought to pick it. Or do the action with nothing in mind'], ['Something else', 'Other things you can do here'], ['Points', 'Everything that gave or took them. Press a line to go back to it'], ['Place name', 'The sources for where you are'], ['☰', 'Main menu. Your place is kept'], ['🔈', 'Turn the narrator or the mentor on or off'], ['⚙', 'Preferences: your speed, sound, reminders, shitos, and things that are assur'], ['?', 'Show or hide this list']];
import { T } from './lang.js';
import { FEEDBACK } from '../data/feedback.js';
export class Help {
  constructor(on, feedback) {
    this.feedback = feedback;
    this.on = on; this.box = document.getElementById('help'); document.getElementById('keys').onclick = () => this.toggle();
    addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (e.key === '?' && !e.repeat) { e.preventDefault(); this.toggle(); } else if (!this.box.hidden) { e.stopImmediatePropagation(); if (e.code === 'Escape') this.toggle(); } }, true);
  }
  get open() { return !this.box.hidden; }
  toggle() {
    if (this.open) { this.box.hidden = true; this.was?.focus?.({ preventScroll: true }); this.on(false); return; }
    const el = (t, x, c) => { const n = document.createElement(t); if (x) n.textContent = T(x); if (c) n.className = c; return n; }, dl = el('dl'), done = el('button', 'Close', 'go'); done.type = 'button'; done.onclick = () => this.toggle();
    for (const [k, t] of matchMedia('(pointer:coarse)').matches ? TOUCH : KEYS) dl.append(el('dt', k), el('dd', t));
    this.was = document.activeElement; this.box.replaceChildren(el('h2', 'Controls'), dl, done); if (FEEDBACK.form && document.getElementById('sheet').hidden) { const f = el('button', 'Feedback and ideas'); f.type = 'button'; f.onclick = () => { this.toggle(); this.feedback(); }; this.box.append(f); } this.box.hidden = false; this.on(true); done.focus({ preventScroll: true });
  }
}
