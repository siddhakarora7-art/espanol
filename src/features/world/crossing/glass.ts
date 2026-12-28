/** The shaders of the crossing. Everything is glass, so everything asks what the sky behind it looks like. */

const SKY = /* glsl */ `
uniform sampler2D skyA, skyB;
uniform float between, time;
uniform vec2 cover, slide;
vec3 skyAt(vec2 uv, float soft) {
  vec2 p = (uv - .5) * cover + .5 + slide;
  p += .0022 * vec2(sin(p.y * 9. + time * .11), cos(p.x * 7. + time * .09));
  return mix(texture2D(skyA, p, soft).rgb, texture2D(skyB, p, soft).rgb, between);
}`;

export const skyVertex = /* glsl */ `varying vec2 at; void main() { at = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }`;
export const skyFragment = /* glsl */ `${SKY} varying vec2 at; void main() { vec3 c = skyAt(at, 0.); c *= 1. - .22 * smoothstep(.55, 1., at.y); gl_FragColor = vec4(c, 1.); }`;

export const cloudVertex = /* glsl */ `varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
export const cloudFragment = /* glsl */ `
uniform sampler2D cloudA, cloudB; uniform float between, soft, show; varying vec2 at;
void main() { vec4 c = mix(texture2D(cloudA, at, soft), texture2D(cloudB, at, soft), between); gl_FragColor = vec4(c.rgb, c.a * show); if (gl_FragColor.a < .004) discard; }`;

/** A pane bent round the column of letters. */
export const paneVertex = /* glsl */ `
uniform float bend; varying vec2 at; varying vec3 normalSeen, toEye; varying vec4 spot;
void main() {
  at = uv;
  float a = position.x * bend;
  vec3 p = vec3(sin(a) / bend, position.y, position.z + (cos(a) - 1.) / bend);
  vec4 seen = modelViewMatrix * vec4(p, 1.);
  normalSeen = normalize(normalMatrix * vec3(sin(a), 0., cos(a)));
  toEye = normalize(-seen.xyz);
  spot = gl_Position = projectionMatrix * seen;
}`;
export const paneFragment = /* glsl */ `
${SKY}
uniform sampler2D picture; uniform float focus, over, shape, shell; varying vec2 at; varying vec3 normalSeen, toEye; varying vec4 spot;
float edge(vec2 p, vec2 half_, float r) { vec2 q = abs(p) - half_ + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main() {
  vec3 n = normalize(normalSeen); bool front = gl_FrontFacing; if (!front) n = -n;
  vec2 p = (at - .5) * vec2(shape, 1.);
  float d = edge(p, vec2(shape, 1.) * .5 - .012, .1);
  float shapeIn = 1. - smoothstep(-.004, .004, d);
  if (shapeIn < .01) discard;
  vec2 screen = spot.xy / spot.w * .5 + .5;
  float facing = clamp(dot(n, normalize(toEye)), 0., 1.), rim = pow(1. - facing, 2.2);
  float lip = smoothstep(-.052, -.004, d), line = smoothstep(-.012, -.003, d);
  vec3 through = skyAt(screen + n.xy * .06 + p * .05 * lip, 4.5);
  // Thin films split the light: a faint rainbow that slides as the pane turns.
  vec3 film = .5 + .5 * cos(6.2831 * (vec3(0., .33, .67) + at.x * .55 + at.y * .4 + facing * 1.6));
  float blur = (1. - focus) * 5.;
  vec2 q = front ? at : vec2(1. - at.x, at.y);
  vec3 shot = vec3(texture2D(picture, q + vec2(.0035, 0.) * (1. - focus), blur).r, texture2D(picture, q, blur).g, texture2D(picture, q - vec2(.0035, 0.) * (1. - focus), blur).b);
  vec3 frost = mix(through * .82, film, .1) + .03;
  vec3 c = mix(mix(frost, shot, front ? .5 : .24), shot, focus * (front ? 1. : 0.));
  c += film * .05 * (1. - focus) + over * .05;
  // The lip of the glass bends the sky and catches the sun along its top.
  vec3 bright = skyAt(screen - p * .35, 3.) * 1.12 + .2 + film * .07;
  c = mix(c, bright, lip * .78);
  c += line * (.24 + .5 * smoothstep(-.3, .5, p.y)) + rim * .22;
  float a = shell > .5 ? lip * .62 * shapeIn : shapeIn * mix(.86, 1., focus);
  gl_FragColor = vec4(c, a);
}`;

/** Solid glass: what's behind it is bent, split a little, and overlaid with the light it reflects. */
export const letterVertex = /* glsl */ `varying vec3 normalSeen, toEye; varying vec4 spot; void main() { vec4 seen = modelViewMatrix * vec4(position, 1.); normalSeen = normalize(normalMatrix * normal); toEye = normalize(-seen.xyz); spot = gl_Position = projectionMatrix * seen; }`;
export const letterFragment = /* glsl */ `
${SKY}
uniform sampler2D behind; uniform float show, inner; varying vec3 normalSeen, toEye; varying vec4 spot;
vec3 around(vec3 r) {
  // The sky it stands in, and two soft windows of light.
  vec3 c = skyAt(vec2(.5 + r.x * .42, clamp(.56 + r.y * .42, .02, .98)), 4.);
  float a = smoothstep(.5, .62, r.x) * smoothstep(.86, .72, r.x) * smoothstep(-.6, -.1, r.y), b = smoothstep(.34, .46, r.y) * smoothstep(.7, .58, r.y);
  return c * 1.05 + a * .75 + b * .5;
}
void main() {
  vec3 n = normalize(normalSeen), v = normalize(toEye); if (!gl_FrontFacing) n = -n;
  vec2 screen = spot.xy / spot.w * .5 + .5;
  float facing = clamp(dot(n, v), 0., 1.), rim = .05 + .95 * pow(1. - facing, 3.);
  vec2 bent = n.xy * -.085;
  vec3 c = vec3(texture2D(behind, screen + bent * .92, 1.2).r, texture2D(behind, screen + bent, 1.2).g, texture2D(behind, screen + bent * 1.09, 1.2).b);
  vec3 light = around(reflect(-v, n));
  vec3 film = .5 + .5 * cos(6.2831 * (vec3(0., .33, .67) + facing * 1.4 + n.y * .3));
  c = c * 1.05 + .035;
  c = mix(c, light, clamp(rim * .9, 0., 1.)) + film * rim * .1 + pow(max(dot(reflect(-v, n), normalize(vec3(.45, .75, .5))), 0.), 42.) * .8;
  gl_FragColor = vec4(c, show * (inner > .5 ? .3 + rim * .5 : 1.));
}`;
