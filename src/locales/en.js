// English. Every text in the code is already English, so this only holds words and rules.
'use strict';
KV.locale('en', {
  name: 'English', speech: 'en-GB', tiles: 'SATPINMDOGCK',
  the: s => 'the ' + s,
  count: (n, w) => n === 1 ? (/^[aeiou]/.test(w.sg) ? 'an ' : 'a ') + w.sg : n + ' ' + w.pl,
  nums: 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '), hear: { yes: ['yes', 'right', 'yeah'], no: ['no', 'wrong', 'nope'] }, // for spoken answers
  wordplay: { sets: ['SATPN'], ok: 'SAT PAT TAP PAN NAP TAN ANT'.split(' ') },
  // id|word|plural
  lex: `
sol|sun|suns
stol|chair|chairs
katt|cat|cats
hatt|hat|hats
hus|house|houses
mus|mouse|mice
ljus|candle|candles
ko|cow|cows
sko|shoe|shoes
tåg|train|trains
våg|wave|waves
tand|tooth|teeth
hand|hand|hands
klocka|clock|clocks
docka|doll|dolls
nyckel|key|keys
cykel|bicycle|bicycles
sten|stone|stones
ben|bone|bones
gran|fir tree|fir trees
svan|swan|swans
får|sheep|sheep
bil|car|cars
boll|ball|balls
bok|book|books
båt|boat|boats
banan|banana|bananas
björn|bear|bears
bi|bee|bees
måne|moon|moons
mjölk|milk|milk
kanin|rabbit|rabbits
kaka|cookie|cookies
krokodil|crocodile|crocodiles
hund|dog|dogs
häst|horse|horses
fisk|fish|fish
fågel|bird|birds
fjäril|butterfly|butterflies
fot|foot|feet
tiger|tiger|tigers
tomat|tomato|tomatoes
träd|tree|trees
apa|monkey|monkeys
ananas|pineapple|pineapples
anka|duck|ducks
äpple|apple|apples
ägg|egg|eggs
öga|eye|eyes
öra|ear|ears
näsa|nose|noses
mun|mouth|mouths
lejon|lion|lions
lampa|lamp|lamps
lås|lock|locks
löv|leaf|leaves
räv|fox|foxes
ros|rose|roses
robot|robot|robots
raket|rocket|rockets
gris|pig|pigs
groda|frog|frogs
glass|ice cream|ice creams
gurka|cucumber|cucumbers
pizza|pizza|pizzas
päron|pear|pears
paraply|umbrella|umbrellas
panda|panda|pandas
nalle|teddy bear|teddy bears
orm|snake|snakes
ost|cheese|cheeses
uggla|owl|owls
delfin|dolphin|dolphins
dörr|door|doors
elefant|elephant|elephants
igelkott|hedgehog|hedgehogs
val|whale|whales
vante|mitten|mittens
tröja|shirt|shirts
vattenmelon|watermelon|watermelons
jordgubbe|strawberry|strawberries
morot|carrot|carrots
blomma|flower|flowers
svamp|mushroom|mushrooms
stjärna|star|stars
sax|pair of scissors|scissors
höna|hen|hens
snäcka|shell|shells
regn|rain|rain
låda|box|boxes`,
});
