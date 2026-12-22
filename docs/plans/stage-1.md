# Stage 1 implementation plan: foundation, lesson format, syllabus, voice samples

**Goal:** a tested project whose lesson format, Spanish language rules and full 120-day syllabus are ready for lesson writing, plus voice samples to approve.

**Architecture:** `src/language` holds pure Spanish rules. `content/` holds typed data only. `src/content` holds the schema and checks that join the two. No app screens yet (Stage 3).

**Tech stack:** TypeScript, Vite, React, Vitest, Zod, Piper (build-time only).

**Spec:** [docs/ARCHITECTURE.md](../ARCHITECTURE.md), sections 4, 5, 6 and 8.

**Execution:** inline in the current session, test first.

## Global constraints

- No API keys, paid services or runtime network calls.
- `base: './'` in Vite; every asset path relative.
- 120 days, 6 phases of 20 days, 24 units of 5 days. Day 5 of a unit is a checkpoint, phase final or (Day 120) the final.
- 12 new words on each of the 96 teaching days: 1,152 words, none repeated.
- Default Spanish is broadly Latin American.
- IDs never change once shipped.

## Review focus

1. Accented text typed in decomposed Unicode (common on macOS) behaves the same as composed text. Task 2.
2. `qu`, `gu`, `gü`, silent `h` and final `y` in syllables and IPA. Task 2.
3. Multi-word entries such as *buenos días* get pronunciation for every word. Task 2.
4. Reflexive infinitives such as *levantarse* conjugate with the right pronoun. Task 3.
5. A lesson whose answer key is wrong but whose structure is valid is still rejected. Task 4.

---

### Task 1: Project setup

**Files:** `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `.gitignore`

- [x] Scripts: `dev`, `build` (typecheck then Vite), `test`, `check` (content checks).
- [x] `npm run build` succeeds and `dist/index.html` contains only relative asset paths.

### Task 2: Pronunciation rules

**Files:** `src/language/syllables.ts`, `src/language/pronounce.ts`, tests beside them in `tests/language/`

**Produces:**
- `syllabify(word: string): string[]`
- `stressIndex(syllables: string[]): number`
- `pronounce(text: string, accent?: 'latam' | 'spain'): { syllables: string[][]; ipa: string; respelling: string }`

- [x] Tests first: *ho-la, bue-nos, per-ro, a-gua, gui-ta-rra, pin-güi-no, dí-a, pa-ís, ciu-dad, ins-truc-ción, za-na-ho-ria, es-toy*; stress on *ciudad*, *lunes*, *estoy*, *teléfono*; IPA for *cerveza* in both accents, *México* by override; decomposed input equals composed input.
- [x] Implement until green.

### Task 3: Conjugator

**Files:** `src/language/conjugate.ts`, `content/verbs.ts`, `tests/language/conjugate.test.ts`

**Produces:**
- `conjugate(spec: VerbSpec, tense: Tense, person: Person): string`
- `gerund(spec)`, `participle(spec)`, `allForms(spec, tenses?): Set<string>`
- `verbs: Record<string, VerbSpec>`, keyed by infinitive without *-se*

- [x] Tests first, against known forms, not rules: full paradigms for *hablar, comer, vivir, ser, estar, ir, tener, hacer*, and single forms for each irregular class (*busqué, llegué, empecé, protejo, sigo, conozco, construyó, leyeron, durmió, pidiendo, envíe, juguemos, habláramos, haz, sos, levántate*).
- [x] Implement until green.

### Task 4: Lesson schema and content checks

**Files:** `src/content/schema.ts`, `src/content/checks.ts`, `src/content/coverage.ts`, `scripts/check-content.ts`, `tests/content/checks.test.ts`

**Produces:**
- Zod `DayLessonSchema` and inferred `DayLesson`, `Exercise`, `VocabItem`
- `checkLesson(lesson, syllabus): Problem[]`
- `checkSyllabus(syllabus): Problem[]`
- `coverage(text: string, day: number, syllabus): { known: number; unknown: string[] }`

- [x] Tests first: a valid fixture passes; each of these is rejected with a clear message: missing block, answer index out of range, duplicate options, gap without exactly one blank, word-order answer that does not use the given words, unknown verb, vocabulary that differs from the syllabus, example that does not contain its word.
- [x] Implement until green.

### Task 5: The 120-day syllabus

**Files:** `content/syllabus/phase-1.ts` … `phase-6.ts`, `content/syllabus/index.ts`, `tests/content/syllabus.test.ts`, generated `docs/CURRICULUM.md`

- [x] Tests first: 120 consecutive days; correct phase, unit and kind; 12 words per teaching day; no repeated word; every verb known to the conjugator; every revisited concept introduced earlier; every topic named in the brief maps to at least one day.
- [x] Write all 120 days by hand: title, objectives, concepts, vocabulary, and a specific listening, speaking, reading, writing and real-life task.
- [x] Generate `docs/CURRICULUM.md` from the data so it cannot drift.

### Task 6: Voice samples

**Files:** `scripts/tts/render.py`, `scripts/tts/samples.json`

- [x] Render the same words, sentences and short dialogue in all five voices as AAC.
- [x] Verify each clip decodes, is not silent or clipped, and has a plausible length.
- [x] Deliver one page with players for approval.

### Task 7: Close the stage

- [x] `npm run build`, `npm test` and `npm run check` all pass from a clean install.
- [x] Commit locally. No remote repository (that needs separate approval in Stage 5).
