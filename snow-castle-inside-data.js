// Wilderland Arcade · Snow Kingdom · THE CASTLE INTERIOR, data (snow-castle-inside-data.js) · specs/castle-inside.md + specs/castle-floor-plan-sketch.png
// Every room of the castle: [key, name, floor, opens at castle level, parent room (the room its way back leads to), door x in the parent's back wall, built yet?]
// Floors: G ground · B1 cellars · B2 catacombs · F1 first floor · F2 second floor · T towers. A room is open when castle level ≥ its level AND it is built.
// PART 4 (19j) adds the cellars and the catacombs (13 rooms): all 47 rooms are built. Two of them (treasury, passage) sit behind hidden doors.
// PART 3 (19i) adds the first floor, the second floor and the towers (23 rooms).
// PART 2 (19h) adds the ground-floor wings: Royal Guard Quarters, Cloakroom, Banquet Hall, Winter Garden, War Council Chamber.
// PART 1 builds: the Grand Entrance Hall, the Throne Room, the two ground corridors, the Upper Landing and the Cellar Stair. The rest are doors that say "Being built".
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {};
A.snowCastleData = {
  FLOORS:[['T', 'Towers'], ['F2', 'Second floor'], ['F1', 'First floor'], ['G', 'Ground floor'], ['B1', 'Cellars'], ['B2', 'Catacombs']],
  ROOMS:[
    ['ent', 'Grand Entrance Hall', 'G', 1, null, 0, 1], ['throne', 'Throne Room', 'G', 1, 'ent', 384, 1], ['wcor', 'West Corridor', 'G', 1, 'ent', 96, 1], ['ecor', 'East Corridor', 'G', 1, 'ent', 672, 1],
    ['guard', 'Royal Guard Quarters', 'G', 2, 'wcor', 150, 1], ['war', 'War Council Chamber', 'G', 6, 'wcor', 450, 1], ['banquet', 'Banquet Hall', 'G', 3, 'ecor', 120, 1], ['cloak', 'Cloakroom', 'G', 2, 'ecor', 300, 1], ['garden', 'Winter Garden', 'G', 5, 'ecor', 480, 1],
    ['landing', 'Upper Landing', 'F1', 3, 'ent', 528, 1], ['tapestry', 'Tapestry Corridor', 'F1', 3, 'landing', 300, 1], ['library', 'Royal Library', 'F1', 5, 'tapestry', 90, 1], ['nook', 'Reading Nook', 'F1', 5, 'library', 300, 1], ['gallery', 'Gallery of Your Journey', 'F1', 4, 'tapestry', 230, 1], ['music', 'Music Room', 'F1', 6, 'tapestry', 370, 1], ['ballroom', 'Ballroom', 'F1', 7, 'tapestry', 510, 1], ['balcony', 'Balcony over Camp Cocoa', 'F1', 3, 'landing', 120, 1],
    ['royal', 'Royal Corridor', 'F2', 8, 'landing', 480, 1], ['nap', 'Bau Bau’s Nap Room', 'F2', 9, 'royal', 194, 1], ['study', 'Bau Bau’s Study', 'F2', 9, 'royal', 308, 1], ['snack', 'Mau Mau’s Snack Vault', 'F2', 9, 'royal', 422, 1], ['wardrobe', 'Royal Wardrobe', 'F2', 10, 'royal', 536, 1], ['guest1', 'Guest Room', 'F2', 8, 'royal', 650, 1], ['guest2', 'Second Guest Room', 'F2', 8, 'royal', 764, 1], ['solar', 'The Solar', 'F2', 8, 'royal', 878, 1],
    ['wtower', 'West Tower Stair', 'T', 10, 'royal', 80, 1], ['bell', 'Bell Tower', 'T', 10, 'wtower', 150, 1], ['attic', 'Attic', 'T', 10, 'wtower', 330, 1], ['lookout', 'East Lookout', 'T', 10, 'attic', 150, 1], ['loft', 'Pigeon Loft', 'T', 10, 'attic', 330, 1], ['htower', 'High Tower Stair', 'T', 11, 'attic', 480, 1], ['observatory', 'Observatory', 'T', 12, 'htower', 150, 1], ['den', 'Astronomer’s Den', 'T', 12, 'observatory', 330, 1],
    ['cstair', 'Cellar Stair', 'B1', 2, 'ent', 240, 1], ['vaultpass', 'Long Vault Passage', 'B1', 2, 'cstair', 384, 1], ['cocoa', 'Cocoa Cellar', 'B1', 2, 'cstair', 150, 1], ['cold', 'Cold Store', 'B1', 2, 'cstair', 618, 1], ['cistern', 'Cistern', 'B1', 4, 'vaultpass', 100, 1], ['boiler', 'Boiler Room', 'B1', 4, 'vaultpass', 250, 1], ['laundry', 'Laundry', 'B1', 6, 'vaultpass', 400, 1], ['lockers', 'Lost-and-Found Lockers', 'B1', 6, 'vaultpass', 550, 1],
    ['echo', 'Echo Hall', 'B2', 8, 'vaultpass', 680, 1], ['ice', 'Ice Gallery', 'B2', 9, 'echo', 150, 1], ['founders', 'Founders’ Vault', 'B2', 9, 'echo', 500, 1], ['puzzle', 'Hidden-Door Room', 'B2', 10, 'ice', 200, 1], ['passage', 'Forgotten Passage', 'B2', 11, 'puzzle', 300, 1], ['treasury', 'Hidden Treasury', 'B2', 11, 'founders', 300, 1]]};
})();
