# ESPAÑOL: architecture and implementation plan

Status: **approved**. Stages 1 to 6 of 8 are complete: see [the curriculum](CURRICULUM.md) and [the design notes](DESIGN.md). Days 1–20 are written and recorded, and can be taken in the app, online or offline, with review, speaking practice, progress and backups. The world map, ten conversations, five places, grammar lab and word cards are open too.
Date: 23 December 2026

## 1. What this is

A personal web app that takes one learner from no Spanish to practical conversation in 120 sessions of about an hour. It runs entirely in the browser, works offline, costs nothing to run, and keeps all progress on the device.

**Success:** you can open it any day, on Mac, iPad or iPhone, do a useful hour, and trust what it says about your Spanish.

**Failure, even if everything technically works:**

- thin or repetitive lessons
- progress that disappears
- scores that flatter you
- a beautiful dashboard with nothing behind it

### What 120 hours can realistically do

Published estimates of guided study needed to *complete* a level vary, but they cluster around 60–100 hours for A1, 150–200 for A2 and 350–400 for B1. 120 hours falls between A1 and A2, so the honest expectation is:

| Skill | Likely result by Day 120 |
|---|---|
| Reading, listening | Around A2, with some easier B1 texts manageable |
| Speaking, writing | Secure A1, and much of A2 in familiar situations |
| Phases 5 and 6 material (subjunctive, debate, news) | Introduced and practised, mostly not mastered |

The app will say this on Day 1 and will only ever report what your answers demonstrate.

## 2. Findings that shaped the plan

| Finding | Consequence |
|---|---|
| Safari can delete a website's stored data after seven days of Safari use without visiting it. Apps added to the Home Screen are treated separately. | This directly threatens "return after a month". First-run setup walks you through installing the app **before** Day 1, requests persistent storage, and shows honestly whether it was granted. JSON export is the safety net. |
| Apple's licence limits the Mac's built-in voices to personal, non-commercial use and excludes publishing or public sharing (checked in older macOS licences; I did not find the newest text). | Bundled audio is not made with them. I generate it on this Mac with Piper, a free open-source speech engine. The app can still *play* your device's voices live. |
| Desktop Chrome's own bundled high-quality voices need a connection. | The voice picker marks each voice "works offline" or "needs internet". Bundled audio is the default. |
| Browser speech recognition usually sends your audio to a server. | Not used. Speaking practice is record, compare and self-rate, and is labelled that way. |
| GitHub Pages sites are public, limited to 1 GB, and on a free plan need a public repository. | The app and lessons will be publicly visible. Your progress, notes and recordings never leave your device. |

## 3. Approaches considered

**Build order**

| Option | Trade-off |
|---|---|
| A. Write all 120 days, then build the app | Matches the order in the brief, but a flaw in the lesson format would surface after 120 lessons are written |
| **B. Full 120-day syllabus and Phase 1 lessons, then the app, then Phases 2–6 (recommended)** | The format is proven on 20 real lessons first, and you can start Day 1 while later phases are written |
| C. Generate lessons from templates | Fast, but produces the repetitive filler the brief rules out |

**Bundled audio**

| Option | Trade-off |
|---|---|
| **Piper, rendered once on this Mac (recommended)** | Free, offline, Mexican and Spanish voices. Clear, but recognisably synthetic |
| Browser voices only | No download, but quality varies by device and offline use is unreliable |
| Human recordings | Best quality, but needs speakers and licensing for thousands of clips |

**Immersive scenes**

| Option | Trade-off |
|---|---|
| All five in 3D | Heavier on iPhone, and each scene gets less detail |
| **Two in 3D (café, Mexico City market), three as layered 2D illustration (recommended)** | 3D where moving around helps, crisp illustration where it does not |

## 4. Application architecture

A static single-page app with no server.

