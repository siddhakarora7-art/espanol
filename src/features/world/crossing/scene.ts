import {
  BackSide, BufferGeometry, CanvasTexture, ClampToEdgeWrapping, DoubleSide, Float32BufferAttribute, FrontSide, Group, LinearFilter, LinearMipmapLinearFilter, MathUtils, Mesh, NoColorSpace,
  PerspectiveCamera, PlaneGeometry, Raycaster, Scene, ShaderMaterial, Texture, Vector2, WebGLRenderer, WebGLRenderTarget, type IUniform,
} from 'three';
import { cloudFragment, cloudVertex, letterFragment, letterVertex, paneFragment, paneVertex, skyFragment, skyVertex } from './glass.ts';
import { letterGeometry } from './letters.ts';
import type { CrossingStop } from './stops.ts';

const SHAPE = 1.6, PANE = 1.62;
const base = import.meta.env.BASE_URL;

async function image(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
/** A picture as a texture, no larger than this device needs. Its small copies make the blur. */
function texture(source: HTMLImageElement | HTMLCanvasElement, width: number): Texture {
  const canvas = document.createElement('canvas');
  const w = source instanceof HTMLImageElement ? source.naturalWidth : source.width, h = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  canvas.width = Math.min(width, w);
  canvas.height = Math.round((canvas.width * h) / w);
  canvas.getContext('2d')!.drawImage(source, 0, 0, canvas.width, canvas.height);
  const t = new CanvasTexture(canvas);
  t.colorSpace = NoColorSpace;
  t.minFilter = LinearMipmapLinearFilter;
  t.magFilter = LinearFilter;
  t.wrapS = t.wrapT = ClampToEdgeWrapping;
  t.anisotropy = 4;
  return t;
}

/** What you see through one window: a place, or a country's outline against its sky. */
async function view(stop: CrossingStop, sky: HTMLImageElement, outline: string | undefined): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [1200, 750];
  const c = canvas.getContext('2d')!;
  if (stop.image) c.drawImage(await image(stop.image), 0, 0, 1200, 750);
  else {
    c.drawImage(sky, sky.naturalWidth * 0.1, 0, sky.naturalWidth * 0.8, sky.naturalHeight * 0.8, 0, 0, 1200, 750);
    c.fillStyle = 'rgb(8 16 44 / .3)';
    c.fillRect(0, 0, 1200, 750);
    c.save();
    c.translate(600, 95);
    c.scale(1.35, 1.35);
    c.shadowColor = 'rgb(5 12 40 / .45)';
    c.shadowBlur = 40;
    c.shadowOffsetY = 18;
    c.fillStyle = '#ffffff';
    c.fill(new Path2D(outline), 'evenodd');
    c.restore();
  }
  const shade = c.createLinearGradient(0, 330, 0, 750);
  shade.addColorStop(0, 'rgb(6 10 28 / 0)');
  shade.addColorStop(1, 'rgb(6 10 28 / .78)');
  c.fillStyle = shade;
  c.fillRect(0, 330, 1200, 420);
  c.fillStyle = '#ffffff';
  c.font = `italic 420 104px Alegreya`;
  c.letterSpacing = '-2px';
  c.fillText(stop.es, 62, 672, 1080);
  return canvas;
}

const smooth = (a: number, b: number, x: number) => MathUtils.smoothstep(x, a, b);
/** Lingers at each window, so there's time to read it, and hurries between them. */
export const settle = (x: number) => Math.floor(x) + smooth(0.22, 0.78, x - Math.floor(x));

export interface Crossing { resize: () => void; /** 0 at the top of the section, 1 at the end. */ scroll: (at: number) => void; hit: (x: number, y: number) => number | undefined; run: (on: boolean) => void; dispose: () => void }

