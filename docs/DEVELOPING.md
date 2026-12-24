# Beis Hamikdash game
Plain HTML, CSS and JavaScript modules, with three.js 0.170 in `vendor/`. No build step. Serve this folder with any static server and open `index.html`.
- `src/data/buildings/*.js`: a building as data, in amos. `layout(prefs)` returns pieces, floors, places and entry rules.
- `layout(prefs).routes`: the turning points that the guide arrows and the map follow for each step.
- `src/data/shitos.js`: the preferences. Defaults follow the Rambam. `layout(prefs)` reads the chosen ids.
- `src/data/missions/*.js`: an ordered list of instructions, each with a place, an action, points and sources.
- `src/data/catalog.js`: the buildings, roles, days and missions offered on the start screen.
- `src/data/sources.js`: every citation with its status (`read`, `recall`, `guess`, `rav`), and the open questions.
- `src/engine/`: drawing, walking, the camera behind the player, guide arrows and map (`guide.js`), scoring and panels. Nothing here is specific to one building.

To add a day or role, add a mission file, list it in `MISSIONS`, and set `ready` in the catalog.

## Pictures and figures
- `tools/sculpt/` makes the people, the animals and the column tops: `cd tools/sculpt && node make.mjs man` (or heads, plain, kohen, woman, gadol, lamb, goat, bull, dove, throng, capital) writes `src/figures/<name>.js`. The shapes are in `people.mjs`, `animals.mjs` and `stone.mjs`, and the mesher is in `sdf.mjs`. It needs meshoptimizer: `npm i meshoptimizer` anywhere, and `MESHOPT=<its index.js>`.
- `tools/textures.py` paints the stone, marble, wood and plaster in `textures/` (needs numpy and Pillow).
- `src/engine/actors.js` is the door to the people and animals: `person(kind, number, scale)`, `move(person, stride, time, pose, amount)`, `gesture`, `face`, `talk`, `watch`, and `animal(kind, scale, number)` (lamb, ewe, ram, goat, nanny, kid, bull, cow, calf, dove). Looks and clothes are in `src/people/figure.js`, movement, gestures and expressions in `motion.js`, animals in `animals.js`, and everybody who walks around in `crowd.js`, with their lines in `words.js`.
- `src/packs/korban/` with `src/people/korban.js`: from the hooks to the salt. The animal hangs from the iron hooks, a line in the shader folds the hide down and inside out, and the parts are taken out one by one. What has been done follows from the mission's step, so skipping and going back work. The pieces are sculpted by `tools/sculpt/korban.mjs`.
- `src/people/hold.js` says where each thing is held and how it is carried (`GRIPS`, `CARRY`). Everything an act holds goes through `hold`, `pick` and `put` in `src/engine/acts.js`, so the hands are always on it. A mission names its animal with `beast`.
- `tools/tests/hold.mjs` takes everything that can be carried, and `people.mjs` takes pictures of the crowd and bumps into two people.
- `src/engine/post.js` adds contact shadows, glow and color. Quality goes 2, 1, 0 by itself when a device is slow (see `frame` in `src/main.js`).
- The simple far version of the column top is plain on purpose: a coarse version of the leaves looked like a face.

## Open world and the Kohen's mission
- `src/data/rules.js` is made from `role-day-map/issurim.json` and `kohen-korban.json`: `python3 tools/import_rules.py <that folder>`. Do not edit it by hand.
- `src/data/deeds.js`: what the player may choose to do beyond the mission, where, and which rule it breaks. `CROSSINGS` are the places closed to each role.
- `src/engine/deeds.js`: the menu (F), the two witnesses, and what follows. Punishments are told, never shown. The setting "Things that are assur" is kept as `assur` in the saved preferences.
- `src/data/missions/kohen-korban.js`: `kohenKorban(seed)` draws an owner, a korban and the thoughts offered. `settle(picks)` decides valid, shelo lishmah, pasul or pigul.
- `src/engine/nav.js` finds the way on foot from anywhere, so the arrows still work after wandering off.
- Every mission in the catalog is a function of a seed, so a new game can draw a new korban.
- `tools/tests/`: scripts that play the game in a browser (Playwright). `g.mjs` plays the Yisrael, `k.mjs` the Kohen, `d.mjs` tries every assur choice.

## Actions, saving and controls
- `src/engine/acts.js`: what is seen during an action. A step names a `show` (kiyor, feet, pay, fill, throwBlood, dab, yesod, tenufah, toFire, wine and more), and `aim`, a name in the building's `aims`. One press plays it, and another press makes it faster. A step with `perform` plays after the player has chosen what to have in mind. Props, drops, streams, smoke and marks are all made in code.
- `src/engine/save.js`: the only file that stores anything. It keeps preferences and adventure progress apart, has a version number, and can turn a save into text and back.
- `src/engine/help.js`: the list of controls behind "?". Add new keys there.
- `src/engine/controls.js`: a click takes the mouse and a second click frees it. The wheel, + and -, or a pinch zoom. All the way in is the view through the player's own eyes.
- `src/data/feedback.js`: the address of the feedback form. The button is hidden while it is empty.
- `fonts/`: the two typefaces with their licenses (SIL OFL). Nothing is loaded from another site.
- `tools/tests/act.mjs` stops in the middle of an action and takes a picture.

