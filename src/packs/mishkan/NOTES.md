# The Mishkan pack

A walkable Mishkan as it stood in the midbar. One building, four settings, and one mission (a Yisrael's olah).

## Files
- `layout.js`: every number, in `measures(prefs)`, and the Plan: floors, solids, places, zones, people.
- `decorate.js`: `decorate` draws cloth, pillars, planks, covers, the aron, the kiyor, the fire and the cloud. `tick` draws the screens aside and moves the flames. `land` is the sand, the tents of the Leviim and the far camps.
- `settings.js`: the settings, their defaults, and the pack's materials as plain data.
- `sources.js`: each source with its status (`read`, `recall`, `guess`, `rav`). Zones point here by id.
- `missions.js`: the Yisrael's olah, and the Kohen's olah. The Kohen's is the game's own korban mission with its words changed for the midbar, no talk about towns, no nesachim, and a step to the foot of the ramp.
- `journey.js`: a small game, "The camp travels". Ten parts of the Mishkan come up, and each goes to Kehas, Gershon or Merari (Bamidbar 3, 4 and 7). The cords and the kiyor are left out, because the pesukim give cords to two families and do not name the kiyor.
- `check.mjs`: `node src/packs/mishkan/check.mjs` walks the needed ways in every setting, and checks that barriers hold and that every zone and step has a source.

## Plan
+x is east, +z is south. The courtyard is x -100..0, z 0..50. The Ohel Moed is x -80..-50, z 20..30 inside. The paroches is at x -70. The Mizbeach is centered on x -25, z 25.
Zone ids are those of Bayis Sheini where the rule is the same (`heichal`, `between`, `yisrael`, `har`), so that the roles' lists work. `mishkan-kodesh` is the Kodesh HaKodashim.
Spots with Bayis Sheini's names: `start`, `kohenStart`, `lamb`, `lambSide`, `kiyor`, `rampFoot`, `heichalOut`, `innerAltar`, `menorah`, `bowing`. No mission of Bayis Sheini has been tried here yet.

## Settings
| id | default | other |
|---|---|---|
| `mishkan-court` | `yosei`: hangings 15, Mizbeach 5 by 5 by 10 (Rambam, Beis HaBechirah 2:5, rules 10 high) | `yehuda`: hangings 5, Mizbeach 10 by 10 by 3 |
| `mishkan-planks` | `nechemya`: an amah thick throughout (no ruling found) | `yehuda`: narrowing to a fingerbreadth |
| `mishkan-covers` | `two`: rams' skins, tachash above | `half`: one cover, half of each |
| `mishkan-view` | `covered` | `frame`: covers off. Not a shita, only a way to look |

## Read on Sefaria while building
Rashi on Shemos 26:5, 26:9, 26:12-14, 26:17, 26:26, 26:35, 27:5, 27:10, 27:13-14, 27:18, 30:18; Shemos 38:18; Zevachim 59b-60a; Shabbos 98b; Rambam, Beis HaBechirah 2:5 and 7:11; Rambam, Maaseh HaKorbanos 3:6, 3:11-15; Keilim 1:9; Taanis 4:2.

## GUESS
- The place of the Mizbeach along the courtyard (25 amos from the entrance), and of the kiyor (15 amos east of the Ohel, 2 amos south of its line).
- The stated height of the Mizbeach counts its horns, as in the Mikdash. So the top is at 9 (or 2), the band at 6 to 7 and the net at 5 to 6.
- The ramp is 3 amos wide and made of earth. The poles of the Mizbeach rest on its east and west.
- How far into the inner half the shulchan, menorah and golden Mizbeach stand. The spacing of the five pillars of the entrance and the four of the paroches.
- The pillars of the courtyard are round and of wood, with one silver band near the top. Cords and pegs: one outside each pillar.
- The goat-hair fold hangs just east of the screen, 0.9 amah past the planks. With planks that narrow, cloth wraps the ends of the western wall.
- Which half of the single cover is tachash (the western). The color of the tachash. The shape of the kiyor, and its two spouts (said of the Mikdash before Ben Katin, Yoma 37a).
- The aron lies north to south, with its poles reaching the paroches. The keruvim are shown only as two small forms with wings.
- The cloud is a soft column of light. Tents of the Leviim begin about 100 amos out. The camps of Yisrael are drawn 2000 amos away.
- Only two kohanim stand in the courtyard, because in the midbar there were Aharon and his sons.

- A plain table stands north of the Mizbeach for the vessels and the pieces, so that nothing appears from nowhere. No source says where they waited.
- The kohen washes at the southern spout of the kiyor.
- Only an olah is offered to the Kohen so far. A chatas needs the walk between the horns, and shelamim need the rules of eating in the camp.

## RAV
- Nesachim are left out of the Kohen's olah, because it is a machlokes whether they were brought in the midbar (Kiddushin 37b, from memory).
- May a Yisrael walk everywhere in the courtyard of the Mishkan, apart from between the Ohel Moed and the Mizbeach? Here he may, because no Ezras Yisrael is recorded for the Mishkan.
- Is a Yisrael kept from between the Ohel Moed and the Mizbeach as from between the Ulam and the Mizbeach? Here he is.
- The owner's semichah, viduy and standing by are taken from the Rambam's halachos, which are written about the Mikdash.

## Not built yet
A Kohen's chatas, shelamim and daily avodos in the Mishkan, the covering of the vessels by their colors (Bamidbar 4:5-14), setting the Mishkan up in the order of Shemos 40, and night with the fire over it.
