#!/usr/bin/env python3
"""Time short captions and visual cues from recorded speech or macOS say."""

import argparse
import html
import json
import subprocess
import tempfile
import wave
from pathlib import Path

RATE = 48_000


def timestamp(ms):
    hours, ms = divmod(ms, 3_600_000)
    minutes, ms = divmod(ms, 60_000)
    seconds, ms = divmod(ms, 1000)
    return f"{hours:02}:{minutes:02}:{seconds:02}.{ms:03}"


def speech(cue, source, tmp, voice):
    if "audio" in cue:
        name = cue["audio"]
        if not isinstance(name, str) or not name.strip() or Path(name).is_absolute():
            raise ValueError("audio must be a relative path to a local recording")
        path = (source.parent / name).resolve()
        if not path.is_file():
            raise ValueError(f"missing recording {path}")
    else:
        path = tmp / "line.aiff"
        args = ["-v", voice] if voice else []
        subprocess.run(["say", *args, "-o", str(path)], check=True,
                       input=cue["text"].encode("utf-8"))

    data = subprocess.run(
        ["ffmpeg", "-v", "error", "-nostdin", "-protocol_whitelist", "file",
         "-i", str(path), "-map", "0:a:0", "-ac", "1", "-ar", str(RATE),
         "-f", "s16le", "pipe:1"], check=True, stdout=subprocess.PIPE,
    ).stdout
    if len(data) < RATE * 2 // 1000 or not any(data):
        hint = " Check local speech permissions or supply a recording." if "audio" not in cue else ""
        raise ValueError(f"empty or silent audio.{hint}")
    return data


def prepare(args, tmp):
    lines = json.loads(args.source.read_text(encoding="utf-8"))
    if not isinstance(lines, list) or not lines:
        raise ValueError("expected a nonempty JSON array of caption objects")
    gap = bytes(args.gap_ms * (RATE // 1000) * 2)
    cues = []
    vtt = ["WEBVTT\n\n"]
    with wave.open(str(tmp / "narration.wav"), "wb") as wav:
        wav.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        for i, line in enumerate(lines, 1):
            if (not isinstance(line, dict) or set(line) - {"text", "audio"}
                    or not isinstance(line.get("text"), str) or not line["text"].strip()):
                raise ValueError(f"cue {i} needs nonempty text and optional audio only")
            text = line["text"] = " ".join(line["text"].split())
            try:
                pcm = speech(line, args.source, tmp, args.voice)
            except (OSError, ValueError, subprocess.CalledProcessError) as error:
                raise ValueError(f"cue {i}: {error}") from error
            if i > 1:
                wav.writeframesraw(gap)
            start = round(wav.tell() * 1000 / RATE)
            wav.writeframesraw(pcm)
            end = round(wav.tell() * 1000 / RATE)
            cues.append(dict(text=text, start_ms=start, end_ms=end))
            vtt.append(f"{timestamp(start)} --> {timestamp(end)}\n{html.escape(text, quote=False)}\n\n")

    timeline = dict(duration_ms=end, cues=cues)
    (tmp / "timeline.json").write_text(json.dumps(timeline, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (tmp / "captions.vtt").write_text("".join(vtt), encoding="utf-8")
    transcript = "".join(c["text"] + "\n" for c in cues)
    (tmp / "transcript.txt").write_text(transcript, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help='JSON array of {"text": "...", "audio": "optional.wav"}')
    parser.add_argument("out", type=Path, help="new output directory")
    parser.add_argument("--voice", help="installed macOS voice for cues without recordings")
    parser.add_argument("--gap-ms", type=int, default=180, help="silence between clips (default 180 ms)")
    args = parser.parse_args()
    if not 0 <= args.gap_ms <= 60_000:
        parser.error("--gap-ms must be between 0 and 60000")
    if args.out.exists() or args.out.is_symlink():
        parser.error(f"choose a new output directory, {args.out} already exists")
    try:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=args.out.parent) as folder:
            tmp = Path(folder)
            prepare(args, tmp)
            args.out.mkdir()
            for name in ("narration.wav", "captions.vtt", "transcript.txt", "timeline.json"):
                (tmp / name).rename(args.out / name)
    except (OSError, ValueError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
