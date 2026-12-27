import { Path, Shape, Vector2 } from 'three';
import { P } from './ink.ts';
import { Ball, Board, Box, Cone, Many, Ring, Round, type Point } from './solids.tsx';

const HALF = Math.PI / 2;
/** The left wall, seen from inside the room, with room for the door and a hole for the window. One piece, so no light shows through a seam. */
const WALL = new Shape([[-4, 0], [1.15, 0], [1.15, 2.35], [1.95, 2.35], [1.95, 0], [2.4, 0], [2.4, 4.8], [-4, 4.8]].map(([x, y]) => new Vector2(x, y)));
WALL.holes.push(new Path([[-1.15, 1.1], [0.55, 1.1], [0.55, 2.8], [-1.15, 2.8]].map(([x, y]) => new Vector2(x, y))));

function Chair({ at, turn }: { at: Point; turn: number }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Box at={[0, 0.47, 0]} size={[0.46, 0.06, 0.46]} color={P.verdigrisLight} />
      {[[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].map(([x, z]) => <Box key={`${x} ${z}`} at={[x!, 0.23, z!]} size={[0.05, 0.46, 0.05]} color={P.verdigris} />)}
      <Box at={[-0.19, 0.75, -0.2]} size={[0.05, 0.56, 0.05]} color={P.verdigris} /><Box at={[0.19, 0.75, -0.2]} size={[0.05, 0.56, 0.05]} color={P.verdigris} />
      <Box at={[0, 0.94, -0.2]} size={[0.44, 0.13, 0.05]} color={P.verdigrisLight} /><Box at={[0, 0.72, -0.2]} size={[0.36, 0.07, 0.04]} color={P.verdigrisLight} />
    </group>
  );
}

const Lamp = ({ at }: { at: Point }) => (
  <group position={at}>
    <Box at={[0, 0.5, 0]} size={[0.02, 0.8, 0.02]} color={P.ink} flat /><Cone at={[0, 0.04, 0]} size={[0.52, 0.3, 0.52]} color={P.marigold} /><Ball at={[0, -0.12, 0]} size={[0.16, 0.16, 0.16]} color="#fff2c9" glow />
    <pointLight position={[0, -0.25, 0]} intensity={1.4} distance={4} color="#ffd98a" />
  </group>
);

