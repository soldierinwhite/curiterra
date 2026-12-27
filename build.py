"""Curiterra tools. Needs only Python 3.
  python build.py            bundle everything into dist/curiterra.html (one file, works offline)
  python build.py --check    list texts each language is still missing
  python build.py --new de   start src/locales/de.js with every text ready to translate
  python build.py --texts de new.json   add or change translations: { "English sentence": "German sentence" }
  python build.py --prune    remove translations that nothing uses any more
  python build.py --voice    use every recording in src/voice/<language>/ (made with record.html)
"""
import base64, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).parent
read = lambda p: (ROOT / p).read_text(encoding='utf8')
STR = re.compile(r"'((?:[^'\\]|\\.)*)'")
un = lambda s: re.sub(r"\\(.)", r"\1", s)

def args(src, i):
    """Text between the bracket at i and its partner."""
    d, j, q = 0, i, None
    while j < len(src):
        c = src[j]
        if q:
            if c == '\\': j += 1
            elif c == q: q = None
        elif c in "'`\"": q = c
        elif c in '([{': d += 1
        elif c in ')]}':
            d -= 1
            if not d: return src[i + 1:j]
        j += 1
    return ''

def texts(code=None):
    """Every English sentence in the game; for one language, without the reading paths of other languages."""
    out = []; other = set()
    for f in (ROOT / 'src/packs').glob('*.js'):
        m = re.search(r"langs: \[([^\]]*)\]", f.read_text(encoding='utf8'))
        if code and m and f"'{code}'" not in m[1]: other.add(f.stem)
    mine = lambda id: not (code and other and id.startswith('sv.') and code != 'sv')
    # every script of ours may hold texts, also puzzle types that somebody adds in a file of their own
    skip = {'core', 'words', 'engine', 'places', 'gl', 'models', 'world', 'physics', 'film', 'sound', 'glyphs', 'map'}
    for f in sorted((ROOT / 'src').glob('*.js')) + sorted((ROOT / 'src/lessons').glob('*.js')) + sorted((ROOT / 'src/puzzles').glob('*.js')) + sorted((ROOT / 'src/stage').glob('*.js')):
        if f.stem in skip and f.parent.name == 'src' or f.stem in other and f.parent.name == 'lessons': continue
        s = f.read_text(encoding='utf8')
        for m in re.finditer(r"(?<![\w.])(?:KV\.)?(?:t|a|say|ask)\(", s):
            first, depth = '', 0
            a = args(s, m.end() - 1)
            # only the first argument is a text
            q = None; k = 0
            while k < len(a):
                c = a[k]
                if q:
                    if c == '\\': k += 1
                    elif c == q: q = None
                elif c in "'`\"": q = c
                elif c in '([{': depth += 1
                elif c in ')]}': depth -= 1
                elif c == ',' and not depth: break
                k += 1
            out += [un(x) for x in STR.findall(re.sub(r"===? '[^']*'", '', a[:k])) if len(x) > 1 and re.search('[A-Za-z]', x) and (len(x) > 2 or x[0].isupper() and x[1].islower())]
        for m in re.finditer(r"(?:praise|LV|SH|CO|STRAND) = ", s): out += [un(x) for x in STR.findall(args(s, m.end())) if re.match('[A-Z]', x)]
    for f in sorted((ROOT / 'src/packs').glob('*.js')):
        if f.stem in other: continue
        s = f.read_text(encoding='utf8')
        out += [un(x) for x in re.findall(r"\b(?:name|home|q|say|hint|after): '((?:[^'\\]|\\.)*)'", s)]
        for m in re.finditer(r"claims: \[", s): out += [un(x) for x in STR.findall(args(s, m.end() - 1)) if ' ' in x]
        out += [n.strip() for i, n in re.findall(r"^    (\w+\.\w+)\|([^|]+)\|", s, re.M) if mine(i)] + re.findall(r"isle\('\w+', '([^']+)'", s)
    out += [un(x) for x in re.findall(r"needs: '[\w.]+', name: '((?:[^'\\]|\\.)*)'", read('src/generators.js'))]  # ways of answering
    out += [un(x) for x in STR.findall(re.search(r'for \(const \[id, s\] of Object\.entries\(\{(.*?)\}\)', read('src/main.js'))[1])]  # button names
    for f in sorted((ROOT / 'src').glob('**/*.js')):  # what may reach the internet, and other worlds
        s = f.read_text(encoding='utf8')
        for m in re.finditer(r"(?<!\w)KV\.(?:service|world)\(", s): out += [un(x) for x in re.findall(r"\b(?:name|about|cannot): '((?:[^'\\]|\\.)*)'", args(s, m.end() - 1))]
    out += ['fox', 'hare', 'bear', 'moose', 'Go']
    return list(dict.fromkeys(out))

def have(code):
    s = read(f'src/locales/{code}.js')
    return {un(k) for k in re.findall(r"^\s*'((?:[^'\\]|\\.)*)': '(?!',)", s, re.M)}  # an empty text is a missing one

def reader(l, files):  # what the last line of a recording says about it
    return json.loads(re.search(r', (\{[^{}]*\})\);\s*$', read(f'src/voice/{l}/{files[0]}.js'))[1])

