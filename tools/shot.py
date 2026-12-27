"""Photographs the living world from fixed views, and times them, without opening a window.

  python tools/shot.py out/before                       all views, one picture each and sheet.png with all of them
  python tools/shot.py out/x --views home,island:num.add5 --size 1920x1080
  python tools/shot.py out/x --time --chip low          milliseconds on the graphics chip (low: built-in, high: extra card)
  python tools/shot.py out/x --views stage:num.count5   plays an exercise in the world with a mouse and says what goes wrong
  python tools/shot.py out/x --lang af --js "W.t = 40"  anything to run before the pictures
"""
import argparse, base64, http.server, json, pathlib, shutil, subprocess, sys, tempfile, threading, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('out'); a.add_argument('--views', default='title,home,island,far,quest,shapes'); a.add_argument('--size', default='1280x720'); a.add_argument('--lang', default='sv')
a.add_argument('--time', action='store_true'); a.add_argument('--chip', choices=['low', 'high'], default='high'); a.add_argument('--js', default=''); a.add_argument('--level', default='')
a = a.parse_args(); w, h = map(int, a.size.split('x')); out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)

PAGE = """<script>addEventListener('load', () => setTimeout(async () => {
  const send = (name, body) => fetch('/save/' + name, { method: 'POST', body }), wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const W = KV.World, GL = KV.GL, opt = OPT, c = GL.c; window.requestAnimationFrame = () => 0; if (!W.ok) throw Error('no WebGL2');
    Object.assign(c.style, { position: 'fixed', left: 0, top: 0, width: opt.w + 'px', height: opt.h + 'px' }); for (const [k, v] of [['devicePixelRatio', 1], ['innerWidth', opt.w], ['innerHeight', opt.h]]) Object.defineProperty(window, k, { value: v }); /* no window is narrower than 500 */
    KV.load(opt.lang); const E = KV.eng = new KV.Engine(KV.Engine.fresh({ lang: opt.lang, animal: 'fox', color: 0 }));
    KV.order.map(i => KV.nodes[i]).filter(n => !n.outline).slice(0, 24).forEach(n => { const s = E.st(n.id); s.k = 2; s.p = .95; s.due = 1e15; });
    if (opt.level !== '') GL.level = +opt.level; W.build(E); W.setHero('fox', 0, 0); document.getElementById('screen').hidden = true;
    const go = o => { W.p.x = o.x; W.p.z = o.z; W.p.isle = o; W.settle(); };
    const VIEWS = { title() { W.mode = 'title'; W.t = 9; }, home() { W.p.x = 0; W.p.z = 5; W.p.isle = W.hub; },
      island(id) { go(W.byId[id || 'num.more'] || W.isles[3]); }, far() { const o = W.isles.find(o => o.par && !o.free && o.par.free && o.par !== W.hub) || W.isles[9]; W.p.isle = o.par; W.p.x = o.par.x + o.dir[0] * o.par.r * .7; W.p.z = o.par.z + o.dir[1] * o.par.r * .7; W.settle(); },
      quest() { const o = W.byId['num.more'] || W.isles[3]; W.p.isle = o; W.p.x = o.hx - o.dir[0] * 2.7; W.p.z = o.hz - o.dir[1] * 2.7; W.quest = o.id; }, shapes() { const o = W.isles.find(o => o.bio === 'shapes' && o.free) || W.isles.find(o => o.bio === 'shapes'); go(o); },
      birch() { go(W.isles.find(o => o.bio === 'birch' && o.free)); }, english() { go(W.isles.find(o => o.bio === 'english')); }, wide() { W.mode = 'play'; W.p.x = 0; W.p.z = 5; W.p.isle = W.hub; },
      near() { W.p.x = 5; W.p.z = 2; W.p.isle = W.hub; }, shore() { const o = W.byId['num.more'] || W.isles[3]; W.p.isle = o; W.p.x = o.x + 2; W.p.z = o.z + 5.6; } };
    // An exercise on the stage (stage.js), played with a mouse: one thing carried in, one moved on the table, the first carried out again, and then the right number put in.
    VIEWS.stage = id => { const n = KV.nodes[id || 'num.count5'], o = W.byId[n.id], i = n.steps.findIndex(s => { const k = KV.puzzle(s, .5, KV.rng(4)); return k.type === 'give' && k.baskets.length === 1 && !k.show; }), f = k => { while (k--) { W.jump = 1; W.frame(1 / 30); } }, bad = x => console.warn(n.id + ': ' + x); go(o); W.p.x = o.hx - o.dir[0] * 2.7; W.p.z = o.hz - o.dir[1] * 2.7; KV.Sound.say = async () => true; KV.Play.close();
      if (i < 0) return bad('has no exercise of that kind'); KV.Play.preview(n.id, i, .5, 4); if (!W.stage) return bad('is not played on the stage'); f(70); const { k } = W.stage, has = k.baskets[0].has || 0, all = [...document.querySelectorAll('.real.thing')], B = all.slice(has), mid = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const pull = (b, to) => { b.setPointerCapture = () => { }; const a = mid(b), ev = (t, p) => b.dispatchEvent(new PointerEvent(t, { clientX: p[0], clientY: p[1], pointerId: 1, pointerType: 'mouse', button: 0, bubbles: true })); ev('pointerdown', a); for (let j = 1; j < 9; j++) { ev('pointermove', a.map((v, d) => v + (to[d] - v) * j / 8)); f(2); } ev('pointerup', to); f(30); }, inside = (m, x) => { const c = W.stage.order.length - has; if (c !== m) bad(`${x}: ${c} in the box instead of ${m}`); };
      for (const b of B) { const [x, y] = mid(b); if (x < 0 || y < 0 || x > opt.w || y > opt.h) bad('a thing lies outside the picture'); } const p = mid(B[1]); pull(B[1], mid(document.querySelector('.weave'))); inside(1, 'carried in'); pull(B[0], [p[0], p[1] + 30]); inside(1, 'moved on the table'); pull(B[1], p); inside(0, 'carried out');
      const go2 = document.querySelector('#qDo .go'); for (let j = 0; j < 24; j++) { const e = KV.Play.now.w.next(); if (e === go2) break; const r = document.elementFromPoint(...mid(e)); if (r !== e && !B.includes(r)) bad('something covers a thing'); e.click(); f(3); } f(20); inside(k.baskets[0].want - has, 'pressed'); };
    // Any exercise as it begins: task:num.add5/2/7 is the third step with seed 7; a fourth number says after how many touches by Lysa.
    VIEWS.task = x => { const [id, i = 0, seed = 4, n = 0] = x.split('/'), o = W.byId[id]; go(o); W.p.x = o.hx - o.dir[0] * 2.7; W.p.z = o.hz - o.dir[1] * 2.7; KV.Sound.say = async () => true; KV.Play.close(); KV.Play.preview(id, +i, .5, +seed); if (!W.stage) console.warn(x + ' is not played on the stage: ' + KV.Play.now.k.type); const f = k => { while (k--) { W.jump = 1; W.frame(1 / 30); } }; f(75); for (let j = 0; j < n; j++) { KV.Play.now.w.next()?.click(); f(j < n - 1 ? 14 : 4); } };
    // The very first things on the home island: first (bubbles, then a line to follow) and place (finding where to start).
    VIEWS.first = () => { W.p.x = 0; W.p.z = 5; W.p.isle = W.hub; KV.Sound.say = async () => true; KV.Play.close(); KV.Play.warmup(); }; VIEWS.place = async () => { W.p.x = 0; W.p.z = 5; W.p.isle = W.hub; KV.Sound.say = async () => true; KV.Play.close(); KV.Play.place(new KV.Engine(KV.Engine.fresh({ lang: opt.lang, animal: 'fox', color: 0 }))); await wait(300); };
    const names = opt.views.split(','), sheet = document.createElement('canvas'), sc = sheet.getContext('2d'), sw = 640, sh = Math.round(640 * opt.h / opt.w); sheet.width = sw * Math.min(2, names.length); sheet.height = sh * Math.ceil(names.length / 2); const ms = {};
    for (const [i, name] of names.entries()) { W.mode = 'play'; W.quest = null; W.path = []; W.t = 20; { const [v, id] = name.split(':'); await VIEWS[v](id); } (new Function('W', 'name', opt.js))(W, name);
      for (let k = 0; k < 40; k++) { W.jump = 1; W.frame(1 / 30); } W.frame(1 / 30);
      const flat = document.createElement('canvas'); flat.width = opt.w; flat.height = opt.h; flat.getContext('2d').drawImage(c, 0, 0, opt.w, opt.h); sc.drawImage(flat, i % 2 * sw, (i >> 1) * sh, sw, sh);
      await send(name.replace(/[:/]/g, '-') + '.png', await new Promise(r => flat.toBlob(r)));
      if (opt.time) { const gl = GL.gl, X = gl.getExtension('EXT_disjoint_timer_query_webgl2'), took = [], cpu = []; for (let k = 0; k < 40; k++) { const q = X && gl.createQuery(); if (X) gl.beginQuery(X.TIME_ELAPSED_EXT, q); const t0 = performance.now(); W.frame(1 / 60); cpu.push(performance.now() - t0); if (X) gl.endQuery(X.TIME_ELAPSED_EXT); gl.flush(); for (let n = 0; X && n < 200 && !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE); n++) await wait(1); if (X && !gl.getParameter(X.GPU_DISJOINT_EXT)) took.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); }
        const low = l => +l.sort((a, b) => a - b)[l.length >> 2]?.toFixed(2); ms[name] = { chip: low(took), script: low(cpu), models: GL.shown, triangles: GL.tris }; } }
    await send('sheet.png', await new Promise(r => sheet.toBlob(r)));
    const gl = GL.gl, D = gl.getExtension('WEBGL_debug_renderer_info'); await send('info.json', JSON.stringify({ chip: D && gl.getParameter(D.UNMASKED_RENDERER_WEBGL), level: GL.level, error: gl.getError(), ms, log: window.LOG }));
  } catch (e) { await send('info.json', JSON.stringify({ failed: String(e.stack || e), log: window.LOG })); }
}, 300));</script></body>"""
opt = dict(w=w, h=h, lang=a.lang, views=a.views, time=a.time, js=a.js, level=a.level)
page = (ROOT / 'index.html').read_text(encoding='utf8').replace('<head>', "<head><script>window.LOG=[];for(const k of ['error','warn']){const f=console[k];console[k]=(...a)=>{LOG.push(k+' '+a.map(x=>x?.stack||String(x)).join(' ').slice(0,900));f(...a)}}addEventListener('error',e=>LOG.push('error '+e.message))</script>", 1)
page = page.replace('</body>', PAGE.replace('OPT', json.dumps(opt), 1)); done = threading.Event(); info = {}

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *x, **k): super().__init__(*x, directory=str(ROOT), **k)
    def log_message(self, *x): pass
    def do_GET(self):
        if not self.path.startswith('/look'): return super().do_GET()
        b = page.encode(); self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        b = self.rfile.read(int(self.headers['Content-Length'])); name = pathlib.PurePosixPath(self.path).name; self.send_response(200); self.send_header('Content-Length', '0'); self.end_headers()
        if name == 'info.json': info.update(json.loads(b)); done.set()
        else: (out / name).write_bytes(b)
class S(http.server.ThreadingHTTPServer): request_queue_size = 128

s = S(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
exe = next((p for p in [r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', shutil.which('google-chrome'), shutil.which('chromium'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'] if p and pathlib.Path(p).exists()), None)
if not exe: sys.exit('Needs Chrome or Edge.')
d = tempfile.mkdtemp(prefix='kvshot'); t = time.time()
p = subprocess.Popen([exe, '--headless=new', '--no-first-run', '--user-data-dir=' + d, '--disable-frame-rate-limit', '--force_low_power_gpu' if a.chip == 'low' else '--force_high_performance_gpu', f'--window-size={w},{h}', f'http://127.0.0.1:{s.server_port}/look'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try: ok = done.wait(100)
finally: p.terminate(); p.wait(10); time.sleep(.3); shutil.rmtree(d, ignore_errors=True)
ms = info.pop('ms', None) or {}
print(json.dumps(info, ensure_ascii=False) if ok else 'No answer in 100 s', f'{time.time() - t:.0f} s'); [print(f'{k:8}', v) for k, v in ms.items()]
sys.exit(0 if ok and not info.get('failed') and not info.get('log') else 1)
