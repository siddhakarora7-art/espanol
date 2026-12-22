# ESPAÑOL

A 120-day Spanish course that runs in the browser, works offline, and keeps your progress on your own device. No accounts, API keys or running costs.

**Status: Stage 1 of 8.** The syllabus, lesson format and Spanish language rules are finished and tested. The lessons and the app itself are not built yet.

- [Architecture and build plan](docs/ARCHITECTURE.md)
- [The full 120-day curriculum](docs/CURRICULUM.md)

## Working on it

Requires Node 24 or later.

```bash
npm install
npm test          # language rules, content checks, syllabus
npm run check     # checks the syllabus and every written lesson
npm run build     # type check and production build
npm run curriculum  # regenerates docs/CURRICULUM.md from the syllabus
```

## Where things are

| Folder | Contents |
|---|---|
| `content/syllabus` | What each of the 120 days teaches |
| `content/verbs.ts` | Verb data for the conjugator |
| `src/language` | Syllables, stress, IPA and conjugation |
| `src/content` | Lesson format and the checks every lesson must pass |
| `scripts/tts` | Audio rendering with Piper. Build-time only |

## Credits

Speech is generated with [Piper](https://github.com/OHF-Voice/piper1-gpl). The Sharvard voice is based on the [Sharvard Corpus](https://datashare.ed.ac.uk/handle/10283/574), CC BY 3.0.
