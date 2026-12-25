// Everything that is said and read here, with its sources. The names in LAW are the rules of src/data/rules.js.
const R = (book, page) => (at, part = at) => [`Rambam, ${book} ${at}`, `https://www.sefaria.org/Mishneh_Torah%2C_${page}.${part}`];
const SAN = R('Sanhedrin', 'The_Sanhedrin_and_the_Penalties_within_Their_Jurisdiction'), BIAH = R('Bias Hamikdash', 'Admission_into_the_Sanctuary'), BEIS = R('Beis Habechirah', 'The_Chosen_Temple'), TESH = R('Teshuvah', 'Repentance'), MAM = R('Mamrim', 'Rebels');
const SHAB = R('Shabbos', 'Sabbath'), TOS = ['Tosefta Sanhedrin 8:1', 'https://www.sefaria.org/Tosefta_Sanhedrin.8.1'], YOMA = ['Yoma 25a', 'https://www.sefaria.org/Yoma.25a'];
const UZI = ['Divrei Hayamim II 26:16-20', 'https://www.sefaria.org/II_Chronicles.26.16-20'];
const MID = ['Middos 5:4', 'https://www.sefaria.org/Mishnah_Middot.5.4'];

const KK = 'You went into the Kodesh Hakodashim', ONLY = 'Only the Kohen Gadol goes in there, on Yom Kippur, for the avodah.';
// What the player reads before he goes in, what he sees there, and what it comes to in the end.
export const LAW = {
  'yisrael-20': { ask: 'A Yisrael goes in here only when his korban needs him: for semichah, kaparah, shechitah or tenufah. You have none of these now.',
    seen: 'People turn to look at you. “What does he need here? Nobody is waiting for him with a korban.”', stop: 'Shalom. A Yisrael comes in here only for his korban: for semichah, kaparah, shechitah or tenufah. Come, I will walk out with you.',
    title: 'You went in where only kohanim serve', lines: ['The Rambam says that a Yisrael does not go in here without a need of his korban. He states no punishment.'], src: [BEIS('7:19')] },
  'yisrael-21': { ask: 'This is the place between the Ulam and the Mizbeach. It is holier than the Ezras Kohanim, and you have no need of your korban here.',
    seen: 'It is very quiet here. Every kohen near the Mizbeach is looking at you.', stop: 'Please, not here. This place is holier than the one you came through, and you have nothing to do in it. Come out with me.',
    title: 'You went in between the Ulam and the Mizbeach', lines: ['This place is holier than the Ezras Kohanim, and a Yisrael may not go even there without a need of his korban. We found no punishment stated for it.'], src: [BEIS('7:19-20')] },
  'yisrael-22': { ask: 'This is the Heichal. Kohanim go in for their avodah. A Yisrael goes in only to repair something, and only when there is no Kohen or Levi who can.',
    seen: 'Gold on every side. The kohanim come in after you, as they once came in after King Uziyahu.', seenSrc: [UZI], stop: 'What were you doing in there? Even we go in only for the avodah, or to bow. Come away from here.',
    title: 'You went into the Heichal', lines: ['A Kohen who goes in with no avodah there is chayav malkus. The Rambam does not spell out what a Yisrael is chayav, and the game does not decide it.'], src: [BIAH('2:4'), BEIS('7:23')], open: true },
  'kohen-10': { ask: 'This is the Heichal, and you have no avodah in it now.', warn: '“Do not go in. You have no avodah there. It is a lav, and its punishment is malkus.”',
    seen: 'You are in the Heichal, with nothing to do in it. The two who warned you come in after you, as kohanim once came in after King Uziyahu.', seenSrc: [UZI], stop: 'You had no avodah in there, and you did not go in to bow. The two of us saw it.',
    title: 'You went into the Heichal for nothing', lines: ['A Kohen goes into the Heichal for an avodah, or to bow. Whoever goes in for neither is chayav malkus, but not misah.'], src: [BIAH('2:4')] },
  'yisrael-23': { ask: 'Behind the paroches is the Kodesh Hakodashim.', seen: 'You are in the Kodesh Hakodashim. Nobody comes in after you. They wait at the paroches.', stop: 'Nobody goes in there, except the Kohen Gadol on Yom Kippur. Come away from here.',
    title: KK, lines: [ONLY, 'For a Kohen, the Rambam says that it is misah bidei shamayim. He does not spell it out for a Yisrael.', 'The game does not show what follows.'], src: [BIAH('2:1-3'), BEIS('7:22')] },
  'kohen-11': { ask: 'Behind the paroches is the Kodesh Hakodashim.', seen: 'You are in the Kodesh Hakodashim. Nobody comes in after you. They wait at the paroches.', stop: 'Nobody goes in there, except the Kohen Gadol on Yom Kippur. Come away from here.',
    title: KK, lines: [ONLY, 'The Rambam says that a Kohen who goes in there is chayav misah bidei shamayim. He also counts him among those who get malkus from beis din, if two witnesses warned him.'], src: [BIAH('2:1-3'), BEIS('7:22'), SAN('19:2')],
    unwarned: ['Nobody warned you of it here.', 'The game does not show what follows.'], other: ['The two who warned you spoke only of the room before it, and not of this one.'], // he was warned, but about going into the Heichal
  } };
