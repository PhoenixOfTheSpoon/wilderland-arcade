// THE WILDS · areas (the-wilds-areas.js, part W1, build 25f). Plan: specs/the-wilds.md. A separate world: nothing from Wilderland appears here.
// An area is data. view: 'flat' (a street seen from the side, no gravity, 3 lanes), 'side' (gravity, platforms), 'top' (seen from above; W2).
// Game pixels: one screen is 480 x 270. Gates join areas: {id, x, y, to:[area, gate], label}. fires = campfires (save, heal, refill the flask).
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {};
  const LANES = [176, 204, 232];   // the three lanes of a FLAT area (y of the feet)
  const AREAS = {
    halt:{n:'Cinder Halt', view:'flat', w:1920, h:270, tune:'wilds_halt', sky:['#6f6a66', '#a9937c'],
      gates:[{id:'east', x:1890, lane:1, to:['road', 'west'], label:'The Sunk Road'}, {id:'west', x:24, lane:1, to:['lot', 'east'], label:'The Back Lot'}],   // 25l (Jonah): the mage is BEHIND you, not ahead
      fires:[{id:'halt', x:300, lane:0}],
      spawn:{x:240, lane:1},
      people:[{id:'oda', n:'Oda Venn', x:380, lane:0, look:'oda'}, {id:'holt', n:'Sergeant Holt', x:820, lane:0, look:'warrior'}, {id:'wren', n:'Wren', x:980, lane:2, look:'archer'}, {id:'marrow', n:'Big Marrow', x:1140, lane:0, look:'tank'}, {id:'dog', n:'The dog', x:560, lane:2, look:'dog'}],
      foes:[]},
    // BEHIND THE HALT (25l, Jonah: 'when you go back theres a place and a room and a cat and the cat is wizard thats mage dude'). A back lot, a door, a room, a cat in a hat.
    lot:{n:'The Back Lot', view:'flat', w:960, h:270, tune:'wilds_halt', sky:['#66625f', '#9c8a76'], gates:[{id:'east', x:930, lane:1, to:['halt', 'west'], label:'Cinder Halt'}, {id:'door', x:210, lane:0, door:1, to:['room', 'door'], label:'A door'}], fires:[], spawn:{x:880, lane:1}, people:[], foes:[]},
    room:{n:'A Room', view:'flat', inside:1, w:480, h:270, tune:'wilds_halt', sky:['#3d3631', '#5a4c40'], gates:[{id:'door', x:60, lane:1, door:1, to:['lot', 'door'], label:'The Back Lot'}], fires:[], spawn:{x:110, lane:1}, people:[{id:'dude', n:'A cat in a hat', x:330, lane:1, look:'cat'}], foes:[]},
    // THE SUNK ROAD: a fallen viaduct. 9 screens wide, 2 high. Solid blocks (s), one-way planks (o), moving planks (m), campfires, a pit under everything.
    road:{n:'The Sunk Road', view:'side', w:4320, h:540, tune:'wilds_road', sky:['#5d5f66', '#9a8a78'],
      gates:[{id:'west', x:24, y:440, to:['halt', 'east'], label:'Cinder Halt'}, {id:'east', x:4290, y:300, to:['flats', 'west'], label:'Saltgrass Flats'}],
      fires:[{id:'road1', x:1500, y:440}, {id:'road2', x:3020, y:360}],
      spawn:{x:60, y:440},
      solids:[[0, 440, 520, 100], [600, 440, 300, 100], [980, 400, 200, 140], [1260, 440, 520, 100], [1860, 440, 160, 100], [2400, 440, 260, 100], [2740, 360, 420, 180], [3240, 420, 180, 120], [3760, 300, 560, 240],
        [1040, 250, 120, 14], [2060, 190, 150, 14]],
      planks:[[700, 380, 90], [1320, 370, 80], [1440, 310, 80], [1560, 250, 90], [1960, 300, 70], [2480, 370, 80], [2580, 300, 80], [3300, 340, 70], [3460, 330, 70], [3600, 300, 90], [1190, 330, 60]],
      movers:[{x:2060, y:420, w:80, ax:1, ay:0, d:240, per:5}, {x:3440, y:420, w:70, ax:0, ay:1, d:-110, per:4}, {x:1700, y:250, w:70, ax:1, ay:0, d:260, per:6}],
      people:[],   // (until 25l the mage teacher sat on the high ledge here; Jonah moved him behind the Halt)
      foes:[['husk', 700, 440], ['husk', 1380, 440], ['moth', 1100, 330], ['hound', 1640, 440], ['husk', 2500, 440], ['moth', 2300, 300], ['hound', 2900, 360], ['moth', 3350, 280], ['husk', 3900, 300], ['hound', 4100, 300], ['crab', 1500, 440], ['thief', 2540, 440], ['crow', 3000, 260], ['crab', 3850, 300]]}};
  // SALTGRASS FLATS (W2, 25n): TOP view, 3 x 3 screens of open marsh. You move in every direction; enemies come from all sides. solids = rocks and ruin walls (x, y, w, h).
  // The dog (Jonah): he turns up at a random one of his spots, and trots off to another after every talk. Talk to him 12 times and he teaches you something.
  AREAS.flats = {n:'Saltgrass Flats', view:'top', w:1440, h:810, tune:'wilds_road', sky:['#8f8a72', '#b9ae8e'],
    gates:[{id:'west', x:24, y:405, to:['road', 'east'], label:'The Sunk Road'}, {id:'east', x:1410, y:405, to:['mill', 'west'], label:'The Hollow Mill'}],
    fires:[{id:'flats1', x:150, y:330}, {id:'flats2', x:1180, y:560}], spawn:{x:70, y:405},
    solids:[[260, 180, 70, 40], [300, 220, 30, 60], [520, 90, 120, 26], [520, 116, 26, 90], [614, 116, 26, 50], [760, 300, 60, 50], [430, 470, 90, 34], [470, 504, 40, 50], [900, 120, 44, 44], [1010, 620, 130, 26], [1010, 646, 26, 80], [1114, 646, 26, 44], [640, 650, 56, 44], [1240, 250, 60, 60], [200, 640, 50, 40], [860, 470, 40, 40]],
    pools:[[340, 330, 110, 60], [680, 180, 90, 50], [940, 330, 150, 70], [300, 720, 120, 50], [1180, 100, 110, 60], [720, 520, 100, 50]],
    people:[{id:'trader', n:'The Salt Trader', x:300, y:330, look:'trader'},   /* 26m (Jonah): a shop in the Flats; sells the Piercing Point */
      {id:'saltdog', n:'A dog', x:420, y:260, look:'dog', roam:[[420, 260], [700, 120], [880, 560], [1130, 380], [560, 700], [1300, 700], [1000, 220], [240, 520], [760, 420]]}],
    foes:[['husk', 420, 400], ['husk', 600, 300], ['moth', 700, 500], ['hound', 880, 250], ['husk', 980, 500], ['moth', 1100, 200], ['hound', 600, 600], ['husk', 1250, 420], ['moth', 350, 620], ['hound', 1200, 680], ['husk', 820, 700], ['moth', 1320, 150], ['crab', 520, 380], ['crab', 1080, 470], ['crow', 900, 640], ['thief', 660, 240], ['thief', 1300, 560], ['crow', 300, 150]]};
  // THE HOLLOW MILL (25o): the STEP view (the-wilds-grid.js). One square at a time; the mill moves when you do. gx, gy are squares; ax, ay say which side of a sign you arrive on.
  AREAS.mill = {n:'The Hollow Mill', view:'grid', w:960, h:540, tune:'wilds_road', sky:['#3d3631', '#5a4c40'], start:[2, 1], spawn:{x:0, y:0},
    map:["################################", "#.....#......#.........#.......#", "#.....#......#...##....#.......#", "#.....#......#...##........##..#", "#.....##.##......##....#...##..#", "#..........#...........#.......#", "####.####..#..####.#####.......#", "#.......#..#..#........#.......#", "#.......#.....#........###.#####", "#..##...#######........#.......#", "#..##.........#........#.......#", "#.............#........#.......#", "#####.#####...####.#####...##..#", "#.........#......#.........##..#", "#.........#......#.............#", "#.........#......#.....#.......#", "#...............##.....#.......#", "################################"],
    gates:[{id:'west', gx:1, gy:1, ax:1, ay:0, to:['flats', 'east'], label:'Saltgrass Flats'}, {id:'east', gx:30, gy:16, ax:-1, ay:0, to:['yard', 'west'], label:'Greywater Yard'}],
    fires:[{id:'mill1', gx:3, gy:3}, {id:'mill2', gx:22, gy:14}], people:[],
    foes:[['husk', 9, 2], ['moth', 21, 3], ['hound', 26, 6], ['husk', 7, 7], ['husk', 18, 8], ['moth', 17, 10], ['hound', 10, 11], ['husk', 27, 10], ['husk', 13, 14], ['moth', 4, 16], ['husk', 29, 15], ['hound', 20, 13], ['crab', 20, 5], ['crow', 5, 10], ['crab', 26, 14]]};
  // GREYWATER YARD (25p): a street with lanes like the Halt, but it MOVES: once you step in, the screen rolls east by itself (run = px a second) and carts roll at you. Hop the low ones, change lane for the tall ones.
  AREAS.yard = {n:'Greywater Yard', view:'flat', run:0, cartsOn:1,   /* 25v (Jonah: 'greywater is too slow just make the player camera move it'): no more rolling by itself; you walk and the camera follows. Carts and enemies stay. */   /* 25t (Jonah: 'I can't move fast enough to the other side its boring'): was 46 */ w:3360, h:270, tune:'wilds_road', sky:['#566068', '#8a8f8a'], gates:[{id:'west', x:24, lane:1, to:['mill', 'east'], label:'The Hollow Mill'}, {id:'east', x:3330, lane:1, to:['beacon', 'west'], label:'The Last Beacon'}], fires:[{id:'yard1', x:150, lane:0}, {id:'yard2', x:3200, lane:0}], spawn:{x:80, lane:1}, people:[], foes:[['husk', 760, 204], ['hound', 1120, 176], ['husk', 1500, 232], ['moth', 1820, 204], ['hound', 2200, 204], ['husk', 2560, 176], ['moth', 2860, 232], ['husk', 3000, 204], ['crab', 940, 232], ['thief', 1320, 204], ['crab', 2040, 176], ['thief', 2700, 232]]};   /* 25u (Jonah: 'theres no enemies'): the Yard has enemies now */
  // THE LAST BEACON (25w): Aurel, in three rooms and three views (the-wilds-boss.js). boss = the phase; bossAt = where he stands; bossStart = how far in you walk before he begins.
  AREAS.beacon = {n:'The Last Beacon: the courtyard', view:'top', boss:1, bossAt:[400, 150], bossStart:190, w:640, h:400, tune:'wilds_road', sky:['#3d3631', '#5a4c40'], gates:[{id:'west', x:24, y:330, to:['yard', 'east'], label:'Greywater Yard'}], fires:[{id:'beacon1', x:100, y:340}], spawn:{x:70, y:330}, solids:[[230, 60, 30, 30], [540, 60, 30, 30], [230, 300, 30, 30], [540, 300, 30, 30]], pools:[], people:[{id:'altar', n:'The altar', x:150, y:250, look:'altar'}], foes:[]};
  AREAS.stair = {n:'The Last Beacon: the stair', view:'side', boss:2, bossAt:[430, 100], bossStart:0, w:480, h:270, tune:'wilds_road', sky:['#2f2a27', '#5a4c40'], gates:[{id:'west', x:24, y:240, door:1, to:['beacon', 'west'], label:'The courtyard'}], fires:[], spawn:{x:60, y:240}, solids:[[0, 240, 480, 30], [385, 100, 95, 14], [385, 114, 14, 126]], planks:[], movers:[], people:[], foes:[]};
  AREAS.lamp = {n:'The Last Beacon: the lamp room', view:'flat', boss:3, bossAt:[410, 204], bossStart:0, w:480, h:270, tune:'wilds_halt', sky:['#2f2a27', '#6a5a48'], gates:[{id:'west', x:24, lane:1, door:1, to:['stair', 'west'], label:'The stair'}], fires:[], spawn:{x:70, lane:1}, people:[], foes:[]};
  W.AREAS = AREAS; W.LANES = LANES;
  // classes (Jonah, Dec 7): Archer, Warrior, Tank from the three teachers in the Halt; Mage from a man who is not where he is supposed to be. The choice is FOREVER.
  // Every number is a proposal. hearts = added max hearts; atk = the basic attack.
  W.CLASSES = {
    none:{n:'Walker', hearts:0, atk:{kind:'melee', dmg:2, reach:26, cd:.42}},
    warrior:{n:'Warrior', hearts:1, atk:{kind:'melee', dmg:3, reach:32, cd:.4}, gives:'A heavy blade: the hardest hit up close. One more heart.', closes:'No bow, no shield wall, no spells. Ever.'},
    archer:{n:'Archer', hearts:0, atk:{kind:'shot', dmg:2, range:190, cd:.5, sp:330}, gives:'A bow: you hit from far away.', closes:'No heavy blade, no shield wall, no spells. Ever.'},
    tank:{n:'Tank', hearts:3, atk:{kind:'melee', dmg:2, reach:28, cd:.5}, armor:.5, gives:'Three more hearts, and every second hit on you is shrugged off.', closes:'No bow, no heavy blade, no spells. Ever.'},
    mage:{n:'Mage', hearts:0, atk:{kind:'shot', dmg:3, range:160, cd:.6, sp:260, pierce:1}, gives:'Lamp-fire: a bolt that passes through everything in its way.', closes:'No bow, no blade, no shield wall. Ever.'}};
  // tiers of a class path (Jonah: Bronze, Brass and Alloy are the first three; the rest and every number wait for his list: MORNING-REPORT 128). Nothing uses these yet.
  W.TIERS = ['Bronze', 'Brass', 'Alloy', 'Azure', 'Sapphire', 'Ruby', 'Emerald', 'Diamond', 'Lowpre', 'Middlepre', 'Maxpre.01', 'Anomaly', 'Electric'];   // Jonah's list (Dec 7), in his order. What each tier GIVES is still his to say.
  W.FOES = {   // hp, touch damage in hearts (the engine never lets a hit pass 40% of max hearts), xp, cinders
    husk:{n:'Husk', hp:8, dmg:1, xp:6, cin:2, sp:34, w:14, h:24},
    moth:{n:'Ash Moth', hp:5, dmg:1, xp:5, cin:1, sp:46, w:18, h:12, fly:1},
    hound:{n:'Rail Hound', hp:10, dmg:1, xp:9, cin:3, sp:150, w:26, h:14, charge:1, tele:.6},
    // 25x (Jonah: 'I need more variety'): three more kinds from the plan
    crab:{n:'Salt Crab', hp:12, dmg:1, xp:12, cin:4, sp:24, w:24, h:14, front:1},            // armoured in front: a hit from the side it faces does only 1. Get behind it.
    crow:{n:'Bell Crow', hp:7, dmg:1, xp:10, cin:3, sp:190, w:20, h:14, charge:1, fly:1, tele:.7},   // hangs in the air, glows, then dives in a straight line
    thief:{n:'Wick Thief', hp:6, dmg:0, xp:9, cin:12, sp:70, w:14, h:22, steal:5}};           // takes 5 cinders instead of a heart, then runs. Catch it to get them back and more.
})();
