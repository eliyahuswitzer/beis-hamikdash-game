// Everything that the mentor and the owner of the korban say. All of it is invented, and only the halachos behind it have sources.
// No line holds a name or a number, so that each one can be recorded once.
// Jokes are about people and travel, never about a korban, an aveirah or a punishment. After a korban is lost, nobody jokes.
const at = (book, c, h) => `https://www.sefaria.org/${book}.${c}.${h}`, RAM = (name, book) => (c, h) => [`Rambam, ${name} ${c}:${h}`, at(`Mishneh_Torah%2C_${book}`, c, h)];
const TESH = RAM('Teshuvah', 'Repentance'), DEOS = RAM("De'os", 'Human_Dispositions'), KOR = RAM("Ma'aseh Hakorbanos", 'Sacrificial_Procedure'), PES = RAM('Pesulei Hamukdashin', 'Sacrifices_Rendered_Unfit'), CHOV = RAM('Chovel Umazik', 'One_Who_Injures_a_Person_or_Property');
const TELL = [['Gittin 53a', 'https://www.sefaria.org/Gittin.53a.12-13'], ['Rashi, Gittin 53a', 'https://www.sefaria.org/Rashi_on_Gittin.53a.13']];

// ---- the mentor
export const MENTOR = { name: 'Tuvyah', what: 'your mentor' };
export const HELLO = [
  'Shalom! I am Tuvyah. I have been here for forty years, and I only got lost for the first two.',
  'There you are. I am Tuvyah, and I will be watching. Kindly, but I will be watching.',
  'I am Tuvyah. My mother said that I talk too much, so they gave me a job where I talk.',
];
// After a step that was done as it should be, by the id of the step. The others get one of GOOD now and then.
export const WELL = {
  kiyor: 'Hands and feet, both together. Very good. Yes, it is cold. It was cold in my time too.',
  check: 'Good. You looked at the whole animal, and not only at the easy side.',
  mizrak: 'The right bowl from the right table. You would be surprised how rare that is.',
  shirayim: 'All of it on the yesod, and nothing on your sleeve. I still have a sleeve from my first week.',
  haktarah: 'Up the ramp and salted, just as it should be. Now you may breathe.',
  nesachim: 'A steady hand. I was watching your hand the whole time. Did that make it harder?',
};
export const GOOD = ['Good. Just like that.', 'Very nice. I have nothing to say, and that does not happen often.', 'That was done properly. Go on.', 'Good work. If anyone asks, I taught you that.'];
// After a step that was only partly right. Each one says how to do better.
export const BETTER = ['Not bad, but not all the way. Read what it says before you press, and take a moment.', 'Almost. Follow the arrows to the exact place, and then do it.', 'I did the same thing once. Once. Next time, slow down at the end.'];
export const SPILT = 'You caught it, but some ran out. Next time be ready before it starts, and press at once.';
// With nothing in mind the korban is valid and counts (Zevachim 2b), so this is a friendly tip and never a reproach.
export const NOTHING = ['Your korban is fine, and it counts for him. A little tip from an old man: think of whose it is and what it is. It makes the work sweeter.', 'Still fine, and it still counts. If you like, think of the man who brought it. I always liked that part.'];
export const EMPTY = 'You said the words, but with nothing in mind they do not help. Say them again, and mean them.'; // for the viduy (Rambam, Teshuvah 2:3)
export const ASSUR = 'That is assur. You can go back in time to just before it, and I would.';
export const LOST_WAY = 'Are you looking for something? Follow the arrows on the ground. After forty years, I still do.';
export const PROMPT = ['Calm, and straight there. That is how it is done.', 'You did not keep anybody waiting. Good.', 'Straight there. I had not even finished my sentence.'];
export const HE_CRIES = 'Look at him. Go over and say a kind word. The bowl can wait a moment.';
export const NOT_YET = 'He came to put something right, and that is hard. A kind word from you would help.';
export const KIND = 'That was well said. He will remember it longer than anything else today.';
// His last word, on the last page.
export const LAST = {
  whole: 'Everything as it should be, from beginning to end. I am going to tell people that I know you.',
  nothing: 'Well done. Everything counts, and he can go home happy. If you like, next time also think of whose it is and what it is.',
  good: 'A good day of work. Look at the list, see where the points went, and you will do better next time.',
  spill_neck: 'It hurts, and it should. Next time have the bowl at the neck before anything else, and press the moment you see the blood.',
  sunset: 'The sun does not wait. Next time look at the hour before the shechitah, and bring the blood straight to the Mizbeach.',
  late: 'Nothing is lost. The animal is fine, and he can bring it tomorrow. Next time look at the hour before you begin.',
  south: 'The right thing also needs the right place. Before the shechitah, follow the arrows to the north side.',
  atoned: 'The blood reached the Mizbeach, and so it atones. It has its exact place, so stand where the arrows end, and only then lift your hand.',
  outside: 'Everything about a korban belongs inside the Azarah. You were told, and you did it anyway. You can go back in time to just before it, and I would.',
  piece: 'A piece that goes out of the Azarah is pasul. Keep it in your hands, and follow the arrows.',
  thought: 'Before each of the four avodos, stop and say it to yourself: whose it is, what it is, and for Hashem. Only then lift your hand.',
  uncredited: 'The korban is fine, but it was done with the wrong thing in mind, and he still went home without his. Say to yourself whose it is and what it is, each time.',
  told: 'But you told him the truth, and you asked him to forgive you. That part you did right.',
};
// He says each of these three in full only once. When job follows job, one of these comes instead, and after the last job the full one again.
export const SHORT = {
  whole: ['Nothing missing. On to the next.', 'All of it, just as it should be.', 'Very good. I saw that.', 'Done, and done well.', 'I looked for something to correct. I did not find it.', 'Clean work. Keep going.'],
  good: ['Done. A little was missing, and the list shows where.', 'Good. There is still something to win here.', 'Not all of it, but most of it. Go on.', 'That is behind you. The next one can be whole.', 'Fine. Look at the list for a moment, and go on.', 'I have seen worse. I have done worse. Go on.'],
  nothing: ['It counts. Go on.', 'Good. That one is done too.', 'Fine, and it counts. On to the next.'],
};

