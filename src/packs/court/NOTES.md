# The Sanhedrin, and going in where it is assur

What it adds: the men who sit in Lishkas HaGazis, the talk with them, the activity "Visit the Sanhedrin", and what follows when the player goes in where he may not. The room itself is in `src/data/buildings/bayis-sheini.js` (`p.court`, `p.gazis`), and `src/engine/deeds.js` asks `w.law` first.

- `texts.js`: every line and its source. `seats.js`: the men and how they sit. `law.js`: the course of a case.
- The points go at the moment he steps in, so going back in time leads to just before it. Going back, a new building and leaving all call `cancel()`, which puts everybody back.
- With "Do not allow them" in the settings nothing here starts.
- Lashes and death are told and never shown. The Kodesh Hakodashim is never shown.

## From the sources
Rambam, Sanhedrin 1:3, 1:9, 3:1-2, 3:7, 5:4, 12:1-2, 16:4, 17:1, 17:7, 18:5-6; Bias Hamikdash 2:1-4; Beis Habechirah 5:17, 7:6, 7:19-23; Mamrim 1:1; Teshuvah 1:1; Yoma 25a; Middos 5:4.
A warning counts only when he answers that he does it on that condition (Sanhedrin 12:2). "I know" alone leaves him exempt, so the answer in the game was changed.

## GUESS: ours, not from a source
- A kohen walks over to the player and leads him out, after at least seven seconds. The witnesses at the Heichal are kohanim.
- The number of points for each act.
- Twenty-three elders in two rows, and their places apart from the Nasi, the av beis din and the scribes. The Rambam says that there are never fewer than twenty-three.
- The hours: from half an hour into the day until eight and a half hours.
- The size of the room, the line on the floor, and which way the half circle opens.
- The steps outside the chamber, and the soreg further out beside it, to make room for them.
- The room runs north to south, and the holy half is its east side.

## RAV: unclear, so worded carefully
- A Yisrael in the Heichal or the Kodesh Hakodashim: the game gives no more than the Rambam says in so many words.
- Whether anybody would go into the Heichal to bring a man out. In the game nobody does, and they wait at the entrance.
- Makkas mardus for whoever was silent at the warning, as the game tells it.
