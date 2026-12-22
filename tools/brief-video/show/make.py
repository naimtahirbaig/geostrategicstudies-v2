#!/usr/bin/env python3
"""GSSO Daily Brief show: turns an episode.json into a news round-up style video.
See README.md for the format.

  python3 make.py check  episode.json          rules, cues and length estimate (seconds)
  python3 make.py voice  episode.json OUT      narration + music, exact length
  python3 make.py look   episode.json OUT      layout audit + contact sheets OUT/look_*.jpg (look at them!)
  python3 make.py render episode.json OUT      brief.webm, thumbnail.jpg, chapters.txt, captions.srt
"""
import os, re, sys, json, time, hashlib, datetime, subprocess, tarfile, io, urllib.request
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
VOICE, SPEED, FPS = 'bm_fable', 1.0, 30
TARGET, LIMIT = 5_300_000, 6_100_000   # VP9 overshoots a little; 6.45 MB timed out once on upload. Tested Dec 2026: 6.5 MB goes through Chrome's file_upload, 9.7 MB does not
CACHE = os.path.expanduser('~/.cache/gsso-voice')
REL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/'
ATLAS = 'https://registry.npmjs.org/world-atlas/-/world-atlas-2.0.2.tgz'
DENY = re.compile(r"pakistan|kashmir|islamabad|karachi|lahore|\bindia\b|\bindian(?! ocean)|new delhi|bangladesh|sri lanka|\bnepal|afghan|\bsouth asia", re.I)
# Countries whose drawn borders are disputed: mark them with pins or place names, never a fill.
NOFILL = {'India', 'Pakistan', 'China', 'Russia', 'Ukraine', 'Israel', 'Palestine', 'Morocco', 'W. Sahara', 'Afghanistan', 'Nepal', 'Bhutan', 'Bangladesh', 'Sri Lanka', 'Taiwan', 'Kosovo', 'Serbia', 'Cyprus', 'N. Cyprus', 'Somaliland', 'Somalia', 'Georgia'}
LIMITS = {'title': 30}

def fail(errs):
    if errs: print('\n'.join('ERROR ' + e for e in dict.fromkeys(errs))); sys.exit(1)

def sentences(s): return [x.strip() for x in re.split(r'(?<=[.?!])\s+(?=[A-Z“"0-9])', s.strip()) if x.strip()]

def load(path):
    ep = json.load(open(path, encoding='utf8')); errs = []
    raw = json.dumps(ep, ensure_ascii=False)
    for m in DENY.finditer(raw): errs.append(f'Not allowed in the brief: "{raw[max(0, m.start() - 30):m.end() + 20]}"')
    if re.search(r'geo ?strategic studies', raw, re.I): errs.append('Write "Geo-Strategic Studies Organisation" with the hyphen')
    n = 0; part = None
    if ep['scenes'][0]['type'] != 'tease' or ep['scenes'][1]['type'] != 'ident': errs.append('Start with a tease scene, then an ident scene')
    if ep['scenes'][-1]['type'] != 'end': ep['scenes'].append({'type': 'end'})
    for i, s in enumerate(ep['scenes']):
        w = f"scene {i + 1} ({s['type']}: {s.get('title', '')})".replace('\n', ' ')
        if s['type'] == 'ident': s['say'] = 'This is the Daily Brief.'
        if s['type'] == 'tease': s['_say'] = [x['say'] for x in s['items']]
        else: s['_say'] = sentences(s.get('say', ''))
        if s['type'] not in ('tease', 'ident', 'end'):
            part = s.get('part', part)
            if not part: errs.append(w + ': needs "part"')
            s['part'] = part
            if not s['_say']: errs.append(w + ': needs "say"')
        if s['type'] == 'opener': n += 1; s['n'] = n
        if s['type'] == 'number': s['items'] = [{'at': s.get('big_at')}, {'at': s.get('text_at')}]
        if s['type'] in ('claims', 'figures', 'timeline', 'points', 'bars') and not 1 <= len(s['items']) <= {'claims': 3, 'figures': 3, 'timeline': 5, 'points': 4, 'bars': 5}[s['type']]: errs.append(w + ': too many items')
        if s['type'] == 'line': s['items'] = [{'at': s.get('at')}]
        for x in [s] + (s['items'] if s['type'] == 'tease' else []):
            for c in x.get('fill', []):
                if c in NOFILL: errs.append(f'{w}: do not fill {c} (disputed borders); use a pin or place name')
            for k in ('pins', 'places'):
                for p in x.get(k, []):
                    if not (-180 <= p['lon'] <= 180 and -85 <= p['lat'] <= 85): errs.append(w + ': bad coordinates')
        text = ' '.join(s['_say']).lower()
        for x in cueables(s):
            if isinstance(x.get('at'), str) and x['at'].lower() not in text: errs.append(f'{w}: cue "{x["at"]}" is not in the narration')
        for x in s['_say']:
            if len(x) > 260: errs.append(f'{w}: sentence too long for the voice: "{x[:60]}..."')
        sec = len(text.split()) / 2.55
        ev = len(cueables(s)) + 1
        if sec / ev > 13: print(f'NOTE {w}: about {sec:.0f} s with only {ev} visual changes; split it or add items')
    Y, U = ep.get('youtube', {}), ep.get('rumble', {})
    for n, d, mx in (('youtube', Y, 80), ('rumble', U, 110)):
        q = d.get('title', '')
        if not 20 <= len(q) <= mx: errs.append(f'{n} title must be 20 to {mx} characters (now {len(q)})')
        if '!' in q or re.search(r'\b(?!NATO|OPEC|USA|UN|EU|US|UK|IAEA|G20|BRICS)[A-Z]{4,}\b', q) or re.search(r'shocking|you won.t believe|world war|insane', q, re.I): errs.append(f'{n} title reads as clickbait: no capitals, exclamation marks or hype')
    if Y.get('title') == U.get('title'): errs.append('Write a different title for Rumble (plain and searchable)')
    if len(ep['scenes'][0]['items'][0]['say'].split()) > 20: errs.append('The opening line is too long: say what is at stake in under 20 words')
    if not Y.get('question'): errs.append('youtube.question is missing (the comment prompt)')
    if len(ep['thumb']['text'].replace('*', '').split()) > 5: errs.append('Thumbnail: 5 words at most')
    fail(errs)
    words = sum(len(' '.join(s['_say']).split()) for s in ep['scenes'])
    print(f'{len(ep["scenes"])} scenes, {words} words, roughly {words / 152 + len(ep["scenes"]) * .02:.1f} minutes'); return ep

