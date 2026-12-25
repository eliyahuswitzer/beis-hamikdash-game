# The player's own figure

The button "Your character" on the first screen: age, voice, skin, face, hair, beard and his own clothes. `look.js` holds the choices and what follows from them, `index.js` the panel.

- Read in the source: Rambam, Klei Hamikdash 5:15 (a kohen from twenty), 3:7 (a Levi learns for five years, 25 and 30), 3:8 (fifty only while the Mishkan was carried; otherwise only a voice that old age has spoiled stops him, and only from the song), Bias Hamikdash 7:12 (an old man who trembles), Maaseh Hakorbanos 3:8 (a child does not do semichah).
- CHOICE: a Levi is at least thirty. Others read the Rambam so that thirty was needed only while the Mishkan was carried, so a younger Levi may be right too.
- CHOICE: in the Mishkan a Levi is not over fifty, although Rashi (Bamidbar 8:25) says that he still sang and closed the gates.
- CHOICE: thirteen stands for being grown, without the signs that the halacha asks for as well.
- CHOICE: a Kohen Gadol has the ages of a kohen. No source of his own was looked up.
- An age that doesn't fit the role is greyed out. What was picked before stays, and in that role he has the closest age that fits.
- There is no child, no woman, and no choice of a different body: in the clothes of a kohen a rounder one looked wrong.
- The voice has no recordings of its own. The player's lines play a little faster or slower (`sound.mine`, .93 to 1.07).
- Somebody whom the player acts in a story keeps the look of the story (`asPerson` in the stories pack).
- Only the choices are saved, with the player's preferences. The panel says that the age is the figure's, so nobody is asked for his own.
- `w.look(kind)` gives the look, `body.userData.relook(look)` puts it on the figure that is there, so clothes and what he holds stay. `w.show(true | 'face' | false)` is the close view.
- Test: `node tools/tests/character.mjs [phone] [role] [building]`. Any other test runs with a look of its own with `CHARACTER='{"age":"old","beard":2}'`.
- The skin colors are the same for every role.
