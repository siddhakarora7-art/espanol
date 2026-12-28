#version 300 es
precision highp float;
// A sea of clouds seen from an aeroplane, or one cloud on its own, lit by scattering sunlight through it.
out vec4 result;
uniform vec2 size, origin;          // The whole picture, and where this tile sits in it.
uniform int kind;                   // 0 the whole sky, 1 a single cloud, 2 a bank of cloud to lay in front.
uniform vec3 zenith, middle, low, horizon, sun, sunColour, above, below;
uniform float pitch, fov, seed, stars, haze, glow, power;

float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
vec3 hash3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
// Round billows: near 1 in the middle of a cell, falling away to its edges.
float cells(vec3 p) {
  vec3 i = floor(p), f = fract(p); float d = 1.;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), r = g + hash3(i + g) - f; d = min(d, dot(r, r)); }
  return 1. - sqrt(d);
}
float billow(vec3 p, bool fine) {
  // A slow warp keeps the billows from looking like bubbles.
  p += .55 * (vec3(noise(p * .9), noise(p * .9 + 31.), noise(p * .9 + 67.)) - .5);
  float s = .56 * cells(p) + .27 * cells(p * 2.17 + 5.);
  s += fine ? .12 * cells(p * 4.6 + 11.) + .07 * cells(p * 9.7 + 23.) + .035 * (noise(p * 24.) - .5) : .1;
  return s;
}
float density(vec3 p, bool fine) {
  if (kind == 1) {
    // One heaped cloud: a wide flat base with a few domes on it.
    float base = p.y + .62;
    vec3 a = (p - vec3(-.55, -.18, 0)) / vec3(1.15, .72, .8), b = (p - vec3(.35, .12, .1)) / vec3(1., .95, .8), c = (p - vec3(1.15, -.28, -.1)) / vec3(.85, .55, .7);
    float body = max(max(1. - length(a), 1. - length(b)), 1. - length(c));
    float d = body * 1.5 + (billow(p * 2.5 + seed, fine) - .66) * 1.15;
    return clamp(d * 4.2, 0., 1.) * smoothstep(0., .22, base + .1 * noise(p * 3.));
  }
  float far = length(p.xz);
  float land = fbm(vec3(p.xz * .13 + seed, seed));
  // Mostly a rolling floor, with a few heaped towers standing out of it.
  float top = -.55 + 1.1 * smoothstep(.3, .62, land) + 1.9 * smoothstep(.55, .82, land) + .5 * (noise(vec3(p.xz * .05 - seed, 3.)) - .5);
  if (p.y > top + 1.25) return 0.;
  float d = top - p.y + (billow(vec3(p.x, p.y * 1.1, p.z) * .56 + seed, fine) - .55) * 2.35;
  return clamp(d * 3., 0., 1.);
}
float lobe(float c, float g) { float k = 1. + g * g - 2. * g * c; return (1. - g * g) / (k * sqrt(k)); }

vec3 sky(vec3 d) {
  float h = clamp(d.y, -.05, 1.);
  vec3 c = mix(horizon, low, smoothstep(-.01, .085, h));
  c = mix(c, middle, smoothstep(.05, .24, h));
  c = mix(c, zenith, smoothstep(.18, .66, h));
  float s = max(dot(d, sun), 0.);
  c += sunColour * (pow(s, 6.) * .16 + pow(s, 48.) * .3 + pow(s, 900.) * 1.6) * glow;
  // High, thin cloud, combed by the wind.
  float veil = fbm(vec3(d.x / max(d.y + .12, .05) * 1.6 + seed, d.z / max(d.y + .12, .05) * .55, seed));
  c = mix(c, mix(low, sunColour, .4), smoothstep(.5, .86, veil) * smoothstep(.02, .16, h) * smoothstep(.6, .2, h) * .3);
  if (stars > 0.) { vec3 q = d * 210.; vec3 i = floor(q); float r = hash(i); float m = smoothstep(.55, .0, length(fract(q) - .5)); c += stars * step(.9925, r) * m * (.35 + .65 * hash(i + 9.)) * smoothstep(.05, .35, h); }
  return c;
}

