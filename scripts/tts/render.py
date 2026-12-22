"""Renders Spanish speech clips to AAC with Piper. Build-time only: the app never runs this.

Usage: python render.py MANIFEST.json OUTPUT_DIR --voices VOICE_DIR [--jobs N]

The manifest is a list of {"id", "text", "voice", "speed"?}. Clips that already exist are
skipped, so an interrupted run can simply be started again.
"""
import argparse
import array
import json
import math
import subprocess
import sys
import tempfile
import wave
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

VOICES = {
    "mx-a": ("es_MX-ald-medium", None),
    "mx-b": ("es_MX-claude-high", None),
    "es-a": ("es_ES-davefx-medium", None),
    "es-m": ("es_ES-sharvard-medium", 0),
    "es-f": ("es_ES-sharvard-medium", 1),
}
PAD_SECONDS = 0.12
SILENCE = 0.01
PEAK = 0.89
LOUDNESS = 0.12
# Piper sometimes rushes a short phrase. Anything this short must stay under this many letters a second.
SHORT = 30
MAX_PACE = 14.0
GOOD_PACE = 11.0
_loaded = {}


def load(model, voice_dir):
    if model not in _loaded:
        from piper_tts import PiperVoice
        _loaded[model] = PiperVoice.load(str(Path(voice_dir) / f"{model}.onnx"))
    return _loaded[model]


def trim(samples, rate):
    """Cuts leading and trailing silence to a short, even pad."""
    limit = int(SILENCE * 32767)
    first = next((i for i, s in enumerate(samples) if abs(s) > limit), 0)
    last = next((i for i in range(len(samples) - 1, -1, -1) if abs(samples[i]) > limit), 0)
    pad = array.array("h", [0] * int(PAD_SECONDS * rate))
    return pad + samples[first:last + 1] + pad


def level(samples):
    """Brings every voice to a similar loudness, with headroom so AAC cannot clip."""
    if not samples:
        return samples
    peak = max(abs(s) for s in samples) / 32767
    rms = math.sqrt(sum(s * s for s in samples) / len(samples)) / 32767
    if peak == 0:
        return samples
    gain = min(LOUDNESS / rms, PEAK / peak)
    return array.array("h", (int(s * gain) for s in samples))


def letters(text):
    return max(1, sum(c.isalpha() for c in text))


def pace(samples, rate, text):
    return letters(text) / max(0.05, len(samples) / rate - 2 * PAD_SECONDS)


def rushed(samples, rate, text):
    return letters(text) <= SHORT and pace(samples, rate, text) > MAX_PACE


def problems(samples, rate, text):
    if not samples:
        return ["empty"]
    seconds = len(samples) / rate
    loudness = math.sqrt(sum(s * s for s in samples) / len(samples)) / 32767
    clipped = sum(1 for s in samples if abs(s) >= 32767) / len(samples)
    per_letter = 1 / pace(samples, rate, text)
    found = []
    if loudness < 0.01:
        found.append(f"nearly silent ({loudness:.3f})")
    if clipped > 0.001:
        found.append(f"clipped ({clipped:.2%})")
    if not 0.03 < per_letter < 0.30:
        found.append(f"unlikely length ({seconds:.2f}s)")
    if rushed(samples, rate, text):
        found.append(f"rushed ({pace(samples, rate, text):.1f} letters a second)")
    return found


def render(job):
    clip, out_dir, voice_dir = job
    target = Path(out_dir) / f"{clip['id']}.m4a"
    if target.exists():
        return clip["id"], None, []
    from piper_tts import SynthesisConfig
    model, speaker = VOICES[clip["voice"]]
    stretch = 1 / clip.get("speed", 1.0)
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp) / "clip.wav"
        for _ in range(4):
            config = SynthesisConfig(speaker_id=speaker, length_scale=stretch)
            with wave.open(str(raw), "wb") as f:
                load(model, voice_dir).synthesize_wav(clip["text"], f, syn_config=config)
            with wave.open(str(raw), "rb") as f:
                rate = f.getframerate()
                samples = level(trim(array.array("h", f.readframes(f.getnframes())), rate))
            if not rushed(samples, rate, clip["text"]):
                break
            stretch *= min(1.6, pace(samples, rate, clip["text"]) / GOOD_PACE)
        found = problems(samples, rate, clip["text"])
        with wave.open(str(raw), "wb") as f:
            f.setnchannels(1)
            f.setsampwidth(2)
            f.setframerate(rate)
            f.writeframes(samples.tobytes())
        partial = Path(tmp) / "clip.m4a"
        subprocess.run(
            ["afconvert", "-f", "m4af", "-d", "aac", "-b", "48000", str(raw), str(partial)],
            check=True, capture_output=True,
        )
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(partial.read_bytes())
    return clip["id"], len(samples) / rate, found


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest")
    parser.add_argument("output")
    parser.add_argument("--voices", required=True)
    parser.add_argument("--jobs", type=int, default=4)
    args = parser.parse_args()
    clips = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    # Grouping by voice means each worker loads as few models as possible.
    clips.sort(key=lambda c: VOICES[c["voice"]][0])
    jobs = [(c, args.output, args.voices) for c in clips]
    total, made, bad = 0.0, 0, []
    with ProcessPoolExecutor(args.jobs) as pool:
        for clip_id, seconds, found in pool.map(render, jobs, chunksize=max(1, len(jobs) // (args.jobs * 4))):
            if seconds is not None:
                made, total = made + 1, total + seconds
            bad += [f"{clip_id}: {p}" for p in found]
    print(f"{made} rendered, {len(clips) - made} already present, {total:.1f}s of audio")
    if bad:
        print("\n".join(bad), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
