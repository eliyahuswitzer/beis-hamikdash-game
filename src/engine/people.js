import { BYE, NAMES, TOWNS, SRC, LINES, QUIET, KOHEN, LEVI, WAY, THANKS, MOURNER, WRONGS, GEO, NO_GOSSIP } from '../data/people.js';
import { SORRY } from '../people/words.js';
import { talk, gesture } from './actors.js';
// Things to do with the people the player meets. `on` gives {zone(), role(), allowed(), scene(show, person, then), bonus(id, points, text), wrong(rule), hit(rule, verb), quietly()}.
const fill = (t, w) => t.replace('{town}', w.town).replace('{name}', w.name);
export class People {
  constructor(ui, on) { Object.assign(this, { ui, on, n: 0 }); }
  get mourning() { return MOURNER.line.text; }
  speak(p, name, text) { if (p?.userData.kind === 'woman') return; if (p?.userData.act) { const secs = Math.min(7, 1 + text.length * .06); talk(p, secs); gesture(p, ['talk', 'explain', 'talk'][text.length % 3], { len: secs }); } this.on.speak(name, text); } // only the men have voices
  next(list) { return list[this.n++ % list.length]; }
  // Everyone has a name and a town, and keeps them.
  who(p) { const u = p.userData, i = u.id; return u.who ||= { name: NAMES[(i * 7 + 3) % NAMES.length], town: TOWNS[(i * 3 + 1) % TOWNS.length] }; }
  title(p) { const w = this.who(p); return { woman: 'A visitor to Yerushalayim', kohen: `${w.name}, a kohen on duty`, levi: `${w.name}, a levi` }[p.userData.kind] || `${w.name}, from ${w.town}`; }
  lines(p) { const z = this.on.zone(); return p.userData.kind === 'kohen' || ['yisrael', 'kohanim', 'south', 'between'].includes(z) ? QUIET : LINES.filter(l => l.at.includes(z)); }
  say(p, line, src) { const w = this.who(p), text = fill(line.text, w); this.speak(p, w.name, text); this.ui.ask(this.title(p), text, [{ text: 'Go on', esc: true, go: () => {} }], null, src); }
  menu(p) {
    const k = p.userData.kind, z = this.on.zone(), inside = this.on.quietly(), open = ['har', 'out', 'nashim', 'cheil'].includes(z), on = this.on, list = [], add = (text, go) => list.push({ text, go });
    if (p.userData.bumped != null && on.forgive) add('Say you are sorry', () => { on.answer(SORRY.text); on.scene('shalom', p, () => { on.bonus('sorry', 5, 'Said sorry'); this.say(p, on.forgive(p)); }); });
    if (k === 'woman') add('Point out the way to the Ezras Nashim', () => on.scene('showway', p, () => { on.bonus('way', 5, 'Showed someone the way'); this.say(p, this.next(THANKS.way), SRC.way); }));
    else {
      add('Say shalom', () => on.scene('shalom', p, () => { on.bonus('shalom', 3, 'Was first to say shalom'); this.say(p, this.next(this.lines(p).length ? this.lines(p) : QUIET), SRC.shalom); }));
      if (p.userData.mourner) add('Ask why he goes around to the left', () => this.comfort(p)); add('Play Jewish geography', () => this.geo(p, this.title(p), this.who(p)));
      if (k === 'kohen') add('Ask what he is doing today', () => this.say(p, this.next(KOHEN))); if (k === 'levi') add('Ask him about the song', () => this.say(p, this.next(LEVI), SRC.shir));
      add('Ask him the way', () => on.scene('point', p, () => this.say(p, this.next(WAY))));
      if (open && k === 'man') { add('Give him water to drink', () => on.scene('water', p, () => { on.bonus('water', 5, 'Gave a traveler water'); this.say(p, this.next(THANKS.water), SRC.water); })); add('Help him with his load', () => on.scene('load', p, () => { on.bonus('load', 5, 'Helped someone with his load'); this.say(p, this.next(THANKS.load), SRC.load); })); }
    }
    if (on.allowed()) { add('Tell gossip about somebody', () => on.scene('gossip', p, () => on.wrong(WRONGS.gossip))); if (k !== 'woman' && k !== 'boy') { add('Shame him in front of everybody', () => on.scene('shame', p, () => on.wrong(WRONGS.shame))); add('Raise your hand to hit him', () => on.hit('yisrael-59')); add('Hit him', () => on.hit('yisrael-60')); } }
    this.ui.choose(this.title(p), inside ? 'He speaks quietly here.' : '', list, 'Walk on');
  }
  // The way out of any talk. It is the last choice, Esc picks it, and it costs nothing. `back` goes on with what the player was doing.
  bye(p, w, back) { const [text, answer] = this.next(back ? BYE.work : BYE.free); return { text, esc: true, go: () => { this.on.answer(text); this.speak(p, w.name, answer); this.ui.say(`“${answer}”`); back?.(true); } }; }
  comfort(p) { this.speak(p, this.who(p).name, MOURNER.said.text); this.ui.ask(this.title(p), `“${MOURNER.said.text}”`, [{ text: MOURNER.right.text, mark: ['comfort you'], go: () => (this.on.answer(MOURNER.right.text), this.on.scene('comfort', p, () => { this.on.bonus('mourner', 10, 'Comforted a mourner'); this.ui.ask(this.title(p), MOURNER.after.text, [{ text: 'Go on', esc: true, go: () => {} }], null, SRC.mourner); })) }, { text: MOURNER.wrong.text, go: () => (this.on.answer(MOURNER.wrong.text), this.ui.ask('Those are the words for someone else', 'That is what Rabbi Yosei says to a person in nidui. A mourner is told something else.', [{ text: 'Say it the right way', go: () => this.comfort(p) }], null, SRC.mourner)) }, this.bye(p, this.who(p))], 'On Har Habayis everyone goes around to the right. Whoever has a reason to grieve goes to the left, and people ask him why.', SRC.mourner); }
  // The game of finding out how two people are connected. `back` runs when it is over.
  geo(p, title, w, back, seed) {
    const g = GEO[(seed ?? this.n++) % GEO.length]; let steps = 0; const at = (key, note) => { const q = g[key]; steps++;
      if (q.link) return this.on.scene('shalom', p, () => { this.on.bonus('geo', 5, 'Found a connection'); this.speak(p, w.name, fill(q.text, w)); this.ui.ask('You are connected!', `“${fill(q.text, w)}”`, [{ text: back ? 'Get back to the korban' : 'Go on', esc: !back, go: () => back?.() }], `It took ${steps - 1} questions. ${q.link}`, g.src); });
      this.speak(p, w.name, note && key === 'start' ? 'Stories about people, no. Relatives, yes. Who do you know?' : fill(q.text, w)); this.ui.ask(title, `“${fill(q.text, w)}”`, [...q.opts.map(([text, to]) => ({ text, go: () => { this.on.answer(text); at(to); } })), ...(key === 'start' && !note ? [{ text: NO_GOSSIP.opt, go: () => { this.on.answer(NO_GOSSIP.opt); at(key, NO_GOSSIP.text); } }] : []), this.bye(p, w, back)], note || (steps === 1 ? 'Find out how the two of you are connected.' : null), note ? SRC.gossip : null); }; at('start');
  }
}
