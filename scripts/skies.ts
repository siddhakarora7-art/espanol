/**
 * Paints the sky of each phase, from dawn over Mexico City to night over Madrid, by sending light through simulated clouds.
 * It needs this computer's graphics chip and takes under a minute: npm run skies [-- phase ...]
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
/** Where the sun is: degrees to the right of straight ahead, and above the horizon. */
const at = (side: number, height: number) => { const a = (side * Math.PI) / 180, b = (height * Math.PI) / 180; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
const SKIES = [
  { zenith: '#163a8c', middle: '#6794d8', low: '#d9b4c4', horizon: '#ffc99a', sun: at(-66, 11), sunColour: '#ffb27c', above: '#7c98d8', below: '#42549a', seed: 3.7, stars: 0, haze: 0.028, glow: 0.9, power: 0.86 },
  { zenith: '#34489a', middle: '#a48bb8', low: '#f0a184', horizon: '#ffbd78', sun: at(52, 8), sunColour: '#ff9d63', above: '#a184b8', below: '#58488a', seed: 11.2, stars: 0, haze: 0.026, glow: 1, power: 0.84 },
  { zenith: '#155cbf', middle: '#6daaea', low: '#cfe2ee', horizon: '#ffecc4', sun: at(-58, 32), sunColour: '#fff0cf', above: '#9cc0ee', below: '#6189c8', seed: 21.4, stars: 0, haze: 0.022, glow: 0.7, power: 0.6 },
  { zenith: '#3f3a92', middle: '#9a68b4', low: '#e67fa0', horizon: '#ffa184', sun: at(60, 8), sunColour: '#ff9490', above: '#a274c0', below: '#523c8c', seed: 34.9, stars: 0.12, haze: 0.026, glow: 1, power: 0.8 },
  { zenith: '#07303f', middle: '#1f7680', low: '#86bca8', horizon: '#f8d3a0', sun: at(-56, 7), sunColour: '#ffcf9f', above: '#4b9ca4', below: '#184f60', seed: 47.3, stars: 0.3, haze: 0.027, glow: 0.8, power: 0.62 },
  { zenith: '#060c20', middle: '#1a2a52', low: '#3e5486', horizon: '#7f94bd', sun: at(46, 26), sunColour: '#aebfe8', above: '#3a4d7e', below: '#141e3c', seed: 58.6, stars: 1, haze: 0.024, glow: 0.55, power: 0.4 },
];
const KINDS = [
  { name: 'sky', kind: 0, width: 2400, height: 1500, pitch: -0.075, fov: 0.98, quality: 0.8 },
  { name: 'cloud', kind: 1, width: 1100, height: 720, pitch: 0, fov: 1, quality: 0.78 },
  { name: 'bank', kind: 2, width: 2000, height: 760, pitch: 0.17, fov: 0.62, quality: 0.76 },
];

const only = process.argv.slice(2).filter((a) => /^\d$/.test(a)).map(Number);
const small = process.argv.includes('--draft') ? 0.4 : 1;
const source = await readFile(new URL('skies/clouds.glsl', import.meta.url), 'utf8');
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.goto('about:blank');
console.log(await page.evaluate((source) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true })!;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(p, 0, 1); }'], [gl.FRAGMENT_SHADER, source]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader)!);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  Object.assign(window, { gl, program, canvas });
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) as string : '';
}, source));

await mkdir('public/skies', { recursive: true });
for (const [i, look] of SKIES.entries()) {
  if (only.length && !only.includes(i + 1)) continue;
  for (const k of KINDS) {
    const values = { ...look, zenith: hex(look.zenith), middle: hex(look.middle), low: hex(look.low), horizon: hex(look.horizon), sunColour: hex(look.sunColour), above: hex(look.above), below: hex(look.below), pitch: k.pitch, fov: k.fov };
    const began = Date.now();
    const data = await page.evaluate(({ values, kind, width, height, quality }) => {
      const { gl, program, canvas } = window as unknown as { gl: WebGL2RenderingContext; program: WebGLProgram; canvas: HTMLCanvasElement };
      const TILE = 256;
      const picture = document.createElement('canvas');
      [picture.width, picture.height] = [width, height];
      const paper = picture.getContext('2d')!;
      gl.uniform1i(gl.getUniformLocation(program, 'kind'), kind);
      gl.uniform2f(gl.getUniformLocation(program, 'size'), width, height);
      for (const [name, value] of Object.entries(values)) { const u = gl.getUniformLocation(program, name); if (typeof value === 'number') gl.uniform1f(u, value); else gl.uniform3fv(u, value); }
      const pixels = new Uint8ClampedArray(TILE * TILE * 4);
      // In small pieces, so that no single one keeps the graphics chip too long.
      for (let y = 0; y < height; y += TILE) for (let x = 0; x < width; x += TILE) {
        gl.uniform2f(gl.getUniformLocation(program, 'origin'), x, height - y - TILE);
        gl.viewport(0, 0, TILE, TILE);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.readPixels(0, 0, TILE, TILE, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        const tile = new ImageData(TILE, TILE);
        for (let row = 0; row < TILE; row++) tile.data.set(pixels.subarray((TILE - 1 - row) * TILE * 4, (TILE - row) * TILE * 4), row * TILE * 4);
        paper.putImageData(tile, x, y);
      }
      void canvas;
      return picture.toDataURL('image/webp', quality);
    }, { values, kind: k.kind, width: Math.round(k.width * small), height: Math.round(k.height * small), quality: k.quality });
    const file = Buffer.from(data.split(',')[1]!, 'base64');
    await writeFile(`public/skies/${k.name}-${i + 1}.webp`, file);
    console.log(`${k.name}-${i + 1}`, `${Math.round(file.length / 1024)} kB`, `${((Date.now() - began) / 1000).toFixed(1)} s`);
  }
}
await browser.close();
