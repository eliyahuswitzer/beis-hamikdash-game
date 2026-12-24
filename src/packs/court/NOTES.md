# The Sanhedrin, and going in where it is assur

What it adds: the men who sit in Lishkas HaGazis, the talk with them, the activity "Visit the Sanhedrin", and what follows when the player goes in where he may not. The room itself is in `src/data/buildings/bayis-sheini.js` (`p.court`, `p.gazis`), and `src/engine/deeds.js` asks `w.law` first.

- `texts.js`: every line and its source. `seats.js`: the men and how they sit. `law.js`: the course of a case.
- The points go at the moment he steps in, so going back in time leads to just before it. Going back, a new building and leaving all call `cancel()`, which puts everybody back.
- With "Do not allow them" in the settings nothing here starts.
- Lashes and death are told and never shown. The Kodesh Hakodashim is never shown.

## From the sources
Rambam, Sanhedrin 1:3, 1:9, 3:1-2, 3:3, 3:7, 5:4, 12:1-2, 14:12, 16:4, 17:1-2, 17:7, 18:5-6, 19:2; Bias Hamikdash 2:1-4, 6:11; Shabbos 24:7; Beis Habechirah 4:2, 5:17, 7:6, 7:19-23; Mamrim 1:1; Teshuvah 1:1; Yoma 25a; Middos 5:4.
A warning counts only when he answers that he does it on that condition (Sanhedrin 12:2). "I know" alone leaves him exempt, so the answer in the game was changed.

## GUESS: ours, not from a source
- A kohen walks over to the player and leads him out, after at least seven seconds. In the Heichal they call him from the entrance, a Yisrael after eleven to sixteen seconds and a Kohen after fourteen. The witnesses at the Heichal are kohanim.
- The number of points for each act.
- Twenty-three elders in two rows, and their places apart from the Nasi, the av beis din and the scribes. The Rambam says that there are never fewer than twenty-three.
- The hours: from half an hour into the day until eight and a half hours.
- The size of the room, the line on the floor, and which way the half circle opens.
- The steps outside the chamber, and the soreg further out beside it, to make room for them.
- The room runs north to south. That the holy half is the east one follows from Yoma 25a.
- The three who judge malkus are members of the Sanhedrin, and the others sit and listen. No source was found. The case is also much shorter than it was: the witnesses are really examined one by one (Sanhedrin 16:4), and there is an assessment before malkus (17:1-2).
- That beis din says to him "You are our brother again". The Rambam gives the rule (17:7), not words.
- The elder at the goral sits in the Nasi's place. Yoma 25a says only that he sits in the west.

## RAV: unclear, so worded carefully
- A Yisrael in the Heichal or the Kodesh Hakodashim: the game gives no more than the Rambam says in so many words.
- Whether anybody would go into the Heichal to bring a man out. In the game nobody does, and they wait at the entrance.
- Makkas mardus for whoever was silent at the warning. The Rambam (18:5) writes it about kares and misas beis din, and the game says that the rest is how we understand him.
- Where the rule itself is a guess, or depends on something the game does not know, no beis din pronounces malkus. Where the Rambam calls it his own view or the Raavad disagrees, the game says so.
- Yom Tov: the game says only where the Sanhedrin sits.
