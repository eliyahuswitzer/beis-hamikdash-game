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
- Where the stove stands in the Azarah, and how it, the oven and the pans look. The Rambam gives only that a machavas has no rim and that a marcheshes is deep and has one.
- Where the other kohanim stand, and that a second kohen holds the kli for the kometz and then the dish.
- That a kohen eats the rest beside the Mizbeach. It may be eaten anywhere in the Azarah.
- That the owner of the pair of birds has both in one basket.
- The loaves are drawn round and small. Their shape isn't given.

Left out on purpose
- No close-up of the melikah. It is seen from behind.
- The minchah of a kohen, which is burned whole, minchas nesachim, and the two loaves and lechem hapanim, which have their own avodos.
- Doubtful cases, such as levonah that was gathered after it was ground.

Tests: `ID=minchah OPTS='{"kind":"soles"}' FAST=1 node tools/tests/k.mjs tag x right`, and `step.mjs` for single scenes.