// The Mishkan has no Ulam and no Heichal by that name, and King Uziyahu lived long after it.
export const MISHKAN = {
  'yisrael-21': { ...LAW['yisrael-21'], ask: 'This is the place between the Ohel Moed and the Mizbeach, and your korban does not need you here.', stop: 'Please, not here. You have nothing to do in this place. Come out with me.', title: 'You went in between the Ohel Moed and the Mizbeach', lines: ['We found no punishment stated for it.'] },
  'yisrael-22': { ...LAW['yisrael-22'], ask: 'This is the Ohel Moed. Only kohanim go in, for their avodah.', seen: 'Gold on every side. The kohanim come in after you.', seenSrc: null, title: 'You went into the Ohel Moed', src: [BIAH('2:4')] },
  'kohen-10': { ...LAW['kohen-10'], ask: 'This is the Ohel Moed, and you have no avodah in it now.', seen: 'You are in the Ohel Moed, with nothing to do in it. The two who warned you come in after you.', seenSrc: null, title: 'You went into the Ohel Moed for nothing', lines: ['A Kohen goes in there for an avodah, or to bow. Whoever goes in for neither is chayav malkus, but not misah.'] } };
// In Bayis Shlishi two doors close the Kodesh Hakodashim, and the vision names no paroches.
const DOORS = { ask: 'Behind these doors is the Kodesh Hakodashim.', seen: 'You are in the Kodesh Hakodashim. Nobody comes in after you. They wait at the doors.' };
export const SHLISHI = { 'yisrael-23': { ...LAW['yisrael-23'], ...DOORS }, 'kohen-11': { ...LAW['kohen-11'], ...DOORS } };
// What stands on the screen while they run after him.
export const CHASE = { seen: 'Somebody has seen you', run: 'Run! They are after you', held: 'They have hold of you. Pull away!', wait: 'Nobody follows you in here. They are waiting outside' };
// In Bayis Sheini two curtains hung there, an amah apart.
export const PAROCHES = { near: 'Behind this curtain is the way into the Kodesh Hakodashim, and you have no avodah there.' };

export const OUT = { alone: 'You went out again before anybody reached you.', walked: 'He walked out with you, back to where you had come in.', away: 'You got away from them. What you did is still done.' };
export const ANSWERS = [['I will go out', 'Good. Go in peace, and go slowly.'], ['I only wanted to see it', 'I understand. Many people do. You can see it well from the other side of the line.']];

export const JUDGE = { voice: 'elder',
  ask: { text: 'Do you know this man? Did you warn him?', note: 'Malkus is judged by three. That they are three of the Sanhedrin, and that the others listen, is only how the game shows it.', src: [SAN('5:4'), SAN('12:1'), SAN('16:4')] },
  yes: 'We know him. We told him that it is a lav, and that its punishment is malkus. He said that he was doing it on that condition, and he did it at once.',
  silent: 'We know him. We told him that it is a lav, and that its punishment is malkus. He said nothing, and he did it.',
  words: [['It is true. I did it.', 'It is good that you say so. But beis din never gives malkus because of a man’s own words. It judges only by two witnesses.', [SAN('18:6')]],
    ['I am sorry that I did it.', 'It is good that you are sorry, and you need teshuvah whatever we decide. But we judge by what the witnesses saw.', [TESH('1:1')]],
    ['Say nothing', 'You do not have to speak. We judge by what the witnesses saw.', [SAN('18:6')]]],
  guilty: { text: 'You were warned, and you accepted the warning. Two witnesses saw what you did. You are chayav malkus.', note: 'Beis din weighs how much a person can bear, and never gives more than thirty-nine. The game does not show it.', src: [SAN('17:1-2')], disputed: 'This is the Rambam’s opinion, and it is not agreed by all.' },
  after: { text: 'It is over. You are our brother again, just as you were before.', src: [SAN('17:7')] },
  free: { text: 'You did not accept the warning, so you are not chayav malkus. But you did an aveirah, so beis din gives you makkas mardus.', note: 'The Rambam writes this about graver aveiros. That it is the same here is how we understand him. The game does not show it.', src: [SAN('12:2'), SAN('18:5')] },
  yesLine: 'You were warned in front of two witnesses, and you accepted the warning. Beis din gave you malkus.', silentLine: 'You did not accept the warning. As we understand the Rambam, beis din gives makkas mardus for that, and not malkus.', elsewhere: 'The game does not show the beis din of this building.', late: 'Beis din does not sit now. It judges only by day.', lateSrc: SAN('3:3'),
  shabbos: 'On Shabbos beis din does not punish anybody, so you do not come before it today.', shabbosSrc: SHAB('24:7'),
  holy: 'On Shabbos and Yom Tov the Sanhedrin sits in the beis midrash on Har Habayis, and not here. The game does not go on with it today.', holySrc: SAN('3:1') };

// What a visitor may ask the Sanhedrin.
export const TALK = { hello: 'Shalom to you. You may ask.', bye: 'Go in peace.',
  list: [['Who sits where?', 'The Nasi sits in the middle, and the av beis din at his right. The wiser a man is, the nearer he sits to the Nasi, on his left.', [SAN('1:3'), TOS]],
    ['Why do you sit in a half circle?', 'So that the Nasi and the av beis din can see everyone.', [SAN('1:3')]],
    ['Seventy-one? I count twenty-three.', 'You count well. Whoever has something to do may go out, as long as twenty-three stay. When all of us are needed, all of us come.', [SAN('3:2')]],
    ['What do you do here all day?', 'We sit from the morning tamid until the afternoon tamid. Torah and judgment go out from here to all of Yisrael. We also judge the kohanim, to know who is fit to serve.', [SAN('3:1'), MAM('1:1'), BIAH('6:11'), MID]],
    ['Why is this side of the room full, and that side empty?', 'That half has the holiness of the Azarah. Nobody sits there, except a king from the house of Dovid.', [BEIS('5:17'), BEIS('7:6'), YOMA]],
    ['Does anybody here ever tell a joke?', 'In beis din it is assur to be lightheaded, and even to chat. Ask me again outside.', [SAN('3:7')]]] };
