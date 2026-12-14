# Narrated video

Use video for a causal sequence, changing scale, invisible process or worked demonstration where synchronized speech and motion make understanding easier. Keep it optional to watch inside the lesson. A learner who skips it should still be able to practice.

## Design around the spoken explanation

1. Open with the question or a visible puzzle. Storyboard each beat as a short spoken idea, a specific visual change and a takeaway. End by inviting a prediction in the interactive model. Reuse its terms, colors, geometry and examples.
2. Write for the ear. Explain the important visual change aloud. Leave a breath for comparisons. Give each symbol a consistent pronunciation. Read formulas and code naturally. Check names and technical terms in the actual recording.
3. Use an appropriate, natural voice for the learner's language. Prefer a quality recording or available authorized speech tool. Keep private material local unless the user authorizes transmission. Respect limits on paid services and voice rights. Check local voices with `say -v '?'` on macOS. Listen to a short sample before committing.
4. Time the animation to the **recorded speech**. Hold key states long enough to inspect. Keep spatial continuity, legible labels and clear space for captions. Use purposeful motion and a consistent visual composition. Avoid walls of text, decorative stock footage and reading slides aloud.

## Build a local speech timeline

Use [narration.py](../scripts/narration.py) with Python 3 and FFmpeg to prepare short clips. Save a UTF-8 JSON array with one natural caption per entry. This example uses a separate recording for each line.

```json
[
  {"text":"What happens when we double the width?", "audio":"voice/width.wav"},
  {"text":"Each row now holds twice as many tiles.", "audio":"voice/rows.wav"}
]
```

Audio paths are relative to the JSON file. Omit the `audio` field to synthesize that cue with the installed macOS voice. Keep the voice consistent. From the lesson directory, substitute the resolved skill path for `$SKILL_DIR`.

```sh
python3 "$SKILL_DIR/scripts/narration.py" cues.json speech --gap-ms 180
```

Choose a fresh output directory. Optionally add `--voice` with a local voice name. If macOS produces empty clips, check speech permissions and use an approved execution path or supplied recording. The helper emits `narration.wav`, `captions.vtt`, `transcript.txt` and `timeline.json`. Use `duration_ms` and each entry's `start_ms` and `end_ms` in `cues` to schedule scenes. Split dense lines at phrase boundaries, check caption reading time and proofread the transcript.

## Render and review

Create the actual visual track with an available renderer. For example, draw vector diagrams at 30 fps, using the timestamp of each frame to calculate the exact model state, and encode frames to H.264 in `visuals.mp4`. Use an even frame size, typically 1920×1080. Render at least `ceil(duration_ms * fps / 1000)` frames so the final word is intact. Follow host approval rules for tools that launch a browser.

For a pre-rendered H.264 visual track of the correct length, this example muxes the narration and normalizes speech. Adjust levels after listening.

```sh
ffmpeg -n -i visuals.mp4 -i speech/narration.wav -map 0:v:0 -map 1:a:0 \
  -c:v copy -af loudnorm=I=-16:TP=-1.5:LRA=7 -ar 48000 -c:a aac -b:a 160k \
  -movflags +faststart lesson.mp4
ffprobe -v error -show_entries stream=codec_type,codec_name,duration -of json lesson.mp4
```

- Confirm both tracks, non-silent audio, correct duration and complete playback. Watch representative frames, every transition and the ending. Listen for intelligibility, pronunciation, clipping and sync. Fix mismatches and render again.
- Deliver the encoded file, synchronized WebVTT and a readable transcript. Embed a responsive player with controls, a helpful poster frame, captions in the right language, pause, seek and replay. Never autoplay with sound. Test tracks from the real delivery origin. For local-file caption restrictions, bundle cues with the page or serve all files from the same local origin.
- If voice or rendering is genuinely blocked, keep the interactive explanation usable. Provide the best available step-through visuals and transcript, state which part is missing, and avoid representing a script, silent clip or browser speech button as a finished voiced video.
