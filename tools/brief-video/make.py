#!/usr/bin/env python3
"""Turn a video script into a narrated slide video for the GSSO Daily Brief.

  pip install kokoro-onnx soundfile pillow numpy    (ffmpeg must be installed)
  python3 make.py script.md OUTDIR

Script format:
  title: Headline
  thumb: 3 to 5 big words for the thumbnail
  date: 2026-12-22

  ## Slide heading
  - short on-screen point (up to 4)
  Narration paragraphs (spoken, not shown).

Writes OUTDIR/brief.webm (kept under 3.7 MB so it can be uploaded through the browser),
OUTDIR/thumbnail.jpg and OUTDIR/chapters.txt.
Narrator: Kokoro bm_fable, speed 0.92 (the owner's chosen British male voice).
"""
import os, re, sys, subprocess, textwrap, urllib.request, datetime
import numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont

VOICE, SPEED, LIMIT = 'bm_fable', 0.92, 3_700_000
REL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
CACHE = os.path.expanduser('~/.cache/gsso-voice')
BURGUNDY, CREAM, GOLD = (94, 21, 32), (247, 243, 236), (197, 160, 89)
W, H = 1280, 720

def fetch(name):
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, name)
    if not os.path.exists(p):
        urllib.request.urlretrieve(REL + name, p + '.part'); os.rename(p + '.part', p)
    return p

def font(size, bold=False):
    name = 'DejaVuSerif-Bold.ttf' if bold else 'DejaVuSerif.ttf'
    for d in ('/usr/share/fonts/truetype/dejavu/', '/usr/share/fonts/dejavu/', ''):
        try: return ImageFont.truetype(d + name, size)
        except OSError: pass
    return ImageFont.load_default(size)

def wrap(d, text, f, width):
    lines, line = [], ''
    for w in text.split():
        t = (line + ' ' + w).strip()
        if d.textlength(t, font=f) <= width: line = t
        else:
            if line: lines.append(line)
            line = w
    return lines + [line]

def block(d, x, y, text, f, fill, width, gap):
    for ln in wrap(d, text, f, width):
        d.text((x, y), ln, font=f, fill=fill); y += gap
    return y

def slide(date, heading, points, n=None, total=None):
    im = Image.new('RGB', (W, H), BURGUNDY); d = ImageDraw.Draw(im)
    d.text((80, 48), 'GEO-STRATEGIC STUDIES ORGANISATION', font=font(22, True), fill=GOLD)
    d.text((80, 84), f'Daily Brief  |  {date}', font=font(20), fill=CREAM)
    d.line((80, 126, W - 80, 126), fill=GOLD, width=2)
    y = block(d, 80, 170, heading, font(46, True), CREAM, W - 160, 60) + 30
    for p in points[:4]:
        d.rectangle((84, y + 12, 96, y + 24), fill=GOLD)
        y = block(d, 120, y, p, font(30), CREAM, W - 200, 42) + 18
    assert y < H - 50, f'Too much text on slide "{heading}": shorten the heading or points'
    d.text((80, H - 46), 'geostrategicstudies.org/briefs', font=font(18), fill=GOLD)
    if n: d.text((W - 150, H - 46), f'{n} / {total}', font=font(18), fill=GOLD)
    return im

def thumbnail(date, words):
    im = Image.new('RGB', (W, H), BURGUNDY); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 28, H), fill=GOLD)
    for size in range(150, 60, -6):
        f = font(size, True)
        lines = wrap(d, words.upper(), f, W - 180)
        if len(lines) <= 3 and len(lines) * size * 1.15 < 470 and all(d.textlength(l, font=f) <= W - 180 for l in lines): break
    y = 80
    for i, line in enumerate(lines):
        d.text((90, y), line, font=f, fill=GOLD if i == len(lines) - 1 else CREAM); y += int(size * 1.15)
    d.text((90, H - 120), f'DAILY BRIEF  |  {date}', font=font(38, True), fill=CREAM)
    d.text((90, H - 66), 'Geo-Strategic Studies Organisation', font=font(28), fill=GOLD)
    return im

def parse(path):
    head, *parts = re.split(r'^## +', open(path, encoding='utf8').read(), flags=re.M)
    meta = dict((k.strip(), v.strip()) for k, v in (l.split(':', 1) for l in head.splitlines() if ':' in l))
    slides = []
    for part in parts:
        lines = part.strip().split('\n')
        pts = [l[2:].strip() for l in lines[1:] if l.startswith('- ')]
        say = [l.strip() for l in lines[1:] if l.strip() and not l.startswith('- ')]
        slides.append((lines[0].strip(), pts, say))
    return meta, slides

def main(script, out):
    os.makedirs(out, exist_ok=True)
    meta, slides = parse(script)
    date = datetime.date.fromisoformat(meta['date']).strftime('%-d %B %Y')
    words = sum(len(p.split()) for s in slides for p in s[2])
    print('narration words:', words)
    from kokoro_onnx import Kokoro
    k = Kokoro(fetch('kokoro-v1.0.onnx'), fetch('voices-v1.0.bin'))
    audio, concat, chapters, t, sr = [], [], [], 0.0, 24000
    for i, (heading, pts, say) in enumerate(slides, 1):
        chunks = []
        for para in say:
            a, sr = k.create(para, voice=VOICE, speed=SPEED, lang='en-gb')
            chunks += [a, np.zeros(int(sr * 0.6), dtype=a.dtype)]
        a = np.concatenate(chunks)
        audio.append(a)
        png = os.path.abspath(f'{out}/s{i:02d}.png')
        slide(date, heading, pts, i, len(slides)).save(png)
        concat += [f"file '{png}'", f'duration {len(a) / sr:.3f}']
        chapters.append(f'{int(t // 60)}:{int(t % 60):02d} {heading}')
        t += len(a) / sr
    concat.append(concat[-2])
    sf.write(f'{out}/voice.wav', np.concatenate(audio), sr)
    open(f'{out}/list.txt', 'w').write('\n'.join(concat) + '\n')
    open(f'{out}/chapters.txt', 'w').write('\n'.join(chapters) + '\n')
    thumbnail(date, meta.get('thumb') or meta['title']).save(f'{out}/thumbnail.jpg', quality=90)
    for kbps, crf in ((24, 34), (20, 42), (16, 50)):
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{out}/list.txt',
            '-i', f'{out}/voice.wav', '-r', '2', '-c:v', 'libvpx-vp9', '-crf', str(crf), '-b:v', '0', '-g', '120',
            '-cpu-used', '4', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '48000', '-ac', '1',
            '-c:a', 'libopus', '-b:a', f'{kbps}k', '-t', f'{t:.3f}', f'{out}/brief.webm'], check=True)
        size = os.path.getsize(f'{out}/brief.webm')
        print(f'minutes: {t / 60:.1f}  bytes: {size}')
        if size <= LIMIT: return
    sys.exit('Video is too large to upload: shorten the script.')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
