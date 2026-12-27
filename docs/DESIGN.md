# ESPAÑOL design notes

The direction was approved in [the build plan](ARCHITECTURE.md#10-visual-design). This is how it is carried out.

## One idea

**The tilde is the route.** It is drawn as a broad pen would draw it, thin at the ends and full in the middle, and cut into 20 slices: one for each day of a phase. It sits over the day's Spanish title the way it sits over an ñ. Everything else on the page stays quiet.

## Colour

Each phase has a pigment from the Spanish-speaking world. It is used as a **field**, a full area of colour behind the title, not as a small accent. The field tells you where you are before you read anything.

| Token | Role |
|---|---|
| `ground`, `raised`, `line` | Charcoal page, inset areas, rules |
| `ink`, `soft` | Main text, supporting text |
| `field`, `on-field`, `on-field-soft` | The phase pigment and the text on it |
| `accent` | The pigment, adjusted so small text and marks stay readable on `ground` |
| `swatch` | The pigment as a solid shape on `ground`, such as the whole route |
| `good`, `bad` | Answer feedback only. Always paired with a word or icon |

Setting `data-phase="1"` to `"6"` on any element changes the pigment inside it. A test checks that every text and background pair has enough contrast, in both themes.

## Type

| Face | Job |
|---|---|
| **Alegreya** | Everything in Spanish. Use `<Es>`, which also sets `lang="es"` for screen readers |
| **Archivo** | Everything in English, slightly widened for headings |
| **Gentium Plus** | IPA only |

Alegreya looks smaller than Archivo at the same size, so `<Es>` sets it 12% larger.

## Layout and shape

- Left aligned, one main column, at most about 70 characters a line.
- Lists and rules before boxes. A box means "this can be operated" or "this is a separate object".
- 4px corners on controls. No shadows, no gradients behind text.
- A bottom bar on phones and a rail from 768px.

## Lessons

- One thing on screen at a time, with the action bar fixed at the bottom. Enter moves on, number keys choose.
- The field shrinks to a strip, and its tilde has seven slices: the parts of the hour.
- Feedback is a coloured rule, a word and a reason. Never a sound, a score or an animation.
- A word you tap opens its note under the sentence, so the sentence stays readable.

## The world

- The course's tilde crosses the Atlantic from Mexico City to Madrid, one slice a day. A country wears its phase's pigment, pale until you reach it.
- Pictures are flat shapes in the six pigments, in 2D and 3D alike. The light is warm.
- Dots mark what can be pressed. They keep their size at every scale and stay at least 24px apart. On a phone the picture stays large and slides sideways.
- Glass is used only over the map and the places, for the one line that belongs to what you're pointing at.
- A conversation is set like a play: who speaks on the left, what they say beside it.
- A word card is plain until you own it. Then it fills with its phase's pigment.

## Points, badges and ideas

The level is a Spanish number word, and says it counts work, not ability. A badge names something you did. Ideas for the day are a short list that never says what you skipped. Nothing celebrates, counts down or can be lost.

## Charts

One accent series and at most one grey one for comparison. Each chart has a readout for pointer and arrow keys, and the same numbers as a table. A bar is grey until there are eight answers behind it.

## Motion

One set piece: the tilde is drawn when a page with a new route opens. Other motion only answers something you did. With reduced motion on, everything appears at once.

## Words

Plain verbs, sentence case. A button says what happens. A figure without enough evidence says so instead of showing a number. Missing days is never mentioned as a failure.
