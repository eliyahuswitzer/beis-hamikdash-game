# Compare the buildings

A page opened from the first screen. It compares the Mishkan, Bayis Rishon, Bayis Sheini and Bayis Shlishi, one detail in a row, with a search, a filter for each part and a tick for the rows with a machlokes.

- `rows.js` holds the table. Its first lines explain a cell and the marks. To add a detail, add a row with four cells. Every cell needs a source, unless it says that there was none or that it isn't told.
- `labels.js` makes the name of a source and its address on Sefaria. A new book needs its name there, and in `BOOKS` in `src/data/he.js` for the Hebrew.
- `index.js` draws the page. `ALSO` holds English words for the search, so that "altar" finds the Mizbeach.
- On a phone each row becomes a short list, because four columns don't fit.
- "Not known" also means "not found in the sources that were read". No rav has checked the table.
- Test: `node tools/tests/compare.mjs`, and `node tools/tests/compare.mjs 390 800 touch` for a phone. `LANGUAGE_ON=mixed` or `he` tries the other languages.
