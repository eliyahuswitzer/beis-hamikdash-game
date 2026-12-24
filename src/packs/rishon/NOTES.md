# Bayis Rishon: what is sourced, what is guessed

The pack adds one building, `rishon`. `layout.js` is the plan in amos, `decorate.js` draws the copper vessels, and `index.js` holds the settings and the sources shown in the game. Defaults follow the Rambam where he rules. For the points below that are particular to Bayis Rishon no ruling of his was found, so each default says why it was chosen.

## From the sources (all opened and read)
| Part | What is built | Source |
|---|---|---|
| Bayis, inside | 60 long, 20 wide, 30 high. Heichal 40, Dvir 20 | Melachim I 6:2, 6:16-20 |
| Wall before the Dvir | 1 amah thick, one paroches, doors of olive wood | Rambam, Beis HaBechirah 4:2; Melachim I 6:31; Divrei Hayamim II 3:14 |
| Ulam | 20 across, 10 deep, gold inside | Melachim I 6:3; Divrei Hayamim II 3:4 |
| Yatzia | three floors on the north, west and south, 5, 6 and 7 wide, each 5 high, door on the south | Melachim I 6:5-10, Rashi |
| Inside of the Heichal | gold over cedar on the walls, gold over cypress on the floor | Melachim I 6:15-22, 6:30 |
| Tables and menoros | ten of each beside those of Moshe, tables in the north in two rows with Moshe's to their west, menoros in the south, all in the inner half | Menachos 98b-99a |
| Yachin and Boaz | 18 high, 12 around, capital of 5, nets, two rows of pomegranates, lily work. Yachin on the south | Melachim I 7:15-22; Yirmiyahu 52:21-23 |
| Yam | 10 across, 5 high, lower 3 amos square and upper 2 round, on twelve oxen facing outward | Melachim I 7:23-26; Eruvin 14b |
| Stands | ten, 4 by 4 by 3, on wheels of 1.5, basin of 4 amos, five on each side of the Bayis | Melachim I 7:27-39 |
| Kiyor of Moshe | still in use, between the Ulam and the Mizbeach | commentary printed as Rashi, Divrei Hayamim II 4:6. Two spouts, as before Ben Katin (Yoma 37a) |
| Mizbeach | 28 by 28 at the base, 20 by 20 at the fire, 10 high, of stone | Middos 3:1 (Rabbi Yosei); Zevachim 61b; Rashi, Melachim I 8:64; Rambam, Beis HaBechirah 2:5 |
| Wine of the nesachim | runs down beside the Mizbeach into the pit at its south-west corner. The holes through the Mizbeach came with Bayis Sheini | Zevachim 61b |
| Wall of the inner court | three rows of hewn stone and a row of cedar beams | Melachim I 6:36, Radak |
| Doors of the court | overlaid with copper | Divrei Hayamim II 4:9 |
| Upper gate, on the north | built by Yosam | Melachim II 15:35; Yechezkel 9:2 |
| Chamber of Gemaryahu | in the upper court by the new gate | Yirmiyahu 36:10 |
| Guards of the gates | east 6, north 4, south 4, west at Shaar Shalleches | Divrei Hayamim I 26:13-18 |

## Settings (machlokes)
| id | Default | Other | Why this default |
|---|---|---|---|
| `rishonHeight` | `all`: the whole Bayis 120 (commentary printed as Rashi, and Malbim, on Divrei Hayamim II 3:4) | `ulam`: only the Ulam 120 (Radak) | more of the meforshim that were read explain it this way |
| `rishonPillars` | `inside` the Ulam (Rashi, Radak) | `front` (Malbim) | the earlier meforshim |
| `rishonYam` | `south`, toward the east (Radak, Melachim I 7:39) | `north`, by the north-east corner (Rashi there) | the plain words of Divrei Hayamim II 4:10 |
| `rishonLit` | `moshe`: only Moshe's menorah and table were used | `all` eleven (Rabbi Elazar ben Shamua) | the first opinion in the baraisa, Menachos 99a |
| `rishonWindows` | `chazal`: narrow inside, wide outside | `targum`: open inside, closed outside | Chazal, as Rashi brings |