// ---- comforting the owner of a chatas or an asham, before the semichah. After it the shechitah has to come right away.
export const COMFORT = {
  tears: 'He wipes his eyes with his sleeve, and turns his face away.',
  cry: ['I am sorry. I told myself that I would not cry. I also told that to my wife, and she gave me a cloth to take along.', 'Do not mind me. I was fine the whole way here. Then I saw the Mizbeach.', 'All the way here I practiced what to say. Now I cannot remember one word.'],
  calm: ['I am all right. I only hope that I am doing this properly.', 'Everybody here looks so sure of himself. I hope that I look like that too.'],
  first: [
    { text: 'You came all this way to put it right. That is not a small thing.', kind: 10 },
    { text: 'Take your time. I am here with you, and we will do it together.', kind: 10 },
    { text: 'We should go on. There is a lot of work today.', kind: 0 }],
  after: { kind: 'Thank you. I needed somebody to say that.', plain: 'Yes. Of course. You are busy.' },
  worry: 'Tell me, does it really help? After what I did?',
  second: [
    { text: 'It does, with teshuvah. Regret it, say viduy with your whole heart, and decide how you will be careful from now on.', kind: 5 },
    { text: 'Whoever does teshuvah is loved as if he had never sinned. Hold on to that when you lean on it.', kind: 5 },
    { text: 'That is what the korban is for.', kind: 0 }],
  fact: 'The Rambam: a chatas or an asham does not bring kaparah until its owner does teshuvah and says viduy.',
  end: { kind: 'Then I will mean every word of it. Come, before I start again.', plain: 'I suppose so. All right. Let us begin.' },
  src: [TESH(1, 1), TESH(7, 4)], points: ['Comforted him', 'Encouraged him to do teshuvah'],
};

