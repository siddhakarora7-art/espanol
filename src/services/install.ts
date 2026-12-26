/** Putting ESPAÑOL on the Home Screen, in the Dock or among your programs. */

export type InstallWay =
  | 'installed'
  /** The browser can do it when asked. */
  | 'button'
  /** Only the person can do it, from the Share menu. The installed app then has its own, empty storage. */
  | 'iphone' | 'ipad' | 'mac-safari'
  | 'none';

interface InstallPrompt extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

export function wayFor({ userAgent, touchPoints, standalone, canPrompt }: { userAgent: string; touchPoints: number; standalone: boolean; canPrompt: boolean }): InstallWay {
  if (standalone) return 'installed';
  if (canPrompt) return 'button';
  if (/iPhone|iPod/.test(userAgent)) return 'iphone';
  // An iPad calls itself a Mac, but no Mac has a touch screen.
  if (/iPad/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) return 'ipad';
  // Safari can do this from version 17 on.
  const safari = /Macintosh.* Version\/(\d+)[\d.]* Safari\//.exec(userAgent);
  return safari && Number(safari[1]) >= 17 ? 'mac-safari' : 'none';
}

/** Browsers whose installed app starts empty, and which may clear a site you haven't opened for a week. */
export const isApple = (way: InstallWay) => way === 'iphone' || way === 'ipad' || way === 'mac-safari';

/** On these, a file is saved through the Share sheet. Ordinary downloads are unreliable in an installed app. */
export const savesByShare = () => /iPhone|iPod|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

let offered: InstallPrompt | undefined;
const standalone = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
const work = () => wayFor({ userAgent: navigator.userAgent, touchPoints: navigator.maxTouchPoints, standalone: standalone(), canPrompt: offered !== undefined });
let way: InstallWay = 'matchMedia' in globalThis ? work() : 'none';
const listeners = new Set<() => void>();
const refresh = () => { way = work(); listeners.forEach((tell) => tell()); };

globalThis.addEventListener?.('beforeinstallprompt', (e) => { e.preventDefault(); offered = e as InstallPrompt; refresh(); });
globalThis.addEventListener?.('appinstalled', () => { offered = undefined; way = 'installed'; listeners.forEach((tell) => tell()); });

export const install = {
  get: () => way,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  async ask() {
    const prompt = offered;
    if (!prompt) return;
    await prompt.prompt();
    // The browser allows each offer to be used once.
    if ((await prompt.userChoice).outcome === 'dismissed') { offered = undefined; refresh(); }
  },
};