| Concern | Choice |
|---|---|
| App | React 19, TypeScript, Vite 8 |
| Styling | Tailwind CSS 4 with design tokens as CSS variables |
| Motion | Framer Motion (now published as `motion`) |
| 3D | React Three Fiber, loaded only when a 3D scene opens |
| Routing | React Router with hash URLs, so refresh and deep links work on GitHub Pages |
| Storage | IndexedDB through Dexie; LocalStorage for theme, speed and voice |
| Spaced repetition | FSRS through `ts-fsrs` |
| Validation | Zod for lesson data and imported backups |
| Offline | `vite-plugin-pwa` with a custom Workbox service worker |
| Map | Natural Earth outlines (public domain) drawn as SVG with `d3-geo` |
| Tests | Vitest, Playwright (Chromium and WebKit), axe accessibility checks |

All are free and open source. `base: './'` keeps every asset path relative.

The code has four layers, each depending only on the ones below it:

```
Screens        lesson player, dashboard, map, labs, scenes
Learning engine  scheduling, scoring, proficiency, recommendations (pure functions)
Services       audio, recorder, storage, offline, backup
Content        lessons, words, grammar, conversations (typed data only)
```

The engine has no React or browser code, so its rules can be tested directly.

### Folder structure

```
espanol/
├─ .github/workflows/deploy.yml
├─ docs/                     architecture, curriculum, content guide
├─ content/
│  ├─ syllabus.ts            all 120 days: goals, grammar, vocabulary allocation
│  ├─ days/day-001.ts …      one file per day
│  ├─ grammar/               topics: rules, tables, common mistakes
│  ├─ verbs/                 conjugation data and irregulars
│  ├─ assessments/           checkpoints, phase finals, Day 120
│  ├─ conversations/         ten branching scenarios
│  ├─ countries/             21 country modules
│  └─ scenes/                hotspots and tasks
├─ public/audio/             generated clips, grouped by phase
├─ scripts/                  content checks, audio rendering, coverage report
├─ src/
│  ├─ app/                   routes, layout, first run
│  ├─ design/                tokens, type, base components
│  ├─ engine/                srs, scoring, proficiency, xp, recommend
│  ├─ services/              db, audio, recorder, backup, offline
│  ├─ language/              syllables, stress, IPA, conjugator, answer checking
│  ├─ exercises/             one component per exercise type
│  └─ features/              lesson, review, dashboard, map, lab, talk, scenes
└─ tests/                    unit, content, end-to-end
```

## 5. Data models

### Content (read-only, shipped with the app)

```ts
interface DayLesson {
  day: number; phase: 1|2|3|4|5|6; unit: number;
  kind: 'lesson' | 'checkpoint' | 'phase-final' | 'final';
  title: { es: string; en: string };
  objectives: { text: string; skill: Skill; cefr: Cefr; conceptIds: string[] }[];
  blocks: [VocabBlock, GrammarBlock, ListeningBlock, SpeakingBlock, ReadingBlock, WritingBlock];
  quiz: Exercise[];
  realLife: { task: string; phrases: Bilingual[] };
  revisits: string[];                 // earlier concepts woven in
}

interface VocabItem {
  id: string; es: string; en: string; pos: PartOfSpeech; gender?: 'm'|'f'|'mf';
  example: Bilingual; topic: Topic; pronunciationNote: string;
  regional?: { region: string; es: string; note: string }[];
  art: { kind: 'icon' | 'scene' | 'type'; ref: string };
  audio: { word: ClipId; example: ClipId };
}

interface Exercise {
  id: string; type: ExerciseType; skill: Skill; cefr: Cefr;
  conceptIds: string[]; mode: 'recognise' | 'produce';
  prompt: Prompt; accepted: string[]; explanation: string;
  whyWrong?: Record<string, string>;  // feedback for specific wrong answers
}
```

`Skill` is vocabulary, grammar, listening, speaking, reading or writing. IDs never change once shipped, so content updates cannot orphan progress.

### Your data (IndexedDB)

