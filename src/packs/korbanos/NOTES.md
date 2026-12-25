# Korbanos of every animal, birds and menachos

What is here
- `ox.js`: skinning, cutting and opening a bull, cow or calf, and handing over the wine. The choice of the animal is in `src/data/missions/animals.js`, because the Kohen's korban mission uses it.
- `birds.js`, `birdscenes.js`: missions `bird-olah` and `bird-pair` (the chatas and the olah of someone who can't afford a lamb).
- `minchah.js`, `minchahscenes.js`: mission `minchah`, with soles, machavas, marcheshes, ma'afeh tanur and minchas chotei.
- `minds.js`: the thoughts beside each avodah, and what they do to a bird or a minchah.
- `index.js` puts it together. The `holders` system draws what the owner and other kohanim hold.

Sources
- Which animal, its age and its nesachim: Rambam, Ma'aseh Hakorbanos 1-2.
- Birds: Ma'aseh Hakorbanos 6:20-23 and 7:6-11, Mishnah Zevachim 6:4-6.
- Menachos: Ma'aseh Hakorbanos 12-13, Pesulei Hamukdashin 11.
- Thoughts: Pesulei Hamukdashin 13 and 15. In a bird the avodos are melikah and mitzui. In a minchah they are the kemitzah, putting it into a kli, carrying it and burning it.

Guesses, not from a source
- Where exactly the stove stands, and how it, the oven and the pans look. The Rambam gives that menachos are baked in the Azarah where kodshei kodashim are cooked, that the oven is of metal (12:22-23), and that a machavas has no rim and a marcheshes has one (13:7).
- Where the other kohanim stand, and that a second kohen holds the kli for the kometz and then the dish.
- That a kohen eats the rest beside the Mizbeach. It may be eaten anywhere in the Azarah.
- That the owner of the pair of birds has both in one basket.
- The loaves are drawn round and small. Their shape isn't given.

Not settled
- For the chatas of a bird, the thought is asked at the melikah and at the squeezing of the rest of the blood, because the Rambam writes "mitzui" (Pesulei Hamukdashin 13:5). It may be that the sprinkling is meant, or both.
- The kemitzah is an ordinary handful, as the Rambam writes (13:13). Menachos 11a has three fingers, evened out with the thumb and the little finger.
- A thought about time only at the kemitzah makes a minchah with levonah pasul and not pigul (16:7), because here the levonah is gathered a step later.

Left out on purpose
- No close-up of the melikah. It is seen from behind.
- Minchas nesachim as its own mission, and the two loaves and lechem hapanim, which have their own avodos.
- Doubtful cases, such as levonah that was gathered after it was ground.

## Mumim (`mumim.js`, and `src/data/missions/mumim.js`)
- Eight lasting mumim, and four things that only look like one. One animal in six has a mum and one in eight has a look-alike: a guess, because no source gives a number.
- Only the menu of the kohen's korban asks for them (`mum: 'maybe'` in the options). A mission without it, and every korban saved before, stays as it was. `mum: 'earHole'` forces one, for tests.
- Passing mumim are left out. It is not clear to us whether the owner may bring another animal meanwhile, or has to wait for this one.
- What a mum looks like on the sculpted animals, and its size there, is a guess, a little bigger than the smallest that counts, so that it can be seen on a phone.
- The Rambam has a kohen set the value, while the animal stands before beis din. Here that is only told, and the owner is back within half a minute. In life it took longer.
- For a neder and for a nedavah the money of the redeemed animal buys a korban (Issurei Mizbeach 1:10, Ma'aseh Hakorbanos 16:6). They differ only when the animal or the money is lost (14:5).
- That the kohen who does the avodah decides by himself that it is a mum is a guess. The Rambam speaks of experts for mumim (Shekalim 4:4, Me'ilah 1:10).
- In a real mum, passing it by costs the points of the step and is explained. The animal is not brought.

## A kohen's own chatas (`own.js`)
- The steps come from the usual chatas, the two birds and the minchas chotei. `own.js` changes the words and what is different for a kohen.
- The brother who brings the animal and what he says are invented. The clouds on Shabbos, and the beis din that was mistaken about them, follow Shegagos 14:3.
- The meat is his and is eaten in the Azarah by male kohanim. That it is his is written in Klei Hamikdash 4:7.
- Flour: nothing is taken with a kometz, all of it is salted and thrown on the fire (Ma'aseh Hakorbanos 12:9, 13:12). The Gemara (Menachos 74a) also has an opinion that a kometz is taken and burned by itself. No thought is asked there: there is no pigul in a minchah that is burned whole (Pesulei Hamukdashin 18:8), and for a wrong name we found nothing written.

Tests: `ID=minchah OPTS='{"kind":"soles"}' FAST=1 node tools/tests/k.mjs tag x right`, and `step.mjs` for single scenes.