/** Flies past the windows. Resolves when there is something to see. */
export async function cross(canvas: HTMLCanvasElement, stops: readonly CrossingStop[], outlines: Record<string, { alone: string }>, onFront: (index: number) => void, onSlow: () => void): Promise<Crossing> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.autoClear = false;
  const small = innerWidth < 768;
  await document.fonts.load('italic 420 104px Alegreya');
  const phases = [...new Set(stops.map((s) => s.phase))];
  const [skies, clouds] = await Promise.all([
    Promise.all([1, 2, 3, 4, 5, 6].map((n) => (phases.includes(n) ? image(`${base}skies/sky-${n}.webp`) : undefined))),
    Promise.all([1, 2, 3, 4, 5, 6].map((n) => (phases.includes(n) ? image(`${base}skies/cloud-${n}.webp`) : undefined))),
  ]);
  const skyTextures = skies.map((s) => s && texture(s, small ? 1200 : 2400)), cloudTextures = clouds.map((s) => s && texture(s, small ? 600 : 1100));

  const shared: Record<string, IUniform> = { skyA: { value: skyTextures[phases[0]! - 1] }, skyB: { value: skyTextures[phases[0]! - 1] }, cloudA: { value: cloudTextures[phases[0]! - 1] }, cloudB: { value: cloudTextures[phases[0]! - 1] }, between: { value: 0 }, time: { value: 0 }, cover: { value: new Vector2(1, 1) }, slide: { value: new Vector2() } };
  const scene = new Scene(), glass = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 60);
  camera.position.set(0, 0, 8.4);

  const whole = new BufferGeometry();
  whole.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const back = new Mesh(whole, new ShaderMaterial({ uniforms: shared, vertexShader: skyVertex, fragmentShader: skyFragment, depthTest: false, depthWrite: false }));
  back.frustumCulled = false;
  back.renderOrder = -10;
  scene.add(back);

  // Loose clouds at several distances. The nearest slides past out of focus.
  const drifting = ([[-6.6, 0.4, -6, 5.6, 1.2, 0], [6.2, -1.5, -4.5, 6, 0.4, 0], [3.4, -5.4, -3, 5, 0.6, 0], [-4.4, -7.5, -5, 7, 0.8, 0], [4.8, -10.5, -5.5, 6.4, 0.6, 0], [-2.9, -13, 3.6, 3.6, 4.2, 1]] as const).map(([x, y, z, size, soft, front], i) => {
    const m = new Mesh(new PlaneGeometry(size, size * 0.655), new ShaderMaterial({ uniforms: { ...shared, soft: { value: soft }, show: { value: front ? 0.8 : 1 } }, vertexShader: cloudVertex, fragmentShader: cloudFragment, transparent: true, depthWrite: false }));
    m.userData = { x, y, pace: front ? 1.7 : 1 / (1 - z * 0.16), way: i % 2 ? 1 : -1 };
    m.position.set(x, y, z);
    if (i % 2) m.scale.x = -1;
    m.renderOrder = front ? 5 : -5;
    (front ? glass : scene).add(m);
    return m;
  });

  // The windows, on a spiral round the letters.
  const pane = new PlaneGeometry(PANE * SHAPE, PANE, 44, 1);
  const windows = stops.map((_, i) => {
    const uniforms = { ...shared, picture: { value: null as Texture | null }, focus: { value: 0 }, over: { value: 0 }, shape: { value: SHAPE }, bend: { value: 0.3 }, shell: { value: 0 } };
    const material = new ShaderMaterial({ uniforms, vertexShader: paneVertex, fragmentShader: paneFragment, transparent: true, side: DoubleSide });
    const front = new Mesh(pane, material);
    // A second edge just behind the first makes it look as thick as it is.
    const behind = new Mesh(pane, new ShaderMaterial({ uniforms: { ...uniforms, shell: { value: 1 } }, vertexShader: paneVertex, fragmentShader: paneFragment, transparent: true, side: DoubleSide, depthWrite: false }));
    behind.position.z = -0.07;
    const group = new Group();
    group.add(behind, front);
    front.userData.index = i;
    scene.add(group);
    return { group, front, uniforms };
  });
  await Promise.all(windows.slice(0, 3).map(async (w, i) => { w.uniforms.picture.value = texture(await view(stops[i]!, skies[stops[i]!.phase - 1]!, outlines[stops[i]!.id]?.alone), small ? 800 : 1200); }));
  void Promise.all(windows.slice(3).map(async (w, i) => { const s = stops[i + 3]!; w.uniforms.picture.value = texture(await view(s, skies[s.phase - 1]!, outlines[s.id]?.alone), small ? 800 : 1200); draw(); }));

  const target = new WebGLRenderTarget(4, 4, { generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter });
  const column = new Group(), inside = new Group();
  const letters = [...'ESPAÑOL'].map((letter, i) => {
    const g = letterGeometry(letter);
    const make = (inner: number) => new ShaderMaterial({ uniforms: { ...shared, behind: { value: target.texture }, show: { value: 1 }, inner: { value: inner } }, vertexShader: letterVertex, fragmentShader: letterFragment, transparent: true, side: inner ? BackSide : FrontSide, depthWrite: !inner });
    const outer = new Mesh(g, make(0)), core = new Mesh(g, make(1));
    outer.position.y = core.position.y = (3 - i) * 1.24 - (i > 4 ? 0.24 : 0) + (i < 4 ? 0.12 : -0.1);
    column.add(outer);
    inside.add(core);
    return [outer, core] as const;
  });
  inside.renderOrder = -1;
  glass.add(inside, column);

  /** How long recent frames took. A flight that stutters is worse than none. */
  const gaps: number[] = [];
  let wanted = 0, at = 0, on = false, frame = 0, last = 0, front = -1, narrow = small;
  const pointer = new Vector2(), eased = new Vector2();
  const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); };
  addEventListener('pointermove', move, { passive: true });

  function place(seconds: number) {
    const n = stops.length;
    // The first stretch lets the title leave and the letters rise. The rest is shared between the windows.
    const along = MathUtils.clamp((at - 0.075) / 0.86, 0, 1) * (n - 1);
    const f = settle(Math.min(along, n - 1.0001)), arrive = smooth(0, 0.085, at), leave = smooth(0.95, 1, at);
    const i0 = Math.min(Math.floor(along), n - 1), i1 = Math.min(i0 + 1, n - 1);
    const a = stops[i0]!.phase - 1, b = stops[i1]!.phase - 1;
    shared.skyA!.value = skyTextures[a]; shared.skyB!.value = skyTextures[b]; shared.cloudA!.value = cloudTextures[a]; shared.cloudB!.value = cloudTextures[b];
    shared.between!.value = smooth(0.2, 0.8, along - i0);
    shared.time!.value = seconds;
    // Begins looking a little upwards, where the title is, and levels out on the way.
    (shared.slide!.value as Vector2).set(eased.x * 0.006, 0.1 - smooth(0, 0.1, at) * 0.07 - at * 0.05 - eased.y * 0.004);

    const radius = narrow ? 2.15 : 3.05, step = narrow ? 1.12 : 1.02, home = narrow ? 0 : -0.44;
    windows.forEach(({ group, uniforms }, i) => {
      const away = i - f, angle = away * step + home + Math.sin(seconds * 0.25 + i) * 0.012;
      group.position.set(Math.sin(angle) * radius, -away * (narrow ? 1.5 : 1.22) + (narrow ? -0.35 : -0.12) + Math.sin(seconds * 0.5 + i * 1.7) * 0.03 - (1 - arrive) * 5.2, Math.cos(angle) * radius - (narrow ? 0.4 : 0.2));
      group.rotation.set(0, angle * 0.92, Math.sin(i * 2.1) * 0.05 * Math.min(1, Math.abs(away)));
      group.scale.setScalar((narrow ? 0.7 : 1) * (1 + 0.1 * Math.max(0, 1 - Math.abs(away))));
      group.visible = Math.abs(away) < 4.2;
      uniforms.focus.value = 1 - smooth(0.06, 0.66, Math.abs(away));
    });
    const rise = MathUtils.lerp(-3.7, 3.7, along / (n - 1)) - (1 - arrive) * 6.5 + leave * 0.6;
    for (const group of [column, inside]) { group.position.set(narrow ? 0 : 0.55, rise, 0); group.scale.setScalar(narrow ? 0.92 : 1.08); }
    letters.forEach(([outer, core], i) => { const turn = Math.sin(at * 13 + i * 0.52 + seconds * 0.16) * 0.62 + eased.x * 0.16; outer.rotation.y = core.rotation.y = turn; outer.rotation.x = core.rotation.x = eased.y * 0.07; });
    for (const m of drifting) { m.position.y = (m.userData.y as number) + at * 17 * (m.userData.pace as number); m.position.x = (m.userData.x as number) + Math.sin(seconds * 0.05 + (m.userData.y as number)) * 0.35 * (m.userData.way as number); }
    camera.position.set(eased.x * 0.28, -eased.y * 0.18, narrow ? 9.2 : 8.4);
    camera.lookAt(0, 0, 0);
    const now = at < 0.05 ? -1 : Math.round(f);
    if (now !== front) { front = now; onFront(now); }
  }
  function draw() {
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(scene, camera);
    // The letters come last, so they can bend what is behind them. The windows in front still hide them.
    renderer.render(glass, camera);
  }
  function tick(ms: number) {
    frame = on ? requestAnimationFrame(tick) : 0;
    if (gaps.length < 40) { gaps.push(ms - last); if (gaps.length === 40 && [...gaps].sort((a, b) => a - b)[20]! > 45) onSlow(); }
    const delta = Math.min((ms - last) / 1000, 0.05);
    last = ms;
    at = MathUtils.damp(at, wanted, 7, delta);
    eased.lerp(pointer, 1 - Math.exp(-delta * 3.5));
    place(ms / 1000);
    draw();
  }
  function resize() {
    const { width, height } = canvas.parentElement!.getBoundingClientRect();
    if (!width || !height) return;
    narrow = width < 768;
    const ratio = Math.min(devicePixelRatio, narrow ? 2 : 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    target.setSize(Math.round(width * ratio * 0.6), Math.round(height * ratio * 0.6));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const screen = width / height;
    (shared.cover!.value as Vector2).set(Math.min(screen / 1.6, 1) * 0.78, Math.min(1.6 / screen, 1) * 0.78);
    place(last / 1000);
    draw();
  }
  resize();
  const ray = new Raycaster();
  return {
    resize,
    scroll: (value) => { wanted = value; if (Math.abs(value - at) > 0.5) at = value; },
    hit(x, y) {
      ray.setFromCamera(new Vector2(x, y), camera);
      return ray.intersectObjects(windows.filter((w) => w.group.visible).map((w) => w.front))[0]?.object.userData.index as number | undefined;
    },
    run(value) { if (value === on) return; on = value; if (on) { last = performance.now(); frame = requestAnimationFrame(tick); } else cancelAnimationFrame(frame); },
    dispose() { on = false; cancelAnimationFrame(frame); removeEventListener('pointermove', move); [...skyTextures, ...cloudTextures].forEach((t) => t?.dispose()); windows.forEach((w) => w.uniforms.picture.value?.dispose()); target.dispose(); renderer.dispose(); },
  };
}
