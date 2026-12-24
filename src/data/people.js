// What people say, and what the player can do with them. Every line has an id, so it can be translated and spoken.
// {town} is where the person comes from, and {name} is his name. The jokes are about people and travel, never about anything holy.
const A = (c, m) => [`Avos ${c}:${m}`, `https://www.sefaria.org/Pirkei_Avot.${c}.${m}`], D = (c, h) => [`Rambam, De'os ${c}:${h}`, `https://www.sefaria.org/Mishneh_Torah%2C_Human_Dispositions.${c}.${h}`], E = h => [`Rambam, Avel 14:${h}`, `https://www.sefaria.org/Mishneh_Torah%2C_Mourning.14.${h}`];
export const NAMES = ['Yehuda', 'Shimon', 'Chanina', 'Yosef', 'Natan', 'Elisha', 'Gamliel', 'Zevulun', 'Menachem', 'Ovadya', 'Baruch', 'Yonah', 'Asher', 'Mordechai', 'Nachum', 'Chizkiyah'], TOWNS = ['Lod', 'Tzippori', 'Yavneh', 'Chevron', 'Yericho', "Modi'in", 'Beis Lechem', 'Usha', 'Teko’a', 'Ein Gedi'];
export const SRC = { shalom: [A(4, 15), A(1, 15)], water: [E(2)], load: [E(1), D(6, 3)], mourner: [['Middos 2:2', 'https://www.sefaria.org/Mishnah_Middot.2.2']], gossip: [D(7, 1), D(7, 2)], shame: [D(6, 8)], room: [A(5, 5)], way: [D(6, 3)], shir: [['Tamid 7:4', 'https://www.sefaria.org/Mishnah_Tamid.7.4']] };

// Said back after a shalom, or aloud as the player walks by. `at` lists the zones where it fits.
export const LINES = [
  { id: 'crowd-1', at: ['har'], text: 'We left early to miss the crowds. So did the crowds.' }, { id: 'crowd-2', at: ['har'], text: 'Are we there yet? We have been there since Tuesday.' }, { id: 'crowd-3', at: ['har'], text: 'My cousin said that he has room for us. He also said that to eleven other cousins.' },
  { id: 'crowd-4', at: ['out'], text: 'Of course the lamb has a name. That was my first mistake.' }, { id: 'crowd-5', at: ['out'], text: 'I walked from the Galil. My donkey says that he did.' }, { id: 'crowd-6', at: ['nashim'], text: 'Two lines, and I always pick the slow one.' },
  { id: 'crowd-7', at: ['har'], text: 'He is from Yerushalayim, so he gives directions by who used to live there.' }, { id: 'crowd-8', at: ['out'], text: 'Three days on the road with my brother-in-law. I will have plenty to bring a todah for.' },
  { id: 'crowd-9', at: ['har', 'out'], text: 'Shalom! Have you seen a small boy? He is four, and he is faster than me.' }, { id: 'crowd-10', at: ['har', 'cheil'], text: 'Fifteen steps, my doctor said. Take fifteen steps a day. Here I did it before breakfast.' }, { id: 'crowd-11', at: ['har', 'nashim'], text: 'My mother-in-law is saving us a place. I can hear her from here.' },
  { id: 'crowd-12', at: ['out', 'har'], text: 'I packed everything. Bread, olives, more olives. I forgot my cloak.' }, { id: 'crowd-13', at: ['har'], text: 'Everybody told me that you cannot miss it. They were right.' }, { id: 'crowd-14', at: ['nashim', 'har'], text: 'Shalom, shalom. Do I know you, or do you only have a familiar beard?' },
];
export const QUIET = [{ id: 'quiet-1', text: 'Shalom. I am whispering because everybody else is.' }, { id: 'quiet-2', text: 'Shalom. After twenty years, I still look up when I walk in.' }, { id: 'quiet-3', text: 'Shalom. Stand a while. Nobody here is in a hurry to leave.' }];
export const KOHEN = [{ id: 'duty-1', text: 'I am waiting for my turn. We are many, and everybody wants to help.' }, { id: 'duty-2', text: 'My family has only one day here, twice a year. I did not sleep all night, and I am not even tired.' }, { id: 'duty-3', text: 'I carry wood today. My brother says that he has the better job. He also carries wood.' }];
export const LEVI = [{ id: 'levi-1', text: 'On the first day of the week we sing “Lashem haaretz umeloah.” On the second, “Gadol Hashem.”' }, { id: 'levi-2', text: 'I practiced for five years before they let me sing here. My neighbors are very happy that I passed.' }];
export const WAY = [{ id: 'way-1', text: 'Easy. Go straight until the place where Chanina used to sell oil, and turn where he moved to. Or follow the blue arrows on the floor.' }, { id: 'way-2', text: 'You go this way. Everybody goes this way. If you see people coming back, those are the ones who asked my brother.' }, { id: 'way-3', text: 'That way. I am from {town}, so I am also lost, but I say it with confidence.' }];
export const THANKS = { water: [{ id: 'water-1', text: 'May your well never run dry. Three days I dreamed about this cup.' }, { id: 'water-2', text: 'Thank you! My brother-in-law said that we did not need to bring water. He is over there, being thirsty.' }], load: [{ id: 'load-1', text: 'Careful, that one is olives. The other one is also olives.' }, { id: 'load-2', text: 'You have a strong back and a good heart. Do you also have a cousin with a room?' }], way: [{ id: 'thanks-1', text: 'Up those steps? Thank you. My husband said that he knows the way. That was an hour ago.' }] };
export const MOURNER = { line: { id: 'mourner-1', text: 'Everybody goes around to the right. Today I go to the left.' }, said: { id: 'mourner-2', text: 'Because I am a mourner.' }, right: { id: 'mourner-3', text: '“May the One who dwells in this House comfort you.”' }, wrong: { id: 'mourner-4', text: '“May He put it in your heart to listen to your friends.”' }, after: { id: 'mourner-5', text: 'He puts his hand on his heart. “Thank you for asking me.”' } };

