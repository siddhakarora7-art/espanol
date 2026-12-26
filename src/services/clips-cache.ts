/** Shared by the app and its service worker. Every site on this address shares its storage, so the name says whose it is. */
export const AUDIO_CACHE = 'espanol-audio';

/** The app's own downloads carry a `?`, so the service worker lets them through and they are stored once. */
export const isClip = (url: string) => /\/audio\/p\d\/[0-9a-z]+\.m4a$/.test(url);
