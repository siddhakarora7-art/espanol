/** Copies the pictures the course uses, and the outlines of the map, out of their packages: npm run art */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { geoArea, geoCentroid, geoEqualEarth, geoMercator, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { ART } from '../content/art.ts';
import { countries } from '../content/countries/index.ts';
import { syllabus } from '../content/syllabus/index.ts';

const need = createRequire(import.meta.url);
const folder = new URL('../src/world/drawn/', import.meta.url);
await mkdir(folder, { recursive: true });

// The map: the Atlantic in the middle, from Mexico to Equatorial Guinea.
type Shape = Feature<Polygon | MultiPolygon, { name: string }>;
const WIDTH = 1200, HEIGHT = 900;
const read = async (scale: string) => {
  const topology = JSON.parse(await readFile(need.resolve(`world-atlas/countries-${scale}.json`), 'utf8')) as Topology<{ countries: GeometryCollection<{ name: string }> }>;
  return (feature(topology, topology.objects.countries) as FeatureCollection<Polygon | MultiPolygon, { name: string }>).features as Shape[];
};
const [fine, coarse] = await Promise.all([read('50m'), read('110m')]);
const ours = new Set(countries.map((c) => c.iso));
const window_: Feature = { type: 'Feature', properties: {}, geometry: { type: 'MultiPoint', coordinates: [[-119, 34], [-119, -56], [14, 45], [14, -56], [-40, 45]] } };
const projection = geoEqualEarth().rotate([52, 0]).fitExtent([[10, 10], [WIDTH - 10, HEIGHT - 10]], window_).clipExtent([[-900, -60], [WIDTH + 900, HEIGHT + 60]]);
const path = geoPath(projection).digits(1);
const around = coarse.filter((f) => !ours.has(String(f.id))).map((f) => path(f)).filter(Boolean).join('');

/** One country without the far-off islands that would shrink the rest to a dot. */
function mainland(shape: Shape): { kept: Feature; middle: [number, number]; largest: Feature } {
  const parts = shape.geometry.type === 'Polygon' ? [shape.geometry.coordinates] : shape.geometry.coordinates;
  const areas = parts.map((coordinates) => ({ coordinates, area: geoArea({ type: 'Polygon', coordinates }) }));
  const largest = areas.reduce((a, b) => (b.area > a.area ? b : a));
  const [x, y] = geoCentroid({ type: 'Polygon', coordinates: largest.coordinates });
  const near = areas.filter(({ coordinates }) => { const [a, b] = geoCentroid({ type: 'Polygon', coordinates }); return Math.hypot(a - x, b - y) < 14; });
  const kept: Feature = { type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: near.map((p) => p.coordinates) } };
  return { kept, middle: [x, y], largest: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: largest.coordinates } } };
}
const portrait = (kept: Feature) => geoPath(geoMercator().fitExtent([[4, 4], [396, 396]], kept)).digits(1)(kept)!;
const place = (point: [number, number]) => projection(point)!.map(Math.round);
const drawn = Object.fromEntries(countries.map((c) => {
  const shape = fine.find((f) => String(f.id) === c.iso);
  if (!shape) throw new Error(`No outline for ${c.id}`);
  const { kept, middle, largest } = mainland(shape);
  const [[x0, y0], [x1, y1]] = path.bounds(largest);
  return [c.id, { d: path(shape), at: place(c.at), middle: place(middle), size: Math.round(Math.max(x1 - x0, y1 - y0)), alone: portrait(kept) }];
}));
await writeFile(new URL('map.json', folder), JSON.stringify({ width: WIDTH, height: HEIGHT, around, countries: drawn }));
// Pictures, one file for each phase, so that nothing is loaded before it is needed.
const set = need('@iconify-json/fluent-emoji-high-contrast/icons.json') as { icons: Record<string, { body: string }>; aliases?: Record<string, { parent: string }> };
const taught = new Map(syllabus.days.flatMap((d) => d.words.map((w) => [w.es, d.phase] as const)));
const phases = new Map<number, Record<string, string>>();
const problems: string[] = [];
for (const [word, name] of Object.entries(ART)) {
  const phase = taught.get(word);
  const body = name.startsWith('map:') ? `<path fill="currentColor" transform="scale(.08)" d="${drawn[name.slice(4)]?.alone}"/>` : (set.icons[name] ?? set.icons[set.aliases?.[name]?.parent ?? ''])?.body;
  if (!phase) problems.push(`"${word}" is not a course word`);
  else if (!body) problems.push(`"${word}": there is no picture called ${name}`);
  else phases.set(phase, { ...phases.get(phase), [word]: body.replace(/\.(\d\d)\d+/g, '.$1') });
}
if (problems.length) throw new Error(problems.join('\n'));
for (const [phase, pictures] of phases) await writeFile(new URL(`art-${phase}.json`, folder), JSON.stringify(pictures));

console.log(`${Object.keys(ART).length} pictures, ${countries.length} outlines`);