def bundle():
    h = read('index.html').replace('<script src="src/voices.js"></script>\n', '')  # the recordings are files of their own, so the one-file game speaks with the voice of the device
    h = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n', '', h)  # one file has no address of its own to allow
    h = h.replace('<link rel="stylesheet" href="src/style.css">', lambda_css())
    h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + read(m[1]).replace('</script', '<\\/script') + '\n</script>', h)
    (ROOT / 'dist').mkdir(exist_ok=True)
    (ROOT / 'dist/curiterra.html').write_text(h, encoding='utf8', newline='\n')
    print('dist/curiterra.html', len(h.encode()) // 1024, 'KB')

LINE = re.compile(r"^    '((?:[^'\\]|\\.)*)': '((?:[^'\\]|\\.)*)',$", re.M)
def merge(code, new, keep=None):
    """Change a language file's texts in place. A lock file lets several people or agents do this at the same time."""
    import os, time
    p = ROOT / f'src/locales/{code}.js'; lock = p.with_suffix('.lock'); q = lambda x: "'" + x.replace('\\', '\\\\').replace("'", "\\'").replace('\n', ' ') + "'"
    for _ in range(300):
        try: os.close(os.open(lock, os.O_CREAT | os.O_EXCL)); break
        except (FileExistsError, PermissionError): time.sleep(.1)
    else: sys.exit(f'{lock} is in the way; delete it if nobody else is working')
    try:
        s = p.read_text(encoding='utf8'); old = {un(k): un(v) for k, v in LINE.findall(s)}; now = {**old, **{k.strip(): v.strip() for k, v in new.items()}}
        for k, v in new.items():
            if sorted(re.findall(r'\{\w+\}', k)) != sorted(re.findall(r'\{\w+\}', v)): print('slots differ:', k, '|', v)
        if keep is not None: now = {k: v for k, v in now.items() if k in keep}
        a = s.index('  msg: {') + len('  msg: {'); b = s.rindex('  },\n});'); head = [x for x in s[a:b].split('\n') if x.strip().startswith('//')]
        assert not [x for x in s[a:b].split('\n') if x.strip() and not LINE.match(x) and not x.strip().startswith('//')], 'unusual line in msg'
        p.write_text(s[:a] + '\n' + ''.join(x + '\n' for x in head) + ''.join(f'    {q(k)}: {q(v)},\n' for k, v in now.items()) + s[b:], encoding='utf8', newline='\n')
        print(f'{code}: {len(old)} texts before, {len(now)} now')
    finally: lock.unlink()

def lambda_css():
    inline = lambda m: f"url(data:font/ttf;base64,{base64.b64encode((ROOT / 'src' / m[1]).read_bytes()).decode()})"
    return '<style>\n' + re.sub(r'url\((fonts/[\w-]+\.ttf)\)', inline, read('src/style.css')) + '</style>'

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8')
    if '--check' in sys.argv:
        bad = 0
        for f in sorted((ROOT / 'src/locales').glob('*.js')):
            if f.stem == 'en': continue
            need = texts(f.stem); miss = [x for x in need if x not in have(f.stem)]; bad += len(miss)
            print(f'{f.stem}: {len(need) - len(miss)}/{len(need)} texts'); [print('   ', x) for x in miss]
        sys.exit(1 if bad else 0)
    if '--new' in sys.argv:
        code = sys.argv[sys.argv.index('--new') + 1]; p = ROOT / f'src/locales/{code}.js'
        if not re.fullmatch('[a-z]{2,3}(-[A-Za-z]{2,4})?', code) or p.exists(): sys.exit('Give a new language code, as short as it can be: de, fil, pt-BR.')
        ids = re.findall(r"^(.+?)\|", re.search(r"CONCEPTS = `(.*?)`", read('src/words.js'), re.S)[1], re.M)
        q = lambda s: "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"
        p.write_text(f"// {code}: fill in every ''. See AGENTS.md, 'Adding a language'. Ask a native speaker to read it.\n'use strict';\nKV.locale({q(code)}, {{\n  name: '', speech: {q(code)}, tiles: '',\n  // the numbers 0 to 20 as words, and what a listener may hear for a sound or a letter; may stay empty\n  nums: [], hear: {{ yes: [], no: [] }}, wordplay: {{ sets: [], ok: [] }},\n  the: s => s,\n  count: (n, w) => n + ' ' + (n === 1 ? w.sg : w.pl),\n  // id|word|plural|the word|article|first sound|syllables|rhyme group\n  lex: `\n" + '\n'.join(i + '||||||| ' for i in ids) + "`,\n  msg: {\n" + '\n'.join('    ' + q(x) + ": ''," for x in texts(code)) + '\n  },\n});\n', encoding='utf8', newline='\n')
        print('Wrote', p, '- add it to index.html after sv.js')
        sys.exit()
    if '--texts' in sys.argv:
        i = sys.argv.index('--texts'); merge(sys.argv[i + 1], json.loads(pathlib.Path(sys.argv[i + 2]).read_text(encoding='utf8'))); sys.exit()
    if '--prune' in sys.argv:
        need = set(texts())
        for f in sorted((ROOT / 'src/locales').glob('*.js')):
            if 'msg: {' in f.read_text(encoding='utf8') and f.stem != 'en': merge(f.stem, {}, need)
        sys.exit()
    if '--voice' in sys.argv:
        have_v = {d.name: sorted(f.stem for f in d.glob('*.js')) for d in sorted((ROOT / 'src/voice').glob('*')) if d.is_dir()}
        (ROOT / 'src/voices.js').write_text("// Which islands have recorded voices. Written by build.py --voice; the files are fetched when a lesson opens.\n'use strict';\nKV.voices = " + json.dumps(have_v) + ';\n// Who reads, and whether it is a person or a computer.\nKV.readers = ' + json.dumps({l: reader(l, f) for l, f in have_v.items() if f}) + ';\n', encoding='utf8', newline='\n')
        print('Recordings in use:', sum(map(len, have_v.values())) or 'none')
    bundle()
