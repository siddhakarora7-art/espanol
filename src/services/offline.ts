import { PHASES, phaseOf, WORLD } from '../content/phases.ts';
import { AUDIO_CACHE } from './clips-cache.ts';

/** Keeps the app and its recordings on this device, and swaps in new versions when you say so. */

export interface PhaseAudio { phase: number; have: number; of: number; bytes: number }
export interface Offline {
  /** Whether the app itself opens without a connection. It is tried again each time the app opens. */
  app: 'preparing' | 'ready' | 'interrupted' | 'unavailable';
  /** A new version is waiting, or another tab has already moved to it. */
  update?: 'waiting' | 'elsewhere';
  /** What is recorded so far. Undefined until it has been counted, or if this browser can't store it. */
  phases?: PhaseAudio[];
  /** The phases being downloaded now. */
  busy?: number[];
  problem?: 'failed' | 'full';
}

let state: Offline = { app: 'preparing' };
const listeners = new Set<() => void>();
const update = (change: Partial<Offline>) => {
  state = { ...state, ...change };
  listeners.forEach((tell) => tell());
};

const HOUR = 3_600_000;
let accepted = false;
let waiting: ServiceWorker | null = null;

/** Runs once, when the app starts. */
export async function startOffline() {
  const workers = navigator.serviceWorker as ServiceWorkerContainer | undefined;
  if (!workers || !import.meta.env.PROD) { update({ app: 'unavailable' }); return; }
  let controlled = workers.controller !== null;
  workers.addEventListener('controllerchange', () => {
    if (accepted) location.reload();
    else if (controlled) update({ update: 'elsewhere' });
    controlled = true;
  });
  try {
    const registration = await workers.register('./sw.js');
    const look = () => {
      // Only an update waits. The first version starts by itself.
      if (!registration.waiting || !registration.active) return;
      waiting = registration.waiting;
      update({ update: 'waiting' });
    };
    look();
    registration.addEventListener('updatefound', () => registration.installing?.addEventListener('statechange', look));
    // An installed app can stay open for weeks, so it looks for a new version when you come back to it.
    let checked = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || Date.now() - checked < HOUR) return;
      checked = Date.now();
      registration.update().catch(() => {});
    });
    const first = registration.installing;
    first?.addEventListener('statechange', () => { if (first.state === 'redundant' && !registration.active) update({ app: 'interrupted' }); });
    await workers.ready;
    update({ app: 'ready' });
  } catch (e) {
    // A browser that forbids it says so. Anything else is the connection.
    update({ app: e instanceof DOMException && e.name === 'SecurityError' ? 'unavailable' : 'interrupted' });
  }
}

/** Moves to the new version. Everything you've done is already saved. */
export function acceptUpdate() {
  if (state.update === 'elsewhere' || !waiting) { location.reload(); return; }
  accepted = true;
  waiting.postMessage('update');
}

const recordings = async () => (await import('virtual:recordings')).default;
const urlOf = (phase: number, id: string) => new URL(`${import.meta.env.BASE_URL}audio/p${phase}/${id}.m4a`, document.baseURI).href;
const storedUrls = async (cache: Cache) => new Set((await cache.keys()).map((request) => request.url));

let counts = 0;
/** Counts what is really stored, rather than trusting a note of what was downloaded. */
export async function countRecordings() {
  const mine = ++counts;
  try {
    const [index, stored] = await Promise.all([recordings(), caches.open(AUDIO_CACHE).then(storedUrls)]);
    if (mine !== counts) return; // A newer count has started, so this one is already out of date.
    update({ phases: Object.entries(index).map(([phase, { ids, bytes }]) => ({ phase: Number(phase), of: ids.length, bytes, have: ids.filter((id) => stored.has(urlOf(Number(phase), id))).length })) });
  } catch {
    update({ phases: undefined });
  }
}

/** The phase you are in, the next one, then the conversations and places. In the order they're needed. */
export const phasesAhead = (day: number): number[] => [...[phaseOf(day), phaseOf(day) + 1].filter((phase) => phase <= PHASES.length), WORLD];

const AT_ONCE = 16;
/** How long to wait before each new try, in milliseconds. One lost request shouldn't end a long download. */
const RETRIES = [500, 2000];
let stopped = false;
export const stopDownload = () => { stopped = true; };

/** Downloads whatever is missing from these phases. It can be stopped and picked up again at any point. */
export async function download(phases: readonly number[]) {
  if (state.busy) return;
  stopped = false;
  update({ busy: [...phases], problem: undefined });
  try {
    // One tab at a time is enough.
    if (navigator.locks) await navigator.locks.request('espanol-recordings', { ifAvailable: true }, (lock) => (lock ? fetchMissing(phases) : undefined));
    else await fetchMissing(phases);
  } catch (e) {
    update({ problem: e instanceof DOMException && e.name === 'QuotaExceededError' ? 'full' : 'failed' });
  }
  await countRecordings();
  update({ busy: undefined });
}

async function fetchMissing(phases: readonly number[]) {
  const index = await recordings();
  const cache = await caches.open(AUDIO_CACHE);
  const stored = await storedUrls(cache);
  const missing = phases.flatMap((phase) => (index[phase]?.ids ?? []).map((id) => urlOf(phase, id))).filter((url) => !stored.has(url)).reverse();
  const total = missing.length;
  let told = 0;
  const work = async () => {
    for (let url = missing.pop(); url && !stopped; url = missing.pop()) {
      const ask = () => fetch(`${url}?keep`, { priority: 'low' }).then((r) => (r.status === 200 ? r : undefined), () => undefined);
      let response = await ask();
      for (const wait of RETRIES) {
        if (response || stopped) break;
        await new Promise((resolve) => setTimeout(resolve, wait));
        response = await ask();
      }
      if (!response) {
        if (stopped) return;
        missing.length = 0;
        throw new Error('A recording could not be downloaded.');
      }
      await cache.put(url, response);
      if (Date.now() - told > 1000 && total > AT_ONCE) { told = Date.now(); void countRecordings(); }
    }
  };
  // When one fails the others finish what they have in hand, so that the count afterwards is right.
  const failed = (await Promise.allSettled(Array.from({ length: AT_ONCE }, work))).find((result) => result.status === 'rejected');
  if (failed) throw failed.reason;
  // Recordings that a later version replaced are no longer needed.
  const current = new Set(Object.entries(index).flatMap(([phase, { ids }]) => ids.map((id) => urlOf(Number(phase), id))));
  if (!stopped) await Promise.all([...stored].filter((url) => !current.has(url)).map((url) => cache.delete(url)));
}

export async function removeRecordings(phase: number) {
  const cache = await caches.open(AUDIO_CACHE);
  const index = await recordings();
  await Promise.all((index[phase]?.ids ?? []).map((id) => cache.delete(urlOf(phase, id))));
  await countRecordings();
}

export const offline = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
};
