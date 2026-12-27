import { createRoot, extend, useFrame, useThree, type ReconcilerRoot } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import {
  AmbientLight, CylinderGeometry, DirectionalLight, Group, HemisphereLight, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PlaneGeometry, PointLight, ShapeGeometry, TorusGeometry, Vector3, type PerspectiveCamera,
} from 'three';
import type { SceneObject } from '../../../world/scene.ts';
import { Cafe } from './Cafe.tsx';
import { Market } from './Market.tsx';

// Only what the drawings use, which keeps the download to a third of the whole library.
extend({ AmbientLight, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, ShapeGeometry, TorusGeometry });

interface View { from: [number, number, number]; to: [number, number, number]; fov: number; ground: string; sun: [number, number, number] }
const VIEWS: Record<string, View> = {
  cafe: { from: [2.5, 2.35, 6.7], to: [-0.05, 1.5, -0.5], fov: 34, ground: '#16234c', sun: [-5, 6, 4] },
  mercado: { from: [0.5, 2.5, 8.2], to: [0.12, 1.92, 0], fov: 38, ground: '#0d3d38', sun: [-3, 7, 6] },
};
/** How far you can turn, either way. */
const TURN = 0.42;

export interface DeepProps {
  id: string;
  objects: readonly SceneObject[];
  /** The buttons laid over the picture. Each is kept on top of its object. */
  dots: RefObject<Map<string, HTMLElement>>;
  /** From -1, far left, to 1, far right. */
  turn: number;
  /** The object to lean in towards. */
  near: string | undefined;
  still: boolean;
  onReady: () => void;
}

function Rig({ id, objects, dots, turn, near, still, onReady }: DeepProps) {
  const view = VIEWS[id]!;
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const invalidate = useThree((s) => s.invalidate);
  const size = useThree((s) => s.size);
  const now = useRef({ angle: turn * TURN, lean: 0, to: new Vector3(...view.to) });
  const ready = useRef(false);
  useEffect(() => invalidate(), [turn, near, size, invalidate]);
  useFrame((_, delta) => {
    const n = now.current;
    const home = new Vector3(...view.to);
    const object = objects.find((o) => o.id === near);
    const goal = object ? home.clone().lerp(new Vector3(...(object.at as [number, number, number])), 0.22) : home;
    const lean = object ? 0.1 : 0, angle = turn * TURN;
    const ease = (from: number, to: number) => (still ? to : MathUtils.damp(from, to, 5, Math.min(delta, 0.05)));
    n.angle = ease(n.angle, angle);
    n.lean = ease(n.lean, lean);
    n.to.set(ease(n.to.x, goal.x), ease(n.to.y, goal.y), ease(n.to.z, goal.z));
    camera.position.set(...view.from).sub(home).applyAxisAngle(new Vector3(0, 1, 0), n.angle).multiplyScalar(1 - n.lean).add(home);
    camera.lookAt(n.to);
    camera.updateMatrixWorld();
    for (const o of objects) {
      const dot = dots.current.get(o.id);
      if (!dot) continue;
      const p = new Vector3(...(o.at as [number, number, number])).project(camera);
      dot.style.left = `${MathUtils.clamp((p.x + 1) / 2, 0.02, 0.98) * 100}%`;
      dot.style.top = `${MathUtils.clamp((1 - p.y) / 2, 0.02, 0.98) * 100}%`;
    }
    if (!ready.current) { ready.current = true; onReady(); }
    if (Math.abs(n.angle - angle) + Math.abs(n.lean - lean) + n.to.distanceTo(goal) > 0.002) invalidate();
  });
  return null;
}

const Stage = (props: DeepProps) => (
  <>
    <hemisphereLight args={['#ffffff', '#b08a68', 1.5]} />
    <directionalLight position={VIEWS[props.id]!.sun} intensity={2.4} color="#fff1d6" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
    {props.id === 'cafe' ? <Cafe /> : <Market />}
    <Rig {...props} />
  </>
);

/** Draws a place in 3D. It only draws when something moves, so it doesn't use the battery while you read. */
export default function Deep(props: DeepProps & { onFail: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const root = useRef<ReconcilerRoot<HTMLCanvasElement>>(undefined);
  const set = useRef(false);
  const latest = useRef(props);
  latest.current = props;
  useEffect(() => {
    // React may run this twice while developing, and a canvas can't be used again once its root is gone.
    const canvas = document.createElement('canvas');
    canvas.className = 'block size-full';
    holder.current!.append(canvas);
    const r = createRoot(canvas);
    root.current = r;
    let live = true;
    const lost = (e: Event) => { e.preventDefault(); latest.current.onFail(); };
    canvas.addEventListener('webglcontextlost', lost);
    const fit = async () => {
      const { width, height } = holder.current!.getBoundingClientRect();
      if (!width || !live) return;
      const view = VIEWS[latest.current.id]!;
      await r.configure({
        size: { width, height, top: 0, left: 0 }, flat: true, frameloop: 'demand', dpr: [1, 2], shadows: { type: PCFShadowMap, enabled: true }, camera: { position: view.from, fov: view.fov, near: 0.1, far: 40 },
        gl: { antialias: true, powerPreference: 'low-power' }, onCreated: ({ gl }) => gl.setClearColor(view.ground),
      });
      if (!live) return;
      set.current = true;
      r.render(<Stage {...latest.current} />);
    };
    const watch = new ResizeObserver(() => { fit().catch(() => { if (live) latest.current.onFail(); }); });
    watch.observe(holder.current!);
    return () => { live = false; watch.disconnect(); canvas.removeEventListener('webglcontextlost', lost); r.unmount(); canvas.remove(); root.current = undefined; set.current = false; };
  }, [props.id]);
  useEffect(() => { if (set.current) root.current?.render(<Stage {...props} />); });
  return <div ref={holder} aria-hidden="true" className="absolute inset-0" />;
}
