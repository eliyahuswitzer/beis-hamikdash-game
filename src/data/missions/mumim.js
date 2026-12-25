// What may be found when an animal is looked over: now and then a mum, and now and then something that only looks like one.
// Only lasting mumim are here. Which ones, and why the passing ones are left out, is in src/packs/korbanos/NOTES.md.
const site = (name, page) => (c, h) => [`${name} ${c}:${h}`, `https://www.sefaria.org/${page}.${c}.${h}`];
const BM = site('Rambam, Bias Hamikdash', 'Mishneh_Torah%2C_Admission_into_the_Sanctuary'), IM = site('Rambam, Issurei Mizbeach', 'Mishneh_Torah%2C_Things_Forbidden_on_the_Altar'), TE = site('Rambam, Temurah', 'Mishneh_Torah%2C_Substitution'), AR = site('Rambam, Arachin', 'Mishneh_Torah%2C_Appraisals_and_Devoted_Property'), PM = site('Rambam, Pesulei Hamukdashin', 'Mishneh_Torah%2C_Sacrifices_Rendered_Unfit'), BE = site('Bechoros', 'Mishnah_Bekhorot'), ME = site('Rambam, Me’ilah', 'Mishneh_Torah%2C_Trespass'), MO = site("Rambam, Ma'aseh Hakorbanos", 'Mishneh_Torah%2C_Sacrificial_Procedure'), GEM = daf => [`Bechoros ${daf}`, `https://www.sefaria.org/Bekhorot.${daf}`];
const EYE = 'A spot or a color in the white of the eye is no mum. Only on the black does it count.', EAR = 'In the ear it depends on the cartilage. A tear in the skin around it is no mum.';
// `see` is what he sees. `other` is the mistake: what it could be taken for, what is wrong in that, and why.
export const MUMIM = {
  earNotch: { see: 'A piece of its ear is missing, cartilage and all. That is a mum', other: ['Only the skin of its ear is torn. It is kosher', 'Only the skin', 'Feel the edge. A fingernail catches in the gap, so a piece of the cartilage itself is gone. That is a mum.'], src: [BM(7, 2), BE(6, 1)] },
  earSplit: { see: 'The cartilage of its ear is split. That is a mum', other: ['Its ear is split, but no piece is missing. It is kosher', 'no piece is missing', 'A split in the cartilage of the ear is a mum, however small it is, even when nothing is missing.'], src: [BM(7, 3), BE(6, 1)] },
  earHole: { see: 'There is a hole through the cartilage of its ear, as big as a vetch seed. That is a mum', other: ['It is only a small hole. It is kosher', 'only a small hole', 'A hole in the cartilage as big as a vetch seed, a karshinah, is already a mum. It can be round or long.'], src: [BM(7, 3), BE(6, 1)] },
  whiteIn: { see: 'The white of its eye runs into the black. That is a mum', other: ['It is only in the white of its eye. It is kosher', 'only in the white', 'Here the white goes into the black. The Torah calls it tevallul, and it is a mum. The other way around, black that runs into the white, is no mum.'], src: [BM(7, 5), BE(6, 2)] },
  spot: { see: 'There is a white spot on the black of its eye, and it stands out. That is a mum', other: ['A spot in the eye is never a mum', 'never a mum', 'The Torah calls this dak: a white spot that lies on top of the black. It is a mum. Had it been sunk into the black, or in the white, it would not have been one.'], src: [BM(7, 5), GEM('38b')] },
  jaw: { see: 'Its lower jaw sticks out past the upper one. That is a mum', other: ['It has a funny face, but it is kosher', 'it is kosher', 'When the bone of the lower jaw sticks out past the upper one, even a little, it is a mum.'], src: [BM(7, 7), BE(6, 9)] },
  limp: { see: 'It limps, and keeps one leg off the floor. That is a mum', other: ['It still walks, so it is kosher', 'so it is kosher', 'An animal that limps is one of the mumim the Torah names, even though it can walk.'], src: [BM(7, 9), ['Devarim 15:21', 'https://www.sefaria.org/Deuteronomy.15.21']] },
  tailForked: { sheep: true, see: 'The end of its tail is split in two, with a bone in each part. That is a mum', other: ['That is how a tail looks. It is kosher', 'It is kosher', 'When the end of the tail is split in two, and there is a bone in each part, it is a mum.'], src: [IM(2, 4), BE(6, 5)] } };
