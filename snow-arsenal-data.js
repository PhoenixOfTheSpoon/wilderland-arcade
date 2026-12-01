// Wilderland Arcade · Snow Kingdom · SNOWBALL ARSENAL DATA (snow-arsenal-data.js) · specs/snowball-arsenal.md
// Every snowball type is ONE hand-tuned row made from shared behaviour pieces (see snow-arsenal.js for what each piece does).
// Row: [id, name, family, role, ammo cost, damage ×, {pieces}, one-line description, {look/flight tweaks: sp speed, r size, life seconds}]
// RULE OF THUMB: damage × is about the ammo cost (1 snowball of damage per snowball spent); pieces are what make a type win in its own situation.
// The ORIGINAL six (snow, shard, slush, sparkle, boomer, boulder) are NOT in this table: they keep their old code path and their exact old numbers.
// Roles: Burst, Swarm, Armor-break, Control, Support, Boss, Firefight, Utility.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {};
// ANCHOR: families: [name, colour, accent, shape (how the projectile and icon are drawn), hit sound pitch]
const FAM = {
  classic:['Classic Packs', '#ffffff', '#b8cfe6', 'ball', 520], ice:['Ice', '#9fe8ff', '#4fb8e8', 'shard', 880], slush:['Slush & Sleet', '#bfe0ff', '#6f9fd0', 'drop', 300]};
const T = [
  // ---------- 1 · CLASSIC PACKS ----------
  ['powder', 'Powder Puff', 'classic', 'Swarm', 1, .8, {splash:[46, .5]}, 'Bursts into a soft cloud that dusts everything nearby'],
  ['wetpack', 'Wet-Packed', 'classic', 'Burst', 1, 1.15, {kb:1.6}, 'Packed tight. Hits a little harder and shoves'],
  ['crusty', 'Crusty Ball', 'classic', 'Armor-break', 1, 1, {armor:15}, 'An icy crust that cracks armour for a few seconds'],
  ['double', 'Double-Packed', 'classic', 'Burst', 2, 2.3, {}, 'Two snowballs squeezed into one', {r:8}],
  ['icecore', 'Iceball Core', 'classic', 'Armor-break', 2, 2, {cold:1, armor:10}, 'A hard core of ice inside ordinary snow', {r:7}],
  ['snowcone', 'Snow Cone', 'classic', 'Swarm', 1, .9, {pierce:1}, 'Pointy end first: goes through one enemy into the next'],
  ['slapshot', 'Slapshot', 'classic', 'Utility', 1, 1, {}, 'Thrown flat and very fast. Hard to dodge', {sp:820, life:1.1}],
  ['highlob', 'High Lob', 'classic', 'Utility', 1, 1.25, {arc:1}, 'Sails over walls and rocks and comes down on the far side', {sp:400, life:1.5}],
  ['twins', 'Twin Pack', 'classic', 'Swarm', 1, .6, {multi:[2, .12]}, 'Two small snowballs side by side for the price of one'],
  ['hailstone', 'Hailstone', 'classic', 'Control', 2, 1.6, {stun:.5}, 'A bonk on the head. Stops an enemy for a moment', {r:7}],
  // ---------- 2 · ICE ----------
  ['needle', 'Frost Needle', 'ice', 'Swarm', 1, .7, {pierce:99}, 'Thin and quick. Goes through a whole line of enemies', {sp:760, r:3.5}],
  ['icicle', 'Icicle', 'ice', 'Armor-break', 1, 1, {pierce:2, armor:20}, 'Pierces two enemies and cracks their armour'],
  ['glacier', 'Glacier Chunk', 'ice', 'Armor-break', 3, 3, {armor:35, kb:1.5}, 'Slow, huge, and armour does not help against it', {sp:400, r:12}],
  ['hoar', 'Hoarfrost', 'ice', 'Control', 1, .8, {cold:2}, 'Frost creeps over whatever it hits (2 Frostbite)'],
  ['splinter', 'Splinter Ice', 'ice', 'Swarm', 1, .9, {split:[3, .35]}, 'Shatters into three splinters on impact'],
  ['blackice', 'Black Ice', 'ice', 'Control', 1, .8, {zone:['slow', 64, 5]}, 'Leaves a slick patch that slows whoever crosses it'],
  ['rime', 'Rime Shot', 'ice', 'Burst', 1, 1, {cold:1, crit:[.1, 0]}, 'Cold and precise: more critical hits'],
  ['permafrost', 'Permafrost Core', 'ice', 'Control', 2, 1.8, {cold:3}, 'Three Frostbite in one hit. Two of these freeze almost anything', {r:7}],
  ['frostfang', 'Frostfang', 'ice', 'Armor-break', 2, 2, {pierce:1, armor:25}, 'A curved fang of ice that bites through to a second enemy', {r:7}],
  ['diamonddust', 'Diamond Dust', 'ice', 'Swarm', 1, .6, {splash:[64, .6], cold:1}, 'A glittering burst that chills a whole group'],
  // ---------- 3 · SLUSH & SLEET ----------
  ['slurry', 'Slurry', 'slush', 'Control', 1, .9, {slow:4}, 'Thick slush. A long slow'],
  ['sleet', 'Sleet Spray', 'slush', 'Swarm', 1, .28, {multi:[5, .5], slow:1.5}, 'A cone of five stinging pellets', {r:3.5, life:.7}],
  ['puddle', 'Puddle Maker', 'slush', 'Control', 1, .6, {zone:['slow', 76, 6]}, 'Splashes into a big puddle that slows everything in it'],
  ['meltwater', 'Meltwater Splash', 'slush', 'Swarm', 1, .8, {splash:[72, .6], slow:2}, 'A wide wet splash'],
  ['brine', 'Briny Slush', 'slush', 'Armor-break', 1, .9, {slow:3, armor:10}, 'Salty slush that slows and softens armour'],
  ['slipslush', 'Slip ’n’ Slush', 'slush', 'Control', 1, .7, {kb:2.6, slow:2}, 'Sends the target sliding backwards'],
  ['soggy', 'Soggy Mitten', 'slush', 'Control', 2, 1.8, {slow:5, splash:[52, .4]}, 'Heavy, wet, and it gets on everyone', {r:8}],
  ['drizzle', 'Cold Drizzle', 'slush', 'Control', 1, .5, {zone:['cold', 62, 5]}, 'A chilly patch that builds Frostbite on anything standing in it'],
  ['monsoon', 'Monsoon Ball', 'slush', 'Swarm', 3, 2.2, {splash:[112, .7], slow:4}, 'One enormous splash', {sp:430, r:11}],
  ['brainfreeze', 'Brain Freeze', 'slush', 'Control', 2, 1.5, {stun:.8, slow:3}, 'Too cold, too fast. A short stun, then a slow', {r:7}]];
A.snowBallData = {FAM, T};
})();
