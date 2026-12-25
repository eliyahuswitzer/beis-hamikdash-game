# Korbanos with a story

Eleven missions for the Kohen in Bayis Sheini. Each one is the avodah of a korban with the story of how it came to be brought. The avodah itself is that of the packs `role`, `korbanos` and `yk`; this pack adds the stories, the thoughts that belong to each korban, and what is done nowhere else.

| Mission | Source of the story | Korban |
| --- | --- | --- |
| `par-helem` | Rambam, Shegagos 12-14; Vayikra 4 | The bull for a mistake of beis din. Sometimes the right answer is that there is no bull |
| `ezras-goats` | Ezra 8:35; Horayos 6a | Twelve goats |
| `nasis-goat` | Horayos 10b; Vayikra 4:22 | The goat of a king |
| `asham-taluy` | Kerisos 25a; Rambam, Shegagos 8 | The doubt is resolved before, after or late, or never |
| `stubborn-ox` | Vayikra Rabbah 3:5 | An ox, olah |
| `handful-of-flour` | Vayikra Rabbah 3:5 | Minchas soles |
| `choni-bull` | Taanis 23a | A bull, shelamim |
| `hillels-tail` | Beitzah 20a-b, with Rashi | A lamb, olah, on Yom Tov |
| `shepherd-nazir` | Nedarim 9b; Rambam, Nezirus 6 | A bird chatas, a bird olah, and a lamb for an asham |
| `metzora` | Vayikra Rabbah 16:2; Rambam, Mechusrei Kapparah 4:2 | The lamb of the asham, blood and oil |
| `hidden-omer` | Menachos 64b; Rambam, Temidin Umusafin 7:11-12 | The omer |

## Rules
- Every line on the screen says whether it is "Words of the source", with the place, or "Our words". The Hebrew of the source is quoted, sometimes shortened, and never reworded.
- Hashem has no voice here. Nobody is laughed at for a korban, a sin or being poor.
- The shechitah, the melikah and the blood are shown as they are elsewhere in the game.

## Left out of a story
- Choni: that he compared himself to a son who begs his father for hot and cold water and nuts, and the part about nidui is kept to one sentence.
- The omer: what the besiegers sent up in place of a lamb.
- Hillel: that he said "a female, for shelamim" is kept, with Rashi's reason, the sake of peace.

## Guesses
- `par-helem`: that the elders say viduy aloud. The Rambam gives the viduy of a chatas in general.
- `choni-bull`: the farmer and his words are invented. That the talk with Choni was in the Azarah; the Gemara says only that the people had gone up to Har Habayis.
- `shepherd-nazir`: that the talk was on the day of his korbanos, how he became tamei, and the scene of the meal.
- `asham-taluy`: that Bava ben Buta said his words to this man.
- `metzora`: the midrash tells about Rabbi Yannai and a peddler near Tzipori after the churban. Here it is moved to Yerushalayim and to the player. Reuel is invented. Where in the Azarah the kohen stands for the seven sprinklings.
- `hidden-omer`: that it was the day before the harvest, and that the war was the reason that nobody knew. That the man showed it in the Ezras Nashim, on a small roof and a small hut.
- `stubborn-ox`: the names, the town, the brother, and that it was an olah. That somebody asked the poor man; in the midrash he comes and holds out the bundle himself.
- `handful-of-flour`: that she heard the kohen, that he asked her to forgive him, and what she answers.
- `hillels-tail`: that it was a lamb, and that it was the olah that everyone brings for Yom Tov.
- `ezras-goats`: the father and his daughter, and the order of the shevatim.
- `nasis-goat`: which mistake it was. The king has no name, because no source tells of a certain one.

## Questions for a rav
- `par-helem`, `ezras-goats`: who does the avodah inside. The pasuk speaks of the anointed kohen. The Rambam says that the bull of a kohen mashiach is kosher when an ordinary kohen does it; nothing was found about these. And whether the drops reach the paroches or are only sprinkled toward it.
- `ezras-goats`: they had sinned on purpose, and the chatas was a ruling for that time only (Horayos 6a). The avodah here follows the rule for goats that are brought for a mistake, and is a reconstruction.
- `choni-bull`: what a par hodaah is. Rashi says that it was for confessing over, and that he brought it as shelamim. The avodah after the semichah is added on that basis.
- `asham-taluy`: the wording of the viduy when he does not know whether he sinned. Rabbi Eliezer lets a person offer one every day; the game does not offer that as a choice.
- `stubborn-ox`: the midrash does not ask whether the needle made the ox a treifah. The mark on one side is added, for the rule of the Rambam (Shechitah 6:12), who speaks of a needle that is still found there. And when in the order of an olah it would be noticed.
- `handful-of-flour`: the midrash says that she brought a kometz of flour, and the Rambam says that no minchah is less than an isaron. Here she brings an isaron, and the kometz is what goes on the fire.
- `metzora`: how the shechitah follows the semichah at once, when the semichah is at the gate and an asham is slaughtered in the north. Whether the oil on the head is essential (4:2 against 5:5). Whether the chatas and the olah come before the oil.
- `hidden-omer`: which Mordechai this was. Whether the Chachamim were pleased with the market (Menachos 10:5, Rabbi Meir and Rabbi Yehudah); the game does not mention that they disagree.

## For whoever adds one
`kit.js` has everything they share: `avodah()` gives the steps of a Kohen's korban with other thoughts and another owner, `flour()` the same for a minchah, `tale()` makes the mission, `hear()`, `act()`, `answer()` and `later()` the steps of the story. `place.js` has the spots. The scenes made here are in `scenes.js`.
The test is `node tools/tests/tale.mjs <tag> <mission> '{}' [phone|miss]`; what it can be told is in its first lines.
