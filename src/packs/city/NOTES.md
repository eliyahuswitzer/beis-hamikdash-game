# The city

The part of Yerushalayim below Har Habayis, in the time of Bayis Sheini. The player walks out through the Chuldah gates in the south or the Kiponus gate in the west.

## Files

- `index.js`: the small part that is always loaded. It loads the rest when the player comes near a gate, or when an activity starts in the city.
- `layout.js`: the streets, the heights, the houses, the floors to walk on. No three.js in it.
- `streets.js`: draws all of it. `life.js`: the people, the nine places, going in and out of Har Habayis, saving.
- `places.js`: the talks. `sources.js` and `refs.js`: the sources. `stone.js`: the activity "Give back what you found".

The houses of this quarter in `../scenery/yerushalayim.js` are hidden while the city is shown, so nothing is drawn twice.

## What has a source

- The gates: Middos 1:3. Staff, shoes, money and dust left outside, and no shortcut: Berachos 9:5, Rambam, Beis Habechirah 7:2. The shortcut costs 5 points.
- A kohen wears his own clothes outside: Yoma 69a.
- No trees apart from the rose garden, no garbage heaps, no furnaces, nothing sticking out over the street: Bava Kamma 82b, Rambam 7:14, Avos deRabbi Nosson 35.
- The cloth over the doorway of a house that takes guests: Bava Basra 93b. No rent from those who come up: Yoma 12a.
- The cheder: Bava Basra 21a, Rambam, Talmud Torah 2:2.
- The high stone for lost things: Bava Metzia 28b. The Rambam (Gezelah vaAveidah 13:1) has it outside the city, so it stands outside the gate. The finder calls out the kind, and the owner gives the signs.
- The water for nisuch hamayim comes from the Shiloach: Sukkah 4:9.
- The street of those who go down to immerse and of those who come up: Shekalim 8:1. The keilim found on the way: Shekalim 8:2.
- Shops are closed on Shabbos and Yom Tov.

## Guesses

No source gives a plan of the streets. These are choices for the game:

- the run of the streets, the size of the houses, the shapes of windows and doors
- where the market, the cheder, the guest house, the mikveh and the rose garden are
- the shape of the pool of the Shiloach, its steps and columns
- the gate at the southern end, and the exact spot of the high stone
- distances are shorter than they were

## Not certain

- Whether the street signs of Shekalim 8:1 were for one street or for every street.
- Whether a player who goes out only for a moment has to leave his shoes again. The game does it each time.

## Known limits

- In a free walk the core does not save the spot, only the points. After a refresh the player stands where the last points were scored.
- Only for Bayis Sheini, and only the part between Har Habayis and the Shiloach.

## Tests

From `tools/`: `node tests/city.mjs [phone]` plays the activity, `node tests/city-gates.mjs kohen` goes out and comes back in, `node tests/city-pics.mjs` takes pictures.
