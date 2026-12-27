import { DoubleSide, Shape } from 'three';
import { useMemo } from 'react';
import { P } from './ink.ts';
import { Ball, Board, Box, Cone, Many, Ring, Round, scatter, type Point } from './solids.tsx';

/** A slatted crate, tipped towards you, with whatever is for sale piled in it. */
function Crate({ x, price, count, item }: { x: number; price: string; count: number; item: (i: number, at: Point, r: (salt: number) => number) => React.ReactNode }) {
  return (
    <group position={[x, 0.95, 0.95]} rotation={[0.3, 0, 0]}>
      <Box at={[0, -0.02, 0]} size={[0.8, 0.04, 0.72]} color={P.woodDeep} />
      <Box at={[0, 0.08, 0.35]} size={[0.8, 0.2, 0.035]} color={P.woodLight} /><Box at={[0, 0.08, -0.35]} size={[0.8, 0.2, 0.035]} color={P.woodLight} /><Box at={[-0.39, 0.08, 0]} size={[0.035, 0.2, 0.72]} color={P.wood} /><Box at={[0.39, 0.08, 0]} size={[0.035, 0.2, 0.72]} color={P.wood} />
      <Many count={count}>{(i, r) => {
        const top = i >= count * 0.68, across = top ? 0.42 : 0.6, deep = top ? 0.34 : 0.54;
        // Rows with a little disorder look stacked by hand.
        const cols = top ? 3 : 5, row = Math.floor((top ? i - Math.ceil(count * 0.68) : i) / cols), col = (top ? i - Math.ceil(count * 0.68) : i) % cols, rows = Math.max(2, Math.ceil((top ? count * 0.32 : count * 0.68) / cols));
        return item(i, [(col / (cols - 1) - 0.5) * across + (r(1) - 0.5) * 0.05, (top ? 0.24 : 0.12) + r(3) * 0.02, (row / (rows - 1) - 0.5) * deep + (r(2) - 0.5) * 0.05], r);
      }}</Many>
      <Board at={[0.02, 0.09, 0.372]} size={[0.36, 0.2]} ground={P.marigoldLight} ink={P.brickDeep} lines={[price]} />
    </group>
  );
}

const COLOURS = [P.cochinealLight, P.marigold, P.verdigrisLight, P.indigoLight, P.brickLight];

/** Cut-paper flags: a zigzag edge below, and a pattern of holes. */
function Flags({ from, to, count, sag }: { from: Point; to: Point; count: number; sag: number }) {
  const shape = useMemo(() => {
    const s = new Shape();
    s.moveTo(-0.17, 0); s.lineTo(0.17, 0); s.lineTo(0.17, -0.3);
    for (let i = 0; i < 4; i++) { s.lineTo(0.17 - (i + 0.5) * 0.085, -0.36); s.lineTo(0.17 - (i + 1) * 0.085, -0.3); }
    s.closePath();
    const hole = (x: number, y: number, r: number) => { const h = new Shape(); h.moveTo(x, y + r); h.lineTo(x + r, y); h.lineTo(x, y - r); h.lineTo(x - r, y); h.closePath(); s.holes.push(h); };
    hole(0, -0.16, 0.07); for (const [x, y] of [[-0.11, -0.07], [0.11, -0.07], [-0.11, -0.25], [0.11, -0.25]] as const) hole(x, y, 0.028);
    return s;
  }, []);
  const at = (t: number): Point => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - sag * 4 * t * (1 - t), from[2] + (to[2] - from[2]) * t];
  return (
    <>
      {Array.from({ length: count }, (_, i) => { const [x, y, z] = at((i + 0.5) / count); return <mesh key={i} position={[x, y, z]} rotation={[0.08 * scatter(i), 0.12 * (scatter(i + 9) - 0.5), 0]}><shapeGeometry args={[shape]} /><meshStandardMaterial color={COLOURS[i % 5]!} side={DoubleSide} roughness={0.9} /></mesh>; })}
      <Many count={count}>{(i) => { const a = at(i / count), b = at((i + 1) / count); return <Box key={i} at={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]]} size={[Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.01, 0.012, 0.012]} turn={[0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]} color={P.paper} flat />; }}</Many>
    </>
  );
}