Shared settings that this building reads: `altar`, `size`, `step`, `cheil`, `roof`, `treads`, `amah`.
Not made into settings, because the Dvir is never shown: the height of its ceiling (20 or 30) and the way the keruvim face.

## GUESS: nothing was found, so it was chosen
- **All the courtyards.** The pesukim name an inner court, a court of the kohanim and a great court (Melachim I 6:36, 7:12; Divrei Hayamim II 4:9) and give no sizes. The Azarah of 187 by 135, the outer court of 135 by 135, the steps of 12 and 15, the levels, the soreg, the Cheil and Har Habayis of 500 by 500 with its roof on columns are those of Bayis Sheini. The reason: Rambam, Beis HaBechirah 1:4, says Bayis Sheini was built like the building of Shlomo. Rashi on Melachim I 6:36 speaks of an Ezras Nashim in Bayis Rishon.
- Where the Azarah stands on Har Habayis (as in Bayis Sheini, itself an example of the Tosafos Yom Tov).
- The court walls are 27 amos high: three sets of three rows of stone and one of cedar.
- One gate on the north and one on the south of the inner court. The number and places of the gates are not written.
- Walls of the Bayis 6 amos, of the Ulam 5, outer wall of the yatzia 5 (from Middos 4:7). That the amah of the dividing wall is counted beside the 40 and the 20, as Bayis Sheini did out of doubt.
- The entrance of the Ulam, 14 wide and 30 high. The entrance of the Heichal, 10 by 20.
- From the Ulam to the Mizbeach 22 amos, and twelve steps up to the Ulam (Middos 3:6).
- The Mizbeach stands in the north-east part of the place of Bayis Sheini's Mizbeach, because the 4 amos were added on the south and west. With the other choices of the `altar` setting its north edge is kept as in Bayis Sheini. The ramp is that of Middos 3:3.
- The menoros in two rows like the tables. The Gemara describes rows only for the tables.
- The stands in a row along each side of the Bayis, 8 amos apart. The other reading, right and left of Moshe's kiyor, is not offered.
- The exact places of the Yam and of Moshe's kiyor, and the shape of the kiyor.
- Eight tables north of the Mizbeach (from Yechezkel 40:41).
- The look of the oxen, the wheels, the capitals and the nets. Fewer knobs and pomegranates are drawn than the pesukim count. The lions, oxen and keruvim on the panels of the stands are not drawn.
- Windows of the upper floors when the whole Bayis is 120 high.
- A chamber for the goral, as Lishkas HaGazis in Bayis Sheini, so that the goral can be played here.
- The place and size of the chamber of Gemaryahu.

## Left out on purpose, because they belong to Bayis Sheini
The seals and their officers (Shekalim 5), the breaches of the soreg and the bowing at them (Middos 2:3), the rings north of the Mizbeach (Sotah 48a), the balcony and the four chambers of the Ezras Nashim (Middos 2:5), the twelve spouts of the kiyor (Yoma 37a), the golden vine, the names Nikanor, Kiponus, Tadi and Chuldah, and the spikes on the roof. So the spots `seals`, `achiyah` and `breach` do not exist here, and a mission that needs them is not offered.

## RAV: for a rav to decide
- May the game show the Dvir, the Aron and the keruvim? For now the Dvir is closed, and nothing in it is drawn.
- Carved keruvim on the walls and doors of the Heichal (Melachim I 6:29) are not drawn. Flowers and palms stand in for them.
- The Yam was for the kohanim to wash in (Divrei Hayamim II 4:6). Whether that means immersing, and how they went in, was not looked up. No mission uses it yet.
- May a mission of Bayis Sheini, such as the goral, be played in Bayis Rishon as it is?

## Missions
The Kohen's korban of Bayis Sheini runs here as it is: every spot and aim it names exists with the same name. Wine of the nesachim is aimed at the pit beside the Mizbeach. The Yisrael's olah needs the seals, so it needs its own first steps for Bayis Rishon.

## Testing
A walk through every part with each setting both ways, at computer and phone size, and the Kohen's olah from beginning to end (170 of 170 points).