export const LOOKALIKES = {
  earSkin: { see: 'Only the skin at the edge of its ear is torn, and the cartilage is whole. It is kosher', other: ['Its ear is torn. That is a mum', 'That is a mum'], why: EAR, src: [BM(7, 2), BE(6, 1)] },
  earSizes: { see: 'One ear is smaller than the other. It is kosher', other: ['Its ears are not the same. That is a mum', 'That is a mum'], why: 'One ear may be smaller than the other, even as small as a bean. In an animal that is no mum.', src: [IM(2, 2), GEM('40b')] },
  blackDot: { see: 'There is a black spot in the white of its eye. It is kosher', other: ['There is a spot in its eye. That is a mum', 'That is a mum'], why: EYE, src: [BM(7, 5)] },
  blackOut: { see: 'The black of its eye runs into the white. It is kosher', other: ['The colors of its eye run together. That is a mum', 'That is a mum'], why: EYE, src: [BM(7, 5), BE(6, 2)] } };
// One animal in six has a mum and one in eight has something like it. No source gives a number. `want` is 'maybe', or the name of one of them.
// It has its own dice, so that everything else in the korban stays the same.
export function drawMum(seed, want, a) {
  if (!want) return null; const all = { ...MUMIM, ...LOOKALIKES }, give = id => ({ id, real: id in MUMIM, ...all[id] }); if (all[want]) return give(want); if (want !== 'maybe') return null;
  let s = seed * 31 % 2147483629 + 7; const r = () => (s = s * 48271 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) r();
  const p = r(), from = p < 1 / 6 ? MUMIM : p < 7 / 24 ? LOOKALIKES : null, ids = from && Object.keys(from).filter(id => a.sheep || !from[id].sheep); return ids && give(ids[Math.floor(r() * ids.length)]);
}
// The question that ends the check, and after a mum the way to another animal.
export function mumSteps(check, mum, a, o = {}) {
  const first = o.first, [text, mark, miss] = mum.other, back = mum.real ? `${miss} Whoever slaughters an animal with a mum for the Mizbeach gets malkus, and it is not accepted.` : `${mum.why} It is a kosher korban, and there is no reason to send it back.`;
  const look = { ...check, show: 'mumCheck', ask: 'What do you see?', choices: [{ text: mum.see, id: null }, { text, mark: [mark], miss: back }], src: [...mum.src, ...(mum.real ? [IM(1, 4)] : [])], done: mum.real ? 'You looked carefully. It cannot be brought.' : `${mum.why || ''} It has no mum.`.trim() };
  if (!mum.real) return [look];
  return [look,
    { id: 'redeem', type: 'do', points: 10, title: `Tell ${first} what you found`, at: check.at, aim: check.aim, verb: 'Tell him', hold: 0, ask: 'What do you tell him?', choices: [
      { text: `“${first}, it has a mum. It must be redeemed, and the money buys another one.”`, id: null },
      { text: `“${first}, take a healthy one, and say that you exchange this one for it. Then we will bring that one today.”`, mark: ['exchange this one for it'], miss: 'An exchange like that is temurah: both of them are holy, and whoever does it gets malkus. This one has to be redeemed for its full value, and that value buys the next korban.' },
      { text: `“${first}, nobody will notice. We will bring it quickly.”`, mark: ['nobody will notice'], miss: 'Whoever slaughters an animal with a mum for the Mizbeach gets malkus, and the korban is not accepted.' }], src: [IM(1, 10), IM(1, 4), TE(1, 1), TE(2, 2), MO(16, 6), ...(o.type === 'chatas' ? [PM(4, 7)] : [])], done: 'It keeps its kedushah until it has been redeemed.' },
    { id: 'swap', type: 'watch', script: 'anotherAnimal', points: 0, title: `Wait for the other ${a.noun}`, at: check.at, during: `A kohen sets its price while it stands before beis din. It is redeemed, and the money buys another ${a.noun}.`, src: [IM(1, 10), AR(5, 11), AR(5, 12), ME(1, 9), ...(o.type === 'chatas' ? [PM(4, 7)] : [])], done: 'The first one has been redeemed. It may be shechted and eaten like any other meat, but until then it may not be shorn or put to work.' },
    { ...check, id: 'check2', points: 5, title: `Look this ${a.noun} over too`, done: 'It has no mum.' }];
}
