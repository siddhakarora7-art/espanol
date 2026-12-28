# Design notes

ESPAÑOL is a flight. The 120 days cross the Atlantic from Mexico City to Madrid, above the clouds, from dawn to night. Everything about how it looks follows from that.

## Skies

Each phase has its own sky, and so does every page about that phase.

| Phase | Sky | Pigment |
|---|---|---|
| 1 Foundations | Dawn, blue over gold | Añil |
| 2 Building sentences | Sunrise, violet over orange | Achiote |
| 3 Everyday communication | Midday, deep blue over white | Cempasúchil |
| 4 Intermediate Spanish | Sunset, violet over rose | Grana |
| 5 Advanced communication | Dusk, green over amber, first stars | Cardenillo |
| 6 Real-world practice | Night, moonlit | Plata |

`npm run skies` paints them by sending light through simulated clouds (`scripts/skies/clouds.glsl`). Each has three pictures: the whole sky, one loose cloud and a bank of cloud for the foreground. They move at different speeds.

- The horizon sits low, so words have deep sky behind them and the clouds stay beneath.
- `--shade` deepens a sky just enough for white words. `tests/e2e/look.spec.ts` measures the contrast behind every word on every sky, so change a sky and run it.
- The pigments still colour the route, charts, links and maps. Setting `data-phase` changes the pigment inside an element, and `data-sky` the sky.

The tokens are in `src/design/styles.css`: `ground`, `card` and `raised` for surfaces, `ink` and `soft` for text, `accent` and `swatch` for the pigment, `good` and `bad` for answers only. A test checks every pair for contrast, in both themes.

## Two voices

A headline says one thing twice: English in Archivo, bold and very tight, then Spanish in Alegreya italic, light and flowing (`voices voice-en`, `voices voice-es`). The two are the same size, because neither is a caption of the other.

| Face | Job |
|---|---|
| **Alegreya** | Everything in Spanish. Use `<Es>`, which also sets `lang="es"` for screen readers |
| **Archivo** | Everything in English |
| **Gentium Plus** | IPA only |

Alegreya looks smaller than Archivo at the same size, so `<Es>` sets it 12% larger.

## Pages

- `<Page>` puts the name in the sky and everything else on a sheet that slides over it.
- `<Frame>` is for lessons and other tasks: a strip of sky, the work on its sheet, and a floating bar of actions. A step can lift its title into the sky with `<Opening>`.
- White panels (`panel`, `rows`, `tile`) on a pale ground, or charcoal on darker charcoal. Light is the default.
- Glass only where something floats: the menu, the action bar, captions over a sky. Small words over cloud get smoked glass (`glass-deep`).
- Pills are for pressing. Panels have 26px corners, sheets 34px.
- The menu floats at the top on a computer and within reach of a thumb on a phone. It changes with what is under it.

## Movement

- Things that arrive glide into focus: blurred, then sharp (`focus-in`, `<Focus>`). Once each, never on the way back up.
- Things you press spring (`springy`, `tile`, `option`).
- Clouds drift by themselves. Everything else waits for you.
- Steps in a lesson take 0.4 seconds to come into focus and can be answered straight away.
- With reduced motion on, nothing drifts, blurs or springs, and the flight is replaced by its map and lists.

## The flight

The World page flies past thirteen windows on a spiral round the word ESPAÑOL, in the order the course opens them, while the sky turns from dawn to night (`src/features/world/crossing`). Letters and panes are drawn by small shaders that bend the sky behind them. Everything in it is also in the lists below, so nobody needs 3D, a mouse or movement to reach a place.

## Lessons

- One thing on screen at a time. Enter moves on, number keys choose.
- The strip's tilde has seven slices: the parts of the hour.
- Feedback is a wash of colour, a word and a reason. Never a sound or a score.
- A word you tap opens its note under the sentence, so the sentence stays readable.

## Maps, places and cards

- The course's tilde crosses the Atlantic from Mexico City to Madrid, one slice a day. A country wears its phase's pigment, pale until you reach it.
- Places are flat shapes in the six pigments, in 2D and 3D alike. Dots mark what can be pressed and stay at least 24px apart. On a phone the picture stays large and slides sideways.
- A conversation is set like a play: who speaks on the left, what they say beside it.
- A word card is plain until you own it. Then it fills with its phase's sky.

## Points, badges and ideas

The level is a Spanish number word, and says it counts work, not ability. A badge names something you did. Ideas for the day are a short list that never says what you skipped. Nothing celebrates, counts down or can be lost.

## Charts

One accent series and at most one grey one for comparison. Each chart has a readout for pointer and arrow keys, and the same numbers as a table. A bar is grey until there are eight answers behind it.

## Words

Plain verbs, sentence case. A button says what happens. A figure without enough evidence says so instead of showing a number. Missing days is never mentioned as a failure.
