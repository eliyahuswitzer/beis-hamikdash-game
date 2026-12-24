# Rooms

Rooms of the Beis Hamikdash that the player can walk into: Beis HaMoked with its four chambers, the tunnel under it and the place of immersion, Beis Avtinas, and Lishkas Ha'etzim.

Sources read in Hebrew: Middos 1:6-9, Tamid 1:1-3, Rambam Beis Habechirah 5:9-11 and 8:5-11, Bias Hamikdash 5:4, Temidin 4:1, Tamid 26a-27a, with the Rambam's commentary and the Bartenura; Arachin 2:5 and 13b, Tamid 3:1-5, Menachos 11:1-7 and 94b, Yoma 38a, Avodah Zarah 52b, Rambam Temidin 1:9-11 and 5:1-12, Bias Hamikdash 7:1-3, Issurei Mizbeach 1:10.

## Guesses (GUESS)
- Every measurement of the hall, the chambers and the tunnel, and the place of the gate along the northern wall. The sources give none. Because the gate has to open into the hall, it moved from -150 to -162 (from -140 to -154 with thirteen gates).
- The hall stands outside the wall of the Azarah, by the Rambam (5:9). The Bartenura has part of it inside.
- The path of the tunnel. It does not pass under the Heichal here. The sources say that it wound under the whole Birah.
- That the Kohen who wants to take the ashes immerses in this same place. The Mishnah says only that he immerses before the memuneh comes.
- Where the fire, the tiers, the slab, the shelves, the oven and the fence stand.
- That the Kohen who locks up is also the one who sleeps on the slab, and that he lies on the northern side of the line, which is not holy.
- The walk around the Azarah: the torches, who carries them, and that the player goes by the east.

- The lamb: that a new mum is found in the morning, that a second lamb is then brought, who holds the torch, and that the chamber has a pen.
- The lechem hapanim: where the kneaders stand (outside, so here on the side of the hall that is not holy), that a kohen carries the dough to the oven, the shape of the oven, the shelves, and the pictures of the molds.
- The old kohen who shows the stones, and how the stones look.
- Beis Avtinas: its size, its stairs, and that it stands west of the gate (east with thirteen gates). The Rambam says that it was built beside one of the gates of the Azarah.
- What the kohen does there: that he helps to grind, and that he brings down the ketores for the morning in a kaf. The wedding, the forgotten honey and the elder are made up.
- Lishkas Ha'etzim: the table, the piles and where they lie, the knife, and that a kohen who may do the avodah comes to the fifteen steps to take the wood. What was done with wood that was not fit was not found.
- Whoever works in Lishkas Ha'etzim is shown in plain clothes, because he does no avodah. The Rambam (Bias Hamikdash 6:12) doesn't say what he wears.
- The player has a mum that will pass. The Rambam says this about a kohen in whom a mum was found, and says before it (6:1-2) that a mum that passes also keeps him from the avodah. What the mum is, is not said, and nobody jokes about it.

## Disagreements
- The ladders are told of the family of Salmai the Netofasi (Taanis 28a). The names are left out in the game.
- Beis Avtinas is at the Water Gate in the south, by the Yerushalmi (Yoma 1:5). The Bavli (Yoma 19a) weighs north and south, and leans to the south.
- What they say while grinding: "hadek heitev, hadek heitev" (the Rambam, shown here), or "hadek heitev, heitev hadek" (Kerisos 6b).
- Where the lechem hapanim is kneaded: outside, by the Mishnah (Menachos 11:2) and the Rambam (Temidin 5:7). Rabbi Yehuda says inside, and Rabbi Shimon says that both are kosher.
- The shape of the bread: like an open box (Rabbi Chanina, Menachos 94b), shown here, or like a ship (Rabbi Yochanan).
- The call at dawn is Matya ben Shmuel's (Tamid 3:2), and the Bartenura says that the halacha follows him.
- The four chambers follow Middos 1:6. Tamid 3:3 lists them differently, and the text of the source says so.
- Pispasin: a pattern in the floor (the Rambam's commentary, shown here), or the ends of beams (the Bartenura).
- The Mishnah says that the garments were put under their heads. The Gemara (Tamid 27a) and the Rambam (8:6) explain it as beside their heads.
- The key hangs under the slab in Middos 1:9, and the elders hold the keys in Tamid 1:1. Both are said in the game.

## For a rav (RAV)
- How the goral before dawn fits with the clothes: here he puts on the bigdei kehunah before it (after Temidin 4:1, which speaks of the goralos in Lishkas HaGazis).
- Whether a visitor who is not a Kohen may walk through the half of the hall that is not holy, and through the tunnel. The game lets him.
- All the work of the ketores is done in the Azarah (Rambam, Klei Hamikdash 2:6), and an upper room does not usually have its holiness. How that fits with grinding in Beis Avtinas is not said on the screen.

## Left out on purpose
- The herb that makes the smoke rise, and how it was used. The family did not tell.
- How Beis Garmu took the bread out of the oven. They never told, and the player is asked to look away.
- What happened to a Kohen who became tamei at night. The game says only that the tunnel leads to the place of immersion.
- Dressing and immersing are not shown. The picture turns light for a moment.

## How it is built
- `moked.js` is the building, called by `rooms` in the pack. A floor with `deep` lies under another floor, and a zone with `top` counts only below that height.
- `life.js` makes the people, the lambs and the flames when the player comes near. Everything in the room follows from the step the mission has got to, so going back in time and refreshing need nothing more.
- `chambers.js` has the three short missions in the chambers: the lamb, the bread and the stones.
- `avtinas.js` is Beis Avtinas: the building, what is in it, and its mission.
- `wood.js` is Lishkas Ha'etzim: the table and the logs, and its mission. The seed decides which three logs come, and in what order.
- `night.js` is the mission, and `scenes.js` how each action looks.
