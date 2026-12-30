# Morse trainer

Learn Morse code by ear, and send it by hand: https://theworkingstiff.github.io/Morse/

Letters come one at a time in Koch's order, at full speed, with the pauses between them shrinking as you add more.
Your progress stays in your own browser. Nothing is sent anywhere.

Plain files, with nothing to build:

- `index.html`: the page and its look
- `app.js`: the two pages, the menu, the settings, and the sound
- `logic.js`: the code, what has been learned, and the judging of sending
- `stories.js`: the stories, one at the end of each round
- `words.js`: the words and sentences for Listen
- `help.js`: the help pages in the menu
- `test.mjs`: tests of the logic. Run them with `node --test`.
