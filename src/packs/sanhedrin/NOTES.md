# Cases and stories of the Sanhedrin

Seven stories, told with the kit of `src/packs/stories/`. `index.js` gives them to its list, and they stand on the page "Stories" under "Sanhedrin". The elders and their benches are those of `src/packs/court/`.

| Story | The player | Sources |
| --- | --- | --- |
| Two hold one cloak | one of the two who found it | Bava Metzia 1:1, 3a, 8a; Rashi 2a; Rambam, To'en Venit'an 9:7-8; Sanhedrin 21:1-3 |
| You are the witness | saw a loan, and is asked about it | Sanhedrin 3:6-7; Rambam, Edus 2:2, 3:3, 17:1-6; Sanhedrin 21:7 |
| The stolen lamb | a talmid who sits before the dayanim | Sanhedrin 4:1, 4:4, 5:1-3; Rambam, Edus 2:1-5, 3:2; Sanhedrin 5:8, 22:2-3; Geneivah 1:4 |
| Under the fig tree | a talmid who sits before the dayanim | Sanhedrin 4:1, 4:5, 5:1-5, 37b; Rambam, Sanhedrin 10:8, 11:1, 12:1-3; Edus 1:4-6, 2:1-2 |
| Two kinds of wheat | Rabbi Shimon of Mitzpah | Peah 2:5-6; Sanhedrin 11:2, 88b; Rashi 86b; Rambam, Matnos Aniyim 3:15 |
| The day you are found fit | a young kohen | Middos 5:4; Rambam, Bias Hamikdash 6:4, 6:11-12 |
| Hillel and the forgotten knife | looks for Hillel, and then brings his Pesach | Pesachim 66a with Rashi; Rambam, Korban Pesach 1:18-19 |

All of these were read in Hebrew on Sefaria. Every line on the screen says whether it is the words of the source or ours.

## Files
- `common.js`: the places, the elders who speak, people who walk along with the player (`along`), a second bench somewhere else (`Bench`), and the views in the chamber. `seen()` gives every line said there a view that suits the speaker.
- One file for each story. `tools/tests/stories.mjs` plays them, and `stories-watch.mjs` watches them and refreshes in the middle.
- The chamber may stand in the south or in the north, by the settings. `room(p).o` tells which way its outer door looks, so nothing here may count on one side.

## Left out on purpose
- "Under the fig tree" is about a killing. It is only spoken of: nothing of it is shown, nobody says how it was done, what the punishment would be is not told, and the man goes free. The witnesses would also be asked with what he killed (Edus 1:4), and the game leaves that out.
- Any other death, lashes, avodah zarah, cursing and arayos.
- The oath in the first story is told, and not acted out.
- In Hillel's story, the sharp words that he says to the people before he forgets the halacha.
- The moon witnesses belong to Rosh Chodesh.

## GUESS: ours, not from a source
- The people and the events in the first four stories, and Chizkiyah with his hand. The din is from the sources.
- Three of the Sanhedrin judge about money in Lishkas HaGazis while the others listen. That such cases came up to the Great Beis Din is in the Rambam, Sanhedrin 6:7-8. How it heard them is in no source.
- The case under the fig tree is heard in Lishkas HaGazis. An ordinary case about a life belongs to a beis din of twenty-three (Sanhedrin 4:1; Rambam 1:3), and the screen says so. One of the dayanim at the side asks and answers, and not the head, because in such a case they do not begin with the greatest (Rambam, Sanhedrin 10:6). The talmid also speaks at once: in the Mishnah a contradiction ends the case before that (5:4).
- The dayan's last words there, "the world was created for me", stand in the Mishnah in the warning to the witnesses.
- The Mishnah has seven questions about time and place. In the case of the lamb the first two, the shemitah and the year, are left out.
- In the cases about money nobody is asked beforehand whether he wants the din or a compromise (Rambam, Sanhedrin 22:4).
- The cloak has no mark. The Mishnah does not say so.
- The rows of talmidim are only a few men, because the room has no space for three rows of twenty-three. The sources tell of these rows before a beis din of twenty-three (Rambam, Sanhedrin 1:7), and not of the Great Sanhedrin.
- The question about the wheat goes through all three batei din. This is how every doubt went up (Rambam, Mamrim 1:4), but the Mishnah in Peah tells only of Lishkas HaGazis. It also does not say that nobody else there knew the answer.
- Where the two other batei din sat: one inside the eastern gate of Har Habayis, by the plain words of the Rambam (Sanhedrin 1:3, Mamrim 1:4), and one in the Ezras Nashim, beside the gate of the Azarah. Rashi 86b agrees about the second, and puts the first further in, inside the Cheil before the Ezras Nashim.
- Nachum the scribe is drawn as one of the two scribes of the Sanhedrin.
- What the Sanhedrin asks the young kohen, and the letter from the beis din of his mother's town. That every kohen was examined is in the Rambam, Issurei Biah 20:2, and that the mother's side is examined is in Mishnah Kiddushin 4:4-5.
- His first day leaves out the minchah that a new kohen brings, and his age (Rambam, Klei Hamikdash 5:15-16).
- The Bnei Beseira sit in Lishkas HaGazis. The Gemara does not say where they were.
- In the case under the fig tree, the talmid sits on a stool at the end of the lower bench. The Mishnah says only that he sits among them. That the talmid finds the contradiction, and not one of the dayanim, is ours. The Gemara says that Ben Zakkai was a talmid when he asked about the figs (41a).
- What everybody says under "Our words".

## RAV: better to ask
- May the player act as a tanna, Rabbi Shimon of Mitzpah, and may Hillel be shown and heard as a figure?
- Which Rabban Gamliel came up with Rabbi Shimon of Mitzpah, and does it fit him to ask the two lower batei din?

## Ideas
- Measuring from the elders to the nearest town (eglah arufah).
- How a judge was chosen and moved up from one beis din to the next (Sanhedrin 88b).
