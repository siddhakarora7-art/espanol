/** Small, fast, stable 53-bit string hash (cyrb53). Not for security. */
export function hash(text: string): number {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return 4294967296 * (2097151 & b) + (a >>> 0);
}

/** Shuffles the same way every time for the same seed. */
export function shuffle<T>(items: readonly T[], seed: string): T[] {
  return items
    .map((item, i) => ({ item, key: hash(`${seed}#${i}`) }))
    .sort((x, y) => x.key - y.key)
    .map((x) => x.item);
}
