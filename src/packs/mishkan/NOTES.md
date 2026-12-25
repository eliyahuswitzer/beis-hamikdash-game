# The Mishkan pack

A walkable Mishkan as it stood in the midbar. One building, four settings, and one mission (a Yisrael's olah).

## Files
- `layout.js`: every number, in `measures(prefs)`, and the Plan: floors, solids, places, zones, people.
- `decorate.js`: `decorate` draws cloth, pillars, planks, covers, the aron, the kiyor, the fire and the cloud. `tick` draws the screens aside and moves the flames. `land` is the sand, the tents of the Leviim and the far camps.
- `settings.js`: the settings, their defaults, and the pack's materials as plain data.
- `sources.js`: each source with its status (`read`, `recall`, `guess`, `rav`). Zones point here by id.
- `missions.js`: the Yisrael's olah, and the Kohen's olah. The Kohen's is the game's own korban mission with its words changed for the midbar, no talk about towns, no nesachim, and a step to the foot of the ramp.
- `journey.js`: a small game, "The camp travels". Ten parts of the Mishkan come up, and each goes to Kehas, Gershon or Merari (Bamidbar 3, 4 and 7). The cords and the pegs are left out, because both Gershon and Merari have some (Rashi, Bamidbar 4:32), and the kiyor because the pesukim do not name it. While a question is about the planks, their bars or their sockets, the covers are lifted so that they can be seen.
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

## More to do (added 25 Dec 2026)
- Kohen: shelamim, todah, chatas and asham, through `kohenHere(seed, type)` in `missions.js`, which wraps the game's own korban as the olah did. Only a lamb or goat as the game picks; choosing the animal is not offered here yet. Tenufah is east of the Mizbeach (spot `tenufah`, aim `east`). For the chatas the plan has `corners`, spots `corner0` to `corner3` and aims `horn0` to `horn3`: the kohen goes up the ramp and walks between the horns and the fire.
- Kohen: "The limbs of the tamid" and "The lamps of the menorah". Kohen Gadol: the lamps and the ketores, as Aharon (Shemos 30:7-8). These wrap the game's avodos (`fit` in `missions.js`) and take out what belongs only to the Mikdash: the goralos, the stone with three steps, the memuneh, the split into five lamps and two.
- Yisrael: a shelamim (`shelamim` in `missions.js`). No viduy (Rambam, Maaseh HaKorbanos 3:15, "it seems to me"), tenufah with the kohen (Vayikra 7:30, Rambam 9:6-7), eaten in the camp (Zevachim 14:4).
- Small games: `cover.js`, where a Kohen carries each cloth from a pile inside the entrance and spreads it over the aron, shulchan, menorah and golden Mizbeach (Bamidbar 4:5-12). Nothing is asked: a wrong cloth is carried back. The paroches comes down for it (`look.veil`). The covers are drawn as plain blocks. `setup.js` (a Levi says what is set up next) is not in the game, because it asks questions.

## GUESS
- The place of the Mizbeach along the courtyard (25 amos from the entrance), and of the kiyor (10 amos east of the entrance of the Ohel, clear of the line to the Mizbeach on the south).
- The stated height of the Mizbeach counts its horns, as in the Mikdash, and each horn is an amah high. So the top is at 9 (or 2). Rashi's 3 amos (Shemos 27:5) are counted here from the tips of the horns, so the band is at 6 to 7 and the net at 5 to 6. By the Rambam's count for the Mikdash (Beis HaBechirah 2:5, 2:8: 3 amos without the horns) the ledge would be at 6. Either can be defended.
- For a Mizbeach 3 high no source places the band and the net. Half an amah each is drawn. The place of its fire is 6 by 6, by the rule of an amah for the horns and an amah to walk (Zevachim 62a).
- The ramp is 3 amos wide and made of earth. The poles of the Mizbeach rest on its east and west.
- How far into the inner half the shulchan, menorah and golden Mizbeach stand. The 2.5 amos of the menorah are measured to its middle. The paroches hangs on the eastern side of its pillars. Which five pillars of the east count as the screen's four is not decided here, and matters only for bumping into them. The spacing of the five pillars of the entrance and the four of the paroches.
- The pillars of the courtyard are round and of wood, with one silver band near the top. Cords and pegs: one outside each pillar.
- The goat-hair fold hangs just east of the screen, 0.9 amah past the planks. With planks that narrow, cloth wraps the ends of the western wall.
- Which half of the single cover is tachash (the western). The color of the tachash. The shape of the kiyor, and its two spouts (said of the Mikdash before Ben Katin, Yoma 37a).
- The poles of the aron reach the paroches (said of the Mikdash, Menachos 98b). The keruvim are shown only as two small forms with wings. That the aron lies north to south with its poles east and west is not a guess: Menachos 98a-b, Rambam, Beis HaBechirah 3:12.
- The lamps of the menorah stand from north to south and the shulchan lies along the Ohel, as the Rambam writes (3:12). It is a machlokes in Menachos 98b.
- Only about eighteen of the fifty clasps are drawn, those over the inside. The spacing, 28 amos divided by fifty, is an inference.
- The cloud is a soft column of light, kept faint on purpose. Tents of the Leviim begin about 100 amos out. The camps of Yisrael are drawn 2000 amos away.
- Only two kohanim stand in the courtyard, because in the midbar there were Aharon and his sons.

- A plain table stands north of the Mizbeach for the vessels and the pieces, so that nothing appears from nowhere. No source says where they waited.
- The kohen washes at the southern spout of the kiyor.
- Only an olah is offered to the Kohen so far. A chatas needs the walk between the horns, and shelamim need the rules of eating in the camp.

- Behind the paroches: the aron has a rim (Rashi, Shemos 25:11) and two keruvim drawn as forms with wings and no faces, on purpose. Their height of ten tefachim is from memory of Sukkah 5a-b. A jar of mahn stands north of the poles and the staff of Aharon lies south of them (Shemos 16:33-34, Bamidbar 17:25). Their places and looks are guesses, and the staff was there only after Korach. The sefer Torah of Moshe is left out, because it was put there at the end of the forty years (Devarim 31:26, from memory).
- A person can push past the paroches between its two middle pillars, which leads between the poles of the aron. No source says where it was passed. The cloth moves aside only while someone is in that gap. The poles and the aron are barriers, so he stays between the poles. Spots `mishkan-veil` and `mishkan-aron`, aim `aron`.

## RAV
- The tenufah, the bow on leaving the Ohel Moed, the washing before every avodah as the Rambam words it, and the limbs waiting on the ramp are taken from the Rambam's halachos of the Mikdash.
- In the pasuk Aharon offers the ketores. Here only the Kohen Gadol is offered it. The lamps are offered to a Kohen too, since the pasuk says Aharon and his sons (Shemos 27:21).
- "Set up the Mishkan" asks the order of Shemos 40, in which Moshe set it up. That the Leviim kept that order on each journey is not stated, and the game says so.
- The kohen's hand under the owner's at tenufah is said in the text of the Yisrael's shelamim, but the picture may show only the owner.
- The covers of skin: Rashi on Shemos 26:14 names Rabbi Nechemya for two covers and Rabbi Yehuda for one. Our text of Shabbos 28a has the names the other way, and its one cover is of many colors, not half and half. The setting follows Rashi and says so.
- The shechitah: the owner may do it (Rambam, Maaseh HaKorbanos 5:1). Here a kohen does it, and the text says both.
- Nesachim are left out of the Kohen's olah, because it is a machlokes whether they were brought in the midbar (Kiddushin 37b, from memory).
- May a Yisrael walk everywhere in the courtyard of the Mishkan, apart from between the Ohel Moed and the Mizbeach? Here he may, because no Ezras Yisrael is recorded for the Mishkan.
- Is a Yisrael kept from between the Ohel Moed and the Mizbeach as from between the Ulam and the Mizbeach? Here he is.
- The owner's semichah, viduy and standing by are taken from the Rambam's halachos, which are written about the Mikdash.

## Not built yet
A Kohen's chatas, shelamim and daily avodos in the Mishkan, the covering of the vessels by their colors (Bamidbar 4:5-14), setting the Mishkan up in the order of Shemos 40, and night with the fire over it.