def cueables(s):
    out = []
    if s['type'] != 'tease':
        out += [x for k in ('items', 'stats', 'notes', 'pins') for x in s.get(k, [])]
        if s.get('route'): out.append(s['route'])
    return out

# ------------------------------------------------------------ voice, timing
def fetch(name):
    os.makedirs(CACHE, exist_ok=True); p = f'{CACHE}/{name}'
    if not os.path.exists(p): urllib.request.urlretrieve(REL + name, p + '.part'); os.rename(p + '.part', p)
    return p

def voice(ep, out):
    import soundfile as sf
    SR = 24000; d = f'{out}/say'; os.makedirs(d, exist_ok=True); K = None
    LEAD = {'tease': .5, 'ident': .7, 'opener': .75, 'end': 0}; TAIL = {'tease': .5, 'ident': .9, 'opener': .8, 'end': 5, 'number': .9}
    A = []; t = 0.0; parts = []; subs = []
    def z(s):
        nonlocal t; A.append(np.zeros(int(SR * s), np.float32)); t += len(A[-1]) / SR
    for s in ep['scenes']:
        s['t0'] = t; z(LEAD.get(s['type'], .35)); s['sents'] = []
        for i, x in enumerate(s['_say']):
            f = f'{d}/{hashlib.md5((x + VOICE + str(SPEED)).encode()).hexdigest()[:16]}.wav'
            if not os.path.exists(f):
                if K is None:
                    from kokoro_onnx import Kokoro
                    K = Kokoro(fetch('kokoro-v1.0.onnx'), fetch('voices-v1.0.bin'))
                a, _ = K.create(x, voice=VOICE, speed=SPEED, lang='en-gb'); nz = np.where(np.abs(a) > .01)[0]
                sf.write(f, a[max(0, nz[0] - 200):nz[-1] + 700], SR)
            a = sf.read(f, dtype='float32')[0]
            s['sents'].append({'text': x, 'start': t, 'end': t + len(a) / SR}); A.append(a); t += len(a) / SR
            if i < len(s['_say']) - 1: z(.34)
        z(TAIL.get(s['type'], .6)); s['t1'] = t
        for q in s['sents']:
            if s['type'] == 'ident': continue
            for c in chunk(q['text']):
                n = len(q['text']); k = q['text'].index(c); a, b = q['start'] + k / n * (q['end'] - q['start']), q['start'] + (k + len(c)) / n * (q['end'] - q['start'])
                subs.append({'text': c, 't0': a, 't1': b + (.18 if k + len(c) >= n - 1 else 0)})
    for i in range(len(subs) - 1): subs[i]['t1'] = min(subs[i]['t1'], subs[i + 1]['t0']) if subs[i + 1]['t0'] - subs[i]['t1'] > .25 else subs[i + 1]['t0']
    def cue(s, at, dflt):
        if at is None: return dflt
        if isinstance(at, (int, float)): return s['t0'] + at
        for q in s['sents']:
            i = q['text'].lower().find(at.lower())
            if i >= 0: return q['start'] + i / len(q['text']) * (q['end'] - q['start']) - .12
        raise KeyError(at)
    cams = []; prev = None
    for s in ep['scenes']:
        if s['type'] == 'tease':
            for i, x in enumerate(s['items']):
                x['t0'] = s['t0'] if i == 0 else s['sents'][i]['start'] - .18; x['lead'] = .3
                if i: s['items'][i - 1]['t1'] = x['t0']
                x['t1'] = s['t1']; cams.append({'t': x['t0'], 'v': x['view'], 'fill': x.get('fill'), 'cut': True})
                for p in x.get('pins', []): p['t'] = x['t0'] + .5
        else:
            for i, x in enumerate(cueables(s)): x['t'] = cue(s, x.get('at'), s['t0'] + 1.5)
            if s.get('view'): cams.append({'t': s['t0'], 'v': s['view'], 'fill': s.get('fill'), 'cut': s['type'] == 'opener' or prev in ('ident', None)})
            if s['type'] == 'map' and s.get('view'): s['lead'] = 1.7
        prev = s['type']
        if s.get('part'):
            if not parts or parts[-1]['name'] != s['part']: parts.append({'name': s['part'], 'chapter': s.get('chapter', s['part']), 't0': s['t0'], 'steps': []})
            parts[-1]['t1'] = s['t1']; parts[-1]['steps'] += [q['start'] for q in s['sents']]
    if len(parts) > 7: fail([f'{len(parts)} parts: use at most 7, and keep the scenes of a part together'])
    wipes = [x['t0'] for x in ep['scenes'][0]['items'][1:]] + [s['t0'] for s in ep['scenes'][1:] if s['type'] in ('ident', 'end')] + [p['t0'] for p in parts]
    D = datetime.date.fromisoformat(ep['date'])
    x = dict(scenes=ep['scenes'], subs=subs, parts=parts, wipes=wipes, cams=cams, day=D.strftime('%A, %-d %B %Y'), short=D.strftime('%-d %b %Y').upper(), dur=t)
    json.dump(x, open(f'{out}/timed.json', 'w')); sf.write(f'{out}/voice.wav', np.concatenate(A), SR)
    print(f'length {t / 60:.2f} minutes'); music(x, f'{out}/music.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{out}/voice.wav', '-i', f'{out}/music.wav', '-filter_complex',
        '[0]aresample=48000,asplit[v][k];[1]aresample=48000,volume=0.40[m];[m][k]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=400[d];[v][d]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:dual_mono=true',
        '-ar', '48000', '-ac', '1', f'{out}/mix.wav'], check=True)
    return x

