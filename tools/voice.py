"""Makes samples of computer voices, to be compared by ear before one is chosen (docs/VOICES.md).

  python tools/voice.py samples             every voice in VOICES says the same script -> out/voices/index.html, one page for listening without knowing who is who, which holds all the sound itself
  python tools/voice.py samples --only Harper,Sofie
  python tools/voice.py samples --only Sofie --rate 100,92,85 --pitch 0,1    one voice, fine-tuned: pace in percent, pitch in half tones (some voices ignore them)
  python tools/voice.py samples --only Harper --style ,educational,narrator    a way of speaking (an empty one is the voice as it is); only some voices have them
  python tools/voice.py samples --only Dragon --heat 0.5,1    how freely it speaks, for the voices with Dragon in their name
  python tools/voice.py samples --to round2    a page of its own, out/voices/round2.html
  python tools/voice.py scene --lang en    a short scene with Lysa and two hosts, where each role can change voice (CAST) -> out/voices/scene-en.html. Needs numpy
  python tools/voice.py check               is the key there, and does the service answer? Sends one word.

The key belongs to whoever pays and stays on their computer, in two settings of their own user account: CURITERRA_SPEECH_KEY and CURITERRA_SPEECH_REGION (such as
swedencentral). It is never written to a file here, never printed and never sent anywhere but to that service. Only the sentences below are sent.
"""
import argparse, base64, concurrent.futures, html, io, json, os, pathlib, random, re, sys, time, urllib.error, urllib.request, wave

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
    if rate != 100 or pitch: words = f'<prosody rate="{rate - 100:+d}%" pitch="{pitch:+g}st">{words}</prosody>'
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
    import numpy as np
    n = 240  # ten milliseconds
    def runs(a):  # where somebody speaks
        e = np.sqrt((a[:len(a) // n * n].reshape(-1, n) ** 2).mean(1)); l = []
        for i in np.flatnonzero(e > e.max() * .006):
            if l and i - l[-1][1] < 12: l[-1][1] = i
            else: l.append([i, i])
        return l
    def edge(a): k = min(20 * 24, len(a) // 2); a = a.copy(); a[:k] *= np.linspace(0, 1, k); a[-k:] *= np.linspace(1, 0, k); return a
    run = RUNUP.get(how.get('lang', '')[:2], RUNUP['']) + ' <break time="600ms"/>'
    for lead in ('',) if 'MAI' in voice else (run, ''):  # those take no notice of a pause
        r = speak(text, voice, key, region, lead=lead, sound='raw-24khz-16bit-mono-pcm', **how)
        if not isinstance(r, bytes): return r
        a = np.frombuffer(r[:len(r) // 2 * 2], '<i2').astype(float) / 32768; l = runs(a)
        if not lead: break
        if len(l) > 1 and l[0][1] - l[0][0] < 60 and l[1][0] - l[0][1] >= 60: l = l[1:]; break  # one short word and then a long pause: that is the run-up and nothing else
    parts, most = [], int(pause * 100)
    for i, (p, q) in enumerate(l):  # a little air before and after each stretch of speech, and what is left of the pause in between
        before = 9 if not i else min(9, (p - l[i - 1][1]) // 2); after = 12 if i == len(l) - 1 else min(12, (l[i + 1][0] - q) // 2)
        parts.append(edge(a[max(0, p - before) * n:(q + 1 + after) * n]))
        if i < len(l) - 1: gap = l[i + 1][0] - q; parts.append(np.zeros(max(0, min(gap, most) - after - min(9, gap // 2)) * n))
    a = np.concatenate(parts); said = a[np.abs(a) > .01]
    return a * min(.1 / np.sqrt((said ** 2).mean()), .95 / np.abs(a).max())


PAGE = '''<!DOCTYPE html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vilken röst ska Lysa ha?</title><style>body{font:18px/1.5 system-ui;margin:0 auto;max-width:820px;padding:28px 20px;color:#24323a;background:#f4f8f8}section{background:#fff;border-radius:18px;padding:16px 20px;margin:18px 0}h2{margin:0 0 8px}p{margin:10px 0 2px}audio{width:100%;height:38px}label{margin-right:14px}button{font:600 17px system-ui;padding:12px 18px;border-radius:14px;border:2px solid #b9cdd1;background:#fff}</style>
<h1>Vilken röst ska Lysa ha?</h1><p>Lyssna och sätt betyg, 1 till 5. Namnen visas först när du trycker på knappen längst ner.</p>PARTS<button onclick="document.querySelectorAll('.who').forEach(e=>e.hidden=false)">Visa vem som är vem</button>
<script>for(const i of document.querySelectorAll('input')){const k='voice.'+i.name;i.checked=localStorage[k]===i.value;i.onchange=()=>localStorage[k]=i.value}</script></html>'''


# Who can play which role: a name for the listener, the voice, the language as that voice speaks it, and how. The first is the one that is chosen, or proposed. The pace is set so that all
# speak about as fast as the Swedish voices that the owner chose. L is Lysa, B a big host (the bear) and F a small one (the bird).
CAST = {
    'sv': {'L': [('Sofie', 'sv-SE-Sofie:DragonLatestNeural', 'sv-SE', dict(heat='1', rate=130))], 'B': [('Grant', 'sv-SE-Grant:MAI-Voice-2.1', 'sv-SE', dict(rate=114, pitch=-1.5))], 'F': [('Mattias', 'sv-SE-MattiasNeural', 'sv-SE', dict(rate=135, pitch=2))]},
    'en': {'L': [('Emily, British', 'en-GB-Emily:MAI-Voice-2.1', 'en-GB', dict(rate=122)), ('Emily, joyful', 'en-GB-Emily:MAI-Voice-2.1', 'en-GB', dict(rate=122, style='joyful')), ('Sonia, British', 'en-GB-Sonia:DragonHDLatestNeural', 'en-GB', dict(heat='1', rate=115)),
                 ('Ada, British', 'en-GB-Ada:DragonHDLatestNeural', 'en-GB', dict(heat='1', rate=122)), ('Leah, South African', 'en-ZA-Leah:DragonLatestNeural', 'en-ZA', dict(heat='1', rate=118))],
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
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument('what', choices=['check', 'samples', 'scene']); a.add_argument('--lang', default='sv', choices=list(CAST)); a.add_argument('--only', default=''); a.add_argument('--rate', default='100'); a.add_argument('--pitch', default='0'); a.add_argument('--style', default=''); a.add_argument('--heat', default=''); a.add_argument('--to', default='index'); a = a.parse_args()
    key, region = setting('CURITERRA_SPEECH_KEY'), setting('CURITERRA_SPEECH_REGION').lower().replace(' ', '')
    if not key or not re.fullmatch(r'[a-z0-9]+', region): sys.exit('Set CURITERRA_SPEECH_KEY and CURITERRA_SPEECH_REGION first (see the top of this file).')
    if a.what == 'check': r = speak('Hej!', 'sv-SE-SofieNeural', key, region); sys.exit(0 if isinstance(r, bytes) and not print('The service answers.') else r)
    out = ROOT / 'out/voices'; out.mkdir(parents=True, exist_ok=True)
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
