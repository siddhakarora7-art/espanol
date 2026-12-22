# ESPAÑOL

A 120-day Spanish course that runs in the browser and keeps your progress on your own device. It is being built to work offline too. No accounts, API keys or running costs.

**Status: Stage 3 of 8.** The syllabus is complete, and Days 1–20 are written, checked and recorded. The app has its design, introduction, Today, Course, Day and Settings screens. You can’t take a lesson in it yet: the lesson player is Stage 4. Offline use and backups are Stage 5.

- [Architecture and build plan](docs/ARCHITECTURE.md)
- [The full 120-day curriculum](docs/CURRICULUM.md)
- [Design notes](docs/DESIGN.md)

## Working on it

Requires Node 24 or later.

```bash
npm install
npm run dev       # the app, at http://localhost:5173
npm test          # language rules, content checks, syllabus, contrast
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
| `src/engine` | Course rules, with no browser code |
| `src/services` | Saved progress, settings, audio and storage protection |
| `src/app`, `src/features` | Navigation and the screens |
| `public/audio` | Recorded clips, one folder per phase. Each file is named after its text and voice |
| `scripts/tts` | Audio rendering with Piper. Build-time only |

## Recording audio

Changing any Spanish text changes the name of its clip, so `npm run check` fails until the new line is recorded and the old file is deleted. Recording needs Python with `piper-tts` and the voice files listed in `scripts/tts/render.py`:

```bash
node scripts/audio-manifest.ts manifest.json
python scripts/tts/render.py manifest.json public/audio --voices VOICE_FOLDER
```

Clips that already exist are skipped. The recorder reports any clip that is silent, distorted, rushed or an unlikely length.

## Credits

Speech is generated with [Piper](https://github.com/OHF-Voice/piper1-gpl). The Sharvard voice is based on the [Sharvard Corpus](https://datashare.ed.ac.uk/handle/10283/574), CC BY 3.0.
