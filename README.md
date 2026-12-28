# ESPAÑOL

A 120-day Spanish course that runs in the browser and keeps your progress on your own device. It works offline once it has been opened. No accounts, API keys or running costs.

**Status: Stage 6 of 8.** The syllabus is complete, and Days 1–20 are written, checked and recorded. You can take all 20 in the app: lessons, checkpoints and the phase final, with spaced review, speaking practice, a progress page, backups and offline use. Beyond the lessons there is a map of 21 places that speak Spanish, ten branching conversations, five places to explore (two in 3D), a grammar lab and word cards to collect. The other 100 lessons come in Stage 7.

**Open it: <https://siddhakarora7-art.github.io/espanol/>**

- [Architecture and build plan](docs/ARCHITECTURE.md)
- [The full 120-day curriculum](docs/CURRICULUM.md)
- [Design notes](docs/DESIGN.md)

## Your progress

It is saved in the browser you study in, and nowhere else. It does not sync between devices.

- **iPhone, iPad and Safari on a Mac:** install the app first (Share > Add to Home Screen, or File > Add to Dock) and study there. Safari can delete a website's data after seven days of use without a visit, and installed apps are exempt. The installed app keeps its own progress, so if you began in Safari, save a backup there and restore it in the app.
- **Backups:** Settings > Backup saves everything to one file, and restores it here or on another device. A restore can be combined with what is there or replace it, and can be undone.
- **Offline:** the app and every written lesson are stored on the first visit. Recordings download one phase at a time, about 30 MB each, plus 17 MB for the conversations, countries and places. Settings > Offline shows what is stored.

## Working on it

Requires Node 24 or later.

```bash
npm install
npm run dev       # the app, at http://localhost:5173
npm test          # language rules, content checks, scoring, review and saving
npm run check     # checks the syllabus and every written lesson
npm run coverage  # how much of each text uses words already taught
npm run preview:lessons  # writes lesson-preview.html, to read and hear every lesson
npm run build     # type check and production build
npm run test:e2e  # browser tests of the built site. Build first; needs: npx playwright install chromium webkit
npm run curriculum  # regenerates docs/CURRICULUM.md from the syllabus
npm run icons     # redraws the app icons
npm run art       # redraws the map and the word card pictures from open data
npm run skies     # repaints the six skies. Needs a graphics chip
npm run stills    # redraws the still pictures of the five places. Build first, and again afterwards
```

## Where things are

| Folder | Contents |
|---|---|
| `content/syllabus` | What each of the 120 days teaches |
| `content/days` | The written lessons, one file a day. `content/author.ts` has the helpers they use |
| `content/verbs.ts` | Verb data for the conjugator |
| `content/talks`, `content/countries`, `content/scenes`, `content/lab.ts` | Conversations, countries, places and the grammar lab's examples. `content/art.ts` says which picture goes with which word |
| `src/world` | Reads and checks those, and works out points, badges and daily ideas from your saved answers. `src/world/drawn` is made by `art` and `stills` |
| `src/language` | Syllables, stress, IPA and conjugation |
| `src/content` | Lesson format and the checks every lesson must pass |
| `src/design` | Colours, type, the tilde and shared controls |
| `src/engine` | Answer checking, lesson steps, spaced repetition, skill status and the progress summary. No browser code |
| `src/services` | Saved progress, review selection, recording, playback, backups, offline storage and settings. Every change to saved learning goes through `record.ts`, except a restore, which is in `backup.ts` |
| `src/sw.ts` | The service worker: stores the app, and answers for recordings |
| `src/exercises` | The exercise types and their feedback |
| `src/app`, `src/features` | Navigation and the screens. `features/lesson` is the lesson player |
| `tests/e2e` | Browser tests. `driver.ts` takes whole lessons the way a person would. `site.ts` is a server that can be switched off or updated mid-test |
| `public/audio` | Recorded clips, one folder per phase. `p0` is everything outside the lessons. Each file is named after its text and voice |
| `scripts/tts` | Audio rendering with Piper. Build-time only |

## Publishing

Every push to `main` runs the checks, builds the site and tests it in Chrome's engine on GitHub. If everything passes, the new version goes live a few minutes later. If anything fails, the site stays as it was. The workflow is in `.github/workflows/deploy.yml`, and Settings > Pages has its source set to GitHub Actions.

GitHub doesn't test Safari's engine, so run `npm run build && npm run test:e2e` on a Mac before pushing. To test the live site:

```bash
SITE=https://siddhakarora7-art.github.io/espanol/ npx playwright test
```

Progress is saved in each visitor's own browser. Updating the site doesn't touch it, and nothing is sent to GitHub.

People who already have the app keep the version they have until they press **Update now**, which appears on the main pages but never in a lesson. It also moves over by itself once every ESPAÑOL window has been closed.

When you change what is saved:

1. Add a new `db.version()` in `src/services/db.ts`, starting its upgrade with `addRestorePoint`. Never edit a version that has been published.
2. Change the matching row in `src/services/backup-file.ts`, so that old backups still open. Raise `FORMAT` only if an older app would misread the new file.
3. Run `npm test`. It checks that everything the app saves survives a backup.

## Recording audio

Changing any Spanish text changes the name of its clip, so `npm run check` fails until the new line is recorded and the old file is deleted. Recording needs Python with `piper-tts` and the voice files listed in `scripts/tts/render.py`:

```bash
node scripts/audio-manifest.ts manifest.json
python scripts/tts/render.py manifest.json public/audio --voices VOICE_FOLDER
```

Clips that already exist are skipped. The recorder reports any clip that is silent, distorted, rushed or an unlikely length.

## Credits

Speech is generated with [Piper](https://github.com/OHF-Voice/piper1-gpl). The Sharvard voice is based on the [Sharvard Corpus](https://datashare.ed.ac.uk/handle/10283/574), CC BY 3.0. The typefaces are Alegreya, Archivo and Gentium Plus, under the SIL Open Font License. The word card pictures are Microsoft's [Fluent Emoji](https://github.com/microsoft/fluentui-emoji), MIT. The map is made with [Natural Earth](https://www.naturalearthdata.com/), which is in the public domain. The licences are in `public/licences`.
