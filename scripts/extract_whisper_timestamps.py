#!/usr/bin/env python3
"""استخراج توقيتات الكلمات والجمل بدقة عالية عبر faster-whisper."""

import argparse
import json
import os
import subprocess
import sys
import numpy as np
from faster_whisper import WhisperModel


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Extract word-level and segment-level timestamps from an audio file using faster-whisper."
    )
    parser.add_argument(
        "--audio",
        required=True,
        help="Path to the input audio file (mp3/wav/m4a).",
    )
    parser.add_argument(
        "--out",
        required=True,
        help="Path to write the output timestamps JSON file.",
    )
    parser.add_argument(
        "--language",
        default="ar",
        help="Language code for transcription (default: ar).",
    )
    parser.add_argument(
        "--model",
        default="small",
        help="faster-whisper model size (default: small).",
    )
    parser.add_argument(
        "--prompt",
        default=None,
        help="Optional initial_prompt to improve Arabic terms/numbers accuracy.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()

    if not os.path.isfile(args.audio):
        print(f"Error: Input audio file not found: {args.audio}", file=sys.stderr)
        return 1

    out_dir = os.path.dirname(os.path.abspath(args.out))
    if out_dir:
        os.makedirs(out_dir, exist_ok=True)

    print(f"Loading faster-whisper model ({args.model})...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    print(f"Decoding {args.audio} via ffmpeg to 16kHz float32 numpy array...")
    cmd = [
        "ffmpeg", "-loglevel", "error", "-i", args.audio,
        "-f", "s16le",
        "-acodec", "pcm_s16le",
        "-ar", "16000",
        "-ac", "1",
        "-"
    ]
    proc = subprocess.run(cmd, capture_output=True, check=True)
    audio_np = np.frombuffer(proc.stdout, dtype=np.int16).astype(np.float32) / 32768.0

    print(f"Transcribing audio array of shape {audio_np.shape} ({len(audio_np)/16000:.2f}s)...")
    segments, _info = model.transcribe(
        audio_np,
        language=args.language,
        word_timestamps=True,
        condition_on_previous_text=False,
        initial_prompt=args.prompt,
    )

    words_list = []
    segments_list = []

    for s in segments:
        seg_dict = {
            "start": round(s.start, 2),
            "end": round(s.end, 2),
            "text": s.text.strip(),
            "words": []
        }
        if s.words:
            for w in s.words:
                w_dict = {
                    "word": w.word.strip(),
                    "start": round(w.start, 2),
                    "end": round(w.end, 2),
                    "probability": round(w.probability, 2)
                }
                seg_dict["words"].append(w_dict)
                words_list.append(w_dict)
        segments_list.append(seg_dict)

    result = {
        "audio": args.audio.replace("\\", "/"),
        "duration": round(len(audio_np) / 16000, 2),
        "language": args.language,
        "words": words_list,
        "segments": segments_list
    }

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    print(f"Extracted {len(words_list)} words across {len(segments_list)} segments -> {args.out}")
    for idx, seg in enumerate(segments_list):
        print(f"Segment {idx+1}: [{seg['start']}s -> {seg['end']}s] {seg['text']}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
