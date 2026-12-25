# Bayis Shlishi: what it rests on

The building follows Yechezkel 40-46 as Rashi reads it, with Tzuras HaBayis (by the author of Tosafos Yom Tov), which builds on Rashi, for the plan as a whole. Every place where it leaves them is listed under "Where it leaves Rashi and Tzuras HaBayis".

The Rambam writes that this building "is not explicit or explained" (Beis HaBechirah 1:4). He does rule on the Mizbeach of the future (2:1-5) and on the corner chambers (5:7), and those rulings are followed. He has no ruling on the three settings.

Each part's source is in `sources` in `index.js`, and is shown in the game's source panel. This page lists what is a GUESS, what is BORROWED from Bayis Sheini, and what needs a RAV.

## Plan, in amos
`x = 0` is the inside of the eastern wall of the inner court, `z = 0` the inside of its northern wall. East is +x and south is +z.

| Part | Size and place | From |
|---|---|---|
| Inner court | 100 by 100: x -100..0, z 0..100. Walls 6 thick | 40:47 |
| Har Habayis | 500 rods to a side. Wall 6 thick and 6 high | 42:15-20, 40:5 |
| Outer court | Inside 317 by 312: x -211..106, z -106..206. Wall 6 thick | 40:17-27, Tzuras HaBayis 1, 8, 28 |
| Gates | 50 high, opening 10, doorposts 6 that cover the wall, ulam 8 with eilim 2 and 60 high, three cells on each side along the wall. Three outer (east, north, south) and three inner, facing them | 40:6-37, Rashi, Tzuras HaBayis 2-7, 19-24 |
| Levels | Har Habayis 0, outer court 3.5 (7 steps), inner court 7.5 (8 steps), then as in Bayis Sheini | 40:22, 40:31, Rashi |
| Mizbeach | 32 by 32: x -66..-34, z 34..66. Ramp south of it to z 96 | 43:13-17, Malbim 40:47 |
| Building | Front 100 wide and 10 deep, then 70 wide. 100 long: x -200..-100 | 41:12-14 |
| Ulam, Heichal, Kodesh HaKodashim | 11, 40 and 20 long, each 20 wide, behind walls of 5, 6 and 2 | 40:48-41:4 |
| Holy chambers | 100 by 50, north and south of the building, 5 amos from its front corners | 42:1-14 |
| Corner courts | 40 by 30, in the four corners of the outer court | 46:21-24 |

## Settings
| id | Choices (the first is the default) | Why this default |
|---|---|---|
| `s3har` | `3000` Rashi, Malbim and Tzuras HaBayis, `500` Radak | Rashi |
| `s3east` | `rashi` no court gate is shut. `radak` the inner eastern gate is shut on weekdays. `malbim` the outer eastern gate too, always | Rashi, from Middos 4:2 |
| `s3height` | `100` Rashi 41:8. `120` as Bayis Rishon | Rashi names it |

