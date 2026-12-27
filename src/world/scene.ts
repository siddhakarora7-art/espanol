import type { Bilingual } from '../content/syllabus-types.ts';
import type { Voice } from '../content/clip-id.ts';

/** A place you can look around in. Its objects are drawn elsewhere: this says what they are and where. */
export interface SceneObject extends Bilingual {
  id: string;
  example: Bilingual;
  /** In a flat scene, the middle of the object as a share of the picture. In a 3D scene, a point in space. */
  at: [number, number] | [number, number, number];
}
export interface SceneTask extends Bilingual { id: string; who: string; find: string; why: string }
export interface Scene {
  id: string;
  title: Bilingual;
  day: number;
  /** Drawn in 3D, with a still picture for devices that can't. */
  deep: boolean;
  /** Reads the names of things. */
  voice: Voice;
  /** Whoever asks you to find them. */
  asks: Voice;
  setting: string;
  /** The conversation that takes place here. */
  talk: string;
  objects: SceneObject[];
  tasks: SceneTask[];
}

type Info = Omit<Scene, 'objects' | 'tasks' | 'title'> & { title: string };

/**
 * Reads a scene.
 *   id @ x y [z] = el vaso | the glass :: es | en
 *   ? Rosa: es | en => id // why
 */
export function scene(info: Info, text: string): Scene {
  const [es, en] = info.title.split(' | ');
  const result: Scene = { ...info, title: { es: es!, en: en! }, objects: [], tasks: [] };
  const pair = (s: string): Bilingual => { const [a, b] = s.split(' | ').map((x) => x.trim()); if (!a || !b) throw new Error(`${info.id}: "${s}"`); return { es: a, en: b }; };
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith('?')) {
      const [, who, said, find, why] = line.match(/^\? ([^:]+): (.+?) => (\w+) \/\/ (.+)$/)!;
      result.tasks.push({ id: `${info.id}-${result.tasks.length}`, who: who!, ...pair(said!), find: find!, why: why! });
    } else {
      const [, id, at, name, example] = line.match(/^(\w+) @ ([-\d. ]+) = (.+?) :: (.+)$/)!;
      result.objects.push({ id: id!, at: at!.split(' ').map(Number) as SceneObject['at'], ...pair(name!), example: pair(example!) });
    }
  }
  return result;
}
