import { FEEDBACK, KINDS, answers, formLink } from '../data/feedback.js';
import { T } from './lang.js';
// The feedback box: write, press Send, and the game passes it to the form in the background.
// The browser doesn't let the game read the form's answer. So it says that the message was sent, and never that it arrived.
const MOST = 2000, PAUSE = 20e3, TIMES = 5;
const draft = { kind: '', text: '' }, sent = []; // kept while the page is open, so closing the box loses nothing
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = T(x); return e; };
const personal = t => /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(t) || (t.match(/\+?\d[\d ().-]{7,}\d/g) || []).some(n => n.replace(/\D/g, '').length >= 9);
async function send(where) {
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), 12e3);
  try { await fetch(`${FEEDBACK.form}/formResponse`, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', body: answers(where, draft.kind, draft.text.trim()), signal: stop.signal }); return true; } catch { return false; } finally { clearTimeout(late); }
}
// ui: the game's panels. where: which part of the game he is in. close: what to do when the box closes.
export function tell(ui, where, close) {
  ui.sheet(s => {
    const form = el('form'), kinds = el('fieldset'), label = el('label', '', 'Your message'), box = el('textarea'), msg = el('p', 'note'), acts = el('div', 'acts'), go = el('button', 'go', 'Send'), shut = ui.button('Close', close), out = el('div', 'out');
    kinds.append(el('legend', '', 'What is this about?'));
    for (const k of KINDS) { const b = ui.button(k, () => { draft.kind = draft.kind === k ? '' : k; for (const o of kinds.querySelectorAll('button')) o.setAttribute('aria-pressed', String(o.dataset.kind === draft.kind)); }); b.dataset.kind = k; b.setAttribute('aria-pressed', String(k === draft.kind)); kinds.append(b); }
    box.id = 'tell'; label.htmlFor = 'tell'; box.rows = 5; box.maxLength = MOST; box.dir = 'auto'; box.value = draft.text; box.oninput = () => { draft.text = box.value; };
    go.type = 'submit'; shut.dataset.esc = ''; msg.setAttribute('role', 'status'); acts.append(go, shut);
    const say = t => { msg.textContent = T(t); };
    const fallback = () => { // the form itself, with what he wrote
      const f = formLink(where, draft.kind, draft.text.trim()), a = el('a', 'go', 'Open the feedback form'); a.href = f.url; a.target = '_blank'; a.rel = 'noopener';
      say(f.whole ? 'It could not be sent from here. Your message is kept. Open the form, where it is already filled in, and press Submit there.' : 'It could not be sent from here. Your message is kept. Copy it, open the form, and paste it there.');
      out.replaceChildren(a); if (!f.whole) out.append(ui.button('Copy the message', () => { box.select(); navigator.clipboard?.writeText(box.value).catch(() => {}); }));
    };
    form.onsubmit = async e => {
      e.preventDefault(); if (go.disabled) return; const text = draft.text.trim(), last = sent.at(-1); out.replaceChildren();
      if (!text) { say('Write something first.'); box.focus(); return; }
      if (personal(text)) { say('This looks like it has an email address or a phone number in it. Please take it out.'); box.focus(); return; }
      if (sent.some(x => x.text === text)) return say('You already sent this one.');
      if (sent.length >= TIMES) return say('You have sent a few messages already. Please come back later for more.');
      if (last && Date.now() - last.at < PAUSE) return say('Please wait a moment before sending another one.');
      go.disabled = box.readOnly = true; say('Sending…'); const ok = await send(where); go.disabled = box.readOnly = false;
      if (!ok) return fallback();
      sent.push({ text, at: Date.now() }); draft.text = draft.kind = ''; if (!form.isConnected) return;
      const done = ui.button('Close', close, 'go'); done.dataset.esc = ''; const a = el('div', 'acts'); a.append(done);
      s.replaceChildren(el('h2', '', 'Thank you'), el('p', '', 'Your message was sent. The game can\'t check that it arrived.'), a); done.focus({ preventScroll: true });
    };
    form.append(kinds, label, box, el('p', 'note', "Please don't write your name, email, phone number or school. We can't reply here."), msg, out, acts);
    s.append(el('h2', '', 'Feedback and ideas'), el('p', '', 'Tell us what is broken, what is missing, or what should be corrected.'), form);
  }, 'tell');
  if (matchMedia('(pointer:fine)').matches) document.getElementById('tell')?.focus({ preventScroll: true });
}