// Assur things to do to a person that are not in the project's list of issurim. The same fields as ISSURIM in rules.js.
export const WRONGS = {
  gossip: { act: 'Tell him what you heard about somebody', codes: [], on: 'This is lashon hara, even when it is true. It breaks a lav. Nobody gets malkus for it, but the Rambam calls it a great aveirah that destroys the world', by: '', warn: [], points: -50, flags: [], src: SRC.gossip },
  shame: { act: 'Shame him in front of everybody', codes: [], on: 'There is no malkus for shaming someone, but it is a great aveirah. The Chachamim said that whoever shames another in public has no share in Olam Haba', by: '', warn: [], points: -50, flags: [], src: SRC.shame },
};

// Jewish geography. Each game is a talk that ends when the two find out how they are connected. `to` is the next line, and a line with `link` is the end.
export const GEO = [
  { id: 'donkey', start: { text: 'I am from {town}. Do you know anybody there?', opts: [['The baker with the loud donkey!', 'a'], ['I was there once. For an hour. I got lost.', 'b']] },
    a: { text: 'You know him? That donkey wakes up the whole town. The baker is married to my mother’s cousin!', opts: [['My brother sold him that donkey.', 'c'], ['Is that the cousin with eleven sons?', 'd']] },
    b: { text: 'Everybody gets lost in {town}. We call it the scenic way. Did a man with a loud donkey help you?', opts: [['Yes! He was a baker, and he talked the whole way.', 'a'], ['No, the donkey helped me. The man was asleep.', 'e']] },
    c: { text: 'Your brother? He told us that it was a quiet donkey!', opts: [['He meant quiet for a donkey.', 'f'], ['It was quiet. Then it met your baker.', 'f']] },
    d: { text: 'Twelve now. They ran out of names, so two of them are Shimon.', opts: [['One of the Shimons is my neighbor!', 'g'], ['My sister married the other Shimon.', 'h']] },
    e: { text: 'That is him! That is my mother’s cousin’s husband. He sleeps, and the donkey does the business.', link: 'You are connected by a baker, his wife’s cousin and a donkey that knows the way.' },
    f: { text: 'So your brother’s donkey lives with my mother’s cousin. We are practically family!', link: 'You are connected by your brother, a donkey, a baker and his wife’s cousin.' },
    g: { text: 'Shimon the tall one? Then you are the neighbor with the ladder! He says that he will give it back.', link: 'You are connected by one of two Shimons, and by your own ladder.' },
    h: { text: 'Then your sister is my cousin, and you owe me a gift from the wedding. Or I owe you one. Let us say that we are even.', link: 'You are connected by your sister and the other Shimon.' } },
  { id: 'wedding', start: { text: 'I am from {town}. You look familiar. Were you ever at a wedding there?', opts: [['The one where the musicians came a day late?', 'a'], ['I am at every wedding. I come for the olives.', 'b']] },
    a: { text: 'That was mine! We danced to my uncle clapping. He clapped until midnight.', opts: [['He claps very well. He taught my neighbor.', 'c'], ['My cousin was the one who brought the musicians.', 'd']] },
    b: { text: 'So you are the one who finished the olives! My aunt is still looking for you.', opts: [['Tell her that they were excellent olives.', 'e'], ['It was my brother. We look alike from behind.', 'f']] },
    c: { text: 'Your neighbor is Chanina, the one with the big hands? He is my uncle’s partner!', link: 'You are connected by your neighbor, his partner and a lot of clapping.' },
    d: { text: 'Then your cousin owes me a wedding. Never mind. He came for Shabbos, and he stayed until Shavuos. We love him.', link: 'You are connected by your cousin, who is probably still there.' },
    e: { text: 'Then she will forgive you. She married her son to a girl from your street, so you are family already.', link: 'You are connected by an aunt, a street and a bowl of olives.' },
    f: { text: 'Your brother! He dances like a camel. My wife’s sister has asked about him ever since.', link: 'You are connected by your brother. It may soon be official.' } },
  { id: 'room', src: SRC.room, start: { text: 'I am from {town}. We are staying with my cousin in Yerushalayim, all nineteen of us.', opts: [['Nineteen? Is your cousin the one with the blue door?', 'a'], ['Somebody is sleeping on my roof. Is he one of yours?', 'b']] },
    a: { text: 'Blue door, one window, no more room, and he keeps saying “There is room.” You know him?', opts: [['He is my sister’s landlord.', 'c'], ['I stayed there last Pesach. I slept standing up.', 'd']] },
    b: { text: 'Tall, and talks in his sleep? That is my brother-in-law! We counted, and we were sure that he was here.', opts: [['He recited my whole family tree, and he got it right.', 'e'], ['Take your time. He does the dishes.', 'f']] },
    c: { text: 'Then your sister is the one who sends up soup! Nineteen people bless her every night.', link: 'You are connected by your sister, her landlord and a very big pot of soup.' },
    d: { text: 'Then you had my place! I slept next to it, sitting down. I thought that you were a coat.', link: 'You are connected by a corner of the same room.' },
    e: { text: 'Of course he did. His grandmother and your grandmother were neighbors in {town}. She still talks about your grandfather’s goat.', link: 'You are connected by two grandmothers and a goat.' },
    f: { text: 'He does dishes? In ten years he has not told us that he can do dishes. Keep him until after Yom Tov.', link: 'You are connected by a brother-in-law, and now he is yours.' } },
];
export const NO_GOSSIP = { id: 'geo-gossip', opt: 'I heard a story about somebody there…', text: 'He holds up his hand. “Stories about people, no. Relatives, yes. Who do you know?”' };
// Ways to end a talk politely, each with the answer to it. `work`: in the middle of an avodah, on the way back to it. No jokes about the avodah itself.
export const BYE = {
  free: [['I have to run. All the best!', 'Run in good health! But not here, please.'], ['It was good to meet you. Shalom!', 'Shalom, shalom! Send regards to whoever we have in common.'], ['Somebody is waiting for me. Be well!', 'Somebody is waiting for me, too. Since yesterday. Be well!'], ['I will let you go. All the best!', 'You are letting me go? I was being polite! All the best!']],
  work: [['Let us get back to the korban', 'Of course. That is why we came.'], ['We will finish this another time', 'We will. My aunt has plenty more cousins.']],
};
