"""Nyckel, the lettering of Keyworld, drawn from strokes. Needs Python 3 and numpy.
  python tools/font.py     writes src/fonts/Nyckel-Bold.ttf and Nyckel-Text.ttf

Every letter is a few strokes, as a hand writes them, inked with a thick, slightly tilted pen. Change a stroke, run this
again and the whole game has the new letter. Heights: baseline 0, small letters 500, capitals 700, tall letters 740, tails -200.
Strokes: M x y start, L line, Q and C curves, A cx cy rx ry from to = arc in degrees, E cx cy rx ry = ring, D x y = dot.
"""
import math, pathlib, re, struct
import numpy as np
OUT = pathlib.Path(__file__).parent.parent / 'src/fonts'

LOW = {
 'a': 'E 160 250 160 250;M320 500 L320 90 Q322 6 376 14', 'b': 'M0 740 L0 0;E 160 250 160 250', 'c': 'A 165 250 165 250 47 313',
 'd': 'E 160 250 160 250;M320 740 L320 0', 'e': 'M12 262 L322 262;A 165 250 165 250 2 316', 'f': 'M222 690 C150 760 82 720 82 590 L82 0;M0 470 L205 470',
 'g': 'E 160 250 160 250;M320 500 L320 -40 C320 -240 90 -235 22 -140', 'h': 'M0 740 L0 0;M0 270 C20 560 300 580 300 300 L300 0',
 'i': 'M0 500 L0 0;D 0 705', 'j': 'M110 500 L110 -60 Q108 -205 -20 -186;D 110 705', 'k': 'M0 740 L0 0;M262 490 L12 220;M100 310 L285 0',
 'l': 'M0 740 L0 130 Q0 0 100 12', 'm': 'M0 500 L0 0;M0 280 C15 560 240 570 240 310 L240 0;M240 280 C255 560 480 570 480 310 L480 0',
 'n': 'M0 500 L0 0;M0 270 C20 560 300 580 300 300 L300 0', 'o': 'E 172 250 172 250', 'p': 'M0 500 L0 -200;E 160 250 160 250',
 'q': 'E 160 250 160 250;M320 500 L320 -200', 'r': 'M0 500 L0 0;M0 270 C10 440 90 525 205 478',
 's': 'M244 420 C205 520 20 528 20 385 C20 235 268 292 268 130 C268 -28 48 -32 0 82', 't': 'M88 650 L88 130 Q88 0 212 18;M0 478 L205 478',
 'u': 'M0 500 L0 200 C0 -70 290 -60 300 230;M300 500 L300 0', 'v': 'M0 500 L148 0 L296 500', 'w': 'M0 500 L112 0 L225 390 L338 0 L450 500',
 'x': 'M0 500 L280 0;M280 500 L0 0', 'y': 'M0 500 L158 40;M310 500 L142 -70 Q95 -215 -10 -182', 'z': 'M10 500 L270 500 L0 0 L282 0',
 'ı': 'M0 500 L0 0', 'ß': 'M0 0 L0 520 C0 800 270 780 250 560 C240 460 150 470 150 400 C150 300 300 310 290 140 C280 -20 160 -20 110 30',
}
UP = {
 'A': 'M0 0 L212 700 L424 0;M76 232 L348 232', 'B': 'M0 0 L0 700;M0 700 C330 720 330 380 60 380;M0 380 L80 380 C410 390 410 -20 0 0',
 'C': 'A 265 350 265 350 48 312', 'D': 'M0 0 L0 700;M0 700 C520 730 520 -30 0 0', 'E': 'M330 700 L0 700 L0 0 L340 0;M0 370 L280 370',
 'F': 'M330 700 L0 700 L0 0;M0 360 L280 360', 'G': 'A 270 350 270 350 48 318;M485 120 L485 320 L310 320', 'H': 'M0 700 L0 0;M400 700 L400 0;M0 365 L400 365',
 'I': 'M0 700 L0 0', 'J': 'M250 700 L250 200 C250 -60 20 -60 0 150', 'K': 'M0 700 L0 0;M345 700 L20 300;M130 430 L370 0', 'L': 'M0 700 L0 0 L320 0',
 'M': 'M0 0 L30 700 L265 200 L500 700 L530 0', 'N': 'M0 0 L0 700 L390 0 L390 700', 'O': 'E 280 350 280 350', 'P': 'M0 0 L0 700;M0 700 C430 730 430 290 0 310',
 'Q': 'E 280 350 280 350;M350 180 L540 -40', 'R': 'M0 0 L0 700;M0 700 C410 730 410 320 0 335;M170 330 L370 0',
 'S': 'M335 590 C275 735 25 725 25 530 C25 310 365 400 365 180 C365 -40 60 -45 0 120', 'T': 'M0 700 L430 700;M215 700 L215 0',
 'U': 'M0 700 L0 240 C0 -80 390 -80 390 240 L390 700', 'V': 'M0 700 L205 0 L410 700', 'W': 'M0 700 L145 0 L310 560 L475 0 L620 700', 'X': 'M0 700 L370 0;M370 700 L0 0',
 'Y': 'M0 700 L195 330 L390 700;M195 330 L195 0', 'Z': 'M15 700 L370 700 L0 0 L385 0',
 '0': 'E 195 350 195 350', '1': 'M0 540 L150 700 L150 0', '2': 'M10 540 C40 760 360 745 335 500 C315 330 130 200 0 0 L360 0',
 '3': 'M20 600 C90 760 340 720 325 540 C315 400 200 385 130 385;M130 385 C250 385 365 330 355 190 C340 -50 60 -50 0 110',
 '4': 'M230 700 L0 220 L380 220;M285 420 L285 0', '5': 'M330 700 L55 700 L35 400 C140 480 360 450 360 220 C360 -45 80 -55 0 95',
 '6': 'M300 700 C150 620 5 430 5 210;E 188 208 183 208', '7': 'M0 700 L360 700 C250 480 170 250 140 0', '8': 'E 185 530 150 170;E 185 185 185 185',
 '9': 'E 185 490 183 210;M368 490 C368 270 330 130 270 0',
 '!': 'M0 700 L0 240;D 0 5', '?': 'M0 570 C40 750 315 730 300 540 C290 420 150 400 150 235;D 150 5', '&': 'M420 330 C380 100 260 0 140 0 C-30 0 -45 200 80 300 C200 400 290 440 280 560 C270 730 90 730 95 560 C100 430 250 260 430 0',
 '%': 'E 85 580 85 120;E 415 120 85 120;M430 700 L70 0', '#': 'M130 700 L70 0;M330 700 L270 0;M10 480 L400 480;M0 220 L390 220', '@': 'E 330 320 105 140;M435 460 L435 240 C450 120 600 180 600 370 C600 760 40 800 10 350 C-10 -30 300 -90 480 0',
 '$': 'M335 560 C275 685 25 675 25 510 C25 310 365 400 365 200 C365 10 60 5 0 150;M190 780 L190 -80', '€': 'A 320 350 240 350 48 312;M0 430 L320 430;M0 270 L300 270',
 '(': 'M150 780 C-40 560 -40 140 150 -90', ')': 'M0 780 C190 560 190 140 0 -90', '[': 'M150 780 L0 780 L0 -90 L150 -90', ']': 'M0 780 L150 780 L150 -90 L0 -90', '/': 'M0 -60 L280 760', '\\': 'M0 760 L280 -60', '|': 'M0 800 L0 -140',
 '{': 'M170 780 C0 780 130 400 0 345 C130 290 0 -90 170 -90', '}': 'M0 780 C170 780 40 400 170 345 C40 290 170 -90 0 -90',
 '+': 'M0 340 L340 340;M170 510 L170 170', '−': 'M0 340 L340 340', '=': 'M0 440 L340 440;M0 230 L340 230', '×': 'M0 510 L320 180;M320 510 L0 180', '÷': 'M0 340 L340 340;D 170 560;D 170 120', '±': 'M0 400 L320 400;M160 560 L160 240;M0 80 L320 80',
 '<': 'M300 560 L0 340 L300 120', '>': 'M0 560 L300 340 L0 120', '^': 'M0 480 L130 700 L260 480', '~': 'M0 300 C90 450 190 420 230 350 C280 270 370 260 440 390', '_': 'M0 -90 L420 -90',
 '-': 'M0 300 L190 300', '–': 'M0 300 L330 300', '—': 'M0 300 L560 300', '*': 'M130 720 L130 440;M10 650 L250 510;M250 650 L10 510', '→': 'M0 340 L440 340;M290 510 L460 340 L290 170', '←': 'M460 340 L20 340;M170 510 L0 340 L170 170', '↑': 'M170 700 L170 20;M0 530 L170 700 L340 530',
 '.': 'D 0 5', ':': 'D 0 400;D 0 5', '…': 'D 0 5;D 210 5;D 420 5', '·': 'D 0 340', ',': 'M28 30 Q38 -50 -30 -130', ';': 'M28 30 Q38 -50 -30 -130;D 18 400',
 "'": 'M0 720 L0 560', '"': 'M0 720 L0 560;M150 720 L150 560', '’': 'M28 720 Q38 640 -20 560', '‘': 'M28 720 Q-30 640 8 560', '”': 'M28 720 Q38 640 -20 560;M188 720 Q198 640 140 560', '“': 'M28 720 Q-30 640 8 560;M188 720 Q130 640 168 560', '`': 'M0 740 L90 620', '°': 'E 95 610 95 95',
 '½': 'M0 640 L80 700 L80 370;M480 700 L120 0;M330 250 C360 370 540 350 510 230 C490 150 390 90 340 0 L540 0', '¼': 'M0 640 L80 700 L80 370;M480 700 L120 0;M470 330 L340 100 L560 100;M500 190 L500 0',
}
# Marks above letters: strokes around x 0, starting at height 0 over the letter's top.
MARK = {'¨': 'D -100 0;D 100 0', '°': 'E 0 48 84 80', '´': 'M-35 -30 L55 95', '`': 'M35 -30 L-55 95', '^': 'M-110 -30 L0 85 L110 -30', '~': 'M-120 0 C-60 90 50 -40 120 60', 'v': 'M-110 80 L0 -30 L110 80'}
COMP = {c: (b, m) for b, m, c in [x for s in '¨:aäoöuüeëiïyÿAÄOÖUÜEËIÏ|°:aåAÅ|´:aáeéiíoóuúyýAÁEÉIÍOÓUÚ|`:aàeèiìoòuùAÀEÈIÌOÒUÙ|^:aâeêiîoôuûAÂEÊIÎOÔUÛ|~:nñaãoõNÑAÃOÕ|v:sšzžcčSŠZŽCČ'.split('|') for x in [(s[i], s[0], s[i + 1]) for i in range(2, len(s), 2)]]}
EXTRA = {'ç': ('c', 'M165 0 L165 -90 Q240 -170 110 -200'), 'Ç': ('C', 'M275 0 L275 -90 Q350 -170 220 -200'), 'ø': ('o', 'M10 -40 L334 540'), 'Ø': ('O', 'M30 -40 L530 740'),
 'æ': (None, 'E 150 250 150 250;M300 500 L300 0;M300 262 L610 262;A 455 250 155 250 2 316'), 'Æ': (None, 'M0 0 L270 700 L620 700;M330 700 L330 0 L640 0;M90 232 L330 232;M330 370 L580 370')}

