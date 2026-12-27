"""Makes samples of computer voices, to be compared by ear before one is chosen (docs/VOICES.md).

  python tools/voice.py samples             every voice in VOICES says the same script -> out/voices/index.html, one page for listening without knowing who is who, which holds all the sound itself
  python tools/voice.py samples --only Harper,Sofie
  python tools/voice.py samples --only Sofie --rate 100,92,85 --pitch 0,1    one voice, fine-tuned: pace in percent, pitch in half tones (some voices ignore them)
  python tools/voice.py samples --only Harper --style ,educational,narrator    a way of speaking (an empty one is the voice as it is); only some voices have them
  python tools/voice.py samples --only Dragon --heat 0.5,1    how freely it speaks, for the voices with Dragon in their name
  python tools/voice.py samples --to round2    a page of its own, out/voices/round2.html
  python tools/voice.py scene --lang en    a short scene with Lysa and two hosts, where each role can change voice (CAST) -> out/voices/scene-en.html. Needs numpy
  python tools/voice.py films --lang sv|en|af [--first 20] [--pace 100] [--most 235000]    every line of the films in Lysa's voice -> out/voices/films/sv/raw. Keeps to the pace of the free plan (20 requests a minute) unless --pace says more; on a paid one it
                                            costs money, and the marks around each line count too; --most stops at so many characters. Goes on where it stopped when it is started again: a line that is there is never paid for twice
  python tools/voice.py hear --lang sv      lets the service listen to every recording and lists where the words are wrong; costs about a dollar an hour of sound
  python tools/voice.py mend --lang sv      records again what `hear` found, and what is odd in length. Run it after films and hear, more than once if need be
  python tools/voice.py pack --lang sv      small mp3 files of all that is recorded, one file for each island -> out/voices/films/sv/pack (Windows only), and a page with the films that are
                                            whole -> out/voices/films-sv.html (needs dist/curiterra.html, see build.py). With --use the files also go into the game, src/voice/sv; then run build.py --voice
  python tools/voice.py check               is the key there, and does the service answer? Sends one word.

The key belongs to whoever pays and stays on their computer, in two settings of their own user account: CURITERRA_SPEECH_KEY and CURITERRA_SPEECH_REGION (such as
swedencentral). It is never written to a file here, never printed and never sent anywhere but to that service. Only the sentences below are sent.
"""
import argparse, base64, concurrent.futures, hashlib, html, io, json, os, pathlib, random, re, shutil, sys, threading, time, urllib.error, urllib.request, wave

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOICES = ['sv-SE-Harper:MAI-Voice-2.1', 'sv-SE-Grant:MAI-Voice-2.1', 'sv-SE-Sofie:DragonLatestNeural', 'sv-SE-SofieNeural', 'sv-SE-HilleviNeural', 'sv-SE-MattiasNeural', 'en-US-AvaMultilingualNeural', 'en-US-EmmaMultilingualNeural']
# What is hard, and what the game is made of. A name in brackets is only for the listener.
SCRIPT = [('Glad', 'Hej! Vad roligt att du är här. Kom, så går vi på upptäcktsfärd!'), ('Tröstar', 'Det var en klurig en. Det gör inget. Vi provar en gång till, tillsammans.'), ('Fråga', 'Jag behöver några saker! Lägg tre bollar i korgen.'),
          ('Svåra ljud', 'Sju sjöstjärnor sjunger. Tjugo kycklingar tjuter vid kyrkan.'), ('Ord', 'Stol. Katt. Hus. Björn. Igelkott. Nyckel.'), ('Bokstäver', 'Det här är bokstaven S. Sol börjar på S.'), ('Berättar', 'Långt bort, bakom bergen, finns en grotta som ingen har sett. Vad tror du gömmer sig där inne?')]


def setting(name):
    v = os.environ.get(name)
    if not v and sys.platform == 'win32':  # set after this window was opened
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as k: v = winreg.QueryValueEx(k, name)[0]
        except OSError: pass
    return (v or '').strip()


def speak(text, voice, key, region, rate=100, pitch=0, style='', heat='', lead='', sound='audio-24khz-96kbitrate-mono-mp3', lang='sv-SE'):
    """The sound of one sentence as mp3, or a line that says what went wrong."""
    words = html.escape(text)
    if rate != 100 or pitch: words = f'<prosody rate="{rate - 100:+d}%"' + (f' pitch="{pitch:+g}st"' if pitch else '') + f'>{words}</prosody>'  # every mark is paid for
    words = f'<lang xml:lang="{lang}">{words}</lang>'  # or some voices guess the language of a short sentence, and read it as English
    if lead: words = lead + words  # what comes before the words, such as a pause
    if style: words = f'<mstts:express-as style="{style}">{words}</mstts:express-as>'
    more = f' parameters="temperature={heat}"' if heat else ''
    body = f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="{lang}"><voice name="{voice}"{more}>{words}</voice></speak>'
    ask = urllib.request.Request(f'https://{region}.tts.speech.microsoft.com/cognitiveservices/v1', body.encode('utf8'), {'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': sound, 'User-Agent': 'voice-samples'})
    for go in range(4):
        try:
            with urllib.request.urlopen(ask, timeout=40) as r: return r.read() or 'no sound came'
        except urllib.error.HTTPError as e:
            if e.code == 429 and go < 3: time.sleep(8 * (go + 1)); continue
            return {401: 'the key or the region is not right', 400: 'this voice is not offered in this region or on this plan'}.get(e.code, f'the service answers {e.code}')
        except (urllib.error.URLError, TimeoutError) as e: return f'no contact: {getattr(e, "reason", e)}'



