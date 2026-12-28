/** Small settings, kept in LocalStorage. Learning progress lives in the database instead. */
export const THEMES = ['dark', 'light', 'system'] as const;
export const SPEEDS = [0.7, 0.85, 1] as const;
export const MOTIONS = ['system', 'reduce'] as const;

/** Which look of the app these settings were made for. The second one starts light. */
const LOOK = 2;

export interface Preferences {
  look: typeof LOOK;
  theme: (typeof THEMES)[number];
  speed: (typeof SPEEDS)[number];
  motion: (typeof MOTIONS)[number];
  welcomed: boolean;
  /** The device voice for single words. Empty means the best one available. */
  voice: string;
  /** Download the recordings you'll need next without being asked. */
  autoDownload: boolean;
  /** When you last saved a backup file. 0 means never. */
  backedUpAt: number;
  /** You have seen how to keep your progress safe in this browser. */
  safetySeen: boolean;
}

export const DEFAULTS: Preferences = { look: LOOK, theme: 'light', speed: 1, motion: 'system', welcomed: false, voice: '', autoDownload: true, backedUpAt: 0, safetySeen: false };
const KEY = 'espanol.preferences';

/** Keeps every valid setting and replaces anything damaged or unknown with its default. */
export function readPreferences(stored: string | null): Preferences {
  let raw: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(stored ?? '{}');
    if (parsed && typeof parsed === 'object') raw = parsed as Record<string, unknown>;
  } catch { /* Damaged settings fall back to the defaults. */ }
  const pick = <T>(allowed: readonly T[], value: unknown, fallback: T) => (allowed.includes(value as T) ? (value as T) : fallback);
  return {
    look: LOOK,
    // Dark used to be the default, so a dark setting from then isn't a choice anyone made.
    theme: raw.look !== LOOK && raw.theme === 'dark' ? DEFAULTS.theme : pick(THEMES, raw.theme, DEFAULTS.theme),
    speed: pick(SPEEDS, raw.speed, DEFAULTS.speed),
    motion: pick(MOTIONS, raw.motion, DEFAULTS.motion),
    welcomed: raw.welcomed === true,
    voice: typeof raw.voice === 'string' ? raw.voice : DEFAULTS.voice,
    autoDownload: raw.autoDownload !== false,
    backedUpAt: typeof raw.backedUpAt === 'number' && raw.backedUpAt > 0 ? raw.backedUpAt : DEFAULTS.backedUpAt,
    safetySeen: raw.safetySeen === true,
  };
}

const load = () => {
  try { return readPreferences(localStorage.getItem(KEY)); } catch { return DEFAULTS; }
};

let current = load();
const listeners = new Set<() => void>();

export const preferences = {
  get: () => current,
  set(change: Partial<Preferences>) {
    current = { ...current, ...change };
    // With storage blocked, settings still apply until the page closes.
    try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* handled above */ }
    listeners.forEach((tell) => tell());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
};

// Another tab changed a setting.
globalThis.addEventListener?.('storage', (e) => {
  if (e.key !== KEY) return;
  current = load();
  listeners.forEach((tell) => tell());
});