## Goralos, daily avodos and adventure mode
- `src/data/missions/avodos.js`: `JOBS` holds the avodos of the day, `LOTS` the four goralos and which jobs each gives. `avodah(id, seed)` returns a mission.
- `src/data/goral.js` and `src/engine/goral.js`: the circle in Lishkas HaGazis, the fingers and the count, either joining or running it as the memuneh.
- `src/data/adventure.js`: ranks, experience and the choices of the day. `src/engine/day.js` runs them and saves through `save.js`.
- Inside of the Heichal: `src/data/buildings/bayis-sheini.js`. Zones with `needs: 'heichal'` open only for an avodah that is done there. `indoors` in `src/main.js` changes the light.
- `mind: true` on a step means the choice is settled later, in the result.
- Tests: `j.mjs` plays avodos, `gor.mjs` a goral, `adv.mjs` adventure mode, `l2.mjs` draws the largest circle, `v.mjs` stands in one place.

## Scenes, doors, people and movement
- `src/engine/scenes.js`: each action as a short scene: camera shots, hands, the other person or animal, and captions. `src/data/cues.js` gives the sound of each scene, and of each place.
- A step with `rush` can't wait: the blood runs onto the floor until the player presses the key. `spill` and `tooLate` in `src/engine/mission.js` give the result.
- A step with `auto` begins by itself that many seconds after the player is in place.
- Doors are pieces with a `door` in the building's plan. A door with `shut` stays closed and says why.
- `src/data/people.js`: everything that people say, and the Jewish geography talks (`GEO`), each a small tree of lines. `src/engine/people.js` is the menu for one person. The jokes are about people and travel, never about anything holy.
- `note` on a mission is what the player was told. It stays on the screen, unless the harder mode in the preferences is on.
- Walking speed, jumping and crouching are in `step` in `src/main.js`.
- `src/audio/`: voices, effects and music. `src/audio/SOUNDS.md` has the credits and licenses.
- Tests: `pp.mjs` people, `mv.mjs` movement, `bl.mjs` the blood, `sc.mjs` one scene, `dr.mjs` doors.
- `src/engine/fire.js`: the flames, coals, sparks and smoke. `burn(kind)` lays something on the pile, and it shrinks as it burns.
- `src/engine/drain.js`: the two holes at the corner of the yesod, and the see-through view of the shitin. A scene opens it with `drain(k)`.
- Things the player uses are taken from a table first, with `show: 'take'` and `effect: 'carry:…'`.
- `landed` in `src/main.js` decides what a jump from a height does.
- `SOON` in `src/data/catalog.js` is the "Coming soon" list on the first screen.
- Tests: `fi.mjs` the fire, `jump.mjs` jumping off the Mizbeach, `home.mjs` the first screen.

## Small games (races, puzzles, skill, troublemakers)
One file each in `src/games/`, and one line in `src/games/index.js`. Copy `src/games/example.js` to begin. A file exports `{id, name, what, goal, kind, role, start(api)}`, and `start` returns `{tick(dt), end()}`, both optional. `tick` stops while a panel, "?" or the preferences are open. Everything that is added through the api is taken away at the end, also when the player quits.
- Place and people: `api.plan`, `api.plan.spots`, `api.me` (read it), `put(x, z, face)`, `floor(x, z)`, `blocked(x, z)`, `there(spot)`, `person(kind, i, {x, z, face})` with `.go(path, speed)` (a promise), `.put`, `.face`, `.act(pose)`, `.say(text)`, `.remove()`, and `crowd(false)` to hide the usual people. `group` holds your own three.js objects, and `tag(text)` makes a floating label.
- The player: he walks as usual, with `arrow(spot)` for the way and `button(verb, fn)` for the blue button. After `walk(false)` the game moves him itself with `put`, `stride(0 to 1)`, `pose(name, amount)` and `camera({pos, look})`.
- Keys and touch: `buttons([{id, text, key: 'KeyA', side: 'left', press(), release()}])` returns `{id: {held}}`. Each works with a key and with a finger, several at once.
- `layer` is an empty element over the view. `banner`, `say`, `ask`, `fx`, `speak`, `score`, `wait(seconds, fn)`, `rand()` and `pick(list)` do what their names say. Use `rand`, so that the same seed gives the same game. `light(hour)` sets the time of day.
- The end: `finish({medal, title, lines, src, score, lower, show, next: {text, go}})`. The best result and the experience are kept for you.
- `tools/tests/games.mjs` tries all of this. `node tools/lines.mjs . lines.json` prints every line of text in the game, for translating.

## Language, going back in time, solid things
- The game is written in English. `src/engine/lang.js` turns each finished line into the player's language with `src/data/he.js`, just before it is shown. Text that a game draws by itself goes through `T()`.
- A mistake can be undone with "Go back in time" or R. `Mission.mistake()` finds the step, and `rewind()` in `src/main.js` handles things done in the open world. Points that were taken off stay off.
- `Physics.push` keeps the lamb and the other people out of solid things, and `Physics.stand` lets the player stand on something low.
- In the choices, `mark` holds the words that are wrong. They are shown in red, unless the player picked the harder mode.
- What the player says himself goes through `answer()`, and what he thinks through `sound.think`. The next speaker waits until he is done.
- Tests: `voice.mjs`, `lang.mjs`, `redo.mjs`, `rew.mjs`, `bench.mjs`, `solid.mjs`, `glist.mjs`.