| Table | Holds |
|---|---|
| `lessonProgress` | Per day: current block and step, completion, active seconds |
| `attempts` | Every answer: exercise, skill, concepts, right or wrong, time. The source for every statistic |
| `reviewCards` | FSRS state for each word and grammar concept |
| `assessments` | Full results per skill |
| `writings`, `recordings` | Your texts, and your voice clips as audio files |
| `bookmarks`, `notes`, `contentFlags` | Saved items, personal notes, "this looks wrong" reports |
| `talks` | Every conversation you finished: how it ended, and how many lines you translated |
| `studySessions` | Active study time; pauses when you are idle or the tab is hidden |
| `restorePoints` | The last three automatic copies, taken before every restore and database upgrade |

Every answer is saved as you give it, so a refresh mid-lesson resumes on the same step.

Points, level, cards and badges aren't stored. They are worked out from these records each time (`src/world/journey.ts`), so they can never disagree with what you did.

## 6. Curriculum

Six phases of 20 days, each split into four five-day units. Days 1–4 of a unit teach; day 5 is a checkpoint that revises and assesses. The fourth checkpoint in a phase is its boss-level final. I chose five-day units over calendar weeks because 20 days do not divide by seven.

| Unit | Days | Grammar | Themes and real-life goal |
|---|---|---|---|
| **Phase 1: Foundations (A1)** | | | |
| 1 | 1–5 | Alphabet, five vowels, consonants, stress rules; *soy, me llamo* | Greetings, introducing yourself |
| 2 | 6–10 | Gender, articles, plurals; *hay* | Numbers, dates, telling the time |
| 3 | 11–15 | Adjective agreement; *este, ese*; *tengo* | Objects, colours, home, describing things |
| 4 | 16–20 | Present tense basics; question words | Everyday actions, asking simple questions |
| **Phase 2: Building sentences (A1 to A2)** | | | |
| 5 | 21–25 | Regular *-ar, -er, -ir*; word order; negation | Daily routines |
| 6 | 26–30 | *Ser* and *estar*; possessives | Family, people, feelings |
| 7 | 31–35 | *Tener, hacer, ir, querer*; stem changes; question formation | Food, restaurants |
| 8 | 36–40 | *Poder, saber, conocer*; prepositions of place | Shopping, prices, directions |
| **Phase 3: Everyday communication (A2)** | | | |
| 9 | 41–45 | Reflexive verbs; present progressive | Routines in detail, what is happening now |
| 10 | 46–50 | *Ir a* + infinitive; *gustar* verbs; *creo que* | Making plans, giving opinions |
| 11 | 51–55 | Preterite: regular and common irregulars | Travel, hotels, transport |
| 12 | 56–60 | Imperfect; first contrast with preterite | Childhood, experiences |
| **Phase 4: Intermediate (A2 to B1)** | | | |
| 13 | 61–65 | Preterite and imperfect together; connectors | Storytelling |
| 14 | 66–70 | Present perfect, including Spain and Latin America; direct objects | News about your life, work |
| 15 | 71–75 | Indirect and double object pronouns; comparisons | Emotions, preferences |
| 16 | 76–80 | Future; conditional | Advice, explanations, longer conversations |
| **Phase 5: Advanced communication (B1 introduced)** | | | |
| 17 | 81–85 | Present subjunctive: forms, wishes, requests | Asking and influencing |
| 18 | 86–90 | Subjunctive for doubt and emotion; relative clauses | Uncertainty, reactions |
| 19 | 91–95 | Imperfect subjunctive; *si* clauses; advanced connectors | Hypotheticals, formal and professional Spanish |
| 20 | 96–100 | Idioms; *tú, usted, vos*; reduced speech | Debates, natural speech, regional words |
| **Phase 6: Real-world practice (B1, some B2 texts)** | | | |
| 21 | 101–105 | Reported speech; passive *se* | Longer audio, news, media |
| 22 | 106–110 | Paragraph structure, cohesion | Articles, essays |
| 23 | 111–115 | Hedging, concession, emphasis | Presentations, nuance, disagreement |
| 24 | 116–120 | Consolidation | Simulations, final assessment |

### A day's hour

