# The mentor, and the owner of the korban
- `lines.js`: every line, and what follows after a korban was ruined, with sources. No line holds a name or a number, so each can be recorded once.
- `index.js`: when Tuvyah speaks. He listens to the events of the game, so every mission has him without doing anything. `card.js` and `mentor.css` are how he looks, and `tuvyah.jpg` is one of the game's own figures.
- `speed.js`: 2 points for each thing that was done without wandering off. It never rewards pace: whoever enters the Azarah walks calmly (Rambam, Beis HaBechirah 7:5), so half of the usual walk is enough, and going faster earns nothing more. Steps with a thought are never timed. The points come at the end, and not when the korban was lost.
- `owner.js`: comforting the owner of a chatas or asham (key O, or the button), and the talk after a korban was ruined or doesn't count for him.

## What is decided where
- He comforts only before the semichah, because the shechitah has to follow the semichah right away (Rambam, Ma'aseh Hakorbanos 3:12).
- In three seeds of five the owner cries. The pose is called `weep`, and `upset` is the one after bad news. Without those poses he stands still.
- The mentor never tells during the avodah that a thought was wrong. It comes out when the blood is on the Mizbeach.
- After a korban was lost nobody jokes about it.
- His last word comes in full the first time and after the last of several jobs. In between, with the Next button, he says something short and different each time.
- `cause()` in `owner.js` tells the ways apart, for a thing in the wrong place (`code: 'place'`) by the title and the step. Outside the Azarah the game warned first, so the owner hears that the Kohen knew. When only the wine, the flour or a piece went out, the korban counts, so the owner isn't told and only the mentor speaks.
- A step's thought counts as "nothing in mind" when the mission's `picks` has `none: true` for it.

## Marks
- GUESS: all the points, and three of five.
- GUESS: the owner forgives in every case. The Rambam says that he should (Teshuvah 2:10), not that he always does.
- RAV: who pays when the blood spilled, or after a wrong thought that isn't pigul (except for a chatas brought as another korban, which is in Rashi). The page says that it isn't settled.
- RAV: whether the owner of a nedavah brings another. The page follows Rashi (Gittin 53a), who writes it about pigul. How the Rambam rules, and what applies when the korban is kasher but doesn't count for him, is open.
- LIMIT: a Kohen who really mistook one korban for another doesn't uproot it at all (Pesulei Hamukdashin 15:1). The game has no such mistake: whoever picks the thought picks it knowing which korban it is. "I did not know" in the talk means that he didn't know what the thought does.
- Tuvyah and everything that he and the owners say is invented.

## Tests
`node tools/tests/mentor.mjs tag type plan [phone] [yes or no] [seed]`. The plan is `right`, `spill`, `none`, or a wrong thought such as `shechitah=time_burn`. `BACK=1` goes back in time at the end, `LEAVE=1` leaves in the middle of the talk, and `SHOTS=1` takes pictures.