/** Café Luna just after opening. */
export function Cafe() {
  return (
    <>
      {/* Tiled floor */}
      <Box at={[0.5, -0.05, 0.8]} size={[7.2, 0.1, 6.6]} color={P.paperDeep} flat />
      <Many count={99}>{(i) => { const x = i % 11, z = Math.floor(i / 11); return (x + z) % 2 ? null : <Box key={i} at={[-2.72 + x * 0.6, 0.004, -2.1 + z * 0.6]} size={[0.59, 0.01, 0.59]} color={P.brick} flat />; }}</Many>

      {/* Walls: painted halfway up, as cafés do */}
      <Box at={[0.6, 2.4, -2.45]} size={[7.2, 4.8, 0.1]} color="#f2d9ae" flat /><Box at={[0.6, 0.6, -2.39]} size={[7.2, 1.2, 0.03]} color={P.indigo} flat /><Box at={[0.6, 1.22, -2.37]} size={[7.2, 0.05, 0.05]} color={P.marigold} flat />
      <mesh position={[-3, 0, 0]} rotation={[0, HALF, 0]} receiveShadow><shapeGeometry args={[WALL]} /><meshStandardMaterial color="#e9cb98" roughness={0.85} /></mesh>
      <Box at={[-2.99, 0.55, 1.425]} size={[0.03, 1.1, 5.15]} color={P.indigo} flat /><Box at={[-2.99, 0.6, -2.175]} size={[0.03, 1.2, 0.45]} color={P.indigo} flat />
      {/* The street outside */}
      <Box at={[-4.6, 1.7, -0.2]} size={[0.1, 4.6, 7]} color="#a9d3ec" glow /><Box at={[-4.5, 0.75, 0.9]} size={[0.1, 2.4, 2]} color={P.cochinealLight} glow /><Box at={[-4.5, 0.95, -1.5]} size={[0.1, 2.3, 1.9]} color={P.marigoldLight} glow />
      {/* Window */}
      {[-0.55, 0.3, 1.15].map((z) => <Box key={z} at={[-3, 1.95, z]} size={[0.12, 1.76, 0.07]} color={P.paper} />)}{[1.1, 2.8].map((y) => <Box key={y} at={[-3, y, 0.3]} size={[0.14, 0.07, 1.76]} color={P.paper} />)}
      <Box at={[-2.9, 1.08, 0.3]} size={[0.3, 0.05, 1.86]} color={P.paper} />
      {/* Door, open */}
      <group position={[-2.98, 0, -1.15]} rotation={[0, -1.05, 0]}><Box at={[0, 1.15, -0.4]} size={[0.06, 2.3, 0.78]} color={P.verdigris} /><Box at={[0.02, 1.62, -0.4]} size={[0.06, 0.95, 0.52]} color="#bfe0ef" glow /><Box at={[0.03, 0.6, -0.4]} size={[0.05, 0.7, 0.5]} color={P.verdigrisLight} /><Ball at={[0.07, 1.05, -0.7]} size={[0.08, 0.08, 0.08]} color={P.marigold} /></group>

      {/* The counter */}
      <Box at={[1.35, 0.52, -1.55]} size={[3.5, 1.04, 0.72]} color={P.verdigris} /><Box at={[1.35, 1.08, -1.52]} size={[3.66, 0.08, 0.86]} color={P.woodDeep} />
      <Many count={10}>{(i) => <Box key={i} at={[-0.22 + i * 0.35, 0.55, -1.18]} size={[0.3, 0.72, 0.03]} color={i % 2 ? P.verdigrisLight : P.verdigrisDeep} />}</Many>

      {/* Till */}
      <Box at={[0.15, 1.22, -1.45]} size={[0.5, 0.2, 0.42]} color={P.cochineal} /><Box at={[0.15, 1.42, -1.55]} size={[0.44, 0.24, 0.16]} color={P.cochinealLight} turn={[-0.3, 0, 0]} />
      <Board at={[0.15, 1.45, -1.455]} size={[0.32, 0.13]} turn={[-0.3, 0, 0]} ground={P.ink} ink="#8ff0b4" lines={['$ 35.00']} />
      <Many count={8}>{(i) => <Box key={i} at={[0.02 + (i % 4) * 0.09, 1.33, -1.32 + Math.floor(i / 4) * 0.08]} size={[0.06, 0.03, 0.05]} color={P.paper} />}</Many>

      {/* Coffee machine */}
      <Box at={[1.15, 1.42, -1.68]} size={[0.98, 0.56, 0.46]} color={P.silver} /><Box at={[1.15, 1.73, -1.68]} size={[1.06, 0.07, 0.54]} color={P.slate} /><Box at={[1.15, 1.16, -1.5]} size={[0.98, 0.07, 0.5]} color={P.slate} /><Box at={[1.15, 1.56, -1.44]} size={[0.98, 0.16, 0.03]} color={P.brickLight} />
      {[0.9, 1.4].map((x) => <group key={x}><Round at={[x, 1.4, -1.38]} size={[0.15, 0.08, 0.15]} color={P.ink} /><Box at={[x, 1.38, -1.24]} size={[0.045, 0.04, 0.22]} color={P.woodDeep} /><Round at={[x, 1.24, -1.36]} size={[0.11, 0.09, 0.11]} color={P.paper} /></group>)}
      <Many count={8}>{(i) => <Round key={i} at={[0.78 + (i % 4) * 0.25, 1.82, -1.78 + Math.floor(i / 4) * 0.2]} size={[0.14, 0.11, 0.14]} color={i % 3 ? P.paper : P.indigoLight} />}</Many>

      {/* Sweet bread under glass */}
      <Box at={[2.45, 1.16, -1.45]} size={[0.98, 0.06, 0.56]} color={P.wood} /><Box at={[2.45, 1.4, -1.45]} size={[0.96, 0.03, 0.5]} color={P.paper} opacity={0.6} />
      <Many count={10}>{(i, r) => {
        const x = 2.1 + (i % 5) * 0.175, y = i < 5 ? 1.24 : 1.47, color = [P.marigoldLight, '#f0a6b8', '#7a4a2a'][Math.floor(r(1) * 3)]!;
        return <group key={i}><Ball at={[x, y, -1.4]} size={[0.17, 0.12, 0.2]} color={P.woodLight} /><Ball at={[x, y + 0.02, -1.4]} size={[0.15, 0.11, 0.17]} color={color} /></group>;
      }}</Many>
      <Box at={[2.45, 1.44, -1.45]} size={[1, 0.56, 0.58]} color="#d7eef5" opacity={0.2} /><Box at={[2.45, 1.735, -1.45]} size={[1.02, 0.03, 0.6]} color={P.wood} />

      {/* Shelf, bottles and the menu */}
      <Box at={[1.35, 1.86, -2.26]} size={[1.9, 0.05, 0.28]} color={P.wood} />
      {([[0.6, P.verdigrisLight], [0.8, P.cochineal], [1.02, P.marigoldDeep], [1.3, P.verdigris], [1.56, P.brickLight], [1.85, P.paper], [2.1, P.paper]] as const).map(([x, color]) => <group key={x}><Round at={[x, 2.04, -2.24]} size={[0.13, 0.32, 0.13]} color={color} /><Round at={[x, 2.24, -2.24]} size={[0.055, 0.14, 0.055]} color={color} /><Round at={[x, 2.32, -2.24]} size={[0.07, 0.04, 0.07]} color={P.indigoLight} /></group>)}
      <Box at={[2.35, 2.82, -2.37]} size={[1.5, 0.98, 0.05]} color={P.wood} /><Board at={[2.35, 2.82, -2.34]} size={[1.4, 0.88]} ground={P.ink} ink={P.paper} lines={['Menú', 'Café  35', 'Té  30', 'Jugo  40', 'Pan dulce  18']} />
      <Board at={[0.75, 2.98, -2.38]} size={[1.25, 0.42]} ground="#f2d9ae" ink={P.brick} lines={['Café Luna']} />

      {/* Clock: twenty-five to eight */}
      <Round at={[-0.6, 3.02, -2.36]} size={[0.62, 0.06, 0.62]} color={P.woodDeep} turn={[HALF, 0, 0]} /><Round at={[-0.6, 3.02, -2.33]} size={[0.53, 0.04, 0.53]} color={P.paper} turn={[HALF, 0, 0]} />
      <Many count={12}>{(i) => <Box key={i} at={[-0.6 + Math.sin((i * Math.PI) / 6) * 0.22, 3.02 + Math.cos((i * Math.PI) / 6) * 0.22, -2.305]} size={[0.02, i % 3 ? 0.03 : 0.06, 0.01]} color={P.ink} turn={[0, 0, (-i * Math.PI) / 6]} />}</Many>
      <group position={[-0.6, 3.02, -2.3]}><group rotation={[0, 0, (-7.58 * Math.PI) / 6]}><Box at={[0, 0.065, 0]} size={[0.035, 0.13, 0.012]} color={P.ink} /></group><group rotation={[0, 0, (-35 * Math.PI) / 30]}><Box at={[0, 0.1, 0.01]} size={[0.022, 0.2, 0.012]} color={P.brickLight} /></group></group>

      {/* Plant */}
      <Round at={[-1.5, 0.26, -2.02]} size={[0.44, 0.5, 0.44]} color={P.brickLight} /><Round at={[-1.5, 0.52, -2.02]} size={[0.5, 0.08, 0.5]} color={P.brick} />
      <Many count={13}>{(i, r) => { const a = i * 2.4, lean = 0.3 + r(2) * 0.6; return <group key={i} position={[-1.5, 0.52, -2.02]} rotation={[0, a, 0]}><group rotation={[0, 0, lean]}><Ball at={[0, 0.38 + r(3) * 0.16, 0]} size={[0.13, 0.78, 0.03]} color={i % 2 ? P.leaf : '#6b8f3f'} /></group></group>; }}</Many>

      {/* Table for two, with a cup and the sugar */}
      <Round at={[-1.1, 0.76, 1.3]} size={[1.15, 0.06, 1.15]} color={P.wood} /><Round at={[-1.1, 0.4, 1.3]} size={[0.1, 0.7, 0.1]} color={P.ink} /><Round at={[-1.1, 0.03, 1.3]} size={[0.6, 0.05, 0.6]} color={P.ink} />
      <Round at={[-1.02, 0.8, 1.28]} size={[0.34, 0.025, 0.34]} color={P.paper} /><Round at={[-1.02, 0.89, 1.28]} size={[0.2, 0.16, 0.2]} color={P.brickLight} /><Round at={[-1.02, 0.965, 1.28]} size={[0.17, 0.02, 0.17]} color="#3a2113" /><Ring at={[-0.9, 0.89, 1.28]} r={0.055} thick={0.016} color={P.brickLight} />
      <Round at={[-1.4, 0.88, 1.5]} size={[0.15, 0.2, 0.15]} color="#e9f1f3" /><Round at={[-1.4, 1, 1.5]} size={[0.16, 0.04, 0.16]} color={P.silverDeep} /><Cone at={[-1.4, 1.05, 1.5]} size={[0.08, 0.08, 0.08]} color={P.silverDeep} />
      <Chair at={[0.1, 0, 1.72]} turn={-1.15} /><Chair at={[-2.1, 0, 0.75]} turn={1.0} />
      <Round at={[2.45, 0.76, 0.35]} size={[0.95, 0.06, 0.95]} color={P.wood} /><Round at={[2.45, 0.4, 0.35]} size={[0.1, 0.7, 0.1]} color={P.ink} /><Round at={[2.45, 0.03, 0.35]} size={[0.5, 0.05, 0.5]} color={P.ink} /><Chair at={[2.5, 0, -0.42]} turn={0} />

      {/* The cat, asleep on its mat */}
      <Round at={[1.65, 0.03, 1.35]} size={[1, 0.05, 0.74]} color={P.cochinealLight} />
      <Ball at={[1.68, 0.2, 1.33]} size={[0.62, 0.34, 0.46]} color={P.slate} /><Ball at={[1.4, 0.2, 1.48]} size={[0.27, 0.24, 0.24]} color={P.slate} /><Cone at={[1.33, 0.34, 1.46]} size={[0.09, 0.12, 0.07]} color={P.slate} /><Cone at={[1.46, 0.34, 1.44]} size={[0.09, 0.12, 0.07]} color={P.slate} />
      <Ring at={[1.68, 0.1, 1.4]} r={0.31} thick={0.045} color={P.ink} turn={[HALF, 0, 0]} arc={2.2} /><Box at={[1.35, 0.2, 1.6]} size={[0.05, 0.012, 0.01]} color={P.ink} /><Box at={[1.44, 0.2, 1.6]} size={[0.05, 0.012, 0.01]} color={P.ink} />

      <Lamp at={[0.55, 2.72, -0.6]} /><Lamp at={[-1.1, 2.72, 0.6]} />
    </>
  );
}
