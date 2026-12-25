# Stories

Stories from Tanach, the Gemara and the Midrash. The player is one of the people, and does what that person did. The page "Stories" on the first screen lists them by the kind of source.

| Story | Source | Building, player |
| --- | --- | --- |
| The tefillah of Chana | Shmuel I 1 and 2:11, with Rashi and Radak; Berachos 31a-b | Mishkan (Shilo), Eli |
| Shmuel hears a call | Shmuel I 3, with Rashi; Zevachim 118a | Mishkan (Shilo), the boy Shmuel |
| The gates that would not open | Shabbos 30a, with Rashi; Divrei Hayamim II 6:13, 6:42, 7:1; Melachim I 8:3-6 | Bayis Rishon, Shlomo HaMelech |
| The one jar of oil | Shabbos 21b; Menachos 28b; Rambam, Chanukah 3:2 | Bayis Sheini, a kohen |
| The poor man's two doves | Vayikra Rabbah 3:5 | Bayis Sheini, the poor man and then the Kohen Gadol |
| Rabbi Chanina's stone | Koheles Rabbah 1:1 | Bayis Sheini, Rabbi Chanina ben Dosa |

## Rules
- Every line on the screen says whether it is "Words of the source", with the place, or "Our words". The Hebrew of the source is quoted, sometimes shortened, and never reworded.
- Hashem is not shown and has no voice. What He said is read by the narrator, as the pasuk tells it.
- The page says when a story is a Midrash, and that not everything in a Midrash is meant as it sounds.
- Wrong choices are what a person might really do, and the answer says what the one in the story did. Nobody is laughed at.
- Left out: killing, punishment, avodah zarah, arayos, and the parts of a story that speak of an aveirah in detail. In Shabbos 30a the game says only that Shlomo asked in the merit of Dovid. In Shmuel I 3 it says only that the news about the family of Eli was hard.

## Guesses (GUESS)
- Shilo is drawn like the Mishkan of the midbar, with walls of stone and no roof of planks (Zevachim 118a). Where Eli lay is not known. Shmuel lies in the courtyard, by Rashi. The screen of the gate stands for the doors that he opened.
- The platform of copper: its size is in the pasuk, five by five by three amos. Its place, and the steps, are a guess.
- The gates of the Kodesh Hakodashim: how they look, and that they swing toward the Heichal. The paroches hangs behind them, and the game doesn't look past it.
- That the Aron was covered as in the midbar, with techeles outside (Bamidbar 4:6), and that four kohanim carried it.
- The fire from heaven is a pillar of light on the Mizbeach. A fire already burns there before it, since they brought korbanos all along (Melachim I 8:5).
- The number of opened jars, where they lay, and that the sealed one stood in a corner. The menorah is seven spits of iron covered with tin (Menachos 28b), and its feet are a guess.
- That the poor man lived near Har Habayis and caught doves with baskets. In the Midrash he comes once with two, and the king sends his question. Here King Agrippas comes himself, the next morning.
- How the Kohen Gadol brought the birds is not shown, only that they were brought up.
- Everything about the land outside the town of Rabbi Chanina, the size of the stone, and where in Yerushalayim it stood.
- That the five who came second were malachim is said only at the end, when Rabbi Chanina hears it.

- Chana (Shmuel I 1): that Eli's chair stood beside the gate of the courtyard, on the inside, and where Chana stood. The pasuk says "the doorpost of the Heichal of Hashem", which could also be the door of the Ohel Moed itself.
- Chana: that Elkana stood by when she brought Shmuel, the time of day, and everybody's look. Eli is the same old man as in the story of Shmuel, in ordinary clothes.
- Chana's neder is quoted without its opening, because the Name there is one that the game does not write. Penina is left out, and so are the harsher lines of the Gemara.
- Chana is shown, as the owner of the game decided. She speaks with a woman's voice, `chana`, which was asked for too. The player hears her neder, though Eli did not, and a line says so.

## For a rav (RAV)
- Whether "nobody may sit in the courtyard" is told rightly here: the Radak brings it for the Kohen Gadol, and the Gemara elsewhere speaks of the kings of the house of David.
- Whether a player may act as Shmuel and as Shlomo HaMelech, and speak their tefillah as it is quoted.
- Whether the words of the gates may have a voice.
- Whether the pillar of fire may be shown.

## How to add a story
Write a file like `doves.js`, and add it to `STORIES` in `index.js`. `tell.js` explains the lines and the steps, `view.js` the camera, `cast.js` the people and things. Put the Hebrew of our own words in `src/data/he.js`. Test with `tools/tests/stories.mjs` (computer, `phone`, and `miss` for wrong answers), `tools/tests/stories-sides.mjs` (the view, when the player comes from eight sides) and `tools/tests/stories-watch.mjs`.
Ideas: Nikanor's doors (Yoma 38a), the ox and the poor man's greens (Vayikra Rabbah 3:5), Yehoash and the chest (Melachim II 12), the staff of Aharon (Bamidbar 17).
