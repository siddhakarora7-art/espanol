export type MicrophoneProblem = 'unsupported' | 'blocked' | 'missing' | 'failed';

export interface Take { bytes: ArrayBuffer; type: string; seconds: number }

export class MicrophoneError extends Error {
  readonly problem: MicrophoneProblem;
  constructor(problem: MicrophoneProblem) {
    super(problem);
    this.problem = problem;
  }
}

const TYPES = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];
/** Long enough for a paragraph, short enough not to fill the device if you forget to stop. */
export const LONGEST = 180;

/** Starts recording. The returned function stops, releases the microphone and gives you the clip. */
export async function startRecording(onLimit: () => void): Promise<() => Promise<Take>> {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new MicrophoneError('unsupported');
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (e) {
    const name = e instanceof DOMException ? e.name : '';
    throw new MicrophoneError(name === 'NotAllowedError' || name === 'SecurityError' ? 'blocked' : name === 'NotFoundError' ? 'missing' : 'failed');
  }
  const release = () => stream.getTracks().forEach((track) => track.stop());
  try {
    const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const parts: Blob[] = [];
    recorder.addEventListener('dataavailable', (e) => { if (e.data.size) parts.push(e.data); });
    const stopped = new Promise<void>((resolve) => recorder.addEventListener('stop', () => resolve(), { once: true }));
    recorder.start();
    const from = performance.now();
    const limit = setTimeout(onLimit, LONGEST * 1000);
    return async () => {
      clearTimeout(limit);
      const seconds = (performance.now() - from) / 1000;
      if (recorder.state !== 'inactive') recorder.stop();
      await stopped;
      release();
      const blob = new Blob(parts, { type: recorder.mimeType || type || 'audio/mp4' });
      if (!blob.size) throw new MicrophoneError('failed');
      return { bytes: await blob.arrayBuffer(), type: blob.type, seconds };
    };
  } catch {
    release();
    throw new MicrophoneError('failed');
  }
}

/** The loudness of a clip in equal slices, for drawing, or undefined if this browser cannot decode it. */
export async function waveform(bytes: ArrayBuffer, perSecond = 24): Promise<{ peaks: number[]; seconds: number } | undefined> {
  try {
    const decoded = await new OfflineAudioContext(1, 1, 44_100).decodeAudioData(bytes.slice(0));
    const data = decoded.getChannelData(0);
    const count = Math.max(1, Math.round(decoded.duration * perSecond));
    const size = Math.floor(data.length / count);
    const peaks = Array.from({ length: count }, (_, i) => {
      let top = 0;
      for (let j = i * size; j < (i + 1) * size; j++) top = Math.max(top, Math.abs(data[j]!));
      return top;
    });
    const loudest = Math.max(...peaks, 0.001);
    return { peaks: peaks.map((p) => p / loudest), seconds: decoded.duration };
  } catch {
    return undefined;
  }
}