// ---- the owner, after his korban was ruined, or doesn't count for him
export const TALK = {
  before: { text: 'He is standing at the edge of the Ezras Yisrael, and he is trying to read your face.', opts: [{ text: 'Go and tell him the truth right away', kind: 5 }, { text: 'Look very busy, and hope that he does not ask', kind: -5 }], note: 'A Kohen who ruined a korban should tell its owner.', src: TELL },
  busy: 'You are folding a cloth. You have been folding the same cloth for a while. What happened to my korban?',
  say: {
    spill_neck: 'I am so sorry. The blood spilled before I could catch it, and your korban is pasul.', pigul: 'I am so sorry. I had a wrong time in mind, and your korban is pigul.', place: 'I am so sorry. I had a wrong place in mind, and your korban is pasul.', mixed: 'I am so sorry. I had the wrong things in mind, and your korban is pasul.',
    sunset: 'I am so sorry. The sun set before the blood was on the Mizbeach, and your korban is pasul.',
    south: 'I am so sorry. I did the shechitah in the south, and your korban is pasul.', outside: 'I am so sorry. I did the shechitah outside the Azarah, and it does not count for you.', blood_outside: 'I am so sorry. I took the blood out of the Azarah, and your korban is pasul.',
    atoned: 'I have to tell you something. The blood went onto the wrong place on the Mizbeach. It counts for you, but the meat is pasul.',
    // Only having something else in mind does this. With nothing in mind the korban is fine.
    other_korban_chatas: 'I am so sorry. I had a different korban in mind, and your chatas is pasul.', other_owner_chatas: 'I am so sorry. I had another man in mind, and your chatas is pasul.', other_sin_chatas: 'I am so sorry. I had a different aveirah in mind, and your chatas is pasul.',
    other_korban: 'I am so sorry. Your korban is valid, but I had a different korban in mind, so it does not count for you.', other_owner: 'I am so sorry. Your korban is valid, but I had another man in mind, so it does not count for you.' },
  upset: { neder: 'I walked three days with that animal! And I made a neder. Now I have to bring another.', nedavah: 'It was a gift! Nobody made me bring it. I wanted so much to bring it.', sin: 'So I still do not have my kaparah? I walked three days, and I have to begin again?' },
  uncredited: { neder: 'It went up, and it is not mine? I made a neder! What do I tell my family, that I came with a lamb and I still owe one?', nedavah: 'It went up, and it is not mine? I raised that lamb myself. I wanted to give it.', sin: 'It went up, and I still owe one? I walked three days, and I have to begin again?' },
  atoned: 'So I have my part, but the meat is lost? I am glad that you told me. I wanted all of it to go as it should.',
  ask: 'Did you know that such a thought ruins it?', askName: 'Did you know what that does?', knew: 'Yes. I knew.', not: 'No. I did not know.', knewNote: 'Whether you knew decides who has to pay.', // only where a source says so: pigul, and a chatas done as another korban
 
  owe: 'You knew what you were doing. You owe me for my korban.', angry: 'You knew, and you did it anyway? I trusted you with it.', honest: 'You did not know. I am still upset. But I can hear that you are telling me the truth.',
  answers: [{ text: 'You are right to be upset. Please forgive me.', kind: 5, to: 'forgive' }, { text: 'I am sorry. Whatever you have to do next, I will help you with it.', kind: 5, to: 'help' }, { text: 'These things happen.', kind: -5, to: 'happen' }],
  happen: 'They happen to me, you mean. You are going home to supper.', again: 'That was not the way to say it. I am sorry. Please forgive me.',
  forgive: 'You came and told me yourself. I forgive you with a full heart.', help: 'Good. Then you can start by telling me where a person sits down here. I forgive you.', late: 'All right. I forgive you. Next time, begin with that.',
  src: [TESH(2, 9), TESH(2, 10), DEOS(6, 6)], points: { told: 'Told the owner the truth right away', hid: 'Kept the owner waiting for the truth', sorry: 'Asked the owner to forgive', brushed: 'Brushed the owner off' },
};
// What he says on the last page when all went well.
export const THANKS = { olah: 'It is done? All of it? I will be telling this story for years. Ask my family, they are already tired of it.', shelamim: 'Thank you! Now come and see how many cousins heard that there is meat.', todah: 'Thank you. Forty breads, and one day to eat them. I am going to make a lot of friends.', chatas: 'Thank you for how you spoke to me. I am going home lighter.', asham: 'Thank you for how you spoke to me. I am going home lighter.' };