| Block | 10 minutes contains |
|---|---|
| Vocabulary | Due reviews first, then about 12 new words with art, audio and examples |
| Grammar | Explanation, rules, table, common mistakes, guided practice |
| Listening | An original dialogue or monologue: gist, detail, then transcript |
| Speaking | One sound or stress point, shadowing, record and compare |
| Reading | An original text with tap-to-translate and questions |
| Writing | Controlled practice, one free task, mini quiz, real-life task |

Objectives open the lesson and a "what you showed today" summary closes it. Around 12 new words a day gives 1,152 across the course. Reviews that do not fit the first block move to an optional 5–10 minute session.

### Keeping content quality high

- I write every lesson individually. No templates stand in for content.
- Automatic checks fail the build if a lesson lacks any required part, an answer key is inconsistent, an audio clip is missing, or a verb form disagrees with the conjugator.
- A **known-word report** measures how much of each reading and dialogue you have already been taught. New words outside that set must be glossed.
- IPA, syllables and stress are computed from Spanish spelling rules by tested code, with manual overrides for exceptions such as *México*.
- **Limit:** automatic checks cannot catch every unnatural phrase. I am not a native-speaker review. Each lesson has a "this looks wrong" button, and a native check of the Phase 1 dialogues would be worthwhile.

Default usage is broadly Latin American, with notes on *vosotros*, *coger*, *ordenador*, the /θ/ sound and similar differences.

## 7. Learning engine

**Answer checking** accepts multiple correct answers, ignores capitals and punctuation, treats a missing accent as "nearly" and shows it, and explains specific wrong answers. An on-screen row provides á é í ó ú ü ñ ¿ ¡.

**Spaced repetition** schedules both words and grammar concepts. Words begin as recognition cards; production cards unlock once recognition is stable. After a long break, the app offers a capped session starting with what is most worth saving. It never shows a pile of overdue cards or a penalty.

**Vocabulary figures**

- *Learned*: recalled correctly on at least two different days.
- *Retained*: predicted chance of recall is at least 85% today, and you have recalled it after a gap of at least 21 days.

**Skill status**, for each grammar concept and skill:

| Status | Rule |
|---|---|
| Not yet demonstrated | Fewer than 8 relevant answers |
| Developing | Enough answers, but below the bar for mastered |
| Mastered | At least 85% of the last 20 correct, including production, across at least two days a week or more apart |

Mastery can lapse if later answers fall. Only first tries count, never the second go at something you missed. Questions about pronunciation are reported as **Sounds**, because they test what you know, not how you speak.

**Weak areas** are the concepts with the highest recent error rate. They feed the next day's warm-up, the review session and the "next recommended" suggestion.

**Moving around:** lessons open in order by default. You can open any day early, or pass a phase final to skip ahead.

### Assessments

- 18 unit checkpoints (15 across Phases 1–5, three in Phase 6), each with an assessment of about 20 minutes, and five phase finals.
- **Day 120 final:** five separately scored sections (vocabulary and grammar, listening, reading, writing, speaking), which can be spread over several sittings.
- Objective items are tagged A1 to B2. Your estimate for a skill is the highest level where you score at least 70% on enough items, with every level below also passed.
- Writing is scored by automatic checks on controlled tasks, plus your own rating against a checklist and model answer. Speaking is self-rated. Both are labelled **self-rated** and never presented as measured.
- The report explains its limits, says it is not a certificate, and lists what to study next.

## 8. Audio and speaking

**Bundled audio.** A script renders every word, example, dialogue, listening passage and conversation line with Piper, then converts it to AAC with macOS's built-in converter.

| Voice | Use | Source licence |
|---|---|---|
| `es_MX-ald` | Main voice | Unlicense |
| `es_MX-claude` | Second Mexican voice | Apache 2.0 (the card does not describe the original recordings) |
| `es_ES-davefx` | Spain | CC0 |
| `es_ES-sharvard` | Spain, one male and one female | CC BY 3.0, credited in the app |

Phase 1 came to 31 MB for 63 minutes of speech. Later phases have longer texts, so expect roughly 200–300 MB in total, not the 100–150 MB first estimated. That is still well inside GitHub's limits, and the app downloads one phase at a time. **Before rendering thousands of clips I will give you samples to approve.** Other regional accents are described and shown in IPA. They are not imitated with the wrong voice.

