// THE WILDS · two more places (the-wilds-areas2.js, build 26w). Jonah: "there's not enough new levels cause we just finished all the levels".
// Both hang off Saltgrass Flats by a new south gate, so the road to the Beacon is unchanged and nothing already done is touched.
//   THE BRINE SHELF  (seen from above): a wide salt pan, thick with Salt Crabs, Cinder Crows and Lamp Thieves. Two fires.
//   THE WRECKERS' CLIMB (a climb): old hulls stacked up a cliff, with moving decks. One fire at the foot, one near the top. Its far gate is still buried (the next place is not built).
// The two gates between the Flats and the Shelf sit in the middle of an edge, so you press E at them (press:1) instead of walking off the side.
// Same enemies and rules as elsewhere; only the layouts are new. Every number is a proposal.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {}, AREAS = W.AREAS; if (!AREAS || !AREAS.flats) return;
  if (!AREAS.flats.gates.some(q => q.id == 'south')) AREAS.flats.gates.push({id:'south', x:720, y:786, press:1, to:['shelf', 'north'], label:'The Brine Shelf'});
  AREAS.shelf = {n:'The Brine Shelf', view:'top', w:1680, h:900, tune:'wilds_road', sky:['#8a8f86', '#c4c2ac'],
    gates:[{id:'north', x:720, y:40, press:1, to:['flats', 'south'], label:'Saltgrass Flats'}, {id:'east', x:1650, y:450, to:['wreck', 'west'], label:"The Wreckers' Climb"}],
    fires:[{id:'shelf1', x:640, y:130}, {id:'shelf2', x:1460, y:640}], spawn:{x:720, y:90},
    solids:[[180, 200, 90, 40], [180, 240, 30, 90], [420, 330, 60, 60], [860, 220, 140, 28], [972, 248, 28, 110], [1180, 150, 60, 50], [300, 560, 150, 28], [300, 588, 28, 90], [620, 470, 70, 50], [900, 600, 50, 50], [1100, 460, 130, 28], [1100, 488, 28, 80], [1380, 330, 60, 60], [760, 760, 120, 30], [1240, 760, 60, 50], [140, 760, 80, 40]],
    pools:[[500, 180, 130, 60], [1020, 330, 120, 60], [180, 400, 110, 60], [700, 620, 130, 60], [1300, 520, 110, 60], [460, 740, 120, 50], [1480, 180, 110, 60]],
    people:[],
    foes:[['crab', 380, 220], ['crab', 560, 420], ['crab', 820, 420], ['crab', 1060, 240], ['crab', 1320, 420], ['crab', 540, 660], ['crab', 1000, 720], ['crab', 1500, 780],
      ['thief', 300, 480], ['thief', 940, 520], ['thief', 1420, 250], ['thief', 660, 800],
      ['crow', 760, 300], ['crow', 1220, 620], ['crow', 240, 660], ['crow', 1540, 420],
      ['hound', 460, 560], ['hound', 1160, 380], ['moth', 880, 140], ['moth', 1340, 700]]};
  AREAS.wreck = {n:"The Wreckers' Climb", view:'side', w:3600, h:540, tune:'wilds_road', sky:['#4f5a66', '#9aa4a0'],
    gates:[{id:'west', x:24, y:460, to:['shelf', 'east'], label:'The Brine Shelf'}, {id:'east', x:3570, y:150, to:null, label:'the Drowned Stair'}],
    fires:[{id:'wreck1', x:260, y:460}, {id:'wreck2', x:2860, y:220}], spawn:{x:60, y:460},
    solids:[[0, 460, 560, 80], [640, 420, 220, 120], [940, 380, 180, 160], [1200, 460, 300, 80], [1580, 400, 200, 140], [1840, 340, 200, 200], [2120, 460, 240, 80], [2440, 300, 160, 240], [2680, 220, 420, 320], [3180, 280, 120, 260], [3380, 150, 220, 390],
      [760, 250, 110, 14], [1300, 300, 120, 14], [2200, 300, 110, 14]],
    planks:[[580, 400, 50], [880, 330, 50], [1130, 330, 60], [1460, 360, 70], [1500, 280, 60], [1790, 300, 60], [2050, 280, 60], [2060, 380, 50], [2370, 380, 60], [2610, 250, 60], [3110, 230, 60], [3310, 210, 60]],
    movers:[{x:1130, y:440, w:70, ax:1, ay:0, d:-60, per:4}, {x:1500, y:440, w:70, ax:0, ay:1, d:-90, per:4}, {x:2360, y:440, w:70, ax:0, ay:1, d:-130, per:5}, {x:3100, y:330, w:70, ax:1, ay:0, d:70, per:4}],
    people:[],
    foes:[['husk', 420, 460], ['crab', 720, 420], ['thief', 1000, 380], ['crow', 1100, 240], ['hound', 1320, 460], ['moth', 1420, 240], ['crab', 1660, 400], ['crow', 1760, 200], ['thief', 1940, 340], ['husk', 2220, 460], ['moth', 2300, 220],
      ['crab', 2500, 300], ['hound', 2780, 220], ['thief', 2960, 220], ['crow', 3040, 100], ['crab', 3240, 280], ['hound', 3460, 150]]};
})();
