// Wilderland Arcade · ARCFALL KINGDOM data (arcfall-data.js, the big adventure update from Jonah's 431 pictures, Dec 22 2026). Loaded by the arcade right before arcfall.js.
// Picture order inside the sheets of art/arcfall/ (made by a packing script): things 128 px x 12, big 224 px x 6, gear 72 px x 12, deco 64 px x 8, ground2 128 px x 6, fx2 128 px x 8 (4 frames each), npcs 96 px x 8 (one row a person), faces 160 px x 7.
// art/arcfall/e/<kind>-t<1..6>.webp 128 px x 4: walk, attack, other (breathe, breathe, hurt, special), beaten · e/warden-* and e/boss-* 224 px x 4: the same four rows, then charge, ring, slam, angry
(function () {
'use strict';
const D = window.WLArcData = {FILES:['arcfall-town.js', 'arcfall-dungeon.js', 'arcfall-events.js', 'arcfall-power.js', 'arcfall-evo-data.js', 'arcfall-class.js', 'arcfall-evo.js', 'arcfall-hard.js', 'arcfall-menu.js', 'arcfall-gear.js', 'arcfall-story.js', 'arcfall-horde.js', 'arcfall-moves.js', 'arcfall-reaper.js', 'arcfall-asc.js', 'arcfall-rival.js', 'arcfall-snake.js', 'arcfall-combo.js', 'arcfall-admin.js', 'arcfall-throne.js', 'arcfall-sound.js'],
  // sheets that grew with the Crownsmith pack (42l) have new file names, so an older copy kept on a device can never be shown with the new numbers
  FILE:{things:'things3', big:'big3', gear:'gear5', deco:'deco2', ground2:'ground4', fx2:'fx3', npcs:'npcs2', faces:'faces2', 'c/t3-grim-reaper':'c/t3-grim-reaper2'}};
D.THINGS = 'bush-coral bush-coral-cut bush-ember bush-ember-cut bush-forest bush-forest-cut bush-gloomhollow bush-gloomhollow-cut bush-goldenwood bush-goldenwood-cut bush-marsh bush-marsh-cut bush-meadow bush-meadow-cut bush-snow bush-snow-cut bush-stormpeak bush-stormpeak-cut bush-sunscour bush-sunscour-cut camp-coral camp-coral-done camp-gloomhollow camp-gloomhollow-done camp-goldenwood camp-goldenwood-done camp-stormpeak camp-stormpeak-done camp-sunscour camp-sunscour-done rock-coral rock-gloomhollow rock-goldenwood rock-stormpeak rock-sunscour tree-coral-a tree-coral-b tree-gloomhollow-a tree-gloomhollow-b tree-goldenwood-a tree-goldenwood-b tree-stormpeak-a tree-stormpeak-b tree-sunscour-a tree-sunscour-b well market-stall fence signpost lamp-post notice-board wagon hay-bale barrel flower-bed bridge-wood ruin-wall ruin-arch statue-hero standing-stone tent-desert ship-wreck campfire fishing-boat beehive graveyard-stone night-flower dg-boss-door dg-boss-key dg-brazier dg-chest-big-open dg-chest-big-shut dg-chest-small-open dg-crate dg-crystal-light dg-door-locked dg-door-open dg-door-shut dg-key dg-lever-off dg-lever-on dg-plate-down dg-plate-up dg-pot dg-pot-broken dg-pushing-block dg-spikes-down dg-spikes-up dg-stairs-up dg-torch dg-cracked-wall'.split(' ');
D.BIG = 'house-a house-b house-c shop smithy inn chapel windmill watchtower caravan meteor dg-forest-entrance dg-marsh-entrance dg-ember-entrance dg-frost-entrance dg-desert-entrance dg-storm-entrance dg-haunted-entrance dg-sea-entrance'.split(' ');
D.GEARPIC = 'crown-sword ember-edge frostbrand knight-sword oak-blade shadow-scythe starfall-blade storm-sabre sunblade thorn-blade tide-cutter wolf-fang coral-bow flame-bow hunter-bow ice-bow shadow-bow starfall-bow storm-bow thorn-bow twin-bow yew-longbow chain-mail ember-plate frost-plate king-armour leaf-armour leather-vest shadow-cloak shell-armour storm-cloak travel-cloak compass fire-ruby golden-quiver heart-locket ice-sapphire lucky-clover magnet-ring moon-charm phoenix-feather star-pendant swift-boots thorn-charm bread coin-bag gem-big herb letter lost-ring old-map ore pearl potion-blue potion-red quest-done quest-mark relic seed-bag wolf-pelt badge-t1 badge-t2 badge-t3 badge-t4 badge-t5 badge-t6'.split(' ');
D.DECO = 'deco-bones-cartoon deco-flowers-red deco-flowers-white deco-icicles deco-lantern-small deco-lava-crack deco-leaves-pile deco-lily-pad deco-log deco-mushrooms deco-pebbles deco-puddle deco-shells deco-starfish deco-stump deco-tall-grass'.split(' ');
D.G2 = 'ground-sunscour ground-goldenwood ground-stormpeak ground-gloomhollow ground-coral dg-forest-floor dg-forest-top dg-forest-wall dg-marsh-floor dg-marsh-top dg-marsh-wall dg-ember-floor dg-ember-top dg-ember-wall dg-frost-floor dg-frost-top dg-frost-wall dg-desert-floor dg-desert-top dg-desert-wall dg-storm-floor dg-storm-top dg-storm-wall dg-haunted-floor dg-haunted-top dg-haunted-wall dg-sea-floor dg-sea-top dg-sea-wall'.split(' ');
D.FX2 = 'bubble fire-cone heal leaf level-up light-wave lightning poison sand t6-aura thorns web portal'.split(' ');
D.NPC = 'elder smith shopkeeper innkeeper farmer child guard fisher miner witch scholar bard merchant captain'.split(' ');
// the Crownsmith pack (42l, his 161 pictures): appended, so the older numbers stay
D.THINGS.push(...'tree-crystal-a tree-crystal-b rock-crystal bush-crystal bush-crystal-cut camp-crystal camp-crystal-done tree-moonmere-a tree-moonmere-b rock-moonmere bush-moonmere bush-moonmere-cut camp-moonmere camp-moonmere-done tree-skyreach-a tree-skyreach-b rock-skyreach bush-skyreach bush-skyreach-cut camp-skyreach camp-skyreach-done tree-rustfield-a tree-rustfield-b rock-rustfield bush-rustfield bush-rustfield-cut camp-rustfield camp-rustfield-done tree-starfall-a tree-starfall-b rock-starfall bush-starfall bush-starfall-cut camp-starfall camp-starfall-done dg-star-anvil dg-star-core dg-star-furnace dg-star-hammer dg-star-pedestal dg-star-pillar'.split(' '));
D.BIG.push(...'airship dg-star-entrance giant-rustfield house-crystal house-skyreach inn-skyreach library-moonmere shop-crystal'.split(' '));
D.GEARPIC.push(...'crystal-edge crownbreaker moon-bow sky-bow iron-suit star-cloak zephyr-kite aldric-seal broken-crown star-crystal book-page moon-key sky-iron off-switch star-heart royal-seal bone-scythe soul-scythe reaper-scythe'.split(' '));
D.DECO.push(...'deco-crystal-a deco-crystal-b deco-moonmere-a deco-moonmere-b deco-skyreach-a deco-skyreach-b deco-rustfield-a deco-rustfield-b deco-starfall-a deco-starfall-b'.split(' '));
D.G2.push(...'dg-star-floor dg-star-top dg-star-wall ground-crystal ground-moonmere ground-skyreach ground-rustfield ground-starfall'.split(' '));
D.FX2.push(...'crystal-burst moon-beam gust gears star-fall crown-blast'.split(' '));
// the Endless Horde pack (44o, his 16 pictures). '-' = an empty place: floor, top, wall have to begin at a number that is 0 in threes (tile 53)
D.THINGS.push('horde-drum-1', 'horde-drum-2', 'horde-banner'); D.BIG.push('horde-entrance'); D.GEARPIC.push('horde-horn', 'horde-bow', 'horde-cleaver', 'horde-plate'); D.G2.push('-', 'horde-floor', 'horde-top', 'horde-wall');
D.NPC.push(...'aldric vaela garnet selene zephyr cog'.split(' '));

// ---------- enemies: 22 kinds, T1 to T6 ----------
// at = its attack: lunge (d: starts within, v: speed, t: how long) · cut (reach, arc) · shot (n balls, spread, v, r, slow) · slam (R) · roots (thorns burst ahead) · cone (R, arc)
D.E = {
  slime:{n:'Slime', hp:4, spd:58, r:12, dmg:1, col:'#6fd08a', ai:'chase', coin:2, at:null},
  wolf:{n:'Wolf', hp:5, spd:118, r:12, dmg:1, col:'#9aa3b5', ai:'lunge', coin:3, at:{k:'lunge', d:170, w:.38, v:370, t:.34}},
  bandit:{n:'Bandit', hp:7, spd:78, r:12, dmg:2, col:'#c9814f', ai:'swing', coin:4, at:{k:'cut', d:54, w:.45, reach:66, arc:1.2}},
  ranger:{n:'Ranger', hp:5, spd:70, r:11, dmg:1, col:'#6a9a58', ai:'shoot', coin:4, at:{k:'shot', d:420, w:.45, v:270, r:5, arrow:1}},
  wisp:{n:'Wisp', hp:5, spd:64, r:11, dmg:1, col:'#8fe3ff', ai:'shoot', coin:4, at:{k:'shot', d:420, w:.45, v:170, r:8, slow:1}},
  golem:{n:'Golem', hp:18, spd:44, r:17, dmg:2, col:'#a39a8c', ai:'slam', coin:8, heavy:2.2, at:{k:'slam', d:78, w:.8, R:92}},
  boar:{n:'Boar', hp:9, spd:84, r:13, dmg:2, col:'#a8754a', ai:'lunge', coin:4, heavy:1.4, at:{k:'lunge', d:230, w:.6, v:430, t:.5, fx:'sand'}},
  bee:{n:'Giant Bee', hp:3, spd:132, r:10, dmg:1, col:'#ffcf4a', ai:'lunge', coin:3, fly:1, at:{k:'lunge', d:130, w:.3, v:410, t:.26}},
  scarecrow:{n:'Scarecrow', hp:8, spd:66, r:12, dmg:2, col:'#d8a850', ai:'swing', coin:4, at:{k:'cut', d:70, w:.55, reach:86, arc:1.75}},
  spider:{n:'Spider', hp:6, spd:92, r:12, dmg:1, col:'#a07a5a', ai:'shoot', coin:4, at:{k:'shot', d:330, w:.45, v:210, r:9, slow:2, fx:'web'}},
  treant:{n:'Treant', hp:15, spd:40, r:16, dmg:2, col:'#6f9a56', ai:'roots', coin:7, heavy:2.2, at:{k:'roots', d:270, w:.75}},
  crab:{n:'Crab', hp:10, spd:62, r:14, dmg:2, col:'#ff9a5a', ai:'swing', coin:5, heavy:1.5, side:1, at:{k:'cut', d:58, w:.5, reach:72, arc:.8, fx:'bubble'}},
  toad:{n:'Bog Toad', hp:9, spd:56, r:14, dmg:1, col:'#7ab86a', ai:'cone', coin:4, at:{k:'cone', d:150, w:.55, R:165, arc:.24, fx:'poison'}},
  salamander:{n:'Salamander', hp:8, spd:84, r:12, dmg:2, col:'#ff7a4a', ai:'cone', coin:5, at:{k:'cone', d:110, w:.6, R:135, arc:.6, fx:'fire-cone'}},
  imp:{n:'Ember Imp', hp:4, spd:96, r:10, dmg:1, col:'#ff6a5a', ai:'shoot', coin:4, fly:1, at:{k:'shot', d:380, w:.4, v:230, r:7, fire:1}},
  frostknight:{n:'Frost Knight', hp:14, spd:62, r:13, dmg:2, col:'#a8dcff', ai:'swing', coin:7, heavy:1.8, at:{k:'cut', d:84, w:.55, reach:104, arc:.42}},
  skeleton:{n:'Skeleton', hp:7, spd:74, r:12, dmg:2, col:'#e8e2d0', ai:'swing', coin:4, at:{k:'cut', d:56, w:.42, reach:70, arc:1}},
  mage:{n:'Dark Mage', hp:7, spd:58, r:12, dmg:1, col:'#9a7ae0', ai:'shoot', coin:6, at:{k:'shot', d:430, w:.6, v:200, r:7, n:3, spread:.3, magic:1}},
  scorpion:{n:'Sand Scorpion', hp:9, spd:80, r:13, dmg:2, col:'#d8a860', ai:'swing', coin:5, at:{k:'cut', d:74, w:.5, reach:92, arc:.5, slow:1.4, fx:'sand'}},
  mimic:{n:'Mimic', hp:12, spd:88, r:14, dmg:2, col:'#b97a3a', ai:'swing', coin:16, hide:1, at:{k:'cut', d:52, w:.35, reach:66, arc:1.1}},
  gargoyle:{n:'Gargoyle', hp:11, spd:90, r:13, dmg:2, col:'#8d8a96', ai:'lunge', coin:6, fly:1, at:{k:'lunge', d:240, w:.5, v:460, t:.42}},
  ghost:{n:'Lantern Ghost', hp:7, spd:66, r:12, dmg:1, col:'#cfeaf5', ai:'shoot', coin:5, fly:1, at:{k:'shot', d:300, w:.6, v:165, r:8, n:5, spread:.24, light:1}},
  beetle:{n:'Crystal Beetle', hp:16, spd:70, r:14, dmg:2, col:'#b08ae0', ai:'lunge', coin:7, heavy:2, at:{k:'lunge', d:220, w:.6, v:440, t:.5, fx:'crystal-burst'}},
  moth:{n:'Moon Moth', hp:9, spd:88, r:13, dmg:2, col:'#dfe8c8', ai:'shoot', coin:7, fly:1, at:{k:'shot', d:360, w:.5, v:150, r:9, n:3, spread:.35, light:1}},
  serpent:{n:'Lake Serpent', hp:14, spd:66, r:14, dmg:2, col:'#7ac0e0', ai:'cone', coin:8, at:{k:'cone', d:170, w:.55, R:190, arc:.26, fx:'bubble'}},
  harpy:{n:'Cloud Harpy', hp:11, spd:112, r:13, dmg:2, col:'#a8d0f0', ai:'lunge', coin:8, fly:1, at:{k:'lunge', d:270, w:.42, v:520, t:.44, fx:'gust'}},
  automaton:{n:'Iron Soldier', hp:24, spd:52, r:16, dmg:3, col:'#d08a5a', ai:'slam', coin:10, heavy:2.6, at:{k:'slam', d:84, w:.75, R:104}},
  starwraith:{n:'Star Wraith', hp:13, spd:70, r:13, dmg:3, col:'#ffd86a', ai:'shoot', coin:10, fly:1, at:{k:'shot', d:440, w:.55, v:240, r:8, n:3, spread:.28, light:1}}};
D.T6 = {beetle:'The Crystal Emperor', moth:'The Moon Mother', serpent:'The Silver Coil', harpy:'The Queen of Gales', automaton:'The First Machine', starwraith:'The Fallen Star', ranger:'The Starfall Ranger', bandit:'The Bandit King', wolf:'The Moon Wolf', slime:'The King Slime', wisp:'The Northlight', golem:'The World Golem', boar:'The Thunder Boar', bee:'The Hive Queen', scarecrow:'The Harvest Lord', spider:'The Weaver', treant:'The Elder Oak', crab:'The Tide Crusher', toad:'The Swamp Sage', salamander:'The Ash Drake', imp:'The Cinder Prince', frostknight:'The Glacier Champion', skeleton:'The Bone General', mage:'The Archmage', scorpion:'The Sun Scorpion', mimic:'The Greedy Vault', gargoyle:'The Storm Gargoyle', ghost:'The Last Lamplighter'};
// what a tier does: health x, size x, extra damage (half hearts), speed x, coins x
D.TIER = [null, {hp:1, r:1, dmg:0, spd:1, coin:1}, {hp:1.55, r:1.1, dmg:0, spd:1.04, coin:1.5}, {hp:2.3, r:1.22, dmg:1, spd:1.08, coin:2.2}, {hp:3.4, r:1.36, dmg:1, spd:1.12, coin:3.2}, {hp:4.8, r:1.52, dmg:2, spd:1.16, coin:4.6}, {hp:13, r:1.78, dmg:2, spd:1.2, coin:22}];
// ---------- lands: the five old ones keep their numbers 0 to 4 (saves!), 5 is the keep, 6 to 10 are new ----------
// tr = how likely each tier is; the old coordinates are inside the old 192 x 144 map, the new ones on the whole map
D.OLD = [
  {n:'Greenmeadow', x:96, y:112, t:0, tier:1, pool:['slime', 'bandit', 'boar', 'bee', 'scarecrow'], tr:[.88, .12], col:'#7fbf5a'},
  {n:'Whisperwood', x:40, y:100, t:1, tier:1.35, pool:['wolf', 'ranger', 'slime', 'spider', 'treant'], tr:[.6, .34, .06], col:'#4f9a55', boss:'Warden of Thorns'},
  {n:'Saltmarsh', x:152, y:104, t:2, tier:1.7, pool:['slime', 'wisp', 'bandit', 'crab', 'toad'], tr:[.35, .45, .2], col:'#6fa08f', boss:'Warden of Tides'},
  {n:'Emberridge', x:146, y:44, t:3, tier:2.1, pool:['golem', 'ranger', 'wolf', 'salamander', 'imp'], tr:[.15, .45, .32, .08], col:'#b9764a', boss:'Warden of Cinders'},
  {n:'Frostreach', x:46, y:40, t:4, tier:2.5, pool:['wisp', 'golem', 'wolf', 'frostknight'], tr:[.05, .35, .42, .18], col:'#dfeaf5', boss:'Warden of Rime'}];
D.NEW = [
  {n:'Goldenwood', key:'goldenwood', x:46, y:64, bx:20, by:28, t:9, tier:2.3, pool:['treant', 'scarecrow', 'bee', 'wolf', 'ranger', 'mimic'], tr:[0, .3, .5, .2], col:'#d8a040', boss:'Warden of Leaves', sheet:'warden-gold', dens:[.13, .03, .06], sub:'Autumn that never ends'},
  {n:'Gloomhollow', key:'gloomhollow', x:62, y:188, bx:24, by:216, t:10, tier:2.9, pool:['ghost', 'skeleton', 'spider', 'mage', 'mimic'], tr:[0, .08, .42, .4, .1], col:'#6a5a90', boss:'Warden of Shades', sheet:'warden-gloom', dens:[.12, .04, .05], sub:'It is always dusk here'},
  {n:'Coral Coast', key:'coral', x:196, y:192, bx:246, by:216, t:11, tier:2.3, pool:['crab', 'toad', 'bandit', 'slime', 'bee'], tr:[0, .35, .48, .17], col:'#eed8a0', boss:'Warden of Reefs', sheet:'warden-coral', dens:[.05, .025, .05], sub:'Warm sand and old wrecks'},
  {n:'Sunscour', key:'sunscour', x:340, y:176, bx:368, by:214, t:12, tier:3.1, pool:['scorpion', 'skeleton', 'mage', 'bandit', 'salamander'], tr:[0, 0, .32, .48, .2], col:'#e8b878', boss:'Warden of Dunes', sheet:'warden-sun', dens:[.03, .03, .03], sub:'The desert remembers'},
  {n:'Stormpeak', key:'stormpeak', x:342, y:58, bx:368, by:24, t:13, tier:3.5, pool:['gargoyle', 'mage', 'golem', 'frostknight', 'wolf'], tr:[0, 0, .18, .5, .32], col:'#8a98a8', boss:'Warden of Storms', sheet:'warden-storm', dens:[.06, .06, .04], sub:'The thunder has an owner'}];
// 42l: the lands of the Crownsmith story, 11 to 15. They lie outside the old 392 x 240 map (x, y on the whole 584 x 336 one); no warden in the crater, Vaela waits in the Star Forge.
D.EXT = [
  {n:'Crystal Fields', key:'crystal', x:292, y:290, bx:238, by:306, t:15, tier:3.8, pool:['beetle', 'automaton', 'golem', 'spider'], tr:[0, 0, .35, .45, .2], col:'#bfaee0', boss:'Warden of Crystal', dens:[.05, .04, .06], sub:'The stones are singing'},
  {n:'Moonmere', key:'moonmere', x:104, y:288, bx:44, by:304, t:16, tier:4, pool:['moth', 'serpent', 'ghost', 'wisp'], tr:[0, 0, .3, .48, .22], col:'#4a5f88', boss:'Warden of the Moon', dens:[.06, .03, .07], lake:.15, sub:'The moon never sets here'},
  {n:'Skyreach', key:'skyreach', x:490, y:62, bx:548, by:30, t:17, tier:4.3, pool:['harpy', 'gargoyle', 'harpy', 'wisp'], tr:[0, 0, .1, .5, .4], col:'#d3e2e2', boss:'Warden of Winds', dens:[.05, .05, .05], sub:'Hold on to your hood'},
  {n:'Rustfield', key:'rustfield', x:486, y:170, bx:548, by:178, t:18, tier:4.7, pool:['automaton', 'golem', 'automaton', 'imp'], tr:[0, 0, .06, .44, .5], col:'#c58d60', boss:'Warden of Rust', dens:[.04, .05, .04], sub:'Something is still ticking'},
  {n:'Starfall Crater', key:'starfall', x:494, y:286, t:19, tier:5.2, pool:['starwraith', 'automaton', 'starwraith', 'mage'], tr:[0, 0, 0, .35, .65], col:'#544a66', dens:[.04, .05, .04], sub:'Where the star came down'}];
// fights of the new bosses. seq: the attacks in order · el: its effect picture · min: helpers it calls
D.BOSS = {
  6:{sheet:'warden-gold', col:'#e0a040', hp:210, seq:['lunge', 'ring', 'roots', 'lunge', 'slam'], el:'leaf'},
  7:{sheet:'warden-gloom', col:'#a080e0', hp:270, seq:['ring', 'summon', 'lunge', 'zap', 'slam'], el:'light-wave', min:'ghost'},
  8:{sheet:'warden-coral', col:'#ff9ab0', hp:230, seq:['ring', 'lunge', 'zap', 'slam', 'ring'], el:'bubble', slow:1},
  9:{sheet:'warden-sun', col:'#ffcf5a', hp:310, seq:['lunge', 'lunge', 'zap', 'ring', 'summon'], el:'sand', min:'scorpion'},
  10:{sheet:'warden-storm', col:'#b8d8ff', hp:350, seq:['zap', 'lunge', 'ring', 'zap', 'slam'], el:'lightning'},
  11:{sheet:'warden-crystal', col:'#b08ae0', hp:520, seq:['slam', 'zap', 'lunge', 'ring', 'summon'], el:'crystal-burst', min:'beetle', mt:3},
  12:{sheet:'warden-moonmere', col:'#dfe8ff', hp:560, seq:['ring', 'zap', 'summon', 'lunge', 'ring'], el:'moon-beam', slow:1, min:'moth', mt:3},
  13:{sheet:'warden-skyreach', col:'#bfe0f0', hp:600, seq:['lunge', 'lunge', 'ring', 'zap', 'lunge'], el:'gust'},
  14:{sheet:'warden-rustfield', col:'#d08a5a', hp:700, seq:['slam', 'lunge', 'zap', 'slam', 'summon'], el:'gears', min:'automaton', mt:3},
  31:{sheet:'boss-crownsmith', col:'#ffc45a', hp:760, dt:4, seq:['slam', 'zap', 'lunge', 'ring', 'summon'], el:'star-fall', min:'automaton', mt:4},
  32:{sheet:'boss-crownsmith-star', col:'#ffe07a', hp:980, dt:4.6, seq:['ring', 'zap', 'slam', 'lunge', 'zap', 'summon', 'ring'], el:'crown-blast', min:'starwraith', mt:4}};
D.LANDDECO = {0:['flowers-white', 'flowers-red', 'tall-grass', 'pebbles'], 1:['mushrooms', 'stump', 'log', 'tall-grass'], 2:['puddle', 'tall-grass', 'mushrooms'], 3:['lava-crack', 'pebbles', 'bones-cartoon', 'lava-crack'], 4:['icicles', 'pebbles', 'puddle'],
  6:['leaves-pile', 'mushrooms', 'log', 'leaves-pile', 'stump'], 7:['mushrooms', 'bones-cartoon', 'lantern-small', 'pebbles'], 8:['shells', 'starfish', 'puddle', 'shells'], 9:['bones-cartoon', 'pebbles', 'pebbles'], 10:['pebbles', 'puddle', 'tall-grass', 'pebbles'],
  11:['crystal-a', 'crystal-b'], 12:['moonmere-a', 'moonmere-b', 'moonmere-a'], 13:['skyreach-a', 'skyreach-b'], 14:['rustfield-a', 'rustfield-b'], 15:['starfall-a', 'starfall-b', 'starfall-b']};
})();
