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
      gates:[{id:'west', x:24, y:440, to:['halt', 'east'], label:'Cinder Halt'}, {id:'east', x:4290, y:300, to:null, label:'Saltgrass Flats'}],
      fires:[{id:'road1', x:1500, y:440}, {id:'road2', x:3020, y:360}],
      spawn:{x:60, y:440},
      solids:[[0, 440, 520, 100], [600, 440, 300, 100], [980, 400, 200, 140], [1260, 440, 520, 100], [1860, 440, 160, 100], [2400, 440, 260, 100], [2740, 360, 420, 180], [3240, 420, 180, 120], [3760, 300, 560, 240],
        [1040, 250, 120, 14], [2060, 190, 150, 14]],
      planks:[[700, 380, 90], [1320, 370, 80], [1440, 310, 80], [1560, 250, 90], [1960, 300, 70], [2480, 370, 80], [2580, 300, 80], [3300, 340, 70], [3460, 330, 70], [3600, 300, 90], [1190, 330, 60]],
      movers:[{x:2060, y:420, w:80, ax:1, ay:0, d:240, per:5}, {x:3440, y:420, w:70, ax:0, ay:1, d:-110, per:4}, {x:1700, y:250, w:70, ax:1, ay:0, d:260, per:6}],
      people:[],   // (until 25l the mage teacher sat on the high ledge here; Jonah moved him behind the Halt)
      foes:[['husk', 700, 440], ['husk', 1380, 440], ['moth', 1100, 330], ['hound', 1640, 440], ['husk', 2500, 440], ['moth', 2300, 300], ['hound', 2900, 360], ['moth', 3350, 280], ['husk', 3900, 300], ['hound', 4100, 300]]}};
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
    hound:{n:'Rail Hound', hp:10, dmg:1, xp:9, cin:3, sp:150, w:26, h:14, charge:1, tele:.6}};
})();
