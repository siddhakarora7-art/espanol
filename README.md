# ESPAÑOL

A 120-day Spanish course that runs in the browser and keeps your progress on your own device. It is being built to work offline too. No accounts, API keys or running costs.

**Status: Stage 4 of 8.** The syllabus is complete, and Days 1–20 are written, checked and recorded. You can take all 20 in the app: lessons, checkpoints and the phase final, with spaced review, speaking practice and a progress page. Offline use and backups are Stage 5, so until then your progress exists only in the browser you study in.

**Open it: <https://siddhakarora7-art.github.io/espanol/>**

- [Architecture and build plan](docs/ARCHITECTURE.md)
- [The full 120-day curriculum](docs/CURRICULUM.md)
- [Design notes](docs/DESIGN.md)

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
```

## Where things are

| Folder | Contents |
|---|---|
| `content/syllabus` | What each of the 120 days teaches |
| `content/days` | The written lessons, one file a day. `content/author.ts` has the helpers they use |
| `content/verbs.ts` | Verb data for the conjugator |
| `src/language` | Syllables, stress, IPA and conjugation |
| `src/content` | Lesson format and the checks every lesson must pass |
| `src/design` | Colours, type, the tilde and shared controls |
| `src/engine` | Answer checking, lesson steps, spaced repetition, skill status and the progress summary. No browser code |
| `src/services` | Saved progress, review selection, recording, playback and settings. Every change to saved learning goes through `record.ts` |
| `src/exercises` | The exercise types and their feedback |
| `src/app`, `src/features` | Navigation and the screens. `features/lesson` is the lesson player |
| `tests/e2e` | Browser tests. `driver.ts` takes whole lessons the way a person would |
| `public/audio` | Recorded clips, one folder per phase. Each file is named after its text and voice |
| `scripts/tts` | Audio rendering with Piper. Build-time only |

## Publishing

Every push to `main` runs the checks, builds the site and tests it in Chrome's engine on GitHub. If everything passes, the new version goes live a few minutes later. If anything fails, the site stays as it was. The workflow is in `.github/workflows/deploy.yml`, and Settings > Pages has its source set to GitHub Actions.

GitHub doesn't test Safari's engine, so run `npm run build && npm run test:e2e` on a Mac before pushing. To test the live site:

```bash
SITE=https://siddhakarora7-art.github.io/espanol/ npx playwright test
```

Progress is saved in each visitor's own browser. Updating the site doesn't touch it, and nothing is sent to GitHub.

## Recording audio

Changing any Spanish text changes the name of its clip, so `npm run check` fails until the new line is recorded and the old file is deleted. Recording needs Python with `piper-tts` and the voice files listed in `scripts/tts/render.py`:

```bash
node scripts/audio-manifest.ts manifest.json
python scripts/tts/render.py manifest.json public/audio --voices VOICE_FOLDER
```

Clips that already exist are skipped. The recorder reports any clip that is silent, distorted, rushed or an unlikely length.

## Credits

Speech is generated with [Piper](https://github.com/OHF-Voice/piper1-gpl). The Sharvard voice is based on the [Sharvard Corpus](https://datashare.ed.ac.uk/handle/10283/574), CC BY 3.0. The typefaces are Alegreya, Archivo and Gentium Plus, under the SIL Open Font License. Their licences are in `public/licences`.
