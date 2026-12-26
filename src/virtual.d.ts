/** Which recordings exist, by phase. Written by the build from the files in public/audio. */
declare module 'virtual:recordings' {
  const recordings: Record<number, { ids: string[]; bytes: number }>;
  export default recordings;
}
