"""Would our checks notice a mistake? This plants one small bug at a time in a COPY of the project, runs the checks on the copy and says
which bugs nobody noticed. The project itself is only read.

  python tools/mutate.py base               take a copy of the project as it is now and run every check on it
  python tools/mutate.py run [1-10]         try these bugs (or all that are left); stops after about --seconds (35); run it again to go on
  python tools/mutate.py show 7             all that the checks said about bug 7
  python tools/mutate.py report             who noticed what, and what nobody noticed
  python tools/mutate.py clean              throw the copy and the results away

--out FOLDER says where the copy and results.json are kept (else in the temporary folder). A bug counts as noticed when a check says something is wrong
that it did not say about the clean copy, or when it never gets done. Checks run in the order of CHECKS and stop at the first that notices.
"""
import argparse, concurrent.futures, http.server, json, os, pathlib, re, shutil, subprocess, sys, tempfile, threading, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
# The laws one by one, in the order of verify.html, so that a run can stop at the first law that notices.
# Those on the list WAITS in verify.html are known to be broken, and what breaks them is only told, not counted: they cannot notice a bug, so they are left out.
OPEN = re.findall(r'(\w+): CROSS', (ROOT / 'verify.html').read_text('utf8'))
LAWS = [n for f in ('laws', 'laws-dust', 'laws-exact') for n in re.findall(r'KV\.laws\.(\w+) = ', (ROOT / f'verify/{f}.js').read_text('utf8')) if n not in OPEN]
CHECKS = [f'tests.html#{p}' for p in 'graph hidden puzzles saves merge worlds learners'.split()] + ['verify.html#answers,sv', 'verify.html#help', 'verify.html#wrong'] + [f'verify.html#laws,{n}' for n in LAWS]
E, G, C, P = 'src/engine.js', 'src/generators.js', 'src/core.js', 'src/packs/'
# (file, exact text that occurs once, what a tired programmer wrote instead, what goes wrong)
BUGS = [
    # ---- engine: reviews, belief, keys
    (E, 'Math.min(IV.length - 1, s.iv + 1)', 'Math.min(IV.length, s.iv + 1)', 'after the longest interval the next review has no date'),
    (E, 'Math.max(0, s.iv - 2)', 'Math.min(0, s.iv - 2)', 'a missed review gives a negative interval, so the date is not a number and the key is never reviewed again'),
    (E, "s.due && s.due < this.now()) return 'due'", "s.due && s.due > this.now()) return 'due'", 'keys are due before their time and never after it'),
    (E, 'p * SLIP / (p * SLIP + (1 - p) * (1 - g))', 'p * SLIP / (p * SLIP + (1 - p) * g)', 'a mistake lowers the belief far too little'),
    (E, 'if (!t.k) t.p = Math.min(t.p,', 'if (t.k) t.p = Math.min(t.p,', 'a mistake lowers the belief in keys that are held, and not in those above that are not'),
    (E, 's.missRep = null;\n', '\n', 'after a miss the learner is kept on another medium for good, also after right answers'),
    (E, 's.run >= (s.d > .5 ? 1 : 2)', 's.run >= (s.d > .5 ? 2 : 1)', 'moves up a step too fast when it is hard for the learner and too slowly when it is easy'),
    (E, 's.n >= 4 && (s.b & need)', 's.n > 4 && (s.b & need)', 'gold needs five answers and not four'),
    (E, 's.b >> b - 1 & 1', 's.b >> b & 1', 'looks at the wrong level when choosing what is still to be shown'),
    (E, 'steps[j].rep !== s.missRep', 'steps[j].rep === s.missRep', 'after a miss the same medium comes again and not another one'),
    # ---- engine: detours, choosing
    (E, '.length >= 3) ev.detour', '.length > 3) ev.detour', 'help comes after four misses among the last five answers and not after three'),
    (E, '--det.left <= 0', '--det.left < 0', 'a detour takes one right answer more'),
    (E, 's.rec = []; s.why = {};', 's.why = {};', 'the misses are not forgotten where nothing lies underneath, so on a first island the learner is put back to the first step also after right answers'),
    (E, 's.why[a] || 0) + .12 / dist', 's.why[a] || 0) + .12 * dist', 'help is looked for far away before it is looked for nearby'),
    (E, 'if (old.length && len > 3)', 'if (old.length && len < 3)', 'an older idea is never mixed into a quest'),
    (E, 'Math.max(0, n.age - this.age)', 'Math.max(0, this.age - n.age)', 'the lights lead to ideas that are too hard before those that fit the age'),
    (E, 'const due = this.due(); if (due.length > 2)', 'const due = this.due(); if (due.length < 2)', 'the lights lead to a review when one is due and to none when many are'),
    # ---- engine: starting place, age, saved games
    (E, 'tail.every(a => !a.ok)', 'tail.every(a => a.ok)', 'the first questions stop after three right answers and go on after three misses'),
    (E, 'Math.max(0, Math.floor((this.now()', 'Math.min(0, Math.floor((this.now()', 'the child never grows older'),
    (E, 's.v <= this.V)', 's.v < this.V)', 'no saved game can be opened'),
    (E, 'r: Math.max(p.r, q.r)', 'r: Math.min(p.r, q.r)', 'two devices made into one: the learner goes back to the easier step'),
    (E, 'last(a) > last(b) ? [b, a] : [a, b]', 'last(a) > last(b) ? [a, b] : [b, a]', 'two devices made into one: the choices of the older one win'),
    (E, 's.detour = null; s.before = before;', 's.before = before;', 'a detour lives on after a restart'),
    (E, 'cut-- <= 0', 'cut-- > 0', 'a long history keeps the oldest thousand answers and loses the rest'),
    # ---- generators: wrong picture, wrong words
    (G, 'dots(few ? a : b, it), [dots(few ? b : a, it)]', 'dots(few ? b : a, it), [dots(few ? a : b, it)]', 'most and fewest are mixed up'),
    (G, "help: n > 20 ? null : dots(n, 'dot', 'ten'), hide: true", "help: n > 20 ? null : dots(p.max, 'dot', 'ten'), hide: true", 'the helping picture shows another number than the one asked for'),
    (G, "hint: t('Count on from {a} to {n}.', { a, n })", "hint: t('Count on from {a} to {n}.', { a: n, n: a })", 'the hint says "count on from 5 to 2"'),
    (G, 'plus: less ? 0 : 1, cross: less ? 1 : 0', 'plus: less ? 1 : 0, cross: less ? 0 : 1', 'one comes along in the picture when one goes away in words'),
    (G, "help: dots(a, 'dot', 'ten', { cross: b })", "help: dots(a, 'dot', 'ten', { cross: r })", 'the helping picture for 7 - 2 crosses out five'),
    (G, "r = t('{a} minus {b} is {r}.', { a, b, r }); }", "r = t('{a} minus {b} is {r}.', { a, b, r: c }); }", 'after a false claim Lysa repeats the false sum as if it were true'),
    (G, "hint: n > 20 ? t('Count the full frames first: 10, 20, 30.')", "hint: n < 20 ? t('Count the full frames first: 10, 20, 30.')", 'the hint for 14 is about many full frames and the one for 47 is "10, then count on"'),
    (G, "g: Array(b).fill(r), item: 'dot', bag: true", "g: Array(r).fill(b), item: 'dot', bag: true", 'the helping picture for 10 divided by 2 shows five bags of two and not two bags of five'),
    (G, "why: { [a]: p.why, [b]: p.why }, hint: t('Start at", "why: { [s]: p.why }, hint: t('Start at", 'a typical wrong sum no longer points at the idea that is missing'),
    (G, "{ L: s[0] }), help: { t: 'word'", "{ L: s[s.length - 1] }), help: { t: 'word'", 'the spelling hint gives the last letter as the first'),
    (G, "say: /\\d/.test(L) ? t('Write the number", "say: !/\\d/.test(L) ? t('Write the number", '"write the letter 5", "write the number A"'),
    # ---- generators: a wrong answer taken for right, or the other way round
    (G, 'new Set(s).size === 2, hint', 'new Set(s).size <= 2, hint', 'using only one kind is accepted, although Lysa asked for a mix'),
    (G, '[2, 3].some(k => s.every(', '[2, 3].some(k => s.some(', 'any row with two kinds of things counts as a repeating pattern'),
    (G, 'max: p.short ? best.length : best.length + 4', 'max: p.short ? best.length + 4 : best.length', 'a detour is accepted as the shortest way, and elsewhere there is no room to try'),
    (G, 'if (down) s.reverse(); return', 'if (!down) s.reverse(); return', 'smallest first and biggest first are mixed up'),
    (G, '{ a: KV.def(a), b: KV.def(b) }', '{ a: KV.def(b), b: KV.def(a) }', '"the chair is on the cat"'),
    (G, 'near(n, lo, p.max, 2, R).map(x => dots(x, it', 'near(n, lo, p.max, 2, R).map(x => dots(n, it', 'every group has the right amount, but only one counts as right'),
    (G, 'o = R.sample(r.filter(w => w.rim !== a.rim)', 'o = R.sample(r.filter(w => w !== a)', 'words that do rhyme are marked wrong'),
    (G, "&& tools.includes('pad') && R.f()", '&& R.f()', 'typing is asked for before the number pad has been earned'),
    (G, "path: 'arrows', place: 'line',", "path: 'arrows',", 'the number line is asked for before it has been earned'),
    # ---- core
    (C, 'Math.floor(f() * (hi - lo + 1))', 'Math.floor(f() * (hi - lo))', 'the highest number is never drawn'),
    (C, 'Math.min(d + 1, n.above.get(a) ?? 99)', 'Math.max(d + 1, n.above.get(a) ?? 99)', 'every idea further down counts as infinitely far away'),
    (C, 'return !!KV.settings?.out?.[kind];', 'return KV.settings?.out?.[kind] !== 0;', 'what a child says or hears may leave the device before a grown-up has allowed it'),
    # ---- packs
    (P + 'num.js', "needs: ['num.digit5', 'num.count10']", "needs: ['num.digit5']", 'numerals to 10 come before counting to 10'),
    (P + 'natur.js', "['the moon is bigger than the earth.', false,", "['the moon is bigger than the earth.', true,", 'a false fact'),
    (P + 'natur.js', "{ q: 'What do we hear with?', yes: 'öra' }", "{ q: 'What do we hear with?', yes: 'öga' }", 'we hear with the eye'),
]

