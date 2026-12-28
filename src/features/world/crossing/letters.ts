import { ExtrudeGeometry, Path, Shape, Vector2, type BufferGeometry } from 'three';
import { stroke } from '../../../design/tilde.ts';

/** The letters of ESPAÑOL as solid shapes, drawn here so that no 3D font is needed. Each stands 1 high, on the line. */
const W = 0.25, H = 1;
const poly = (points: number[][]) => new Shape(points.map(([x, y]) => new Vector2(x, y)));

/** A line of even thickness along a path, for the curves of S. */
function ribbon(centre: Vector2[], half: number): Shape {
  const left: Vector2[] = [], right: Vector2[] = [];
  centre.forEach((p, i) => {
    const a = centre[Math.max(0, i - 1)]!, b = centre[Math.min(centre.length - 1, i + 1)]!;
    const n = new Vector2(-(b.y - a.y), b.x - a.x).normalize().multiplyScalar(half);
    left.push(p.clone().add(n));
    right.unshift(p.clone().sub(n));
  });
  return new Shape([...left, ...right]);
}
const arc = (x: number, y: number, rx: number, ry: number, from: number, to: number) => Array.from({ length: 27 }, (_, i) => { const a = ((from + ((to - from) * i) / 26) * Math.PI) / 180; return new Vector2(x + rx * Math.cos(a), y + ry * Math.sin(a)); });

function drawn(letter: string): { shapes: Shape[]; width: number } {
  switch (letter) {
    case 'E': return { width: 0.68, shapes: [poly([[0, 0], [0.68, 0], [0.68, W], [W, W], [W, 0.385], [0.6, 0.385], [0.6, 0.615], [W, 0.615], [W, H - W], [0.68, H - W], [0.68, H], [0, H]])] };
    case 'L': return { width: 0.64, shapes: [poly([[0, 0], [0.64, 0], [0.64, W], [W, W], [W, H], [0, H]])] };
    case 'S': return { width: 0.74, shapes: [ribbon([...arc(0.37, 0.715, 0.245, 0.165, 28, 262), ...arc(0.37, 0.285, 0.245, 0.165, 82, -152)], 0.122)] };
    case 'P': {
      const s = new Shape();
      s.moveTo(0, 0); s.lineTo(W, 0); s.lineTo(W, 0.33); s.lineTo(0.42, 0.33); s.absarc(0.42, 0.665, 0.335, -Math.PI / 2, Math.PI / 2, false); s.lineTo(0, H); s.closePath();
      const hole = new Path();
      hole.moveTo(W, 0.565); hole.lineTo(W, 0.765); hole.lineTo(0.41, 0.765); hole.absarc(0.41, 0.665, 0.1, Math.PI / 2, -Math.PI / 2, true); hole.closePath();
      s.holes.push(hole);
      return { width: 0.755, shapes: [s] };
    }
    case 'A': {
      const s = poly([[0, 0], [0.265, 0], [0.32, 0.18], [0.56, 0.18], [0.615, 0], [0.88, 0], [0.585, H], [0.295, H]]);
      s.holes.push(new Path([[0.378, 0.385], [0.502, 0.385], [0.44, 0.63]].map(([x, y]) => new Vector2(x, y))));
      return { width: 0.88, shapes: [s] };
    }
    case 'O': {
      const s = new Shape();
      s.absellipse(0.43, 0.5, 0.43, 0.515, 0, Math.PI * 2, false);
      const hole = new Path();
      hole.absellipse(0.43, 0.5, 0.17, 0.255, 0, Math.PI * 2, true);
      s.holes.push(hole);
      return { width: 0.86, shapes: [s] };
    }
    default: {
      // Ñ wears the course's own tilde.
      const points = [...stroke(0, 1, 1.75).matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => new Vector2(0.03 + (Number(m[1]) / 1000) * 0.76, 1.26 - (Number(m[2]) / 1000) * 0.76));
      return { width: 0.82, shapes: [poly([[0, 0], [W, 0], [W, 0.56], [0.55, 0], [0.82, 0], [0.82, H], [0.57, H], [0.57, 0.44], [0.27, H], [0, H]]), new Shape(points)] };
    }
  }
}

export function letterGeometry(letter: string): BufferGeometry {
  const { shapes, width } = drawn(letter);
  const g = new ExtrudeGeometry(shapes, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.04, bevelOffset: -0.02, bevelSegments: 5, curveSegments: 26 });
  g.translate(-width / 2, -0.5, -0.1);
  return g;
}
