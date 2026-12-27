import { BoxGeometry, CanvasTexture, ConeGeometry, CylinderGeometry, SphereGeometry, SRGBColorSpace } from 'three';
import { useMemo, type ReactNode } from 'react';

/** The simple shapes everything in the 3D places is made of. Each shape is made once and stretched to fit. */

export type Point = [number, number, number];
const BOX = new BoxGeometry(1, 1, 1), BALL = new SphereGeometry(0.5, 20, 14), ROUND = new CylinderGeometry(0.5, 0.5, 1, 28), CONE = new ConeGeometry(0.5, 1, 18);

interface Solid { at: Point; size: Point; color: string; turn?: Point; /** 1 is solid, less lets you see through. */ opacity?: number; /** Shines by itself. */ glow?: boolean; flat?: boolean }
const make = (geometry: BoxGeometry) => function Shape({ at, size, color, turn = [0, 0, 0], opacity = 1, glow = false, flat = false }: Solid) {
  const solid = opacity === 1 && !glow;
  return (
    <mesh geometry={geometry} position={at} scale={size} rotation={turn} castShadow={solid && !flat} receiveShadow={solid}>
      {glow ? <meshBasicMaterial color={color} /> : <meshStandardMaterial color={color} roughness={0.85} transparent={opacity < 1} opacity={opacity} depthWrite={opacity === 1} />}
    </mesh>
  );
};
export const Box = make(BOX);
export const Ball = make(BALL as unknown as BoxGeometry);
export const Round = make(ROUND as unknown as BoxGeometry);
export const Cone = make(CONE as unknown as BoxGeometry);

/** A bent rod: handles, tails, arcs. */
export const Ring = ({ at, r, thick, color, turn = [0, 0, 0], arc = Math.PI * 2 }: { at: Point; r: number; thick: number; color: string; turn?: Point; arc?: number }) => (
  <mesh position={at} rotation={turn} castShadow><torusGeometry args={[r, thick, 10, 28, arc]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
);

/** Words painted on a board. */
export function Board({ at, size, turn = [0, 0, 0], ground, ink, lines, font = 'Alegreya, Georgia, serif' }: { at: Point; size: [number, number]; turn?: Point; ground: string; ink: string; lines: string[]; font?: string }) {
  const text = lines.join('\n');
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = Math.round((512 * size[1]) / size[0]);
    const c = canvas.getContext('2d')!;
    c.fillStyle = ground;
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = ink;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const rows = text.split('\n');
    const step = canvas.height / (rows.length + 0.5);
    rows.forEach((row, i) => {
      let height = step * (i === 0 && rows.length > 1 ? 0.95 : 0.78);
      c.font = `700 ${height}px ${font}`;
      height *= Math.min(1, 460 / c.measureText(row).width);
      c.font = `700 ${height}px ${font}`;
      c.fillText(row, 256, step * (i + 0.75));
    });
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }, [text, ground, ink, font, size[0], size[1]]);
  return <mesh position={at} rotation={turn}><planeGeometry args={size} /><meshStandardMaterial map={map} roughness={0.9} /></mesh>;
}

/** The same scatter every time, so the still pictures match. */
export const scatter = (seed: number) => { const x = Math.sin(seed * 127.1) * 43758.5453; return x - Math.floor(x); };

export const Many = ({ count, children }: { count: number; children: (i: number, rnd: (salt: number) => number) => ReactNode }) => (
  <>{Array.from({ length: count }, (_, i) => children(i, (salt) => scatter(i * 7.3 + salt * 3.1 + 1)))}</>
);
