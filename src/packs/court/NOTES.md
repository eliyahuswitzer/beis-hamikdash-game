# The Sanhedrin, and going in where it is assur

What it adds: the men who sit in Lishkas HaGazis, the talk with them, the activity "Visit the Sanhedrin", and what follows when the player goes in where he may not. The room itself is in `src/data/buildings/bayis-sheini.js` (`p.court`, `p.gazis`), and `src/engine/deeds.js` asks `w.law` first.

- `texts.js`: every line and its source. `seats.js`: the men and how they sit. `law.js`: the course of a case. `chase.js`: the kohanim who run after him.
- The points go at the moment he steps in, so going back in time leads to just before it. Going back, a new building and leaving all call `cancel()`, which puts everybody back.
- With "Do not allow them" in the settings nothing here starts.
- Lashes and death are told and never shown. The Kodesh Hakodashim can be run into where the building has a room for it. Elsewhere the screen goes light, as before.
- The chase: people notice, up to six kohanim run after him, and he is caught when they have held on to him for about a second. Until then he can run, turn, and get away by leaving the holy part and being far from everybody. Every further place he runs into takes its points at once, without a question.
- Nobody follows him behind the paroches. They wait outside, and he has to come out by himself.
- A building gets this by having a zone with the id `kodesh` (or `mishkan-kodesh`) behind its paroches, and `traksin` for the amah between two curtains. `CROSSINGS` in `src/data/deeds.js` knows these three.

## From the sources
Rambam, Sanhedrin 1:3, 1:9, 3:1-2, 3:3, 3:7, 5:4, 12:1-2, 14:12, 16:4, 17:1-2, 17:7, 18:5-6, 19:2; Bias Hamikdash 2:1-4, 6:11; Shabbos 24:7; Beis Habechirah 4:2, 5:17, 7:6, 7:19-23; Mamrim 1:1; Teshuvah 1:1; Yoma 25a; Middos 5:4.
For the chase: Divrei Hayamim II 26:16-20 (King Uziyahu goes into the Heichal to burn ketores, and Azaryah and eighty kohanim come in after him and tell him to leave. They hurry him out only when the tzaraas shows on him), Eruvin 105a and Beis Habechirah 7:23 (who may go into the Heichal for a need), Bias Hamikdash 2:1-4 (nobody goes into the Kodesh Hakodashim but the Kohen Gadol on Yom Kippur).
A warning counts only when he answers that he does it on that condition (Sanhedrin 12:2). "I know" alone leaves him exempt, so the answer in the game was changed.

## GUESS: ours, not from a source
- The chase itself: how many run, when each one comes, how fast they are (it depends on how fast the player runs, and grows with time), how long they have to hold him, and when they give up. The witnesses at the Heichal are kohanim.
- That they would run, and take hold of him. The pesukim about King Uziyahu support coming in after a man and telling him to go. No source was found about an ordinary person.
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
- Whether kohanim may go into the Heichal to bring a man out. In the game they do, as with Uziyahu, and because one goes in to take out what doesn't belong there. No source says it about a person.
- Behind the paroches nobody goes after him, although workers are let down there in boxes for repairs (Beis Habechirah 7:23). Eruvin 105a, that all may go in to build, repair or take out tumah, speaks of the Heichal. No source says it about a person either.
- A Kohen who was warned at the Heichal and runs on into the Kodesh Hakodashim is judged only for what he was warned about.
- Makkas mardus for whoever was silent at the warning. The Rambam (18:5) writes it about kares and misas beis din, and the game says that the rest is how we understand him.
- Where the rule itself is a guess, or depends on something the game does not know, no beis din pronounces malkus. Where the Rambam calls it his own view or the Raavad disagrees, the game says so.
- Yom Tov: the game says only where the Sanhedrin sits.
