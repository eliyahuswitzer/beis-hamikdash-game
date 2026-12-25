import { DEEDS, CROSSINGS, HANDS_FULL } from '../data/deeds.js';
import { ISSURIM } from '../data/rules.js';
// The open world: what the player can choose to do, the warning, and what follows. `on` gives {role, allowed, can(name), act(anim, then), witnesses(show), score(points, rule), outside(why, then), newLamb()}.
const COURT = ['malkus', 'misah_beisdin'];
// The researched text without its working notes. A guess is said as one.
const plain = t => `${t.replace(/ ?(My suggestion|RAV):[^.]*\.?/g, '').replace(/ ?\bRAV\b\.?/g, '').replace(/GUESS: /g, 'Most likely: ').trim().replace(/\.$/, '')}.`;
export class Deeds {
  constructor(ui, on) { this.ui = ui; this.on = on; }
  here(zone, high) { const z = high ? 'mizbeach' : zone; return DEEDS.filter(d => (!d.role || d.role === this.on.role()) && (d.at.includes(z) || d.at.includes('any')) && (!d.if || this.on.can(d.if))); }
  menu(zone, high) { const list = this.here(zone, high), see = this.on.see?.(); this.ui.choose('What else do you want to do?', list.length ? 'You can do anything here. Some of it is assur, and has its consequences.' : 'There is nothing else to do right here.', [...(see ? [{ text: 'See this in another building', go: see }] : []), ...list.map(d => ({ text: d.verb, go: () => this.attempt(d.rule, d, () => {}) }))], 'Never mind'); }
  crossing(zone) { return (this.on.crossings?.() || CROSSINGS)[this.on.role()]?.[zone]; }
  cross(zone, inside) { const id = this.crossing(zone); if (this.on.law?.()?.cross?.(this, zone, id, inside)) return; this.attempt(id, { walk: true }, inside); }
  handsFull(items, then) { const r = ISSURIM[HANDS_FULL]; this.ui.ask('You are about to go up like this', `You still have ${items}.`, [{ text: 'Stop and go back', esc: true, go: () => {} }, { text: 'Go up anyway', go: () => { this.on.moment(); this.on.score(r.points, r.act); this.ui.outcome({ title: 'You went up to Har Habayis like that', points: r.points, lines: ['The source states no punishment.', 'You are told to go out and leave them. That part is a guess.'], src: r.src }, then); } }]); }
  attempt(id, d, then) {
    const r = ISSURIM[id], court = r.warn.some(c => COURT.includes(c)), go = answer => { this.on.moment(); this.on.witnesses(false); const end = () => this.follow(r, d, answer, then); d.walk ? end() : this.on.act(d.anim, d.hidden, end); };
    if (!court) { d.walk ? this.ui.ask('You may not go in here', `${r.act}. That is assur.`, [{ text: 'Stop', esc: true, go: () => {} }, { text: 'Go in anyway', go: () => go(null) }]) : go(null); return; }
    this.on.witnesses(true); const name = r.warn.includes('misah_beisdin') ? 'death by beis din' : 'malkus';
    this.ui.ask('Two witnesses warn you', `“Do not do this. It is a lav, and its punishment is ${name}.” (${r.act}.)`, [{ text: 'Stop', esc: true, go: () => { this.on.witnesses(false); this.ui.say('You listened. Nothing was done, and nothing is lost.'); } }, { text: '“I know, and I am doing it on that condition”', go: () => { this.on.answer('I know, and I am doing it on that condition'); go('yes'); } }, { text: 'Say nothing, and do it', go: () => go('silent') }]);
  }
  follow(r, d, answer, then) {
    this.on.event?.('wrong', { rule: Object.keys(ISSURIM).find(k => ISSURIM[k] === r) });
    const lines = [], has = c => r.codes.includes(c), lashes = answer === 'yes' && r.warn.includes('malkus'), src = [...r.src], add = (t, s) => { lines.push(t); if (s) src.push(s); };
    if (has('none_stated')) add('The source forbids this and states no punishment.'); else add(`${plain(r.on)}`);
    if (lashes) { add('You were warned before two witnesses, and you answered that you were doing it on that condition. So beis din gives you malkus. It is not shown.', ['Rambam, Sanhedrin 12:1-2, 16:4', 'https://www.sefaria.org/Mishneh_Torah%2C_The_Sanhedrin_and_the_Penalties_within_Their_Jurisdiction.12.1-2']); if (has('kares')) add('Whoever is chayav kares and received malkus is freed from the kares, according to Rabbi Chananya ben Gamliel.', ['Makkos 3:15', 'https://www.sefaria.org/Mishnah_Makkot.3.15']); }
    if (answer === 'silent') add('You did not answer the witnesses, so the warning was not accepted. Beis din does not give you malkus, but it gives you makkas mardus. It is not shown.', ['Rambam, Sanhedrin 12:2, 18:5', 'https://www.sefaria.org/Mishneh_Torah%2C_The_Sanhedrin_and_the_Penalties_within_Their_Jurisdiction.18.5']);
    if (r.by && r.by !== 'Same' && r.by !== 'None') { const by = plain(r.by); if (by.length > 3) lines.push(`If it had been by mistake: ${by}`); } if (d.after === 'newlamb') lines.push('This animal can no longer be your korban. You go back out and bring another.');
    this.on.score(r.points, r.act); const court = answer !== null || has('makkas_mardus');
    const show = done => this.ui.outcome({ title: d.verb || r.act, points: r.points, lines, src, flags: r.flags }, done);
    if (d.after === 'newlamb') show(() => this.on.outside(() => this.on.newLamb())); else if (answer !== null && this.on.law?.()?.trial?.(answer, r, show)) return; else if (court) this.on.outside(() => show(() => {})); else show(then);
  }
}