// ---- what follows from it. Each entry is what the page says, with its sources. Where nothing certain was found, it says so.
// The data behind it is korban-mistakes.json of the role and day map.
const OPEN = 'This is not settled here.', RASHI = ['Rashi, Gittin 53a', 'https://www.sefaria.org/Rashi_on_Gittin.53a.16'];
export const STATUS = {
  korban: { spill_neck: 'Pasul', sunset: 'Pasul', south: 'Pasul', outside: 'It does not count for him', blood_outside: 'Pasul', atoned: 'It counts for him, but the meat is pasul', place: 'Pasul', mixed: 'Pasul', wrong_name_chatas: 'Pasul', wrong_owner_chatas: 'Pasul', pigul: 'Pigul', wrong_name: 'Kasher, but it does not count for him' },
  why: { south: [PES(1, 7)], outside: [KOR(18, 1)], blood_outside: [PES(1, 35)], atoned: [PES(2, 10)] },
  animal: { outside: ['We did not find what is done with it.', []], ruined: ['It is burned in the Mikdash.', [PES(19, 1), PES(19, 2)]], fine: ['It is offered as usual.', [PES(15, 1)]] },
  another: { atoned: ['No. He is atoned for.', [PES(2, 10)]], neder: ['Yes. He made a neder, so he owes a korban until he has brought it.', [KOR(14, 5), PES(15, 1)]], sin: ['Yes. He still owes it.', [KOR(1, 7)]],
    nedavah: ['Rashi takes it that he does not have to, because it was a gift. He writes this about a korban that a Kohen made pigul.', [RASHI, KOR(1, 7)]],
    nedavah_wrong_name: [`${OPEN} Rashi takes it that a gift that a Kohen ruined does not have to be brought again. We did not find it said about one that is kasher but does not count for him.`, [RASHI, KOR(1, 7)]] },
  pays: {
    pigul: { knew: ['You pay him. A Kohen who made a korban pigul on purpose has to pay. Rashi says so also when the korban was a gift.', [CHOV(7, 4), ['Mishnah Gittin 5:4', 'https://www.sefaria.org/Mishnah_Gittin.5.4'], RASHI]], not: ['You do not pay. A Kohen who made it pigul by mistake is exempt.', [CHOV(7, 4)]] },
    wrong_name_chatas: { knew: ['You pay him. Rashi gives this as a case of a Kohen who has to pay.', [['Rashi, Bava Kamma 5a', 'https://www.sefaria.org/Rashi_on_Bava_Kamma.5a.11']]], not: [`${OPEN} When a Kohen makes a korban pigul by mistake, he does not pay. This may be the same.`, [CHOV(7, 4)]] },
    other: { knew: [`${OPEN} When a Kohen makes a korban pigul on purpose, he has to pay. This may be the same.`, [CHOV(7, 4)]], not: [`${OPEN} When a Kohen makes a korban pigul by mistake, he does not pay. This may be the same.`, [CHOV(7, 4)]] },
    spill_neck: { not: [`${OPEN} We found no source about blood that spilled by accident. When a Kohen makes a korban pigul by mistake, he does not pay.`, [CHOV(7, 4)]] },
    outside: { knew: [`${OPEN} We found no source about who pays for it.`, []] }, blood_outside: { knew: [`${OPEN} We found no source about who pays for it.`, []] },
    atoned: { knew: [`${OPEN} The korban counts for him, and only the meat is lost.`, []], not: [`${OPEN} The korban counts for him, and only the meat is lost.`, []] },
    sunset: { not: [`${OPEN} We found no source about a korban that was not finished before sunset. When a Kohen makes a korban pigul by mistake, he does not pay.`, [CHOV(7, 4)]] } },
  yours: { south: ['Yes. You knew that this is not the place for it.', []], atoned: ['Yes. You knew that this is not the place for it.', []], outside: ['Yes. You knew that it is an aveirah. Whoever does it on purpose is chayav kares.', [KOR(18, 3)]], blood_outside: ['Yes. You knew that it is an aveirah. Whoever does it on purpose is chayav kares.', [KOR(18, 2)]], lav: ['Yes. You knew, and whoever has a wrong thought about a korban breaks a lav. There is no malkus, because a thought is not an action.', [PES(18, 1), PES(18, 2), PES(15, 3)]], not: ['It happened through you, but not on purpose. A Kohen in this position should tell the owner.', TELL] },
};
