# Otter Cove

A practice app for kindergarten and Grade 1. Every question is read aloud, so children can use it before they can read.

- **Levels:** Kindergarten, Grade 1, and Hong Kong Primary 1 (harder). Tap **Change** on the Home, Learn or Games screen to switch. Shells, stickers and stars are kept.
- **Play:** a short mix of 6 or 8 questions about numbers, words and the world.
- **Games:** Trace, Pop, Feed Otter, Make a word, and Pairs. No timers and no losing.
- **My beach:** every 10 shells earn a sticker to place on the beach.
- **For grown-ups:** level, sounds, progress, and backup to move progress between devices.

## Run it

Open https://bedfordlam.github.io/otter-cove/, or double-click `index.html`. There is nothing to install.

To share your local copy with a tablet on the same Wi-Fi, run `python3 serve.py` and open the address it prints.

Progress is saved in the browser you use. To share it between devices, connect a GitHub key on the "For grown-ups" page. It is then also kept in a secret gist in your account. Without that, progress is not sent anywhere. Voices marked "uses the internet" send the words being read to the browser's maker. The voice comes from the device, so it sounds different on each one. The app picks the most natural one it finds, and you can choose another on the "For grown-ups" page.

## Change it

Questions are in `js/content.js`. After a change, run `python3 serve.py` and open `http://localhost:8000/tests/`. It should say PASS.

## Sources

- BC curriculum, Kindergarten and Grade 1: https://curriculum.gov.bc.ca
- Hong Kong Education Bureau: Learning Content of Primary Mathematics (2017), Primary 1; English Language Curriculum Guide (2025), language items for Primary 1 to 3. The Primary 1-level English selection was made for this app.

Questions are original and unofficial.
