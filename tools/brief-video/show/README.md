# The Daily Brief show

Turns an `episode.json` into an animated news round-up (maps, charts, timelines, "who says what", music, subtitles).
Style approved by the owner on 22 December 2026 ("Sample A"). `example.json` is a complete, checked episode: copy its shape.

```
pip install --break-system-packages kokoro-onnx soundfile pillow numpy playwright
python3 tools/brief-video/show/make.py check  /home/claude/show/episode.json
python3 tools/brief-video/show/make.py voice  /home/claude/show/episode.json /home/claude/show/out    # about 10 min
python3 tools/brief-video/show/make.py look   /home/claude/show/episode.json /home/claude/show/out    # then LOOK at every look_*.jpg and thumbnail.jpg
python3 tools/brief-video/show/make.py render /home/claude/show/episode.json /home/claude/show/out    # about 30 min
```
Keep working files outside the repository. Run `voice` and `render` in the background and wait for them.
After changing only visuals, run `voice` again (the speech is cached) and then `look`.
Output: `brief.webm` (under 6.1 MB: larger files do not go through Chrome), `thumbnail.jpg`, `package.json`
(ready titles, descriptions, tags and the comment question for YouTube and Rumble), `chapters.txt`, `captions.srt`.

## Programme order
1. `tease`: 3 or 4 headlines. The FIRST line says what is at stake in under 20 words, ideally as a real question the episode answers. No greeting.
2. `ident` (automatic words).
3. For each story: `opener`, then 3 to 7 scenes. Lead story first. In opener 1, promise one thing that comes later, and deliver it.
4. `number` once: the number of the day.
5. `points` "What to watch" (part "Watch"), then a closing `number` with `kick: "The takeaway"`, which ends with a question for the comments and an invitation to subscribe.

About 1,450 to 1,600 words gives 10 to 11 minutes. At most 7 parts. Change what is on screen every 5 to 10 seconds.
Use short spoken sentences. Write numbers in the narration as words a listener can follow; put exact figures on screen.

## Scenes
Every scene after the ident has `part` (short, repeated from the previous scene if left out), `title` (about 24 characters), `say`, `source`.
`at` is a phrase copied from `say`: the item appears when the narrator reaches it. `*text*` is gold.

| type | fields |
|---|---|
| `tease` | `items`: `kick`, `title` (2 lines with `\n`), `say`, `view`, `pins` |
| `opener` | `chapter` (searchable YouTube chapter name), `title` (2 lines), `sub`, `view`, `fill` |
| `map` | `view` [lon, lat, degrees wide] = the point of interest, shown right of centre; `fill` countries; `pins` {lon, lat, label, at}; `places` {lon, lat, text, size}; `route` {points, at}; `stats` {big, label, at}; `notes` {text, at} |
| `claims` | up to 3 `items`: `who`, `head`, `text`, `at`, `unclear` |
| `figures` | up to 3 `items`: `big`, `label`, `text`, `at` |
| `timeline` | up to 5 `items`: `date`, `text`, `at`, `now` |
| `bars` | `chart`, up to 5 `items`: `label`, `value` (may be negative), `show`, `at`, `red` |
| `line` | `chart`, `points` [[label, value, shown]], `at` |
| `points` | up to 4 `items`: `head`, `text`, `at` |
| `number` | `big`, `text`, `big_at`, `text_at` |

## Rules the tool enforces
- Nothing about Pakistan or the rest of South Asia, in words or on maps.
- No fills for countries with disputed borders (Ukraine, Russia, Israel, China and others): use pins or place names.
- Titles without capitals, exclamation marks or hype. YouTube title: 80 characters at most, curiosity plus the key search words. Rumble title: 100 characters at most; it may be the same or a plainer, more searchable version.
- Thumbnail: 5 words at most, and the video must answer it.

## Rules you must keep
Every figure on screen is verified and has a `source`. Two sources for casualties and disputed facts. Mark analysis as "GSSO assessment".
Charts compare like with like (same series and unit). Never show a number that was not published, unless it is labelled as derived.
