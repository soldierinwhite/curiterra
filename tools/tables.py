"""Writes the tables of every key and area to data/keys.json, for looking things up outside the game.

  python tools/tables.py            write data/keys.json again after changing a pack
  python tools/tables.py --check    only say whether it is up to date

The game itself does not read this file: it works the same tables out from src/packs in a few thousandths of a second, and so never
disagrees with them. The file is for people, web pages, databases and other programs. Needs Chrome or Edge, like tools/shot.py.
"""
import http.server, json, pathlib, shutil, subprocess, sys, tempfile, threading, time
ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = r"""<!doctype html><script>
(async () => { try {
  const html = await (await fetch('/index.html')).text(); for (const m of html.matchAll(/<script src="([^"]+)"/g)) if (!/(main|sound|gl|world|shaders)\.js/.test(m[1])) await new Promise(r => { const s = document.createElement('script'); s.src = '/' + m[1]; s.onload = s.onerror = r; document.head.append(s); });
  const langs = Object.keys(KV.L), keys = {}, areas = {}, all = o => Object.fromEntries(langs.map(l => [l, o(l)])), same = o => { const v = [...new Set(Object.values(o).map(x => JSON.stringify(x)))]; return v.length === 1 ? JSON.parse(v[0]) : o; };
  for (const l of langs) { const bad = KV.load(l); if (bad.length) throw Error(bad.join('; '));
    for (const p of KV.active) (areas[p.id] ||= { id: p.id, name: all(x => KV.t(p.name, null, x)), icon: p.icon, colour: p.colour, world: p.world || 'home', region: p.biome, languages: [] }).languages.push(l);
    for (const id of KV.order) { const n = KV.nodes[id], k = keys[id] ||= { id, name: all(x => KV.t(n.name, null, x)), icon: n.icon, area: n.pack.id, age: n.age, key: n.key, needs: {}, opens: {}, built: {}, ...(n.is ? { role: n.is } : {}), ...(n.master ? { master: n.master } : {}), ...(n.home ? { home: n.home } : {}), ...(n.steps ? { bloom: [...new Set(n.steps.map(s => s.b))].sort() } : {}) }; k.needs[l] = n.needs; k.opens[l] = KV.order.filter(q => KV.nodes[q].needs.includes(id)); k.built[l] = !n.outline; } }
  const out = { format: 'keyworld-keys', version: 1, languages: langs, licence: 'GPL-3.0-or-later', about: 'needs, opens and built are one value when they are the same in every language where the key exists, else one for each language. age is a typical age. bloom: 1 remember to 6 create. key: the key this island gives, which can be another island\'s.',
    worlds: KV.worlds.map(({ id, name, door, needs }) => ({ id, name, door, needs })), areas: Object.values(areas), keys: Object.values(keys).map(k => ({ ...k, languages: Object.keys(k.built), needs: same(k.needs), opens: same(k.opens), built: same(k.built) })) };
  await fetch('/done', { method: 'POST', body: JSON.stringify(out) });
} catch (e) { await fetch('/done', { method: 'POST', body: 'ERR ' + e.stack }); } })();
</script>"""

def browser():
    for p in (shutil.which('chrome'), shutil.which('msedge'), shutil.which('google-chrome'), shutil.which('chromium'), r'C:\Program Files\Google\Chrome\Application\chrome.exe', r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'):
        if p and pathlib.Path(p).exists(): return p
    sys.exit('No Chrome or Edge found.')

def read():
    got, done = [], threading.Event()
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a): super().__init__(*a, directory=str(ROOT))
        def log_message(s, *a): pass
        def do_GET(s):
            if s.path != '/tables': return super().do_GET()
            b = PAGE.encode(); s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b)
        def do_POST(s): got.append(s.rfile.read(int(s.headers['Content-Length'])).decode()); s.send_response(204); s.end_headers(); done.set()
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); tmp = tempfile.mkdtemp()
    p = subprocess.Popen([browser(), '--headless=new', '--disable-gpu', '--user-data-dir=' + tmp, f'http://127.0.0.1:{srv.server_port}/tables'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    done.wait(40); p.terminate(); p.wait(9); time.sleep(.3); shutil.rmtree(tmp, ignore_errors=True)
    if not got or got[0].startswith('ERR'): sys.exit(got[0] if got else 'The browser gave no answer.')
    return json.loads(got[0])

def text(d):
    """One line for each key, so that changes are easy to see."""
    row = lambda x: json.dumps(x, ensure_ascii=False)
    head = ',\n'.join(f'  {json.dumps(k)}: {row(v)}' for k, v in d.items() if k not in ('worlds', 'areas', 'keys'))
    return '{\n' + head + ''.join(f',\n  "{k}": [\n' + ',\n'.join('    ' + row(x) for x in d[k]) + '\n  ]' for k in ('worlds', 'areas', 'keys')) + '\n}\n'

if __name__ == '__main__':
    f = ROOT / 'data/keys.json'; new = text(read()); d = json.loads(new)
    if '--check' in sys.argv: ok = f.exists() and f.read_text(encoding='utf8') == new; print('up to date' if ok else 'data/keys.json is old: run python tools/tables.py'); sys.exit(0 if ok else 1)
    f.parent.mkdir(exist_ok=True); f.write_text(new, encoding='utf8', newline='\n'); print(f"{len(d['keys'])} keys in {len(d['areas'])} areas, {len(new) // 1024} KB")