def arc(cx, cy, rx, ry, a, b):
    n = max(8, int(abs(b - a) / 2.5)); t = np.radians(np.linspace(a, b, n)); q = 2 / 2.25  # a little squarer than an ellipse
    c, s = np.cos(t), np.sin(t); return np.c_[cx + rx * np.sign(c) * abs(c) ** q, cy + ry * np.sign(s) * abs(s) ** q]
def stroke(s):
    """One stroke as dense points, and whether it is a dot."""
    tok = re.findall(r'[A-Z]|-?[\d.]+', s); k, cur, out = 0, None, []
    while k < len(tok):
        c = tok[k]; k += 1; v = []
        while k < len(tok) and not tok[k].isalpha(): v.append(float(tok[k])); k += 1
        P = np.array(v[:len(v) // 2 * 2]).reshape(-1, 2) if c in 'MLQCD' else None
        if c == 'D': return P[:1], True
        if c == 'E': return arc(*v, 90, 450), False
        if c == 'A': seg = arc(*v)
        elif c == 'M': cur = P[0]; out.append(P[:1]); continue
        else:
            t = np.linspace(0, 1, 40)[1:, None]
            seg = cur + (P[0] - cur) * t if c == 'L' else (1-t)**2*cur + 2*(1-t)*t*P[0] + t*t*P[1] if c == 'Q' else (1-t)**3*cur + 3*(1-t)**2*t*P[0] + 3*(1-t)*t*t*P[1] + t**3*P[2]
        cur = seg[-1]; out.append(seg)
    p = np.concatenate(out); d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; n = max(3, int(d[-1] / 7))
    e = np.linspace(0, d[-1], n); return np.c_[np.interp(e, d, p[:, 0]), np.interp(e, d, p[:, 1])], False

def fit(p, small, ry):
    """Keep the ink between the lines: the pen's middle runs half a pen inside them."""
    z = ([-200, 0, 500, 740], [-200 + ry, ry, 500 - ry, 740 - ry]) if small else ([-200, 0, 700, 780], [-200 + ry, ry, 700 - ry, 780 - ry])
    return np.c_[p[:, 0], np.interp(p[:, 1], *z)]

STEP = 9
def ink(strokes, W):
    """Contours of the inked strokes: a field that is below zero inside the ink, cut at zero."""
    r, ratio, tilt, power, flare, blend = W['r'], W['ratio'], math.radians(W['tilt']), W['power'], W['flare'], W['blend']
    allp = np.concatenate([p for p, *_ in strokes]); lo = allp.min(0) - r * 1.7; hi = allp.max(0) + r * 1.7
    X, Y = np.meshgrid(np.arange(lo[0], hi[0], STEP), np.arange(lo[1], hi[1], STEP)); G = np.c_[X.ravel(), Y.ravel()]; ct, st = math.cos(tilt), math.sin(tilt); F = None
    for p, dot, *thin in strokes:
        k = thin[0] if thin else 1  # marks above letters use a finer pen
        if dot: rad = np.array([r * W['dot'] * k])
        else:
            closed = np.hypot(*(p[0] - p[-1])) < 3; t = np.linspace(-1, 1, len(p)); rad = r * k * (1 + (not closed) * flare * (np.abs(t) ** 3 - .25))
        f = np.full(len(G), 1e9)
        for q, rr in zip(p, rad):
            d = G - q; u = (d[:, 0] * ct + d[:, 1] * st) / rr; v = (-d[:, 0] * st + d[:, 1] * ct) / (rr * (1 if dot else ratio)); f = np.minimum(f, (np.abs(u) ** power + np.abs(v) ** power) ** (1 / power))
        f -= 1
        if F is None: F = f
        else: h = np.clip(.5 + .5 * (F - f) / blend, 0, 1); F = F * (1 - h) + f * h - blend * h * (1 - h)
    return cut(F.reshape(X.shape), lo)
def cut(F, lo):
    """Marching squares, ink on the right-hand side, joined into closed outlines."""
    F = np.where(abs(F) < 1e-9, 1e-9, F); H, Wd = F.shape; nxt = {}; pts = {}
    def pt(e):
        (i, j), (k, l) = e; a, b = F[i, j], F[k, l]; t = a / (a - b); pts[e] = (lo[0] + STEP * (j + t * (l - j)), lo[1] + STEP * (i + t * (k - i))); return e
    I = F < 0; busy = np.argwhere(~((I[:-1, :-1] == I[1:, :-1]) & (I[:-1, :-1] == I[:-1, 1:]) & (I[:-1, :-1] == I[1:, 1:])))
    for i, j in busy:
        i, j = int(i), int(j); c = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]; s = [bool(I[x]) for x in c]; E = [(c[0], c[1]), (c[1], c[2]), (c[3], c[2]), (c[0], c[3])]
        go = [k for k in range(4) if s[k] and not s[(k + 1) % 4]]; come = [k for k in range(4) if not s[k] and s[(k + 1) % 4]]
        for k in go:  # walking the cell's border anticlockwise: leaving the ink at k, the outline enters where the ink began
            m = max(come, key=lambda x: ((x - k) % 4) if len(come) > 1 else 0); nxt[pt(E[k])] = pt(E[m])
    out = []
    while nxt:
        a, e = next(iter(nxt.items())); loop = [a]; del nxt[a]
        while e != loop[0]: loop.append(e); e = nxt.pop(e)
        out.append([pts[x] for x in loop])
    return [q for q in (thin(np.array(o)) for o in out if len(o) > 8) if len(q) > 2]
def thin(p, tol=.75):
    """Douglas-Peucker on a closed outline."""
    k = int(np.argmax(np.hypot(*(p - p[0]).T))); p2 = np.r_[p, p[:1]]
    def dp(a, b):
        if b - a < 2: return []
        d = p2[b] - p2[a]; L = np.hypot(*d) or 1; q = p2[a + 1:b] - p2[a]; h = abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / L; m = int(np.argmax(h))
        return [] if h[m] < tol else dp(a, a + 1 + m) + [a + 1 + m] + dp(a + 1 + m, b)
    return np.round(p2[[0] + dp(0, k) + [k] + dp(k, len(p))]).astype(int)

def area(c): return sum(np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1]) / 2 for q in c)
def side(cs, right):
    """How far the ink reaches in each band of height, for spacing by eye."""
    o = np.full(20, np.nan)
    for q in cs:
        a, b = q, np.roll(q, -1, 0)
        for (x0, y0), (x1, y1) in zip(a, b):
            for y in np.linspace(y0, y1, max(2, int(abs(y1 - y0) / 25) + 1)):
                k = int((y + 200) // 50); x = x0 if y1 == y0 else x0 + (x1 - x0) * (y - y0) / (y1 - y0)
                if 0 <= k < 20: o[k] = x if np.isnan(o[k]) else max(o[k], x) if right else min(o[k], x)
    return o

def build(name, W):
    r = W['r']; ry = r * W['ratio']; G = {}
    def strokes(ch):
        small = ch in LOW; return [(fit(p, small, ry) if not (d and ch in '.:…!?;') else np.array([[p[0][0], max(p[0][1], r * W['dot'])]]), d) for p, d in map(stroke, (LOW.get(ch) or UP[ch]).split(';'))]
    for ch in list(LOW) + list(UP): G[ch] = strokes(ch)
    for ch, (b, m) in COMP.items():
        body = strokes('ı' if b == 'i' else b); x = np.concatenate([p for p, _ in body]); top = 500 if b in LOW else 700; mid = (x[:, 0].min() + x[:, 0].max()) / 2 if b not in 'aA' else 160 if b == 'a' else 212
        G[ch] = body + [(p + [mid, top + r * (1.25 if b in LOW else 1.05)], d, W['mark']) for p, d in map(stroke, MARK[m].split(';'))]
    for ch, (b, s) in EXTRA.items(): G[ch] = (strokes(b) if b else []) + [(fit(p, ch.islower(), ry), d) for p, d in map(stroke, s.split(';'))]
    shapes = {}
    for ch, st in G.items():
        sw = W['swing'] * ((ord(ch) * 7) % 5 - 2) / 2 if ch.isalpha() or ch in '!?&' else 0; a = math.radians(sw); R = np.array([[math.cos(a), -math.sin(a)], [math.sin(a), math.cos(a)]]); mid = np.array([150, 250])
        shapes[ch] = ink([((p * [W['wide'], 1] - mid) @ R.T + mid, d, *k) for p, d, *k in st], dict(W, r=r * (.86 if ch in 'æÆ@&%½¼' else 1)))
    # spacing: the same white area between any two letters, counted only as deep as the eye does
    S = {}; gap = W['gap']; prof = {}
    for ch, cs in shapes.items():
        x0 = min(q[:, 0].min() for q in cs); x1 = max(q[:, 0].max() for q in cs); L = side(cs, False) - x0; Rr = x1 - side(cs, True); band = slice(4, 14) if ch in LOW or ch.islower() else slice(4, 18); depth = 90
        l = np.mean(np.nan_to_num(np.minimum(L[band], depth), nan=depth)); rr = np.mean(np.nan_to_num(np.minimum(Rr[band], depth), nan=depth)); lsb = max(8, gap - .62 * l); rsb = max(8, gap - .62 * rr)
        if ch in '0123456789': w = W['fig']; lsb = rsb = (w - (x1 - x0)) / 2
        cs = [q + [round(lsb - x0), 0] for q in cs]; S[ch] = (cs, round(x1 - x0 + lsb + rsb)); prof[ch] = (side(cs, False), S[ch][1] - side(cs, True))
    kern = {}; big = 2 * gap
    for a in S:
        for b in S:
            if not (a.isalpha() and (b.isalpha() or b in '.,!?’')): continue
            A, B = prof[a][1], prof[b][0]; A2 = np.fmin(np.fmin(A, np.r_[A[1:], np.nan] + 12), np.r_[np.nan, A[:-1]] + 12); near = np.nanmin(np.r_[A2 + B, 900]); k = -round(min(W['kern'], near - big * .92)) if near < 900 else -round(W['kern'])
            if k < -14: kern[a, b] = k
    write(name, W, S, kern)

def write(name, W, S, kern):
    names = [' '] + sorted(S, key=ord); S[' '] = ([], W['space']); order = [None] + names + ['\u00a0']; S['\u00a0'] = S[' ']; idx = {c: i for i, c in enumerate(order) if c}
    box = np.array([[40, 0], [40, 700], [340, 700], [340, 0]]); glyf, loca, hmtx, tot, mxp, mxc = b'', [0], b'', [], 0, 0
    for c in order:
        cs, adv = S[c] if c else ([box], 380)
        if cs:
            P = np.concatenate(cs); ends = np.cumsum([len(q) for q in cs]) - 1; d = np.diff(np.r_[[[0, 0]], P], axis=0); fl = bytearray(); xs = ys = b''
            for i, (x, y) in enumerate(d.tolist()):
                f = 1 | (0x40 if i == 0 else 0)
                if x == 0: f |= 0x10
                elif -256 < x < 256: f |= 2 | (0x10 if x > 0 else 0); xs += bytes([abs(x)])
                else: xs += struct.pack('>h', x)
                if y == 0: f |= 0x20
                elif -256 < y < 256: f |= 4 | (0x20 if y > 0 else 0); ys += bytes([abs(y)])
                else: ys += struct.pack('>h', y)
                fl.append(f)
            lo, hi = P.min(0), P.max(0); g = struct.pack('>5h', len(cs), *lo.tolist(), *hi.tolist()) + struct.pack(f'>{len(ends)}H', *ends.tolist()) + b'\0\0' + bytes(fl) + xs + ys; g += b'\0' * (-len(g) % 4)
            tot.append((lo[0], lo[1], hi[0], hi[1])); mxp = max(mxp, len(P)); mxc = max(mxc, len(cs)); hmtx += struct.pack('>Hh', adv, int(lo[0]))
        else: g = b''; hmtx += struct.pack('>Hh', adv, 0)
        glyf += g; loca.append(len(glyf))
    n = len(order); T = np.array(tot); x0, y0, x1, y1 = int(T[:, 0].min()), int(T[:, 1].min()), int(T[:, 2].max()), int(T[:, 3].max()); ASC, DESC = 960, -240; bold = W['weight'] > 600
    codes = sorted((ord(c), i) for c, i in idx.items()); segs = []
    for u, i in codes:
        if segs and segs[-1][1] == u - 1 and segs[-1][2] + u - segs[-1][0] == i: segs[-1][1] = u
        else: segs.append([u, u, i])
    segs.append([0xffff, 0xffff, 0]); m = len(segs); e = int(math.log2(m)); H = lambda v: struct.pack(f'>{len(v)}H', *[x & 0xffff for x in v])
    sub = H([s[1] for s in segs]) + b'\0\0' + H([s[0] for s in segs]) + H([s[2] - s[0] if s[0] != 0xffff else 1 for s in segs]) + H([0] * m); cmap = struct.pack('>HHHHI', 0, 1, 3, 1, 12) + struct.pack('>7H', 4, 14 + len(sub), 0, m * 2, 2 * 2 ** e, e, 2 * m - 2 * 2 ** e) + sub
    K = sorted((idx[a], idx[b], v) for (a, b), v in kern.items())[:10000]; ke = int(math.log2(max(1, len(K)))); kt = struct.pack('>HHHHHHHHH', 0, 1, 0, (14 + 6 * len(K)) & 0xffff, 1, len(K), 6 * 2 ** ke & 0xffff, ke, (6 * len(K) - 6 * 2 ** ke) & 0xffff) + b''.join(struct.pack('>HHh', *k) for k in K)
    fam = 'Nyckel'; sty = 'Bold' if bold else 'Text'; recs = {0: 'Drawn by code for Keyworld (Nyckelvarlden). Free to use and change with the game.', 1: fam + ('' if bold else ' Text'), 2: 'Bold' if bold else 'Regular', 3: f'{fam}-{sty}-1', 4: f'{fam} {sty}', 5: 'Version 1.000', 6: f'{fam}-{sty}'}; st = b''; nr = b''
    for i, s in recs.items(): b = s.encode('utf-16-be'); nr += struct.pack('>6H', 3, 1, 0x409, i, len(b), len(st)); st += b
    os2 = struct.pack('>HhHHH', 4, 520, W['weight'], 5, 0) + struct.pack('>10h', 650, 600, 0, 75, 650, 600, 0, 350, 50, 300) + struct.pack('>h', 0) + bytes(10) + struct.pack('>4I', 1, 0, 0, 0) + b'KEYW' + struct.pack('>3H', 0x20 if bold else 0x40, codes[0][0], min(0xffff, codes[-1][0])) + struct.pack('>3h2H', ASC, DESC, 0, max(ASC, y1), max(240, -y0)) + struct.pack('>2I', 1, 0) + struct.pack('>2h3H', 500, 700, 0, 32, 2)
    tb = {'OS/2': os2, 'cmap': cmap, 'glyf': glyf, 'head': struct.pack('>IIIIHHQQ4hHHhhh', 0x10000, 0x10000, 0, 0x5F0F3CF5, 3, 1000, 3900000000, 3900000000, x0, y0, x1, y1, 1 if bold else 0, 8, 2, 1, 0),
          'hhea': struct.pack('>I3hHhhhhhh4hhH', 0x10000, ASC, DESC, 0, max(S[c][1] for c in names), x0, 0, x1, 1, 0, 0, 0, 0, 0, 0, 0, n), 'hmtx': hmtx, 'kern': kt, 'loca': struct.pack(f'>{n + 1}I', *loca), 'maxp': struct.pack('>I14H', 0x10000, n, mxp, mxc, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0), 'name': struct.pack('>3H', 0, len(recs), 6 + len(nr)) + nr + st, 'post': struct.pack('>IIhhIIIII', 0x30000, 0, -100, 60, 0, 0, 0, 0, 0)}
    csum = lambda b: sum(struct.unpack(f'>{len(b) // 4}I', b)) & 0xffffffff; pad = lambda b: b + b'\0' * (-len(b) % 4); k = len(tb); e = int(math.log2(k)); off = 12 + 16 * k; dirs = body = b''
    for t in sorted(tb): b = pad(tb[t]); dirs += t.encode() + struct.pack('>III', csum(b), off + len(body), len(tb[t])); body += b
    font = bytearray(struct.pack('>I4H', 0x10000, k, 16 * 2 ** e, e, 16 * k - 16 * 2 ** e) + dirs + body); adj = (0xB1B0AFBA - csum(bytes(font))) & 0xffffffff; hp = off + sum(len(pad(tb[t])) for t in sorted(tb) if t < 'head'); font[hp + 8:hp + 12] = struct.pack('>I', adj)
    OUT.mkdir(exist_ok=True); p = OUT / f'{fam}-{sty}.ttf'; p.write_bytes(font); print(p.name, len(font) // 1024, 'KB', n, 'letters', len(K), 'kerns, widest outline', mxp)

if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor  # both weights at once
    with ProcessPoolExecutor(2) as pool:
        jobs = [pool.submit(build, 'Bold', dict(weight=800, r=74, ratio=.80, tilt=-14, power=2.7, flare=.16, blend=.09, dot=1.12, mark=.72, swing=2.2, wide=.94, gap=44, kern=70, fig=560, space=250)),
                pool.submit(build, 'Text', dict(weight=500, r=44, ratio=.88, tilt=-10, power=2.4, flare=.06, blend=.09, dot=1.3, mark=.86, swing=0, wide=1, gap=52, kern=50, fig=530, space=250))]
        for j in jobs: j.result()