vec4 paint(vec2 spot, float shift) {
  vec2 uv = (spot + origin - .5 * size) / size.y;
  vec3 eye, d;
  if (kind == 1) { eye = vec3(.25, -.05, -5.2); d = normalize(vec3(uv * .52, 1)); }
  else {
    eye = vec3(0, kind == 2 ? 1.5 : 3.35, 0);
    d = normalize(vec3(uv * 2. * tan(fov * .5), 1));
    float c = cos(pitch), s = sin(pitch); d.yz = mat2(c, s, -s, c) * d.yz;
  }
  vec3 back = kind == 0 ? sky(d) : vec3(0), light = vec3(0);
  float through = 1., t = kind == 1 ? 3.2 : .35, end = kind == 1 ? 7.4 : kind == 2 ? 12. : 110.;
  if (kind != 1) { float high = 3.3; if (eye.y > high) { if (d.y >= 0.) t = end; else t = max(t, (high - eye.y) / d.y); } }
  float jitter = hash(vec3(spot + origin, seed + shift));
  float mu = dot(d, sun);
  float seen = 0., where = 0.;
  t += jitter * .05;
  for (int i = 0; i < 640 && t < end && through > .006; i++) {
    vec3 p = eye + d * t;
    float pace = kind == 1 ? .03 : .019 + t * .0088;
    float n = density(p, t < 34.);
    if (n > .002) {
      // How much sunlight is left by the time it gets here.
      float shade = 0., reach = kind == 1 ? .07 : .09 + t * .004;
      vec3 q = p;
      for (int k = 0; k < 8; k++) { q += sun * reach; shade += density(q, k < 3 && t < 22.) * reach; reach *= 1.5; }
      float thick = kind == 1 ? 3.1 : 4.2;
      // Light bounces many times inside a cloud. Each pass is weaker, reaches deeper and spreads wider.
      float lit = 0., a = 1., b = 1., g = 1.;
      for (int k = 0; k < 4; k++) { lit += a * exp(-shade * thick * b) * mix(lobe(mu, .62 * g), lobe(mu, -.22 * g), .42); a *= .62; b *= .34; g *= .6; }
      float open = kind == 1 ? smoothstep(-.75, .7, p.y) : smoothstep(-1.4, 2., p.y);
      float crease = kind == 1 ? billow(p * 2.5 + seed, true) : billow(vec3(p.x, p.y * 1.1, p.z) * .56 + seed, t < 20.);
      vec3 colour = sunColour * lit * power * (kind == 1 ? .74 : 1.) + mix(below, above, open) * (kind == 1 ? .74 + .5 * smoothstep(.3, .8, crease) : .3 + .6 * smoothstep(.32, .86, crease));
      if (kind != 1) colour = mix(colour, mix(horizon, low, .3) + sunColour * pow(max(mu, 0.), 5.) * .12 * glow, 1. - exp(-max(t - 3., 0.) * haze));
      float gone = 1. - exp(-n * pace * (kind == 1 ? 16. : 13. / (1. + t * .03)));
      light += through * gone * colour;
      where += through * gone * t; seen += through * gone;
      through *= 1. - gone;
    }
    t += n > .002 ? pace : pace * 1.7;
  }
  vec3 c = light + back * through;
  // A gentle shoulder, so bright edges keep their colour.
  float peak = max(c.r, max(c.g, c.b));
  if (peak > .82) { float held = .82 + .18 * (1. - exp((.82 - peak) / .34)); c = mix(c * held / peak, vec3(held), .56 * smoothstep(.86, 1.7, peak)); }
  c = clamp(c, 0., 1.);
  float alpha = kind == 0 ? 1. : 1. - through;
  if (kind == 2) alpha *= smoothstep(12., 6., seen > 0. ? where / seen : 12.);
  return vec4(c, alpha);
}

void main() {
  // Several looks at each point, each starting a little differently, so the edges are smooth.
  vec4 sum = vec4(0);
  const int LOOKS = 6;
  for (int i = 0; i < LOOKS; i++) {
    vec2 nudge = fract(vec2(.7549, .5698) * (float(i) + .5)) - .5;
    vec4 c = paint(gl_FragCoord.xy + nudge, float(i) * 7.31);
    sum += kind == 0 ? c : vec4(c.rgb, c.a);
  }
  sum /= float(LOOKS);
  float grain = (hash(vec3(gl_FragCoord.xy + origin, 1.)) - .5) / 200.;
  result = vec4((kind == 0 ? sum.rgb : sum.rgb / max(sum.a, .02)) + grain, sum.a);
}
