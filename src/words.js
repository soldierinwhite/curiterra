// Picture dictionary: concepts, not words. id | picture | tags. The id is only a label; what each
// thing is CALLED, how it starts, rhymes and divides lives in src/locales/<language>.js.
'use strict';
KV.W = {}; KV.CONCEPTS = `sol|☀️|himmel
stol|🪑|sak
katt|🐱|djur gård
hatt|🎩|kläder
hus|🏠|sak
mus|🐭|djur
ljus|🕯️|sak
ko|🐮|djur gård
sko|👟|kläder
tåg|🚂|fordon
våg|🌊|natur
tand|🦷|kropp
hand|✋|kropp
klocka|⏰|sak
docka|🪆|leksak
nyckel|🔑|sak
cykel|🚲|fordon
sten|🪨|natur
ben|🦴|sak
gran|🌲|växt
svan|🦢|djur vatten
får|🐑|djur gård
bil|🚗|fordon
boll|⚽|leksak
bok|📖|sak
båt|⛵|fordon
banan|🍌|mat
björn|🐻|djur skog
bi|🐝|djur
måne|🌙|himmel
mjölk|🥛|mat
kanin|🐰|djur
kaka|🍪|mat
krokodil|🐊|djur
hund|🐶|djur
häst|🐴|djur gård
fisk|🐟|djur vatten
fågel|🐦|djur
fjäril|🦋|djur
fot|🦶|kropp
tiger|🐯|djur
tomat|🍅|mat
träd|🌳|växt
apa|🐵|djur
ananas|🍍|mat
anka|🦆|djur vatten
äpple|🍎|mat
ägg|🥚|mat
öga|👁️|kropp
öra|👂|kropp
näsa|👃|kropp
mun|👄|kropp
lejon|🦁|djur
lampa|💡|sak
lås|🔒|sak
löv|🍁|växt
räv|🦊|djur skog
ros|🌹|växt
robot|🤖|leksak
raket|🚀|fordon
gris|🐷|djur gård
groda|🐸|djur vatten
glass|🍦|mat
gurka|🥒|mat
pizza|🍕|mat
päron|🍐|mat
paraply|☂️|sak
panda|🐼|djur
nalle|🧸|leksak
orm|🐍|djur skog
ost|🧀|mat
uggla|🦉|djur skog
delfin|🐬|djur vatten
dörr|🚪|sak
elefant|🐘|djur
igelkott|🦔|djur skog
val|🐳|djur vatten
vante|🧤|kläder
tröja|👕|kläder
vattenmelon|🍉|mat
jordgubbe|🍓|mat
morot|🥕|mat
blomma|🌻|växt
svamp|🍄|växt
stjärna|⭐|himmel
sax|✂️|sak
höna|🐔|djur gård
snäcka|🐚|natur
regn|🌧️|himmel
låda|📦|sak`.split('\n').map(l => l.split('|'));

// Word facts in any language, e.g. KV.lex('katt', 'en').sg === 'cat'
KV.lex = (id, lang) => { const L = KV.L[lang || KV.lang]; return L.words[id] || { sg: id, pl: id, def: id, art: '', s: '', syl: 0, rim: '' }; };
KV.loadWords = () => { for (const k in KV.W) delete KV.W[k];
  for (const [id, pic, tags] of KV.CONCEPTS) KV.W[id] = { ...KV.lex(id), id, pic, tags: tags.split(' ') }; };
KV.words = f => Object.values(KV.W).filter(f || (() => true));
KV.tag = (...t) => KV.words(w => w.tags.some(x => t.includes(x)));
const word = w => KV.W[w] || w;
// Counting phrases differ wildly between languages, so each locale brings its own rule.
// What a thing also is: an owl is a bird. Then the two never stand side by side when somebody asks for the wider word.
KV.ISA = { ros: 'blomma', gran: 'träd', svan: 'fågel', anka: 'fågel', uggla: 'fågel', höna: 'fågel', nalle: 'björn' }; KV.unlike = a => b => a !== b && KV.ISA[a] !== b && KV.ISA[b] !== a;
KV.cnt = (n, w) => KV.L[KV.lang].count(n, word(w));
KV.a = w => (KV.L[KV.lang].a || (x => KV.cnt(1, x)))(word(w)); // "a lion" in a story
KV.pl = w => word(w).pl; KV.sg = w => word(w).sg; KV.def = w => word(w).def;
// First letter big. A locale may bring its own rule (Afrikaans: "'n kat" becomes "'n Kat").
KV.cap = s => { const own = KV.L[KV.lang].cap; if (own) return own(s); const [a = '', ...r] = [...s]; return a.toLocaleUpperCase(KV.lang) + r.join(''); };
KV.COUNT = 'jordgubbe äpple blomma fisk stjärna groda boll svamp päron kaka anka snäcka'.split(' ');
