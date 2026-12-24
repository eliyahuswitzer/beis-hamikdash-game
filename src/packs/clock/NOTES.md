# The clock

What the pack adds: the hour of the day, the light and the sky that follow it, a small clock on the screen with a page about the day (H, or press the clock), the speed of time, and the last moment for a korban.

## How it works
- `w.hour` is the time, in shaos zmaniyos: 0 is sunrise, 6 midday, 12 sunset, 18 midnight, -1.2 dawn. Setting it moves the sun at once. Small games use the same hours in `light(hour)`.
- An hour takes 90 seconds at the normal speed, and only while the player walks. It stands still in panels, scenes and small games.
- A korban goes on with the same day. A new day begins only when less than an hour and a half is left before the last moment, or when the chosen avodah comes earlier in the day than now.
- Easy mode: the day stops a quarter of an hour before the last moment and waits. Harder mode: it goes on. A late shechitah ends the korban for today (-10), and blood after sunset makes it pasul (-50). Both can be undone by going back in time, which takes the hour back too.
- A step of any pack gets a last moment with `limit: 'shechitah'` or `limit: 'blood'`. A mission with its own `hour` starts at that hour.
- Events: `newday` when a new day begins. Send `sleep` to end the day.
- The light uses the lights that are already there, so nothing is compiled again when it gets dark. The fire of the Mizbeach only gets a stronger color.

## What is sourced and what is not
- Sourced in the Rambam: the morning tamid before sunrise, once the east is lit (Temidin Umusafin 1:2). The afternoon tamid at eight and a half hours, and no other korban after it except the Pesach (1:3). Erev Pesach an hour earlier (1:5). Blood until sunset, and burning until midnight or dawn (Ma'aseh Hakorbanos 4:1-2, Pesulei Hamukdashin 1:37). Midday (Korban Pesach 1:4).
- GUESS: the exact hour of the morning tamid, when everyone's korbanos begin, when the stars come out, and the starting hour of each avodah of the morning. Only their order is sourced. The page says "about" for the ones it shows.
- Counting the day from sunrise to sunset is how the Rambam's words are read here. Others count from dawn to the stars.
- The Tosefta (Pesachim 4:2) says that a korban slaughtered after the afternoon tamid is pasul. The Rambam writes only that it is not done, so the game doesn't let it happen.
- The place of the sun is computed for Yerushalayim, on a day near Pesach or Sukkos unless the day says otherwise. The moon is always full and across from the sun, which is scenery.

## Tests
`node tests/clock.mjs` checks the rules, `node tests/clock-sky.mjs` takes a picture of each hour, and `node tests/clock-ui.mjs` shows the clock and its page on three screens.