**Playback:** bundled clip first, then an offline device voice, then a clear message. Controls cover voice, speed (0.5× to 1.25×), whole sentence, word by word, and syllables.

**Speaking studio:** record, replay, then alternate your clip with the reference. For bundled clips, both waveforms and timings appear side by side. A short self-check asks about specific points, such as "Did you keep the *e* pure?". There is no pronunciation score.

## 9. Interactive features

| Feature | What it does |
|---|---|
| **World map** | All 20 Spanish-speaking countries plus Puerto Rico. Ten full modules (the six you named, plus Cuba, Ecuador, Uruguay and the Dominican Republic) and eleven shorter ones, covering regional words, pronunciation, culture and a mini challenge |
| **Vocabulary world** | Browsable by topic. Concrete words get illustrations; abstract words get typographic cards, because a forced picture teaches the wrong thing |
| **Grammar lab** | Sentence builder, drag-and-drop ordering with tap and keyboard alternatives, live conjugation tables, gap fills, and visual explainers for *ser/estar*, past tenses and pronoun order |
| **Conversation simulator** | Ten scenarios, 6 to 16 replies long depending on what you say. Choices affect politeness, clarity and outcome, with at least three endings each and a review of better phrasings |
| **Scenes** | Café and Mexico City market in 3D; airport, restaurant and Madrid street in 2D. Each has about 15 labelled objects, tasks and a linked conversation. 3D scenes have a 2D fallback |

### Progress mechanics

- **XP** comes only from demonstrated learning: first-try answers, delayed recall and assessments. Opening the app earns nothing.
- **Cards** are collected when you recall a word after at least seven days.
- **Badges** name an ability, such as "Ordered at a café and checked the bill", earned without translating a line.
- **Scenes and country modules** open with a checkpoint or a related day. If you're curious, you can open them early.
- **Daily missions** are three suggestions built from your weak areas. They expire silently.
- There are no streaks, hearts, penalties or notifications.

## 10. Visual design

**Changed in December 2026:** you chose a new direction, above the clouds, with a sky for each phase, glass, large two-voice headlines and scroll-driven movement. Light is now the default. [The design notes](DESIGN.md) describe it. What follows is the original plan, and its pigments, typefaces, tilde and dashboard rules still hold.

**Concept: pigments of the Spanish-speaking world.** Each phase takes its colour from a pigment or material in its history. Colour therefore always tells you where you are in the course.

| Phase | Colour | Origin |
|---|---|---|
| 1 | Añil, deep blue | Indigo |
| 2 | Achiote, burnt orange | Annatto seed |
| 3 | Cempasúchil, marigold | Day of the Dead flower |
| 4 | Grana, crimson | Oaxacan cochineal |
| 5 | Cardenillo, blue-green | Copper verdigris |
| 6 | Plata, cool silver | Potosí silver |

- **Base:** deep charcoal, with one phase colour at a time. A light theme is available for daytime reading.
- **Type with a job:** Spanish is always set in Alegreya and English in Archivo, so you know which language you are reading before you read it. Both come from Argentine type foundries. IPA uses Gentium.
- **Signature:** the tilde of the Ñ becomes the route line that carries you through 120 days, on the home screen, in lesson progress and across the map.
- **Layout:** Home is the route and one clear next action, not a grid of statistics. The dashboard is a separate screen. Panels are mostly flat; glass appears only over scenes and the map.
- **Art:** one-colour illustrations from Microsoft's open Fluent set, tinted to the phase, plus original scene artwork.
- **Motion:** page transitions and answer feedback, with everything respecting the reduced-motion setting.
- **Responsive:** bottom navigation on iPhone, a slim rail on iPad and Mac.

**Dashboard:** every item in section 8 of the brief, each computed from `attempts` and `studySessions`. A figure without enough evidence says so instead of showing a number.

## 11. Offline, persistence and backup

