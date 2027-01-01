// Wilderland Arcade , SECRETS, a story-and-puzzle adventure.
// Juniper, the old keeper of the Wilderland Arcade, has vanished. Follow her trail through six places, solve a puzzle in each
// one, and look closely: every scene hides little secrets (15 in all). Progress saves forever (P.secrets) and every puzzle and
// secret pays tickets once. Tap things to look at them; the Hint button gives gentle hints.
// 39x (Games Polish lap 1): drawn pictures instead of emoji, a clock you can see while you set it, puzzles that fit on a phone, Escape closes a puzzle first,
// the ending cannot be lost, a save is never thrown away, found secrets get a star, How to play card with the Keeper's journal and six stamps.
// 42c (Games Polish lap 2): Keeper's Rounds (a second, harder riddle in every place after the story is finished once; no tickets, no score; done rounds in the save as `r2`),
// the Hint button helps with secrets once a place is solved, the idle line counts the secrets left, a drawn Juniper, gold seals, small scene animations (Animations on only).
// 44e (Games Polish lap 3): richer scenes (24 new drawn things and background detail), Juniper's checklist (four named things to find in every solved place; no tickets, no score;
// ticked things in the save as `ck`), a third card tab, the H key, the keyboard keeps its place on the card's tabs.
// 45v (Games Polish lap 4): Juniper's riddles (twelve riddles, the answer is a thing in one of the six pictures; no tickets, no score; solved riddles in the save as `rd`),
// four keeper's pins read from what the save already holds, a fourth card tab, Tab stays inside the card and inside a puzzle, small movements for seven checklist things (Animations on only).
// 47q (Games Polish lap 5): the second riddle book (twelve riddles whose answer is a hidden secret; open when the first twelve are solved; no tickets of its own, no score;
// solved ones in the save as `rd2`), Juniper's painting on the Riddles page, finger-sized buttons under the picture and in the top bar on touch screens, 'Which place?' says when the place is still locked.
// 50h (Games Polish lap 6): 'Play the story again' asks first (one press used to lock the six places again at once), the earned keeper's pins are worn beside
// the name of the place (a press opens the card; a new pin pops once with Animations on), the last page (three riddles for the secrets the second book left out;
// solved ones in the save as `rd3`; Juniper signs her painting).
(function(){
const A = window.Arcade, C = A.C;
const stat = (api,k,v,m) => { try { api.stat && api.stat(k,v,m); } catch(e){} };
const H = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const k in (attrs||{})) { if (k == 'style') Object.assign(e.style, attrs.style); else if (k.startsWith('on')) e[k] = attrs[k]; else e.setAttribute(k, attrs[k]); }
  kids.flat().forEach(k => k != null && e.append(k.nodeType ? k : document.createTextNode(k))); return e; };
