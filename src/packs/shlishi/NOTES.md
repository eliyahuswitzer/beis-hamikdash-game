# Bayis Shlishi: what it rests on

The building follows Yechezkel 40-46. Where the pasuk leaves a choice, it follows Tzuras HaBayis, by the author of Tosafos Yom Tov, unless a line below says otherwise. The Rambam writes that this building "is not explicit or explained" (Beis HaBechirah 1:4), so there is no ruling of his to make the default.

Each part's source is in `sources` in `index.js`, and is shown in the game's source panel. This page lists what is a GUESS, what is BORROWED from Bayis Sheini, and what needs a RAV.

## Plan, in amos
`x = 0` is the inside of the eastern wall of the inner court, `z = 0` the inside of its northern wall. East is +x and south is +z.

| Part | Size and place | From |
|---|---|---|
| Inner court | 100 by 100: x -100..0, z 0..100. Walls 6 thick | 40:47 |
| Outer court | Inside 317 by 312: x -211..106, z -106..206. Wall 6 thick, 6 high | 40:5, 40:17-27, Tzuras HaBayis 1, 28 |
| Gate buildings | 50 long, opening 10. Three outer (east, north, south) and three inner, facing them | 40:6-37 |
| Levels | Har Habayis 0, outer court 3.5 (7 steps), inner court 7.5 (8 steps), then as in Bayis Sheini | 40:22, 40:31 |
| Mizbeach | 32 by 32: x -66..-34, z 34..66. Ramp south of it to z 96 | 43:13-17, Malbim 40:47 |
| Building | Front 100 wide and 10 deep, then 70 wide. 100 long: x -200..-100 | 41:12-14 |
| Ulam, Heichal, Kodesh HaKodashim | 11, 40 and 20 long, each 20 wide, behind walls of 5, 6 and 2 | 40:48-41:4 |
| Holy chambers | 100 by 50, north and south of the building, 5 amos from its front corners | 42:1-14 |
| Corner courts | 40 by 30, in the four corners of the outer court | 46:21-24 |

## Settings
| id | Choices (the first is the default) | Why this default |
|---|---|---|
| `s3har` | `3000` Rashi and Malbim, `500` Radak | Two of the three meforshim that were read |
| `s3gates` | `tall` Rashi: 50 high, pillars 60. `low` Radak: no height, shown as 20 | The only reading that gives a height |
| `s3east` | `rashi` no court gate is shut. `radak` the inner eastern gate is shut on weekdays. `malbim` the outer eastern gate too, always | Rashi follows Middos 4:2, and Tzuras HaBayis goes with him |
| `s3height` | `100` Rashi 41:8. `120` as Bayis Rishon | Rashi names it |

The building also reads four settings of Bayis Sheini: `amah`, `size` (the amos of the Mizbeach), `step` (the rise to the kohanim's part) and `treads` (the steps of the Ulam).

## GUESS: no source gives it
- Where the courts stand inside Har Habayis. The order of Middos 2:1 is used: most open space on the south, then east, north, west.
- The wall of Har Habayis: 6 thick and 6 high, like the wall of 40:5, with a plain opening opposite each outer gate.
- The outer wall is shown 6 amos above the floor of the court. The pasuk does not say from where the 6 is measured.
- Height of the inner court's walls (20), of the cells in a gate (8), of the gate's doorway (20), of the corner courts' walls (8), of each story of the holy chambers (10), and of the doorway to the Kodesh HaKodashim (20).
- The thirty chambers: five on each side of each outer gate, each 16 by 12 and 9 high.
- Which way the 40 of a corner court runs (east to west here).
- The pillars of the Ulam are 23 high, the height of Yachin and Boaz with their capitals.
- The windows on the sides of the building are decoration: three rows of eleven, for the 33 side cells of 41:6. The cells themselves, and the open strip around them, are not built.
- With `s3height` 120, the 120 is not a shita for this building.

## BORROWED from Bayis Sheini (Middos)
- Steps half an amah high. Twelve steps to the Ulam (Rashi 40:49 brings them).
- The rise of 2.5 amos from Yisrael's part of the court to the kohanim's. Because of it, the northern and southern inner gates have five more steps inside their inner threshold, after the eight of the pasuk. With `step: 'chachamim'` there is no rise and no extra steps.
- The kiyor, the rings, the tables and pillars north of the Mizbeach and the tables by the ramp. The court is 100 wide here and not 135, so the tables and pillars stand close to the northern wall.
- The Heichal 40 high inside, and the shape of the shulchan, menorah and golden Mizbeach. The table of 41:22 is 3 high and 2 long, which the drawn shulchan is not.
- Who may enter each place.

## RAV
- May this building be shown and played in at all, when so much is unexplained?
- The Mizbeach stands in the middle here, which is not where the Rambam places it in Bayis Sheini, and its place never moves (Beis HaBechirah 2:1). Tzuras HaBayis 43 discusses this at length.
- The keruvim and palm trees carved on the walls (41:18-20) are left out. Should they stay out?

## Not built yet
- The chamber where the olah is washed (40:38), the second chamber of the kohanim beside the eastern gate (40:44), and the kitchens of the kohanim west of the holy chambers (46:19-20).
- The side cells in three stories with their winding way up (41:5-11).
- A second reading of the inner court, in which the 100 by 100 is for Yisrael alone and the Mizbeach stands further in (the Abarbanel, as Tzuras HaBayis 26 understands him). No source that was read says where everything then stands.
- Rashi's reading that only the eastern outer wall is low (40:5). He gives no height for the other three.
- Twelve steps at the eastern outer gate (Tzuras HaBayis 2, from Middos) in place of seven.
- The land around: the river that comes out from under the threshold (47:1), the portions of the kohanim, leviim and the nasi (45, 48).
- Days: on Shabbos and Rosh Chodesh the inner eastern gate is opened (46:1), the nasi stands at its doorpost (46:2), and on a moed the people cross from north to south or south to north (46:9). The plan does not know the day yet.

## For whoever works on this next
- `layout.js` gives the spots and aims of Bayis Sheini wherever the place exists, so the Kohen's korban and the avodos run here unchanged. The places of Bayis Sheini that have no match here (the Chuldah gates, the soreg, the seals, Nikanor) are left out, so the Yisrael's olah of Bayis Sheini does not run here.
- The goral uses `plan.gazis`, which here is the kohanim's chamber by the northern gate.
- With `s3har: '3000'` the floor that can be walked ends 150 amos from the outer wall, at a low kerb. The rest is drawn but not walked, to keep path-finding and the map small.
- The west edge of the walked floor is kept even. The path-finder's squares are 2 amos, counted from that edge, and with an odd edge a square's middle falls on the side of the ramp and the way up cuts across the corner of the sovev.
