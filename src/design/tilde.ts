/** The shape of a tilde drawn with a broad pen, as SVG paths. */

export const TILDE = { width: 1000, height: 250 };
const AMPLITUDE = 72;
const NIB_ANGLE = (42 * Math.PI) / 180;
const NIB = 74;
const THINNEST = 13;
const STEPS = 240;

interface Point { x: number; y: number }

/** The path the middle of the pen follows: up over a crest, down through a trough, and out. */
function centre(t: number): Point & { angle: number } {
  const from = -0.07;
  const turn = 2 * Math.PI * (from + t * (1 - 2 * from));
  const x = 30 + t * (TILDE.width - 60);
  const y = TILDE.height / 2 - AMPLITUDE * Math.sin(turn);
  const slope = (AMPLITUDE * Math.cos(turn) * 2 * Math.PI * (1 - 2 * from)) / (TILDE.width - 60);
  return { x, y, angle: Math.atan(slope) };
}

/** A broad pen is thin when it moves along its own edge and full when it moves across it. */
const thickness = (angle: number) => THINNEST + NIB * Math.abs(Math.sin(angle - NIB_ANGLE));

// Distance travelled, so that slices are the same length wherever they fall.
const travelled = [0];
for (let i = 1; i <= STEPS; i++) {
  const a = centre((i - 1) / STEPS), b = centre(i / STEPS);
  travelled.push(travelled[i - 1]! + Math.hypot(b.x - a.x, b.y - a.y));
}
const LENGTH = travelled[STEPS]!;

function at(distance: number) {
  const i = Math.max(1, travelled.findIndex((d) => d >= distance));
  const before = travelled[i - 1]!, after = travelled[i]!;
  return centre((i - 1 + (distance - before) / (after - before)) / STEPS);
}

/** The outline of the stroke between two fractions of its length. `swell` makes it fuller. */
export function stroke(from: number, to: number, swell = 1): string {
  const steps = Math.max(2, Math.ceil((to - from) * 80));
  const above: string[] = [], below: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const { x, y, angle } = at((from + ((to - from) * i) / steps) * LENGTH);
    const half = (thickness(angle) * swell) / 2;
    const dx = Math.sin(angle) * half, dy = Math.cos(angle) * half;
    above.push(`${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}`);
    below.unshift(`${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`);
  }
  return `M${above.join('L')}L${below.join('L')}Z`;
}

/** The stroke cut into equal slices with a hairline between them. */
export function slices(count: number, gap = 0.006): string[] {
  return Array.from({ length: count }, (_, i) => stroke(i / count + (i ? gap / 2 : 0), (i + 1) / count - (i < count - 1 ? gap / 2 : 0)));
}

/** The middle of one slice, and how far the stroke reaches above it. For placing a label. */
export function sliceTop(index: number, count: number): Point {
  const { x, y, angle } = at(((index + 0.5) / count) * LENGTH);
  return { x, y: y - thickness(angle) / 2 };
}