const shuffle = a => { for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------------- the story ----------------
const ITEMS = {key:'Brass Key', map:'Juniper\u2019s Map', feather:'Silver Feather', crystal:'Glowing Crystal', page:'Old Page', gear:'Clock Gear', heart:'Heart of the Arcade'};
const SCENES = [
  { id:'attic', n:'The Arcade Attic', sky:['#3a2a1c','#1c140c'],
    intro:['Juniper, the keeper of the Wilderland Arcade, has vanished. All she left was a note:', '\u201cFollow the secrets. Start in the attic. J.\u201d', 'The attic is dusty and quiet. A big old trunk sits in the corner, with a 3-number lock.'],
    hint:['Count things in the room.', 'The note on the trunk tells you the order: foxes, then birds, then stars.', 'There are 3 foxes in the painting, 7 birds on the wire and 5 stars in the window: 3, 7, 5.'],
    puzzle:'lock', reward:'key', next:'The trunk creaks open! Inside: a brass key and Juniper\u2019s map. The map shows a path into the Whispering Woods.' },
  { id:'woods', n:'The Whispering Woods', sky:['#0f3a2a','#07160f'],
    intro:['The woods hum softly. An old owl sits above a gate made of twisted branches.', 'Four lanterns hang by the gate, each a different colour.'],
    hint:['Tap the owl to hear its song.', 'The lanterns light up in the owl\u2019s order. Tap them in the same order.', 'Watch closely, the owl can sing it again as many times as you like.'],
    puzzle:'song', reward:'feather', next:'The gate untwists itself. Behind it, the owl drops a silver feather and points its wing toward a cave.' },
  { id:'cave', n:'The Crystal Cave', sky:['#1a1f40','#0a0c1e'],
    intro:['Inside the cave, a thin beam of light shines from a crack in the wall.', 'Mirrors stand on the floor. The big crystal at the far end is dark.'],
    hint:['Tap a mirror to turn it.', 'The light bounces off each mirror like a ball off a wall.', 'Get the beam to the big crystal on the right. Not every mirror needs to be used.'],
    puzzle:'beam', reward:'crystal', next:'The crystal blazes with light and pops free. In its glow you see a staircase going down... to a library under water?' },
  { id:'library', n:'The Sunken Library', sky:['#0a3a4a','#04161e'],
    intro:['Bookshelves rise into the water above you. Fish swim between the pages.', 'One huge book lies open. Its words are scrambled into a secret code.'],
    hint:['Look for a bookmark, Juniper always leaves notes.', 'The bookmark says: \u201cEvery letter takes three steps back.\u201d', 'Turn the code wheel until the words make sense. Try moving it 3 steps.'],
    puzzle:'cipher', reward:'page', next:'The page reads: \u201cTHE KEEPER WAITS IN THE CLOCK TOWER.\u201d It slides free of the book and floats into your hands.' },
  { id:'tower', n:'The Clock Tower', sky:['#4a2a5a','#1a0a24'],
    intro:['Gears tick all around. The giant clock face has pictures instead of numbers.', 'Carved under the clock: \u201cWake me when the little hand sleeps with the moon and the big hand finds the fox.\u201d'],
    hint:['The little hand is the hour hand. The big hand is the minute hand.', 'Find the moon picture and the fox picture on the clock face.', 'The moon is where 9 would be and the fox is where 6 would be, set the clock to 9:30.'],
    puzzle:'clock', reward:'gear', next:'BONG! A hidden door opens behind the clock. A last gear drops out, and a voice calls from far below: \u201cIs someone there?\u201d' },
  { id:'vault', n:'The Keeper\u2019s Vault', sky:['#2a3a1a','#0e1808'],
    intro:['Deep under the arcade is a round stone door with a sliding picture puzzle on it.', 'From behind the door: \u201cIt\u2019s me, Juniper! The door jammed while I was guarding the Heart of the Arcade. Put the picture back together!\u201d'],
    hint:['Tap a tile next to the empty space to slide it.', 'Build the top row first, then the left side, then the rest.', 'Take your time, there\u2019s no timer. The finished picture is the Wilderland tree.'],
    puzzle:'slide', reward:'heart', next:'The door rumbles open. Juniper hugs you! \u201cYou followed every clue. The Heart of the Arcade is safe, and so am I.\u201d' },
];
// hidden secrets: tiny things you can tap in each scene (x, y in a 480x300 picture)
const SECRETS = {
  attic:[{id:'mouse', x:56, y:262, r:16, t:'A tiny mouse peeks out of a hole in the wall. It\u2019s wearing a tiny keeper\u2019s hat!'}, {id:'initial', x:420, y:46, r:16, t:'Carved into the beam: \u201cJ was here.\u201d Juniper has been up here a lot.'}, {id:'yoyo', x:250, y:280, r:14, t:'A yo-yo under the floorboard! There\u2019s a note on it: \u201cSecret #1 of the Wilderland. Keep looking.\u201d'}],
  woods:[{id:'gnome', x:66, y:250, r:16, t:'A garden gnome is hiding behind the mushroom. He winks at you.'}, {id:'clover', x:400, y:276, r:12, t:'A four-leaf clover! Lucky you.'}, {id:'eyes', x:140, y:110, r:14, t:'Two glowing eyes in the dark... it\u2019s just a friendly raccoon.'}],
  cave:[{id:'bat', x:90, y:44, r:16, t:'A little bat sleeps upside down, snoring softly.'}, {id:'drawing', x:200, y:240, r:16, t:'An old cave drawing of... an arcade cabinet? People have played games for a very long time.'}],
  library:[{id:'fish', x:430, y:70, r:16, t:'A fish swims by wearing reading glasses.'}, {id:'book', x:44, y:150, r:14, t:'A book titled \u201cSECRETS OF THE WILDERLAND, Volume 2.\u201d Volume 1 is missing...'}, {id:'pearl', x:330, y:270, r:12, t:'A shiny pearl, half buried in the sand.'}],
  tower:[{id:'pigeon', x:430, y:40, r:16, t:'A pigeon guards a tiny nest of three golden eggs.'}, {id:'bell', x:60, y:60, r:16, t:'Scratched on the bell: \u201cJ + the arcade, forever.\u201d'}],
  vault:[{id:'lantern', x:440, y:250, r:14, t:'A lantern that never goes out. Juniper says it was lit on the day the arcade opened.'}, {id:'photo', x:46, y:90, r:16, t:'An old photo of the first players of the Wilderland Arcade. One of them looks a lot like you...'}],
};
const N_SECRETS = Object.values(SECRETS).reduce((a, l) => a + l.length, 0);

// ---------------- 39x drawn pictures (24 x 24, bold ink outlines; no emoji anywhere in this game) ----------------
const INK = '#241a12';
const gI = inner => '<g stroke="'+INK+'" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'+inner+'</g>';
const dot = (x, y, r, c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(c || INK)+'" stroke="none"/>';
const PIC = {
  pine:'<rect x="10.5" y="17" width="3" height="5" fill="#8D5B1D"/><path d="M12 2l6 8h-3l4 7h-14l4 -7h-3z" fill="#2f7d4f"/>',
  mushroom:'<path d="M9.5 13h5l1 8h-7z" fill="#f3efe0"/><path d="M3 13q0 -10 9 -10q9 0 9 10z" fill="#c9503c"/>'+dot(9, 8, 1.5, '#f3efe0')+dot(15, 9, 1.2, '#f3efe0'),
  star:'<path d="M12 2l3 6.5l7 .8l-5.2 4.8l1.5 7l-6.3 -3.6l-6.3 3.6l1.5 -7l-5.2 -4.8l7 -.8z" fill="#e8b93c"/>',
  owl:'<path d="M5 5l3 2.5h8l3 -2.5v11q0 6 -7 6q-7 0 -7 -6z" fill="#8a6a44"/><circle cx="9" cy="11" r="2.6" fill="#f3efe0"/><circle cx="15" cy="11" r="2.6" fill="#f3efe0"/>'+dot(9, 11, .9)+dot(15, 11, .9)+'<path d="M11 14.5h2l-1 2z" fill="#e8b93c"/>',
  flower:'<path d="M12 13v9" fill="none"/>'+[0,1,2,3,4].map(i => '<circle cx="'+(12+Math.cos(i*1.257-1.57)*5).toFixed(1)+'" cy="'+(9+Math.sin(i*1.257-1.57)*5).toFixed(1)+'" r="3.3" fill="#e79ab0"/>').join('')+'<circle cx="12" cy="9" r="2.6" fill="#e8b93c"/>',
  fox:'<path d="M4 3l5 4h6l5 -4l-1 9l-7 9l-7 -9z" fill="#d9773a"/><path d="M8 14l4 7l4 -7q-4 -2 -8 0z" fill="#f3efe0"/>'+dot(9, 11, 1)+dot(15, 11, 1)+dot(12, 19.6, 1),
  frog:'<circle cx="7" cy="7" r="3.2" fill="#6fae5a"/><circle cx="17" cy="7" r="3.2" fill="#6fae5a"/><ellipse cx="12" cy="14" rx="9" ry="7" fill="#6fae5a"/>'+dot(7, 7, 1.1)+dot(17, 7, 1.1)+'<path d="M7 15q5 4 10 0" fill="none"/>',
  rock:'<path d="M3 20l2 -9l6 -5l7 3l3 11z" fill="#9a968c"/><path d="M9 12l3 2M14 16l3 -1" fill="none"/>',
  moon:'<path d="M15 2a10 10 0 1 0 7 15a8.5 8.5 0 0 1 -7 -15z" fill="#f0e2a0"/>',
  leaf:'<path d="M12 21q-9 -4 -8 -15q10 -1 13 6q1 4 -5 9z" fill="#c9653a"/><path d="M6 8q5 5 6 13" fill="none"/>',
  bear:'<circle cx="5.5" cy="6" r="3" fill="#8a5a3a"/><circle cx="18.5" cy="6" r="3" fill="#8a5a3a"/><circle cx="12" cy="13" r="9" fill="#8a5a3a"/><ellipse cx="12" cy="16" rx="4" ry="3" fill="#e8d4b0"/>'+dot(8.5, 11, 1)+dot(15.5, 11, 1)+dot(12, 15, 1.2),
  sun:[0,1,2,3,4,5,6,7].map(i => '<path d="M12 1v3.4" fill="none" stroke-width="2.2" transform="rotate('+(i*45)+' 12 12)"/>').join('')+'<circle cx="12" cy="12" r="5.6" fill="#e8b93c"/>',
  key:'<path d="M11 10.5h11v3h-2v3h-3v-3h-6z" fill="#e8b93c"/><circle cx="7" cy="12" r="4.8" fill="#e8b93c"/>'+dot(7, 12, 1.6),
  map:'<path d="M3 5l6 -2l6 2l6 -2v16l-6 2l-6 -2l-6 2z" fill="#e8d4b0"/><path d="M9 3v16M15 5v16" fill="none"/>',
  feather:'<path d="M20 3q-13 1 -14 13l-3 5l5 -3q12 -1 12 -15z" fill="#cfd6dc"/><path d="M6 18l10 -11" fill="none"/>',
  crystal:'<path d="M12 2l7 7l-7 13l-7 -13z" fill="#8fd0e0"/><path d="M5 9h14M12 2v20" fill="none"/>',
  page:'<path d="M5 3h10l4 4v14h-14z" fill="#f3efe0"/><path d="M8 10h8M8 13h8M8 16h5" fill="none"/>',
  gear:[0,1,2,3,4,5,6,7].map(i => '<rect x="10.3" y="1.5" width="3.4" height="5" fill="#b9892b" transform="rotate('+(i*45)+' 12 12)"/>').join('')+'<circle cx="12" cy="12" r="7" fill="#b9892b"/><circle cx="12" cy="12" r="2.6" fill="#f3efe0"/>',
  heart:'<path d="M12 21q-10 -7 -9 -13q1 -5 5 -5q3 0 4 3q1 -3 4 -3q4 0 5 5q1 6 -9 13z" fill="#3fae5a"/>',
  bulb:'<path d="M8 15q-4 -3 -4 -7a8 8 0 0 1 16 0q0 4 -4 7z" fill="#f0e2a0"/><rect x="9" y="16" width="6" height="5" rx="1" fill="#9a968c"/>',
  lens:'<path d="M15 15l6 6" fill="none" stroke-width="5"/><path d="M15.5 15.5l5.5 5.5" fill="none" stroke="#b9892b" stroke-width="2.4"/><circle cx="10" cy="10" r="6.8" fill="#bfe6ff" stroke="#b9892b" stroke-width="3.6"/><circle cx="10" cy="10" r="8.6" fill="none" stroke-width="1.2"/><circle cx="10" cy="10" r="5" fill="none" stroke-width="1.2"/>',
  tick:'<circle cx="12" cy="12" r="10" fill="#3fae5a"/><path d="M7 12.5l3.5 3.5l6.5 -8" fill="none" stroke="#f3efe0" stroke-width="2.6"/>',
  lock:'<path d="M8 11v-4a4 4 0 0 1 8 0v4" fill="none" stroke-width="2.4"/><rect x="5" y="10" width="14" height="11" rx="2" fill="#9a968c"/>',
  go:'<path d="M3 9h10v-5l9 8l-9 8v-5h-10z" fill="#f3efe0"/>',
  up:'<path d="M12 4l9 15h-18z" fill="#f3efe0"/>',
  down:'<path d="M12 20l9 -15h-18z" fill="#f3efe0"/>',
  left:'<path d="M4 12l15 -9v18z" fill="#f3efe0"/>',
  right:'<path d="M20 12l-15 -9v18z" fill="#f3efe0"/>',
  book:'<path d="M3 5q5 -2 9 1q4 -3 9 -1v14q-5 -2 -9 1q-4 -3 -9 -1z" fill="#f3efe0"/><path d="M12 6v14" fill="none"/>',
  door:'<circle cx="12" cy="12" r="10" fill="#9a968c"/><path d="M12 2v20M2 12h20" fill="none"/><circle cx="12" cy="12" r="3" fill="#e8b93c"/>',
  seal:'<path d="M7.5 14l-2 8.5l6.5 -3.5l6.5 3.5l-2 -8.5z" fill="#c9503c"/><circle cx="12" cy="10" r="8" fill="#e8b93c"/><path d="M12 5.5l1.4 3l3.2 .4l-2.4 2.2l.7 3.2l-2.9 -1.7l-2.9 1.7l.7 -3.2l-2.4 -2.2l3.2 -.4z" fill="#f3efe0" stroke-width="1"/>',
  riddle:'<path d="M5 3h14v18h-14z" fill="#f3efe0"/><path d="M9.4 9.6q0 -3.1 2.8 -3.1q2.8 0 2.8 2.7q0 1.6 -1.6 2.4q-1.3 .7 -1.3 2.3" fill="none" stroke-width="2"/>'+dot(12.1, 17.4, 1.25),
  trunk:'<rect x="3" y="8" width="18" height="12" rx="2" fill="#8D5B1D"/><path d="M3 12h18" fill="none"/><rect x="10.5" y="10.5" width="3" height="4" rx=".6" fill="#e8b93c"/>',
};
const picSvg = (n, s, extra) => '<svg viewBox="0 0 24 24" width="'+s+'" height="'+s+'" style="vertical-align:-'+Math.round(s*.22)+'px;flex:none;'+(extra || '')+'">'+gI(PIC[n] || '')+'</svg>';
/* 42c: Juniper, the keeper (48 x 48): green cloak, grey hair, red keeper's cap with a gold badge */
const JUNIPER = '<path d="M8 46q0 -17 16 -17q16 0 16 17z" fill="#2f7d4f"/><path d="M19 30l5 5l5 -5" fill="none"/><circle cx="24" cy="36.5" r="2" fill="#e8b93c"/><path d="M12.5 24q-1.5 -14 11.5 -14q13 0 11.5 14z" fill="#cfd6dc"/><circle cx="24" cy="21" r="9" fill="#e8c9a0"/><path d="M13 14q11 -11 22 0l3 3.5h-28z" fill="#c9503c"/><circle cx="24" cy="12.5" r="2.2" fill="#e8b93c"/>'+dot(20.5, 21.5, 1.1)+dot(27.5, 21.5, 1.1)+'<path d="M20.5 25q3.5 2.6 7 0" fill="none"/>';
const ITEM_PIC = {key:'key', map:'map', feather:'feather', crystal:'crystal', page:'page', gear:'gear', heart:'heart'};
const PLACE_PIC = {attic:'key', woods:'owl', cave:'crystal', library:'page', tower:'gear', vault:'heart'};
const CLOCK_PICS = ['pine','mushroom','star','owl','flower','fox','frog','rock','moon','leaf','bear','sun'];   // 1 to 12
const clockFace = clk => { const h = (clk || {h:12}).h, m = (clk || {m:0}).m || 0, ah = (h%12)/12*Math.PI*2 - Math.PI/2, am = m/60*Math.PI*2 - Math.PI/2;
  return '<circle r="90" fill="#f3efe0" stroke="#8D5B1D" stroke-width="10"/><circle r="95" fill="none" stroke="'+INK+'" stroke-width="2"/><circle r="85" fill="none" stroke="'+INK+'" stroke-width="1.5"/>'
    +CLOCK_PICS.map((p, i) => { const a = (i+1)/12*Math.PI*2 - Math.PI/2; return '<g transform="translate('+(Math.cos(a)*68-11).toFixed(1)+' '+(Math.sin(a)*68-11).toFixed(1)+') scale(.92)">'+gI(PIC[p])+'</g>'; }).join('')
    +'<line x1="0" y1="0" x2="'+(Math.cos(ah)*38).toFixed(1)+'" y2="'+(Math.sin(ah)*38).toFixed(1)+'" stroke="'+INK+'" stroke-width="8" stroke-linecap="round"/>'
    +'<line x1="0" y1="0" x2="'+(Math.cos(am)*52).toFixed(1)+'" y2="'+(Math.sin(am)*52).toFixed(1)+'" stroke="'+INK+'" stroke-width="6.5" stroke-linecap="round"/><line x1="0" y1="0" x2="'+(Math.cos(am)*52).toFixed(1)+'" y2="'+(Math.sin(am)*52).toFixed(1)+'" stroke="#c9503c" stroke-width="3.5" stroke-linecap="round"/><circle r="6" fill="'+INK+'"/>'; };

// ---------------- scene pictures (SVG, 480 x 300) ----------------
const svg = (inner, sky) => '<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto"><defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sky[0]+'"/><stop offset="1" stop-color="'+sky[1]+'"/></linearGradient></defs><rect width="480" height="300" fill="url(#sk)"/><g stroke="'+INK+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+inner+'</g></svg>';
const DRAW = {
  attic: (S, fx) => '<path d="M0 60L240 0L480 60" fill="none" stroke="#5a3a1c" stroke-width="18"/><rect x="0" y="40" width="480" height="10" fill="#4a2e14"/><rect x="412" y="30" width="16" height="230" fill="#5a3a1c"/>'
    +'<rect x="0" y="250" width="480" height="50" fill="#4a3018"/>'+[0,1,2,3,4,5,6].map(i => '<rect x="'+(i*70)+'" y="252" width="66" height="46" fill="#5a3a1c" opacity=".6"/>').join('')
    // painting with 3 foxes
    +'<rect x="40" y="80" width="120" height="86" rx="4" fill="#8D5B1D"/><rect x="48" y="88" width="104" height="70" fill="#9fd08a"/>'+[0,1,2].map(i => '<g transform="translate('+(66+i*34)+' 128)"><path d="M-9 6l-3 -14l7 6zM9 6l3 -14l-7 6z" fill="#FF8A3C"/><circle r="10" fill="#FF8A3C"/><path d="M-4 4q4 4 8 0" fill="#fff" stroke="none"/><circle cx="-3" cy="-1" r="1.6" fill="#121313" stroke="none"/><circle cx="3" cy="-1" r="1.6" fill="#121313" stroke="none"/></g>').join('')
    // window with 5 stars and a wire with 7 birds
    +'<rect x="190" y="70" width="110" height="90" rx="6" fill="#14204a" stroke="#5a3a1c" stroke-width="6"/>'+[[210,92],[248,84],[282,100],[226,128],[268,138]].map(([x,y]) => '<path d="M'+x+' '+(y-6)+'l2 4l4 1l-3 3l1 4l-4 -2l-4 2l1 -4l-3 -3l4 -1z" fill="#ffe14f"/>').join('')
    +'<path d="M190 115h110M245 70v90" stroke="#5a3a1c" stroke-width="4"/>'
    +'<path d="M310 74q60 14 120 0" stroke="#2a2a2a" stroke-width="2" fill="none"/>'+[0,1,2,3,4,5,6].map(i => '<g transform="translate('+(322+i*15)+' '+(78+Math.sin(i/6*Math.PI)*6)+')" stroke-width="1.1"><ellipse rx="5" ry="4" fill="#64CDF5"/><circle cx="3" cy="-3" r="2.6" fill="#64CDF5"/><path d="M5 -3l3 1l-3 1z" fill="#F9BF01"/></g>').join('')
    // trunk
    +'<rect x="300" y="186" width="120" height="66" rx="8" fill="'+(S.solved.attic ? '#a8784a' : '#8D5B1D')+'"/><rect x="300" y="186" width="120" height="16" rx="6" fill="#6b4a2b"/><rect x="352" y="206" width="16" height="18" rx="3" fill="#F9BF01"/>'
    +(S.solved.attic ? '<path d="M300 186l20 -30h80l20 30" fill="#6b4a2b"/>' : '<rect x="318" y="225" width="84" height="18" rx="3" fill="#fff3b0"/><text x="360" y="238" font-size="9.5" font-weight="700" stroke="none" text-anchor="middle" fill="#5a3a1c" font-family="sans-serif">foxes, birds, stars</text>')
    // mouse hole, yo-yo board
    +'<path d="M40 250a16 16 0 0 1 32 0z" fill="#120a04"/><rect x="236" y="272" width="30" height="10" fill="#3a2410"/>',
  woods: (S, fx) => [0,1,2,3,4,5].map(i => '<path d="M'+(i*90-20)+' 300l40 -220l40 220z" fill="#0a2a1a" opacity=".9"/>').join('')
    +'<rect y="250" width="480" height="50" fill="#1f4a2a"/><path d="M60 250q6 -30 14 0z" fill="#e8e0ff"/><ellipse cx="66" cy="232" rx="20" ry="12" fill="#ff5a5a"/><circle cx="58" cy="228" r="3" fill="#fff"/><circle cx="72" cy="232" r="2.6" fill="#fff"/>'
    +'<path d="M120 70h260" stroke="#3a2a14" stroke-width="10"/><g transform="translate(250 50)"><ellipse rx="20" ry="24" fill="#8a6a44"/><circle cx="-7" cy="-6" r="7" fill="#fff"/><circle cx="7" cy="-6" r="7" fill="#fff"/><circle cx="-7" cy="-6" r="3" fill="#121313"/><circle cx="7" cy="-6" r="3" fill="#121313"/>'+(fx ? [-7, 7].map(x => '<circle cx="'+x+'" cy="-6" r="7.6" fill="#8a6a44" stroke="none" opacity="0"><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;.92;.96;1" dur="4.6s" repeatCount="indefinite"/></circle>').join('') : '')+'<path d="M-3 2l3 5l3 -5z" fill="#F9BF01"/></g>'
    +'<g stroke="#5a3a1c" stroke-width="8" fill="none">'+(S.solved.woods ? '<path d="M180 250q-30 -80 10 -130M300 250q30 -80 -10 -130"/>' : '<path d="M180 250q20 -80 60 -130q40 50 60 130M200 250l80 -100M280 250l-80 -100"/>')+'</g>'
    +[0,1,2,3].map(i => '<g transform="translate('+(130+i*74)+' 170)"><path d="M0 -26v10" stroke="#3a2a14" stroke-width="2"/><rect x="-10" y="-16" width="20" height="26" rx="5" fill="'+['#FF4539','#F9BF01','#00B451','#64CDF5'][i]+'" opacity=".55"/></g>').join('')
    +'<circle cx="134" cy="108" r="3" fill="#ffe14f"/><circle cx="146" cy="108" r="3" fill="#ffe14f"/><path d="M396 276l4 -6l4 6l-4 6z M400 270l6 4l-6 4l-6 -4z" fill="#3fae5a"/>',
  cave: (S, fx) => '<path d="M0 0h480v40q-60 30 -120 10q-60 30 -120 0q-60 30 -120 10q-60 20 -120 0z" fill="#06081a"/><rect y="250" width="480" height="50" fill="#12142e"/>'
    +[30,110,370,450].map((x,i) => '<path d="M'+x+' 250l12 -'+(40+i*12)+'l12 '+(40+i*12)+'z" fill="#64CDF5" opacity=".35"/>').join('')
    +'<g transform="translate(90 40)"><path d="M-14 0q-6 10 0 14q6 -6 14 -6q8 0 14 6q6 -4 0 -14q-8 4 -14 4q-6 0 -14 -4z" fill="#3a2a4a"/><circle cx="-4" cy="8" r="1.4" fill="#fff"/><circle cx="4" cy="8" r="1.4" fill="#fff"/></g>'
    +'<rect x="176" y="224" width="48" height="30" rx="4" fill="#5a5a7a" opacity=".6"/><path d="M188 248v-16h24v16M192 236h16" stroke="#c9b48a" stroke-width="2" fill="none"/>'
    +'<g transform="translate(420 160)"><path d="M0 -40l22 30l-22 50l-22 -50z" fill="'+(S.solved.cave ? '#bff0ff' : '#3a4a6a')+'"/>'+(S.solved.cave ? '<circle r="50" fill="#bff0ff" opacity=".25" stroke="none">'+(fx ? '<animate attributeName="r" values="50;57;50" dur="3s" repeatCount="indefinite"/>' : '')+'</circle>' : '')+'</g>',
  library: (S, fx) => [0,1,2,3,4,5].map(i => '<rect x="'+(i*82)+'" y="20" width="70" height="230" fill="#3a2410"/>'+[0,1,2,3,4].map(r => '<rect x="'+(i*82+4)+'" y="'+(30+r*44)+'" width="62" height="36" fill="'+['#8a3a2a','#2a5a8a','#5a8a2a','#8a7a2a'][(i+r)%4]+'" opacity=".8"/>').join('')).join('')
    +'<rect y="250" width="480" height="50" fill="#c8b078"/><g transform="translate(240 230)"><path d="M-90 0l90 -20l90 20v30l-90 -14l-90 14z" fill="#f3efe0" stroke="#8D5B1D" stroke-width="3"/></g>'
    +'<rect x="300" y="214" width="8" height="30" fill="#FF4539"/>'
    +'<g transform="translate(430 70)">'+(fx ? '<animateTransform attributeName="transform" type="translate" values="430 70;426 73;430 70" dur="3.6s" repeatCount="indefinite"/>' : '')+'<ellipse rx="18" ry="10" fill="#F9BF01"/><path d="M16 0l12 -8v16z" fill="#F9BF01"/><circle cx="-8" cy="-2" r="4" fill="none" stroke="#121313" stroke-width="1.5"/><circle cx="2" cy="-2" r="4" fill="none" stroke="#121313" stroke-width="1.5"/></g>'
    +'<rect x="36" y="134" width="16" height="32" fill="#a64be0"/><circle cx="330" cy="272" r="6" fill="#fff" stroke="#e0d0ff"/>'
    +[0,1,2,3,4,5,6,7].map(i => '<circle cx="'+(30+i*60)+'" cy="'+(80+(i*37)%120)+'" r="'+(3+i%3)+'" fill="none" stroke="#bff0ff" opacity=".5"/>').join(''),
  tower: (S, fx) => '<rect y="250" width="480" height="50" fill="#2a1a30"/>'+[[60,240,40],[420,230,50],[110,90,26],[380,120,30]].map(([x,y,r]) => '<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="none" stroke="#c48a00" stroke-width="8" stroke-dasharray="8 6"/><circle r="'+(r*.4)+'" fill="#6b4a2b"/></g>').join('')
    +'<g transform="translate(240 140)">'+clockFace(S.clk)+'</g>'
    +'<g transform="translate(60 60)"><path d="M-18 20q0 -36 18 -36q18 0 18 36z" fill="#c48a00"/><circle cy="22" r="4" fill="#8a5a00"/></g><g transform="translate(430 40)"><ellipse rx="14" ry="10" fill="#9a9aa8"/><circle cx="10" cy="-6" r="6" fill="#9a9aa8"/><path d="M15 -6l5 1l-5 2z" fill="#F9BF01"/></g>',
  vault: (S, fx) => '<rect y="250" width="480" height="50" fill="#3a3a2a"/><circle cx="240" cy="140" r="110" fill="#6a6a5a" stroke="#4a4a3a" stroke-width="14"/>'
    +(S.solved.vault ? '<circle cx="240" cy="140" r="96" fill="#0e1808"/><g transform="translate(240 150)"><circle r="40" fill="#00B451" opacity=".35"/><path d="M0 -26q18 0 18 18q0 20 -18 30q-18 -10 -18 -30q0 -18 18 -18z" fill="#00B451"/></g>' : '<rect x="180" y="80" width="120" height="120" rx="6" fill="#3a3a2a"/>')
    +(S.solved.vault ? '<g transform="translate(330 152) scale(2.1)" stroke-width="1.15">'+JUNIPER+'</g>' : '')
    +'<rect x="30" y="70" width="34" height="42" fill="#d8c8a8" stroke="#8D5B1D" stroke-width="3"/><g transform="translate(440 240)"><rect x="-8" y="-14" width="16" height="22" rx="4" fill="#F9BF01"/><circle cy="-4" r="14" fill="#F9BF01" opacity=".3" stroke="none">'+(fx ? '<animate attributeName="opacity" values=".3;.5;.3" dur="2.4s" repeatCount="indefinite"/>' : '')+'</circle></g>',
};
/* 44e RICHER SCENES + JUNIPER'S CHECKLIST: four new drawn things in every place (x, y, r in the 480 x 300 picture; `d` is the drawing). They are NOT secrets: they pay nothing and count for nothing but the checklist.
   The attic gets no new foxes, birds or stars and the tower no second clock picture, so the puzzles' clues stay true. */
const LN2 = (d, c, w) => '<path d="'+d+'" stroke="'+INK+'" stroke-width="'+(w+4)+'" fill="none"/><path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
const CHECK = {
  attic:[{id:'kite', n:'the red kite', x:455, y:132, r:22, t:'A red kite with a long tail. It has not flown for years.', d:'<path d="M455 100l16 24l-16 34l-16 -34z" fill="#c9503c"/><path d="M439 124h32M455 100v58M455 158q-8 10 0 18q8 8 0 18" fill="none"/>'},
    {id:'teapot', n:'the blue teapot', x:120, y:206, r:20, t:'A blue teapot on a crate. Juniper likes her tea up here, where it is quiet.', d:'<rect x="92" y="214" width="56" height="36" fill="#7a5a34"/><path d="M92 228h56" fill="none"/><path d="M134 206q9 -2 11 -11" fill="none" stroke-width="3"/><path d="M106 200q-9 0 -8 7q1 5 8 3" fill="none"/><path d="M106 214q-6 -20 14 -20q20 0 14 20z" fill="#8fb7c9"/><circle cx="120" cy="192" r="2.6" fill="#e8b93c"/>'},
    {id:'web', n:'the cobweb', x:20, y:70, r:20, t:'A cobweb in the corner. Nobody has dusted here for a long time.', d:'<path d="M2 54h34M2 54l26 22M2 54v36M30 54q-2 14 -28 26M20 54q-2 8 -18 14" fill="none" stroke="#d8d2c0" stroke-width="1.3"/>'},
    {id:'horse', n:'the rocking horse', x:202, y:222, r:24, t:'A wooden rocking horse. It still rocks if you give it a push.', d:'<path d="M176 244q26 12 52 0" fill="none" stroke-width="7"/><path d="M176 244q26 12 52 0" fill="none" stroke="#8D5B1D" stroke-width="3.5"/><path d="M188 246v-16M216 246v-16" stroke-width="3" fill="none"/><path d="M182 218q0 -9 10 -9h16l6 -15l11 5l-5 10q5 21 -8 22h-22q-8 0 -8 -13z" fill="#d9a05a"/><circle cx="218" cy="203" r="1.4" fill="'+INK+'" stroke="none"/>'}],
  woods:[{id:'squirrel', n:'the squirrel', x:350, y:48, r:20, t:'A squirrel on the branch, holding very still. It thinks you cannot see it.', d:'<path d="M356 64q17 -4 13 -22q-4 -11 -13 -4q6 6 0 16z" fill="#b5713a"/><ellipse cx="346" cy="54" rx="10" ry="11" fill="#c9824a"/><circle cx="340" cy="40" r="7" fill="#c9824a"/><path d="M336 35l-1 -6l5 3z" fill="#c9824a"/><circle cx="338" cy="39" r="1.3" fill="'+INK+'" stroke="none"/>'},
    {id:'sign', n:'the signpost', x:440, y:202, r:22, t:'A signpost. The paint is almost gone, but it points deeper into the woods.', d:'<rect x="437" y="196" width="6" height="56" fill="#8D5B1D"/><path d="M416 180h40l10 9l-10 9h-40z" fill="#d9b87a"/><path d="M424 189h26" fill="none" stroke-width="1.5"/>'},
    {id:'snail', n:'the snail', x:330, y:272, r:18, t:'A snail on its way to the gate. It will get there by next week.', d:'<path d="M312 282q-3 -12 5 -13l2 9h28v4z" fill="#e8d4b0"/><circle cx="334" cy="270" r="9" fill="#d9a05a"/><path d="M334 270a4 4 0 1 0 4 -4" fill="none" stroke-width="1.4"/>'},
    {id:'moth', n:'the blue butterfly', x:60, y:150, r:20, t:'A blue butterfly, asleep with its wings open.', d:'<ellipse cx="51" cy="144" rx="9" ry="7" fill="#6fa8d0" transform="rotate(25 51 144)"/><ellipse cx="69" cy="144" rx="9" ry="7" fill="#6fa8d0" transform="rotate(-25 69 144)"/><ellipse cx="53" cy="156" rx="6" ry="5" fill="#8fc0e0"/><ellipse cx="67" cy="156" rx="6" ry="5" fill="#8fc0e0"/><path d="M60 142v18" stroke-width="3.5" fill="none"/>'}],
  cave:[{id:'pick', n:'the pickaxe', x:86, y:212, r:24, t:'An old pickaxe. Somebody was digging for crystals here once.', d:LN2('M70 248l20 -62', '#8D5B1D', 4)+'<path d="M66 188q24 -18 46 -2l-5 6q-17 -10 -36 2z" fill="#9a968c"/>'},
    {id:'rope', n:'the coil of rope', x:150, y:272, r:18, t:'A coil of rope, neatly rolled up. Juniper ties good knots.', d:'<ellipse cx="150" cy="276" rx="18" ry="8" fill="#c9a46a"/><ellipse cx="150" cy="271" rx="14" ry="6" fill="#d9b87a"/><ellipse cx="150" cy="268" rx="7" ry="3" fill="#12142e"/>'},
    {id:'puddle', n:'the puddle', x:300, y:280, r:20, t:'A puddle. A drop falls into it from the roof, plink, every few seconds.', d:'<ellipse cx="300" cy="280" rx="30" ry="8" fill="#3a5a8a"/><path d="M286 279h12M304 283h10" stroke="#bff0ff" stroke-width="1.5" fill="none"/>'},
    {id:'shroom', n:'the glowing mushrooms', x:22, y:276, r:18, t:'Three little mushrooms that glow green in the dark.', d:'<rect x="10.5" y="276" width="3" height="9" fill="#e8e0c8"/><rect x="22.5" y="274" width="3" height="12" fill="#e8e0c8"/><rect x="32.5" y="278" width="3" height="7" fill="#e8e0c8"/><path d="M6 277q6 -11 12 0zM16 275q8 -14 16 0zM29 279q5 -9 10 0z" fill="#7fe0c0"/>'}],
  library:[{id:'anchor', n:'the anchor', x:425, y:224, r:24, t:'A ship\u2019s anchor, stuck in the sand. How did a ship get into a library?', d:LN2('M425 206v40M409 232q2 14 16 14q14 0 16 -14M416 216h18', '#9a968c', 4)+'<circle cx="425" cy="200" r="5" fill="none" stroke-width="6.5"/><circle cx="425" cy="200" r="5" fill="none" stroke="#9a968c" stroke-width="2.5"/>'},
    {id:'starfish', n:'the starfish', x:95, y:278, r:18, t:'An orange starfish, reading the sand.', d:'<path d="M95 264l4 9l10 1l-7 7l2 10l-9 -5l-9 5l2 -10l-7 -7l10 -1z" fill="#e07a5a"/>'},
    {id:'octo', n:'the octopus', x:205, y:98, r:20, t:'A small pink octopus on the shelf. It is holding four books at once.', d:'<path d="M190 100q0 -18 15 -18q15 0 15 18l4 12q-4 4 -7 -4l-3 8q-4 3 -6 -5l-3 6q-4 2 -6 -6l-3 6q-5 0 -4 -8z" fill="#c77ab0"/><circle cx="200" cy="96" r="1.5" fill="'+INK+'" stroke="none"/><circle cx="210" cy="96" r="1.5" fill="'+INK+'" stroke="none"/>'},
    {id:'glass', n:'the hourglass', x:370, y:146, r:20, t:'An hourglass. The sand in it runs very slowly under water.', d:'<path d="M360 131h20l-7 15l7 15h-20l7 -15z" fill="#bfe6ff"/><path d="M364.5 159h11l-5.500 -8z" fill="#e8b93c" stroke="none"/><rect x="356" y="127" width="28" height="5" fill="#8D5B1D"/><rect x="356" y="160" width="28" height="5" fill="#8D5B1D"/>'}],
  tower:[{id:'window', n:'the little window', x:165, y:44, r:20, t:'A little window. Far below you can see the green hills of the Wilderland.', d:'<path d="M150 60v-22a15 15 0 0 1 30 0v22z" fill="#8fb7d9"/><path d="M150 52q8 -10 16 -2q6 -8 14 0v10h-30z" fill="#6fae5a"/><path d="M165 23v37" fill="none"/>'},
    {id:'pend', n:'the pendulum', x:240, y:266, r:18, t:'The pendulum swings left, right, left, right. It never hurries.', d:'<path d="M240 236v26" stroke-width="3" fill="none"/><circle cx="240" cy="270" r="10" fill="#e8b93c"/>'},
    {id:'oil', n:'the oil can', x:152, y:270, r:18, t:'An oil can. A good keeper oils the gears every week.', d:'<path d="M156 262l14 -10" stroke-width="3" fill="none"/><rect x="146" y="256" width="8" height="6" fill="#9a968c"/><path d="M138 284v-14l6 -8h12l6 8v14z" fill="#c9503c"/>'},
    {id:'wrench', n:'the wrench', x:334, y:276, r:18, t:'A heavy wrench, left where the last job was finished.', d:LN2('M318 284l24 -14', '#9a968c', 5)+'<circle cx="346" cy="268" r="7" fill="#9a968c"/><path d="M346 268l8 -5" stroke="#2a1a30" stroke-width="5" fill="none"/>'}],
  vault:[{id:'torch', n:'the wall torch', x:420, y:70, r:22, t:'A torch on the wall. Its flame is small and steady.', d:'<path d="M414 96l3 -24h6l3 24z" fill="#8D5B1D"/><path d="M420 44q10 12 6 22q-2 6 -6 6q-4 0 -6 -6q-4 -10 6 -22z" fill="#e8943c"/><path d="M420 56q4 6 2 11h-4q-2 -5 2 -11z" fill="#f0e2a0" stroke="none"/>'},
    {id:'broom', n:'the broom', x:100, y:215, r:24, t:'A broom. Even a vault needs sweeping.', d:LN2('M112 150l-14 76', '#c9a46a', 3.5)+'<path d="M88 224h20l6 26h-32z" fill="#d9b04a"/><path d="M92 236v12M98 236v12M104 236v12" fill="none" stroke-width="1.2"/>'},
    {id:'keys', n:'the row of keys', x:452, y:128, r:22, t:'Three keys on a row of hooks. Each one has a tiny label, too small to read.', d:'<rect x="432" y="112" width="40" height="8" rx="2" fill="#8D5B1D"/>'+[440, 452, 464].map(x => '<path d="M'+x+' 132v10h3" fill="none"/><circle cx="'+x+'" cy="128" r="4" fill="#e8b93c"/>').join('')},
    {id:'roll', n:'the roll of tickets', x:78, y:272, r:20, t:'A roll of arcade tickets from long ago. They are too old to spend, but nice to look at.', d:'<path d="M80 279h22v-9h-18" fill="#e8d4b0"/><path d="M90 270v9M96 270v9" fill="none" stroke-width="1" stroke-dasharray="2 2"/><circle cx="70" cy="272" r="12" fill="#e8d4b0"/><circle cx="70" cy="272" r="4" fill="#8D5B1D"/>'}],
};
const N_CK = Object.values(CHECK).reduce((a, l) => a + l.length, 0);
/* 45v SMALL MOVEMENTS for seven checklist things (Animations on only; a thing moves a few pixels at most, so its hotspot stays where it was) */
const AT = (type, vals, dur) => '<animateTransform attributeName="transform" type="'+type+'" values="'+vals+'" dur="'+dur+'" repeatCount="indefinite"/>';
const AN = (attr, vals, dur) => '<animate attributeName="'+attr+'" values="'+vals+'" dur="'+dur+'" repeatCount="indefinite"/>';
const CK_ANIM = {
  kite:{t:AT('rotate', '-3 455 100;3 455 100;-3 455 100', '4.2s')},
  horse:{t:AT('rotate', '-3.5 202 252;3.5 202 252;-3.5 202 252', '2.8s')},
  pend:{t:AT('rotate', '-11 240 236;11 240 236;-11 240 236', '2.4s')},
  octo:{t:AT('translate', '0 0;0 -2.5;0 0', '3.6s')},
  torch:{x:'<path d="M420 56q4 6 2 11h-4q-2 -5 2 -11z" fill="#fff6c8" stroke="none">'+AN('opacity', '0;.9;.2;.7;0', '1.3s')+'</path>'},
  puddle:{x:'<ellipse cx="300" cy="280" rx="3" ry="1" fill="none" stroke="#bff0ff" stroke-width="1.2">'+AN('rx', '2;24', '3s')+AN('ry', '1;6', '3s')+AN('opacity', '.9;0', '3s')+'</ellipse>'},
  shroom:{x:'<path d="M6 277q6 -11 12 0zM16 275q8 -14 16 0zM29 279q5 -9 10 0z" fill="#e6fff4" stroke="none">'+AN('opacity', '0;.6;0', '3.2s')+'</path>'},
};
const ckDraw = (c, fx) => { const a = fx && CK_ANIM[c.id]; return !a ? c.d : (a.t ? '<g>'+a.t+c.d+'</g>' : c.d)+(a.x || ''); };
/* 45v JUNIPER'S RIDDLES: twelve riddles, two for every place, in an order that makes you walk. The answer (`p` place, `c` thing) is always one of the checklist things.
   No riddle names its answer. They are NOT secrets and pay nothing. */
const RID = [
  {p:'attic', c:'kite', q:'I have a long tail, but I am no animal. I wait for a wind that never comes up here.'},
  {p:'woods', c:'snail', q:'I carry my house on my back, and I am never in a hurry.'},
  {p:'cave', c:'puddle', q:'The roof feeds me, drop by drop. Step in me and your boots get wet.'},
  {p:'library', c:'glass', q:'I count the time with sand, not with hands.'},
  {p:'tower', c:'pend', q:'Left, right, left, right. I keep the beat for the whole tower.'},
  {p:'vault', c:'broom', q:'I have a long handle and stiff hair, and I chase the dust away.'},
  {p:'attic', c:'horse', q:'I gallop all day and never leave my spot. Give me a push and I nod.'},
  {p:'woods', c:'sign', q:'I stand on one leg and show the way, but I never go there myself.'},
  {p:'cave', c:'shroom', q:'We are three small lamps that nobody lit. We grow where it is dark.'},
  {p:'library', c:'anchor', q:'My job is to hold a ship still. Here there is no ship at all.'},
  {p:'tower', c:'oil', q:'One drop from me and the gears stop squeaking.'},
  {p:'vault', c:'roll', q:'I am a long strip of paper, wound up tight. Long ago you could trade me for prizes.'},
];
/* 47q THE SECOND RIDDLE BOOK: twelve riddles, two for every place. The answer (`p` place, `s` secret) is always one of the 15 hidden secrets; `n` is how the answer is named
   once it is solved. No riddle names its answer. A riddle pays nothing: a secret that was still hiding pays its own 60 tickets once, exactly as it does without a riddle. */
const RID2 = [
  {p:'attic', s:'mouse', n:'the little mouse', q:'I am small and grey and I live in a hole in the wall. Look at my head: I dress like a keeper.'},
  {p:'woods', s:'eyes', n:'the two glowing eyes', q:'We are two lights in the dark, but nobody hung us up. We blink, and we belong to a friend with rings on its tail.'},
  {p:'cave', s:'bat', n:'the sleeping bat', q:'I hang by my feet from the roof, and I snore while the whole cave is awake.'},
  {p:'library', s:'fish', n:'the fish with reading glasses', q:'I never learned to walk, but I love to read. I need two round windows on my nose to do it.'},
  {p:'tower', s:'bell', n:'the bell', q:'I have a tongue, but I never talk. Strike me and the whole town knows the hour. Someone scratched a promise on me.'},
  {p:'vault', s:'lantern', n:'the lantern that never goes out', q:'I was lit on the day the doors first opened, and nobody has had to light me since.'},
  {p:'attic', s:'yoyo', n:'the yo-yo', q:'I go down and come back up on a string, as often as you like. Lift a floorboard to find me.'},
  {p:'woods', s:'gnome', n:'the garden gnome', q:'I wear a pointed hat and stand very still. I hide behind a mushroom, and I may wink at you.'},
  {p:'cave', s:'drawing', n:'the cave drawing', q:'Someone painted me on the rock a very long time ago. I show a machine for playing games.'},
  {p:'library', s:'pearl', n:'the pearl', q:'A shell made me, round and white and shiny. Now I lie half under the sand.'},
  {p:'tower', s:'pigeon', n:'the pigeon', q:'I sit high up and guard three golden eggs. Do not come too close to my nest.'},
  {p:'vault', s:'photo', n:'the old photo', q:'I show the very first players of this arcade, standing still for ever. Look closely at their faces.'},
];
/* 50h THE LAST PAGE: riddles for the three secrets the second book leaves out. Open when the second book is done; solved ones are keys in S.rd3. */
const RID3 = [
  {p:'woods', s:'clover', n:'the four-leaf clover', q:'My sisters in the grass have three green hearts each. I have one more, and people say I bring luck.'},
  {p:'library', s:'book', n:'the book, Volume 2', q:'I stand on a shelf under the water and I am only the second half of a story. My first half is missing.'},
  {p:'attic', s:'initial', n:'the carved letters', q:'A keeper cut me into old wood, high above the floor, with a knife: one letter and two short words. I say who was here.'},
];
const starPath = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5, k = i % 2 ? r*.45 : r; d += (i ? 'L' : 'M')+(cx + Math.cos(a)*k).toFixed(1)+' '+(cy + Math.sin(a)*k).toFixed(1); } return d+'z'; };
/* 50h: Juniper's signature on the painting (a gold name plate on the frame and three gold stars), drawn over PAINT when the last page is solved */
const SIGN = '<rect x="88" y="134" width="64" height="13" rx="3" fill="#e8b93c"/><text x="120" y="144" text-anchor="middle" font-size="8" font-weight="800" font-family="sans-serif" fill="#2a1d12" stroke="none">JUNIPER</text>'
  +'<path d="'+starPath(24, 8, 6.5)+'" fill="#e8b93c" stroke-width="1.5"/><path d="'+starPath(120, 8, 6.5)+'" fill="#e8b93c" stroke-width="1.5"/><path d="'+starPath(216, 8, 6.5)+'" fill="#e8b93c" stroke-width="1.5"/>';
/* 47q JUNIPER'S PAINTING (240 x 150): shown on the Riddles page when the second book is done */
const PAINT = '<rect x="3" y="3" width="234" height="144" rx="6" fill="#8D5B1D"/><rect x="12" y="12" width="216" height="126" fill="#f0e2a0"/><circle cx="196" cy="40" r="15" fill="#e8b93c"/><path d="M12 112q54 -16 108 -4q54 12 108 -6v36h-216z" fill="#6fae5a"/>'
  +'<rect x="44" y="92" width="9" height="26" fill="#8D5B1D"/><path d="M48 30l20 30h-10l15 22h-50l15 -22h-10z" fill="#2f7d4f"/>'
  +'<path d="M168 126h34l-4 -22h-26z" fill="#9a968c"/><path d="M164 104h42v-7h-42z" fill="#b8b4a8"/><circle cx="185" cy="80" r="17" fill="#f6e7b4" stroke="#e8b93c" stroke-width="2" stroke-dasharray="3 4"/><path d="M185 92q-13 -9 -13 -17q0 -6 6 -6q4 0 7 4q3 -4 7 -4q6 0 6 6q0 8 -13 17z" fill="#c9503c"/>'
  +'<path d="M131 84l15 -17" fill="none" stroke-width="7"/><path d="M131 84l15 -17" fill="none" stroke="#2f7d4f" stroke-width="4"/><circle cx="147" cy="65" r="4" fill="#e8c9a0"/>'
  +'<path d="M96 96h36l8 34h-52z" fill="#2f7d4f"/><path d="M100 130h10v5h-13zM118 130h10l3 5h-13z" fill="#5a3a1c"/><g transform="translate(86 44) scale(1.18)">'+JUNIPER+'</g>'
  +'<ellipse cx="212" cy="128" rx="8" ry="5" fill="#9a968c"/><circle cx="205" cy="124" r="4" fill="#9a968c"/><path d="M201 121l4 -6l4 5z" fill="#c9503c"/><path d="M220 128q7 0 5 -6" fill="none"/>'+dot(204, 124, .9)
  +'<path d="M62 18h116l-6 8l6 8h-116l6 -8z" fill="#f3efe0"/><text x="120" y="30" font-size="10" font-weight="800" fill="'+INK+'" stroke="none" text-anchor="middle" font-family="sans-serif">THANK YOU, KEEPER</text>';
/* 45v KEEPER'S PINS: read from what the save already holds (stamps, rounds, checklist, riddles); nothing is stored for them */
const PINS = [{n:'Journal pin', pic:'book', how:'All 6 stamps'}, {n:'Seal pin', pic:'seal', how:'All 6 rounds'}, {n:'List pin', pic:'page', how:'The whole checklist'}, {n:'Riddle pin', pic:'riddle', how:'All 12 riddles'}];
const pinSvg = (n, s) => '<svg viewBox="0 0 48 48" width="'+s+'" height="'+s+'"><path d="M24 38v8" fill="none" stroke="'+INK+'" stroke-width="2.5" stroke-linecap="round"/><path d="M24 3l6 4l7 -1l1 7l5 5l-3 6l1 7l-7 2l-4 6l-6 -3l-6 3l-4 -6l-7 -2l1 -7l-3 -6l5 -5l1 -7l7 1z" fill="#e8b93c" stroke="'+INK+'" stroke-width="2.5" stroke-linejoin="round"/><circle cx="24" cy="22" r="12" fill="#f6e7b4" stroke="'+INK+'" stroke-width="2"/><g transform="translate(14.5 12.5) scale(.79)">'+gI(PIC[n])+'</g></svg>';
/* 44e background detail: `b` is drawn behind the old picture, `f` in front of it (nothing here can be pressed) */
const DECOR = {
  attic:{b:'', f:'<path d="M0 120h34M166 136h18M306 166h98M436 210h44M166 200h20" stroke="#2a1c10" opacity=".55" fill="none"/><rect x="4" y="214" width="30" height="36" fill="#7a5a34"/><rect x="8" y="190" width="22" height="24" fill="#8a6a40"/><path d="M4 228h30M8 200h22" fill="none" stroke-width="1.3"/>'},
  woods:{b:'<circle cx="436" cy="36" r="16" fill="#f0e2a0"/><circle cx="430" cy="31" r="3" fill="#d8c880" stroke="none"/><circle cx="441" cy="42" r="2" fill="#d8c880" stroke="none"/>'+[[30,22],[92,14],[176,26],[300,16],[372,30]].map(([x, y]) => '<circle cx="'+x+'" cy="'+y+'" r="1.3" fill="#f0e2a0" stroke="none" opacity=".8"/>').join(''),
    f:[18, 122, 362, 466].map(x => '<path d="M'+x+' 254q-6 -16 -14 -18M'+x+' 254q0 -18 4 -24M'+x+' 254q8 -14 16 -14" fill="none" stroke="#3f8a4f" stroke-width="3"/>').join('')},
  cave:{b:'', f:'<path d="M150 46l8 34l8 -34zM296 42l7 26l7 -26zM396 40l9 40l9 -40zM28 40l6 22l6 -22zM220 44l5 16l5 -16z" fill="#0a0d24"/><path d="M232 262l8 -8h12l6 8zM400 272l6 -6h10l5 6z" fill="#2a2e52"/>'},
  library:{b:'', f:[16, 466].map((x, i) => '<path d="M'+x+' 254q-9 -14 0 -27q9 -13 0 -26" fill="none" stroke-width="8"/><path d="M'+x+' 254q-9 -14 0 -27q9 -13 0 -26" fill="none" stroke="'+(i ? '#3f8a4f' : '#2f7d4f')+'" stroke-width="4"/>').join('')+'<path d="M150 262h16M384 270h20M52 266h12" stroke="#a8905a" fill="none"/>'},
  tower:{b:[[14,150],[440,168],[300,22],[196,268],[20,22],[448,96]].map(([x, y]) => '<rect x="'+x+'" y="'+y+'" width="30" height="14" fill="#5a3a6a" opacity=".4"/>').join(''), f:''},
  vault:{b:'<path d="M0 60h90M0 120h70M0 190h80M400 50h80M410 110h70M400 190h80M70 60v60M420 110v80M30 190v60M440 0v50" fill="none" stroke="#1e2a12" opacity=".8"/>', f:''},
};
// ---------------- the game ----------------
A.register('secrets', { mount(host, api){
  const fresh = () => ({v:1, ch:0, items:[], secrets:{}, solved:{}, paid:{}, intro:{}, hints:{}, clk:{h:12, m:0}, done:false});
  /* 39x SAVE: a save is never thrown away. Every part of the stored save that can be read is kept (it used to start from nothing unless v was exactly 1);
     a stored value that is not a save at all is left untouched until the player earns something new. */
  const isObj = x => !!x && typeof x == 'object' && !Array.isArray(x);
  const readSave = st => { if (!isObj(st)) return null; let c; try { c = JSON.parse(JSON.stringify(st)); } catch (e) { return null; } const f = {...fresh(), ...c, v:1};
    ['secrets','solved','paid','intro','hints'].forEach(k => { if (!isObj(f[k])) f[k] = {}; });
    f.items = Array.isArray(c.items) ? c.items.filter((k, i, a) => ITEMS[k] && a.indexOf(k) == i) : [];
    f.ch = Math.max(0, Math.min(SCENES.length-1, c.ch | 0)); f.done = !!c.done;
    f.clk = isObj(c.clk) && c.clk.h >= 1 && c.clk.h <= 12 && c.clk.m >= 0 && c.clk.m < 60 && c.clk.h % 1 == 0 && c.clk.m % 5 == 0 ? {h:c.clk.h, m:c.clk.m} : {h:12, m:0};
    if (!(Array.isArray(c.song) && c.song.length == 5 && c.song.every(k => k === 0 || k === 1 || k === 2 || k === 3))) delete f.song;
    if (!(f.loops > 0)) delete f.loops; else f.loops = f.loops | 0;
    if (!isObj(f.r2)) delete f.r2; if (!isObj(f.ck)) delete f.ck; if (!isObj(f.rd)) delete f.rd; if (!isObj(f.rd2)) delete f.rd2;   /* 47q: solved riddles of the second book (only ever gains keys) */   /* 45v: solved riddles (only ever gains keys) */   /* 44e: ticked checklist things (only ever gains keys) */
    /* 42c r2: done Keeper's Rounds (only ever gains keys) */
    SCENES.forEach(sc => { if (f.solved[sc.id] && !f.items.includes(sc.reward)) f.items.push(sc.reward); });
    return f; };
  let hold = false, S = readSave(api.stored);
  if (!S) { S = fresh(); if (api.stored != null) { hold = true; try { console.warn('[secrets] the stored save could not be read; it is left as it is'); } catch (e) {} } }
  const save = () => { if (hold) return; try { api.store && api.store(S); } catch(e){} };
  // repair older saves: a solved place always unlocks the one after it
  { let k = 0; while (k < SCENES.length-1 && S.solved[SCENES[k].id]) k++; S.ch = Math.max(S.ch|0, k); }
  const found = () => Object.keys(S.secrets).length, solvedN = () => Object.keys(S.solved).length;
  const foundIn = id => (SECRETS[id] || []).filter(x => S.secrets[id+':'+x.id]).length;
  const stamped = id => !!S.paid['p_'+id] && foundIn(id) >= (SECRETS[id] || []).length, stamps = () => SCENES.filter(s => stamped(s.id)).length;
  /* 42c KEEPER'S ROUNDS: a second, harder riddle in every place, open once the story has been finished (S.paid.finale). A round never pays tickets, never calls
     api.score / api.play / stat, and never touches solved, paid, secrets or the bag: a done round is one key in S.r2, and that is all it writes. */
  const r2 = () => isObj(S.r2) ? S.r2 : {}, r2N = () => SCENES.filter(s => r2()[s.id]).length, r2Open = () => !!S.paid.finale;
  const R2 = {attic:{n:'The four-number lock', t:'Click! A second, smaller lid opens inside the trunk. In it: a keeper\u2019s whistle and a note: \u201cGood counting. J.\u201d'},
    woods:{n:'The owl\u2019s long song', t:'The owl hoots twice and bows. Seven notes, and you kept every one.'},
    cave:{n:'The far crystal', t:'The beam finds its way through the whole cave, and the far crystal lights up, blue and bright.'},
    library:{n:'The second page', t:'The page reads: \u201cA TRUE KEEPER ALWAYS LOOKS TWICE.\u201d Juniper has drawn a small smiling face under it.'},
    tower:{n:'The mirror clock', t:'BONG, BONG! The clock answers with two soft bells. Somewhere above you a gear starts to turn again.'},
    vault:{n:'The picture with no numbers', t:'The tree stands whole again, without one number to help you. Juniper claps from the doorway.'}};
  /* 44e JUNIPER'S CHECKLIST: four named things to find in a place, open once its puzzle has ever been solved (S.paid.p_<id>, so 'Play the story again' keeps it open).
     Like a round it never pays tickets and never calls api.score / api.play / stat: a ticked thing is one key in S.ck, and that is all it writes. */
  const ck = () => isObj(S.ck) ? S.ck : {}, ckOpen = id => !!S.paid['p_'+id], ckIn = id => (CHECK[id] || []).filter(c => ck()[id+':'+c.id]).length, ckN = () => SCENES.reduce((a, s) => a + ckIn(s.id), 0);
  const ckLine = sc => { const all = CHECK[sc.id] || [], left = all.filter(c => !ck()[sc.id+':'+c.id]).map(c => c.n);
    return left.length ? 'Juniper\u2019s checklist for '+sc.n+' ('+(all.length - left.length)+' of '+all.length+'). Still to find: '+left.join(', ')+'. '+TAP+' each one in the picture.' : 'Juniper\u2019s checklist for '+sc.n+' is done: '+all.map(c => c.n).join(', ')+'.'; };
  const ckTick = (sc, c) => { const key = sc.id+':'+c.id; if (!ckOpen(sc.id) || ck()[key]) return say(c.t); const p0 = pinsNow(); hold = false; S.ck = {...ck(), [key]:1}; save(); A.tone(660, .12, 'triangle', .05); later(() => A.tone(880, .12, 'triangle', .05), 90);
    const n = ckIn(sc.id), all = CHECK[sc.id].length, ls = ['On the checklist: '+c.n+'. ('+n+' of '+all+' here)', c.t];
    if (n >= all) ls.push(ckN() >= N_CK ? 'That was the last thing on the whole checklist, all '+N_CK+'. Juniper: \u201cNow you know the arcade as well as I do.\u201d' : 'That is the whole checklist for '+sc.n+'.');
    say(pinNews(p0, ls)); render(); sparkle(c.x, c.y); };
  /* 45v JUNIPER'S RIDDLES: open once the story has been finished (S.paid.finale, so 'Play the story again' keeps them open). `hunt` is on only while the player wants it
     (it is not saved). Like a round, a riddle never pays tickets and never calls api.score / api.play / stat: a solved riddle is one key in S.rd, and that is all it writes
     (a thing pressed during a hunt is also ticked on the checklist, as a press on it always did). */
  const rd = () => isObj(S.rd) ? S.rd : {}, rdOpen = () => !!S.paid.finale, rdN = () => RID.filter(q => rd()[q.p+':'+q.c]).length, rdCur = () => RID.find(q => !rd()[q.p+':'+q.c]) || null;
  let hunt = false;
  /* 47q THE SECOND RIDDLE BOOK: open when the story is finished and the first twelve riddles are solved. `hq()` is the riddle a hunt is on (the first book first). A solved
     riddle of the second book is one key in S.rd2, and that is all the book writes; the secret itself is found and paid by the old code, as always. */
  const rd2 = () => isObj(S.rd2) ? S.rd2 : {}, rd2Open = () => rdOpen() && rdN() >= RID.length, rd2N = () => RID2.filter(q => rd2()[q.p+':'+q.s]).length, rd2Cur = () => rd2Open() ? (RID2.find(q => !rd2()[q.p+':'+q.s]) || null) : null;
  /* 50h THE LAST PAGE: `hs()` is the riddle of the second book or, after it, of the last page (both mean a hidden secret); `hsN()` counts both. */
  const rd3 = () => isObj(S.rd3) ? S.rd3 : {}, rd3Open = () => rd2Open() && rd2N() >= RID2.length, rd3N = () => RID3.filter(q => rd3()[q.p+':'+q.s]).length, rd3Cur = () => rd3Open() ? (RID3.find(q => !rd3()[q.p+':'+q.s]) || null) : null;
  const hs = () => rd2Cur() || rd3Cur(), hsN = () => rd2N() + rd3N();
  const hq = () => rdCur() || hs(), hqNo = () => rdCur() ? 'Riddle '+(rdN()+1)+' of '+RID.length : rd2Cur() ? 'Second book, riddle '+(rd2N()+1)+' of '+RID2.length : 'Last page, riddle '+(rd3N()+1)+' of '+RID3.length;
  const rd2Hit = (sc, sec, ls, was) => { const q = hunt && !rdCur() ? hs() : null, pg3 = !!q && !rd2Cur(); if (!q) return ls;
    if (q.p != sc.id || q.s != sec.id) { later(() => A.tone(200, .08, 'square', .03), was ? 0 : 320); ls.push('It is not what the riddle means, though. Read the riddle once more.'); return ls; }
    if (pg3) { hold = false; S.rd3 = {...rd3(), [sc.id+':'+sec.id]:1}; save(); const t3 = was ? 0 : 320; later(() => A.tone(660, .12, 'triangle', .05), t3); later(() => A.tone(880, .12, 'triangle', .05), t3+90); later(() => A.tone(1040, .16, 'triangle', .05), t3+180);
      const n3 = rd3N(), h3 = 'Riddle solved: '+q.n+'! (last page, '+n3+' of '+RID3.length+')'; if (was) ls.unshift(h3); else ls.push(h3);
      if (n3 >= RID3.length) { hunt = false; ls.push('That was the very last riddle: all '+(RID.length+RID2.length+RID3.length)+' are solved. Juniper takes her brush and signs the painting for you. Open "How to play" and look at the Riddles page.'); } else ls.push('The next riddle is ready: number '+(n3+1)+' of '+RID3.length+'.');
      return ls; }
    hold = false; S.rd2 = {...rd2(), [sc.id+':'+sec.id]:1}; save(); const t0 = was ? 0 : 320; later(() => A.tone(660, .12, 'triangle', .05), t0); later(() => A.tone(880, .12, 'triangle', .05), t0+90); later(() => A.tone(1040, .16, 'triangle', .05), t0+180);
    const n = rd2N(), head = 'Riddle solved: '+q.n+'! (second book, '+n+' of '+RID2.length+')'; if (was) ls.unshift(head); else ls.push(head);
    if (n >= RID2.length) { hunt = false; ls.push('That was the last riddle of the second book. Juniper: \u201cI have painted something for you.\u201d Open "How to play" and look at the Riddles page. New: the last page of the book, with three riddles more. Press the button under the picture to start it.'); } else ls.push('The next riddle is ready: number '+(n+1)+' of '+RID2.length+'.');
    return ls; };
  const pinsNow = () => [stamps() >= SCENES.length, r2N() >= SCENES.length, ckN() >= N_CK, rdN() >= RID.length];
  const pinNews = (p0, ls) => { const p1 = pinsNow(); p1.forEach((on, i) => { if (on && !p0[i]) ls.push('A new pin for your keeper\u2019s coat: the '+PINS[i].n+'. Open "How to play" to see it.'); });
    if (p1.every(Boolean) && !p0.every(Boolean)) ls.push('That is all four pins. Juniper salutes you: \u201cHead Keeper, the arcade is in good hands.\u201d'); return ls; };
  const rdLine = () => { const q = hq(); return q ? hqNo()+': \u201c'+q.q+'\u201d' : 'Every riddle is solved.'; };
  const rdStart = () => { if (!rdOpen()) return say('Juniper\u2019s riddles open when the story has been finished once.'); if (!hq()) return say('You have solved every riddle Juniper ever wrote, all '+(RID.length+RID2.length+RID3.length)+'.');
    hunt = true; closeModal(); render(); A.tone(520, .12, 'triangle', .05); say(rdCur() ? 'Riddle '+(rdN()+1)+' of '+RID.length+' is above this text. Find the thing it means, in any of the six places, and '+tap+' it. The Places button lets you walk there.' : hqNo()+' is above this text. '+(rd2Cur() ? 'In this book' : 'On this page')+' every riddle means a hidden secret: a tiny thing with no circle around it, in one of the six places. Find it and '+tap+' it.'); };
  const rdStop = () => { hunt = false; render(); say('The riddle hunt rests. Your solved riddles are kept.'); };
  const rdTry = (sc, c) => { const q = rdCur(), q2 = hunt && !q ? hs() : null; if (!hunt || (!q && !q2)) return ckTick(sc, c);
    const key = sc.id+':'+c.id, p0 = pinsNow(), tick = ckOpen(sc.id) && !ck()[key]; if (tick) { hold = false; S.ck = {...ck(), [key]:1}; }
    if (q2) { if (tick) save(); A.tone(200, .08, 'square', .03); say(pinNews(p0, ['That is '+c.n+'. The riddles of the '+(rd2Cur() ? 'second book' : 'last page')+' all mean a hidden secret, a tiny thing with no circle. Read the riddle once more.'])); render(); return; }   /* 47q */
    if (q.p != sc.id || q.c != c.id) { if (tick) save(); A.tone(200, .08, 'square', .03); say(pinNews(p0, ['That is '+c.n+'. It is not what the riddle means. Read it once more.'])); render(); return; }
    hold = false; S.rd = {...rd(), [key]:1}; save(); A.tone(660, .12, 'triangle', .05); later(() => A.tone(880, .12, 'triangle', .05), 90); later(() => A.tone(1040, .16, 'triangle', .05), 180);
    const n = rdN(), ls = ['Riddle solved: '+c.n+'! ('+n+' of '+RID.length+')', c.t];
    if (n >= RID.length) { hunt = false; ls.push('That was the last riddle. Juniper laughs: \u201cI will have to think of harder ones!\u201d'); ls.push('New: Juniper\u2019s second riddle book. Its twelve riddles mean hidden secrets. Press the button under the picture to start it.'); } else ls.push('The next riddle is ready: number '+(n+1)+' of '+RID.length+'.');
    say(pinNews(p0, ls)); render(); sparkle(c.x, c.y); };
  /* REPLAY-COUNTS (26a, Jonah: 'you cant cash out in secrets so it's impossible to get any more secrets regular achievements after finishing'): Secrets only counted a game when it paid tickets, and everything pays once, so 'Secrets Regular' stopped at 22 and 'Secrets Ace' could never reach its first goal (the best possible score was 7,250 of 10,000). Now every puzzle you solve again in 'Play the story again' counts as a finished game (no tickets), and every story you finish again adds 2,500 to your score. */
  const score = () => solvedN()*500 + found()*150 + (S.done ? 2000 : 0) + (S.loops | 0)*2500;
  const play1 = () => { try { api.play && api.play(score()); } catch (e) {} };
  const pay = (key, n, label) => { if (S.paid[key]) return 0; hold = false; S.paid[key] = 1; let got = 0; try { got = api.tix ? api.tix(n, score(), label) : 0; } catch(e){} save(); return got; };
  let alive = true; const later = (fn, ms) => setTimeout(() => { if (alive) fn(); }, ms);
  const touchy = ('ontouchstart' in window) || (navigator.maxTouchPoints | 0) > 0, TAP = touchy ? 'Tap' : 'Click', tap = touchy ? 'tap' : 'click';
  const fxOn = () => !A.lowFx;
  const wrap = H('div', {'data-gp':'se-wrap', style:{fontFamily:A.font, maxWidth:'640px', margin:'0 auto', background:'#120c08', borderRadius:'14px', overflow:'hidden', color:'#EDE9D8', position:'relative', userSelect:'none', border:'3px solid '+INK, boxSizing:'border-box'}}); host.appendChild(wrap);
  const top = H('div', {style:{display:'flex', alignItems:'center', gap:'8px', padding:'8px 12px', background:'#1f150d', flexWrap:'wrap'}});
  const stage = H('div', {style:{position:'relative', borderTop:'3px solid '+INK, borderBottom:'3px solid '+INK}});
  const talk = H('div', {'data-gp':'se-talk', style:{minHeight:'78px', padding:'10px 14px', background:'#f3efe0', color:'#2a1d12', fontSize:'15px', lineHeight:'1.4', cursor:'pointer'}});
  const inv = H('div', {style:{display:'flex', gap:'6px', flexWrap:'wrap', padding:'8px 12px', background:'#1f150d', fontSize:'13px', alignItems:'center'}});
  const rbar = H('div', {'data-gp':'se-rdbar', 'data-on':'0', style:{display:'none', gap:'8px', alignItems:'center', flexWrap:'wrap', padding:'8px 12px', background:'#f6e7b4', color:'#2a1d12', borderBottom:'3px solid '+INK}});   /* 45v: the riddle of a running hunt */
  wrap.append(H('style', null, '[data-gp=se-wrap] button:focus-visible{outline:3px solid #e8943c;outline-offset:2px}'), top, stage, rbar, talk, inv);
  const pic = (n, s, extra) => { const e = H('span', {style:{display:'inline-flex', alignItems:'center'}}); e.innerHTML = picSvg(n, s || 18, extra); return e; };
  const btn = (txt, fn, bg, fg, gp) => { const b = H('button', {style:{fontFamily:A.font, fontWeight:700, fontSize:'13px', border:'2px solid '+INK, borderRadius:'999px', padding:'6px 12px', cursor:'pointer', background:bg||'#4a3a2c', color:fg||'#fff', display:'inline-flex', alignItems:'center', gap:'5px'}, onclick:e => { e.stopPropagation(); fn(); }}, txt); if (gp) b.setAttribute('data-gp', gp); return b; };
  // dialogue: a queue of lines, tap to continue
  let lines = [], onDone = null, showing = false;   /* 42c `showing`: a line is on screen and has not been clicked away. The last line said 'click when you have read it' and then a click did nothing. */
  /* 39x: the ending can no longer be lost. The talk after the last puzzle used to hold the ending in its "when the text is done" step, and looking at anything in the picture before the last line threw that step away for good. Steps marked `must` now always run. */
  const must = fn => { fn.must = true; return fn; };
  const say = (ls, done) => { let n = 0; while (onDone && onDone.must && n++ < 4) { const d = onDone; onDone = null; lines = []; d(); } lines = [].concat(ls); onDone = done || null; nextLine(); };
  const idleLine = () => { const sc2 = SCENES[Math.min(view, SCENES.length-1)]; return S.solved[sc2.id] ? (view < S.ch && view < SCENES.length-1 ? 'Solved! '+TAP+' "Go to '+SCENES[view+1].n+'" below to keep going'+(leftIn(sc2.id) ? ', or hunt for secrets here.' : '. Every secret here is found.') : leftIn(sc2.id) ? 'Solved! Look around for hidden secrets: '+leftIn(sc2.id)+' still hiding here. The Hint button helps.' : 'Solved! Every secret here is found.'+(r2Open() && !r2()[sc2.id] ? ' There is a Keeper\u2019s round to try.' : '')) : TAP+' things in the picture to look around. The dashed circle is the puzzle. The Hint button helps if you are stuck.'; };
  const leftIn = id => (SECRETS[id] || []).length - foundIn(id);
  /* 42c: once a place is solved the Hint button used to repeat the hints for the finished puzzle; it now says roughly where a secret that is still hiding is */
  const secHint = sc => { const left = (SECRETS[sc.id] || []).filter(x => !S.secrets[sc.id+':'+x.id]); if (!left.length) return 'Every secret in '+sc.n+' is found.'+(ckOpen(sc.id) && ckIn(sc.id) < CHECK[sc.id].length ? ' Juniper\u2019s checklist still has '+(CHECK[sc.id].length - ckIn(sc.id))+' to find here.' : '')+(r2Open() && !r2()[sc.id] ? ' There is still a Keeper\u2019s round to try here.' : '');
    const x = left[0], v = x.y < 100 ? 'near the top' : x.y > 200 ? 'near the bottom' : 'about halfway up', h = x.x < 160 ? 'on the left' : x.x > 320 ? 'on the right' : 'in the middle';
    return 'Secret hint ('+left.length+' still hiding here): look '+v+', '+h+'. It is small and has no circle around it.'; };
  const nextLine = () => { talk.innerHTML = ''; if (!lines.length) { showing = false; talk.append(H('span', {style:{opacity:.75}}, idleLine())); const d = onDone; onDone = null; if (d) d(); return; }
    const l = lines.shift(); showing = true; talk.append(H('div', null, l), H('div', {style:{fontSize:'11px', fontWeight:700, color:'#AB2372', marginTop:'4px'}}, touchy ? (lines.length ? 'tap to continue' : 'tap when you have read it') : (lines.length ? 'click or press Space to continue' : 'click or press Space when you have read it'))); };
  talk.onclick = () => { if (!lines.length && !onDone && !showing) return; A.sfx('blip'); nextLine(); };
  const scene = () => SCENES[Math.min(S.ch, SCENES.length-1)];
  // modal puzzle box (39x: it lies over the whole game, not only the picture, so every puzzle fits on a phone)
  let modal = null, card = null; const closeModal = () => { if (modal) modal.remove(); modal = null; };
  const room = () => Math.max(240, (wrap.clientWidth || 640) - 34);
  const helpB = fn => btn([pic('bulb', 16), 'Help me (one step)'], () => { A.sfx('coin'); fn(); }, '#64CDF5', '#0b2e24', 'se-step');
  const openModal = (title, body, help, icon) => { closeModal(); modal = H('div', {'data-gp':'se-modal', style:{position:'absolute', inset:0, background:'rgba(10,6,3,.94)', display:'flex', flexDirection:'column', alignItems:'center', gap:'10px', padding:'14px', zIndex:5, textAlign:'center', overflowY:'auto', boxSizing:'border-box'}},
      H('div', {style:{flex:'1 0 0'}}), H('div', {style:{fontWeight:800, fontSize:'18px', color:C.gold, display:'flex', alignItems:'center', gap:'8px', justifyContent:'center'}}, icon ? pic(icon, 22) : null, title), body, H('div', {style:{display:'flex', gap:'8px', flexWrap:'wrap', justifyContent:'center'}}, help ? helpB(help) : null, btn('Close', closeModal, null, null, 'se-close')), H('div', {style:{flex:'1 0 0'}})); wrap.append(modal); };
  const solve = id => { if (S.solved[id]) return; const p0 = pinsNow(), sc = SCENES.find(x => x.id == id); S.solved[id] = 1; if (sc.reward && !S.items.includes(sc.reward)) S.items.push(sc.reward); closeModal(); A.sfx('win');
    if (id != 'vault') S.ch = Math.max(S.ch, SCENES.indexOf(sc)+1);   // unlock the next place right away, even if the talk is skipped
    const again = !!S.paid['p_'+id]; const got = pay('p_'+id, 120*(SCENES.indexOf(sc)+1), 'SECRETS'); if (again) play1(); stat(api, 'secretsChapters', solvedN()); api.score(score());
    const ls = [sc.next, 'You got: '+ITEMS[sc.reward]+(got ? ', and '+A.fmt(got)+' tickets' : '')]; if (stamped(id) && !again) ls.push('A new stamp for your Keeper\u2019s journal: '+sc.n+'. Open "How to play" to see it.');
    if (!again) ls.push('Juniper\u2019s checklist for '+sc.n+' is open now: four things to find. Come back and press the Checklist button under the picture.');
    say(pinNews(p0, ls), id == 'vault' ? must(() => finale()) : () => { S.ch = Math.max(S.ch, SCENES.indexOf(sc)+1); view = SCENES.indexOf(sc)+1; save(); render(); story(); }); save(); render(); flash(); };
  const finale = () => { if (S.done) return; S.done = true; const all = found() >= N_SECRETS; const again = !!S.paid.finale; if (again) S.loops = (S.loops | 0) + 1; const got = pay('finale', 1500, 'SECRETS'); if (again) play1(); stat(api, 'secretsDone', 1); api.score(score()); save(); render();
    say(['Juniper smiles. \u201cEvery arcade needs a keeper. I think it\u2019s time I had a helper.\u201d', 'You are now a Keeper of the Wilderland Arcade!'+(got ? ' You get '+A.fmt(got)+' tickets.' : ''),
      all ? 'Juniper leans in and whispers: \u201cYou found ALL '+N_SECRETS+' secrets. Nobody has ever done that. The arcade itself thanks you.\u201d' : 'Juniper winks: \u201cThere are still '+(N_SECRETS - found())+' secrets hiding in these places. A true keeper finds them all.\u201d'].concat(again ? [] : ['New: Keeper\u2019s Rounds. Juniper has set a second, harder riddle in every place. Look for the "Keeper\u2019s round" button under the picture.']),
      must(() => { if (all) { const g2 = pay('allsecrets', 3000, 'SECRETS'); if (g2) say(['SECRET ENDING: '+A.fmt(g2)+' tickets. You are the Secret Keeper!']); } })); };
  const solve2 = id => { const sc = SCENES.find(x => x.id == id); if (!sc || !r2Open()) return; const again = !!r2()[id]; closeModal(); A.sfx('win');
    const p0 = pinsNow(); if (!again) { hold = false; S.r2 = {...r2(), [id]:1}; save(); }
    const n = r2N(), ls = [R2[id].t, again ? 'You have done this round before. It stays done.' : 'Keeper\u2019s round '+n+' of '+SCENES.length+' done. A gold seal for your journal.'];
    if (!again && n >= SCENES.length) ls.push('All six rounds! Juniper pins a gold badge on your coat: \u201cHead Keeper. I could not have done them better myself.\u201d');
    say(pinNews(p0, ls)); render(); flash(); };
  const fin = (id, hard) => hard ? solve2(id) : solve(id);
  // ---------------- puzzles (42c: `hard` = the Keeper's round of the place) ----------------
  const PUZ = {
    lock: hard => { const want = hard ? [4, 8, 2, 6] : [3, 7, 5], d = want.map(() => 0), disp = H('div', {style:{display:'flex', gap:'10px'}}); const draw = () => { disp.innerHTML = ''; d.forEach((v, i) => disp.append(H('div', {style:{display:'flex', flexDirection:'column', alignItems:'center', gap:'4px'}},
        btn(pic('up', 14), () => { d[i] = (d[i]+1)%10; A.sfx('blip'); draw(); check(); }), H('div', {style:{width:'46px', height:'56px', borderRadius:'8px', background:'#F9BF01', color:'#2a1d12', fontSize:'34px', fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', border:'2px solid '+INK}}, String(v)),
        btn(pic('down', 14), () => { d[i] = (d[i]+9)%10; A.sfx('blip'); draw(); check(); })))); [...disp.querySelectorAll('button')].forEach((b2, j) => b2.setAttribute('aria-label', (j % 2 ? 'down' : 'up')+' '+(Math.floor(j/2)+1))); };
      const check = () => { if (d.join('') == want.join('')) later(() => fin('attic', hard), 250); }; draw();
      openModal(hard ? R2.attic.n : 'The trunk lock', H('div', {style:{display:'flex', flexDirection:'column', alignItems:'center', gap:'8px'}}, H('div', {style:{fontSize:'13px', maxWidth:'330px'}}, hard ? 'Juniper\u2019s new note: birds minus foxes, stars plus foxes, birds minus stars, foxes plus foxes. (Count them in the attic first.)' : 'The note says: foxes, birds, stars'), disp), () => { const i = d.findIndex((v, j) => v != want[j]); if (i >= 0) { d[i] = want[i]; draw(); check(); } }, 'trunk'); },
    song: hard => { const cols = ['#FF4539','#F9BF01','#00B451','#64CDF5'], marks = ['star','leaf','moon','sun'], seq = hard ? Array.from({length:7}, () => Math.floor(Math.random()*4)) : S.song || (S.song = Array.from({length:5}, () => Math.floor(Math.random()*4))); let pos = 0, busy = false, mine = null;
      const here = () => alive && modal === mine;
      const lan = cols.map((c, i) => { const b2 = H('button', {'aria-label':'lantern '+(i+1), style:{width:'54px', height:'70px', borderRadius:'12px', border:'3px solid '+INK, background:c, opacity:.45, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', padding:0}, onclick:() => { if (busy) return; flashL(i);
        if (i === seq[pos]) { pos++; A.tone(400+i*120,.15,'sine',.05); if (pos == seq.length) later(() => fin('woods', hard), 400); } else { pos = 0; A.sfx('bad'); msg.textContent = 'Oops! Start again, or ask the owl to sing.'; } }}); b2.innerHTML = picSvg(marks[i], 26); return b2; });
      const flashL = i => { lan[i].style.opacity = 1; setTimeout(() => lan[i].style.opacity = .45, 420); };
      const sing = () => { if (busy) return; busy = true; pos = 0; msg.textContent = 'Hoo... hoo... listen!'; seq.forEach((k, j) => setTimeout(() => { if (!here()) return; flashL(k); A.tone(400+k*120,.2,'sine',.05); if (j == seq.length-1) setTimeout(() => { busy = false; msg.textContent = 'Now '+tap+' the lanterns in the same order.'; }, 400); }, (hard ? 600 : 800)*j+300)); };
      const msg = H('div', {style:{fontSize:'13px'}}, TAP+' the owl to hear its song.');
      openModal(hard ? R2.woods.n : 'The owl\u2019s song', H('div', {style:{display:'flex', flexDirection:'column', alignItems:'center', gap:'10px'}}, btn([pic('owl', 18), 'Ask the owl to sing'], sing, C.gold, '#2a1d12'), H('div', {style:{display:'flex', gap:'10px'}}, lan), msg), () => { if (busy) return; const k = seq[pos]; lan[k].style.boxShadow = '0 0 0 4px #ffffff, 0 0 22px #ffffff'; setTimeout(() => { lan[k].style.boxShadow = ''; }, 1600); msg.textContent = TAP+' the glowing lantern next! (' + (pos + 1) + ' of ' + seq.length + ')'; }, 'owl'); mine = modal; setTimeout(() => { if (here()) sing(); }, 500); },
    beam: hard => { // a grid of mirrors '/' or '\' that you turn; the beam comes in from the left in row `rin` and must leave on the right of row `rout`
      // story (5 x 3): solution (1,0) \  (2,0) \  (2,2) /  (1,2) /  ; (0,1) (0,3) (2,4) are decoys.   42c round (7 x 4): solution (0,4) \  (2,4) /  (2,1) /  (3,1) \  ; six decoys, none on the way
      const G = hard ? [['', '', '', '', '\\', '', '\\'], ['', '/', '\\', '', '', '/', ''], ['', '/', '', '', '/', '\\', ''], ['/', '\\', '', '', '', '', '']] : [['', '/', '', '\\', ''], ['\\', '', '/', '', ''], ['\\', '', '/', '', '/']];
      const R = G.length, Cn = G[0].length, rin = hard ? 0 : 1, rout = hard ? 3 : 1, need = hard ? [[0,4],[2,4],[2,1],[3,1]] : [[1,0],[2,0],[2,2],[1,2]];
      const mir = [], grid = G.map(r => r.slice()); G.forEach((row, r) => row.forEach((m, c) => { if (m) mir.push([r, c]); })); mir.forEach(([r,c]) => { if (Math.random() < .6) grid[r][c] = grid[r][c] == '/' ? '\\' : '/'; });
      const CS = Math.max(hard ? 30 : 36, Math.min(58, Math.floor((room()-60)/Cn))), box = H('div', {'data-gp':'se-beam', style:{position:'relative', width:(Cn*CS+60)+'px', height:(R*CS)+'px', flex:'none'}});
      const trace = () => { let r = rin, c = -1, dr = 0, dc = 1, path = [[r, c]], steps = 0; while (steps++ < 90) { r += dr; c += dc; if (c == Cn && r == rout) return {path:[...path, [r,c]], win:true}; if (r < 0 || r >= R || c < 0 || c >= Cn) break; path.push([r,c]);
          const m = grid[r][c]; if (m == '/') [dr, dc] = [-dc, -dr]; else if (m == '\\') [dr, dc] = [dc, dr]; } return {path, win:false}; };
      const won = () => { if (trace().win) later(() => fin('cave', hard), 500); };
      const draw = () => { box.innerHTML = ''; const t = trace(); let s = '<svg width="'+(Cn*CS+60)+'" height="'+(R*CS)+'" style="position:absolute;left:0;top:0;pointer-events:none">';
        s += '<path d="M'+(Cn*CS+30)+' '+(CS*(rout+.5)-CS*.42)+'l16 '+(CS*.3)+'l-16 '+(CS*.54)+'l-16 -'+(CS*.54)+'z" fill="'+(t.win ? '#bff0ff' : '#3a4a6a')+'" stroke="'+INK+'" stroke-width="2.5" stroke-linejoin="round"/>';
        const pts = t.path.map(([r,c]) => (c*CS+CS/2-2)+','+(r*CS+CS/2-2)).join(' ');
        s += '<polyline points="'+pts+'" fill="none" stroke="'+INK+'" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="'+pts+'" fill="none" stroke="#ffe14f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        for (let r = 0; r < R; r++) for (let c = 0; c < Cn; c++) { const m = grid[r][c]; const cell = H(m ? 'button' : 'div', {style:{position:'absolute', left:c*CS+'px', top:r*CS+'px', width:CS-4+'px', height:CS-4+'px', borderRadius:'8px', background:'rgba(255,255,255,.07)', border:'none', padding:0, cursor: m ? 'pointer' : 'default'},
            onclick:() => { if (!m) return; grid[r][c] = m == '/' ? '\\' : '/'; A.tone(700,.05,'triangle',.04); draw(); won(); }}); if (m) { cell.setAttribute('aria-label', 'mirror'); cell.setAttribute('data-m', r+'-'+c); const a = CS-4, e1 = m == '/' ? [a*.2, a*.8, a*.8, a*.2] : [a*.2, a*.2, a*.8, a*.8];
            cell.innerHTML = '<svg width="'+a+'" height="'+a+'" style="display:block;pointer-events:none"><line x1="'+e1[0]+'" y1="'+e1[1]+'" x2="'+e1[2]+'" y2="'+e1[3]+'" stroke="'+INK+'" stroke-width="'+(CS < 36 ? 7 : 9)+'" stroke-linecap="round"/><line x1="'+e1[0]+'" y1="'+e1[1]+'" x2="'+e1[2]+'" y2="'+e1[3]+'" stroke="#bff0ff" stroke-width="'+(CS < 36 ? 4 : 5)+'" stroke-linecap="round"/></svg>'; } box.append(cell); }
        box.insertAdjacentHTML('beforeend', s); };
      if (trace().win) { const k0 = need[0]; grid[k0[0]][k0[1]] = grid[k0[0]][k0[1]] == '/' ? '\\' : '/'; }
      draw(); openModal(hard ? R2.cave.n : 'Guide the light to the crystal', H('div', {style:{display:'flex', flexDirection:'column', alignItems:'center', gap:'8px'}}, H('div', {style:{fontSize:'13px', maxWidth:'340px'}}, hard ? 'A bigger cave. The beam comes in at the top left and the crystal is at the bottom right. '+TAP+' a mirror to turn it.' : 'The beam comes in from the left. '+TAP+' a mirror to turn it.'), box), () => { const wrong = need.find(([r, c]) => grid[r][c] != G[r][c]); if (wrong) { grid[wrong[0]][wrong[1]] = G[wrong[0]][wrong[1]]; draw(); won(); } }, 'crystal'); },
    cipher: hard => { const plain = hard ? 'A TRUE KEEPER ALWAYS LOOKS TWICE' : 'THE KEEPER WAITS IN THE CLOCK TOWER', sh = hard ? 11 : 3, code = plain.replace(/[A-Z]/g, ch => String.fromCharCode((ch.charCodeAt(0)-65+sh)%26+65)); let k = 0;
      const out = H('div', {style:{fontSize:'18px', fontWeight:800, letterSpacing:'.08em', background:'#f3efe0', color:'#2a1d12', padding:'10px 14px', borderRadius:'10px', maxWidth:'420px', border:'2px solid '+INK}}), lbl = H('div', {style:{fontSize:'13px'}});
      const draw = () => { out.textContent = code.replace(/[A-Z]/g, ch => String.fromCharCode((ch.charCodeAt(0)-65-k+26)%26+65)); lbl.textContent = 'Code wheel: '+k+' step'+(k==1?'':'s')+' back'; if (k == sh) later(() => fin('library', hard), 700); };
      const bl = btn(pic('left', 14), () => { k = (k+25)%26; A.sfx('blip'); draw(); }), br = btn(pic('right', 14), () => { k = (k+1)%26; A.sfx('blip'); draw(); }); bl.setAttribute('aria-label', 'one step less'); br.setAttribute('aria-label', 'one step more');
      draw(); openModal(hard ? R2.library.n : 'The coded page', H('div', {style:{display:'flex', flexDirection:'column', alignItems:'center', gap:'10px'}}, hard ? H('div', {style:{fontSize:'13px', maxWidth:'340px'}}, 'A new code, and no bookmark this time. Turn the wheel until the words make sense.') : null, out, H('div', {style:{display:'flex', gap:'8px', alignItems:'center'}}, bl, lbl, br)), hard ? () => { const dd = (sh - k + 26) % 26; if (dd) { k = dd <= 13 ? (k + 1) % 26 : (k + 25) % 26; draw(); } } : () => { k = k < 3 || k > 16 ? (k + 1) % 26 : k - 1; draw(); }, 'book'); },
    clock: hard => { S.clk = S.clk || {h:12, m:0}; const K = hard ? {h:7, m:35} : S.clk, th = hard ? 4 : 9, tm = hard ? 0 : 30;   /* 42c: the round has its own clock and never moves the one in the picture */
      const lbl = H('div', {'data-gp':'se-clocklbl', style:{fontSize:'14px', fontWeight:800}}), face = H('div', {'data-gp':'se-clock'}), sz = Math.min(190, room()-40);
      const nm = i => 'the '+CLOCK_PICS[i];
      const draw = () => { lbl.textContent = 'Little hand: '+nm((K.h+11)%12)+'. Big hand: '+nm(((K.m/5)+11)%12 | 0)+'.'; face.innerHTML = '<svg viewBox="-100 -100 200 200" width="'+sz+'" height="'+sz+'" style="display:block">'+clockFace(K)+'</svg>'; if (!hard) render(); if (K.h == th && K.m == tm) later(() => fin('tower', hard), 600); };
      draw(); openModal(hard ? R2.tower.n : 'Set the clock', H('div', {style:{display:'flex', flexDirection:'column', alignItems:'center', gap:'8px'}}, H('div', {style:{fontSize:'13px', maxWidth:'360px'}}, hard ? '\u201cWake me when the little hand is right across the clock from the leaf and the big hand is right across from the fox.\u201d' : '\u201cWake me when the little hand sleeps with the moon and the big hand finds the fox.\u201d'), face, lbl,
        H('div', {style:{display:'flex', gap:'8px', flexWrap:'wrap', justifyContent:'center'}}, btn('Turn the little hand', () => { K.h = K.h % 12 + 1; A.tone(300,.05,'square',.04); draw(); }, null, null, 'se-hh'), btn('Turn the big hand', () => { K.m = (K.m + 5) % 60; A.tone(500,.05,'square',.04); draw(); }, null, null, 'se-mm'))), () => { if (K.h != th) K.h = th; else K.m = tm; draw(); }, 'gear'); },
    slide: hard => { let t = [1,2,3,4,5,6,7,8,0], lastZ = -1; for (let i = 0; i < (hard ? 44 : 22); i++) { const z = t.indexOf(0), nb = [z-3, z+3, z%3 ? z-1 : -1, z%3 < 2 ? z+1 : -1].filter(x => x >= 0 && x < 9 && x != lastZ); const j = nb[Math.floor(Math.random()*nb.length)]; [t[z], t[j]] = [t[j], t[z]]; lastZ = z; }
      if (t.join('') == '123456780') { [t[7], t[8]] = [t[8], t[7]]; }
      const nextMove = () => { const goal = '123456780', start = t.join(''); if (start == goal) return -1; const prev = {[start]:null}, q = [start]; for (let qi = 0; qi < q.length && qi < 200000; qi++) { const cur = q[qi]; if (cur == goal) break; const z = cur.indexOf('0'); for (const j of [z-3, z+3, z%3 ? z-1 : -1, z%3 < 2 ? z+1 : -1]) { if (j < 0 || j > 8) continue; const a2 = cur.split(''); [a2[z], a2[j]] = [a2[j], a2[z]]; const nx = a2.join(''); if (!(nx in prev)) { prev[nx] = cur; q.push(nx); } } }
        let st2 = goal; if (!(st2 in prev)) return -1; while (prev[st2] != start) st2 = prev[st2]; return st2.indexOf('0') == start.indexOf('0') ? -1 : start.indexOf(st2[start.indexOf('0')]) == -1 ? -1 : t.indexOf(Number(st2[t.indexOf(0)])); };
      const CS = Math.max(56, Math.min(76, Math.floor(room()/3))), box = H('div', {'data-gp':'se-slide', style:{position:'relative', width:CS*3+'px', height:CS*3+'px', background:'#0e1808', borderRadius:'10px', flex:'none', outline:'3px solid '+INK}});
      const piece = n => { const r = Math.floor((n-1)/3), c = (n-1)%3; return '<svg viewBox="'+(c*60)+' '+(r*60)+' 60 60" width="'+(CS-4)+'" height="'+(CS-4)+'"><rect width="180" height="180" fill="#bfe6ff"/><circle cx="140" cy="40" r="18" fill="#e8b93c" stroke="'+INK+'" stroke-width="3"/><rect y="140" width="180" height="40" fill="#3fae5a" stroke="'+INK+'" stroke-width="3"/><rect x="82" y="118" width="16" height="30" fill="#8D5B1D" stroke="'+INK+'" stroke-width="3"/><path d="M90 20l40 60h-20l30 40h-100l30 -40h-20z" fill="#2f7d4f" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/><rect x="'+(c*60)+'" y="'+(r*60)+'" width="60" height="60" fill="none" stroke="'+INK+'" stroke-width="3"/>'+(hard ? '' : '<circle cx="'+(c*60+12)+'" cy="'+(r*60+12)+'" r="8" fill="#f3efe0" stroke="'+INK+'" stroke-width="1.5"/><text x="'+(c*60+12)+'" y="'+(r*60+16)+'" font-size="11" font-weight="700" fill="'+INK+'" text-anchor="middle" font-family="sans-serif">'+n+'</text>')+'</svg>'; };
      const draw = () => { box.innerHTML = ''; t.forEach((n, i) => { if (!n) return; const el = H('button', {'aria-label':'tile '+n, style:{position:'absolute', left:(i%3)*CS+2+'px', top:Math.floor(i/3)*CS+2+'px', width:CS-4+'px', height:CS-4+'px', borderRadius:'6px', overflow:'hidden', cursor:'pointer', border:'none', padding:0, background:'none', transition:fxOn() ? 'left .12s, top .12s' : 'none'},
          onclick:() => { const z = t.indexOf(0); const adj = (Math.abs(z-i) == 3) || (Math.abs(z-i) == 1 && Math.floor(z/3) == Math.floor(i/3)); if (!adj) { A.tone(180,.05,'square',.03); return; } [t[z], t[i]] = [t[i], t[z]]; A.tone(600,.04,'triangle',.04); draw(); if (t.join('') == '123456780') later(() => fin('vault', hard), 500); }}); el.innerHTML = piece(n); box.append(el); }); };
      draw(); openModal(hard ? R2.vault.n : 'The stone door', H('div', {style:{display:'flex', flexDirection:'column', alignItems:'center', gap:'8px'}}, H('div', {style:{fontSize:'13px', maxWidth:'330px'}}, hard ? 'No numbers this time. Rebuild the Wilderland tree from the picture alone: the tree top goes in the top middle, the sun top right.' : 'Slide the tiles into order, 1 to 8, to rebuild the Wilderland tree.'), box), () => { const i = nextMove(); if (i < 0) return; const z = t.indexOf(0); [t[z], t[i]] = [t[i], t[z]]; draw(); if (t.join('') == '123456780') later(() => fin('vault', hard), 500); }, 'door'); },
  };
  // ---------------- drawing the scene + its hotspots ----------------
  const spots = sc => { const id = sc.id, L = [];
    const P = (x, y, r, fn, ring, sec) => L.push({x, y, r, fn, ring, sec});
    if (id == 'attic') { P(360, 220, 50, () => S.solved.attic ? say('The trunk is empty now.') : PUZ.lock(), true); P(100, 122, 50, () => say('A painting of three foxes playing in a meadow.')); P(245, 115, 50, () => say('Through the window you can see five bright stars.')); P(370, 80, 50, () => say('Seven little birds sit in a row on the wire outside.')); }
    if (id == 'woods') { P(250, 50, 30, () => S.solved.woods ? say('The owl nods at you wisely.') : PUZ.song(), true); P(240, 200, 60, () => S.solved.woods ? say('The gate is open.') : say('The gate is twisted shut. The lanterns flicker like they\u2019re waiting for something.')); }
    if (id == 'cave') { P(240, 150, 120, () => S.solved.cave ? say('The cave glitters with light.') : PUZ.beam(), true); }
    if (id == 'library') { P(304, 228, 18, () => { S.hints.library = Math.max(S.hints.library||0, 2); save(); say('A bookmark in Juniper\u2019s handwriting: \u201cEvery letter takes three steps back.\u201d'); }); P(240, 225, 70, () => S.solved.library ? say('The book is closed now.') : PUZ.cipher(), true); }
    if (id == 'tower') { P(240, 140, 90, () => S.solved.tower ? say('The clock ticks happily.') : PUZ.clock(), true); }
    if (id == 'vault') { P(240, 140, 100, () => S.solved.vault ? say('The Heart of the Arcade glows warmly.') : PUZ.slide(), true); }
    (CHECK[id] || []).forEach(c => L.push({x:c.x, y:c.y, r:c.r, fn:() => rdTry(sc, c), ring:false, ck:c}));   /* 44e; 45v: in a riddle hunt the press is a guess */
    // 39x: a secret is a little easier to hit with a finger (at least 20 wide each way; it was as small as 12)
    (SECRETS[id] || []).forEach(sec => P(sec.x, sec.y, Math.max(sec.r, 20), () => { if (S.secrets[id+':'+sec.id]) { const h2 = hunt && !rdCur() && !!hs(), n0 = hsN(); say(rd2Hit(sc, sec, [sec.t], true)); if (h2) { render(); if (hsN() > n0) sparkle(sec.x, sec.y); } return; }   /* 47q: in a hunt of the second book the press is a guess */
      const p0 = pinsNow(); hold = false; S.secrets[id+':'+sec.id] = 1; A.tone(520 + found()*40, .16, 'triangle', .06); later(() => A.sfx('coin'), 90);
      const got = pay('s_'+id+':'+sec.id, 60, 'SECRETS'); stat(api, 'secretsFound', found()); api.score(score());
      const ls = ['SECRET FOUND! ('+found()+' of '+N_SECRETS+')', sec.t+(got ? ' You get '+A.fmt(got)+' tickets.' : '')];
      if (foundIn(id) >= SECRETS[id].length) ls.push(stamped(id) ? 'That is every secret in '+sc.n+'. A new stamp for your Keeper\u2019s journal! Open "How to play" to see it.' : 'That is every secret in '+sc.n+'. Solve its puzzle too and you earn its stamp.');
      say(pinNews(p0, rd2Hit(sc, sec, ls, false))); save(); render(); sparkle(sec.x, sec.y); }, false, sec));
    return L; };
  let view = 0, layer = null;   // which scene you're looking at (you can go back to earlier ones to hunt secrets)
  const sparkle = (x, y) => { if (!fxOn() || !layer || !layer.animate) return; for (let i = 0; i < 9; i++) { const a = i/9*Math.PI*2, d = H('div', {style:{position:'absolute', left:x/480*100+'%', top:y/300*100+'%', width:'8px', height:'8px', margin:'-4px', borderRadius:'50%', background:i % 2 ? '#f3efe0' : '#e8b93c', border:'1.5px solid '+INK, pointerEvents:'none'}}); layer.append(d);
      try { d.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:'translate('+(Math.cos(a)*38).toFixed(0)+'px,'+(Math.sin(a)*38).toFixed(0)+'px) scale(.3)', opacity:0}], {duration:620, easing:'ease-out'}).onfinish = () => d.remove(); } catch (e) { d.remove(); } } };
  const flash = () => { if (!fxOn() || !stage.animate) return; const d = H('div', {style:{position:'absolute', inset:0, background:'#f0e2a0', pointerEvents:'none', opacity:0}}); stage.append(d); try { d.animate([{opacity:.55}, {opacity:0}], {duration:500}).onfinish = () => d.remove(); } catch (e) { d.remove(); } };
  /* 50h: 'Play the story again' locks the six places again, so the first press only asks (3 s). `againT` is the time the question ends; it is not saved. */
  let againT = 0, coatN = -1;
  const againOn = () => Date.now() < againT, againLook = b => { const on = againOn(); b.textContent = on ? 'Sure? '+(touchy ? 'Tap' : 'Press')+' again' : 'Play the story again'; b.style.background = on ? '#a3322a' : '#4a3a2c'; b.style.padding = on ? '6px 22px' : '6px 12px'; b.setAttribute('data-ask', on ? '1' : '0'); };
  const againBtn = () => wrap.querySelector('[data-gp=se-again]');
  const again = () => { if (!againOn()) { againT = Date.now() + 3000; const b = againBtn(); if (b) againLook(b); A.tone(330, .1, 'triangle', .04);
      say('Play the story again? The six places lock once more and you solve their puzzles again, from the attic on. Everything you have found and earned is kept: tickets, secrets, rounds, checklist, riddles and pins. '+(touchy ? 'Tap' : 'Press')+' the button again to start.');
      later(() => { if (!againOn()) { const b2 = againBtn(); if (b2) againLook(b2); } }, 3080); return false; }
    againT = 0; const keep = {paid:S.paid, secrets:S.secrets, loops:S.loops | 0}; if (isObj(S.r2)) keep.r2 = S.r2; if (isObj(S.ck)) keep.ck = S.ck; if (isObj(S.rd)) keep.rd = S.rd; if (isObj(S.rd2)) keep.rd2 = S.rd2; if (isObj(S.rd3)) keep.rd3 = S.rd3; S = {...fresh(), ...keep}; view = 0; save(); render(); story(); return true; };
  /* 50h THE KEEPER'S COAT: the earned pins, worn beside the name of the place. Read from pinsNow(), nothing stored. */
  const coat = () => { const pv = pinsNow(), n = pv.filter(Boolean).length; if (!n) { coatN = 0; return null; }
    const b = H('button', {'data-gp':'se-coat', 'data-n':String(n), 'aria-label':'Your keeper\u2019s pins: '+n+' of '+PINS.length+'. Open the card.', title:n+' of '+PINS.length+' keeper\u2019s pins', style:{display:'inline-flex', alignItems:'center', gap:'1px', background:'rgba(246,231,180,.13)', border:'2px solid '+INK, borderRadius:'999px', padding:'1px 6px', cursor:'pointer', flex:'none'}, onclick:e => { e.stopPropagation(); openCard(0); }});
    let last = null; PINS.forEach((pp, i) => { if (!pv[i]) return; const e = H('span', {'data-pin':pp.pic, style:{display:'inline-flex', width:'22px', height:'22px'}}); e.innerHTML = pinSvg(pp.pic, 22); b.append(e); last = e; });
    if (coatN >= 0 && n > coatN && fxOn() && last && last.animate) { try { b.setAttribute('data-pop', '1'); last.animate([{transform:'scale(.3) rotate(-25deg)'}, {transform:'scale(1.7) rotate(8deg)'}, {transform:'scale(1) rotate(0)'}], {duration:700, easing:'ease-out'}); } catch (e) {} }
    coatN = n; return b; };
  const render = () => { const sc = SCENES[Math.min(view, SCENES.length-1)];
    top.innerHTML = ''; top.append(H('div', {style:{fontWeight:800, color:C.gold, flex:'1 1 160px', display:'flex', alignItems:'center', gap:'6px'}}, pic('lens', 20), sc.n, coat()),
      H('div', {'data-gp':'se-count', style:{fontSize:'12px', opacity:.9, display:'flex', alignItems:'center', gap:'4px'}}, pic('star', 14), found()+'/'+N_SECRETS+' secrets', H('span', {style:{width:'6px'}}), pic('tick', 14), solvedN()+'/6 puzzles'),
      btn([pic('bulb', 16), 'Hint'], () => { if (S.solved[sc.id]) return say(secHint(sc)); const k = Math.min(sc.hint.length-1, S.hints[sc.id]||0); S.hints[sc.id] = k+1; save(); say('Hint '+(k+1)+' of '+sc.hint.length+': '+sc.hint[k]); }, C.gold, '#2a1d12', 'se-hint'),
      btn([pic('map', 16), 'Places'], () => { const box = H('div', {style:{display:'flex', flexDirection:'column', gap:'6px'}}); SCENES.forEach((s2, i) => { const ok = i <= S.ch; box.append(btn([pic(ok ? PLACE_PIC[s2.id] : 'lock', 16), (i+1)+'. '+s2.n, S.solved[s2.id] ? pic('tick', 14) : null, H('span', {style:{opacity:.8, fontWeight:400}}, ok ? foundIn(s2.id)+' of '+(SECRETS[s2.id]||[]).length+' secrets' : 'locked')], () => { if (!ok) return A.sfx('bad'); view = i; closeModal(); render(); story(); }, ok ? '#4a3a2c' : '#2a211a')); }); openModal('Juniper\u2019s map', box, null, 'map'); }, null, null, 'se-places'),
      btn('How to play', () => openCard(), null, null, 'se-help'));
    stage.innerHTML = ''; const pc = H('div'); pc.innerHTML = svg(DECOR[sc.id].b + DRAW[sc.id](S, fxOn()) + DECOR[sc.id].f + CHECK[sc.id].map(c => ckDraw(c, fxOn())).join(''), sc.sky); stage.append(pc);
    layer = H('div', {style:{position:'absolute', inset:0, overflow:'hidden'}}); stage.append(layer);
    spots(sc).forEach(s => { if (s.sec && S.secrets[sc.id+':'+s.sec.id]) { const m = H('div', {'data-gp':'se-mark', style:{position:'absolute', left:s.sec.x/480*100+'%', top:s.sec.y/300*100+'%', width:'16px', height:'16px', margin:'-18px 0 0 4px', pointerEvents:'none'}}); m.innerHTML = picSvg('star', 16); layer.append(m); }
      if (s.ck && ck()[sc.id+':'+s.ck.id]) { const m = H('div', {'data-gp':'se-ckmark', style:{position:'absolute', left:s.ck.x/480*100+'%', top:s.ck.y/300*100+'%', width:'14px', height:'14px', margin:'-'+Math.round(s.ck.r*.9 + 6)+'px 0 0 6px', pointerEvents:'none'}}); m.innerHTML = picSvg('tick', 14); layer.append(m); }
      layer.append(H('button', {'aria-label':'look', 'data-sec':s.sec ? s.sec.id : '', 'data-ck':s.ck ? s.ck.id : '', style:{position:'absolute', left:(s.x - s.r)/480*100+'%', top:(s.y - s.r)/300*100+'%', width:(s.r*2)/480*100+'%', height:(s.r*2)/300*100+'%', borderRadius:'50%', border: s.ring ? '2px dashed rgba(249,191,1,.7)' : 'none', background:'transparent', cursor:'pointer', padding:0}, onclick:() => { A.sfx('blip'); s.fn(); }})); });
    inv.innerHTML = ''; if (S.solved[sc.id] && view < S.ch && view < SCENES.length-1) inv.append(btn([pic('go', 14), 'Go to '+SCENES[view+1].n], () => { view++; closeModal(); render(); story(); }, C.lime, '#015640', 'se-go'));
    if (r2Open()) { const rb = btn([pic('seal', 16), 'Keeper\u2019s round', r2()[sc.id] ? pic('tick', 14) : null], () => PUZ[sc.puzzle](true), '#6b3a12', '#f6e7b4', 'se-r2'); rb.setAttribute('data-done', r2()[sc.id] ? '1' : '0'); inv.append(rb); }
    if (ckOpen(sc.id)) { const n = ckIn(sc.id), all = CHECK[sc.id].length, cb = btn([pic('page', 16), 'Checklist '+n+'/'+all, n >= all ? pic('tick', 14) : null], () => say(ckLine(sc)), '#2f5a44', '#f3efe0', 'se-ck'); cb.setAttribute('data-n', String(n)); inv.append(cb); }
    if (rdOpen()) { const n = rdN(), b2 = rd2Open(), n2 = rd2N(), b3 = rd3Open(), n3 = rd3N(), on = hunt && !!hq(), rb2 = btn([pic('riddle', 16), on ? 'Riddle hunt is on' : b3 ? 'Last page '+n3+'/'+RID3.length : b2 ? 'Second book '+n2+'/'+RID2.length : 'Riddles '+n+'/'+RID.length, (b3 ? n3 >= RID3.length : b2 ? n2 >= RID2.length : n >= RID.length) ? pic('tick', 14) : null], () => hunt && hq() ? say(rdLine()) : rdStart(), '#5a3a6a', '#f3efe0', 'se-rd'); rb2.setAttribute('data-n', String(n)); rb2.setAttribute('data-n2', String(n2)); rb2.setAttribute('data-n3', String(n3)); rb2.setAttribute('data-book', b3 ? '3' : b2 ? '2' : '1'); rb2.setAttribute('data-hunt', on ? '1' : '0'); inv.append(rb2); }
    { const rq = hunt ? hq() : null, bk2 = !!rq && !rdCur(); rbar.innerHTML = ''; rbar.style.display = rq ? 'flex' : 'none'; rbar.setAttribute('data-on', rq ? '1' : '0'); const bk3 = bk2 && !rd2Cur(); rbar.setAttribute('data-book', bk3 ? '3' : bk2 ? '2' : '1');
      if (rq) rbar.append(H('div', {style:{flex:'1 1 220px', minWidth:0}}, H('div', {style:{fontWeight:800, fontSize:'12px', color:'#6b3a12', display:'flex', alignItems:'center', gap:'5px'}}, pic('riddle', 16), bk3 ? 'LAST PAGE: RIDDLE '+(rd3N()+1)+' OF '+RID3.length : bk2 ? 'SECOND BOOK: RIDDLE '+(rd2N()+1)+' OF '+RID2.length : 'RIDDLE '+(rdN()+1)+' OF '+RID.length),
          H('div', {'data-gp':'se-rdq', style:{fontSize:'14px', lineHeight:'1.35', fontStyle:'italic'}}, '\u201c'+rq.q+'\u201d')),
        btn('Which place?', () => { const pi = SCENES.findIndex(s2 => s2.id == rq.p); say('Juniper whispers: \u201cTry '+SCENES[pi].n+'.\u201d'+(pi > S.ch ? ' That place is still locked in this story: solve the puzzles on the way to open it.' : '')); }, '#e2d6b4', '#2a1d12', 'se-rdhint'), btn('Stop', rdStop, '#4a3a2c', '#fff', 'se-rdstop')); [...rbar.querySelectorAll('button')].forEach(b2 => { b2.style.minHeight = touchy ? '42px' : '32px'; }); }
    inv.append(H('b', {style:{color:C.gold}}, 'Bag:')); if (!S.items.length) inv.append(H('span', {style:{opacity:.6}}, 'empty'));
    S.items.forEach(k => inv.append(H('span', {style:{background:'rgba(255,255,255,.12)', borderRadius:'999px', padding:'4px 10px', display:'inline-flex', alignItems:'center', gap:'5px'}}, pic(ITEM_PIC[k], 16), ITEMS[k])));
    if (S.done) { const ab = btn('Play the story again', again, null, null, 'se-again'); againLook(ab); inv.append(ab); }   /* 50h: asks first */
    if (touchy) [...inv.querySelectorAll('button'), ...top.querySelectorAll('button')].forEach(b2 => { b2.style.minHeight = '42px'; });   /* 47q: on a phone the arcade draws the game smaller, and these were about 22 px tall there */
  };
  // ---------------- 39x: How to play + the Keeper's journal ----------------
  const closeCard = () => { if (card) card.remove(); card = null; };
  let cardTab = 0;
  const openCard = tab => { closeCard(); cardTab = tab === 1 ? 1 : tab === 2 ? 2 : tab === 3 ? 3 : 0; const line = t => H('div', {style:{fontSize:'13px', lineHeight:'1.45', margin:'3px 0'}}, t), head = t => H('div', {style:{fontWeight:800, fontSize:'15px', margin:'10px 0 4px', color:'#6b3a12'}}, t);
    const stamp = (id, on) => { const e = H('div', {'data-gp':'se-stamp', 'data-on':on ? '1' : '0', style:{flex:'none', width:'46px', height:'46px', opacity:on ? 1 : .32, filter:on ? 'none' : 'grayscale(1)'}}); e.innerHTML = '<svg viewBox="0 0 48 48" width="46" height="46"><circle cx="24" cy="24" r="21" fill="#f6e7b4" stroke="'+INK+'" stroke-width="3"/><circle cx="24" cy="24" r="16.5" fill="none" stroke="#b9892b" stroke-width="2" stroke-dasharray="3 3"/><g transform="translate(12 12)">'+gI(PIC[PLACE_PIC[id]])+'</g></svg>'; return e; };
    const places = H('div', {style:{display:'flex', flexDirection:'column', gap:'6px'}});
    SCENES.forEach((s2, i) => { const open = i <= S.ch, n = foundIn(s2.id), all = (SECRETS[s2.id] || []).length, ever = !!S.paid['p_'+s2.id];
      const body = H('div', {style:{flex:'1 1 0', minWidth:0}}, H('div', {style:{fontWeight:800, fontSize:'13px'}}, (i+1)+'. '+(open ? s2.n : 'A place you have not reached yet')),
        H('div', {style:{fontSize:'12px', opacity:.85}}, (ever ? 'Puzzle solved. ' : 'Puzzle not solved yet. ')+n+' of '+all+' secrets found.'+(stamped(s2.id) ? ' Stamp earned!' : '')));
      (SECRETS[s2.id] || []).forEach(x => { if (S.secrets[s2.id+':'+x.id]) body.append(H('div', {'data-gp':'se-note', style:{fontSize:'12px', margin:'3px 0 0', paddingLeft:'8px', borderLeft:'3px solid #b9892b'}}, x.t)); });
      places.append(H('div', {'data-gp':'se-place', style:{display:'flex', gap:'8px', alignItems:'flex-start', background:'rgba(107,58,18,.09)', borderRadius:'10px', padding:'7px 8px', textAlign:'left'}}, stamp(s2.id, stamped(s2.id)), body)); });
    const st = stamps(), tabB = (i, t) => { const on = cardTab == i, b2 = btn(t, () => { const had = !!card && card.contains(document.activeElement); openCard(i); if (had && card) { const nb = card.querySelector('[data-gp=se-tab'+i+']'); if (nb) nb.focus(); } }, on ? '#6b3a12' : '#e2d6b4', on ? '#f6e7b4' : '#2a1d12', 'se-tab'+i); b2.setAttribute('data-on', on ? '1' : '0'); return b2; };
    const tabs = H('div', {style:{display:'flex', gap:'6px', margin:'8px 0 6px', flexWrap:'wrap'}}, tabB(0, 'How to play'), tabB(1, 'Keeper\u2019s Rounds'), tabB(2, 'Checklist'), tabB(3, 'Riddles'));
    const ok = H('div', {style:{textAlign:'center', marginTop:'10px'}}, btn('Got it', closeCard, C.gold, '#2a1d12', 'se-ok'));
    const shell = (...kids) => H('div', {'data-gp':'se-card', 'data-tab':String(cardTab), style:{position:'absolute', inset:0, zIndex:6, background:'#f3efe0', color:'#2a1d12', overflowY:'auto', padding:'12px 14px 14px', boxSizing:'border-box', textAlign:'left'}}, ...kids);
    if (cardTab == 1) { const open = r2Open(), n = r2N(), jun = H('div', {'data-gp':'se-jun', style:{flex:'none', width:'64px', height:'64px'}}); jun.innerHTML = '<svg viewBox="0 0 48 48" width="64" height="64"><circle cx="24" cy="24" r="22.5" fill="#f6e7b4" stroke="'+INK+'" stroke-width="2"/>'+gI(JUNIPER)+'</svg>';
      const seal = on => { const e = H('div', {'data-gp':'se-seal', 'data-on':on ? '1' : '0', style:{flex:'none', width:'40px', height:'40px', opacity:on ? 1 : .3, filter:on ? 'none' : 'grayscale(1)'}}); e.innerHTML = '<svg viewBox="0 0 24 24" width="40" height="40">'+gI(PIC.seal)+'</svg>'; return e; };
      const rows = H('div', {style:{display:'flex', flexDirection:'column', gap:'6px'}});
      SCENES.forEach((s2, i) => { const done = !!r2()[s2.id]; rows.append(H('div', {'data-gp':'se-r2row', style:{display:'flex', gap:'8px', alignItems:'center', background:'rgba(107,58,18,.09)', borderRadius:'10px', padding:'6px 8px'}}, seal(done),
        H('div', {style:{flex:'1 1 0', minWidth:0}}, H('div', {style:{fontWeight:800, fontSize:'13px'}}, (i+1)+'. '+R2[s2.id].n), H('div', {style:{fontSize:'12px', opacity:.85}}, s2.n+'. '+(done ? 'Done: gold seal earned.' : open ? 'Not done yet.' : 'Locked.'))),
        open ? btn(done ? 'Again' : 'Try it', () => { closeCard(); PUZ[s2.puzzle](true); }, done ? '#4a3a2c' : C.gold, done ? '#fff' : '#2a1d12', 'se-r2try') : pic('lock', 20))); });
      card = shell(H('div', {style:{fontWeight:800, fontSize:'19px', display:'flex', alignItems:'center', gap:'8px'}}, pic('seal', 22), 'Keeper\u2019s Rounds'), tabs,
        H('div', {style:{display:'flex', gap:'10px', alignItems:'center'}}, jun, H('div', {style:{flex:'1 1 0', minWidth:0}}, line('Juniper: \u201cA keeper checks every lock twice. I have set a second, harder riddle in every place.\u201d'))),
        line('A round is the puzzle of a place again, but harder: four numbers, seven notes, a bigger cave, a new code, a mirror clock and a picture with no numbers.'),
        line('Rounds are for the gold seals only. They pay no tickets and do not change your score, your story or your bag. "Help me" works in a round too.'),
        line('Open a round with the "Keeper\u2019s round" button under the picture, or with a button in this list.'),
        open ? null : H('div', {'data-gp':'se-r2lock', style:{fontSize:'13px', fontWeight:800, margin:'6px 0', display:'flex', gap:'6px', alignItems:'center'}}, pic('lock', 18), 'Finish the story once to open the Keeper\u2019s Rounds.'),
        H('div', {'data-gp':'se-r2sum', style:{fontSize:'13px', margin:'6px 0'}}, n+' of 6 rounds done.'+(n >= 6 ? ' You are the Head Keeper!' : '')), rows, ok); wrap.append(card); return; }
    if (cardTab == 2) { const n = ckN(), rows = H('div', {style:{display:'flex', flexDirection:'column', gap:'6px'}});
      SCENES.forEach((s2, i) => { const open = ckOpen(s2.id), all = CHECK[s2.id], chips = H('div', {style:{display:'flex', gap:'4px 6px', flexWrap:'wrap', marginTop:'3px'}});
        if (open) all.forEach(c => { const on = !!ck()[s2.id+':'+c.id]; const ch = H('span', {'data-gp':'se-ckitem', 'data-on':on ? '1' : '0', style:{fontSize:'12px', display:'inline-flex', alignItems:'center', gap:'4px', background:on ? '#d9e8c4' : '#e2d6b4', border:'1.5px solid '+INK, borderRadius:'999px', padding:'2px 8px 2px 5px'}}, on ? pic('tick', 13) : H('span', {style:{width:'11px', height:'11px', borderRadius:'50%', border:'1.5px solid '+INK, boxSizing:'border-box', background:'#f3efe0', flex:'none'}}), c.n); chips.append(ch); });
        rows.append(H('div', {'data-gp':'se-ckrow', style:{display:'flex', gap:'8px', alignItems:'flex-start', background:'rgba(107,58,18,.09)', borderRadius:'10px', padding:'6px 8px'}}, open ? pic(PLACE_PIC[s2.id], 22) : pic('lock', 22),
          H('div', {style:{flex:'1 1 0', minWidth:0}}, H('div', {style:{fontWeight:800, fontSize:'13px'}}, (i+1)+'. '+(i <= S.ch || open ? s2.n : 'A place you have not reached yet')+(open ? ': '+ckIn(s2.id)+' of '+all.length : '')), open ? chips : H('div', {style:{fontSize:'12px', opacity:.85}}, 'Opens when the puzzle of this place is solved.')))); });
      card = shell(H('div', {style:{fontWeight:800, fontSize:'19px', display:'flex', alignItems:'center', gap:'8px'}}, pic('page', 22), 'Juniper\u2019s checklist'), tabs,
        line('Juniper: \u201cA keeper knows every corner of the arcade. Here is my list. Tick it off for me, will you?\u201d'),
        line('When the puzzle of a place is solved, its list opens: four things to find in the picture. The Checklist button under the picture names the ones still missing. '+TAP+' a thing in the picture to tick it off.'),
        line('The checklist is for looking closely, nothing more. It pays no tickets and does not change your score, your story or your secrets.'),
        H('div', {'data-gp':'se-cksum', style:{fontSize:'13px', fontWeight:800, margin:'6px 0'}}, n+' of '+N_CK+' ticked off.'+(n >= N_CK ? ' The whole list is done!' : '')), rows, ok); wrap.append(card); return; }
    if (cardTab == 3) { const open = rdOpen(), n = rdN(), cur = rdCur(), rows = H('div', {style:{display:'flex', flexDirection:'column', gap:'6px'}});
      const open2 = rd2Open(), n2 = rd2N(), cur2 = rd2Cur(), rows2 = H('div', {style:{display:'flex', flexDirection:'column', gap:'6px'}});   /* 47q */
      RID2.forEach((q, i) => { const done = !!rd2()[q.p+':'+q.s], isCur = open2 && cur2 === q, sc2 = SCENES.find(s2 => s2.id == q.p);
        rows2.append(H('div', {'data-gp':'se-rd2row', 'data-on':done ? '1' : '0', 'data-cur':isCur ? '1' : '0', style:{display:'flex', gap:'8px', alignItems:'flex-start', background:'rgba(107,58,18,.09)', borderRadius:'10px', padding:'6px 8px', opacity:done || isCur ? 1 : .6}}, pic(done ? 'tick' : isCur ? 'riddle' : 'lock', 20),
          H('div', {style:{flex:'1 1 0', minWidth:0}}, H('div', {style:{fontSize:'13px', fontStyle:done || isCur ? 'italic' : 'normal'}}, (i+1)+'. '+(done || isCur ? '\u201c'+q.q+'\u201d' : 'A riddle you have not reached yet.')), done ? H('div', {style:{fontSize:'12px', fontWeight:800}}, 'Answer: '+q.n+', in '+sc2.n+'.') : null))); });
      const open3 = rd3Open(), n3 = rd3N(), cur3 = rd3Cur(), rows3 = H('div', {style:{display:'flex', flexDirection:'column', gap:'6px'}});   /* 50h */
      RID3.forEach((q, i) => { const done = !!rd3()[q.p+':'+q.s], isCur = open3 && cur3 === q, sc2 = SCENES.find(s2 => s2.id == q.p);
        rows3.append(H('div', {'data-gp':'se-rd3row', 'data-on':done ? '1' : '0', 'data-cur':isCur ? '1' : '0', style:{display:'flex', gap:'8px', alignItems:'flex-start', background:'rgba(107,58,18,.09)', borderRadius:'10px', padding:'6px 8px', opacity:done || isCur ? 1 : .6}}, pic(done ? 'tick' : isCur ? 'riddle' : 'lock', 20),
          H('div', {style:{flex:'1 1 0', minWidth:0}}, H('div', {style:{fontSize:'13px', fontStyle:done || isCur ? 'italic' : 'normal'}}, (i+1)+'. '+(done || isCur ? '\u201c'+q.q+'\u201d' : 'A riddle you have not reached yet.')), done ? H('div', {style:{fontSize:'12px', fontWeight:800}}, 'Answer: '+q.n+', in '+sc2.n+'.') : null))); });
      const sOn = n3 >= RID3.length;
      const pOn = n2 >= RID2.length, paint = H('div', {'data-gp':'se-paint', 'data-on':pOn ? '1' : '0', style:{maxWidth:'360px', margin:'0 auto', position:'relative'}});
      paint.innerHTML = '<svg viewBox="0 0 240 150" style="display:block;width:100%;height:auto;'+(pOn ? '' : 'filter:grayscale(1) blur(5px);opacity:.45')+'"><g stroke="'+INK+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+PAINT+(pOn && sOn ? SIGN : '')+'</g></svg>'; paint.setAttribute('data-sign', pOn && sOn ? '1' : '0');
      if (!pOn) paint.append(H('div', {style:{position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center'}}, pic('lock', 34)));
      RID.forEach((q, i) => { const done = !!rd()[q.p+':'+q.c], isCur = open && cur === q, th = CHECK[q.p].find(c => c.id == q.c), sc2 = SCENES.find(s2 => s2.id == q.p);
        rows.append(H('div', {'data-gp':'se-rdrow', 'data-on':done ? '1' : '0', 'data-cur':isCur ? '1' : '0', style:{display:'flex', gap:'8px', alignItems:'flex-start', background:'rgba(107,58,18,.09)', borderRadius:'10px', padding:'6px 8px', opacity:done || isCur ? 1 : .6}}, pic(done ? 'tick' : isCur ? 'riddle' : 'lock', 20),
          H('div', {style:{flex:'1 1 0', minWidth:0}}, H('div', {style:{fontSize:'13px', fontStyle:done || isCur ? 'italic' : 'normal'}}, (i+1)+'. '+(done || isCur ? '\u201c'+q.q+'\u201d' : 'A riddle you have not reached yet.')), done ? H('div', {style:{fontSize:'12px', fontWeight:800}}, 'Answer: '+th.n+', in '+sc2.n+'.') : null))); });
      card = shell(H('div', {style:{fontWeight:800, fontSize:'19px', display:'flex', alignItems:'center', gap:'8px'}}, pic('riddle', 22), 'Juniper\u2019s riddles'), tabs,
        line('Juniper: \u201cI have twelve riddles for you. Each one means a thing you can see in one of the six places.\u201d'),
        line('Start the hunt and read the riddle. Walk to the right place with the Places button and '+tap+' the thing the riddle means. A wrong guess costs nothing, and "Which place?" tells you where to look.'),
        line('Riddles are for the fun of it and for the Riddle pin. They pay no tickets and do not change your score, your story or your secrets.'),
        open ? null : H('div', {'data-gp':'se-rdlock', style:{fontSize:'13px', fontWeight:800, margin:'6px 0', display:'flex', gap:'6px', alignItems:'center'}}, pic('lock', 18), 'Finish the story once to open Juniper\u2019s riddles.'),
        H('div', {'data-gp':'se-rdsum', style:{fontSize:'13px', fontWeight:800, margin:'6px 0'}}, n+' of '+RID.length+' riddles solved.'+(n >= RID.length ? ' Riddle pin earned!' : '')),
        open && hq() ? H('div', {style:{margin:'0 0 8px'}}, btn([pic('riddle', 16), hunt ? 'Go on with the hunt' : !cur ? (open3 ? (n3 ? 'Go on with the last page' : 'Start the last page') : n2 ? 'Go on with the second book' : 'Start the second book') : n ? 'Go on with riddle '+(n+1) : 'Start the riddle hunt'], () => { closeCard(); rdStart(); }, C.gold, '#2a1d12', 'se-rdgo')) : null,
        rows, head('The second riddle book'),
        line('Juniper: \u201cTwelve more, and these are harder to see. Every one of them means a hidden secret.\u201d'),
        line('The second book opens when the first twelve riddles are solved. A secret you had not found yet still counts as found, and pays its tickets once, as always. The riddles themselves pay nothing.'),
        open2 ? null : H('div', {'data-gp':'se-rd2lock', style:{fontSize:'13px', fontWeight:800, margin:'6px 0', display:'flex', gap:'6px', alignItems:'center'}}, pic('lock', 18), 'Solve the first twelve riddles to open the second book.'),
        H('div', {'data-gp':'se-rd2sum', style:{fontSize:'13px', fontWeight:800, margin:'6px 0'}}, n2+' of '+RID2.length+' riddles of the second book solved.'+(n2 >= RID2.length ? ' Juniper has painted you a picture!' : '')),
        rows2, head('The last page'),
        line('Juniper: \u201cThree secrets had no riddle yet. I wrote them on the last page of the book.\u201d It opens when the second book is solved, and works the same way.'),
        H('div', {'data-gp':'se-rd3sum', style:{fontSize:'13px', fontWeight:800, margin:'6px 0', display:'flex', gap:'6px', alignItems:'center'}}, open3 ? null : pic('lock', 18), open3 ? n3+' of '+RID3.length+' riddles of the last page solved.'+(sOn ? ' Juniper has signed her painting!' : '') : 'Solve the second book to open the last page.'),
        rows3, head('Juniper\u2019s painting'), paint,
        H('div', {style:{fontSize:'12px', opacity:.85, margin:'4px 0 0', textAlign:'center'}}, n2 >= RID2.length ? 'Juniper, the Wilderland tree, the Heart of the Arcade, and a small friend from the attic.'+(sOn ? ' Signed by the painter, with three gold stars.' : ' Solve the last page and Juniper signs it.') : 'Juniper is still painting. Solve the second book to see her picture.'),
        ok); wrap.append(card); return; }
    const pv = pinsNow(), pinEl = (pp, on) => { const ic = H('div', {style:{flex:'none', width:'38px', height:'38px', opacity:on ? 1 : .32, filter:on ? 'none' : 'grayscale(1)'}}); ic.innerHTML = pinSvg(pp.pic, 38);
      return H('div', {'data-gp':'se-pin', 'data-on':on ? '1' : '0', style:{flex:'1 1 40%', minWidth:'112px', display:'flex', gap:'6px', alignItems:'center', background:'rgba(107,58,18,.09)', borderRadius:'10px', padding:'5px 7px'}}, ic, H('div', {style:{minWidth:0}}, H('div', {style:{fontWeight:800, fontSize:'12px'}}, pp.n), H('div', {style:{fontSize:'11px', opacity:.85}}, on ? 'Earned' : pp.how))); };
    card = shell(
      H('div', {style:{fontWeight:800, fontSize:'19px', display:'flex', alignItems:'center', gap:'8px'}}, pic('lens', 22), 'How to play'), tabs,
      line('Juniper, the keeper of the arcade, has vanished. Follow her trail through six places.'),
      line(TAP+' things in the picture to look at them. The dashed circle is the puzzle of the place. Solve it to open the next place.'),
      line('Every place also hides two or three secrets: tiny things in the picture, with no circle around them. A found secret gets a small gold star. There are '+N_SECRETS+' in all.'),
      line('Stuck? The Hint button gives up to three hints for the place. Once its puzzle is solved, Hint says roughly where a secret is still hiding. Inside a puzzle, "Help me" does one step for you. Nothing is timed and hints cost nothing.'),
      line('Places lets you walk back to any place you have opened. Your story is saved all the time. Every puzzle and secret pays tickets once.'),
      line('Juniper\u2019s checklist: a solved place also gets a Checklist button under the picture, with four things to find there (see the Checklist page). It pays no tickets.'),
      line('Juniper\u2019s riddles: when the story is finished, a Riddles button under the picture starts a riddle hunt (see the Riddles page). It pays no tickets. When all twelve are solved a second book opens: its riddles mean hidden secrets. After that book comes a last page with three riddles more.'),
      line(touchy ? 'Tap the text to read on.' : 'Space or Enter reads on. H opens and closes this card. Tab walks its buttons. Escape closes a puzzle or this card.'),
      head('Keeper\u2019s pins'),
      H('div', {'data-gp':'se-pinsum', style:{fontSize:'13px', margin:'0 0 6px'}}, pv.filter(Boolean).length+' of 4 pins for your keeper\u2019s coat.'+(pv.every(Boolean) ? ' You are the Head Keeper!' : '')+' Earned pins are worn beside the name of the place, at the top.'),
      H('div', {'data-gp':'se-pins', 'data-n':String(pv.filter(Boolean).length), style:{display:'flex', gap:'6px', flexWrap:'wrap'}}, PINS.map((pp, i) => pinEl(pp, pv[i]))),
      head('Keeper\u2019s journal'),
      H('div', {'data-gp':'se-sum', style:{fontSize:'13px', margin:'0 0 6px'}}, st+' of 6 stamps. A place gives its stamp when its puzzle is solved and all its secrets are found.'+(st >= 6 ? ' You have them all: a true Keeper!' : '')+((S.loops | 0) > 0 ? ' Story finished again '+(S.loops | 0)+' time'+((S.loops | 0) == 1 ? '' : 's')+'.' : '')),
      places, ok); wrap.append(card); };
  const story = () => { const sc = SCENES[Math.min(view, SCENES.length-1)]; if (!S.intro[sc.id]) { S.intro[sc.id] = 1; save(); say(sc.intro); } else if (!lines.length) nextLine(); };
  view = Math.min(S.ch, SCENES.length-1); render(); story(); api.score(score());
  if (S.solved.vault && !S.done) finale();   // 39x: a story whose ending was lost (see `must`) gets its ending when the game is opened
  /* 39x KEYS: Escape closes the card or a puzzle first (it used to close the whole game with the puzzle), Space / Enter read on only when no puzzle or card is open, a held key is one press, and a key on a focused button is left to the button. */
  const kd = e => { if (!alive) return; const k = e.key, tg = e.target && e.target.tagName; if (tg == 'INPUT' || tg == 'TEXTAREA' || tg == 'SELECT') return; /* 45v: Tab used to leave the card or a puzzle for the page behind it; it now walks the buttons of whichever is open, round and round */
    if (k == 'Tab' && (card || modal) && !e.ctrlKey && !e.metaKey && !e.altKey) { const bs = [...(card || modal).querySelectorAll('button')].filter(x => !x.disabled && x.getClientRects().length); if (!bs.length) return;
      const i = bs.indexOf(document.activeElement), j = e.shiftKey ? (i <= 0 ? bs.length-1 : i-1) : (i < 0 || i >= bs.length-1 ? 0 : i+1); e.preventDefault(); e.stopPropagation(); bs[j].focus(); return; }
    const isH = (k == 'h' || k == 'H') && !e.ctrlKey && !e.metaKey && !e.altKey; if (k != 'Escape' && k != 'Enter' && k != ' ' && !isH) return;
    if (isH) { if (modal || e.repeat) return; e.preventDefault(); e.stopPropagation(); if (card) closeCard(); else openCard(hunt && hq() ? 3 : 0); return; }   /* 44e: H is a key inside this game only */
    if (card) { if (k != 'Escape' && tg == 'BUTTON' && card.contains(e.target)) return;   /* 42c: Enter or Space on a focused tab or button of the card presses that button */
      e.preventDefault(); e.stopPropagation(); if (!e.repeat) closeCard(); return; }
    if (modal) { if (k == 'Escape') { e.preventDefault(); e.stopPropagation(); closeModal(); } return; }
    if (k == 'Escape') return; if (tg == 'BUTTON' && wrap.contains(e.target)) return; e.preventDefault(); if (!e.repeat && (lines.length || onDone || showing)) nextLine(); };
  document.addEventListener('keydown', kd, true);
  A._secrets = {get: () => JSON.parse(JSON.stringify(S)), solve, SCENES, SECRETS, N_SECRETS, view: i => { view = i; render(); }, help: openCard, puz: (id, hard) => PUZ[SCENES.find(s => s.id == id).puzzle](!!hard), solve2, R2, CHECK, RID, RID2, RID3, PINS, rdStart, rdStop, st: () => ({rd3:rd3N(), rd3Open:rd3Open(), cur3:rd3Cur() ? rd3Cur().p+':'+rd3Cur().s : '', rd2:rd2N(), rd2Open:rd2Open(), cur2:rd2Cur() ? rd2Cur().p+':'+rd2Cur().s : '', rd:rdN(), rdOpen:rdOpen(), hunt, cur:rdCur() ? rdCur().p+':'+rdCur().c : '', pins:pinsNow(), again:againOn(), coatN, showing, r2:r2N(), r2Open:r2Open(), tab:cardTab, ck:ckN(), ckOpen:SCENES.filter(s2 => ckOpen(s2.id)).length, N_CK, modal:!!modal, card:!!card, lines:lines.length, view, hold, stamps:stamps(), talk:talk.textContent})};
  return () => { save(); alive = false; document.removeEventListener('keydown', kd, true); closeModal(); closeCard(); A._secrets = null; };
}});
})();
