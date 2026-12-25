# Stories

Stories from Tanach, the Gemara and the Midrash. The player is one of the people, and does what that person did. The page "Stories" on the first screen lists them by the kind of source.

| Story | Source | Building, player |
| --- | --- | --- |
| The tefillah of Chana | Shmuel I 1 and 2:11, with Rashi and Radak; Berachos 31a-b | Mishkan (Shilo), Eli |
| Shmuel hears a call | Shmuel I 3, with Rashi and Radak; Kiddushin 78b; Zevachim 118a | Mishkan (Shilo), the boy Shmuel |
| The gates that would not open | Shabbos 30a, with Rashi; Divrei Hayamim II 6:13, 6:42, 7:1; Melachim I 8:3-6 | Bayis Rishon, Shlomo HaMelech |
| The one jar of oil | Shabbos 21b; Menachos 28b; Rambam, Chanukah 3:2 | Bayis Sheini, a kohen |
| The poor man's two doves | Vayikra Rabbah 3:5 | Bayis Sheini, the poor man and then the Kohen Gadol |
| Rabbi Chanina's stone | Koheles Rabbah 1:1 | Bayis Sheini, Rabbi Chanina ben Dosa |

## Rules
- Every told line says whether it is "Words of the source", with the place, or "Our words". The intros, questions, answers and results are ours and carry no label, so they say nothing about the people that the source does not say. The Hebrew of the source is quoted, sometimes shortened, and never reworded.
- Hashem is not shown and has no voice. What He said is read by the narrator, as the pasuk tells it.
- The page says when a story is a Midrash or an aggadah of the Gemara, and that not everything in it is meant as it sounds. The two stories from the Midrash begin with "The Midrash tells".
- Wrong choices are what a person might really do, and the answer says what the one in the story did. Nobody is laughed at.
- Left out: killing, punishment, avodah zarah, arayos, and the parts of a story that speak of an aveirah in detail. In Shabbos 30a the game says only that Shlomo asked in the merit of Dovid, and leaves out that the people then saw that Dovid was forgiven. In Shmuel I 3 it says only that the news about the family of Eli was hard.

## Guesses (GUESS)
- Shilo is drawn like the Mishkan of the midbar, with walls of stone below and the curtains above, and no ceiling (Zevachim 118a). Where Eli lay is not known, and neither is the hour at which Shmuel was called. Shmuel lies in the courtyard, by Rashi. The screen of the gate stands for the doors that he opened.
- The platform of copper: its size is in the pasuk, five by five by three amos. Its place, and the steps, are a guess.
- The order in the story of the gates, and that Shlomo speaks to them from his platform in the courtyard. In the pesukim the Aron is brought in before his tefillah on the platform (Melachim I 8:6, Divrei Hayamim II 6:12-42), and the Gemara says that the gates ran after him. That the kohanim pushed the gates is ours too.
- The gates of the Kodesh Hakodashim: how they look, and that they swing toward the Heichal. The paroches hangs behind them, and the game doesn't look past it.
- That the Aron was covered as in the midbar, with techeles outside (Bamidbar 4:6), and that four kohanim carried it.
- The fire from heaven is a pillar of light on the Mizbeach. A fire already burns there before it, since they brought korbanos all along (Melachim I 8:5).
- The number of opened jars, where they lay, and that the sealed one stood in a corner. The menorah is of iron spits covered with tin (Menachos 28b, Rosh Hashanah 24b). That there were seven, and at the first lighting, is from Megillas Taanis, Kislev; Pesikta Rabbasi 2 speaks of eight. Its feet are a guess.
- That the poor man lived near Har Habayis and caught doves with baskets. In the Midrash he comes once with two, and the king sends his question. Here King Agrippas comes himself, the next morning.
- That the king's animals stood in the Ezras Nashim, and that the Kohen Gadol stood at the gate. The birds are turtledoves (torim); our own words sometimes say only "doves".
- How the Kohen Gadol brought the birds is not shown, only that they were brought up.
- Everything about the land outside the town of Rabbi Chanina, the size of the stone, and where in Yerushalayim it stood.
- Rabbi Chanina first looked for workers, and asked the second five too; the game leaves that out. Shir HaShirim Rabbah 1:1 tells the story with other details (a hundred gold coins, no finger), so do not correct one by the other.
- That the five who came second were malachim is said only at the end, when Rabbi Chanina hears it.

- Chana (Shmuel I 1): that Eli's chair stood beside the gate of the courtyard, on the inside, and where Chana stood. The pasuk says "the doorpost of the Heichal of Hashem", which could also be the door of the Ohel Moed itself.
- Chana: that Elkana stood by when she brought Shmuel, the time of day, and everybody's look. Eli is the same old man as in the story of Shmuel, in ordinary clothes.
- Chana's neder is quoted without its opening, because the Name there is one that the game does not write. Penina is left out, and so are the harsher lines of the Gemara.
- Chana is shown, as the owner of the game decided. She speaks with a woman's voice, `chana`, which was asked for too. The player hears her neder, though Eli did not, and a line says so.

## For a rav (RAV)
- Eli's chair: by the Gemara and the Rambam (Beis HaBechirah 7:6) nobody sits in the Azarah except kings of the house of Dovid. May the game seat Eli inside on the other opinion, which the Radak brings, while the story of Shmuel uses the rule of the Gemara? The game says that there are two opinions.
- Whether it is right to leave out that Dovid was forgiven (Shabbos 30a), and where Shlomo stood when he spoke to the gates.
- Whether Chana's neder may be shortened by its opening Name, on which Berachos 31b builds.
- Whether the narrator may read the words "Shmuel, Shmuel" aloud.
- Whether "nobody opened it" is enough of a reason for the sealed jar, since Tosafos (Shabbos 21b) speaks of moving it too.
- Whether a player may act as Eli when he suspects Chana, and as the Kohen Gadol who brings the birds.
- Whether a player may act as Shmuel and as Shlomo HaMelech, and speak their tefillah as it is quoted.
- Whether the words of the gates may have a voice.
- Whether the pillar of fire may be shown.

## How to add a story
Write a file like `doves.js`, and add it to `STORIES` in `index.js`. `tell.js` explains the lines and the steps, `view.js` the camera, `cast.js` the people and things. Put the Hebrew of our own words in `src/data/he.js`. Test with `tools/tests/stories.mjs` (computer, `phone`, and `miss` for wrong answers), `tools/tests/stories-sides.mjs` (the view, when the player comes from eight sides) and `tools/tests/stories-watch.mjs`.
Ideas: Nikanor's doors (Yoma 38a), the ox and the poor man's greens (Vayikra Rabbah 3:5), Yehoash and the chest (Melachim II 12), the staff of Aharon (Bamidbar 17).
