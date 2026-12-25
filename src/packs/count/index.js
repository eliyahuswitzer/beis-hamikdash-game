import { COUNT } from '../../data/count.js';
// Counts, without knowing who plays. It keeps a small tally of this visit in memory only, and sends the change in it when the page is hidden.
// Nothing is stored on the device, and no number, code or name of the player is made or sent. The server adds the change to totals of the day and keeps nothing else.
// So a change can also be -1: "stopped at step 3" is taken back when the player comes back and goes on.
// Whatever fails here must never reach the game.
const IDLE = 300, AWAY = 1800, ACTIVE = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'];
const SPANS = [[60, '0-1'], [300, '1-5'], [900, '5-15'], [1800, '15-30'], [3600, '30-60'], [Infinity, '60-more']]; // minutes
const quiet = fn => (...a) => { try { return fn(...a); } catch { /* a visit that isn't counted is fine */ } };
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
let sums, sent, open, secs, day, last, hid = 0;
const fresh = () => { sums = {}; sent = {}; open = new Map(); secs = 0; day = today(); last = performance.now(); };
const add = (kind, name) => { const k = `${kind}:${name}`; sums[k] = (sums[k] || 0) + 1; };
const idOf = def => def?.from?.id || def?.id;
// The whole visit until now, as totals.
function tally() {
  const all = { 'visit:all': 1, [`time:${SPANS.find(s => secs < s[0])[1]}`]: 1, ...sums }, mins = Math.round(secs / 60); if (mins) all['mins:all'] = mins;
  for (const [id, step] of open) all[`stop:${id}/${step}`] = 1; return all;
}
const send = quiet(() => {
  const now = tally(), diff = {}; for (const k of new Set([...Object.keys(now), ...Object.keys(sent)])) { const n = (now[k] || 0) - (sent[k] || 0); if (n) diff[k] = n; }
  if (Object.keys(diff).length && navigator.sendBeacon(COUNT.path, JSON.stringify({ day, add: diff }))) sent = now;
});
const allowed = () => COUNT.hosts.includes(location.hostname) && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1' && !navigator.webdriver && !!navigator.sendBeacon;
export default { id: 'count', systems: [{ id: 'count', start: quiet(w => {
  if (!allowed()) return; fresh(); let was = performance.now(), film = () => w.film?.on;
  for (const n of ACTIVE) addEventListener(n, () => { last = performance.now(); }, { passive: true, capture: true });
  // Once a second: the time that he is really here, and the step he is at.
  setInterval(quiet(() => {
    const now = performance.now(), dt = Math.min(5, (now - was) / 1000); was = now; if (document.hidden) return; if (now - last < IDLE * 1000) secs += dt;
    const m = w.mission, id = idOf(w.def); if (id && !film() && m?.step && m.i >= 0 && !w.def.free && document.body.dataset.mode === 'play') open.set(id, m.step.id);
  }), 1000);
  w.on('mission', quiet(({ def, going }) => {
    const id = idOf(def); if (!id || film() || going && open.has(id)) return; // `going`: the same task goes on, such as in another building
    add('start', id); add('building', w.choice.building.id); add('role', w.choice.role.id); add('day', w.choice.day.id); if (!def.free) open.set(id, 'intro');
  }));
  w.on('end', quiet(({ mission }) => { const id = idOf(mission.def); if (!id || film() || mission.def.free) return; open.delete(id); add('finish', id); if (mission.outcome?.stop || mission.outcome?.points < 0) add('spoil', id); }));
  w.on('game', quiet(({ id }) => add('play', id))); w.on('gameover', quiet(({ id }) => add('played', id)));
  setTimeout(send, 10e3); addEventListener('pagehide', send);
  document.addEventListener('visibilitychange', quiet(() => { if (document.hidden) { hid = performance.now(); return send(); } last = was = performance.now(); if (hid && last - hid > AWAY * 1000) fresh(); })); // back after half an hour: a new visit
}) }] };
