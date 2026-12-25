// node mentor.mjs tag type plan [phone] [knew] [seed]: a Kohen's korban with the mentor. plan: right, spill, none, or shechitah=time_burn. knew: what the player answers the owner
// BACK=1 goes back in time from the last page and does it right. LEAVE=1 presses Main menu during the owner's talk.
// CHAIN=5 with a type such as avodah-deshen plays that job, and goes on with the Next button until five are done.
// STRAY=shechitah@-20,110 does that step in the wrong place, at x and z. Outside the Azarah it says "Do it anyway".
// HOUR=shechitah=8.6 makes it late at that step. The day only runs out in the harder mode: PREFS='{"recall":"hide"}'.
// Prints the mentor's lines, the talks and the last page. With SHOTS=1 it takes pictures of the talks.
const [tag, type, plan = 'right', ph, knew = 'yes', want] = process.argv.slice(2), { open } = await import('./play.mjs'), phone = ph === 'phone', { b, p } = await open(phone ? 390 : 1280, phone ? 780 : 760, phone), wrong = /=/.test(plan) ? Object.fromEntries(plan.split(',').map(s => s.split('='))) : {}, pics = !!process.env.SHOTS;
const snap = async n => { if (!pics) return; await p.evaluate(() => { __game.step(.016); for (let i = 0; i < 60; i++) __game.camera(); __game.render(); }); await p.screenshot({ path: `/tmp/${tag}-${n}.jpg`, type: 'jpeg', quality: 80 }); };
let chain = +process.env.CHAIN || 0; const info = await p.evaluate(async ({ type, w, want }) => {
  window.said = []; const S = __game.w, sp = S.speak; S.speak = (who, text, o) => { said.push(`${who}: ${text}`); return sp(who, text, o); }; const m = await import('/src/data/missions/kohen-korban.js');
  if (type.startsWith('avodah-')) { __game.day.on.play(__game.make(type, 5), true); return type; }
  for (let s = want ? +want : 1; s < 400; s++) { const d = m.kohenKorban(s, type); if (Object.entries(w).every(([k, v]) => d.steps.find(q => q.id === k).choices.some(c => c.id === v))) { __game.day.on.play(d); return [s, d.vow, d.sin, d.steps[1].talk.text]; } }
}, { type, w: wrong, want });
console.log(tag, info); await p.click('button:text-is("Begin")'); let done = false, g0 = 0, strayed = false;
for (let g = 0; g < 110 * (chain || 1) && !done; g++) {
  if (process.env.STRAY && !strayed) strayed = await p.evaluate(v => { const [id, at] = v.split('@'), G = __game, m = G.mission(), k = G.ctl.keys, [x, z] = at.split(',').map(Number), sheet = document.getElementById('sheet'); if (m.step?.id !== id || m.busy || !sheet.hidden) return false;
    k.clear(); G.w.put(x, z); for (let i = 0; i < 90; i++) G.step(1 / 60); const what = document.getElementById('act').innerText; k.add('KeyE'); for (let i = 0; i < 500 && sheet.hidden; i++) G.step(1 / 60); k.clear(); console.warn(`stray: ${what} | ${sheet.innerText.slice(0, 90)}`); return true; }, process.env.STRAY);
  if (process.env.HOUR) await p.evaluate(h => { const [id, at] = h.split('='); if (__game.mission().step?.id === id) __game.w.hour = Math.max(__game.w.hour, +at); }, process.env.HOUR);
  const r = await p.evaluate(({ plan, wrong }) => {
    const G = __game, m = G.mission(), k = G.ctl.keys, sheet = document.getElementById('sheet'), read = () => ({ cls: sheet.className, h: sheet.querySelector('h2')?.textContent, text: sheet.innerText.replace(/\n+/g, ' / ').slice(0, 900), opts: [...sheet.querySelectorAll('[data-key]')].map(q => q.textContent) });
    if (!sheet.hidden) return { ...read(), step: m.step?.id }; k.clear(); let n = 0; const i = m.i, s = m.step, ex = document.querySelector('#extras button:not([hidden])'); if (ex && !ex.hidden && ex.textContent === 'Comfort him' && /kind word/.test(window._c)) { ex.click(); for (let j = 0; j < 60 && sheet.hidden; j++) G.step(1 / 60); return { comfort: 1 }; }
    while (m.i === i && n++ < 900 && sheet.hidden) {
      if (s?.mind && plan !== 'none' && !m.thought && G.thoughts.shown) { const c = G.thoughts.list.find(c => !c.stray && c.id === (wrong[s.id] ?? null)); if (c) G.thoughts.pick(c); }
      if (!s) { } else if (G.glide()) { } else if (G.perf()?.rush != null) { if (plan !== 'spill') { if (n % 20 < 10) k.add('KeyE'); else k.delete('KeyE'); } }
      else if (m.ready(G.me)) { k.delete('KeyW'); if (n % 200 < 190) k.add('KeyE'); else k.delete('KeyE'); }
      else if (!(s.type === 'watch' && m.told)) { const q = m.route(G.me)[0]; if (q) { G.ctl.yaw = Math.atan2(-(q.x - G.me.x), -(q.z - G.me.z)); k.clear(); k.add('KeyW'); } } else k.clear();
      G.step(1 / 60); const c = document.getElementById('mentor'); if (!c.hidden && window._c !== c.innerText) { window._c = c.innerText; k.clear(); return { card: c.innerText.replace(/\n/g, ': '), step: s?.id }; }  if (window._c && /kind word/.test(window._c) && [...document.querySelectorAll('#extras button')].some(q => !q.hidden && q.textContent === 'Comfort him')) break;
    } k.clear(); return { id: s?.id, n, score: m.score }; }, { plan, wrong });
  if (r.card) { console.log('  CARD', r.step, '|', r.card); if (/kind word|bowl can/.test(r.card)) await snap('tears'); continue; }
  if (r.comfort) { console.log('  pressed Comfort him'); continue; }
  if (r.h != null) {
    if (r.cls.includes('done')) { console.log('END', r.text); await snap('end'); if (--chain > 0) { await p.click('#sheet .acts button:text-matches("^Next: ")'); await p.waitForTimeout(100); if (await p.$('button:text-is("Begin")')) await p.click('button:text-is("Begin")'); continue; } if (process.env.BACK && !g0++) { for (const k in wrong) delete wrong[k]; await p.click('#sheet [data-r]'); await p.waitForTimeout(1100); console.log('  went back to', await p.evaluate(() => [__game.mission().step?.id, __game.mission().score])); continue; } done = true; break; } const isKorban = await p.evaluate(() => !!__game.mission().step?.choices && __game.mission().busy);
    let i = 0; if (isKorban && r.step && wrong[r.step] !== undefined) i = await p.evaluate(v => __game.mission().step.choices.findIndex(c => c.id === v), wrong[r.step]); if (/ruins it|what that does/.test(r.text)) i = knew === 'yes' ? 0 : 1; if (/Doing that here is an aveirah/.test(r.text)) i = 1;
    if (!isKorban) { console.log('  SHEET', r.text.slice(0, 700)); if (process.env.LEAVE && /trying to read your face/.test(r.text)) { await p.click('#main'); await p.waitForTimeout(300); await p.evaluate(() => { for (let i = 0; i < 200; i++) __game.step(1 / 60); }); console.log('  left:', await p.evaluate(() => [document.body.dataset.mode, document.body.className, document.getElementById('sheet').className])); done = true; break; } await snap(`sheet${g}`); } if (plan === 'none' && isKorban) await p.evaluate(() => { const s = __game.mission().step; if (s.mind) Object.defineProperty(__game.mission().picks, 'push', { configurable: true, value(q) { return Array.prototype.push.call(this, { ...q, id: null, none: true }); } }); });
    if (r.opts.length) await p.click(`#sheet [data-key="${i + 1}"]`); else await p.click('#sheet .go');
  } await p.waitForTimeout(40); await p.evaluate(() => { for (let i = 0; i < 40 && document.getElementById('sheet').hidden; i++) __game.step(1 / 60); });
}
if (!done) console.log(tag, 'STUCK'); console.log('  spoken:', await p.evaluate(() => said.join('\n          '))); await b.close(); process.exit();
