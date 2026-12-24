# Beis Hamikdash game

Walk through the Bayis Sheini in 3D and do the avodah yourself.

**[Play it in your browser](https://eliyahuswitzer.github.io/beis-hamikdash-game/)**. It is free, and you don't need an account. Your progress stays in your browser, unless you choose to save it online with a family code ([privacy](https://eliyahuswitzer.github.io/beis-hamikdash-game/privacy.html)).

> Many parts of this game were added by AI and are still pending review, so play at your own risk. If something is wrong or not appropriate, please let us know.
>
> Use **Feedback** in the game, or [open an issue](https://github.com/eliyahuswitzer/beis-hamikdash-game/issues).

- **Bring a korban** as a Yisrael, or serve as a Kohen and choose what to have in mind. A wrong thought can make it pigul.
- **Follow the arrows, or don't.** It is an open world. You can do things that are assur, and they have their halachic consequences. A setting turns that off.
- **Take a break** with short games and races, in English or Hebrew.
- **See the shitos.** The defaults follow the Rambam. Where there is a machlokes, pick another opinion and watch the building change.

## Dig into the sources

Every rule in the game has a source next to it, and the game says which ones were checked, which were cited from memory and which are guesses. The game is for fun and learning. It is not a psak.

Think something is wrong? Look it up, and tell us what you found:

- Without an account: press **Feedback** in the game and choose "A halachic correction".
- With a GitHub account: [open an issue](https://github.com/eliyahuswitzer/beis-hamikdash-game/issues) with the source.

The sources are in [`src/data/sources.js`](src/data/sources.js), which also lists the questions that are still open.

## Run it yourself

There is nothing to install or build. Serve the folder with any web server and open it:

    python3 -m http.server 8000

Then go to http://localhost:8000. Opening `index.html` as a file does not work, because browsers block it.

[CONTRIBUTING.md](CONTRIBUTING.md) explains how to suggest a change, and [docs/DEVELOPING.md](docs/DEVELOPING.md) explains how the code is arranged.

## License

The code and the pictures and figures made for the game are under the [MIT license](LICENSE). Fonts, sounds and libraries made by others keep their own licenses, listed in [CREDITS.md](CREDITS.md).