RUNUP = {'en': 'Yes.', '': 'Ja.'}  # with a pause after it; said first and cut away again, so that the voice is already speaking when the real words begin


def whole(text, voice, key, region, pause=.4, **how):
    """The same sentence with a whole beginning, no silence to wait for, no pause longer than `pause` seconds, and as loud as the others: sound as numbers from -1 to 1, 24000 a second. Or a line
    that says what went wrong. Needs numpy. Some voices take no pause after the run-up; they get the start that they have."""
    for lead in ('',) if 'MAI' in voice else (runup(how), ''):  # those take no notice of a pause
        r = speak(text, voice, key, region, lead=lead, sound='raw-24khz-16bit-mono-pcm', **how)
        if not isinstance(r, bytes): return r
        a = trim(r, bool(lead), pause)
        if a is not None: return a


def runup(how): return RUNUP.get(how.get('lang', '')[:2], RUNUP['']) + ' <break time="600ms"/>'


def trim(raw, lead, pause=.4):
    """What `whole` does with the sound of the service. None: there was a run-up (`lead`), but it cannot be told from the rest."""
    import numpy as np
    n = 240  # ten milliseconds
    def runs(a):  # where somebody speaks
        e = np.sqrt((a[:len(a) // n * n].reshape(-1, n) ** 2).mean(1)); l = []
        for i in np.flatnonzero(e > e.max() * .006):
            if l and i - l[-1][1] < 12: l[-1][1] = i
            else: l.append([i, i])
        return l
    def edge(a): k = min(20 * 24, len(a) // 2); a = a.copy(); a[:k] *= np.linspace(0, 1, k); a[-k:] *= np.linspace(1, 0, k); return a
    a = np.frombuffer(raw[:len(raw) // 2 * 2], '<i2').astype(float) / 32768; l = runs(a)
    if lead:
        if len(l) > 1 and l[0][1] - l[0][0] < 60 and l[1][0] - l[0][1] >= 60: l = l[1:]  # one short word and then a long pause: that is the run-up and nothing else
        else: return None
    parts, most = [], int(pause * 100)
    for i, (p, q) in enumerate(l):  # a little air before and after each stretch of speech, and what is left of the pause in between
        before = 9 if not i else min(9, (p - l[i - 1][1]) // 2); after = 12 if i == len(l) - 1 else min(12, (l[i + 1][0] - q) // 2)
        parts.append(edge(a[max(0, p - before) * n:(q + 1 + after) * n]))
        if i < len(l) - 1: gap = l[i + 1][0] - q; parts.append(np.zeros(max(0, min(gap, most) - after - min(9, gap // 2)) * n))
    a = np.concatenate(parts); said = a[np.abs(a) > .01]
    return a * min(.1 / np.sqrt((said ** 2).mean()), .95 / np.abs(a).max())


# ---- The films: one recording for every line

ONES = {'sv': 'noll ett två tre fyra fem sex sju åtta nio tio elva tolv tretton fjorton femton sexton sjutton arton nitton tjugo'.split(),
        'en': 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(),
        'af': 'nul een twee drie vier vyf ses sewe agt nege tien elf twaalf dertien veertien vyftien sestien sewentien agttien negentien twintig'.split()}
TENS = {'sv': ' tio tjugo trettio fyrtio femtio sextio sjuttio åttio nittio hundra'.split(' '), 'en': ' ten twenty thirty forty fifty sixty seventy eighty ninety hundred'.split(' '), 'af': ' tien twintig dertig veertig vyftig sestig sewentig tagtig negentig honderd'.split(' ')}


def aloud(s, l):
    """The line as the voice gets it: a number that stands alone as a word, and a full stop at the end."""
    if re.fullmatch(r'\d+', s) and l in ONES and int(s) <= 100 and (l == 'sv' or int(s) <= 20 or not int(s) % 10): n = int(s); s = (ONES[l][n] if n <= 20 else TENS[l][n // 10] + (ONES[l][n % 10] if n % 10 else '')).capitalize()
    return s if s[-1] in '.!?' else s + '.'


# The lines of the films in one language, and what is said in it in the films of the others (English Bay, where a Swedish film says an English word).
LINES = '''const LINES=l=>{const F=KV.Film,out=F.lines(l),seen=new Map(out.map(o=>[o.s,o]));for(const m of Object.keys(KV.L).filter(m=>m!==l)){KV.load(m);for(const f of F.all())for(let n=0,id=F.isle(f);n<F.versions(f);n++)for(const b of F.beats(f,n)){const w=F.words(b).say;for(const p of Array.isArray(w)?w:[])if(p.lang===l){const s=p.s.trim(),o=seen.get(s);if(o){o.x=1;if(o.id!==id)o.id='common'}else{const o={s,id,x:1,name:KV.t(KV.nodes[id].name)};seen.set(s,o);out.push(o)}}}}return out}'''


def film_lines(l):
    """Every line of the films, from the game itself, in a browser without a window: [{s, id, name}]."""
    import functools, http.server, shutil, subprocess, tempfile, threading
    page = (ROOT / 'record.html').read_text('utf8') + '<script>' + LINES + f'</script><script>addEventListener("load",()=>setTimeout(()=>fetch("/done",{{method:"POST",body:JSON.stringify(LINES({json.dumps(l)}))}}),300))</script>'; got, done = [], threading.Event()
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path != '/lines': return super().do_GET()
            b = page.encode('utf8'); self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        def do_POST(self): got.append(self.rfile.read(int(self.headers['Content-Length']))); self.send_response(204); self.end_headers(); done.set()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    exe = next((p for p in [r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Google\Chrome\Application\chrome.exe', shutil.which('google-chrome') or '', shutil.which('chromium') or ''] if p and pathlib.Path(p).exists()), None) or sys.exit('No Edge or Chrome found.'); d = tempfile.mkdtemp(prefix='kvlines')
    p = subprocess.Popen([exe, '--headless=new', '--disable-gpu', '--no-first-run', '--disable-background-networking', '--user-data-dir=' + d, f'http://127.0.0.1:{srv.server_port}/lines'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try: done.wait(40)
    finally: p.terminate(); p.wait(); srv.shutdown(); shutil.rmtree(d, ignore_errors=True)
    return json.loads(got[0]) if got else sys.exit('The game did not answer.')


def shelf(l):
    d = ROOT / 'out/voices/films' / l; (d / 'raw').mkdir(parents=True, exist_ok=True); return d


def spot(d, s, take=''):  # where the recording of a line is; the name follows from the line, so nothing has to be kept in order
    return d / 'raw' / (hashlib.sha1(s.encode('utf8')).hexdigest()[:16] + take)


def films(l, first, key, region, pace=19, most=0):
    """`.lead` holds the sound of the service with the run-up, `.bare` without it. Both are untouched, so that they can be trimmed in another way without being paid for again."""
    d, (_, voice, lang, how) = shelf(l), CAST[l]['L'][0]; lines = film_lines(l); (d / 'lines.json').write_text(json.dumps(lines, ensure_ascii=False, indent=0), 'utf8')
    todo = [x['s'] for x in lines if not any(spot(d, x['s'], e).exists() for e in ('.lead', '.bare'))][:first or None]; sent, bad, started, lock = 0, [], [], threading.Lock(); how = dict(how, lang=lang); print(f'{len(lines)} lines, {len(todo)} to record', flush=True)
    def turn():  # not more than `pace` in a minute
        while True:
            with lock:
                now = time.time(); started[:] = [t for t in started if now - t < 61]
                if len(started) < pace: started.append(now); return
            time.sleep(.5)
    def go(s):
        nonlocal sent
        if len(bad) > 25 or most and sent > most: return  # something is wrong with the service, not with a line; or enough has been spent
        for lead in ('',) if 'MAI' in voice else (runup(how), ''):
            turn(); r = speak(aloud(s, l), voice, key, region, lead=lead, sound='raw-24khz-16bit-mono-pcm', **how); sent += len(s) + 64 + len(lead)  # the marks around the words count too
            if not isinstance(r, bytes): bad.append(f'"{s}": {r}'); return
            try: fine = trim(r, bool(lead)) is not None
            except ValueError: fine = False
            if fine: f = spot(d, s, '.lead' if lead else '.bare'); f.with_suffix('.part').write_bytes(r); f.with_suffix('.part').replace(f); return
        bad.append(f'"{s}": no sound')
    with concurrent.futures.ThreadPoolExecutor(5) as e:
        for n, _ in enumerate(e.map(go, todo), 1):
            if not n % 100: print(f'{n} of {len(todo)}, {len(bad)} went wrong', flush=True)
    print(f'{sum(spot(d, s, e).exists() for s in todo for e in (".lead", ".bare"))} of {len(todo)} recorded, about {sent} characters with the marks around them', *bad[:30], sep='\n')


def recorded(l):
    d = shelf(l); return d, [(x, trim(f.read_bytes(), e == '.lead')) for x in json.loads((d / 'lines.json').read_text('utf8')) for e in ('.lead', '.bare') for f in [spot(d, x['s'], e)] if f.exists()]


def odd(l, got):
    """How far the length of each recording is from what its letters let one expect: beyond 3 either way there is mostly a fault, such as half a sentence missing or a word said twice. Costs nothing."""
    import numpy as np
    def traits(s):
        t = re.sub(r'\d+', lambda m: aloud(m[0], l).rstrip('.'), s).lower(); held = len(re.findall(r'(\w)\1\1+', t)); t = re.sub(r'(\w)\1\1+', r'\1', t)
        return [1, len(re.sub(r'\W', '', t)), len(re.findall('[aeiouyåäöéêëôûáíó]', t)), len(t.split()), max(0, len(re.findall(r'[.!?]', s)) - 1), s.count(',') + s.count(':'), held, len(re.findall(r'\b[b-df-hj-np-tv-xz]\b', t))]
    X, y = np.array([traits(x['s']) for x, _ in got], float), np.array([len(a) / 24000 for _, a in got]); w = np.ones(len(y))
    for _ in range(12): b = np.linalg.lstsq(X * w[:, None], y * w, rcond=None)[0]; r = y - X @ b; w = 1 / np.maximum(1, abs(r) / (2.2 * np.median(abs(r)))) ** .5
    p = X @ b; return {x['s']: (float(q), float(e)) for (x, _), q, e in zip(got, (y - p) / np.maximum(.22, .09 * p), p)}


def listen(a, lang, key, region):
    """What the service hears in a recording, as plain words. '' if it hears nothing, None if it did not answer."""
    import numpy as np
    t = np.arange(0, len(a) - 1, 1.5); b = np.concatenate([np.zeros(4800), np.interp(t, np.arange(len(a)), np.convolve(a, np.ones(3) / 3, 'same')), np.zeros(8000)])  # 16 kHz, with silence around it
    ask = urllib.request.Request(f'https://{region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language={lang}&format=detailed&profanity=raw', as_wav(b, 16000), {'Ocp-Apim-Subscription-Key': key, 'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000', 'User-Agent': 'voice-samples'})
    for go in range(90):
        try:
            with urllib.request.urlopen(ask, timeout=30) as r: return ((json.loads(r.read()).get('NBest') or [{}])[0]).get('Lexical') or ''
        except urllib.error.HTTPError as e:
            if e.code != 429: return None
            time.sleep(random.uniform(.15, .6))  # it takes only one or two at a time, and says no at once
        except (urllib.error.URLError, TimeoutError): time.sleep(2); go > 5 and time.sleep(5)


def differ(s, h, l):
    """Words that were heard too often or not at all: ['> come'] when "come" was said twice. Another spelling of the same word is no difference."""
    import difflib
    def num(m):
        n = int(m[0]); one, ten = ONES[l], TENS[l]
        return f' {one[n] if n <= 20 else m[0] if n > 100 else ten[n // 10] if not n % 10 else ten[n // 10] + one[n % 10] if l == "sv" else ten[n // 10] + " " + one[n % 10] if l == "en" else one[n % 10] + " en " + ten[n // 10]} '
    def words(q): return re.sub(r"[^\w ]", '', re.sub(r'\d+', num, q.replace('-', ' ')).lower()).split()
    a, b = words(s), words(h); two = lambda w: sum(x == y for x, y in zip(w, w[1:])); out = []
    for t, i, j, k, m in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        x, y = ''.join(a[i:j]), ''.join(b[k:m])
        if t != 'equal' and x != y and (j - i != m - k and difflib.SequenceMatcher(None, x, y).ratio() < .8 or not x or not y): out.append(' '.join(a[i:j]) + ' > ' + ' '.join(b[k:m]))
    return out or (['a word twice'] if two(b) > two(a) else [])


def for_ears(s): return bool(re.search(r'(\w)\1\1', s) or re.search(r'(?<![.!?] )(?<!^)\b[A-ZÅÄÖ]\b|\b[B-DF-HJ-NP-Z]\b', s))  # sounds held out and names of letters: only a person can judge them


def notes(l): f = shelf(l) / 'heard.json'; return f, json.loads(f.read_text('utf8')) if f.exists() else {}


def print_of(a): return hashlib.sha1((a * 32767).round().astype('<i2').tobytes()).hexdigest()[:16]


def hear(l, key, region):
    """Lets the service listen to every recording that it has not heard yet, and lists where the words are not those of the line. About a dollar an hour of sound."""
    f, H = notes(l); lang = CAST[l]['L'][0][2]; got = recorded(l)[1]; todo = [(x['s'], a) for x, a in got if H.get(x['s'], [''])[0] != print_of(a)]; print(f'{len(todo)} of {len(got)} to listen to, {sum(len(a) for _, a in todo) / 1440000:.0f} minutes', flush=True)
    with concurrent.futures.ThreadPoolExecutor(3) as e:
        for n, ((s, a), h) in enumerate(zip(todo, e.map(lambda q: listen(q[1], lang, key, region), todo)), 1):
            if h is not None: H[s] = [print_of(a), h]
            if not n % 100 or n == len(todo): f.write_text(json.dumps(H, ensure_ascii=False, indent=0), 'utf8'); print(n, flush=True)
    bad = [(s, H[s][1], differ(s, H[s][1], l)) for x, _ in got for s in [x['s']] if s in H and not for_ears(s) and differ(s, H[s][1], l)]
    print(f"{sum(x['s'] not in H for x, _ in got)} without an answer, {sum(for_ears(x['s']) for x, _ in got)} only for ears, {len(bad)} differ:", *[f'{s}  ->  {h}   {d}' for s, h, d in bad], sep='\n')


def mend(l, key, region, takes=6):
    """Records again what is odd in length or was heard wrong (see `hear`), a few times if need be, and keeps the best take."""
    d, got = recorded(l); _, voice, lang, how = CAST[l]['L'][0]; how = dict(how, lang=lang); z = odd(l, got); f, H = notes(l); sent = [0]
    def fault(s, q, h): return max(0, abs(q) - 2) + (0 if h is None or for_ears(s) else 5 * len(differ(s, h, l)))  # 0: nothing to complain about
    now = {s: fault(s, q, H.get(s, [0, None])[1]) for s, (q, _) in z.items()}; todo = [s for s, q in now.items() if q > (.6 if s not in H else 3)]; print(len(todo), 'lines to do again', flush=True)
    def go(s):
        _, e = z[s]; best, said = now[s], H.get(s, [0, ''])[1]
        for _ in range(takes):
            if best <= .6: break
            lead = '' if 'MAI' in voice else runup(how); r = speak(aloud(s, l), voice, key, region, lead=lead, sound='raw-24khz-16bit-mono-pcm', **how); sent[0] += len(s) + 64 + len(lead); a = trim(r, bool(lead)) if isinstance(r, bytes) else None
            if a is None: continue
            h = listen(a, lang, key, region); q = fault(s, (len(a) / 24000 - e) / max(.22, .09 * e), h)
            if h is not None and q < best:
                best, said = q, h; H[s] = [print_of(a), h]
                for x in ('.lead', '.bare'): spot(d, s, x).unlink(missing_ok=True)
                spot(d, s, '.lead' if lead else '.bare').write_bytes(r)
        return s, best, said
    with concurrent.futures.ThreadPoolExecutor(4) as e: left = [o for o in e.map(go, todo) if o[1] > 3]
    f.write_text(json.dumps(H, ensure_ascii=False, indent=0), 'utf8'); print(f'{len(todo) - len(left)} mended with about {sent[0]} characters; left:', *[f'{q:.1f}  {s}  ->  {h}' for s, q, h in left], sep='\n')


def as_wav(a, rate=24000):
    b = io.BytesIO()
    with wave.open(b, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(rate); f.writeframes((a * 32767).clip(-32767, 32767).astype('<i2').tobytes())
    return b.getvalue()


PAGE = '''<!DOCTYPE html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vilken röst ska Lysa ha?</title><style>body{font:18px/1.5 system-ui;margin:0 auto;max-width:820px;padding:28px 20px;color:#24323a;background:#f4f8f8}section{background:#fff;border-radius:18px;padding:16px 20px;margin:18px 0}h2{margin:0 0 8px}p{margin:10px 0 2px}audio{width:100%;height:38px}label{margin-right:14px}button{font:600 17px system-ui;padding:12px 18px;border-radius:14px;border:2px solid #b9cdd1;background:#fff}</style>
<h1>Vilken röst ska Lysa ha?</h1><p>Lyssna och sätt betyg, 1 till 5. Namnen visas först när du trycker på knappen längst ner.</p>PARTS<button onclick="document.querySelectorAll('.who').forEach(e=>e.hidden=false)">Visa vem som är vem</button>
<script>for(const i of document.querySelectorAll('input')){const k='voice.'+i.name;i.checked=localStorage[k]===i.value;i.onchange=()=>localStorage[k]=i.value}</script></html>'''


# Who can play which role: a name for the listener, the voice, the language as that voice speaks it, and how. The first is the one that is chosen, or proposed. The pace is set so that all
# speak about as fast as the Swedish voices that the owner chose. L is Lysa, B a big host (the bear) and F a small one (the bird).
CAST = {
    'sv': {'L': [('Sofie', 'sv-SE-Sofie:DragonLatestNeural', 'sv-SE', dict(heat='1', rate=130))], 'B': [('Grant', 'sv-SE-Grant:MAI-Voice-2.1', 'sv-SE', dict(rate=114, pitch=-1.5))], 'F': [('Mattias', 'sv-SE-MattiasNeural', 'sv-SE', dict(rate=135, pitch=2))]},
    'en': {'L': [('Ada, British', 'en-GB-Ada:DragonHDLatestNeural', 'en-GB', dict(heat='1', rate=122)), ('Emily, British', 'en-GB-Emily:MAI-Voice-2.1', 'en-GB', dict(rate=122)), ('Emily, joyful', 'en-GB-Emily:MAI-Voice-2.1', 'en-GB', dict(rate=122, style='joyful')), ('Sonia, British', 'en-GB-Sonia:DragonHDLatestNeural', 'en-GB', dict(heat='1', rate=115)),
                 ('Leah, South African', 'en-ZA-Leah:DragonLatestNeural', 'en-ZA', dict(heat='1', rate=118))],
           'B': [('Harry, British', 'en-GB-Harry:MAI-Voice-2.1', 'en-GB', dict(rate=110, pitch=-1.5)), ('Ollie, British', 'en-GB-Ollie:DragonHDLatestNeural', 'en-GB', dict(rate=104, pitch=-1.5)), ('Luke, South African', 'en-ZA-LukeNeural', 'en-ZA', dict(rate=96, pitch=-1.5))],
           'F': [('Ryan, British', 'en-GB-RyanNeural', 'en-GB', dict(rate=112, pitch=2)), ('Ryan, freer', 'en-GB-Ryan:DragonHDLatestNeural', 'en-GB', dict(heat='1', rate=116, pitch=2)), ('Luke, South African', 'en-ZA-LukeNeural', 'en-ZA', dict(rate=108, pitch=2))]},
    'af': {'L': [('Adri', 'af-ZA-AdriNeural', 'af-ZA', dict(rate=108)), ('Leah, a South African English voice', 'en-ZA-Leah:DragonLatestNeural', 'af-ZA', dict(heat='1', rate=120)), ('Sofie, the Swedish Lysa', 'sv-SE-Sofie:DragonLatestNeural', 'af-ZA', dict(heat='1', rate=118))],
           'B': [('Willem, deep', 'af-ZA-WillemNeural', 'af-ZA', dict(rate=96, pitch=-1.5)), ('Willem as he is', 'af-ZA-WillemNeural', 'af-ZA', dict(rate=104))],
           'F': [('Willem, high', 'af-ZA-WillemNeural', 'af-ZA', dict(rate=110, pitch=3)), ('Adri, high', 'af-ZA-AdriNeural', 'af-ZA', dict(rate=114, pitch=3))]}}
SCENE = {
    'sv': ['Lysa', 'Björnen', 'Fågeln', 'L Hej! Jag heter Lysa. Kom, så ger vi oss ut på äventyr!', 'B Välkommen till min ö! Jag behöver några saker. Lägg fyra bollar i korgen.', 'L Ett.', 'L Två.', 'L Tre.', 'B Hmm, det var tre bollar. Jag behöver fyra.',
           'L Det gör inget. Titta, jag hjälper dig!', 'L Fyra.', 'B Ja! Fyra bollar. Tack så mycket!', 'L Bra jobbat! En ny nyckel! Lyssna, en grind öppnas.', 'F Hallå där! Kom in till mig! Vad börjar på samma ljud som sol?', 'L Sol. Sko. Boll.', 'F Precis! Sol och sko. Vad bra du lyssnar!', 'L Kom, så flyger vi vidare!'],
    'en': ['Lysa', 'The bear', 'The bird', 'L Hello! My name is Lysa. Come, let us explore!', 'B Welcome to my island! I need some things. Put four balls in the basket.', 'L One.', 'L Two.', 'L Three.', 'B Hmm, that is three balls. I need four.',
           'L That does not matter. Look, I will help you!', 'L Four.', 'B Yes! Four balls. Thank you very much!', 'L Well done! A new key! Listen, a gate is opening.', 'F Hello there! Come and see me! What starts with the same sound as sun?', 'L Sun. Sock. Ball.', 'F Exactly! Sun and sock. What good listening!', 'L Come, let us fly on!'],
    'af': ['Lysa', 'Die beer', 'Die voël', 'L Hallo! My naam is Lysa. Kom ons gaan op ontdekking!', 'B Welkom by my eiland! Ek het iets nodig. Sit vier balle in die mandjie.', 'L Een.', 'L Twee.', 'L Drie.', 'B Hmm, dis drie balle. Ek het vier nodig.',
           'L Dit maak nie saak nie. Kyk, ek sal jou help!', 'L Vier.', 'B Ja! Vier balle. Baie dankie!', "L Mooi so! 'n Nuwe sleutel! Luister, 'n hek gaan oop.", 'F Hallo daar! Kom kuier by my! Wat begin met dieselfde klank as son?', 'L Son. Sokkie. Bal.', 'F Presies! Son en sokkie. Jy luister mooi!', 'L Kom, ons vlieg verder!']}
STAGE = '''<!DOCTYPE html><html lang="LANG"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A scene with three voices: LANG</title>
<style>body{font:18px/1.5 system-ui;margin:0 auto;max-width:760px;padding:24px 18px 60px;color:#24323a;background:#f4f8f8}h1{margin:0 0 6px}fieldset{border:0;padding:0;margin:14px 0}legend{font-weight:700}label{display:inline-block;margin:6px 16px 0 0}button{font:600 19px system-ui;padding:12px 22px;border-radius:14px;border:0;background:#0e5f6e;color:#fff;cursor:pointer}.l{display:flex;gap:12px;align-items:center;width:100%;text-align:left;font:18px/1.5 system-ui;color:inherit;background:#fff;border-radius:16px;padding:10px 14px;margin:8px 0;border:3px solid transparent}.l.on{border-color:#e0a82e}.l i{font-style:normal;font-size:30px}.l b{display:block;font-size:14px;color:#4d6168}.B,.F{margin-left:44px;width:calc(100% - 44px)}</style>
<h1>A scene with three voices</h1><p lang="en">Choose a voice for each role, then play the scene. Press a line to hear only that one.</p>ROLES<button id="go">Play the scene</button><div>LINES</div><script>const W=WHO,A=DATA,E=[...document.querySelectorAll('.l')];let ac,node,all=0,at=-1,turn=0;const B={},
// The sound stays on all the time, with a hum nobody can hear, so that no loudspeaker or headset has to wake up at the start of a word.
wake=async()=>{if(!ac){ac=new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=40;g.gain.value=.0004;o.connect(g).connect(ac.destination);o.start();await ac.resume();await new Promise(r=>setTimeout(r,500))}},
buf=async i=>{const j=+document.querySelector('[name='+W[i]+']:checked').value;return B[i+','+j]||=await ac.decodeAudioData(Uint8Array.from(atob(A[i][j]),c=>c.charCodeAt()).buffer)},hush=()=>{turn++;if(node){node.onended=null;node.stop();node=null}},stop=()=>{hush();all=0;E.forEach(e=>e.classList.remove('on'));go.textContent='Play the scene'},
play=async i=>{hush();const me=turn;await wake();const b=await buf(i);if(me!==turn)return;at=i;E.forEach((e,j)=>e.classList.toggle('on',i===j));if(all)E[i].scrollIntoView({block:'nearest'});node=ac.createBufferSource();node.buffer=b;node.connect(ac.destination);node.onended=()=>{node=null;if(all&&at+1<A.length)setTimeout(()=>all&&me===turn&&play(at+1),W[at]==='L'&&W[at+1]==='L'?260:180);else stop()};node.start(ac.currentTime+.05);if(i+1<A.length)buf(i+1)};
go.onclick=()=>{if(all)return stop();all=1;go.textContent='Stop';play(0)};E.forEach((e,i)=>e.onclick=()=>{stop();play(i)})</script></html>'''


LISTEN = '''<style>#pick{position:fixed;inset:0;z-index:1;overflow:auto;background:#e9f1f2;color:#24323a;padding:26px 20px;font:600 18px/1.45 var(--font),system-ui}#pick button{font:inherit;display:inline-block;margin:6px 8px 6px 0;padding:11px 18px;border-radius:14px;border:0;background:#0e5f6e;color:#fff;cursor:pointer}#pick .n{padding:11px 14px;background:#fff;color:#24323a}#pick h2{font-size:20px;margin:18px 0 4px}#pick>div{max-width:860px;margin:auto}</style>
<script>addEventListener('load',()=>setTimeout(()=>{KV.load(LANG);KV.save=()=>{};const F=KV.Film,whole=(id,v)=>F.beats(id,v).every(b=>{const w=F.words(b).say;return(Array.isArray(w)?w:[{s:w}]).every(p=>(KV.Sound.lines[p.lang||LANG]||{})[p.s.trim()])}),p=document.createElement('div'),d=document.createElement('div');p.id='pick';p.append(d);let n=0;
d.innerHTML='<h1>The films with the new voice</h1><p>Press a number to see one version of a film. They differ a little each time a child sees them.</p>';for(const id of F.all()){const l=[...Array(F.versions(id)).keys()].filter(v=>whole(id,v));if(!l.length)continue;const h=document.createElement('h2');h.textContent=KV.t(KV.nodes[F.isle(id)].name)+(id.includes('~')?' (second film)':'');d.append(h);for(const v of l){const b=document.createElement('button');n++;b.textContent=v+1;b.dataset.f=id;b.onclick=()=>{KV.Sound.wake?.();F.play(id,v)};d.append(b)}}
window.FILMS=n;document.querySelector('#screen').hidden=true;document.querySelector('#film').style.zIndex=50;document.body.append(p)},600))</script>'''


def pack(l):
    import subprocess, tempfile
    d, got = recorded(l); mine = len(got); shutil.rmtree(d / 'pack', ignore_errors=True)
    if l != 'en' and (shelf('en') / 'lines.json').exists(): extra = {x['s'] for x in film_lines('en') if x.get('x')}; got += [(dict(x, en=1), a) for x, a in recorded('en')[1] if x['s'] in extra]  # the English words in these films
    to = d / 'pack'; to.mkdir(); by, size = {}, 0; words = {x['s'] for x in film_lines(l) if x.get('x')}  # what films in other languages say in this one, in a small file of its own
    pace = sorted((len(x['s']) / (len(a) / 24000), x['s'], round(len(a) / 24000, 2)) for x, a in got[:mine] if len(x['s']) > 12); print('slowest and fastest, characters a second:', *[f'{p:.1f}  {t} s  {s}' for p, s, t in pace[:4] + pace[-4:]], sep='\n')
    with tempfile.TemporaryDirectory() as t:
        for i, (_, a) in enumerate(got): (pathlib.Path(t) / f'{i}.wav').write_bytes(as_wav(a))
        r = subprocess.run(['powershell.exe', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', str(ROOT / 'tools/mp3.ps1'), '-from', t, '-to', t], capture_output=True, text=True); print(r.stdout[:500], r.stderr[:500])
        for i, (x, _) in enumerate(got): b = (pathlib.Path(t) / f'{i}.mp3').read_bytes(); size += len(b); by.setdefault(('en' if x.get('en') else l, x['id']), {})[x['s']] = sound = 'data:audio/mpeg;base64,' + base64.b64encode(b).decode(); x.get('en') or x['s'] not in words or by.setdefault((l, 'words'), {}).update({x['s']: sound})
    calls = {q: f"KV.voice({json.dumps(q[0])}, {json.dumps(o, ensure_ascii=False, indent=0)}, {json.dumps(dict(by=CAST[q[0]]['L'][0][0].split(',')[0], made='computer', terms='src/voice/NOTICE.md'))});\n" for q, o in by.items()}
    for (q, i), s in calls.items():
        if q == l: (to / f'{i}.js').write_text('// Read by a computer voice. Not under the licence of the game: see src/voice/NOTICE.md\n' + s, 'utf8', newline='\n')
    page = (ROOT / 'dist/curiterra.html').read_text('utf8'); at = page.rindex('</body>') if '</body>' in page else len(page)
    (ROOT / f'out/voices/films-{l}.html').write_text(page[:at] + '<script>' + ''.join(calls.values()) + '</script>' + LISTEN.replace('LANG', json.dumps(l)) + page[at:], 'utf8', newline='\n'); print(f'{mine} lines and {len(got) - mine} English words, {sum(len(a) for _, a in got) / 1440000:.1f} minutes, {size / 1e6:.1f} MB as sound -> out/voices/films-{l}.html')


def scene(l, out, key, region):
    names, lines, cast = dict(zip('LBF', SCENE[l])), [(x[0], x[2:]) for x in SCENE[l][3:]], CAST[l]; jobs = [(i, j) for i, (w, _) in enumerate(lines) for j in range(len(cast[w]))]; bad = []
    def go(q):
        w, text = lines[q[0]]; name, voice, lang, how = cast[w][q[1]]; a = whole(text, voice, key, region, lang=lang, **how)
        if isinstance(a, str): bad.append(f'{name}, "{text}": {a}'); return '', 0
        b = io.BytesIO()
        with wave.open(b, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(24000); f.writeframes((a * 32767).astype('<i2').tobytes())
        return base64.b64encode(b.getvalue()).decode(), len(a) / 24000
    with concurrent.futures.ThreadPoolExecutor(4) as e: got = dict(zip(jobs, e.map(go, jobs)))
    roles = ''.join(f'<fieldset><legend>{html.escape(names[w])}</legend>' + ''.join(f'<label lang="en"><input type="radio" name="{w}" value="{j}"{" checked" if not j else ""}> {j + 1}: {html.escape(c[0])}</label>' for j, c in enumerate(cast[w])) + '</fieldset>' for w in 'LBF')
    said = ''.join(f'<button class="l {w}"><i>{dict(L="✨", B="🐻", F="🐦")[w]}</i><span><b>{html.escape(names[w])}</b>{html.escape(t)}</span></button>' for w, t in lines)
    page = STAGE.replace('LANG', l).replace('ROLES', roles, 1).replace('LINES', said, 1).replace('W=WHO', 'W=' + json.dumps([w for w, _ in lines]), 1).replace('A=DATA', 'A=' + json.dumps([[got[i, j][0] for j in range(len(cast[w]))] for i, (w, _) in enumerate(lines)]), 1)
    (out / f'scene-{l}.html').write_text(page, 'utf8', newline='\n'); print(f'{len(jobs)} lines, about {sum(len(lines[i][1]) for i, _ in jobs)} characters -> out/voices/scene-{l}.html', *bad, sep='\n')
    for i, (w, t) in enumerate(lines): print(w, [round(got[i, j][1], 2) for j in range(len(cast[w]))], t)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('what', choices=['check', 'samples', 'scene', 'films', 'hear', 'mend', 'pack']); a.add_argument('--lang', default='sv', choices=list(CAST)); a.add_argument('--only', default=''); a.add_argument('--rate', default='100'); a.add_argument('--pitch', default='0'); a.add_argument('--style', default=''); a.add_argument('--heat', default=''); a.add_argument('--to', default='index'); a.add_argument('--first', type=int, default=0); a.add_argument('--pace', type=int, default=19); a.add_argument('--most', type=int, default=0); a.add_argument('--use', action='store_true'); a = a.parse_args()
    if a.what == 'pack':
        pack(a.lang)
        if a.use: to = ROOT / 'src/voice' / a.lang; shutil.rmtree(to, ignore_errors=True); shutil.copytree(shelf(a.lang) / 'pack', to); print('In the game:', len(list(to.iterdir())), 'files')
        return
    key, region = setting('CURITERRA_SPEECH_KEY'), setting('CURITERRA_SPEECH_REGION').lower().replace(' ', '')
    if not key or not re.fullmatch(r'[a-z0-9]+', region): sys.exit('Set CURITERRA_SPEECH_KEY and CURITERRA_SPEECH_REGION first (see the top of this file).')
    if a.what == 'check': r = speak('Hej!', 'sv-SE-SofieNeural', key, region); sys.exit(0 if isinstance(r, bytes) and not print('The service answers.') else r)
    out = ROOT / 'out/voices'; out.mkdir(parents=True, exist_ok=True)
    if a.what == 'films': return films(a.lang, a.first, key, region, a.pace, a.most)
    if a.what == 'hear': return hear(a.lang, key, region)
    if a.what == 'mend': return mend(a.lang, key, region)
    if a.what == 'scene': return scene(a.lang, out, key, region)
    parts, sent = [], 0; voices = [v for v in VOICES if not a.only or any(x.lower() in v.lower() for x in a.only.split(','))]; takes = [(v, int(r), float(p), s, h) for v in voices for r in a.rate.split(',') for p in a.pitch.split(',') for s in (a.style.split(',') if 'MAI' in v else ['']) for h in (a.heat.split(',') if 'Dragon' in v else [''])]; random.Random(7).shuffle(takes)
    for v, rate, pitch, style, heat in takes:
        got, label = [], v + (f', pace {rate}%, pitch {pitch:+g}' if rate != 100 or pitch else '') + (f', {style}' if style else '') + (f', heat {heat}' if heat else '')
        for i, (name, text) in enumerate(SCRIPT):
            r = speak(text, v, key, region, rate, pitch, style, heat); sent += len(text)
            if not isinstance(r, bytes): print(f'{v}: {r}'); break
            f = re.sub(r'\W+', '-', label) + f'-{i}.mp3'; (out / f).write_bytes(r); got.append(f'<p>{name}: {html.escape(text)}</p><audio controls preload="none" src="data:audio/mpeg;base64,{base64.b64encode(r).decode()}"></audio>')
        if got: n = chr(65 + len(parts)); parts.append(f'<section><h2>Röst {n} <small class="who" hidden>{html.escape(label)}</small></h2>{"".join(got)}<p>' + ''.join(f'<label><input type="radio" name="{a.to}.{html.escape(label)}" value="{q}"> {q}</label>' for q in range(1, 6)) + '</p></section>'); print(f'{label}: {len(got)} sentences')
    (out / f'{a.to}.html').write_text(PAGE.replace('PARTS', ''.join(parts)), 'utf8', newline='\n'); print(f'{len(parts)} voices, {sent} characters -> out/voices/{a.to}.html')


if __name__ == '__main__': main()