1. The first visit caches the app and **all written lesson text**.
2. Audio downloads by phase: the current and next phase automatically, or everything with one button. A status screen shows exactly what is available offline.
3. Updates wait for you to accept them and never interrupt a lesson.
4. Restore points are saved before imports and data upgrades.

**Backup:** export to one versioned JSON file, with voice recordings as an optional extra. Import validates the file, previews what it contains, then lets you merge or replace. This is also how you move between devices. **There is no automatic sync, and the app says so.** The dashboard shows when you last exported.

## 12. Testing

| Layer | Covers |
|---|---|
| Unit | Scheduling, scoring, status rules, answer checking, syllables, IPA, conjugation, backup round trips |
| Content | All 120 days complete, answer keys valid, audio present, conversations have no dead ends, known-word coverage |
| End-to-end | Every route and button, full lessons, refresh mid-lesson, a 30-day absence, export and import, offline mode |
| Devices | iPhone, iPad and desktop sizes in Chromium and WebKit, accessibility checks |
| Live site | The same smoke test against the deployed GitHub Pages address |

Automated WebKit is close to Safari but not identical. Installing on your real iPhone, microphone access and offline audio need a five-minute check by you; I will give you the list.

## 13. Deployment

- GitHub Actions runs checks and tests, builds, and publishes to Pages on every push to `main`. A failing test blocks the release.
- The service worker and database names are scoped to this app, because all your Pages sites share one web address.
- The README covers installation, development, deployment, editing lessons and updating safely.
- I will ask you before creating the public repository.

## 14. Build stages

| Stage | Delivers | Brief's step | My working time |
|---|---|---|---|
| 1 | Project setup, data schema, content checks, **full 120-day syllabus**, voice samples for you | 2 | 30 min |
| 2 | Phase 1 complete: 20 days, checkpoints, final, audio | 2 | 40 min |
| 3 | Design system, navigation, home, first run | 3 | 30 min |
| 4 | Lesson player, exercises, review, speaking studio, assessments, dashboard | 4 | 60 min |
| 5 | Backup, offline, install flow, first deployment. **You can start Day 1** | 6, 8 | 30 min |
| 6 | Map, vocabulary world, grammar lab, conversations, scenes, progress mechanics | 5 | 60 min |
| 7 | Phases 2–6: 100 days with audio, delivered phase by phase | 2 | 2–2.5 hours |
| 8 | Full test pass, Day 120 final, documentation, release | 7, 8 | 30 min |

That is about 7 hours of my working time, not counting your reviews. These are estimates; lesson writing is the largest and least certain part. Each stage ends with passing tests and a working app, so work can pause and resume at any boundary.

## 15. What approval covers

Approving this plan lets me create the project and make these one-off downloads to this Mac:

- the npm packages in section 4, supporting free open-source packages, and the fonts and icons in section 10
- `piper-tts` from PyPI
- four voice files from the `rhasspy/piper-voices` collection on Hugging Face, 266 MB in total
- Chromium and WebKit test browsers from Playwright, a few hundred MB

Two decisions come later: approving the voice samples (Stage 1) and creating the public repository (Stage 5).

## Sources

- [WebKit: storage policy](https://webkit.org/?p=14403) and [Home Screen app bug report](https://bugs.webkit.org/show_bug.cgi?id=237350)
- [Apple: macOS Sierra licence](https://apple.com.cn/legal/sla/docs/macOS1012.pdf) and [Snow Leopard licence](https://www.apple.com/legal/sla/docs/macosx_snowleopard.pdf)
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) and [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [Cambridge: guided learning hours](https://support.cambridgeenglish.org/hc/en-gb/articles/202838506-Guided-learning-hours) and [CEFR hour estimates](https://practicetestgeeks.com/cefr/cefr-study-hours/amp)
- [Readium: speech synthesis in browsers](https://readium.org/speech/docs/WebSpeech.html) and [MDN: Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API/Using_the_Web_Speech_API)
- [Piper releases](https://github.com/OHF-Voice/piper1-gpl/releases) and [Piper voices](https://huggingface.co/rhasspy/piper-voices)
