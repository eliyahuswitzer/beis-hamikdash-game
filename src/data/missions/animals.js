// Which animals each korban may be, and what depends on the animal: what goes with it, who carries it, and how its hide comes off.
// Rambam, Ma'aseh Hakorbanos 1:8-11 (olah: males; shelamim and todah: any, male or female), 1:11 and 1:14 (ages), 1:15 (chatas of one person: a female sheep or goat), 1:18 (the tail is burned only from a sheep), 2:4 (nesachim), 6:5 and 6:10-19 (cutting and carrying).
const MO = (c, h) => [`Rambam, Ma'aseh Hakorbanos ${c}:${h}`, `https://www.sefaria.org/Mishneh_Torah%2C_Sacrificial_Procedure.${c}.${h}`];
// `noun` is how he speaks of it, `beast` the figure in src/people/animals.js. `isaron` of flour, and `log` of oil and again of wine: a hin is twelve log.
const SMALL = { isaron: 1, log: 3, hin: 'a quarter of a hin', carriers: 8 }, RAM = { isaron: 2, log: 4, hin: 'a third of a hin', carriers: 11 }, OX = { isaron: 3, log: 6, hin: 'half a hin', carriers: 24, big: true };
export const ANIMALS = {
  lamb: { name: 'a male lamb', noun: 'lamb', beast: undefined, sheep: true, ...SMALL }, ewe: { name: 'a female lamb', noun: 'lamb', beast: 'ewe', sheep: true, ...SMALL }, ram: { name: 'a ram', noun: 'ram', beast: 'ram', sheep: true, ...RAM },
  goat: { name: 'a he-goat', noun: 'goat', beast: 'goat', ...SMALL }, nanny: { name: 'a she-goat', noun: 'goat', beast: 'nanny', ...SMALL },
  calf: { name: 'a calf', noun: 'calf', beast: 'calf', ...OX }, bull: { name: 'a bull', noun: 'bull', beast: 'bull', ...OX }, cow: { name: 'a cow', noun: 'cow', beast: 'cow', ...OX },
};
// The first one is the usual one.
export const ALLOWED = { olah: ['lamb', 'ram', 'goat', 'calf', 'bull'], shelamim: ['lamb', 'ewe', 'ram', 'goat', 'nanny', 'calf', 'cow', 'bull'], todah: ['lamb', 'ewe', 'ram', 'goat', 'nanny', 'calf', 'cow', 'bull'], chatas: ['ewe', 'nanny'], asham: ['ram'] };
const ISARON = n => n === 1 ? 'One isaron of flour' : `${{ 2: 'Two', 3: 'Three' }[n]} esronim of flour`, LOG = { 3: 'three', 4: 'four', 6: 'six' };
export const amount = a => `${ISARON(a.isaron)}, ${a.hin} of oil and ${a.hin} of wine`;
// The question about the flour. The right amount is always first, like the other questions of a mission.
export const measures = a => [{ text: amount(a), id: null }, ...[[SMALL, 'That is for a lamb, and for a goat of any age.'], [RAM, 'That is for a ram, a male sheep in its second year.'], [OX, 'That is for cattle, old or young, male or female.']].filter(([q]) => q.log !== a.log).map(([q, whose]) => ({ text: amount(q), mark: [q.hin], miss: `${whose} Nothing may be added to the amount or taken off it. With more or less the nesachim are pasul.` }))];
export const NESACHIM = { src: [MO(2, 4), MO(2, 5)], log: a => LOG[a.log] };
// What the menu asks before the mission begins. A mission without `opts` brings the usual animal.
const WHAT = { lamb: 'In its first year', ewe: 'In its first year', ram: 'A male sheep in its second year. Two esronim of flour go with it', goat: 'Its nesachim are like those of a lamb', nanny: 'A female goat', calf: 'In its first year. Its nesachim are like those of a bull', bull: 'It is skinned without hanging, and three esronim of flour go with it', cow: 'It is skinned without hanging, like a bull' }, CHATAS = { ewe: 'A female lamb', nanny: 'A female goat. The tail stays with the meat' };
const NOTE = { olah: 'An olah is always male, from the cattle, the sheep or the goats.', shelamim: 'Shelamim can be male or female, from the cattle, the sheep or the goats.', todah: 'A todah can be male or female, from the cattle, the sheep or the goats.', chatas: 'The chatas of one person is female, from the sheep or the goats.' };
const up = s => s[0].toUpperCase() + s.slice(1);
export const choose = type => ALLOWED[type].length < 2 ? undefined : { title: 'Which animal does he bring?', note: NOTE[type], any: { animal: 'any', mum: 'maybe' }, options: [{ text: 'You will see when he comes', what: 'Any of these', opts: { animal: 'any', mum: 'maybe' } }, ...ALLOWED[type].map(id => ({ text: up(ANIMALS[id].name), what: (type === 'chatas' ? CHATAS : WHAT)[id], opts: { animal: id, mum: 'maybe' } }))] };