# One page goes through the checks in a frame and hands in what each of them wrote, with its colour.
DRIVER = '''<!DOCTYPE html><meta charset="utf-8"><body><script>(async () => { const post = (u, o) => fetch(u, { method: 'POST', body: JSON.stringify(o) }).then(r => r.json());
for (const c of CHECKS) { const t = performance.now(), f = document.createElement('iframe'); f.style.cssText = 'width:1000px;height:700px'; f.src = c; document.body.append(f);
  while (!/^(PASSED|FAILED|VERIFIED|BROKEN)/.test(f.contentDocument?.title || '')) await new Promise(r => setTimeout(r, 30));
  const lines = [...f.contentDocument.querySelectorAll('#out p')].map(p => [p.className === 'bad' ? 1 : 0, p.textContent]); f.remove();
  if ((await post('/result', { check: c, lines, ms: Math.round(performance.now() - t) })).stop) break; }
post('/end', {}); })();</script>'''


def flat(line): return re.sub(r'\d+(\.\d+)? (ms|s)\b', 'N ms', re.sub(r'http://127\S+/', '', line))  # how long it took, and from which address, says nothing

# What a failure is about. A failure that is there already and only counts more or fewer cases, or shows another example, is no news.
def gist(line): return re.sub(r'BROKEN(: |, )\d+', 'BROKEN', re.sub(r': \d+ cases\b.*', '', flat(line), flags=re.S))