const Pineapple = ({ at }: { at: Point }) => (
  <group position={at}><Ball at={[0, 0.2, 0]} size={[0.3, 0.44, 0.3]} color={P.marigoldDeep} /><Many count={24}>{(i) => { const row = Math.floor(i / 8), a = (i % 8) * 0.785 + row * 0.39, y = 0.1 + row * 0.1, r = Math.sqrt(Math.max(0, 1 - ((y - 0.2) / 0.22) ** 2)) * 0.15; return <Ball key={i} at={[Math.sin(a) * r, y, Math.cos(a) * r]} size={[0.05, 0.05, 0.05]} color={P.marigold} />; }}</Many>
    <Many count={9}>{(i) => <group key={i} position={[0, 0.4, 0]} rotation={[0, i * 0.8, 0]}><group rotation={[0, 0, i < 4 ? 0.2 : 0.55]}><Cone at={[0, 0.13, 0]} size={[0.07, 0.3, 0.02]} color={i % 2 ? P.leaf : P.leafDeep} /></group></group>}</Many></group>
);

/** A Saturday morning at the fruit stall. */
export function Market() {
  return (
    <>
      <Box at={[0, -0.05, 0]} size={[16, 0.1, 9]} color="#8a7f75" flat />
      <Many count={36}>{(i) => <Box key={i} at={[-5.4 + (i % 12) * 0.98, 0.003, 0.2 + Math.floor(i / 12) * 0.98]} size={[0.95, 0.01, 0.95]} color={(i + Math.floor(i / 12)) % 2 ? '#9a8f84' : '#a89d91'} flat />}</Many>

      {/* The hall behind: tall arches with daylight in them, and other stalls */}
      <Box at={[0, 2.6, -3.6]} size={[16, 5.4, 0.1]} color={P.verdigris} flat />
      {[-4.6, -1.6, 1.4, 4.4].map((x) => <group key={x}><Box at={[x, 2.3, -3.53]} size={[1.7, 2.2, 0.04]} color="#b9dbe8" glow /><Round at={[x, 3.4, -3.53]} size={[1.7, 0.04, 1.7]} turn={[Math.PI / 2, 0, 0]} color="#b9dbe8" glow /><Box at={[x, 2.8, -3.5]} size={[0.06, 3, 0.05]} color={P.verdigrisDeep} flat /></group>)}
      {([[-4, P.indigo, P.marigold], [-1.4, P.brick, P.paper], [1.6, P.cochineal, P.marigoldLight], [4.3, P.indigoLight, P.brickLight]] as const).map(([x, body, roof]) => <group key={x}><Box at={[x, 0.65, -2.7]} size={[2.1, 1.3, 0.7]} color={body} /><Box at={[x, 2.3, -2.6]} size={[2.3, 0.08, 1.1]} color={roof} turn={[0.25, 0, 0]} /><Many count={9}>{(i, r) => <Ball key={i} at={[x - 0.8 + i * 0.2, 1.4, -2.45]} size={[0.2, 0.2, 0.2]} color={COLOURS[Math.floor(r(1) * 5)]!} />}</Many></group>)}

      {/* The stall */}
      <Box at={[0, 0.42, 0.9]} size={[5.3, 0.8, 0.86]} color={P.brick} /><Many count={13}>{(i) => <Box key={i} at={[-2.44 + i * 0.407, 0.42, 1.34]} size={[0.2, 0.8, 0.02]} color={P.marigold} flat />}</Many>
      <Box at={[0, 0.7, -0.15]} size={[5.5, 1.4, 0.7]} color={P.wood} /><Box at={[0, 1.42, -0.12]} size={[5.6, 0.06, 0.8]} color={P.woodLight} />

      <Crate x={-2.15} price="$45" count={18} item={(i, at, r) => <Ball key={i} at={at} size={[0.13, 0.18, 0.13]} turn={[1.2, r(4) * 6, 0]} color={i % 3 ? '#35512a' : '#28401f'} />} />
      <Crate x={-1.3} price="$38" count={18} item={(i, at, r) => <Ball key={i} at={at} size={[0.14, 0.19, 0.13]} turn={[1.1, r(4) * 6, 0]} color={i % 3 ? P.marigold : P.marigoldLight} />} />
      <Crate x={-0.45} price="$25" count={22} item={(i, at) => <group key={i}><Ball at={at} size={[0.16, 0.14, 0.16]} color={i % 4 ? '#d32f22' : '#e4513c'} /><Ball at={[at[0], at[1] + 0.066, at[2]]} size={[0.05, 0.02, 0.05]} color={P.leaf} /></group>} />
      <Crate x={0.4} price="$30" count={30} item={(i, at) => <Ball key={i} at={at} size={[0.115, 0.105, 0.115]} color={i % 3 ? '#7fb53a' : '#69a02d'} />} />
      <Crate x={1.25} price="$20" count={20} item={(i, at) => <Ball key={i} at={at} size={[0.17, 0.165, 0.17]} color={i % 3 ? '#f58a1f' : '#ff9d3c'} />} />
      <Crate x={2.1} price="$60" count={34} item={(i, at, r) => <group key={i} position={at} rotation={[1.45, 0, r(4) * 6]}><Cone at={[0, 0, 0]} size={[0.055, 0.24, 0.055]} color={i % 5 ? '#c21f1f' : '#2f7a35'} /><Box at={[0, -0.14, 0]} size={[0.015, 0.06, 0.015]} color={P.leafDeep} /></group>} />

      {/* The shelf behind */}
      <Pineapple at={[-2.1, 1.45, -0.12]} /><Pineapple at={[-1.72, 1.45, -0.05]} /><Pineapple at={[-1.36, 1.45, -0.15]} />
      {[-0.72, -0.4, -0.08].map((x, b) => <group key={x} position={[x, 1.52, -0.08]}><Many count={6}>{(i) => <Ring key={i} at={[(i - 2.5) * 0.05, 0.03 * (i % 2), 0]} r={0.17} thick={0.034} arc={2} turn={[0.2, Math.PI / 2 + (i - 2.5) * 0.12, 0.5]} color={(i + b) % 3 ? '#a9c23f' : '#c7cc4a'} />}</Many><Round at={[0, 0.17, 0.06]} size={[0.08, 0.06, 0.08]} color={P.leafDeep} /></group>)}
      <group position={[0.72, 1.64, -0.18]}><Ball at={[0, 0, 0]} size={[0.6, 0.4, 0.42]} color={P.leafDeep} /><Many count={6}>{(i) => <Ring key={i} at={[0, 0, 0]} r={0.206} thick={0.012} color="#8fb65a" turn={[0, Math.PI / 2, 0]} arc={0.01 + i * 0} />}</Many></group>
      <group position={[1.2, 1.63, 0.02]} rotation={[0, -0.25, 0]}><Ball at={[0, 0, -0.08]} size={[0.42, 0.42, 0.3]} color={P.leafDeep} /><Round at={[0, 0, 0.03]} size={[0.42, 0.03, 0.42]} turn={[Math.PI / 2, 0, 0]} color="#dff0c4" /><Round at={[0, 0, 0.05]} size={[0.37, 0.03, 0.37]} turn={[Math.PI / 2, 0, 0]} color="#e23b3b" /><Many count={9}>{(i) => <Ball key={i} at={[Math.sin(i * 0.7) * 0.11, Math.cos(i * 0.7) * 0.11, 0.068]} size={[0.018, 0.03, 0.01]} color={P.ink} />}</Many></group>

      {/* Scales */}
      <Box at={[2.35, 1.54, -0.05]} size={[0.5, 0.18, 0.4]} color={P.slate} /><Box at={[2.35, 1.72, -0.05]} size={[0.1, 0.2, 0.1]} color={P.slate} /><Round at={[2.35, 2.02, -0.02]} size={[0.44, 0.1, 0.44]} turn={[Math.PI / 2, 0, 0]} color={P.brickLight} /><Round at={[2.35, 2.02, 0.04]} size={[0.37, 0.02, 0.37]} turn={[Math.PI / 2, 0, 0]} color={P.paper} /><Box at={[2.39, 2.06, 0.055]} size={[0.018, 0.15, 0.01]} turn={[0, 0, -0.7]} color={P.cochineal} /><Round at={[2.35, 2.32, -0.02]} size={[0.56, 0.05, 0.4]} color={P.silver} />

      {/* Awning, striped */}
      <Many count={12}>{(i) => { const x = -1.7 + i * 0.42, color = i % 2 ? P.paper : '#c8202f'; return <group key={i}><Box at={[x, 2.98, 0.62]} size={[0.42, 0.03, 1.35]} turn={[0.3, 0, 0]} color={color} /><Box at={[x, 2.7, 1.27]} size={[0.42, 0.17, 0.02]} color={color} /><Round at={[x, 2.62, 1.27]} size={[0.42, 0.02, 0.2]} turn={[Math.PI / 2, 0, 0]} color={color} /></group>; }}</Many>
      {[-1.9, 2.95].map((x) => <Box key={x} at={[x, 1.45, 1.2]} size={[0.06, 2.9, 0.06]} color={P.woodDeep} />)}<Box at={[-2.6, 3.78, 0.2]} size={[1.6, 0.06, 0.06]} color={P.woodDeep} />

      {/* Piñata: a star with seven points */}
      <Box at={[-2.6, 3.5, 0.2]} size={[0.015, 0.55, 0.015]} color={P.paper} flat />
      <group position={[-2.6, 2.98, 0.2]}><Ball at={[0, 0, 0]} size={[0.48, 0.48, 0.48]} color={P.cochinealLight} /><Ball at={[0, 0, 0]} size={[0.5, 0.2, 0.5]} color={P.marigold} />
        {([[0, 0], [1.05, 0], [2.1, 0], [3.14, 0], [4.19, 0], [5.24, 0]] as const).map(([a], i) => <group key={i} rotation={[0, 0, a]}><Cone at={[0, 0.38, 0]} size={[0.2, 0.36, 0.2]} color={COLOURS[(i + 1) % 5]!} /><Many count={3}>{(j) => <Ball key={j} at={[(j - 1) * 0.03, 0.6, 0]} size={[0.03, 0.12, 0.03]} color={COLOURS[(i + j) % 5]!} />}</Many></group>)}
        <group rotation={[Math.PI / 2, 0, 0]}><Cone at={[0, 0.36, 0]} size={[0.2, 0.34, 0.2]} color={P.verdigrisLight} /></group></group>

      <Flags from={[-3.9, 4, 0.5]} to={[4.1, 4, 0.5]} count={19} sag={0.3} /><Flags from={[-4.6, 4.2, -1.6]} to={[4.8, 4.2, -1.6]} count={20} sag={0.4} />

      {/* Flowers, red and white */}
      {([[3.35, 0.95], [3.78, 0.8]] as const).map(([x, z], b) => <group key={x} position={[x, 0, z]}><Round at={[0, 0.3, 0]} size={[0.36, 0.6, 0.36]} color={b ? P.indigoLight : P.verdigrisLight} /><Many count={13}>{(i, r) => { const a = i * 2.4, d = 0.05 + (i / 13) * 0.19; return <group key={i}><Box at={[Math.sin(a) * d * 0.7, 0.72, Math.cos(a) * d * 0.7]} size={[0.015, 0.36, 0.015]} color={P.leaf} /><Ball at={[Math.sin(a) * d, 0.92 + r(1) * 0.16 - d * 0.4, Math.cos(a) * d]} size={[0.16, 0.13, 0.16]} color={(i + b) % 2 ? P.paper : '#d0182e'} /></group>; }}</Many></group>)}

      {/* Your basket */}
      <group position={[-3.35, 0, 1.35]}><Round at={[0, 0.2, 0]} size={[0.66, 0.4, 0.5]} color={P.woodLight} />{[0.08, 0.2, 0.32].map((y) => <Round key={y} at={[0, y, 0]} size={[0.68, 0.03, 0.52]} color={P.wood} />)}<Round at={[0, 0.405, 0]} size={[0.6, 0.02, 0.45]} color={P.woodDeep} /><Ring at={[0, 0.4, 0]} r={0.3} thick={0.026} color={P.wood} arc={Math.PI} />
        <Ball at={[-0.13, 0.46, 0.05]} size={[0.18, 0.17, 0.18]} color="#f58a1f" /><Ball at={[0.1, 0.46, 0.08]} size={[0.17, 0.15, 0.17]} color="#d32f22" /><Ball at={[0.02, 0.47, -0.1]} size={[0.15, 0.2, 0.15]} turn={[1.2, 0, 0]} color="#35512a" /></group>
    </>
  );
}