The building also reads four settings of Bayis Sheini: `amah`, `size` (the amos of the Mizbeach), `step` (the rise to the kohanim's part) and `treads` (the steps of the Ulam).

## Where it leaves Rashi and Tzuras HaBayis
- The eastern outer gate has seven steps, as the Malbim (40:22). Rashi and Tzuras HaBayis 2, 9 give it twelve, from Middos 2:3. Twelve would put the ground east of the court 2.5 amos lower than on the north and south, which is not built. Tzuras HaBayis 9 allows that the mountain was steeper on the east.
- The thirty chambers stand on a pavement on the ground, as the Radak and the Malbim (40:17-18) read. Rashi and Tzuras HaBayis 12 read a gallery as high as the gates, with the chambers on it. Tzuras HaBayis says that it juts out from the wall. It is not built, because a ledge fifty amos up with chambers on it would be drawn mostly from guesses. The width of the pavement on the ground (16) is a guess too.
- The heights of the Mizbeach are the Rambam's (Beis HaBechirah 2:3, 2:5-8), as in Bayis Sheini. Rashi on 43:14 and Tzuras HaBayis 38-39 have a yesod of two amos and a sovev four above it.
- The Radak's plan as a whole is not shown: gate buildings 50 long with no height, 100 amos between the gates, the steps between the courts, the 100 by 100 for Yisrael alone, and steps to the Mizbeach that face east. An earlier version mixed his long gate with Rashi's height, which nobody holds, and that was taken out.

## GUESS: no source gives it
- Where the courts stand inside Har Habayis. The order of Middos 2:1 is used: most open space on the south, then east, north, west.
- The wall of Har Habayis has a plain opening opposite each outer gate.
- The height of the outer court's wall: 6 amos above its floor. Only its thickness is learned (Tzuras HaBayis 8).
- Height of the inner court's walls (20), of the cells beside a gate (10), of the corner courts' walls (8) and of each story of the holy chambers (10). Each higher story is 5 amos shorter, on the side toward the building. Each corner court has one doorway, 6 wide.
- The size of each of the thirty chambers: 16 by 12 and 9 high.
- Which way the 40 of a corner court runs (east to west here).
- The pillars of the Ulam are 23 high, the height of Yachin and Boaz with their capitals.
- The windows on the sides of the building are decoration: three rows of eleven, for the 33 side cells of 41:6. The cells themselves, and the open strip around them, are not built.
- With `s3height` 120, the 120 is not a shita for this building.

## BORROWED from Bayis Sheini (Middos)
- Steps half an amah high. Twelve steps to the Ulam (Rashi 40:49 brings them). Doorways 20 high in the gates and the Heichal, and the opening of the Ulam 40 high (Middos 2:3, 3:7, 4:1).
- The rise of 2.5 amos from Yisrael's part of the court to the kohanim's. Because of it, the northern and southern inner gates have five more steps inside their inner threshold, after the eight of the pasuk. With `step: 'chachamim'` there is no rise and no extra steps.
- The kiyor, the rings, the tables and pillars north of the Mizbeach (Middos 3:5-6) and the tables west of the ramp (Shekalim 6:4). The court is 100 wide here and not 135, so the tables and pillars stand close to the northern wall, west of the gate.
- The Heichal 40 high inside, and the shape of the shulchan, menorah and golden Mizbeach. The table of 41:22 is 3 high and 2 long, which the drawn shulchan is not.
- Who may enter each place.

## RAV
- May this building be shown and played in at all, when so much is unexplained?
- The Mizbeach stands in the middle here, which is not where the Rambam places it in Bayis Sheini, and its place never moves (Beis HaBechirah 2:1). Tzuras HaBayis 43 writes that the Mizbeach stays where it is and the building around it changes, and discusses that the Kesef Mishneh takes the Rambam as Rabbi Eliezer ben Yaakov.
- The keruvim and palm trees carved on the walls (41:18-20) are left out. Should they stay out?

## The Kodesh HaKodashim
The room can be walked into: its zone is `kodesh` with `needs: 'kodesh'`, so that going in without leave has its result, as everywhere else in the game. Inside it is bare, with the wood panelling of 41:16-17. Nothing is drawn in it on purpose: the vision names nothing there, and Tzuras HaBayis 60 writes that the Aron will return. Its height inside (40) is a guess. RAV: whether it should be shown at all.

## Not built yet
- At the gates: the palm capitals on the eilim (40:16), the narrowing windows of the cells and the ulam (40:16; small dark openings stand for them on the cells), the "eilamos" all around of 40:30, and the doors at the head of the ulam.
- The chamber where the olah is washed (40:38), the four tables of hewn stone (40:42), the second chamber beside the eastern gate (40:44), and the kitchens of the kohanim west of the holy chambers (46:19-20).
- The side cells in three stories with their winding way up (41:5-11).
- Rashi's reading that only the eastern outer wall is low (40:5). He gives no height for the other three.
- The land around: the river that comes out from under the threshold (47:1), the portions of the kohanim, leviim and the nasi (45, 48).
- Days: on Shabbos and Rosh Chodesh the inner eastern gate is opened (46:1), the nasi stands at its doorpost (46:2), and on a moed the people cross from north to south or south to north (46:9). The plan does not know the day yet.

## For whoever works on this next
- `layout.js` gives the spots and aims of Bayis Sheini wherever the place exists, so the Kohen's korban and the avodos run here unchanged. The places of Bayis Sheini that have no match here (the Chuldah gates, the soreg, the seals, Nikanor) are left out, so the Yisrael's olah of Bayis Sheini does not run here.
- The goral uses `plan.gazis`, which here is the chamber beside the northern gate, inside the inner court (40:44).
- With `s3har: '3000'` the floor that can be walked ends 150 amos from the outer wall, at a low kerb. The rest is drawn but not walked, to keep path-finding and the map small.
- The west edge of the walked floor is kept even. The path-finder's squares are 2 amos, counted from that edge, and with an odd edge a square's middle falls on the side of the ramp and the way up cuts across the corner of the sovev.