def chunk(q, m=80):
    if len(q) <= m: return [q]
    w = q.split(' '); best = None
    for i in range(2, len(w) - 1):
        a, b = ' '.join(w[:i]), ' '.join(w[i:]); sc = abs(len(a) - len(b)) - (28 if a[-1] in ',;:' else 0) - (10 if w[i] in ('and', 'but', 'that', 'which', 'while', 'to', 'of', 'in', 'for', 'with', 'as') else 0)
        if best is None or sc < best[0]: best = (sc, a, b)
    return chunk(best[1], m) + chunk(best[2], m)

def music(x, path):
    """Original score: no samples. Full pulse in the headlines and story openings, a light bed under analysis."""
    import soundfile as sf
    R = 32000; N = int(R * x['dur']); m = np.zeros(N, np.float32); rng = np.random.default_rng(int(x['dur'] * 100)); hz = lambda n: 440 * 2 ** ((n - 69) / 12); tt = lambda d: np.arange(int(R * d)) / R
    def add(y, at, g=1.0):
        a = int(at * R)
        if a < 0: y = y[-a:]; a = 0
        y = y[:max(0, N - a)]; m[a:a + len(y)] += (y * g).astype(np.float32)
    memo = {}
    def pl(n, d):
        if (n, d) not in memo:
            q = tt(d); f = hz(n); memo[n, d] = (np.sin(2 * np.pi * f * q) + .4 * np.sin(4 * np.pi * f * q) + .2 * np.sin(6 * np.pi * f * q)) * np.exp(-q * 7) * np.minimum(1, q / .004)
        return memo[n, d]
    q = tt(.35); kick = np.sin(2 * np.pi * (45 * q + 1.2 * (1 - np.exp(-q * 30)))) * np.exp(-q * 9)
    full = [(s['t0'], s['t1']) for s in x['scenes'] if s['type'] in ('tease', 'ident', 'opener', 'number')]
    SETS = [[38, 34, 41, 36], [38, 41, 34, 33], [40, 36, 43, 38], [36, 32, 39, 34]]; end = x['scenes'][-1]['t0']; beat = 60 / 112 / 4; k = 0; b = 0.0
    pi = lambda t: sum(p['t0'] <= t for p in x['parts'])
    while b < end:
        S = SETS[pi(b) % 4]; root = S[(k // 32) % 4]; minor = (k // 32) % 4 == 0; F = any(a - .1 <= b < z for a, z in full); L = (k // 128) % 2
        if k % 8 == 0 and (F or k % 16 == 0): add(kick, b, .5 if F else .3)
        if k % 2 == 0 and (F or k % 4 == 0): add(pl(root + 12 * (1 + (k // 2) % 2), .4), b, .2 if F else .13)
        if F or (L and k % 2 == 0): add(pl(root + 24 + ([0, 7, 12, 7, 3, 7, 12, 15] if minor else [0, 7, 12, 7, 4, 7, 12, 16])[k % 8], .3), b, .07 if F else .045)
        if F and k % 4 == 2: h = tt(.05); add(rng.normal(size=len(h)) * np.exp(-h * 90), b, .04)
        if k % 32 == 0:
            h = tt(beat * 32 + 1.5); e = np.minimum(1, h / 1.0) * np.clip((h[-1] - h) / 1.5, 0, 1)
            for n in (0, 7, 12, 15 if minor else 16): add(np.sin(2 * np.pi * hz(root + 12 + n) * h + .4 * np.sin(2 * np.pi * .3 * h)) * e, b, .06)
        b += beat; k += 1
    def hit(at, g=1.0):
        h = tt(2.8); add(sum(np.sin(2 * np.pi * hz(n) * h) / (i + 1) for i, n in enumerate((26, 38, 50, 57, 62))) * np.exp(-h * 1.7) * np.minimum(1, h / .005), at, .42 * g); h = tt(.4); add(rng.normal(size=len(h)) * np.exp(-h * 14), at, .1 * g)
    def whoosh(at, g=1.0):
        h = tt(.7); add(np.convolve(rng.normal(size=len(h)), np.ones(9) / 9, 'same') * np.sin(np.pi * h / .7) ** 3, at - .35, .33 * g)
    hit(.05, .8); hit(end + .1)
    for w in x['wipes']: whoosh(w); hit(w + .1, .7)
    hit(x['scenes'][1]['t0'] + .1, .5)
    for s in x['scenes']:
        if s['type'] in ('claims', 'figures', 'timeline', 'points', 'bars', 'map'):
            for i in cueables(s): h = tt(.25); add(np.sin(2 * np.pi * hz(74) * h) * np.exp(-h * 16), i['t'], .05)
    m /= np.abs(m).max(); f = int(R * 2.5); m[-f:] *= np.linspace(1, 0, f, dtype=np.float32); sf.write(path, m, R)

# ------------------------------------------------------------ maps
def geo(x):
    p = f'{CACHE}/world-atlas.tgz'; os.makedirs(CACHE, exist_ok=True)
    if not os.path.exists(p): urllib.request.urlretrieve(ATLAS, p)
    tar = tarfile.open(p); J = lambda n: json.load(tar.extractfile(f'package/{n}.json'))
    def arcs(T):
        sx, sy = T['transform']['scale']; tx, ty = T['transform']['translate']; out = []
        for a in T['arcs']:
            q = np.cumsum(np.array(a), 0) * [sx, sy] + [tx, ty]; out.append(q)
        return out
    def polys(g, A):
        if g['type'] == 'GeometryCollection': return [p for h in g['geometries'] for p in polys(h, A)]
        ring = lambda r: np.concatenate([(A[i] if i >= 0 else A[~i][::-1])[0 if j == 0 else 1:] for j, i in enumerate(r)])
        return [[ring(r) for r in p] for p in ([g['arcs']] if g['type'] == 'Polygon' else g['arcs'] if g['type'] == 'MultiPolygon' else [])]
    V = [c['v'] for c in x['cams']]; near = [v for v in V if v[2] <= 60]
    hit = lambda r, vs: any((r[:, 0].max() > v[0] - v[2] * 1.1) and (r[:, 0].min() < v[0] + v[2] * .6) and (r[:, 1].max() > v[1] - v[2] * .7) and (r[:, 1].min() < v[1] + v[2] * .7) for v in vs)
    thin = lambda P, st=1: [[[[round(a, 3), round(b, 3)] for a, b in (r[::st] if len(r) > 60 else r)] for r in p] for p in P]
    T = J('land-10m'); L = thin([p for p in polys(T['objects']['land'], arcs(T)) if hit(p[0], near or V)], 2)
    T = J('land-110m'); M = thin(polys(T['objects']['land'], arcs(T)))
    T = J('countries-10m'); A = arcs(T); by = {g['properties']['name']: g for g in T['objects']['countries']['geometries']}; need = {n for c in x['cams'] for n in (c.get('fill') or [])}
    bad = need - set(by); fail([f'unknown country "{b}". Similar: ' + ', '.join(n for n in by if n[:3].lower() == b[:3].lower()) for b in bad])
    return {'L': L, 'M': M, 'C': {n: thin(polys(by[n], A)) for n in need}}

def browser(p, x):
    b = p.chromium.launch(args=['--allow-file-access-from-files']); g = b.new_page(viewport={'width': 1920, 'height': 1080}); g.on('pageerror', lambda e: print('PAGE ERROR', e, flush=True))
    g.goto('file://' + HERE + '/page.html'); g.evaluate('x=>init(x)', x); return b, g

def look(ep, out):
    from playwright.sync_api import sync_playwright
    from PIL import Image, ImageDraw
    x = json.load(open(f'{out}/timed.json')); x['geo'] = geo(x); shots = []; errs = []
    T = [(i['t1'] - .35, f'1 tease') for i in x['scenes'][0]['items']] + [(s['t1'] - .35 if s['type'] != 'end' else s['t0'] + 2, f"{n} {s['type']}") for n, s in enumerate(x['scenes'], 1) if s['type'] != 'tease']
    with sync_playwright() as p:
        b, g = browser(p, x)
        for q in x['subs']: errs += [f"at {q['t0']:.0f} s: {e}" for e in g.evaluate('t=>audit(t)', q['t0'] + .05) if 'subtitle' in e and 'long' in e]
        for t, n in T:
            errs += [f'scene {n}: {e}' for e in g.evaluate('t=>audit(t)', t)]; g.evaluate('t=>render(t)', t)
            im = Image.open(io.BytesIO(g.screenshot(type='jpeg', quality=90))).resize((800, 450)); ImageDraw.Draw(im).text((8, 432), n, fill='white'); shots.append(im)
        b.close()
    for f in os.listdir(out):
        if f.startswith('look_'): os.remove(f'{out}/{f}')
    for k in range(0, len(shots), 10):
        S = shots[k:k + 10]; m = Image.new('RGB', (1600, 450 * ((len(S) + 1) // 2)))
        for i, im in enumerate(S): m.paste(im, (i % 2 * 800, i // 2 * 450))
        m.save(f'{out}/look_{k // 10 + 1}.jpg', quality=86)
    thumb(ep, out, x)
    print(f'{len(shots)} frames in {out}/look_*.jpg, thumbnail.jpg'); fail(errs); print('LAYOUT OK')

def thumb(ep, out, x):
    from playwright.sync_api import sync_playwright
    from PIL import Image
    with sync_playwright() as p:
        b, g = browser(p, x); g.evaluate('x=>thumb(x)', ep['thumb']); im = Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((1280, 720), Image.LANCZOS); im.save(f'{out}/thumbnail.jpg', quality=92); b.close()

def pack(ep, out):
    x = json.load(open(f'{out}/timed.json'))
    ch = ['0:00 Headlines'] + [f"{int(p['t0'] // 60)}:{int(p['t0'] % 60):02d} {p['chapter']}" for p in x['parts']]; open(f'{out}/chapters.txt', 'w').write('\n'.join(ch) + '\n')
    f = lambda t: f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(t % 1 * 1000):03d}'
    open(f'{out}/captions.srt', 'w').write('\n'.join(f"{i}\n{f(q['t0'])} --> {f(q['t1'])}\n{q['text']}\n" for i, q in enumerate(x['subs'], 1)))
    Y, U = ep['youtube'], ep['rumble']; body = Y['hook'] + '\n\nChapters\n' + '\n'.join(ch) + '\n\nRead the written brief: https://www.geostrategicstudies.org/briefs\nA Daily Brief from the Geo-Strategic Studies Organisation.\n\nSources\n' + '\n'.join(ep['sources'])
    json.dump({'youtube': {'title': Y['title'], 'description': (body + '\n\n' + ' '.join(Y['hashtags'][:3]))[:4950], 'tags': ', '.join(Y['tags'])[:480], 'comment': Y['question']}, 'rumble': {'title': U['title'], 'description': body[:4950], 'tags': ', '.join(U['tags'])}}, open(f'{out}/package.json', 'w'), ensure_ascii=False, indent=1)

def film(out, a, b, name):
    from playwright.sync_api import sync_playwright
    x = json.load(open(f'{out}/timed.json')); x['geo'] = geo(x); n = r = 0
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '8', '-vf', 'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', f'{out}/{name}.part.mp4'], stdin=subprocess.PIPE)
    with sync_playwright() as p:
        br, g = browser(p, x); shot = None
        for i in range(a, b):
            if g.evaluate('t=>render(t)', i / FPS) or shot is None: shot = g.screenshot(type='jpeg', quality=94); r += 1
            ff.stdin.write(shot); n += 1
            if n % 900 == 0: print(name, f'{n}/{b - a} frames ({r} drawn)', flush=True)
        br.close()
    ff.stdin.close(); assert ff.wait() == 0; os.replace(f'{out}/{name}.part.mp4', f'{out}/{name}.mp4')

def render(ep, out):
    x = json.load(open(f'{out}/timed.json')); N = int(x['dur'] * FPS); geo(x); st = time.time()
    cut = int(min((s['t0'] for s in x['scenes']), key=lambda t: abs(t - x['dur'] / 2)) * FPS)
    ps = [subprocess.Popen([sys.executable, __file__, 'film', out, str(a), str(b), n]) for a, b, n in ((0, cut, 'half1'), (cut, N, 'half2'))]
    if any([p.wait() for p in ps]): sys.exit('filming failed')
    open(f'{out}/list.txt', 'w').write("file 'half1.mp4'\nfile 'half2.mp4'\n"); print(f'filmed in {time.time() - st:.0f} s', flush=True)
    A = 28; kb = TARGET * 8 / x['dur'] / 1000 - A * 1.06 - 1.5
    for _ in range(3):
        V = ['-c:v', 'libvpx-vp9', '-b:v', f'{kb:.0f}k', '-g', '300', '-row-mt', '1', '-tile-columns', '2', '-auto-alt-ref', '1', '-lag-in-frames', '25']
        src = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{out}/list.txt']
        subprocess.run(src + V + ['-cpu-used', '4', '-pass', '1', '-passlogfile', f'{out}/2p', '-an', '-f', 'null', '-'], check=True)
        subprocess.run(src + ['-i', f'{out}/mix.wav'] + V + ['-cpu-used', '4', '-pass', '2', '-passlogfile', f'{out}/2p', '-c:a', 'libopus', '-b:a', f'{A}k', '-t', f"{x['dur']:.3f}", f'{out}/brief.webm'], check=True)
        size = os.path.getsize(f'{out}/brief.webm'); print(f'minutes: {x["dur"] / 60:.1f}  bytes: {size}  video {kb:.0f} kbit/s  after {time.time() - st:.0f} s', flush=True)
        if size <= LIMIT: break
        kb *= TARGET / size * .97
    else: sys.exit('Video is too large to upload')
    pack(ep, out)
    for n in ('half1.mp4', 'half2.mp4', '2p-0.log'):
        if os.path.exists(f'{out}/{n}'): os.remove(f'{out}/{n}')
    print('DONE')

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'film': film(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]); sys.exit()
    ep = load(sys.argv[2]); out = os.path.abspath(sys.argv[3]) if len(sys.argv) > 3 else None
    if out: os.makedirs(out, exist_ok=True)
    if cmd == 'voice': voice(ep, out)
    if cmd == 'look': look(ep, out)
    if cmd == 'render': render(ep, out)
    if cmd == 'pack': pack(ep, out)