def copy(src, dst):
    for f in ('tests.html', 'verify.html'): shutil.copy(src / f, dst / f)
    for d in ('src', 'verify'): shutil.copytree(src / d, dst / d, dirs_exist_ok=True)

def wipe(d):
    for _ in range(20):
        shutil.rmtree(d, ignore_errors=True)
        if not d.exists(): return
        time.sleep(.2)

def browser():
    for p in (r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Google\Chrome\Application\chrome.exe'):
        if pathlib.Path(p).exists(): return p
    return shutil.which('chromium') or shutil.which('google-chrome') or sys.exit('no Edge or Chrome found')

def go(folder, checks, stop, wait):
    """Runs the checks on the copy in `folder` in a browser of its own, until stop(result) is true. Gives [{check, lines, ms}]."""
    out, over, beat = [], threading.Event(), [time.time()]
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a): super().__init__(*a, directory=str(folder))
        def log_message(self, *a): pass
        def send(self, text, kind):
            b = text.encode('utf8'); self.send_response(200); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        def do_GET(self):
            if self.path == '/driver': self.send(DRIVER.replace('CHECKS', json.dumps(checks)), 'text/html; charset=utf-8')
            else: super().do_GET()
        def do_POST(self):
            x = json.loads(self.rfile.read(int(self.headers['Content-Length']))); end = self.path == '/end'
            if not end: out.append(x); beat[0] = time.time(); end = stop(x)
            self.send(json.dumps({'stop': bool(end)}), 'application/json')
            if end: over.set()
    class Server(http.server.ThreadingHTTPServer): request_queue_size = 128; daemon_threads = True
    srv = Server(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    d = pathlib.Path(tempfile.mkdtemp(prefix='kvm-browser-'))
    p = subprocess.Popen([browser(), '--headless=new', '--disable-gpu', '--no-first-run', '--disable-background-timer-throttling', f'--user-data-dir={d}', '--remote-debugging-port=0', f'http://127.0.0.1:{srv.server_port}/driver'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        while not over.wait(.1):
            if time.time() - beat[0] > wait: out.append({'check': checks[len(out)], 'lines': [[1, f'NEVER DONE after {wait} s']], 'ms': wait * 1000}); break
    finally:
        # only the browser that was started here, by its own number, with its helpers
        if os.name == 'nt': subprocess.run(['taskkill', '/PID', str(p.pid), '/T', '/F'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        else: p.terminate()
        p.wait(10); srv.shutdown(); srv.server_close(); wipe(d)
    return out

def main():
    global CHECKS
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('what', choices='base run show report clean'.split()); a.add_argument('which', nargs='?', default='')
    a.add_argument('--out', default=os.path.join(tempfile.gettempdir(), 'keyworld-mutate')); a.add_argument('--seconds', type=float, default=35); a.add_argument('--wait', type=float, default=30); a.add_argument('--at-once', type=int, default=2); a = a.parse_args()
    out = pathlib.Path(a.out); clean, book = out / 'clean', out / 'results.json'; res = json.loads(book.read_text('utf8')) if book.exists() else {'base': {}, 'bugs': {}}
    keep = lambda: book.write_text(json.dumps(res, ensure_ascii=False, indent=1), 'utf8')
    if a.what == 'clean': wipe(clean); book.unlink(missing_ok=True); return
    if a.what == 'base':
        out.mkdir(parents=True, exist_ok=True); wipe(clean); clean.mkdir(); copy(ROOT, clean); res = {'base': {}, 'bugs': {}}
        for x in go(clean, CHECKS, lambda x: False, a.wait): res['base'][x['check']] = x; bad = [l for b, l in x['lines'] if b]; print(f"{x['check']}: {x['ms']} ms, {'FAILS ALREADY' if bad else 'ok'}", *(l[:300] for l in bad), sep='\n    ')
        return keep()
    if not res['base']: sys.exit('first: python tools/mutate.py base')
    CHECKS = list(res['base'])  # what the clean copy was checked with, also if the project has moved on since
    # Every bug must still fit the code, or this list has grown old.
    code = clean if clean.exists() else ROOT; text = {f: (code / f).read_text('utf8') for f in {b[0] for b in BUGS}}; old = [i for i, b in enumerate(BUGS, 1) if text[b[0]].count(b[1]) != 1 or b[1] == b[2]]
    for i in old: print(f'bug {i} does not fit the code any more ({text[BUGS[i - 1][0]].count(BUGS[i - 1][1])} places): {BUGS[i - 1][1]}')
    if a.what == 'run':
        lo, hi = (a.which.split('-') * 2)[:2] if a.which else (1, len(BUGS)); t0 = time.time(); lock = threading.Lock(); known = {c: {gist(l) for b, l in x['lines'] if b} for c, x in res['base'].items()}
        half = lambda i: res['bugs'].get(str(i), {'half': 1, 'runs': []}); todo = [i for i in range(int(lo), min(int(hi), len(BUGS)) + 1) if i not in old and 'half' in half(i)]
        def news(x): return [l for b, l in x['lines'] if b and gist(l) not in known[x['check']]]
        def one(i):
            if time.time() - t0 > a.seconds: return
            f, find, put, why = BUGS[i - 1]; had = half(i)['runs']; d = pathlib.Path(tempfile.mkdtemp(prefix='kvm-copy-'))
            try:
                copy(clean, d); (d / f).write_text(text[f].replace(find, put), 'utf8', newline='\n'); runs = had + go(d, CHECKS[len(had):], lambda x: news(x) or time.time() - t0 > a.seconds, a.wait)
            finally: wipe(d)
            last = runs[-1]; by = last['check'] if news(last) else None
            part = not by and len(runs) < len(CHECKS)
            with lock: res['bugs'][str(i)] = {'why': why, 'by': by, 'said': news(last)[:4], 'runs': runs, **({'half': 1} if part else {})}; keep(); print(f"{i:3} {'not finished' if part else by or 'nobody noticed':26} {why}{' | ' + news(last)[0][:160] if by else ''}", flush=True)
        with concurrent.futures.ThreadPoolExecutor(min(4, a.at_once)) as pool: list(pool.map(one, todo))
        left = [i for i in range(1, len(BUGS) + 1) if i not in old and 'half' in half(i)]; print(f'{len(left)} left')
    if a.what == 'show': b = res['bugs'][a.which]; print(BUGS[int(a.which) - 1], b['by']); [print(r['check'], r['ms'], *(l for _, l in r['lines']), sep='\n   ') for r in b['runs']]
    if a.what == 'report':
        got = {i: b for i, b in sorted(res['bugs'].items(), key=lambda x: int(x[0])) if 'half' not in b}; by = {c: [i for i in got if got[i]['by'] == c] for c in CHECKS}; print(f"{len(got)} of {len(BUGS)} bugs tried, {sum(map(len, by.values()))} noticed")
        for c in CHECKS:
            if by[c]: print(f'  {c}: {len(by[c])} first ({", ".join(by[c])})')
        for i, b in got.items():
            if not b['by']: print(f"NOBODY NOTICED {i}: {BUGS[int(i) - 1][0]}: {b['why']}\n    {BUGS[int(i) - 1][1]}  ->  {BUGS[int(i) - 1][2]}")

if __name__ == '__main__': main()
