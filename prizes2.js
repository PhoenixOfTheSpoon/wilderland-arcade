// Wilderland Arcade · PRIZE COUNTER 2.0
// 8 rarities · 300+ prizes in themed collections · multiplier shop · Rebirth (Golden Stars) · daily & weekly challenges
// featured prize · seasonal prizes · ticket-only mystery capsules with posted odds · trophy room.
// Everything is stored in the same profile object (P) the arcade already saves to localStorage / the cloud.
// Old saves keep working: the original 16 prizes keep their ids inside the "Arcade Classics" collection.
(function(){
'use strict';
const W = {};

// ---------------- numbers ----------------
const SUF = ['K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
W.sci = () => { try { return localStorage.getItem('wl-numfmt') == 'sci'; } catch(e) { return false; } };
W.fmt = n => { n = Number(n); if (n !== n) n = 0; const neg = n < 0; n = Math.abs(n); let out;
  if (!isFinite(n)) out = '∞';
  else if (n < 10000) out = (n % 1 && n < 100 ? String(+n.toFixed(n < 10 ? 2 : 1)) : String(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  else if (n >= 1e36 || (n >= 1e4 && W.sci && W.sci())) out = n.toExponential(2).replace('e+','e');
  else { let i = -1; while (n >= 1000 && i < SUF.length-1) { n /= 1000; i++; } out = (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + SUF[i]; }
  return (neg?'-':'') + out; };
const nice = x => { x = Number(x); if (x !== x) return 0; if (!(x < 1e300)) return 1e300; if (x < 100) return Math.round(x); const p = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.min(1e300, Math.round(x / p) * p); };
const hash = s => { let h = 2166136261; for (let i=0;i<s.length;i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => { let a = hash(String(seed)); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const today = () => { const d = new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
const weekKey = () => { const d = new Date(); const j = new Date(d.getFullYear(),0,1); return d.getFullYear()+'w'+Math.ceil(((d - j)/864e5 + j.getDay() + 1)/7); };
const yesterday = () => { const d = new Date(Date.now()-864e5); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
const seasonNow = () => { const m = new Date().getMonth(); return m==11||m<2 ? 'winter' : m<5 ? 'spring' : m<8 ? 'summer' : 'fall'; };
const SEASON_NAME = {winter:'Winter', spring:'Spring', summer:'Summer', fall:'Fall'};

// ---------------- rarities ----------------
const R = [
  {id:'common',    n:'Common',     c:'#9aa5a1', glow:'rgba(154,165,161,.55)', base:50},
  {id:'uncommon',  n:'Uncommon',   c:'#00B451', glow:'rgba(0,180,81,.6)',     base:500},
  {id:'rare',      n:'Rare',       c:'#2fa8e0', glow:'rgba(47,168,224,.65)',  base:5e3},
  {id:'epic',      n:'Epic',       c:'#a64be0', glow:'rgba(166,75,224,.7)',   base:6e4},
  {id:'legendary', n:'Legendary',  c:'#f2a900', glow:'rgba(249,191,1,.75)',   base:1e6},
  {id:'mythic',    n:'Mythic',     c:'#ff4539', glow:'rgba(255,69,57,.8)',    base:1e8},
  {id:'cosmic',    n:'Cosmic',     c:'#4a5cff', glow:'rgba(74,92,255,.85)',   base:1e11},
  {id:'wild',      n:'Wilderland', c:'#ff5fd2', glow:'rgba(255,95,210,.9)',   base:1e15, rainbow:true},
];
W.R = R;

// ---------------- collections (emoji | name | one-line description) ----------------
// b = first rarity, s = how many rarities the collection spans, k = price scale.
const COLS = [
 {id:'forest', n:'Forest Critters', e:'🦊', col:'#00B451', b:0, s:5, nature:1, items:
  '🐿️|Red Squirrel|Buries thousands of seeds a year and forgets many, planting new trees.;🐇|Cottontail|Can hop sideways in a zig-zag to escape hawks.;🦔|Hedgehog|Has about 5,000 spines, each one hollow.;🦝|Raccoon|Its front paws have super-sensitive fingertips for feeling food underwater.;🦨|Skunk|Stomps and does a handstand as a warning before spraying.;🐻|Black Bear|Can smell food more than a mile away.;🦌|Mule Deer|Named for its big, mule-like ears.;🦉|Great Horned Owl|Can turn its head about 270 degrees.;🦫|Beaver|Its orange teeth contain iron, which makes them extra strong.;🐺|Gray Wolf|A pack can travel 30 miles in a single day.;🦡|Badger|Can dig faster than a person with a shovel.;🦎|Horned Lizard|Some can squirt blood from their eyes to scare predators.;🐍|Garter Snake|Hundreds gather together in dens to survive winter.;🦬|Bison|The heaviest land animal in North America, yet it can run 35 mph.;🐆|Mountain Lion|Can leap about 15 feet straight up.'},
 {id:'invasive', n:'Invasive Species Hunters', e:'🧤', col:'#c9a3e0', b:0, s:6, k:1.5, nature:1, items:
  '🌾|Cheatgrass Pull|Dries out early and feeds wildfires across the West.;🌳|Tamarisk Saw|Pulls salt up from deep soil and leaves it on the surface.;🫒|Russian Olive Pruner|Planted as a windbreak, it now crowds riverbanks.;🌸|Thistle Grabber|Canada thistle roots can spread several feet in one season.;🌼|Spurge Shovel|Leafy spurge roots can grow 20 feet deep.;🐚|Zebra Mussel Scraper|One mussel filters about a liter of water a day.;🐞|Ash Borer Trap|The emerald ash borer has killed hundreds of millions of trees.;🍃|Kudzu Cutter|Kudzu can grow up to a foot a day in summer.;💜|Loosestrife Net|One plant can make over 2 million seeds a year.;🐍|Python Patrol Badge|Escaped pets now breed in the Florida Everglades.;🐦|Starling Counter|About 100 starlings released in 1890 became tens of millions.;🌿|Myrtle Spurge Gloves|A Colorado “List A” weed that must be removed by law.;🐟|Carp Barrier|Asian carp can leap 10 feet out of the water.;🚤|Clean-Drain-Dry Kit|Washing boats stops mussels hitching a ride to new lakes.'},
 {id:'ocean', n:'Ocean Deep', e:'🐙', col:'#2fa8e0', b:0, s:6, k:2, nature:1, items:
  '🐠|Clownfish|All clownfish are born male, and the biggest becomes female.;🐡|Pufferfish|Puffs up to twice its size by gulping water.;🦀|Hermit Crab|Swaps shells, and sometimes lines up to trade in size order.;🦐|Mantis Shrimp|Punches as fast as a bullet from a .22 rifle.;🐢|Sea Turtle|Can sleep underwater for hours by slowing its heart.;🪼|Jellyfish|Has no brain, heart or bones.;🐬|Dolphin|Sleeps with one half of its brain at a time.;🦭|Seal|Can slow its heartbeat to about 10 beats a minute when diving.;🐙|Octopus|Has three hearts and blue blood.;🦈|Hammerhead|Its wide head works like a metal detector for prey.;🐋|Blue Whale|Its heart is about the size of a small car.;🦑|Giant Squid|Has the biggest eyes of any animal, as wide as a dinner plate.;🐳|Narwhal|Its “tusk” is a tooth with millions of nerve endings.;🧜|Abyssal Anglerfish|Uses a glowing lure to hunt in total darkness.;🌊|Mariana Trench Pebble|From the deepest spot on Earth, about 7 miles down.'},
 {id:'dino', n:'Dinosaurs', e:'🦖', col:'#8D5B1D', b:1, s:5, k:1, nature:1, items:
  '🥚|Fossil Egg|Some dinosaurs sat on their nests like birds do.;🦴|Raptor Claw|Velociraptor was about the size of a turkey.;🦕|Brachiosaurus|Could reach treetops 40 feet up.;🦖|T. rex|Its bite was strong enough to crush a car.;🛡️|Ankylosaurus|Had a bony club on its tail for defense.;🔺|Stegosaurus|Its brain was about the size of a lime.;🦏|Triceratops|Colorado’s neighbor Wyoming is a top Triceratops site.;🪶|Archaeopteryx|A dino-bird with feathers and teeth.;🌊|Spinosaurus|One of the few dinosaurs that swam and hunted fish.;🐊|Deinosuchus|A crocodile relative as long as a school bus.;🦅|Quetzalcoatlus|A flying reptile as tall as a giraffe.;🗻|Stegosaurus Plate (CO)|Stegosaurus is Colorado’s state fossil.;🌋|Asteroid Fragment|An asteroid impact 66 million years ago ended the dinosaur age.;👑|Dino Crown|For the ruler of the Mesozoic.'},
 {id:'birds', n:'Birds of the West', e:'🦅', col:'#64CDF5', b:0, s:5, k:1.2, nature:1, items:
  '🐦|Mountain Bluebird|Its blue comes from feather structure, not pigment.;🐤|Goldfinch|Waits until late summer to nest, when thistle seeds are ready.;🦆|Mallard|Ducks have waterproof feathers thanks to a special oil.;🐦‍⬛|Magpie|One of the few animals that can recognize itself in a mirror.;🐧|Dipper|Walks underwater along stream bottoms hunting bugs.;🦃|Wild Turkey|Can fly up to 55 mph in short bursts.;🦜|Hummingbird|Its heart can beat over 1,200 times a minute.;🦢|Trumpeter Swan|North America’s largest native waterfowl.;🦩|Sandhill Crane|Families dance by leaping and flapping together.;🦉|Snowy Owl|Can hear prey moving under the snow.;🦅|Bald Eagle|Its nests can weigh more than a ton.;🪶|Golden Eagle|Dives at speeds over 150 mph.;🐓|Sage Grouse|Males puff up yellow air sacs to show off.;🌈|Rainbow Feather|A gift from every bird in the West.'},
 {id:'bugs', n:'Bug Collection', e:'🐞', col:'#FF4539', b:0, s:5, k:1, nature:1, items:
  '🐜|Ant|Some ants can carry 50 times their body weight.;🐞|Ladybug|Can eat 5,000 aphids in its lifetime.;🦗|Cricket|You can estimate temperature by counting cricket chirps.;🐝|Honeybee|Bees do a “waggle dance” to share flower directions.;🦋|Monarch|Migrates up to 3,000 miles to Mexico.;🐛|Caterpillar|Has about 4,000 muscles, compared to about 600 in people.;🪲|Dung Beetle|Navigates using the Milky Way at night.;🕷️|Jumping Spider|Can leap 50 times its own body length.;🪳|Walkingstick|Some look so much like twigs birds fly right past.;🦟|Dragonfly|Catches over 90% of the prey it chases.;🪰|Firefly|Its light makes almost no heat.;🐌|Banana Slug|Can be as long as your forearm.;🦂|Scorpion|Glows bright blue-green under UV light.;💎|Jewel Beetle|Its shiny shell has no paint at all, just tiny structures.'},
 {id:'space', n:'Space Junk', e:'🛰️', col:'#4a5cff', b:1, s:6, k:2, items:
  '🔩|Lost Bolt|There are millions of tiny bits of junk orbiting Earth.;🧤|Astronaut Glove|A real glove floated away during a 1965 spacewalk.;🧰|Floating Toolbag|An astronaut lost one in 2008, and it orbited for months.;📡|Old Antenna|Some old satellites still beep with no one listening.;🛰️|Retired Satellite|Over 2,000 dead satellites still circle Earth.;🚀|Rocket Stage|Used rocket parts can orbit for decades.;🔭|Lens Cap|Even a lens cap moves faster than a bullet up there.;🌑|Moon Dust Jar|Moon dust smells like spent gunpowder, astronauts said.;☄️|Comet Ice|Comets are dirty snowballs from the edge of the solar system.;🪐|Ring Shard|Saturn’s rings are mostly water ice.;🛸|Mystery Saucer|Nobody knows where this came from.;🌌|Galaxy Marble|Holds a tiny swirl of stars (probably).;👨‍🚀|Golden Space Suit|Astronaut visors are coated with real gold.;⭐|Pocket Star|Handle with oven mitts.'},
 {id:'retro', n:'Retro Tech', e:'📼', col:'#EA55AB', b:0, s:6, k:1.5, items:
  '📼|VHS Tape|Be kind, rewind!;💾|Floppy Disk|Held about 1.44 megabytes, less than one phone photo.;📟|Pager|Beep beep! Call me back.;☎️|Rotary Phone|You had to spin the dial for every number.;📻|Transistor Radio|Made music portable in the 1950s.;📺|CRT TV|Heavy, warm and humming.;🕹️|Joystick|The arcade’s favorite steering wheel.;📷|Instant Camera|Shake it while it develops (you didn’t need to).;💿|Compact Disc|A CD spins up to 500 times a minute.;🎮|Handheld Console|Ran for hours on two AA batteries.;📠|Fax Machine|Sent pictures over phone lines, slowly.;🖥️|Beige Computer|Dial-up internet sounded like robots arguing.;🎞️|Film Reel|Movies used to be real strips of film.;🤖|Toy Robot 1985|Batteries not included.'},
 {id:'food', n:'Food Friends', e:'🍕', col:'#FBB99D', b:0, s:5, k:.8, items:
  '🍎|Apple Pal|Apples float because they’re about a quarter air.;🍌|Banana Buddy|Bananas are berries, but strawberries are not.;🥕|Carrot Chum|Carrots were purple before orange ones were bred.;🍕|Pizza Slice|Always the right answer.;🌮|Taco Twin|Crunchy or soft? Yes.;🍩|Donut Dude|The hole helps it cook evenly.;🧀|Cheese Wheel|Some cheeses age for over 10 years.;🍔|Burger Boss|Stacked high.;🍣|Sushi Roll|Rolled with a bamboo mat.;🥞|Pancake Stack|Syrup waterfall incoming.;🍦|Soft Serve|One lick at a time.;🧁|Cupcake Royal|Extra sprinkles, always.;🍉|Watermelon King|About 92% water.;🥐|Golden Croissant|Layer after buttery layer.;🎂|Mega Cake|For celebrating 100 games.'},
 {id:'wizard', n:'Wizard Gear', e:'🧙', col:'#5B2A86', b:1, s:6, k:2, items:
  '🕯️|Candle Stub|Lights the spellbook.;📜|Scroll of Sums|Casts long division.;🧪|Bubbling Potion|Smells like grape soda.;🪄|Wand of Oak|Oak wood is strong and fire-resistant.;🔮|Crystal Ball|Shows next week’s daily challenge (maybe).;🧹|Speedy Broom|Turbo mode included.;📕|Spellbook|Page 394: Turning homework into pizza.;🎩|Pointy Hat|Stars sewn on by hand.;🧿|Charm of Luck|Lucky payouts feel luckier.;🦉|Wise Familiar|Answers questions with more questions.;🌙|Moonstone Staff|Glows on full moons.;🐉|Pocket Dragon|Breathes warm air, great for cold hands.;⚡|Storm Orb|Holds a captured thunderstorm.;🧙|Archmage Robe|Woven from starlight.'},
 {id:'legends', n:'Arcade Legends', e:'🕹️', col:'#D5F367', b:0, s:6, k:1, items:
  '🐍|Neon Serpent|For clearing every Snake maze.;🧱|Brick Breaker|For smashing the wall.;🐤|Flapper Feather|For mind-the-gaps champions.;🏓|Golden Paddle|For Pong shutouts.;🃏|Memory Card|For perfect pairs.;🔨|Gopher Mallet|Bonk!;🔢|Tile 2048|Just for fun now.;❌|Tic-Tac Crown|Outsmarted the machine.;⚡|Reflex Bolt|Faster than a blink.;⌨️|Golden Keyboard|Home row hero.;🔴|Simon Pad|Watch. Remember. Repeat.;💣|Defused Mine|Tread carefully.;🟣|Connect-4 Disc|Off THE TIMMY’s lawn.;🏕️|Trailhead Flag|Held the camp.;🐸|Crossing Frog|Minded the traffic.;🪵|Timber Trophy|Cleared the lines.'},
 {id:'rocks', n:'Rocks & Gems', e:'💎', col:'#9fd8ff', b:1, s:6, k:1.5, nature:1, items:
  '🪨|Granite|Pikes Peak is made mostly of pink granite.;⚫|Obsidian|Volcanic glass sharp enough for ancient arrowheads.;🟤|Petrified Wood|Wood slowly replaced by stone over millions of years.;🔵|Turquoise|Formed when water seeps through copper-rich rock.;⚪|Quartz|The most common mineral on Earth’s surface.;🟣|Amethyst|Purple quartz colored by bits of iron.;🟢|Malachite|Its green bands come from copper.;🟡|Gold Nugget|Colorado’s 1859 gold rush started Denver.;🔴|Rhodochrosite|Colorado’s state mineral, bright red-pink.;🟠|Sunstone|Has copper flakes that sparkle.;💠|Aquamarine|Colorado’s state gem, found on Mount Antero.;💎|Diamond|Made of carbon squeezed deep underground.;🌠|Meteorite|A rock that fell from space.;🌈|Opal|Shows rainbow flashes from tiny silica spheres.'},
 {id:'weather', n:'Weather Wonders', e:'🌩️', col:'#64CDF5', b:1, s:5, k:1.2, nature:1, items:
  '☀️|Sunbeam|Sunlight takes about 8 minutes to reach Earth.;☁️|Cumulus Cloud|A puffy cloud can weigh as much as 100 elephants.;🌧️|Raindrop|Raindrops are shaped more like hamburger buns than tears.;❄️|Snowflake|Most snowflakes have six sides.;🌫️|Fog Bank|Fog is a cloud touching the ground.;🌈|Rainbow|You always see a rainbow with the sun behind you.;🌬️|Chinook Wind|A warm wind that can melt snow fast in Colorado.;⚡|Lightning Bolt|Hotter than the surface of the sun.;🌪️|Tornado|Colorado gets dozens of tornadoes most years.;🧊|Hailstone|Colorado’s Front Range is one of the hail capitals of the world.;🌀|Hurricane Eye|The calm center of a giant storm.;🌌|Aurora|Colorful lights made by solar wind hitting the air.'},
 {id:'trees', n:'Trees & Plants', e:'🌲', col:'#2f7a4f', b:0, s:5, k:1, nature:1, items:
  '🌱|Seedling|Every giant tree starts this small.;🍀|Clover|About 1 in 5,000 clovers has four leaves.;🌻|Sunflower|Young sunflowers follow the sun across the sky.;🌵|Prickly Pear|A cactus native to Colorado’s plains.;🍄|Fly Agaric|A mushroom is the “fruit” of a huge underground fungus.;🌿|Sagebrush|Smells strongly after rain.;🌷|Pasqueflower|Blooms while snow is still on the ground.;🌲|Ponderosa Pine|Its bark can smell like vanilla.;🍁|Sugar Maple|It takes about 40 gallons of sap to make 1 gallon of syrup.;🍂|Quaking Aspen|Whole groves can be one connected organism.;🌳|Bur Oak|Its acorns are some of the biggest in North America.;🪴|Bristlecone Pine|Some are nearly 5,000 years old.;🌸|Blue Columbine|Colorado’s state flower since 1899.;🌴|Giant Sequoia|The largest trees on Earth by volume.'},
 {id:'camp', n:'Camp Gear', e:'⛺', col:'#DD8B03', b:0, s:5, k:.8, items:
  '🔦|Flashlight|Always pack spare batteries.;🧭|Compass|The needle points to magnetic north.;🥾|Hiking Boots|Broken in and ready.;🎒|Backpack|Ten essentials inside.;🪓|Hatchet|For splitting kindling (with a grown-up).;🏕️|Tent|Pitched before dark.;🔥|Campfire Kit|Leave no trace: drown, stir, feel.;🍫|S’mores Pack|The best camp math: 1 + 1 + 1 = delicious.;🗺️|Trail Map|Marked with secret swimming spots.;🛶|Canoe Paddle|J-stroke master.;🪢|Climbing Rope|Knots tied by a pro.;🔭|Star Scope|Dark skies, bright stars.'},
 {id:'robots', n:'Robots', e:'🤖', col:'#c9ccd1', b:1, s:6, k:1.5, items:
  '🔋|Battery Bot|Runs on AAs and enthusiasm.;🧹|Vacuum Bot|Bumps into everything, cleans anyway.;🦾|Robo Arm|Lifts 10 times its weight.;🚗|Rover Bot|Drives itself to snack time.;🐕|Robo Dog|Never needs a walk (still wants one).;🛰️|Mars Rover|Real rovers have driven over 25 miles on Mars.;🧠|Thinking Bot|Calculates pi for fun.;🎨|Painter Bot|Only paints happy clouds.;🥁|Drummer Bot|Never misses a beat.;🦿|Walker Bot|Learned to dance by falling down a lot.;🤖|Mega Mech|Two stories tall.;👾|Pixel Bot|Escaped from an arcade game.'},
 {id:'music', n:'Music Makers', e:'🎸', col:'#E9B9F7', b:0, s:5, k:1, items:
  '🥁|Snare Drum|Rat-a-tat!;🎹|Keytar|A piano you can wear.;🎸|Electric Guitar|Turn it up to 11.;🎺|Trumpet|Sound comes from buzzing your lips.;🎷|Saxophone|Made of brass but counted as a woodwind.;🎻|Violin|Its bow is strung with horsehair.;🪕|Banjo|Twangy and bright.;🪗|Accordion|Squeezebox of joy.;🎤|Golden Mic|Sing it loud.;🪘|Hand Drum|The heartbeat of the band.;🎶|Perfect Pitch|Hears every note.;🎼|Symphony Score|Eighty players, one song.'},
 {id:'sports', n:'Sports Day', e:'🏆', col:'#F9BF01', b:0, s:5, k:1, items:
  '⚽|Soccer Ball|Has 32 panels on the classic design.;🏀|Basketball|Invented with a peach basket in 1891.;⚾|Baseball|Has 108 double stitches.;🏈|Football|Shaped to spiral through the air.;🎾|Tennis Ball|Fuzz helps it grip the racket.;🏓|Ping Pong|Balls are hollow and weigh about 2.7 grams.;🏒|Hockey Stick|Pucks are frozen before games so they bounce less.;⛸️|Ice Skates|Blades glide on a thin layer of water.;🏂|Snowboard|Colorado has some of the snowiest slopes around.;🥇|Gold Medal|Olympic golds are mostly silver inside.;🏆|Grand Trophy|For the arcade champion.;🎳|Strike Pin|All ten down.'},
 {id:'classics', n:'Arcade Classics', e:'🎟️', col:'#AB2372', b:0, s:5, k:1, classic:1, items: ''},
 {id:'cosmic', n:'Cosmic Mysteries', e:'🌌', col:'#4a5cff', b:4, s:4, k:1, items:
  '🕳️|Mini Black Hole|Its gravity is so strong not even light escapes.;🌟|Neutron Star|A teaspoon would weigh about a billion tons.;🌀|Spiral Galaxy|The Milky Way has 100 to 400 billion stars.;💫|Shooting Star|Usually a speck of dust smaller than a grain of sand.;🪐|Ring World|Jupiter, Uranus and Neptune have rings too.;☄️|Halley’s Comet|Visible from Earth about every 76 years (next: 2061).;🌑|Dark Matter Jar|Most of the universe’s matter can’t be seen.;🌞|Solar Flare|Can be as powerful as billions of bombs.;🌠|Meteor Shower|Earth passing through a comet’s dusty trail.;🛸|First Contact Badge|Hello from Wilderland!;✨|Stardust|You are made of atoms forged in old stars.;🔭|Edge of the Universe|About 46 billion light-years away.'},
 // ---- more collections ----
 {id:'desert', n:'Desert Dwellers', e:'🦂', col:'#e0b878', b:0, s:5, k:1, nature:1, items:
  '🦎|Gila Monster|One of only a few venomous lizards in the world.;🐍|Sidewinder|Moves sideways so less of its body touches hot sand.;🦂|Desert Scorpion|Glows blue-green under ultraviolet light.;🐪|Camel|Its hump stores fat, not water.;🦊|Fennec Fox|Its giant ears let heat escape.;🌵|Saguaro|Can live more than 150 years.;🦉|Elf Owl|The smallest owl, about the size of a sparrow.;🐢|Desert Tortoise|Spends most of its life in burrows.;🐇|Jackrabbit|Its huge ears help it stay cool.;🌄|Desert Sunrise|Deserts can freeze at night and bake by noon.'},
 {id:'rainforest', n:'Rainforest Canopy', e:'🦜', col:'#2f8a3a', b:0, s:6, k:1.3, nature:1, items:
  '🐸|Poison Dart Frog|Its bright colors warn: don’t eat me!;🦜|Scarlet Macaw|Can live 60 years or more.;🦥|Sloth|Moves so slowly that algae grows in its fur.;🐒|Howler Monkey|Its call can be heard 3 miles away.;🐆|Jaguar|Has the strongest bite of any big cat for its size.;🦋|Blue Morpho|Its wings flash bright blue as it flies.;🐍|Emerald Tree Boa|Bright green to hide among leaves.;🌺|Orchid|There are over 25,000 kinds of orchids.;🐜|Leafcutter Ant|They farm fungus on the leaves they carry.;🌳|Kapok Tree|Can grow taller than a 20-story building.'},
 {id:'arctic', n:'Arctic Explorers', e:'🐻‍❄️', col:'#c9f0ff', b:0, s:6, k:1.4, nature:1, items:
  '🐻‍❄️|Polar Bear|Its skin is black under the white-looking fur.;🦭|Harp Seal|Pups are born with fluffy white coats.;🐧|Penguin Pal|Penguins live in the south, polar bears in the north!;🦊|Arctic Fox|Its coat turns from brown to white in winter.;🐋|Narwhal|Its long tusk is actually a tooth.;🦉|Snowy Owl|Hunts during the long summer daylight.;🐺|Arctic Wolf|Can go days without food.;🦌|Caribou|Their hooves change shape with the seasons.;🧊|Iceberg|Most of an iceberg hides underwater.;🌌|Northern Lights|Caused by solar wind hitting the atmosphere.'},
 {id:'savanna', n:'Savanna Safari', e:'🦁', col:'#d9a066', b:0, s:6, k:1.4, nature:1, items:
  '🦁|Lion|A lion’s roar can be heard 5 miles away.;🦒|Giraffe|Its tongue is about 20 inches long.;🐘|Elephant|Uses its trunk like a hand, a hose and a nose.;🦓|Zebra|No two zebras have the same stripes.;🦏|Rhino|Its horn is made of the same stuff as your fingernails.;🦛|Hippo|Can hold its breath for 5 minutes.;🐆|Cheetah|Goes from 0 to 60 mph in about 3 seconds.;🦩|Flamingo|Pink from the shrimp and algae it eats.;🐗|Warthog|Kneels down to eat grass.;🌅|Acacia Sunset|Acacia trees have thorns to keep animals away.'},
 {id:'farm', n:'Farm Friends', e:'🐄', col:'#9fd08a', b:0, s:4, k:.8, nature:1, items:
  '🐄|Dairy Cow|A cow has one stomach with four parts.;🐖|Piglet|Pigs are smarter than many dogs.;🐑|Sheep|A sheep’s wool grows forever unless sheared.;🐐|Goat|Goats have rectangular pupils.;🐓|Rooster|Crows to say “this is my farm!”;🦆|Farm Duck|Ducklings follow the first thing they see.;🐴|Horse|Horses can sleep standing up.;🐇|Bunny Barn|Rabbits can turn their ears in different directions.;🚜|Tractor|Helps plant and harvest huge fields.;🌾|Wheat Field|One acre can make about 3,000 loaves of bread.'},
 {id:'pets', n:'Pet Parade', e:'🐶', col:'#f7a8cf', b:0, s:4, k:.8, nature:1, items:
  '🐶|Puppy|Dogs can smell about 10,000 times better than us.;🐱|Kitten|Cats sleep 12–16 hours a day.;🐹|Hamster|Stuffs food in its cheeks to carry it home.;🐠|Goldfish|Goldfish can remember things for months.;🐢|Turtle Buddy|Some turtles can breathe through their back ends!;🦜|Parrot|Some parrots can learn hundreds of words.;🐰|House Rabbit|Happy rabbits do a jump-twist called a binky.;🦎|Gecko|Can walk up glass with sticky toes.;🐭|Pet Mouse|Mice sing songs too high for us to hear.;🦮|Guide Dog|Trained to help people get around safely.'},
 {id:'myth', n:'Mythical Creatures', e:'🦄', col:'#b48cff', b:1, s:6, k:1.8, items:
  '🦄|Unicorn|The national animal of Scotland.;🐉|Dragon|Dragon stories exist all around the world.;🧜|Merfolk|Sailors told tales of half-fish singers.;🦅|Thunderbird|A giant bird from many Native stories, making thunder with its wings.;🐲|Sky Serpent|Brings rain in many old legends.;🧚|Sprite|Tiny and quick, loves flowers.;🐺|Moon Wolf|Howls only at the full moon.;🦁|Griffin|Half eagle, half lion, guards treasure.;🔥|Phoenix|Bursts into flame and is reborn.;🐙|Kraken|A sea monster big enough to swallow ships.'},
 {id:'pirate', n:'Pirate Cove', e:'🏴‍☠️', col:'#8D5B1D', b:0, s:5, k:1.2, items:
  '🗺️|Treasure Map|X marks the spot!;🦜|Ship’s Parrot|Squawks “pieces of eight!”;⚓|Anchor|Keeps the ship from drifting away.;🧭|Captain’s Compass|Always points home.;🪙|Gold Doubloon|Spanish gold coins, prized by pirates.;🔭|Spyglass|Spot ships far across the sea.;🏴‍☠️|Jolly Roger|The skull-and-bones flag.;💣|Cannonball|Boom!;⛵|Galleon|A tall sailing ship with many sails.;💎|Buried Treasure|Most pirates spent their treasure instead of burying it.'},
 {id:'castle', n:'Knights & Castles', e:'🏰', col:'#9a9aa8', b:0, s:5, k:1.2, items:
  '🛡️|Shield|Painted with the knight’s colors.;⚔️|Sword|Knights trained for years to use one.;🏰|Castle|Thick walls kept everyone safe.;🐴|War Horse|Wore armor too!;👑|Royal Crown|Worn by kings and queens.;🏹|Longbow|Could shoot arrows hundreds of yards.;🪖|Helmet|Had a slit to see through.;🐉|Castle Dragon|Every castle needs one (in stories).;🎺|Herald’s Trumpet|Announces the king.;🍗|Feast Leg|Medieval feasts lasted for hours.'},
 {id:'egypt', n:'Ancient Egypt', e:'🏺', col:'#F9BF01', b:1, s:5, k:1.5, items:
  '🔺|Great Pyramid|Was the tallest building on Earth for about 3,800 years.;🐈|Sacred Cat|Egyptians loved cats and kept them as family.;🏺|Canopic Jar|Held treasures for the afterlife.;📜|Papyrus|An early kind of paper made from reeds.;🪲|Scarab|A beetle symbol of the rising sun.;🦅|Falcon Statue|Symbol of the sky god.;👁️|Eye Charm|A good-luck symbol for protection.;🌊|The Nile|Floods made the land rich for farming.;🐫|Desert Caravan|Camels carried goods across the sand.;👑|Pharaoh’s Crown|The double crown stood for two kingdoms.'},
 {id:'inventions', n:'Great Inventions', e:'💡', col:'#ffe14f', b:0, s:6, k:1.3, items:
  '💡|Light Bulb|Many inventors improved it, not just one.;📞|Telephone|First call: “Come here, I want to see you.”;🖨️|Printing Press|Made books cheap enough for everyone.;🚲|Bicycle|Early bikes had no pedals.;✈️|Airplane|The first flight lasted 12 seconds.;🧲|Compass Needle|Invented in China over 2,000 years ago.;🔭|Telescope|Helped discover Jupiter’s moons.;💻|Computer|Early computers filled whole rooms.;📷|Camera|The first photo took 8 hours to expose.;🧷|Safety Pin|Invented in a few hours to pay a debt.'},
 {id:'planets', n:'Planet Parade', e:'🪐', col:'#4a5cff', b:1, s:6, k:1.6, nature:1, items:
  '☀️|The Sun|About 1.3 million Earths could fit inside.;🌑|Mercury|A year there is only 88 days.;🌕|Venus|The hottest planet, even hotter than Mercury.;🌍|Earth|The only planet known to have life.;🔴|Mars|Has the tallest volcano in the solar system.;🟠|Jupiter|Its Great Red Spot is a storm bigger than Earth.;🪐|Saturn|Light enough to float in a giant bathtub.;🔵|Uranus|Spins on its side.;🌀|Neptune|Has the fastest winds in the solar system.;⚪|Pluto|A dwarf planet with a heart-shaped glacier.'},
 {id:'volcano', n:'Volcano Lab', e:'🌋', col:'#ff5a2a', b:1, s:5, k:1.4, nature:1, items:
  '🌋|Shield Volcano|Gentle slopes built by runny lava.;🔥|Lava Flow|Can be over 2,000°F.;🪨|Pumice|A rock so full of air bubbles it floats.;💨|Ash Cloud|Volcanic ash can travel around the world.;♨️|Hot Spring|Heated by magma deep underground.;⛰️|Caldera|A huge crater left after a big eruption.;💎|Volcanic Glass|Obsidian forms when lava cools super fast.;🌊|Lava Delta|New land made when lava reaches the sea.;🧪|Sulfur Crystal|Smells like rotten eggs.;📈|Seismograph|Measures ground shaking before eruptions.'},
 {id:'toys', n:'Toys Through Time', e:'🧸', col:'#FF8A3C', b:0, s:5, k:1, items:
  '🪀|Yo-yo|One of the oldest toys in the world.;🧸|Teddy Bear|Named after a president who refused to hunt a bear cub.;🪁|Kite Toy|Flown for fun and science.;🎲|Dice|Some dice are over 5,000 years old.;🧩|Jigsaw|First made as maps for learning geography.;🚂|Toy Train|Wind it up and watch it go.;🪆|Nesting Dolls|Dolls inside dolls inside dolls.;🎈|Balloon|The first rubber balloons were made in 1824.;🛹|Skateboard|Started as surfboards with wheels.;🤖|Wind-up Robot|Clickety-clack across the table.'},
 {id:'treats', n:'Sweet Treats', e:'🍩', col:'#ff9fe8', b:0, s:4, k:.8, items:
  '🍩|Sprinkle Donut|Holes help them cook evenly.;🧁|Cupcake|Once called “cake in a cup.”;🍪|Cookie|Chocolate chip cookies were invented by accident.;🍫|Chocolate Bar|Made from cacao beans.;🍭|Lollipop|Lick, lick, lick.;🍦|Soft Serve|Swirly and cold.;🥧|Cherry Pie|Lattice tops let steam escape.;🍰|Cake Slice|Happy birthday to you!;🍬|Hard Candy|Made by boiling sugar.;🧇|Waffle|Little squares hold the syrup.'},
 {id:'breakfast', n:'Breakfast Club', e:'🥞', col:'#f2d9b0', b:0, s:4, k:.7, items:
  '🥞|Pancake Stack|Flip when you see bubbles.;🥓|Crispy Bacon|Sizzle sizzle.;🍳|Sunny Egg|One yolk or two?;🥐|Croissant|Has dozens of buttery layers.;🥣|Cereal Bowl|Snap, crackle, crunch.;🧃|Juice Box|A straw is all you need.;🍌|Breakfast Banana|Comes in its own wrapper.;🥯|Bagel|Boiled before it’s baked.;🫖|Teapot|Tea is the second most popular drink after water.;🍓|Berry Bowl|Strawberries have about 200 seeds outside.'},
 {id:'vehicles', n:'Things That Go', e:'🚀', col:'#64CDF5', b:0, s:6, k:1.3, items:
  '🚗|Race Car|Pit stops can take under 3 seconds.;🚌|School Bus|Yellow so drivers see it easily.;🚒|Fire Truck|Carries hundreds of feet of hose.;🚑|Ambulance|Its sign is written backward so mirrors read it right.;🚁|Helicopter|Can hover in one spot.;🚢|Cargo Ship|Can carry thousands of containers.;🚂|Steam Train|Puffed coal smoke across the country.;🛸|UFO|Unidentified (and probably friendly).;🚀|Rocket|Must reach 17,500 mph to orbit Earth.;🛰️|Satellite|There are thousands orbiting Earth.'},
 {id:'shells', n:'Seashell Shore', e:'🐚', col:'#ffd0e8', b:0, s:5, k:1, nature:1, items:
  '🐚|Conch|Hold it to your ear to hear the sea (sort of).;🦪|Oyster|Can make a pearl around a grain of sand.;🐌|Moon Snail|Drills tiny holes in clam shells.;⭐|Sea Star|Can regrow lost arms.;🦀|Sand Crab|Digs backward into the sand.;🌀|Nautilus|Has lived in the ocean for 500 million years.;🪸|Coral Bit|Coral is made of tiny animals.;💎|Sea Glass|Glass smoothed by waves for years.;🦞|Lobster|Can live over 100 years.;🌊|Wave Pool|Waves are energy moving through water.'},
 {id:'tokens', n:'Arcade Tokens', e:'🪙', col:'#DD8B03', b:0, s:6, k:1.2, items:
  '🪙|Copper Token|The very first coin in the slot.;🎟️|Ticket Strip|Feed it to the counter!;🕹️|Joystick Charm|Up, up, down, down…;👾|Pixel Invader|Beep boop.;🏆|Mini Trophy|For your first high score.;🔑|Cabinet Key|Opens any machine (just kidding).;💾|High Score Chip|Remembers every champion.;⭐|Star Token|Shines on the leaderboard.;💠|Crystal Token|Very rare, very shiny.;🌈|Rainbow Token|The rarest token of all.'},
 {id:'pixel', n:'Pixel Art', e:'👾', col:'#3affd5', b:0, s:5, k:1.1, items:
  '❤️|Pixel Heart|One more life!;🍄|Pixel Mushroom|Makes you grow (in games).;⭐|Pixel Star|Invincible for a bit!;🗡️|Pixel Sword|It’s dangerous to go alone.;💰|Pixel Coin|Ding!;🔑|Pixel Key|Opens the boss door.;🧱|Pixel Brick|Bonk it with your head.;👻|Pixel Ghost|Wakka wakka.;🏰|Pixel Castle|The princess is in another castle.;🐉|Pixel Dragon|The final boss.'},
 {id:'science', n:'Science Lab', e:'🧪', col:'#9fe8ff', b:0, s:5, k:1.2, items:
  '🧪|Test Tube|Bubbling with experiments.;🔬|Microscope|Shows things too small to see.;🧲|Magnet|Opposites attract!;⚗️|Flask|Chemists mix things carefully.;🧬|DNA Model|Your instructions for being you.;🌡️|Thermometer|Water freezes at 32°F.;🔋|Battery Cell|Stores energy as chemicals.;🦠|Friendly Microbe|Most germs are actually helpful.;🌋|Baking Soda Volcano|Fizzes when mixed with vinegar.;🚀|Bottle Rocket|Air pressure launches it.'},
 {id:'math', n:'Math Magic', e:'➗', col:'#D5F367', b:0, s:5, k:1.1, items:
  '➕|Plus Sign|Adding is the oldest math of all.;➗|Divide Sign|Splits things into equal parts.;📐|Triangle Ruler|Triangles are the strongest shape.;🔢|Number Blocks|Zero was invented in India.;♾️|Infinity|Bigger than any number you can name.;🥧|Pi|3.14159… and it never ends.;🎲|Probability Dice|Each side has a 1 in 6 chance.;🧮|Abacus|An ancient calculator with beads.;📏|Ruler|12 inches in a foot.;🔺|Pyramid Number|1, 3, 6, 10 — triangle numbers!'},
 {id:'cats', n:'Wild Cats', e:'🐅', col:'#FF8A3C', b:1, s:5, k:1.5, nature:1, items:
  '🐅|Tiger|Every tiger’s stripes are unique.;🐆|Snow Leopard|Uses its long tail like a scarf.;🦁|Mountain Lion|Also called cougar, puma or panther.;🐈|Lynx|Has fuzzy tufts on its ears.;🐾|Bobcat|Lives right here in Colorado.;🐆|Ocelot|Loves to swim.;🐈‍⬛|Black Panther|A leopard or jaguar with dark fur.;🐯|Clouded Leopard|Can climb down trees headfirst.;🦁|White Lion|Rare and very special.;👑|Lion King|Kings of the savanna.'},
 {id:'sharks', n:'Shark Week', e:'🦈', col:'#2fa8e0', b:1, s:5, k:1.5, nature:1, items:
  '🦈|Great White|Can smell a drop of blood in a pool.;🐋|Whale Shark|The biggest fish in the world, and it eats plankton.;🔨|Hammerhead|Its wide head helps it find prey.;🐟|Nurse Shark|Rests on the sea floor.;🦓|Zebra Shark|Spotted as an adult, striped as a baby.;🌑|Lantern Shark|Glows in the dark deep sea.;🦷|Shark Tooth|Sharks can grow thousands of teeth in a lifetime.;🐠|Reef Shark|Patrols coral reefs.;🧊|Greenland Shark|Can live over 250 years.;⚡|Mako|The fastest shark in the sea.'},
 {id:'frogs', n:'Frogs & Toads', e:'🐸', col:'#6fd46a', b:0, s:4, k:.9, nature:1, items:
  '🐸|Tree Frog|Sticky toe pads help it climb.;🐸|Bullfrog|Its call sounds like a cow mooing.;🐸|Glass Frog|You can see its heart through its belly.;🐸|Horned Frog|Has a giant mouth.;🐸|Wood Frog|Can freeze solid in winter and thaw out alive.;🐸|Tomato Frog|Bright red and puffy.;🐸|Flying Frog|Glides between trees with webbed feet.;🐸|Toad|Toads have bumpy, dry skin.;🐸|Tadpole|Starts life with a tail and gills.;🐸|Golden Frog|Waves to other frogs.'},
 {id:'peaks', n:'Colorado Peaks', e:'🏔️', col:'#8a8e94', b:1, s:5, k:1.4, nature:1, items:
  '🏔️|Pikes Peak|Inspired the song “America the Beautiful.”;⛰️|Mount Elbert|Colorado’s tallest peak at 14,440 feet.;🗻|Longs Peak|The northernmost fourteener.;🏔️|Maroon Bells|Among the most photographed mountains.;🌲|Mount Evans|Has one of the highest paved roads.;❄️|Quandary Peak|A favorite first fourteener.;🦌|Elk Herd|Thousands live in the Rockies.;🌼|Columbine|Colorado’s state flower.;🐐|Mountain Goat|Climbs cliffs with grippy hooves.;🌄|Alpenglow|Mountains glow pink at sunrise.'},
 {id:'stars', n:'Constellations', e:'✨', col:'#14204a', b:1, s:5, k:1.4, nature:1, items:
  '🏹|Orion|The hunter with a bright belt of three stars.;🐻|Big Dipper|Part of the Great Bear.;⭐|North Star|Stays in almost the same spot all night.;🦂|Scorpius|Has a red star for a heart.;🦢|Cygnus|The swan flying along the Milky Way.;🦁|Leo|The lion of spring skies.;👑|Cassiopeia|Shaped like a W.;🐟|Pisces|Two fish tied together.;👯|Gemini|The twins.;🌌|Milky Way|Our home galaxy, seen as a glowing band.'},
 {id:'monsters', n:'Friendly Monsters', e:'👹', col:'#a64be0', b:0, s:5, k:1.1, items:
  '👻|Shy Ghost|Says boo very quietly.;🧟|Snack Zombie|Only wants cookies.;👾|Space Blob|Wiggles when happy.;🦕|Lake Monster|Waves from the water.;🐙|Tickle Tentacle|Gives eight hugs at once.;👹|Grumpy Ogre|Grumpy until breakfast.;🧛|Night Owl Vampire|Sleeps all day, plays all night.;🦖|Under-Bed Dino|Guards you from nightmares.;🐲|Pocket Dragon|Fits in your backpack.;👁️|One-Eyed Wobbler|Winks a lot.'},
 {id:'heroes', n:'Super Powers', e:'🦸', col:'#FF4539', b:1, s:6, k:1.6, items:
  '⚡|Super Speed|Faster than a speeding ticket.;🦾|Super Strength|Lift a whole cabinet.;🕊️|Flight|Soar over the arcade.;👻|Invisibility|Sneak to the prize counter.;🔥|Fire Hands|Toasts marshmallows instantly.;❄️|Ice Breath|Instant slushies.;🧠|Mind Reading|Know what the CPU will do.;⏱️|Time Freeze|Pause any game in real life.;🌀|Teleport|Blink to any machine.;🛡️|Force Field|Nothing gets through.'},
 {id:'garden', n:'Garden Patch', e:'🥕', col:'#7cc46a', b:0, s:4, k:.8, nature:1, items:
  '🥕|Carrot Patch|Carrots grow underground.;🍅|Tomato Vine|Tomatoes are fruits!;🥒|Cucumber|Mostly water.;🌽|Sweet Corn|Each strand of silk becomes a kernel.;🎃|Garden Pumpkin|Can grow over 2,000 pounds.;🥔|Potato|The first vegetable grown in space.;🫑|Bell Pepper|Turns from green to red as it ripens.;🧅|Onion|Makes you cry by releasing a gas.;🍓|Strawberry Plant|Sends out runners to make new plants.;🐛|Garden Caterpillar|Will become a butterfly.'},
 {id:'night', n:'Night Creatures', e:'🦉', col:'#14204a', b:0, s:5, k:1.1, nature:1, items:
  '🦉|Barn Owl|Can hunt in total darkness by sound.;🦇|Little Brown Bat|Eats hundreds of bugs an hour.;🦝|Night Raccoon|Washes its food (sometimes).;🦔|Night Hedgehog|Snuffles around after dark.;🐺|Coyote|Howls to talk with its pack.;🪲|Firefly|Glows to find friends.;🐈‍⬛|Alley Cat|Sees six times better than us at night.;🦊|Night Fox|Its eyes shine in headlights.;🕷️|Orb Weaver|Spins a new web every night.;🌙|Full Moon|Lights up the night for every creature.'},
 {id:'circus', n:'Big Top Circus', e:'🎪', col:'#EA55AB', b:0, s:5, k:1.1, items:
  '🎪|Big Top|The biggest tent in town.;🤹|Juggler|Keeps five balls in the air.;🤸|Acrobat|Flips through the air.;🎈|Balloon Animal|Squeak squeak twist.;🍿|Popcorn Box|Pop!;🎠|Carousel|Round and round.;🦭|Clever Seal|Balances a ball on its nose.;🎡|Ferris Wheel|The first one was 264 feet tall.;🧁|Cotton Candy|Spun from melted sugar.;🎩|Ringmaster Hat|Ladies and gentlemen!'},
 {id:'magic', n:'Magic Tricks', e:'🎩', col:'#5B2A86', b:0, s:5, k:1.2, items:
  '🎩|Top Hat|Rabbit not included.;🐇|Magic Rabbit|Pops out when you least expect it.;🃏|Card Trick|Is this your card?;🪄|Wand Tap|Abracadabra!;🔮|Fortune Ball|Ask it anything.;🧣|Endless Scarf|Keeps coming and coming.;🕊️|Dove|Appears from a handkerchief.;🪙|Vanishing Coin|Now you see it…;🎭|Mystery Mask|Who could it be?;✨|Grand Finale|Ta-da!'},
 {id:'explorers', n:'Space Explorers', e:'👨‍🚀', col:'#0b1030', b:1, s:6, k:1.7, items:
  '👨‍🚀|Astronaut|Grows up to 2 inches taller in space.;🚀|Moon Rocket|Took 3 days to reach the Moon.;🌕|Moon Footprint|Will stay for millions of years — no wind to erase it.;🛰️|Space Station|Orbits Earth every 90 minutes.;🔭|Space Telescope|Sees galaxies billions of years old.;🤖|Mars Rover|Drives very, very slowly on purpose.;🍕|Space Food|Astronauts eat tortillas instead of bread (no crumbs!).;🧑‍🔬|Mission Control|Watches every second of the mission.;🌌|Deep Space Probe|Has left our solar system.;🪐|Ring Explorer|Flew between Saturn and its rings.'},
 {id:'fossils', n:'Fossil Dig', e:'🦴', col:'#c8b078', b:1, s:5, k:1.3, nature:1, items:
  '🦴|Dino Bone|Fossils are bones turned to stone.;🐚|Ammonite|A spiral shell from the dinosaur age.;🪲|Amber Bug|Trapped in tree sap millions of years ago.;🦷|Megalodon Tooth|From a shark as long as a bus.;🌿|Fern Fossil|Plant prints in stone.;🐟|Fish Fossil|Found on mountain tops that were once sea.;🥚|Dino Nest|Some dinosaurs cared for their babies.;🦣|Mammoth Tusk|Mammoths lived during the Ice Age.;🐾|Trackway|Footprints show how dinosaurs walked.;🔨|Rock Hammer|Every paleontologist’s best friend.'},
 // seasonal
 {id:'winter', n:'Winter Wonderland', e:'⛄', col:'#c9f0ff', b:1, s:5, k:1.5, season:'winter', items:
  '⛄|Snow Pal|Every snowflake is a little different.;🧣|Cozy Scarf|Hand-knit.;🧤|Mittens|Warmer than gloves because fingers share heat.;🛷|Sled|Fastest down the hill.;❄️|Crystal Flake|Snow is clear, but it looks white because of scattered light.;☕|Cocoa Mug|Extra marshmallows.;🎿|Ski Set|Ready for fresh powder.;🦌|Reindeer|Their eyes turn blue in winter to see in the dark.;🐧|Penguin Pal|Emperor penguins huddle to stay warm.;🏔️|Peak of Winter|Colorado has 58 peaks over 14,000 feet.'},
 {id:'spring', n:'Spring Bloom', e:'🌷', col:'#ffd0e8', b:1, s:5, k:1.5, season:'spring', items:
  '🌷|Tulip|Tulip bulbs were once worth more than houses.;🐣|Chick|Hatches by pecking with a tiny “egg tooth.”;🌱|Sprout|Spring rain wakes up seeds.;🐝|Busy Bee|Bees visit about 2 million flowers to make a pound of honey.;🌈|Spring Rainbow|Sun plus rain equals rainbow.;🦋|Spring Butterfly|Tastes with its feet.;🐸|Peeper Frog|Spring peepers can be heard a mile away.;🪺|Bird Nest|Robins line nests with mud.;🌸|Cherry Blossom|Bloom for only about a week.;☔|Golden Umbrella|For April showers.'},
 {id:'summer', n:'Summer Splash', e:'🏖️', col:'#ffe14f', b:1, s:5, k:1.5, season:'summer', items:
  '🩴|Flip Flops|Slap slap slap.;🍉|Melon Slice|Spit the seeds!;🏖️|Beach Chair|Front row to the waves.;🕶️|Shades|Cool in every way.;🪁|Kite|Kites were invented in China over 2,000 years ago.;🏄|Surfboard|Hang ten.;🍦|Ice Pop|Melts fast, eat faster.;🐚|Conch Shell|Hold it up and “hear the ocean.”;🐬|Summer Dolphin|Jumps for joy.;☀️|Golden Sun|Longest day of the year!'},
 {id:'fall', n:'Fall Harvest', e:'🍂', col:'#DD8B03', b:1, s:5, k:1.5, season:'fall', items:
  '🍂|Fallen Leaf|Leaves change color as trees stop making green chlorophyll.;🎃|Pumpkin|Pumpkins are fruits.;🌽|Corn Cob|An ear of corn has about 800 kernels.;🍎|Harvest Apple|Over 7,500 kinds of apples exist.;🦃|Harvest Turkey|Only male turkeys gobble.;🥧|Pie Slice|Pumpkin pie with whipped cream.;🦔|Leaf Pile Hedgehog|Hibernates through winter.;🌰|Acorn|One oak can drop 10,000 acorns in a good year.;🦉|Harvest Moon Owl|The harvest moon rises right after sunset.;🍁|Golden Maple|The glow of October.'},
 // prestige (needs Golden Stars)
 // ---- the most expensive prizes: price ladders that unlock one or two at a time as your Rebirths grow ----
 {id:'treasure', n:'Legendary Treasures', e:'🏺', col:'#ff4539', r:5, ladder:[5e9, 1000], noCap:1, items:
  '🏺|Ancient Arcade Urn|Full of tokens from 1979.;🗡️|Sword in the Cabinet|Only a true gamer can pull it out.;🪙|Coin of the First Quarter|The very first quarter ever played.;📜|Scroll of Infinite Lives|Read it and never lose again.;🧭|Compass to High Score|Always points to the top of the board.;🛡️|Shield of the Final Boss|Dented from a million battles.;🔱|Trident of Tickets|Spears tickets from the sea.;🏆|Cup of Champions|Too heavy to lift alone.'},
 {id:'vault', n:'Vault of Wonders', e:'🏛️', col:'#4a5cff', r:6, ladder:[3e12, 1000], noCap:1, items:
  '🪐|Ringed Planet|A whole planet, rings included.;🌠|Bottled Shooting Star|Make a wish. Any wish.;🌀|Pocket Galaxy|Spins forever on your shelf.;☄️|Captured Comet|Still a little warm.;🔭|Telescope of Tomorrow|Shows next week’s high scores.;🛸|Arcade Mothership|Holds a billion cabinets.;🌌|Nebula in a Jar|Glows every color at once.;⏳|Hourglass of Time|Pause any game, any time.;🌞|Tame Sun|Gentle, warm and very bright.;🕳️|Friendly Black Hole|Eats only bad luck.'},
 {id:'diavault', n:'Diamond Vault', e:'💠', col:'#9fe8ff', r:7, starLadder:[500,1000,2500,5000,10000,25000,50000,100000,250000,1000000], items:
  '💠|Diamond Joystick|Every move is a perfect move.;🦄|Crystal Unicorn|Gallops across the leaderboard.;🐲|Diamond Dragon|Breathes sparkles instead of fire.;🏯|Floating Sky Arcade|An arcade above the clouds.;🌈|Solid Rainbow|You can walk on it.;👁️|All-Seeing Gem|Sees every hidden secret.;🎇|Eternal Fireworks|The show never ends.;🌍|Wilderland Globe|The whole world, in your hands.;🪽|Wings of Legend|Lift any score to the sky.;♾️|The Infinity Ticket|Worth more than every ticket ever printed.'},
 {id:'golden', n:'Golden Hall', e:'⭐', col:'#F9BF01', prestige:1, items:
  '🌟|Golden Star Pin|For your first Rebirth.;🏅|Gilded Medal|Shines brighter every Rebirth.;👑|Golden Crown|Rule the arcade.;🗿|Golden Statue|They built a statue in your honor.;🦚|Golden Peacock|Feathers of pure light.;🐉|Golden Dragon|Hoards tickets instead of gold.;🏰|Golden Castle|Your own arcade kingdom.;🌋|Golden Volcano|Erupts with confetti.;🪐|Golden Planet|Ringed with ticket stubs.;☀️|Golden Sun|Brighter than a thousand Turbo runs.;🌌|Golden Galaxy|A billion golden stars.;♾️|The Infinite Ticket|Worth everything. And then some.'},
];

// ---- more sets (prizes-more.js) go in before the seasonal ones ----
if (window.WLP_MORE && window.WLP_MORE.length) { const at = COLS.findIndex(c => c.id == 'winter'); COLS.splice(at < 0 ? COLS.length : at, 0, ...window.WLP_MORE.filter(m => !COLS.some(c => c.id == m.id))); }
// ---- themes for the collection filters ----
const THEMES = [['animals','🐾','Animals'],['ocean','🌊','Ocean'],['nature','🌲','Nature & Science'],['space','🪐','Space'],['food','🍕','Food'],['fantasy','🐉','Fantasy'],['history','🏰','History'],['tech','🤖','Tech'],['arcade','🕹️','Arcade'],['hobbies','🎨','Hobbies & Sports'],['seasons','🎉','Seasons & Holidays'],['mines','⛏️','Mine Relics'],['royal','👑','Wilderland & Vaults']];
const TH_OF = {forest:'animals',invasive:'nature',ocean:'ocean',dino:'animals',birds:'animals',bugs:'animals',space:'space',retro:'tech',food:'food',wizard:'fantasy',legends:'arcade',rocks:'nature',weather:'nature',trees:'nature',camp:'hobbies',robots:'tech',music:'hobbies',sports:'hobbies',classics:'arcade',cosmic:'space',desert:'animals',rainforest:'animals',arctic:'animals',savanna:'animals',farm:'animals',pets:'animals',myth:'fantasy',pirate:'history',castle:'history',egypt:'history',inventions:'tech',planets:'space',volcano:'nature',toys:'hobbies',treats:'food',breakfast:'food',vehicles:'tech',shells:'ocean',tokens:'arcade',pixel:'arcade',science:'nature',math:'nature',cats:'animals',sharks:'ocean',frogs:'animals',peaks:'nature',stars:'space',monsters:'fantasy',heroes:'fantasy',garden:'food',night:'animals',circus:'hobbies',magic:'fantasy',explorers:'space',fossils:'nature',winter:'seasons',spring:'seasons',summer:'seasons',fall:'seasons',treasure:'royal',vault:'royal',diavault:'royal',golden:'royal'};
COLS.forEach(C => { if (!C.th) C.th = TH_OF[C.id] || 'hobbies'; });
W.THEMES = THEMES;
// ---- set bonuses: bigger and rarer sets give a bigger permanent multiplier (old ×1.2 sets give at least ×1.2) ----
const topR = C => C.prestige || C.starLadder ? 7 : C.ladder ? C.r : C.classic ? 4 : Math.min(7, (C.b||0) + (C.s||1) - 1);
const setBonus = C => { const n = C.size || (C.items ? C.items.split(';').filter(Boolean).length : 16); return Math.max(1.2, Math.round((1.1 + .03*topR(C) + .006*n) * 100) / 100); };
W.setBonus = id => { const C = COLS.find(c => c.id == id); return C ? setBonus(C) : 1; };
// ---- Mega Sets: finish every set in a group for a big bonus and a title ----
const MEGA = [
  {id:'seas',    e:'🌊', n:'Master of the Seas',   t:'Master of the Seas', mult:2,  sets:['ocean','coral','deepsea','sharks','shells','merfolk']},
  {id:'wild',    e:'🦁', n:'Wild Kingdom',          t:'Wildlife Ranger',    mult:2,  sets:['forest','savanna','rainforest','arctic','desert','outback','cats','reptiles']},
  {id:'sky',     e:'🦅', n:'Ruler of the Skies',    t:'Sky Ruler',          mult:1.5,sets:['birds','raptors','butterflies','flight']},
  {id:'prehist', e:'🦖', n:'Prehistoric Pro',       t:'Fossil Finder',      mult:1.5,sets:['dino','fossils','iceage']},
  {id:'stars',   e:'🚀', n:'Starship Commander',    t:'Starship Commander', mult:2,  sets:['space','planets','stars','explorers','aliens','wonders','cosmic']},
  {id:'feast',   e:'🍽️', n:'Grand Feast',           t:'Master Chef',        mult:1.5,sets:['food','treats','breakfast','candy','pizza','veggies','bakery','fruits','smoothies']},
  {id:'myth',    e:'🐉', n:'Legends & Myths',       t:'Dragon Tamer',       mult:2,  sets:['myth','beasts','dragons','wizard','potions','fairy']},
  {id:'history', e:'🏛️', n:'Time Keeper',           t:'Historian',          mult:2,  sets:['egypt','greece','maya','vikings','castle','armory','ninja','pirate','westernlife','timetravel']},
  {id:'tech',    e:'🤖', n:'Tech Genius',           t:'Inventor',           mult:1.5,sets:['robots','robofactory','coding','inventions','retro','trains','vehicles','backyard','science']},
  {id:'arcade',  e:'🕹️', n:'Arcade Champion',       t:'Arcade Champion',    mult:2,  sets:['legends','classics','tokens','pixel','pixelheroes','workshop','tickets','tdarsenal','boardgames']},
  {id:'party',   e:'🎉', n:'Holiday Hero',          t:'Holiday Hero',       mult:2,  sets:['winter','spring','summer','fall','spooky','feast','friendship','newyear','birthday']},
  {id:'mines',   e:'⛏️', n:'Mine Master',           t:'Mine Master',        mult:3,  sets:['mr_soil','mr_stone','mr_crystal','mr_magma','mr_core','mr_cosmic','mr_ice','mr_fungal','mr_ruins','mr_sunken','mr_clock','mr_candy','mr_jungle','mr_dragon','mr_desert','mr_cathedral','mr_cloud','mr_rift','mr_neon','mr_void','mr_armageddon']},
  {id:'royal',   e:'👑', n:'Wilderland Royalty',    t:'Wilderland Royalty', mult:5,  sets:['royal','golden','diavault','vault','treasure']},
];
W.MEGA = MEGA;
W.megaStatus = P => { const d = P.colDone||{}; return MEGA.map(M => { const have = M.sets.filter(id => d[id]).length; return {...M, have, size:M.sets.length, done: have >= M.sets.length}; }); };

// The original 16 prizes keep their ids, so old saves show up in the new Trophy Room.
const CLASSICS = [['sticker','Sticker Pack','common','Stick it on everything.'],['bracelet','Glow Bracelet','common','Glows at the arcade after dark.'],['ball','Bouncy Ball','common','Bounces higher than you think.'],['snake','Rubber Snake','common','Not a real snake. Probably.'],
  ['pin','Mountain Pin','rare','A badge for every trail.'],['moose','Plush Moose','rare','Extremely huggable.'],['lamp','Lava Lamp','rare','Blobs go up, blobs come down.'],['robot','Pinecone Robot','rare','Built from the forest floor.'],
  ['geode','Crystal Geode','epic','Crack it open for sparkles.'],['fox','Neon Fox','epic','Glows in the dark.'],['pickaxe','Golden Pickaxe','epic','Straight from Deep Mines.'],['globe','Aurora Globe','epic','Northern lights in a jar.'],
  ['trophy','Golden Trophy','legendary','The classic prize.'],['egg','Dragon Egg','legendary','Warm to the touch.'],['moon','Moon Rock','legendary','From way up there.'],['crown','Crown of Wilderland','legendary','For the ruler of the arcade.']];
const CLASSIC_EMOJI = {sticker:'🏷️',bracelet:'📿',ball:'🔴',snake:'🐍',pin:'📍',moose:'🫎',lamp:'🪔',robot:'🤖',geode:'🪨',fox:'🦊',pickaxe:'⛏️',globe:'🔮',trophy:'🏆',egg:'🥚',moon:'🌕',crown:'👑'};

let CAT = null, BYID = {};
const build = classicArt => {
  if (CAT) return CAT; CAT = [];
  COLS.forEach(C => { const items = [];
    if (C.classic) CLASSICS.forEach(([id,n,r,d],i) => items.push({id, n, d, e:CLASSIC_EMOJI[id], art:classicArt && classicArt[id], r:R.findIndex(x=>x.id==r), f:(i%4)/4}));
    else C.items.split(';').filter(Boolean).forEach((row, i, arr) => { const [e, n, d] = row.split('|');
      let r, f; if (C.prestige) { r = 7; f = 0; } else if (C.ladder || C.starLadder) { r = C.r; f = i / arr.length; } else { const pos = i * C.s / arr.length; r = C.b + Math.floor(pos); f = pos - Math.floor(pos); }
      items.push({id:C.id+'_'+i, n, d, e, r, f}); });
    items.forEach((it, i) => { it.col = C.id; it.colName = C.n;
      it.price = C.prestige ? 1e12 * Math.pow(1000, i) : C.ladder ? nice(C.ladder[0] * Math.pow(C.ladder[1], i)) : C.starLadder ? 1e15 : nice(R[it.r].base * (1 + 3*it.f) * (C.k||1)); if (C.noCap) it.noCap = 1;
      // ONLY Wilderland prizes cost Golden Stars. Mythic and Cosmic cost tickets (Cosmic never comes from capsules).
      if (C.prestige) it.sp = 10 * Math.pow(2, i); else if (C.starLadder) it.sp = C.starLadder[i]; else if (it.r === 7) it.sp = 25 + Math.round(it.f * 35);
      if (C.season) it.season = C.season;
      CAT.push(it); BYID[it.id] = it; });
    C.size = items.length; });
  // A monument you can always buy one more of: each one costs 10× the last.
  const mon = {id:'monument', n:'Wilderland Monument', d:'Costs Golden Stars, doubling each time. There is always another.', e:'🗽', r:7, col:'golden', colName:'Golden Hall', repeat:1, price:1e6};
  CAT.push(mon); BYID.monument = mon;
  return CAT; };
W.catalog = build;

// ---------------- Golden Star perks: every Star prize gives permanent power that survives every Rebirth ----------------
const PERK_GAMES = ['snake','breakout','flappy','pong','memory','whack','tictactoe','reaction','typing','simon','mines','connect4','td','crossing','stack','rootout','trace','idle'];
const GNAME = {snake:'Snake',breakout:'Breakout',flappy:'Flapper',pong:'Pong',memory:'Memory Match',whack:'Whack-a-Gopher',tictactoe:'Tic-Tac-Toe',reaction:'Reaction Test',typing:'Typing Race',simon:'Simon Says',mines:'Minesweeper',connect4:'Connect 4',td:'Trailhead Defense',crossing:'Critter Crossing',stack:'Timber Stack',rootout:'Root Out the Corruption',trace:'Trace & Write',idle:'Deep Mines'};
const HEAD_EXP = [['claw','Claw Machine'],['booth','Prize Booth'],['snack','Snack Bar'],['row','Cabinet Row']];
const PERK_KINDS = ['all','game','learn','jack','workshop','combo','critter','buff','game','all'];
const r2 = x => Math.round(x*100)/100;
const mkPerk = (k, s, si) => { const q = Math.pow(s, .75), w = Math.pow(s, .6);
  switch (k) {
    case 'all': return {k, v:r2(1 + .12*q), t:'×'+r2(1 + .12*q)+' ALL tickets'};
    case 'game': { const g = PERK_GAMES[si % PERK_GAMES.length], v = r2(1 + .5*q); return {k, g, v, t:'×'+v+' payouts on '+GNAME[g]}; }
    case 'learn': return {k, v:r2(1 + .25*q), t:'×'+r2(1 + .25*q)+' Learn mode bonus'};
    case 'jack': return {k, v:r2(1 + .1*w), t:'×'+r2(1 + .1*w)+' jackpot chance'};
    case 'head': { const [x, nm] = HEAD_EXP[si % 4], n = Math.max(1, Math.round(3*w)); return {k, x, n, t:'Start every Rebirth with '+nm+' Lv '+n}; }
    case 'combo': return {k, v:r2(1 + .08*w), t:'Combo meter ×'+r2(1 + .08*w)+' stronger'};
    case 'critter': return {k, v:r2(1 + .1*w), t:'Golden critters ×'+r2(1 + .1*w)+' more often'};
    case 'workshop': { const n = Math.max(1, Math.round(1.5*Math.sqrt(s))); return {k, n, t:'Start every Rebirth with Ticket Booster Lv '+n+' on every machine'}; }
    case 'buff': return {k, v:r2(1 + .08*w), t:'Critter boosts last ×'+r2(1 + .08*w)+' longer and hit ×'+r2(1 + .08*w)+' harder'};
  } };
let STAR_ITEMS = null;
const starItems = () => { if (STAR_ITEMS) return STAR_ITEMS; build(); STAR_ITEMS = []; let si = 0;
  CAT.forEach(it => { if (!(it.sp || it.repeat)) return;
    it.perk = it.repeat ? {k:'all', v:2, t:'×2 ALL tickets for each one you own (stacks)'} : mkPerk(PERK_KINDS[si % PERK_KINDS.length], it.sp, Math.floor(si / PERK_KINDS.length) + si);
    si++; STAR_ITEMS.push(it); });
  return STAR_ITEMS; };
W.perkOf = it => { starItems(); return it.perk || null; };
// Combined power of every Star prize you own. Prizes are never reset, so these survive every Rebirth.
W.perks = P => { const o = {all:1, learn:1, jack:1, combo:1, critter:1, buff:1, game:{}, head:{}, workshop:0, count:0}; const own = P.prizes||{};
  starItems().forEach(it => { const n = own[it.id]|0; if (!n) return; const k = it.perk; o.count++;
    if (it.repeat) { o.all *= Math.pow(2, n); return; }
    if (k.k == 'game') o.game[k.g] = (o.game[k.g]||1) * k.v; else if (k.k == 'head') o.head[k.x] = (o.head[k.x]||0) + k.n; else if (k.k == 'workshop') o.workshop += k.n; else o[k.k] *= k.v; });
  return o; };
W.perkLines = P => { const o = W.perks(P), L = [], f = v => '×'+W.fmt(r2(v));
  if (o.all > 1) L.push(['💫','All tickets',f(o.all)]); if (o.learn > 1) L.push(['📚','Learn mode bonus',f(o.learn)]);
  if (o.jack > 1) L.push(['🎰','Jackpot chance',f(o.jack)]); if (o.combo > 1) L.push(['🔥','Combo meter',f(o.combo)]); if (o.critter > 1) L.push(['🦊','Golden critters appear',f(o.critter)]);
  if (o.buff > 1) L.push(['⚡','Critter boosts (length & power)',f(o.buff)]);
  Object.keys(o.game).forEach(g => L.push(['🕹️', GNAME[g]+' payouts', f(o.game[g])]));
  Object.keys(o.head).forEach(x => L.push(['🏗️', 'Rebirth head start: '+(HEAD_EXP.find(h=>h[0]==x)||[0,x])[1], 'Lv '+o.head[x]]));
  if (o.workshop) L.push(['🛠️','Rebirth head start: Ticket Booster on every machine','Lv '+o.workshop]);
  return L; };
// Levels you start each Rebirth with (also applied the moment you buy a head-start prize).
W.headStart = P => { const o = W.perks(P), exp = {}, upg = {}; Object.keys(o.head).forEach(x => exp[x] = o.head[x]);
  const ph = window.WLE && window.WLE.ptHead ? window.WLE.ptHead(P) : {boost:0, expLv:0}; if (ph.expLv && window.WLE) window.WLE.EXP.forEach(x => exp[x.k] = Math.max(exp[x.k]||0, ph.expLv));
  const boost = Math.max(o.workshop||0, ph.boost||0);
  if (boost) PERK_GAMES.forEach(g => upg[g] = {boost}); return {exp, upg}; };
W.applyHead = P => { const h = W.headStart(P), exp = {...(P.exp||{})}, upg = {...(P.upg||{})}; let ch = false;
  Object.keys(h.exp).forEach(x => { if ((exp[x]|0) < h.exp[x]) { exp[x] = h.exp[x]; ch = true; } });
  Object.keys(h.upg).forEach(g => { const cur = {...(upg[g]||{})}; if ((cur.boost|0) < h.upg[g].boost) { cur.boost = h.upg[g].boost; upg[g] = cur; ch = true; } });
  return ch ? {exp, upg} : null; };
W.cols = COLS;
const priceOf = (it, P) => it.price;
const starPrice = (it, P) => it.repeat ? 100 * Math.pow(2, (P.prizes||{})[it.id]||0) : (it.sp||0);
const isStar = it => !!(it.sp || it.repeat);
const freeStars = P => Math.max(0, (P.stars||0) - (P.starsSpent||0));
// What the Wilderland prizes you own cost in Golden Stars (used to refund stars spent on things stars no longer buy).
W.starCostOwned = P => { build(); let t = 0; const own = P.prizes||{}; CAT.forEach(it => { const n = own[it.id]|0; if (!n || !(it.sp || it.repeat)) return; if (it.repeat) { for (let k=0;k<n;k++) t += 100*Math.pow(2,k); } else t += it.sp * n; }); return t; };

// ---------------- multipliers ----------------
const MSHOP = [
  {k:'global', n:'Ticket Multiplier', d:'Every ticket you earn ×1.13 per level (multiplies)', max:Infinity, cost:l=>150*Math.pow(1.32,l), eff:l=>Math.pow(1.13,Math.min(l,5000)), show:l=>'×'+W.fmt(Math.pow(1.13,Math.min(l,5000)))},
  {k:'combo',  n:'Combo Streak', d:'Play different machines in a row: +bonus per machine (up to 10)', max:Infinity, cost:l=>300*Math.pow(1.45,l), eff:l=>.02+.02*l, show:l=>'+'+Math.round((.02+.02*l)*100)+'% per machine'},
  {k:'daily',  n:'Daily Login Streak', d:'Each day in a row you visit adds a bonus (up to 30 days)', max:Infinity, cost:l=>250*Math.pow(1.45,l), eff:l=>.01+.01*l, show:l=>'+'+Math.round((.01+.01*l)*100)+'% per day'},
  {k:'learn',  n:'Learn Mode Bonus', d:'Bonus tickets for every correct answer in Learn mode', max:Infinity, cost:l=>120*Math.pow(1.33,l), eff:l=>5*Math.pow(1.25,Math.min(l,3000)), show:l=>'+'+W.fmt(5*Math.pow(1.25,Math.min(l,3000)))+' per answer (× your multipliers)'},
  // 31g (Jonah: "add more multiplier upgrades"): five more, each its own kind of bonus. All in xMult (gmF) and shown in the breakdown.
  {k:'turbo',  n:'Turbo Multiplier', d:'Every ticket you earn ×1.08 per level (multiplies, on top of the Ticket Multiplier)', max:Infinity, cost:l=>2000*Math.pow(1.4,l), eff:l=>Math.pow(1.08,Math.min(l,5000)), show:l=>'×'+W.fmt(Math.pow(1.08,Math.min(l,5000)))},
  {k:'weekend',n:'Weekend Boost', d:'On Saturdays and Sundays every ticket ×(1 + 0.25 per level)', max:Infinity, cost:l=>800*Math.pow(1.38,l), eff:l=>1+.25*l, show:l=>'×'+W.fmt(1+.25*l)+' on weekends'},
  {k:'nightx', n:'Night Owl Payout', d:'From 8 in the evening to 6 in the morning every ticket ×(1 + 0.2 per level)', max:Infinity, cost:l=>800*Math.pow(1.38,l), eff:l=>1+.2*l, show:l=>'×'+W.fmt(1+.2*l)+' at night'},
  {k:'trophy', n:'Trophy Hunter', d:'Every achievement you have adds +0.02% tickets per level', max:Infinity, cost:l=>1500*Math.pow(1.42,l), eff:l=>.0002*l, show:l=>'+'+(.02*l).toFixed(2)+'% per achievement'},
  {k:'hoard',  n:'Prize Hoarder', d:'Every different prize you own adds +0.01% tickets per level', max:Infinity, cost:l=>1500*Math.pow(1.42,l), eff:l=>.0001*l, show:l=>'+'+(.01*l).toFixed(2)+'% per prize owned'},
  {k:'lucky',  n:'Lucky Payout', d:'Chance for a ×10 or ×100 jackpot when a game pays out', max:30, cost:l=>400*Math.pow(1.6,l), eff:l=>({x10:Math.min(.3,.01*l), x100:Math.min(.03,.001*l)}), show:l=>(Math.min(30,l))+'% for ×10 · '+(Math.min(3,.1*l)).toFixed(1)+'% for ×100'},
];
const GAME_UP = {n:'Machine Multiplier', max:Infinity, cost:l=>100*Math.pow(1.4,l), eff:l=>1+.2*l};
W.MSHOP = MSHOP;
// 24g: auto-buy multipliers (a setting on the Multipliers tab, off by default). Every few seconds it buys the cheapest level
// it can afford, spending at most a quarter of your tickets at a time, never a level that costs as much as your Rebirth.
// 24i: how many levels each round buys (Settings → Auto-buy): q = 1 / 10 / 100 → up to q levels of EACH thing, cheapest first;
// 'max' (default) → keep buying the cheapest level until the budget runs out. items: [{id, lv, max, cost:l=>tickets}] → {buy:{id:levels}, spent, n}.
W.autoPlan = (items, budget, q, need) => { const buy = {}, lvl = {}; let spent = 0, n = 0; items.forEach(it => { lvl[it.id] = it.lv; buy[it.id] = 0; });
  const next = it => { const L = lvl[it.id]; if (L >= it.max) return Infinity; const c = it.raw ? it.cost(L) : nice(it.cost(L)); return c < need ? c : Infinity; };
  if (q === 'max' || !(q > 0)) { const cur = items.map(it => next(it)); while (n < 50000) { let b = -1; for (let k = 0; k < items.length; k++) if (cur[k] <= budget && (b < 0 || cur[k] < cur[b])) b = k; if (b < 0) break;
      budget -= cur[b]; spent += cur[b]; n++; lvl[items[b].id]++; buy[items[b].id]++; cur[b] = next(items[b]); } }
  else items.map(it => [it, next(it)]).sort((a, b) => a[1] - b[1]).forEach(([it]) => { for (let k = 0; k < q; k++) { const c = next(it); if (!(c <= budget)) break; budget -= c; spent += c; n++; lvl[it.id]++; buy[it.id]++; } });
  return {buy, spent, n}; };
W.autoShare = P => Math.min(1, Math.max(.05, +((P.autoMult||{}).s) || .25));
W.autoQty = P => { const q = (P.autoMult||{}).q; return q == 1 || q == 10 || q == 100 ? q : 'max'; };
W.autoMultTick = (P, gameIds) => { const A2 = P.autoMult || {}; if (!(A2.u || A2.m) || !(P.tickets > 0)) return null;
  const mult = {...(P.mult||{})}, gm = {...(mult.game||{})}, items = [];
  if (A2.u) MSHOP.forEach(m => items.push({id:'u:' + m.k, lv:mult[m.k]|0, max:m.max, cost:m.cost}));
  if (A2.m) (gameIds||[]).forEach(g => items.push({id:'m:' + g, lv:gm[g]|0, max:GAME_UP.max, cost:GAME_UP.cost}));
  const pl = W.autoPlan(items, P.tickets * W.autoShare(P), W.autoQty(P), W.rebirthNeed(P)); if (!pl.n) return null;
  Object.keys(pl.buy).forEach(id => { const v = pl.buy[id]; if (!v) return; const k = id.slice(2); if (id[0] == 'u') mult[k] = (mult[k]|0) + v; else gm[k] = (gm[k]|0) + v; });
  mult.game = gm; return {tickets:P.tickets - pl.spent, mult}; };
const lv = (P,k) => ((P.mult||{})[k])|0;
const MS = k => MSHOP.find(m => m.k == k);
// 31g: the five new multipliers together (1 when none is bought)
const xMult = P => { let m = 1; const L = k => lv(P, k); if (!P || !P.mult) return 1; if (L('turbo')) m *= MS('turbo').eff(L('turbo')); const d = new Date(), wd = d.getDay(), h = d.getHours();
  if (L('weekend') && (wd == 0 || wd == 6)) m *= MS('weekend').eff(L('weekend')); if (L('nightx') && (h >= 20 || h < 6)) m *= MS('nightx').eff(L('nightx'));
  if (L('trophy')) m *= 1 + MS('trophy').eff(L('trophy')) * Math.min(5000, (P.ach||[]).length); if (L('hoard')) m *= 1 + MS('hoard').eff(L('hoard')) * Math.min(5000, Object.keys(P.prizes||{}).length); return Math.min(1e300, m); };
W.xMult = xMult;
const glv = (P,g) => (((P.mult||{}).game||{})[g])|0;
// Golden Stars: every star you've ever EARNED counts (spending them on Wilderland prizes doesn't lower this).
const starMult = P => Math.pow(1 + (P.stars||0), 0.6);
W.starMult = starMult;
const colMult = P => { const d = P.colDone||{}; let m = 1; Object.keys(d).forEach(id => { m *= W.setBonus(id); }); MEGA.forEach(M => { if (M.sets.every(id => d[id])) m *= M.mult; }); return Math.min(1e300, m); };
const loginMult = P => 1 + Math.min(30, (P.login||{}).streak||0) * (lv(P,'daily') ? MSHOP[2].eff(lv(P,'daily')) : .01);
// 37t: Prestige Tree batch 3 (prestige-tree-batch3.js) may give W.comboFx(P) = {floor, bank}: the combo never reads below `floor`, and a combo that went cold keeps `bank` % of itself. Without it: floor 1, bank 0, as before.
const comboFx = P => { try { const f = W.comboFx ? W.comboFx(P) : null; return f && f.floor >= 1 && f.bank >= 0 ? f : {floor:1, bank:0}; } catch (e) { return {floor:1, bank:0}; } };
const comboN = P => { const c = P.combo||{}, E2 = window.WLE, warm = E2 ? E2.comboWarmMs(P) : 300000, f = comboFx(P); return Math.max(f.floor, c.t && Date.now() - c.t > warm ? Math.max(1, Math.floor((c.n||1)*f.bank/100)) : (c.n||1)); };
W.comboNow = comboN;   /* 37v: Prestige Tree batch 5 (Kindling, Critter Spark) reads the combo the same way the payout does */
const comboMult = P => { const E2 = window.WLE, cap = E2 ? E2.comboCap(P) : 10, str = E2 ? E2.comboStrength(P) : 1; return 1 + Math.min(cap, Math.max(0, comboN(P)-1)) * (lv(P,'combo') ? MSHOP[1].eff(lv(P,'combo')) : .01) * str; };
// 24s: the multipliers as a list, so they can also be added up as powers of ten (no overflow, however big they get)
const gmF = P => [MSHOP[0].eff(lv(P,'global')), starMult(P), colMult(P), loginMult(P), W.perks(P).all, window.WLE ? window.WLE.ptAll(P) : 1, window.WLA && window.WLA.bonus ? window.WLA.bonus(P) : 1, window.WLH ? window.WLH.petAll(P) * window.WLH.homeMult(P) : 1, window.WLR ? window.WLR.mult(P) : 1, window.WLW ? window.WLW.all(P) : 1, window.WLU && window.WLU.mult ? window.WLU.mult(P) : 1, window.WLTF ? window.WLTF.mult(P) : 1, xMult(P)];   // 30m: + Truffle Farm (staff)   // 31g: + the five new multipliers   // 29k: + Ultra / Mega Tree ticket multiplier (ultra.js)
const tmF = (P, g) => [comboMult(P), ...(g ? [GAME_UP.eff(glv(P,g)), W.perks(P).game[g]||1, window.WLE ? window.WLE.ptGame(P,g) : 1, window.WLH ? window.WLH.petGame(P,g) : 1, window.WLW ? window.WLW.games(P,g) : 1] : []), window.WLE ? window.WLE.gameMult(P) : 1];
const lg10 = x => { x = +x; return x > 0 ? Math.log10(Math.min(x, 1e300)) : (x === 0 ? -Infinity : 0); };
W.globalMult = P => gmF(P).reduce((a, x) => a*x, 1);
W.totalMult = (P, g) => W.globalMult(P) * tmF(P, g).reduce((a, x) => a*x, 1);
W.globalMultLog = P => gmF(P).reduce((a, x) => a + lg10(x), 0);
W.totalMultLog = (P, g) => W.globalMultLog(P) + tmF(P, g).reduce((a, x) => a + lg10(x), 0);
W.breakdown = P => [['Ticket Multiplier', MSHOP[0].eff(lv(P,'global'))], ['More multipliers (Turbo, Weekend, Night Owl, Trophy, Hoarder)', xMult(P)], ['Golden Stars ('+(P.stars||0)+')', starMult(P)], ['Collections ('+Object.keys(P.colDone||{}).length+')', colMult(P)], ['Login streak ('+(((P.login||{}).streak)||0)+' days)', loginMult(P)], ['Wilderland prizes', W.perks(P).all], ['Prestige Tree 💎', window.WLE ? window.WLE.ptAll(P) * window.WLE.pt(P).games : 1], ['Arcade Expansions', window.WLE ? window.WLE.allMult(P) : 1], ['Achievements (Platinum & Diamond)', window.WLA && window.WLA.bonus ? window.WLA.bonus(P) : 1], ['Combo streak ('+(((P.combo||{}).n)||0)+')', comboMult(P)]];

// ---------------- hooks the arcade calls ----------------
// A game paid out `tix` base tickets: apply multipliers, combo and lucky jackpots.
W.payout = (P, g, tix) => { const lines = []; const prev = {...(P.combo||{}), n:comboN(P)}; const cap = window.WLE ? window.WLE.comboCap(P) : 10; const step = window.WLE && window.WLE.comboStep ? window.WLE.comboStep(P) : 1; const n = Math.max(Math.min(cap, comboFx(P).floor), prev.g && prev.g !== g ? Math.min(cap,(prev.n||1)+step) : 1);   /* 37t: Pilot Light (Prestige Tree): never below the floor */
  const combo = {g, n, t:Date.now()}; const P2 = {...P, combo};
  const m = W.totalMult(P2, g); let out = tix * m, lgOut = Math.log10(Math.max(1, tix)) + W.totalMultLog(P2, g);   /* 24s: lgOut = the payout as a power of ten (used when it is ≥ 1e300) */
  if (m > 1.01) lines.push('MULTIPLIER ×'+(isFinite(m) ? W.fmt(m) : '1e'+Math.floor(lgOut - Math.log10(Math.max(1, tix)))));
  if (n > 1) lines.push('COMBO ×'+n+' MACHINES');
  const L = lv(P,'lucky'), lb = window.WLE ? window.WLE.luckBonus(P) : 0, jk = W.perks(P).jack * (window.WLE && window.WLE.jackMult ? window.WLE.jackMult(P) : 1); if (L || lb || jk > 1) { const o = MS("lucky").eff(L); o.x10 += lb; if (jk > 1) { o.x10 = Math.min(.5, Math.max(o.x10, .01) * jk); o.x100 = Math.min(.05, Math.max(o.x100, .001) * jk); } const r = Math.random(); if (r < o.x100) { out *= 100; lgOut += 2; lines.push('JACKPOT ×100!!'); } else if (r < o.x100 + o.x10) { out *= 10; lgOut += 1; lines.push('LUCKY ×10!'); } }
  return {tix: Math.max(1, Math.round(Math.min(out, 1e300))), lines, patch:{combo}, ...(lgOut >= 300 || !(out < 1e300) ? {lg:lgOut} : {})}; };
W.learnBonus = P => Math.round((lv(P,'learn') ? MSHOP[3].eff(lv(P,'learn')) : 2) * W.globalMult(P) * (window.WLE ? window.WLE.learnMult(P) : 1) * W.perks(P).learn * (window.WLH ? window.WLH.petLearn(P) : 1) * (window.WLW ? window.WLW.learn(P) : 1));
W.login = P => { const L = P.login||{}, t = today(); if (L.last === t) return null; const streak = L.last === yesterday() ? (L.streak||0)+1 : 1; return {login:{last:t, streak, best:Math.max(L.best||0, streak)}}; };

// ---------------- challenges ----------------
const CH_TYPES = [
  {t:'play',  txt:n=>'Finish '+n+' games', n:[3,5,8], w:[15,25,40]},
  {t:'variety', txt:n=>'Play '+n+' different machines', n:[3,4,6], w:[8,10,12]},
  {t:'tix',   txt:n=>'Earn '+W.fmt(n)+' tickets from games', n:[300,800,2000], w:[4000,10000,25000], scale:1},
  {t:'learn', txt:n=>'Answer '+n+' Learn-mode questions right', n:[5,10,20], w:[40,80,150]},
  {t:'buy',   txt:n=>'Buy '+n+' prize'+(n>1?'s':''), n:[1,2,3], w:[5,10,15]},
  {t:'playG', txt:(n,g)=>'Finish '+n+' games of '+g, n:[2,3,4], w:[8,12,20], game:1},
  {t:'score', txt:(n,g,tg)=>'Score '+W.fmt(tg)+'+ in '+g+' (one run)', n:[1,1,1], w:[1,1,1], game:1, tgt:1},
];
const genChal = (key, weekly, P, games) => { const r = rng(key); const pick = [...CH_TYPES].sort(()=>r()-.5).slice(0,3); const EVh = id => { try { const A2 = window.Arcade; return !!(A2 && A2.ev && A2.ev.hidden && A2.ev.hidden(id)); } catch (e) { return false; } }, gm0 = games.filter(g=>!g.idle && g.id!='2048' && g.target), gm1 = gm0.filter(g => !EVh(g.id)), gm = gm1.length ? gm1 : gm0;   /* 30s (Q187): new challenges never pick a game the owner has hidden (today's stay as they are) */
  return pick.map((ty, i) => { const d = Math.floor(r()*3), g = ty.game ? gm[Math.floor(r()*gm.length)] : null;
    let n = (weekly ? ty.w : ty.n)[d]; if (ty.scale) n = nice(n * Math.max(1, W.globalMult(P)));
    const tgt = ty.tgt && g ? nice(g.target * (weekly ? 2 : 1) * (1 + d*.5)) : 0;
    const rw = (i==2 || r() < .3) ? {k:'cap', v: weekly ? 'deluxe' : 'basic'} : {k:'tix', v: nice((weekly?6000:800) * (1+d) * Math.max(1, W.globalMult(P)))};
    return {t:ty.t, n, g: g && g.id, gn: g && g.title, tg:tgt, prog:0, claimed:false, rw, seen:[]}; }); };
// 38a: Prestige Tree batch 10 (prestige-tree-batch10.js), Lost and Found: with W.chalKeep(P) === true the rewards of challenges that were FINISHED but not claimed
// when their list is replaced are kept in P.chal.owed (the newest 20, [{k:'tix'|'cap', v}]) and claimed from the Challenges page. Without the node nothing changes.
const chalLost = (P, s) => { try { return W.chalKeep && W.chalKeep(P) === true && s && Array.isArray(s.list) ? s.list.filter(x => x && !x.claimed && x.prog >= x.n && x.rw && (x.rw.k == 'cap' || (x.rw.k == 'tix' && x.rw.v > 0 && isFinite(x.rw.v)))).map(x => ({k:x.rw.k, v:x.rw.v})) : []; } catch (e) { return []; } };
W.ensureChal = (P, games) => { const C = P.chal||{}; let ch = false; const out = {...C};
  { const L = (C.d && C.d.key !== today() ? chalLost(P, C.d) : []).concat(C.w && C.w.key !== weekKey() ? chalLost(P, C.w) : []); if (L.length) out.owed = (Array.isArray(C.owed) ? C.owed : []).concat(L).slice(-20); }
  if (!C.d || C.d.key !== today()) { out.d = {key:today(), list:genChal('d'+today(), false, P, games)}; ch = true; }
  if (!C.w || C.w.key !== weekKey()) { out.w = {key:weekKey(), list:genChal('w'+weekKey(), true, P, games)}; ch = true; }
  return ch ? {chal:out} : null; };
const bump = (P, fn) => { const C = P.chal; if (!C) return null; const out = {...C, d:C.d && {...C.d, list:C.d.list.map(x=>({...x}))}, w:C.w && {...C.w, list:C.w.list.map(x=>({...x}))}};   /* 38a: other keys of P.chal (owed) stay */
  [out.d, out.w].forEach(s => s && s.list.forEach(x => { if (x.prog < x.n) fn(x); x.prog = Math.min(x.n, x.prog); })); return {chal:out}; };
// 38a: Prestige Tree batch 10 may give W.chalFx(P, g, learn) = {k, any, tx, edu}: a finished run counts k times toward "Finish N games" challenges (On a Roll,
// Study Hall), a Learn-mode run counts once for "Finish N games of X" on any machine (any), the run's tickets count twice toward "Earn tickets" (tx 2), and the
// Learn bonus of a right answer counts toward "Earn tickets" (edu). Every answer is checked here; without the file, or with an odd answer, the old rule.
const chalFx = (P, g, learn) => { const NO = {k:1, any:false, tx:1, edu:false}; try { const f = W.chalFx ? W.chalFx(P, g, learn) : null; return f && typeof f == 'object' ? {k:[2, 3, 4, 5].includes(f.k) ? f.k : 1, any:f.any === true, tx:f.tx === 2 ? 2 : 1, edu:f.edu === true} : NO; } catch (e) { return NO; } };
W.chalBump = (P, fn) => bump(P, fn);
W.onFinish = (P, g, score, tix, learn) => { const f = chalFx(P, g, learn === true); return bump(P, x => {
  if (x.t=='play') x.prog += f.k; if (x.t=='playG') { if (x.g==g) x.prog += f.k; else if (f.any) x.prog++; } if (x.t=='tix') x.prog += tix*f.tx;
  if (x.t=='variety' && !(x.seen||[]).includes(g)) { x.seen = [...(x.seen||[]), g]; x.prog = x.seen.length; }
  if (x.t=='score' && x.g==g && score >= x.tg) x.prog = x.n; }); };
W.onEdu = (P, b) => { const f = chalFx(P, null, true); return bump(P, x => { if (x.t=='learn') x.prog++; if (f.edu && x.t=='tix' && b > 0 && isFinite(b)) x.prog += b; }); };
W.onBuy = P => bump(P, x => { if (x.t=='buy') x.prog++; });

// ---------------- capsules (tickets only, odds always shown) ----------------
const CAPS = [
  {id:'basic',  n:'Basic Capsule',  price:500,   col:'#00B451', odds:[60,25,10,4,1,0,0,0]},
  {id:'deluxe', n:'Deluxe Capsule', price:1.5e5,   col:'#a64be0', odds:[0,30,35,22,10,3,0,0]},
  {id:'cosmic', n:'Mega Capsule',   price:3e6,   col:'#4a5cff', odds:[0,0,0,35,40,25,0,0]},
  // 29y (Jonah, Dec 9: "capsules that have better chances but cost more"): always 8 times what the Mega Capsule costs you. Still Common → Mythic only.
  {id:'royal',  n:'Royal Capsule',  price:2.4e7, col:'#c89000', odds:[0,0,0,10,40,50,0,0], rel:8},
  // 30x (Jonah's own rule change, Dec 10): the Golden Capsule is paid with GOLDEN STARS (never tickets, never money) and is the one capsule that can hold Cosmic and Wilderland prizes.
  {id:'golden', n:'Golden Capsule', stars:40, col:'#F9BF01', odds:[0,0,0,0,0,45,35,20], gold:1},
];
// Ticket capsules can only ever roll Common → Mythic. 30x: the Golden Capsule (Golden Stars) can also roll Cosmic and Wilderland.
const CAP_MAX_R = 5; CAPS.forEach(c => { if (!c.gold) for (let i = CAP_MAX_R+1; i < 8; i++) c.odds[i] = 0; const t = c.odds.reduce((a,b)=>a+b,0); if (t !== 100) c.odds = c.odds.map(o => Math.round(o*100/t*10)/10); });
W.CAPS = CAPS;
const capPrice0 = (c, P) => c.rel ? nice(capPrice0(CAPS.find(x => x.id == 'cosmic'), P) * c.rel) : nice(Math.min(c.price * Math.max(1, Math.pow(W.globalMult(P), .25)), W.rebirthNeed(P) * .3));   /* 29y: the Royal Capsule always costs more than the Mega */
const capPrice = (c, P) => { const v = capPrice0(c, P), m = window.WLU && window.WLU.capMult && P ? window.WLU.capMult(P, c.id) : 1; return m < 1 ? nice(v * m) : v; };   /* 30n: Ultra / Mega Tree capsule discounts (Bargain Bin, Royal Treatment) */
// Lucky Charm (Rebirth Road, rebirth 13): 20% of capsules roll twice and keep the rarer prize
const rollCap = (c, P) => { const a = rollCap1(c, P); if (!(window.WLR && window.WLR.charm(P)) || Math.random() >= .2) return a; const b = rollCap1(c, P); return b.r > a.r ? b : a; };
const rollCap1 = (c, P) => { const tot = c.odds.slice(0, CAP_MAX_R+1).reduce((a,b)=>a+b,0); const r = Math.random()*tot; let acc = 0, tier = 0; for (let i=0;i<=CAP_MAX_R;i++) { if (!c.odds[i]) continue; acc += c.odds[i]; tier = i; if (r < acc) break; }
  const pool = CAT.filter(it => it.r === tier && it.r <= CAP_MAX_R && !it.season && !it.noCap && it.col !== 'golden' && !it.repeat); return pool[Math.floor(Math.random()*pool.length)] || CAT[0]; };
W.rollCap = rollCap;
// 31i AUTO CAPSULES (Q178a): P.capAuto = {on, id, lim}. Every 5 s it opens the chosen ticket capsule with at most lim% of your tickets
// (up to 200 at a time). Off by default. The Golden Capsule is never opened by itself.
W.autoCapTick = P => { const A0 = P.capAuto||{}; if (!A0.on) return null; const c = CAPS.find(x => x.id == A0.id && !x.gold) || CAPS[0], price = capPrice(c, P), lim = Math.max(1, Math.min(50, A0.lim||10)), budget = (P.tickets||0)*lim/100;
  const n = Math.min(W.capAutoMax ? W.capAutoMax(P) : 200   /* 37r: Prestige Tree, Wider Chute chain (prestige-tree-batch2.js): up to 500; 38c batch 12: up to 1,000 */, Math.floor(budget/price)); if (n < 1) return null; const prizes = {...(P.prizes||{})}; let best = null;
  for (let i = 0; i < n; i++) { const it = (W.rollCap || rollCap)(c, {...P, prizes, capsules:(P.capsules||0)+i}); prizes[it.id] = (prizes[it.id]||0)+1; if (!best || it.r > best.r) best = it; }
  let cb = null; try { cb = W.capChal ? W.capChal(P, n, 'auto') : null; } catch (e) { cb = null; }   /* 38a: Prestige Tree batch 10, Bulk Order: capsules opened for you count toward "Buy N prizes" challenges; null without the node */
  return {n, best:best ? R[best.r].n : '', patch:{tickets:(P.tickets||0) - n*price, prizes, capsules:(P.capsules||0)+n, capAutoN:((P.capAutoN||0) + n), ...(cb && cb.chal ? {chal:cb.chal} : {})}}; };
// 30x Golden Capsule: Mythic, Cosmic or Wilderland. Wilderland = the Golden-Star prizes of the collections (not the Golden Hall's prestige pieces, not the Monument).
const rollGold = c => { const tot = c.odds.reduce((a,b)=>a+b,0), r = Math.random()*tot; let acc = 0, tier = 5; for (let i = 0; i < 8; i++) { if (!c.odds[i]) continue; acc += c.odds[i]; tier = i; if (r < acc) break; }
  const pool = CAT.filter(it => it.r === tier && !it.season && !it.repeat && !it.noCap && it.col !== 'golden'); return pool[Math.floor(Math.random()*pool.length)] || CAT.find(it => it.r === 5) || CAT[0]; };
W.rollGold = rollGold; W.goldCapPrice = () => (CAPS.find(c => c.gold) || {}).stars || 40;

// ---------------- rebirth ----------------
// 10M → 10B → 10T → 10Qa → 10Qi (10 quintillion) → 10Sx … ×1,000 each Rebirth
// 24n: up to Rebirth 97 ×1,000 each time (unchanged). 98 to 250 stay at 1e300 (as before). From 251 the cost grows again, slowly
// (×10 every ~108 Rebirths), so Rebirth 1000 costs about 9.4e306, just under the biggest number the game can hold (1.8e308). Capped at 1e307.
W.rebirthNeed = P => Math.min(1e300, 1e7 * Math.pow(1000, P.rebirths||0));   // 24r: the SCALE other things use (≤ 1e300); the real cost past 250 is W.needLog
// ---------------- 24r: THE CURRENCY LADDER (step 1: Tickets → Night Stars) ----------------
// Tickets stay below 1e300. Every 1e300 tickets becomes 1 Night Star (P.cur.ns), so nothing ever hits the number limit (1.8e308).
// Wealth and Rebirth costs are compared as powers of ten (log10), so costs can keep growing: up to 97 ×1,000 each Rebirth,
// 98-250 = 1e300, then ×10 every ~108 Rebirths, with no cap (Rebirth 1000 ≈ 9.4e306 tickets = 9.4 million Night Stars).
// Names for the ladder (each one = 1e300 of the one before): later steps add the higher ones to the wallet.
const CUR = ['tickets', 'Night Stars', 'Yellow Corks', 'Power Coins', 'Gravedigger Sigils', 'W01ST Tokens', 'Phoenix Symbols', 'Infinity Tokens'];
W.CUR = CUR; W.BANK = 1e300;
W.curName = k => { if (k < CUR.length) return CUR[k]; const n = k - CUR.length + 1; return n < 1e6 ? 'Infinity Tokens +' + n : 'Infinity Tokens ++' + W.fmt(Math.floor(n/1e6)); };   // + hits its cap (a million) → ++
W.fmtLog = lg => { if (!isFinite(lg)) return '0'; if (lg < 300) return W.fmt(Math.pow(10, lg)); const k = Math.floor(lg/300); return W.fmt(Math.pow(10, lg - 300*k)) + ' ' + W.curName(k); };
const ladd = (a, b) => !isFinite(a) ? b : !isFinite(b) ? a : Math.max(a, b) + Math.log10(1 + Math.pow(10, -Math.abs(a - b)));
W.ladd = ladd;
W.highLog = P => { const c = P.cur || {}, ns = +c.ns || 0; let lg = typeof c.lg == 'number' ? c.lg : -Infinity; if (ns > 0) lg = ladd(lg, 300 + Math.log10(ns)); return lg; };   // everything above tickets, in tickets, as log10
W.wealthLog = P => { const t = Math.max(0, +P.tickets || 0); return ladd(W.highLog(P), t > 0 ? Math.log10(t) : -Infinity); };
W.needLogAt = (P, rb) => Math.log10(W.rebirthNeed({...P, rebirths:rb})) + (rb > 250 ? (rb - 250)*0.0093 : 0);
W.needLog = P => W.needLogAt(P, P.rebirths||0);
W.canRebirth = P => W.wealthLog(P) >= W.needLog(P) - 1e-9;
W.rbFrac = P => Math.max(0, Math.min(1, Math.pow(10, W.wealthLog(P) - W.needLog(P))));
// setP calls this: whole 1e300s of tickets go up the ladder (24s: into P.cur.lg; a 24r Night Star count is folded in)
W.bank = (P, patch) => { const t = +patch.tickets; if (!(t >= 1e300)) return null; const n = Math.floor(t/1e300); return {tickets:Math.max(0, t - n*1e300), cur:{lg:ladd(W.highLog({...P, ...(patch.cur ? {cur:patch.cur} : {})}), 300 + Math.log10(n))}}; };
// a payout that is already a power of ten (≥ 1e300) goes straight up the ladder
W.bankLog = (P, lg) => ({cur:{lg:ladd(W.highLog(P), lg)}});
// Overflow (Prestige Tree): how many Rebirths in a row your wealth pays for (each one costs the next price)
// 28l BUG FIX: Overflow counted at most 10,000 Rebirths but the Rebirth still spent ALL your wealth (at Infinity Tokens +19 that threw away ~128 powers
// of ten). Past Rebirth 250 each cost is the last ×10^0.0093, so the count is exact maths, not a loop: k = log(1 + W·(r-1)/c0) / log r. Loop only below 250.
W.overflowN = (P, max = 1e7) => { const wl = W.wealthLog(P); let s = -Infinity, k = 0, rb = P.rebirths||0;
  while (k < max && rb + k <= 250) { const c = W.needLogAt(P, rb + k), s2 = s == -Infinity ? c : Math.max(s, c) + Math.log10(1 + Math.pow(10, -Math.abs(s - c))); if (s2 > wl + 1e-9) return k; s = s2; k++; }
  if (k >= max) return k; const rem = s == -Infinity ? wl : wl + Math.log10(Math.max(1e-300, 1 - Math.pow(10, s - wl))), c0 = W.needLogAt(P, rb + k), x = rem - c0; if (!(x >= -1e-9)) return k;
  const RS = 0.0093, rm1 = Math.pow(10, RS) - 1, lg = x > 15 ? x + Math.log10(rm1) : Math.log10(1 + Math.pow(10, x)*rm1); let k2 = Math.floor(lg/RS + 1e-9);
  while (k2 > 0 && Math.log10(Math.pow(10, Math.min(300, RS*k2)) - 1) - Math.log10(rm1) + c0 > rem + 1e-9 && RS*k2 < 300) k2--;   // exact at the edge (small counts)
  return Math.min(max, k + Math.max(0, k2)); };
W.extraRebirths = (P, n) => { let have = P.stars||0, rb = P.rebirths||0; const life = W.lifetimeStars(P); for (let i = 0; i < n; i++) { if (have >= 1e300) { rb += n - i; break; } have = Math.min(1e300, have + Math.max(life - have, Math.ceil(have*.25), 2 + rb)); rb++; } return {stars:have, rebirths:rb}; };   // 28l: stops looping once stars are at the cap
// Stars come from ALL tickets ever earned: total stars = cube root of (lifetime tickets ÷ 1M). Each Rebirth gives at least 1.
W.lifetimeStars = P => Math.floor(Math.cbrt(Math.max(0, P.earned||0) / 1e6));
// Golden Stars per Rebirth: the lifetime-ticket formula, but never less than +25% of the stars you already have
// (plus a little more for every Rebirth), so a Rebirth always feels worth it — even for huge accounts.
W.rebirthStars = P => { if (!W.canRebirth(P)) return 0; const have = P.stars||0, rb = P.rebirths||0;
  return Math.min(1e300, Math.max(W.lifetimeStars(P) - have, Math.ceil(have*.25), 2 + rb)); };
// Rebirth: tickets, Multiplier upgrades, Deep Mines (miners, ore, mine upgrades — depth, gems and the Gem Tree stay) and the Mines Workshop upgrades reset;
// every saved game restarts. Returns the profile patch plus how many Golden Stars were earned.
W.doRebirth = P => { const stars = W.rebirthStars(P); if (!stars) return null;
  const idle = P.idle && typeof P.idle=='object' ? {...P.idle, grid:[1,0,0,0,0,0,0,0,0,0,0,0], up:{}, ore:0, hires:1, last:Date.now()} : P.idle;
  const upg = {}; // the whole Upgrade Workshop resets
  const hs = W.headStart(P); Object.assign(upg, hs.upg); // Golden Star head starts survive
  // Rebirth Road speed-ups: starting tickets, Quick Start Workshop levels, keep part of your Arcade Expansions
  const road = window.WLR ? window.WLR.head(P, upg, hs.exp) : {tickets:0, exp:hs.exp};
  const patch = {tickets:road.tickets, cur:{}, mult:{}, exp:road.exp, expUp:{}, combo:{}, stars:(P.stars||0)+stars, rebirths:(P.rebirths||0)+1, saves:{}, idle, upg, snowLeg:{}};
  // 31g (Jonah: "we go from 0 to rebirth and then we have no tickets"): a Rebirth keeps 10% of your wallet (tickets and the currency ladder),
  // but never so much that it pays for the next Rebirth by itself (then it keeps nothing extra, as before).
  { const kt = Math.max(0, +P.tickets || 0) * W.KEEP, hl = W.highLog(P), k = {...patch, tickets:road.tickets + kt, cur:isFinite(hl) ? {lg:hl + Math.log10(W.KEEP)} : {}}, P2 = {...P, ...k};
    if (W.wealthLog(P2) < W.needLog(P2) - 1e-9) { patch.tickets = k.tickets; patch.cur = k.cur; patch.rbKept = kt; } }
  return {stars, patch}; };
W.KEEP = .1;   // (old Snowball Workshop power ends with the Workshop levels it came from)
W.rebirthCard = (stars, total, n) => ({n:'+'+W.fmt(stars)+' Golden Star'+(stars>1?'s':''), d:'Every ticket is now worth ×'+W.fmt(Math.pow(1.5,total))+'. Your next milestone is '+W.fmt(W.rebirthNeed({rebirths:n}))+' tickets.', e:'⭐', r:7, colName:'Rebirth #'+n});
const SKINS = [{id:'',n:'Classic',stars:0},{id:'gold',n:'Gold Trim',stars:1},{id:'neon',n:'Neon Glow',stars:3},{id:'galaxy',n:'Galaxy',stars:6},{id:'rainbow',n:'Wilderland Rainbow',stars:10},{id:'reborn',n:'Reborn Glow',stars:0,rb:2},{id:'goldcab',n:'Golden Arcade',stars:0,rb:50}];
const skinOk = (P, s) => s.rb ? (P.rebirths||0) >= s.rb : (P.stars||0) >= s.stars;
W.skinOk = skinOk;
W.SKINS = SKINS;
W.skinStyle = id => ({gold:'0 0 0 3px #F9BF01, 0 0 16px rgba(249,191,1,.6)', neon:'0 0 0 3px #64CDF5, 0 0 18px #EA55AB', galaxy:'0 0 0 3px #4a5cff, 0 0 22px rgba(166,75,224,.8)', rainbow:'0 0 0 3px #ff5fd2, 0 0 14px #64CDF5, 0 0 26px #F9BF01', reborn:'0 0 0 3px #ff8a3c, 0 0 18px rgba(255,138,60,.85)', goldcab:'0 0 0 4px #F9BF01, 0 0 0 7px #fff3b0, 0 0 30px rgba(249,191,1,.95)'})[id] || '';

// ---------------- collection status ----------------
W.colStatus = P => { build(); const inv = P.prizes||{}; return COLS.map(C => { const items = CAT.filter(it => it.col===C.id && !it.repeat), own = items.filter(it => inv[it.id]).length;
  return {id:C.id, n:C.n, e:C.e, col:C.col, own, size:items.length, done: own>=items.length && items.length>0}; }); };
W.floorTrophies = P => COLS.filter(C => (P.colDone||{})[C.id]).map(C => ({id:C.id, n:C.n, e:C.e, col:C.col}));
W.rarOwned = P => { build(); const inv = P.prizes||{}; let best = -1; CAT.forEach(it => { if (inv[it.id] && it.r > best) best = it.r; }); return best; };
W.ownedCount = P => { build(); const inv = P.prizes||{}; return CAT.filter(it => inv[it.id]).length; };
W.total = () => { build(); return CAT.filter(it=>!it.repeat).length; };

// ---------------- styles ----------------
const css = `
.wlp{font-family:"Uncut Sans","Inter",system-ui,sans-serif;color:#121313}
.wlp *{box-sizing:border-box}
.wlp-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.wlp-tab{border:none;border-radius:999px;padding:8px 14px;font:700 13px inherit;font-family:inherit;cursor:pointer;background:#fff;color:#015640}
.wlp-tab.on{background:#015640;color:#fff}
.wlp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px}
.wlp-card{background:#fff;border-radius:14px;padding:10px 8px;display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center;border:2px solid var(--rc);position:relative;overflow:hidden}
.wlp-card .nm{font-weight:700;font-size:13px;color:#015640;line-height:1.15;min-height:30px;display:flex;align-items:center}
.wlp-card .ds{font-size:10.5px;color:#4a4a4a;line-height:1.25;min-height:26px}
.wlp-card .tier{font-size:9.5px;font-weight:700;letter-spacing:.12em;color:var(--rc)}
.wlp-buy{width:100%;border:none;border-radius:999px;padding:7px 6px;font:700 12px inherit;font-family:inherit;cursor:pointer;background:#015640;color:#fff}
.wlp-perk{font-size:11px;font-weight:700;line-height:1.25;color:#7a5200;background:#fff3c4;border:1.5px solid #F9BF01;border-radius:8px;padding:4px 6px;margin:2px 0 6px}
.wlp-perk.on{background:#e9f7c8;border-color:#00B451;color:#015640}
.wlp-buy:disabled{background:#d9d5c3;color:#6a6a6a;cursor:default}
.wlp-ic{width:64px;height:64px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:36px;background:radial-gradient(circle at 50% 35%,#fff,var(--rbg));box-shadow:0 0 0 3px var(--rc),0 0 14px var(--rg);position:relative}
.wlp-ic img{width:54px;height:54px}
.wlp-ic.off{filter:grayscale(1) brightness(.25);opacity:.45;box-shadow:0 0 0 2px #bbb}
.wlp-r5 .wlp-ic,.wlp-r6 .wlp-ic{animation:wlpGlow 1.6s ease-in-out infinite}
.wlp-r7 .wlp-ic{box-shadow:0 0 0 3px #fff,0 0 16px #ff5fd2;background:conic-gradient(from 0deg,#ff4539,#f9bf01,#00b451,#64cdf5,#a64be0,#ff4539);animation:wlpSpin 4s linear infinite}
.wlp-r7 .wlp-ic>*{animation:wlpSpin 4s linear infinite reverse}
.wlp-r4 .wlp-card::after,.wlp-r5 .wlp-card::after,.wlp-r6 .wlp-card::after,.wlp-r7 .wlp-card::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.55) 50%,transparent 65%);background-size:250% 100%;animation:wlpShine 2.8s linear infinite;pointer-events:none}
.wlp-r7.wlp-card,.wlp-card.wlp-r7{border-image:linear-gradient(90deg,#ff4539,#f9bf01,#00b451,#64cdf5,#a64be0) 1}
.wlp-chip{border:1.5px solid #015640;border-radius:999px;padding:5px 10px;font:700 12px inherit;font-family:inherit;cursor:pointer;background:#fff;color:#015640;white-space:nowrap}
.wlp-chip.on{background:#015640;color:#fff}
.wlp-row{display:flex;gap:10px;align-items:center;background:#fff;border-radius:12px;padding:10px 12px}
.wlp-bar{height:8px;background:#ece8d6;border-radius:4px;overflow:hidden}
.wlp-bar>div{height:100%;border-radius:4px}
.wlp-box{background:#fff;border-radius:14px;padding:12px}
.wlp-h{font-size:12px;font-weight:700;letter-spacing:.12em;color:#AB2372;margin:14px 0 8px}
.wlp-small{font-size:12px;color:#4a4a4a}
.wlp-reveal{font-family:"Uncut Sans","Inter",system-ui,sans-serif;position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;background:rgba(1,20,15,.78);animation:wlpFade .25s ease-out}
.wlp-reveal.big{background:radial-gradient(circle at 50% 45%,rgba(74,92,255,.55),rgba(5,5,25,.96) 70%)}
.wlp-reveal.wild{background:radial-gradient(circle at 50% 45%,rgba(255,95,210,.5),rgba(10,0,20,.96) 70%)}
.wlp-reveal .card{background:#fff;border-radius:22px;padding:22px 26px;display:flex;flex-direction:column;align-items:center;gap:8px;max-width:320px;text-align:center;animation:wlpPop .6s cubic-bezier(.2,1.5,.4,1) both;box-shadow:0 0 0 4px var(--rc),0 0 60px var(--rg)}
.wlp-reveal .card .wlp-ic{width:110px;height:110px;font-size:64px;border-radius:26px}
.wlp-reveal .card .wlp-ic img{width:92px;height:92px}
.wlp-reveal .ttl{font-weight:800;font-size:15px;letter-spacing:.2em;color:var(--rc)}
.wlp-reveal.big .ttl,.wlp-reveal.wild .ttl{font-size:30px;color:#fff;text-shadow:0 0 18px var(--rg)}
.wlp-p{position:absolute;left:50%;top:50%;width:8px;height:8px;border-radius:50%;animation:wlpBurst 1.2s ease-out forwards;pointer-events:none}
@keyframes wlpBurst{to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
@keyframes wlpPop{0%{transform:scale(.2) rotate(-12deg);opacity:0}100%{transform:none;opacity:1}}
@keyframes wlpFade{from{opacity:0}}
@keyframes wlpGlow{50%{box-shadow:0 0 0 3px var(--rc),0 0 26px var(--rc)}}
@keyframes wlpSpin{to{transform:rotate(360deg)}}
@keyframes wlpShine{from{background-position:150% 0}to{background-position:-100% 0}}
@keyframes wlpRain{to{background-position:200% 0}}
.wlp-rain{background:linear-gradient(90deg,#ff4539,#f9bf01,#00b451,#64cdf5,#a64be0,#ff4539);background-size:200% 100%;animation:wlpRain 3s linear infinite;-webkit-background-clip:text;background-clip:text;color:transparent}
.wlp-low *{animation:none!important}
`;
const ensureCss = () => { if (document.getElementById('wlp-css')) return; const s = document.createElement('style'); s.id = 'wlp-css'; s.textContent = css; document.head.appendChild(s); };

// ---------------- UI ----------------
const E = (tag, props, ...kids) => { const e = document.createElement(tag); if (props) for (const k in props) { if (k=='style' && typeof props.style=='object') Object.assign(e.style, props.style); else if (k.startsWith('on')) e[k] = props[k]; else if (k=='cls') e.className = props[k]; else if (k=='html') e.innerHTML = props[k]; else e.setAttribute(k, props[k]); }
  kids.flat().forEach(k => { if (k==null || k===false) return; e.appendChild(typeof k=='object' ? k : document.createTextNode(String(k))); }); return e; };
const icon = (it, owned=true, big=false) => { const r = R[it.r]; const d = E('div', {cls:'wlp-ic'+(owned?'':' off'), style:{'--rc':r.c, '--rg':r.glow, '--rbg': r.c+'33'}});
  if (it.art) d.appendChild(E('img', {src:it.art, alt:''})); else d.appendChild(E('span', null, it.e)); if (!owned) d.title = '???'; return d; };

// Buy pop-ups can be switched off (remembered on this device). Rebirths and other big moments always show.
W.popsOn = () => { try { return localStorage.getItem('wl-prize-pops') !== 'off'; } catch(e) { return true; } };
W.setPops = on => { try { localStorage.setItem('wl-prize-pops', on ? 'on' : 'off'); } catch(e) {} };
W.reveal = (it, label, low, sfx, opts) => { ensureCss(); sfx = sfx || (n => window.Arcade && window.Arcade.sfx && window.Arcade.sfx(n)); const r = R[it.r], big = it.r >= 6, wild = it.r == 7;
  const o = E('div', {cls:'wlp-reveal'+(big?' big':'')+(wild?' wild':''), style:{'--rc':r.c, '--rg':r.glow}});
  const card = E('div', {cls:'card'}, E('div', {cls:'ttl'+(wild?' wlp-rain':'')}, label || (r.n.toUpperCase()+'!')), icon(it), E('div', {style:{fontWeight:800, fontSize:'20px', color:'#015640'}}, it.n), E('div', {cls:'wlp-small'}, it.d), E('div', {style:{fontSize:'11px', fontWeight:700, color:'#8a8a8a'}}, it.colName),
    E('button', {cls:'wlp-buy', style:{marginTop:'6px', maxWidth:'200px'}, onclick:()=>o.remove()}, 'Awesome!'));
  if (opts && opts.buy) card.appendChild(E('button', {cls:'wlp-chip', style:{marginTop:'4px', fontSize:'11px'}, onclick:()=>{ W.setPops(false); o.remove(); opts.onOff && opts.onOff(); }}, '🔕 Turn off these pop-ups'));
  o.appendChild(card);
  if (!low && it.r >= 2) { const n = it.r >= 6 ? 70 : it.r >= 4 ? 40 : 18; for (let i=0;i<n;i++) { const a = Math.random()*Math.PI*2, d = 120 + Math.random()*(big?420:220);
      const p = E('div', {cls:'wlp-p', style:{background: wild ? ['#ff4539','#f9bf01','#00b451','#64cdf5','#a64be0'][i%5] : (i%3? r.c : '#fff'), animationDelay:(Math.random()*.25)+'s'}}); p.style.setProperty('--dx', Math.cos(a)*d+'px'); p.style.setProperty('--dy', Math.sin(a)*d+'px'); o.appendChild(p); } }
  o.onclick = e => { if (e.target === o) o.remove(); };
  document.body.appendChild(o); sfx(it.r >= 4 ? 'win' : 'coin');
  if (it.r >= 5 && window.Arcade && window.Arcade.tone) [523,659,784,1046,1318].slice(0, it.r-2).forEach((f,i)=>window.Arcade.tone(f,.18,'triangle',.06,i*.09)); };


W.mount = (root, api) => {
  ensureCss(); build(api.classicArt);
  const games = api.games();
  let bumpK = null, expN = 1; const MEM = (() => { try { return JSON.parse(localStorage.getItem('wl-pz-mem')) || {}; } catch(e) { return {}; } })();
  let moreTabs = false, filtOpen = false;
  W.curTab = () => tab;   /* 37q (Jonah Dec 18: "a moderator went to workshop as a task and it didn't count"): the page that is really showing. The shell only knew the tab it had ASKED for, and forgot that as soon as this panel opened, so staff "Visit the Upgrade Workshop" and "Look at the Prestige Tree" were counted as a Prize Counter visit, and a tab clicked inside the panel was never seen at all */ let tab = api.tab || MEM.tab || 'shop', colF = MEM.colF || 'featured', thF = MEM.thF || 'all', doneF = MEM.doneF || 'all', rarF = MEM.rarF != null ? MEM.rarF : -1, affordOnly = !!MEM.affordOnly, live = true, q = '', upgF = MEM.upgF || 'all', catF = MEM.catF || 'all', avOff = null;
  const wrap = E('div', {cls:'wlp'+(api.lowFx()?' wlp-low':'')}); root.appendChild(wrap);
  const P = () => api.P();
  const set = patch => { api.setP(patch); };
  const tabs = [['upg','🔧 Upgrades'],['shop','🎁 Prizes'],['avatar','👕 Avatar'],['wild','⭐ Wilderland'],['mult','✖ Multipliers'],['trophy','Trophy Room'],['chal','Challenges'],['caps','Capsules'],['exp','Expansions 🎢'],['rebirth','Rebirth ⭐'],['prestige','Prestige 💎'],['stats','Most Played']];
  // keep challenges current
  { const p = W.ensureChal(P(), games); if (p) set(p); }

  // Buying shows the big pop-up only if pop-ups are on; otherwise a quick note so you can keep shopping.
  const reveal = (it, label) => { if (W.popsOn()) return W.reveal(it, label, api.lowFx(), api.sfx, {buy:true, onOff:()=>{ api.toast('BUY POP-UPS OFF · TURN THEM BACK ON AT THE TOP'); render(); }});
    api.sfx(it.r >= 4 ? 'win' : 'coin'); api.toast((label ? label+' · ' : 'GOT ')+it.n.toUpperCase()); };
  let qty = 1; try { qty = JSON.parse(localStorage.getItem('wl-prize-qty')) || 1; } catch(e) {}
  // the ×1 / ×10 / ×100 / Max chips — shown at the top and again right above every list of things you can buy
  const qtyRow = note => { const r = E('div', {style:{display:'flex', gap:'6px', flexWrap:'wrap', alignItems:'center', margin:'2px 0 8px'}}, E('span', {style:{fontSize:'12px', fontWeight:700, color:'#015640'}}, 'BUY'));
    [1, 10, 100, 'max'].forEach(q => r.appendChild(E('button', {cls:'wlp-chip'+(qty===q?' on':''), onclick:()=>{ qty = q; try { localStorage.setItem('wl-prize-qty', JSON.stringify(q)); } catch(e) {} render(); }}, q === 'max' ? 'Max' : '×'+q)));
    if (note) r.appendChild(E('span', {cls:'wlp-small'}, note)); return r; };
  // How many copies the bulk-buy setting buys right now, and what they cost in total.
  const bulk = (it, price) => { const p = P(), want = qty === 'max' ? 1e4 : qty;
    if (isStar(it)) { if (!it.repeat) return {n:1, cost:starPrice(it, p)}; let n = 0, cost = 0, own = (p.prizes||{})[it.id]||0;
      while (n < want) { const c = 100 * Math.pow(2, own+n); if (cost + c > freeStars(p) && n > 0) break; cost += c; n++; if (cost > freeStars(p)) break; } return {n, cost}; }
    const can = Math.floor((p.tickets||0) / price); return {n: Math.max(1, Math.min(want, can)), cost: price * Math.max(1, Math.min(want, can))}; };

  const checkCols = () => { const st = W.colStatus(P()), done = {...(P().colDone||{})}; let newly = null;
    st.forEach(c => { if (c.done && !done[c.id]) { done[c.id] = true; newly = c; } });
    if (newly) { const before = W.megaStatus(P()).filter(m => m.done).map(m => m.id); set({colDone:done}); api.toast('COLLECTION COMPLETE · '+newly.n.toUpperCase()+' · PERMANENT ×'+W.setBonus(newly.id));
      W.megaStatus(P()).filter(m => m.done && !before.includes(m.id)).forEach(m => api.toast('MEGA SET COMPLETE · '+m.e+' '+m.n.toUpperCase()+' · ×'+m.mult+' · TITLE: '+m.t.toUpperCase(), true)); } };

  const buy = (it, price) => { const p = P(); 
    const {n, cost} = bulk(it, price); const lbl = n > 1 ? 'BOUGHT ×'+n : null;
    const prizes = {...(p.prizes||{}), [it.id]: ((p.prizes||{})[it.id]||0)+n};
    let pp = {...p, prizes}, ch = {}; for (let i = 0; i < Math.min(n, 200); i++) { const c = W.onBuy(pp); if (!c) break; pp = {...pp, ...c}; ch = c; }
    if (isStar(it)) { if (freeStars(p) < cost) { api.sfx('bad'); api.toast('NEED '+(cost - freeStars(p))+' MORE GOLDEN STARS'); return; }
      if (api.undoMark) api.undoMark({prizes:p.prizes||{}, chal:p.chal, starsSpent:p.starsSpent||0, exp:p.exp, upg:p.upg}, it.n, 0);
      set({starsSpent:(p.starsSpent||0)+cost, prizes, ...ch}); const hd = W.applyHead(P()); if (hd) set(hd); reveal(it, lbl); const pk = W.perkOf(it); if (pk) api.toast('PERMANENT POWER · '+pk.t.toUpperCase()); if (api.log) api.log('star', 'bought '+(n>1?n+'× ':'')+it.n+' for '+cost+' ⭐'); checkCols(); render(); return; }
    if ((p.tickets||0) < cost) { api.sfx('bad'); api.toast('NEED '+W.fmt(cost - p.tickets)+' MORE TICKETS'); return; }
    if (api.undoMark) api.undoMark({prizes:p.prizes||{}, chal:p.chal}, (n > 1 ? n+'× ' : '')+it.n, cost);
    set({tickets:p.tickets-cost, prizes, ...ch}); reveal(it, lbl); if (api.log && it.r >= 4) api.log('prize', 'bought '+(n>1?n+'× ':'')+it.n+' ('+R[it.r].n+')'); checkCols(); render(); };

  const head = E('div'); const body = E('div'); wrap.append(head, body);
  const renderHead = () => { head.innerHTML = ''; const p = P();
    const top = E('div', {style:{display:'flex', gap:'8px', flexWrap:'wrap', alignItems:'center', marginBottom:'10px'}},
      E('div', {style:{background:'#D5F367', color:'#015640', borderRadius:'999px', padding:'7px 14px', fontWeight:800}}, '🎟 '+W.fmt(p.tickets||0)+' tickets'),
      E('div', {style:{background:'#015640', color:'#D5F367', borderRadius:'999px', padding:'7px 14px', fontWeight:800}, title:'Total multiplier on every game'}, '×'+W.fmt(W.totalMult(p))+' total multiplier'),
      E('div', {style:{background:'#F9BF01', color:'#121313', borderRadius:'999px', padding:'7px 14px', fontWeight:800}}, '⭐ '+W.fmt(freeStars(p))+' to spend · '+W.fmt(p.stars||0)+' earned'),
      ...(window.WLE && window.WLE.diamonds(p) ? [E('div', {style:{background:'#C7F1EE', color:'#06324a', borderRadius:'999px', padding:'7px 14px', fontWeight:800}}, '💎 '+window.WLE.diaFree(p)+' Diamond Stars')] : []),
      E('div', {cls:'wlp-small'}, W.ownedCount(p)+' / '+W.total()+' prizes · '+Object.keys(p.colDone||{}).length+' / '+COLS.length+' collections'));
    const opt = E('div', {style:{display:'flex', gap:'6px', flexWrap:'wrap', alignItems:'center', marginBottom:'8px'}}, E('span', {style:{fontSize:'12px', fontWeight:700, color:'#015640'}}, 'BUY'));
    [1, 10, 100, 'max'].forEach(q => opt.appendChild(E('button', {cls:'wlp-chip'+(qty===q?' on':''), onclick:()=>{ qty = q; try { localStorage.setItem('wl-prize-qty', JSON.stringify(q)); } catch(e) {} render(); }}, q === 'max' ? 'Max' : '×'+q)));
    opt.appendChild(E('button', {cls:'wlp-chip'+(W.popsOn()?' on':''), style:{marginLeft:'6px'}, title:'The big pop-up when you buy a prize or open a capsule', onclick:()=>{ W.setPops(!W.popsOn()); api.toast(W.popsOn() ? 'BUY POP-UPS ON' : 'BUY POP-UPS OFF'); render(); }}, W.popsOn() ? '🔔 Pop-ups on' : '🔕 Pop-ups off'));
    if (window.WLE && window.WLE.rainVis) opt.appendChild(E('button', {cls:'wlp-chip'+(window.WLE.rainVis()?' on':''), title:'Show or hide the falling tickets during Ticket Rain (you still get every ticket)', onclick:()=>{ window.WLE.setRainVis(!window.WLE.rainVis()); api.toast(window.WLE.rainVis() ? 'TICKET RAIN: FALLING TICKETS SHOWN' : 'TICKET RAIN: HIDDEN · YOU STILL GET EVERY TICKET'); render(); }}, window.WLE.rainVis() ? '🎟 Rain visuals on' : '🙈 Rain visuals off'));
    // TIDY (26y, Jonah: "with the prize counter it's confusing and there's too much and it feels cluttered"): the five main tabs show; the other seven sit behind More (the open tab always shows).
    const tb = E('div', {cls:'wlp-tabs'}), MAIN = ['upg', 'shop', 'avatar', 'wild', 'chal']; tabs.forEach(([id,t]) => { if (!moreTabs && !MAIN.includes(id) && tab != id) return; tb.appendChild(E('button', {cls:'wlp-tab'+(tab==id?' on':''), onclick:()=>{ tab = id; render(); }}, t)); });
    tb.appendChild(E('button', {cls:'wlp-tab wlp-more', title:'Multipliers, Trophy Room, Capsules, Expansions, Rebirth, Prestige, Most Played', onclick:()=>{ moreTabs = !moreTabs; render(); }}, moreTabs ? 'Less' : 'More'));
    const sr = E('input', {type:'search', placeholder:'🔍 Search upgrades and prizes…', 'aria-label':'Search the shop', value:q, style:{flex:'1 1 220px', minWidth:0, font:'600 14px inherit', fontFamily:'inherit', border:'1.5px solid #015640', borderRadius:'999px', padding:'7px 14px', background:'#fff'}});
    sr.addEventListener('keydown', e => e.stopPropagation()); sr.addEventListener('input', () => { q = sr.value; if (!['upg','shop','wild','trophy'].includes(tab)) tab = 'shop'; renderBody(); setTimeout(()=>{ try { const x = head.querySelector('input[type=search]'); x.focus(); x.setSelectionRange(q.length, q.length); } catch(e){} }, 0); });
    opt.insertBefore(sr, opt.firstChild);
    head.append(top, opt, tb); };
  const match = (...t) => !q.trim() || t.join(' ').toLowerCase().includes(q.trim().toLowerCase());

  const prizeCard = (it, opts={}) => { const p = P(), own = (p.prizes||{})[it.id]||0, r = R[it.r];
    let price = opts.price || priceOf(it, p); const season = it.season && it.season !== seasonNow(), star = isStar(it), sp = star ? starPrice(it, p) : 0;
    const card = E('div', {cls:'wlp-card wlp-r'+it.r, style:{'--rc':r.c}});
    card.append(E('div', {cls:'tier'+(r.rainbow?' wlp-rain':'')}, r.n.toUpperCase()), icon(it, true), E('div', {cls:'nm'}, it.n), E('div', {cls:'ds'}, it.d));
    if (own) card.appendChild(E('div', {style:{position:'absolute', top:'6px', right:'6px', background:'#015640', color:'#D5F367', fontSize:'10px', fontWeight:800, borderRadius:'999px', padding:'2px 7px'}}, '×'+own));
    if (opts.badge) card.appendChild(E('div', {style:{position:'absolute', top:'6px', left:'6px', background:'#FF4539', color:'#fff', fontSize:'10px', fontWeight:800, borderRadius:'999px', padding:'2px 7px'}}, opts.badge));
    const need = W.rebirthNeed(p), can = !season && (star ? freeStars(p) >= sp : (p.tickets||0) >= price && price < need);
    const b = E('button', {cls:'wlp-buy', style: star ? {background:'#F9BF01', color:'#121313'} : null, onclick:()=>buy(it, price)}, season ? 'Back in '+SEASON_NAME[it.season] : (()=>{ const bk = bulk(it, price); return (bk.n > 1 ? '×'+bk.n+' · ' : '')+(star ? W.fmt(bk.cost)+' ⭐' : W.fmt(bk.cost)+' 🎟'); })());
    const em = star && window.WLAV && window.WLAV.forPrize ? window.WLAV.forPrize(it.id) : null; if (em) card.appendChild(E('div', {style:{fontSize:'10px', fontWeight:700, color:'#AB2372', margin:'2px 0'}}, '👕 Includes avatar '+em));
    const pk = star && W.perkOf(it); if (pk) card.appendChild(E('div', {cls:'wlp-perk'+(own?' on':''), title:'Permanent — survives every Rebirth'}, (own?'✅ ':'✨ ')+pk.t));
    if (!can) b.disabled = true; card.appendChild(b); return card; };

  // 🛒 Buy all affordable: one of every unowned ticket prize you can afford in the current filters, cheapest first
  const buyAllPrizes = () => { const p = P(); const need = W.rebirthNeed(p);
    const thOf = id => { const C = COLS.find(c => c.id==id); return C ? C.th : ''; };
    const cand = CAT.filter(it => !isStar(it) && !it.repeat && !(p.prizes||{})[it.id] && (!it.season || it.season === seasonNow()) && (colF=='featured' ? (thF=='all' || thOf(it.col)==thF) : it.col===colF) && (rarF<0 || it.r===rarF) && priceOf(it,p) < need).sort((a, b) => priceOf(a,p) - priceOf(b,p));
    let tix = p.tickets||0, cost = 0; const prizes = {...(p.prizes||{})}; let n = 0, pp = {...p};
    for (const it of cand) { const c = priceOf(it, p); if (c > tix) break; tix -= c; cost += c; prizes[it.id] = 1; n++; pp = {...pp, prizes}; const ch = W.onBuy(pp); if (ch) pp = {...pp, ...ch}; }
    if (!n) { api.sfx('bad'); api.toast('NOTHING NEW YOU CAN AFFORD HERE'); return; }
    if (api.undoMark) api.undoMark({prizes:p.prizes||{}, chal:p.chal}, n+' prizes', cost);
    set({tickets:(p.tickets||0) - cost, prizes, ...(pp.chal ? {chal:pp.chal} : {})}); api.sfx('win'); api.toast('BOUGHT '+n+' PRIZE'+(n>1?'S':'')+' · '+W.fmt(cost)+' TICKETS'); checkCols(); render(); };
  let shopTok = 0;
  const shop = () => { const p = P(), box = E('div');
    // featured
    const pool = CAT.filter(it => !isStar(it) && (!it.season || it.season === seasonNow()));
    const fr = rng('feat'+today()); const feat = pool[Math.floor(fr()*pool.length)], fprice = nice(priceOf(feat,p)*.7);
    const goals = pool.filter(it => !(p.prizes||{})[it.id] && priceOf(it,p) > (p.tickets||0)).sort((a,b)=>priceOf(a,p)-priceOf(b,p)).slice(0,3);
    if (!q.trim()) { box.appendChild(E('div', {cls:'wlp-h'}, 'FEATURED PRIZE OF THE DAY · 30% OFF'));
    const fr2 = E('div', {cls:'wlp-grid'}); fr2.appendChild(prizeCard(feat, {price:fprice, badge:'−30%'}));
    if (goals.length) goals.forEach(g => fr2.appendChild(prizeCard(g, {badge:'NEXT GOAL'})));
    box.appendChild(fr2); }
    // filters
    box.appendChild(E('div', {cls:'wlp-h'}, 'ALL PRIZES'));
    box.appendChild(E('div', {cls:'wlp-hint', style:{font:'600 13px inherit', fontFamily:'inherit', color:'#015640', margin:'-2px 0 8px'}}, 'Tap a price to buy that prize with tickets. Everything you buy goes to your Trophy Room.'));
    const fOn = filtOpen || thF != 'all' || colF != 'featured' || rarF >= 0;   /* TIDY: themes, sets and rarities are folded away until you ask for them (or one is in use) */
    const chips = E('div', {style:{display:'flex', gap:'5px', flexWrap:'wrap', marginBottom:'8px'}});
    // theme first, then the sets inside that theme (there are 130+ sets, so they don't all show at once)
    const thRow = E('div', {style:{display:'flex', gap:'5px', flexWrap:'wrap', marginBottom:'6px'}});
    [['all','📋','All themes'], ...THEMES].forEach(([id,e,n]) => thRow.appendChild(E('button', {cls:'wlp-chip'+(thF==id?' on':''), onclick:()=>{ thF = id; colF = 'featured'; render(); }}, e+' '+n)));
    if (fOn) box.appendChild(thRow);
    [['featured', thF=='all' ? 'All sets' : 'All in this theme'], ...(thF=='all' ? [] : COLS.filter(C => C.th==thF && !C.repeat).map(C=>[C.id, C.e+' '+C.n+(C.season && C.season!==seasonNow()?' (away)':'')]))].forEach(([id,t]) => chips.appendChild(E('button', {cls:'wlp-chip'+(colF==id?' on':''), onclick:()=>{ colF = id; render(); }}, t)));
    if (fOn) box.appendChild(chips);
    const rch = E('div', {style:{display:'flex', gap:'5px', flexWrap:'wrap', marginBottom:'10px', alignItems:'center'}});
    rch.appendChild(E('button', {cls:'wlp-chip wlp-filt'+(fOn?' on':''), onclick:()=>{ if (fOn) { filtOpen = false; thF = 'all'; colF = 'featured'; rarF = -1; } else filtOpen = true; render(); }}, fOn ? 'Hide filters' : 'Filters: theme, set, rarity'));
    if (fOn) rch.appendChild(E('button', {cls:'wlp-chip'+(rarF<0?' on':''), onclick:()=>{ rarF = -1; render(); }}, 'Any rarity'));
    if (fOn) R.forEach((r,i) => rch.appendChild(E('button', {cls:'wlp-chip'+(rarF==i?' on':''), style:{borderColor:r.rainbow?'#ff5fd2':r.c}, onclick:()=>{ rarF = i; render(); }}, r.n)));
    rch.appendChild(E('button', {cls:'wlp-chip'+(affordOnly?' on':''), onclick:()=>{ affordOnly = !affordOnly; render(); }}, 'Can afford'));
    rch.appendChild(E('button', {cls:'wlp-chip', style:{background:'#F9BF01', borderColor:'#F9BF01', color:'#121313'}, title:'Buys one of every prize you don’t own yet that you can afford, cheapest first (tickets only)', onclick:()=>buyAllPrizes()}, '🛒 Buy all affordable'));
    box.appendChild(rch);
    const grid = E('div', {cls:'wlp-grid'});
    const thOf = id => { const C = COLS.find(c => c.id==id); return C ? C.th : ''; };
    let list = CAT.filter(it => (colF=='featured' ? (thF=='all' || thOf(it.col)==thF) : it.col===colF) && (rarF<0 || it.r===rarF) && (!affordOnly || (isStar(it) ? freeStars(p) >= starPrice(it,p) : priceOf(it,p) <= (p.tickets||0))) && match(it.n, it.d, R[it.r].n));
    list.sort((a,b) => priceOf(a,p)-priceOf(b,p));
    // big lists load instantly: the first cards now, the rest a chunk at a time in the background
    const tok = (shopTok = (shopTok||0) + 1); list.slice(0, 60).forEach(it => grid.appendChild(prizeCard(it)));
    const more = i => { if (!live || tok !== shopTok || i >= list.length || !grid.isConnected && i > 60) return; const fr = document.createDocumentFragment(); list.slice(i, i + 120).forEach(it => fr.appendChild(prizeCard(it))); grid.appendChild(fr); requestAnimationFrame(() => more(i + 120)); };
    if (list.length > 60) requestAnimationFrame(() => more(60));
    if (!list.length) grid.appendChild(E('div', {cls:'wlp-small'}, 'Nothing here yet. Keep playing!'));
    box.appendChild(grid); return box; };

  const trophy = () => { const p = P(), inv = p.prizes||{}, box = E('div'); let st = W.colStatus(p);
    const own = W.ownedCount(p), tot = W.total(), pct = Math.floor(own/tot*100);
    box.appendChild(E('div', {cls:'wlp-box'}, E('div', {style:{fontWeight:800, fontSize:'18px', color:'#015640'}}, 'Trophy Room · '+pct+'% complete'), E('div', {cls:'wlp-small'}, own+' of '+tot+' prizes · each finished collection gives a permanent bonus (bigger and rarer sets give more) and a trophy on the arcade floor · '+Object.keys(p.colDone||{}).length+' / '+COLS.length+' sets complete'),
      E('div', {cls:'wlp-bar', style:{marginTop:'8px'}}, E('div', {style:{width:pct+'%', background:'linear-gradient(90deg,#00B451,#F9BF01,#ff5fd2)'}}))));
    const rarRow = E('div', {style:{display:'flex', gap:'6px', flexWrap:'wrap', margin:'10px 0'}});
    R.forEach((r,i) => { const n = CAT.filter(it => it.r===i && inv[it.id]).length, t = CAT.filter(it=>it.r===i && !it.repeat).length; rarRow.appendChild(E('div', {style:{border:'2px solid '+(r.rainbow?'#ff5fd2':r.c), borderRadius:'10px', padding:'4px 9px', fontSize:'12px', fontWeight:700, background:'#fff'}}, E('span', {cls:r.rainbow?'wlp-rain':'', style:{color:r.c}}, r.n), ' '+n+'/'+t)); });
    box.appendChild(rarRow);
    // Mega Sets
    const megaBox = E('div', {cls:'wlp-box', style:{marginBottom:'10px'}}); megaBox.appendChild(E('div', {style:{fontWeight:800, fontSize:'16px', color:'#015640', marginBottom:'6px'}}, '🏆 Mega Sets · finish every set in a group'));
    const mg = E('div', {style:{display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(210px,1fr))', gap:'8px'}});
    W.megaStatus(p).forEach(m => mg.appendChild(E('div', {style:{border:'2px solid '+(m.done?'#00B451':'#e2dccb'), borderRadius:'12px', padding:'8px 10px', background:m.done?'#eefbe8':'#fff'}},
      E('div', {style:{fontWeight:800, fontSize:'14px'}}, m.e+' '+m.n+(m.done?' ✓':'')), E('div', {cls:'wlp-small'}, m.have+' / '+m.size+' sets · reward ×'+m.mult+' + title “'+m.t+'”'),
      E('div', {cls:'wlp-bar', style:{marginTop:'5px'}}, E('div', {style:{width:Math.floor(m.have/m.size*100)+'%', background:'#00B451'}})))));
    megaBox.appendChild(mg); box.appendChild(megaBox);
    // filters: theme + completion
    const fr = E('div', {style:{display:'flex', gap:'5px', flexWrap:'wrap', margin:'6px 0'}});
    [['all','📋','All themes'], ...THEMES].forEach(([id,e,n]) => fr.appendChild(E('button', {cls:'wlp-chip'+(thF==id?' on':''), onclick:()=>{ thF = id; renderBody(); }}, e+' '+n)));
    box.appendChild(fr);
    const fr2b = E('div', {style:{display:'flex', gap:'5px', flexWrap:'wrap', margin:'0 0 10px'}});
    [['all','All'],['done','🏆 Complete'],['part','In progress'],['none','Not started']].forEach(([id,n]) => fr2b.appendChild(E('button', {cls:'wlp-chip'+(doneF==id?' on':''), onclick:()=>{ doneF = id; renderBody(); }}, n)));
    box.appendChild(fr2b);
    st = st.filter(c => { const C = COLS.find(x=>x.id==c.id); return (thF=='all' || C.th==thF) && (doneF=='all' || (doneF=='done' ? c.done : doneF=='none' ? c.own==0 : (!c.done && c.own>0))) && (!q.trim() || match(c.n, CAT.filter(it => it.col===c.id).map(it => it.n).join(' '))); });
    if (!st.length) box.appendChild(E('div', {cls:'wlp-small'}, 'No sets match these filters.'));
    st.forEach(c => { const C = COLS.find(x=>x.id==c.id), items = CAT.filter(it=>it.col===c.id && !it.repeat).sort((a,b)=>a.r-b.r);
      const sec = E('div', {style:{background:'linear-gradient(#3b2614,#2a1b0e)', borderRadius:'14px', padding:'10px 12px', marginBottom:'10px', boxShadow:'inset 0 0 0 3px #5a3a1c'}});
      sec.appendChild(E('div', {style:{display:'flex', justifyContent:'space-between', alignItems:'center', color:'#EDE9D8', fontWeight:700, gap:'8px', flexWrap:'wrap'}},
        E('span', null, C.e+' '+C.n+(C.season?' · '+SEASON_NAME[C.season]+' only':'')+(C.prestige?' · Rebirth prizes':'')), E('span', {style:{color: c.done ? '#D5F367' : '#cfc6a8', fontSize:'13px'}}, c.done ? '🏆 COMPLETE · ×'+W.setBonus(c.id) : '×'+W.setBonus(c.id)+' when done · '+ c.own+' / '+c.size+' · '+Math.floor(c.own/c.size*100)+'%')));
      const row = E('div', {style:{display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(64px,1fr))', gap:'8px', marginTop:'8px'}});
      items.forEach(it => { const o = !!inv[it.id]; const cell = E('div', {title: o ? it.n+' · '+it.d : '??? ('+R[it.r].n+')', style:{display:'flex', flexDirection:'column', alignItems:'center', gap:'3px', cursor:o?'pointer':'default'}, onclick:()=>{ if (o) reveal(it, R[it.r].n.toUpperCase()); }}, icon(it, o), E('div', {style:{fontSize:'9.5px', color:o?'#EDE9D8':'#7d6a55', fontWeight:700, textAlign:'center', lineHeight:1.1}}, o ? it.n : '???'));
        cell.firstChild.style.width = cell.firstChild.style.height = '52px'; cell.firstChild.style.fontSize = '28px'; row.appendChild(cell); });
      sec.appendChild(row); sec.appendChild(E('div', {style:{height:'8px', marginTop:'6px', borderRadius:'3px', background:'linear-gradient(#a0703f,#7a5230)'}})); box.appendChild(sec); });
    return box; };

  const mult = () => { const p = P(), box = E('div'), cats = api.cats ? api.cats() : [];
    box.appendChild(E('div', {cls:'wlp-box'}, E('div', {style:{fontWeight:800, fontSize:'18px', color:'#015640'}}, 'Total multiplier: ×'+W.fmt(W.totalMult(p))+' · ×'+W.fmt(W.globalMult(p))+' on everything'),
      E('div', {cls:'wlp-small'}, 'Every multiplier sorted by what it boosts. Pick a category to see each one, its value and exactly what it affects.')));
    if (cats.length) { const ch = E('div', {style:{display:'flex', gap:'6px', flexWrap:'wrap', margin:'10px 0'}});
      [{id:'all', e:'📋', n:'Overview'}, ...cats].forEach(c => ch.appendChild(E('button', {cls:'wlp-chip'+(catF==c.id?' on':''), onclick:()=>{ catF = c.id; renderBody(); }}, c.e+' '+c.n+(c.total ? ' · ×'+W.fmt(Math.round(c.total*100)/100) : ''))));
      box.appendChild(ch);
      const show = catF=='all' ? cats : cats.filter(c => c.id==catF);
      show.forEach(c => { const card = E('div', {cls:'wlp-box', style:{marginBottom:'10px'}});
        card.appendChild(E('div', {style:{display:'flex', justifyContent:'space-between', gap:'8px', flexWrap:'wrap', alignItems:'baseline'}}, E('div', {style:{fontWeight:800, fontSize:'16px', color:'#015640'}}, c.e+' '+c.n), E('b', {style:{color:'#AB2372'}}, c.total ? 'Category total ×'+W.fmt(Math.round(c.total*100)/100) : '')));
        card.appendChild(E('div', {cls:'wlp-small'}, c.d));
        const tb = E('div', {style:{display:'grid', gridTemplateColumns:'1fr auto', gap:'3px 12px', marginTop:'8px', fontSize:'13px'}});
        (catF=='all' ? c.rows.slice(0, 4) : c.rows).forEach(([n,v,aff]) => tb.append(E('div', null, E('div', {style:{fontWeight:600}}, n), E('div', {style:{fontSize:'11px', color:'#6a6a6a'}}, c.n+' · affects: '+aff)), E('b', {style:{color:'#015640', alignSelf:'center'}}, v)));
        card.appendChild(tb); if (catF=='all' && c.rows.length > 4) card.appendChild(E('button', {cls:'wlp-chip', style:{marginTop:'6px'}, onclick:()=>{ catF = c.id; renderBody(); }}, 'See all '+c.rows.length));
        box.appendChild(card); }); }
    box.appendChild(perkCard());
    box.appendChild(E('div', {cls:'wlp-h'}, 'UPGRADES · PAID IN TICKETS · RESET ON REBIRTH'));
    { const A2 = p.autoMult || {}, tg = (k, label) => E('button', {cls:'wlp-chip'+(A2[k] ? ' on' : ''), onclick:() => { const pp = P(); set({autoMult:{...(pp.autoMult||{}), [k]:!(pp.autoMult||{})[k]}}); render(); }}, label+': '+(A2[k] ? 'ON' : 'OFF'));
      box.appendChild(E('div', {cls:'wlp-box', style:{marginBottom:'8px'}}, E('div', {style:{fontWeight:800, color:'#015640'}}, 'Auto-buy'), E('div', {cls:'wlp-small'}, 'Every few seconds, buys the cheapest level you can afford. ' + ((A2.s || .25) >= 1 ? 'It may spend ALL of your tickets.' : 'It spends at most ' + ((A2.s || .25) == .25 ? 'a quarter' : (A2.s == .5 ? 'half' : '90%')) + ' of your tickets at a time.') + ' Change how much in Settings → Auto-buy.'),
        E('div', {style:{display:'flex', gap:'6px', flexWrap:'wrap', marginTop:'6px'}}, tg('u', 'These upgrades'), tg('m', 'Machine multipliers')))); }
    box.appendChild(qtyRow('levels at once'));
    // Bulk buy (×1 / ×10 / ×100 / Max at the top): how many levels you can afford now, and what they cost together
    const lvPlan = (costFn, L, max, tix) => { const want = qty === 'max' ? 1e4 : qty, need = W.rebirthNeed(P()); let n = 0, cost = 0;
      while (n < want && L+n < max) { const c = nice(costFn(L+n)); if (cost + c > tix || c >= need) break; cost += c; n++; } return {n, cost}; };
    const up = (n, d, l, max, cost, now, next, buyFn, costFn) => { const maxed = l >= max, pl = costFn ? lvPlan(costFn, l, max, p.tickets||0) : {n:0, cost:0}, c = maxed ? 0 : pl.n ? pl.cost : nice(cost), can = !maxed && (pl.n > 0 || (!costFn && (p.tickets||0) >= c));
      const b = E('button', {cls:'wlp-buy', style:{width:'auto', minWidth:'110px'}, onclick:buyFn}, maxed ? 'MAXED' : (pl.n > 1 ? '×'+pl.n+' · ' : '')+W.fmt(c)+' 🎟'); if (!can) b.disabled = true;
      return E('div', {cls:'wlp-row', style:{marginBottom:'6px'}}, E('div', {style:{flex:1, minWidth:0}}, E('div', {style:{fontWeight:700, color:'#015640'}}, n+'  ', E('span', {style:{fontSize:'11px', color:'#8a8a8a'}}, 'level '+l+(max<999?' / '+max:''))), E('div', {cls:'wlp-small'}, d), E('div', {style:{fontSize:'12px', fontWeight:700, color:'#AB2372'}}, 'Now: '+now+(maxed?'':'  →  Next: '+next))), b); };
    MSHOP.forEach(m => { const l = lv(p,m.k); box.appendChild(up(m.n, m.d, l, m.max, m.cost(l), l ? m.show(l) : (m.k=='global'?'×1':'off'), m.show(l+1), () => {
      const pp = P(), L = lv(pp,m.k), pl = lvPlan(m.cost, L, m.max, pp.tickets||0); if (!pl.n) return api.sfx('bad');
      if (api.undoMark) api.undoMark({mult:pp.mult||{}}, m.n+' +'+pl.n, pl.cost);
      set({tickets:pp.tickets-pl.cost, mult:{...(pp.mult||{}), [m.k]:L+pl.n}}); api.sfx('coin'); if (pl.n > 1) api.toast(m.n.toUpperCase()+' +'+pl.n+' LEVELS'); render(); }, m.cost)); });
    box.appendChild(E('div', {cls:'wlp-h'}, 'MACHINE MULTIPLIERS · ×0.2 MORE PER LEVEL'));
    box.appendChild(qtyRow('levels at once'));
    games.filter(g=>g.id!='2048').forEach(g => { const l = glv(p,g.id); box.appendChild(up(g.title, 'Only for '+g.title, l, GAME_UP.max, GAME_UP.cost(l), '×'+GAME_UP.eff(l).toFixed(1), '×'+GAME_UP.eff(l+1).toFixed(1), () => {
      const pp = P(), L = glv(pp,g.id), pl = lvPlan(GAME_UP.cost, L, GAME_UP.max, pp.tickets||0); if (!pl.n) return api.sfx('bad');
      const m = {...(pp.mult||{})}; m.game = {...(m.game||{}), [g.id]:L+pl.n}; if (api.undoMark) api.undoMark({mult:pp.mult||{}}, g.title+' multiplier +'+pl.n, pl.cost); set({tickets:pp.tickets-pl.cost, mult:m}); api.sfx('coin'); if (pl.n > 1) api.toast(g.title.toUpperCase()+' MULTIPLIER +'+pl.n+' LEVELS'); render(); }, GAME_UP.cost)); });
    return box; };

  // 37u: Prestige Tree batch 4. Gift Wrap: a capsule won from a challenge can be a size bigger (W.chalCap); Shake the Box: W._chalOpen tells the tree's roll that this capsule came from a challenge.
  const chalC = id => { try { return W.chalCap ? W.chalCap(P(), id) : id; } catch (e) { return id; } }, openChal = id => { W._chalOpen = 1; try { openCap(CAPS.find(c => c.id == chalC(id)) || CAPS[0], true); } finally { W._chalOpen = 0; } };
  const chal = () => { const p = P(), box = E('div'), C = p.chal||{};
    const L = p.login||{};
    box.appendChild(E('div', {cls:'wlp-box'}, E('div', {style:{fontWeight:800, fontSize:'18px', color:'#015640'}}, '🔥 '+(L.streak||0)+'-day login streak'), E('div', {cls:'wlp-small'}, 'Come back every day to grow it (best: '+(L.best||0)+' days). Your streak bonus: ×'+W.fmt(loginMult(p)))));
    const sec = (title, s, sub) => { box.appendChild(E('div', {cls:'wlp-h'}, title)); if (sub) box.appendChild(E('div', {cls:'wlp-small', style:{marginBottom:'6px'}}, sub));
      (s && s.list || []).forEach((x, i) => { const ty = CH_TYPES.find(t=>t.t==x.t), done = x.prog >= x.n, pct = Math.floor(x.prog/x.n*100);
        const rw = x.rw.k=='tix' ? W.fmt(x.rw.v)+' 🎟' : (CAPS.find(c=>c.id==chalC(x.rw.v))||CAPS[0]).n;
        const b = E('button', {cls:'wlp-buy', style:{width:'auto', minWidth:'120px'}, onclick:()=>claim(s===C.d?'d':'w', i)}, x.claimed ? 'Claimed ✓' : done ? 'Claim '+rw : rw); if (x.claimed || !done) b.disabled = true;
        box.appendChild(E('div', {cls:'wlp-row', style:{marginBottom:'6px'}}, E('div', {style:{flex:1, minWidth:0}}, E('div', {style:{fontWeight:700, color:'#015640'}}, ty.txt(x.n, x.gn, x.tg)), E('div', {cls:'wlp-bar', style:{marginTop:'5px'}}, E('div', {style:{width:pct+'%', background:done?'#00B451':'#F9BF01'}})), E('div', {cls:'wlp-small'}, W.fmt(x.prog)+' / '+W.fmt(x.n))), b)); }); };
    const ready = ['d','w'].flatMap(w => ((C[w]||{}).list||[]).map((x, i) => ({w, i, x})).filter(o => o.x.prog >= o.x.n && !o.x.claimed));
    if (ready.length) box.appendChild(E('button', {cls:'wlp-buy', style:{width:'auto', margin:'10px 0 0', padding:'10px 18px'}, onclick:()=>claimAll()}, '🎁 Claim all ('+ready.length+')'));
    { const owed = Array.isArray(C.owed) ? C.owed.filter(r => r && (r.k == 'cap' || r.k == 'tix')) : []; if (owed.length) { const ot = owed.reduce((a, r) => a + (r.k == 'tix' && r.v > 0 && isFinite(r.v) ? r.v : 0), 0), oc = owed.filter(r => r.k == 'cap').length;   /* 38a: Prestige Tree batch 10, Lost and Found */
        box.appendChild(E('div', {cls:'wlp-box', id:'wlp-owed', style:{marginTop:'10px'}}, E('div', {style:{fontWeight:800, color:'#015640'}}, 'Lost and Found'), E('div', {cls:'wlp-small'}, 'Rewards of challenges you finished but did not claim in time: '+[ot ? W.fmt(ot)+' tickets' : '', oc ? oc+' capsule'+(oc > 1 ? 's' : '') : ''].filter(Boolean).join(' and ')+'.'),
          E('button', {cls:'wlp-buy', style:{width:'auto', margin:'8px 0 0', padding:'8px 16px'}, onclick:()=>claimOwed()}, 'Claim ('+owed.length+')'))); } }
    sec('TODAY’S CHALLENGES', C.d, 'New ones every day at midnight.'); sec('THIS WEEK’S CHALLENGES', C.w, 'Bigger goals, bigger rewards. New ones every week.');
    return box; };
  const claimAll = () => { let p = P(), tix = 0, caps = []; const C = {...(p.chal||{})};
    ['d','w'].forEach(w => { const s = C[w]; if (!s) return; C[w] = {...s, list:s.list.map(x => { if (x.claimed || x.prog < x.n) return x; if (x.rw.k == 'tix') tix += x.rw.v; else caps.push(x.rw.v); return {...x, claimed:true}; })}; });
    if (!tix && !caps.length) return; set({chal:C, ...(tix && !api.admin() ? {tickets:(p.tickets||0)+tix, earned:(p.earned||0)+tix} : {})}); api.sfx('win');
    api.toast('CHALLENGES CLAIMED'+(tix ? ' · +'+W.fmt(tix)+' TICKETS' : '')+(caps.length ? ' · '+caps.length+' CAPSULE'+(caps.length>1?'S':'') : ''));
    caps.forEach((id, k) => setTimeout(() => openChal(id), k * 900)); render(); };
  const claimOwed = () => { const p = P(), C = p.chal||{}, L = Array.isArray(C.owed) ? C.owed : []; if (!L.length) return; let tix = 0; const caps = []; L.forEach(r => { if (r && r.k == 'tix' && r.v > 0 && isFinite(r.v)) tix += r.v; else if (r && r.k == 'cap') caps.push(r.v); });
    const C2 = {...C}; delete C2.owed; set({chal:C2, ...(tix && !api.admin() ? {tickets:(p.tickets||0)+tix, earned:(p.earned||0)+tix} : {})}); api.sfx('win');
    api.toast('LOST AND FOUND'+(tix ? ' · +'+W.fmt(tix)+' TICKETS' : '')+(caps.length ? ' · '+caps.length+' CAPSULE'+(caps.length>1?'S':'') : '')); caps.forEach((id, k) => setTimeout(() => openChal(id), k * 900)); render(); };
  const claim = (which, i) => { const p = P(), C = p.chal; const s = C && C[which]; if (!s) return; const x = s.list[i]; if (!x || x.claimed || x.prog < x.n) return;
    const list = s.list.map((y,j) => j==i ? {...y, claimed:true} : y); const chal2 = {...C, [which]:{...s, list}};
    if (x.rw.k=='tix') { if (!api.admin()) set({chal:chal2, tickets:(p.tickets||0)+x.rw.v, earned:(p.earned||0)+x.rw.v}); else set({chal:chal2}); api.sfx('win'); api.toast('CHALLENGE COMPLETE · +'+W.fmt(x.rw.v)+' TICKETS'); render(); }
    else { set({chal:chal2}); openChal(x.rw.v); render(); } };

  // how many capsules the ×1 / ×10 / ×100 / Max setting opens at once (Max stops at 1,000)
  const capN = (c, p) => Math.max(1, Math.min(qty === 'max' ? 1000 : qty, Math.floor((p.tickets||0) / capPrice(c, p))));
  const openGold = c => { const p = P(), cost = c.stars; if (freeStars(p) < cost) { api.sfx('bad'); return api.toast('NEED '+(cost - freeStars(p))+' MORE GOLDEN STARS'); }
    const it = rollGold(c), prizes = {...(p.prizes||{})}; prizes[it.id] = (prizes[it.id]||0)+1; set({starsSpent:(p.starsSpent||0)+cost, prizes, capsules:(p.capsules||0)+1, goldCaps:(p.goldCaps||0)+1});
    reveal(it, 'GOLDEN CAPSULE · '+R[it.r].n.toUpperCase()); checkCols(); render(); };
  W._openGold = c => openGold(c || CAPS.find(x => x.gold));
  const openCap = (c, free) => { if (c.gold) return openGold(c); const p = P(), price = capPrice(c,p);
    if (!free && (p.tickets||0) < price) { api.sfx('bad'); return api.toast('NEED '+W.fmt(price-(p.tickets||0))+' MORE TICKETS'); }
    const n = free ? 1 : capN(c, p), prizes = {...(p.prizes||{})}, got = []; for (let i = 0; i < n; i++) { const it = (W.rollCap || rollCap)(c, {...p, prizes, capsules:(p.capsules||0)+i});   /* 27v: through W.rollCap so the Prestige Tree's capsule nodes apply; capsules = how many were opened before this one */ prizes[it.id] = (prizes[it.id]||0)+1; got.push(it); }
    let cb = null; try { cb = W.capChal ? W.capChal(p, n, free ? 'free' : 'hand') : null; } catch (e) { cb = null; }   /* 38a: Prestige Tree batch 10, Capsule Receipt: a capsule you open counts as a prize bought for "Buy N prizes" challenges; null without the node */
    set({tickets:(p.tickets||0)-(free?0:price*n), prizes, capsules:(p.capsules||0)+n, ...(cb && cb.chal ? {chal:cb.chal} : {})});
    const best = got.reduce((a, b) => b.r > a.r ? b : a, got[0]);
    if (n > 1) { const by = {}; got.forEach(it => by[it.r] = (by[it.r]||0)+1); api.toast('OPENED '+n+' CAPSULES · '+Object.keys(by).sort((a,b)=>b-a).map(r => by[r]+' '+R[r].n).join(', ')); }
    reveal(best, (free?'FREE ':'')+(n > 1 ? 'BEST OF '+n+' · ' : '')+c.n.toUpperCase()+' · '+R[best.r].n.toUpperCase()); checkCols(); render(); };
  const caps = () => { const p = P(), box = E('div');
    box.appendChild(E('div', {cls:'wlp-box'}, E('div', {style:{fontWeight:800, fontSize:'18px', color:'#015640'}}, 'Mystery Capsules'), E('div', {cls:'wlp-small'}, 'Paid with tickets or Golden Stars — never real money. The exact odds are printed on every capsule. Ticket capsules only hold Common to Mythic prizes; the Golden Capsule, paid with Golden Stars, is the only one that can hold Cosmic and Wilderland prizes. Duplicates add to your count in the Trophy Room.')));
    const g = E('div', {style:{display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:'10px', marginTop:'10px'}});
    CAPS.forEach(c => { if (c.gold) return; const price = capPrice(c,p), can = (p.tickets||0) >= price;
      const odds = E('div', {style:{display:'grid', gridTemplateColumns:'1fr auto', gap:'1px 8px', fontSize:'12px', margin:'6px 0'}});
      R.forEach((r,i) => { if (!c.odds[i]) return; odds.append(E('span', {cls:r.rainbow?'wlp-rain':'', style:{color:r.c, fontWeight:700}}, r.n), E('b', null, c.odds[i]+'%')); });
      const cn = capN(c, p), b = E('button', {cls:'wlp-buy', onclick:()=>openCap(c,false)}, (cn > 1 ? 'Open ×'+cn+' · '+W.fmt(price*cn) : 'Open · '+W.fmt(price))+' 🎟'); if (!can) b.disabled = true;
      g.appendChild(E('div', {cls:'wlp-box', style:{border:'3px solid '+c.col, textAlign:'center'}}, E('div', {style:{fontSize:'52px'}}, '🥚'), E('div', {style:{fontWeight:800, color:c.col, fontSize:'17px'}}, c.n), E('div', {cls:'wlp-small'}, 'ODDS FOR EACH RARITY:'), odds, b)); });
    { const c = CAPS.find(x => x.gold), fs = freeStars(p), can = fs >= c.stars, odds = E('div', {style:{display:'grid', gridTemplateColumns:'1fr auto', gap:'1px 8px', fontSize:'12px', margin:'6px 0'}});
      R.forEach((r,i) => { if (!c.odds[i]) return; odds.append(E('span', {cls:r.rainbow?'wlp-rain':'', style:{color:r.c, fontWeight:700}}, r.n), E('b', null, c.odds[i]+'%')); });
      const ic = E('div', {style:{display:'flex', justifyContent:'center', height:'52px', alignItems:'center'}}); ic.innerHTML = (window.Arcade && window.Arcade.icon && window.Arcade.icon.html) ? window.Arcade.icon.html('star', 48) : '';
      const b = E('button', {cls:'wlp-buy wlp-goldcap', onclick:()=>openGold(c)}, 'Open · '+c.stars+' Golden Stars'); if (!can) b.disabled = true;
      g.appendChild(E('div', {cls:'wlp-box', style:{border:'3px solid '+c.col, textAlign:'center', background:'linear-gradient(160deg,#fffbe6,#fff3c4)'}}, ic, E('div', {style:{fontWeight:800, color:'#7a5200', fontSize:'17px'}}, c.n), E('div', {cls:'wlp-small'}, 'Paid with Golden Stars ('+fs+' to spend). The only capsule that can hold Cosmic and Wilderland prizes.'), E('div', {cls:'wlp-small'}, 'ODDS FOR EACH RARITY:'), odds, b)); }
    { const ca = p.capAuto||{}, setA = o => { set({capAuto:{...(P().capAuto||{}), ...o}}); render(); }, pill = (t, on, fn, id) => { const b = E('button', {cls:'wlp-buy', onclick:fn, style:{background:on ? '#015640' : '#fff', color:on ? '#fff' : '#015640', border:'2px solid #015640', marginRight:'4px', marginTop:'4px'}}, t); if (id) b.id = id; return b; };
      const ab = E('div', {cls:'wlp-box'}, E('div', {style:{fontWeight:800, fontSize:'16px', color:'#015640'}}, 'Auto-open capsules'), E('div', {cls:'wlp-small'}, 'When ON, every few seconds it opens the capsule you pick, spending at most the share of your tickets you pick. Tickets only, never Golden Stars or money. Opened so far: '+W.fmt(p.capAutoN||0)+'.'));
      ab.append(pill(ca.on ? 'ON' : 'OFF', !!ca.on, () => setA({on:!ca.on, id:ca.id||'basic', lim:ca.lim||10}), 'wlp-capauto'));
      const r1 = E('div'); CAPS.filter(c => !c.gold).forEach(c => r1.append(pill(c.n, (ca.id||'basic') == c.id, () => setA({id:c.id})))); const r2 = E('div'); [1, 5, 10, 25].forEach(v => r2.append(pill('Up to '+v+'%', (ca.lim||10) == v, () => setA({lim:v}))));
      ab.append(r1, r2); box._auto = ab; }
    box.appendChild(g); if (box._auto) box.appendChild(box._auto); box.appendChild(E('div', {cls:'wlp-small', style:{marginTop:'8px'}}, 'You’ve opened '+(p.capsules||0)+' capsules. Capsule prices grow a little as your multiplier grows.')); return box; };

  // Summary of everything Golden Star prizes give you (permanent — never reset).
  const perkCard = () => { const p = P(), L = W.perkLines(p), o = W.perks(p);
    const b = E('div', {cls:'wlp-box', style:{border:'3px solid #F9BF01', background:'linear-gradient(160deg,#fffbe6,#fff3c4)'}},
      E('div', {style:{fontWeight:800, fontSize:'18px', color:'#7a5200'}}, '⭐ Wilderland power · '+o.count+' Wilderland prize'+(o.count==1?'':'s')),
      E('div', {cls:'wlp-small'}, 'Golden Stars buy only Wilderland prizes, and every one gives permanent power that survives every Rebirth. Pricier prizes give bigger bonuses.'));
    if (!L.length) b.appendChild(E('div', {style:{marginTop:'6px', fontWeight:700, color:'#015640'}}, 'No Wilderland prizes yet. They’re the only thing Golden Stars can buy — each one shows its power on the card.'));
    else { const g = E('div', {style:{display:'grid', gridTemplateColumns:'auto 1fr auto', gap:'4px 10px', marginTop:'8px', alignItems:'center'}});
      L.forEach(([e,n,v]) => g.append(E('span', null, e), E('span', {style:{fontWeight:600}}, n), E('b', {style:{color:'#015640'}}, v))); b.appendChild(g); }
    return b; };
  W._perkCard = perkCard;
  const rebirth = () => { const p = P(), box = E('div'), need = W.rebirthNeed(p), needTxt = W.fmtLog(W.needLog(p)), stars = W.rebirthStars(p), pct = W.rbFrac(p)*100;
    box.appendChild(E('div', {cls:'wlp-box', style:{border:'3px solid #F9BF01'}},
      E('div', {style:{fontWeight:800, fontSize:'20px', color:'#015640'}}, '⭐ Rebirth'),
      E('div', {cls:'wlp-small'}, 'When you reach the milestone you Rebirth automatically: your tickets (you keep 10% of them) and Multiplier upgrades reset, every game’s saved run restarts, the whole Upgrade Workshop resets, and Deep Mines clears its miners, ore and mine upgrades (you keep the depth you reached). In return you get Golden Stars: they boost every ticket forever (×'+W.fmt(starMult(p))+' right now), buy Star prizes with permanent powers and unlock Golden Hall prizes and cabinet skins — and Deep Mines’ max miner level grows 15% (now '+W.fmt((function(){ let m = 30; for (let i=0;i<(p.rebirths||0) && m < 1000;i++) m = Math.floor(m*1.15); return Math.min(1000, m); })())+'). You keep high scores, prizes, collections and achievements.'),
      E('div', {style:{marginTop:'10px', fontWeight:700}}, 'Rebirths: '+(p.rebirths||0)+' · Prestige '+(window.WLE?window.WLE.prestige(p):0)+' ('+(window.WLE?window.WLE.diaFree(p):0)+' 💎 to spend · Rebirth '+((p.rebirths||0)%10)+' / 10 to next Diamond Star) · Golden Stars earned: '+W.fmt(p.stars||0)+' ('+W.fmt(freeStars(p))+' to spend) · star bonus ×'+W.fmt(starMult(p))),
      E('div', {style:{marginTop:'6px', fontSize:'13px'}}, 'Next milestone: '+needTxt+(W.needLog(p) < 300 ? ' tickets' : '')+' · you have '+W.fmtLog(W.wealthLog(p))+(W.wealthLog(p) < 300 ? ' tickets' : '')),
      E('div', {cls:'wlp-small'}, 'Milestones: '+[0,1,2,3,4,5].map(i=>W.fmtLog(W.needLogAt(p, (p.rebirths||0)+i))).join(' → ')+' → …'),
      E('div', {cls:'wlp-bar', style:{margin:'6px 0'}}, E('div', {style:{width:pct+'%', background:'#F9BF01'}})),
      E('div', {style:{fontWeight:700, color:'#015640', fontSize:'13px'}}, (api.autoRb && !api.autoRb() ? 'Auto Rebirth is off — press Rebirth now when you reach '+needTxt+'.' : 'No button needed — the Rebirth happens the moment you reach '+needTxt+'.')+' You’ll earn about '+W.fmt(Math.max(1, W.lifetimeStars({...p, earned:Math.max(p.earned||0, need)}) - (p.stars||0)))+' Golden Star(s).')));
    if (api.autoRb) { const on = api.autoRb(), ready = W.canRebirth(p); const row = E('div', {style:{display:'flex', gap:'8px', flexWrap:'wrap', alignItems:'center', margin:'0 0 10px'}});
      row.appendChild(E('button', {cls:'wlp-chip'+(on?' on':''), onclick:()=>{ api.setAutoRb(!on); api.sfx('blip'); render(); }}, 'Auto Rebirth: '+(on?'ON':'OFF')));
      if (!on) { const b = E('button', {cls:'wlp-buy', style:{width:'auto', minWidth:'160px'}, onclick:()=>api.rebirthNow()}, ready ? '⭐ Rebirth now' : 'Rebirth at '+needTxt); if (!ready) b.disabled = true; row.appendChild(b); }
      row.appendChild(E('span', {cls:'wlp-small'}, on ? 'You Rebirth the moment you reach the milestone.' : 'Auto Rebirth is off: your tickets keep stacking past the milestone until you press Rebirth now.')); box.appendChild(row); }
    box.appendChild(perkCard());
    box.appendChild(E('div', {cls:'wlp-h'}, 'CABINET SKINS (GOLDEN STARS · REBIRTH ROAD)'));
    const sk = E('div', {style:{display:'flex', gap:'8px', flexWrap:'wrap'}});
    SKINS.forEach(s => { const ok = skinOk(p, s), on = (p.skin||'') === s.id;
      const b = E('button', {cls:'wlp-chip'+(on?' on':''), style:{boxShadow:W.skinStyle(s.id), opacity:ok?1:.5}, onclick:()=>{ if (!ok) return api.sfx('bad'); set({skin:s.id}); api.sfx('blip'); render(); }}, s.n+(ok?'':s.rb ? ' · 🔒 Rebirth '+s.rb : ' · 🔒 '+s.stars+' ⭐')); sk.appendChild(b); });
    box.appendChild(sk);
    box.appendChild(E('div', {cls:'wlp-h'}, 'GOLDEN HALL · WILDERLAND PRIZES (GOLDEN STARS)'));
    const gg = E('div', {cls:'wlp-grid'}); CAT.filter(it => it.col==='golden').forEach(it => gg.appendChild(prizeCard(it))); box.appendChild(gg);
    if (W.sp && W.sp.setAuto) { const on = !!p.spAuto, t = E('button', {cls:'wlp-buy', onclick:()=>{ W.sp.setAuto(!on); setTimeout(render, 50); }}, 'Auto Super Prestige: '+(on ? 'ON' : 'OFF')); t.id = 'wlp-sp-auto';   /* 31e: the switch is here too, so it can be turned off any time */
      box.insertBefore(E('div', {cls:'wlp-box'}, E('div', {style:{fontWeight:800, color:'#14204a'}}, 'Super Prestige'), E('div', {cls:'wlp-small'}, 'When this is ON, Super Prestige happens by itself as soon as your next Rebirth costs a new currency, with no pop-up. It cannot be undone.'), t), box.children[1] || null); }
    return box; };

  const stats = () => { const p = P(), box = E('div'); const rows = games.map(g => ({g, n:(p.played||{})[g.id]||0, best:(p.best||{})[g.id]||0})).sort((a,b)=>b.n-a.n), mx = Math.max(1, ...rows.map(r=>r.n));
    box.appendChild(E('div', {cls:'wlp-small', style:{marginBottom:'8px'}}, W.fmt(Object.values(p.played||{}).reduce((a,b)=>a+b,0))+' games finished in total · kept with your profile across every update'));
    rows.forEach((r,i) => box.appendChild(E('div', {cls:'wlp-row', style:{marginBottom:'5px', padding:'6px 10px'}}, E('b', {style:{width:'20px', color:'#8a8a8a'}}, i+1), E('img', {src:api.icon(r.g.id), alt:'', style:{width:'30px', height:'30px', background:'#015640', borderRadius:'7px'}}),
      E('div', {style:{flex:1, minWidth:0}}, E('div', {style:{display:'flex', justifyContent:'space-between', fontWeight:700, fontSize:'13px', color:'#015640'}}, E('span', null, r.g.title), E('span', null, W.fmt(r.n)+' plays')), E('div', {cls:'wlp-bar', style:{marginTop:'3px'}}, E('div', {style:{width:Math.round(r.n/mx*100)+'%', background:r.g.color}}))),
      E('span', {style:{fontSize:'11px', color:'#4a4a4a', minWidth:'70px', textAlign:'right'}}, 'best '+W.fmt(r.best)))));
    return box; };

  // ----- Upgrades (the old Upgrade Workshop): pick a machine, see only its upgrades side by side; arrange the machines your way -----
  const qN = () => qty === 'max' ? Infinity : qty;
  const LSget = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch(e) { return d; } }, LSset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} };
  let upgSort = LSget('wl-upg-sort', 'az'), upgOrder = LSget('wl-upg-order', []), dragId = null;
  const upg = () => { const box = E('div'), data = api.upgrades ? api.upgrades() : [], p = P(), tix = p.tickets||0;
    const info = g => { const open = g.ups.filter(u => u.lv < u.max); return {lv:g.ups.reduce((x, u) => x + u.lv, 0), can:open.filter(u => tix >= u.cost).length, cheap:open.length ? Math.min(...open.map(u => u.cost)) : Infinity}; };
    box.appendChild(E('div', {cls:'wlp-box'}, E('div', {style:{fontWeight:800, fontSize:'18px', color:'#015640'}}, '🔧 Upgrades · '+W.fmt(data.reduce((a, g) => a + info(g).lv, 0))+' levels owned'),
      E('div', {cls:'wlp-small'}, 'Tap a machine to see its upgrades. Paid in tickets, they reset on Rebirth. Pick ×1 / ×10 / ×100 / Max to buy many levels at once.')));
    const qr = qtyRow('levels at once'); if (api.buyAllUpg) qr.appendChild(E('button', {cls:'wlp-chip', style:{background:'#F9BF01', borderColor:'#F9BF01', color:'#121313', marginLeft:'6px'}, title:'Keeps buying the cheapest upgrade level you can afford, on every machine', onclick:() => { const n = api.buyAllUpg(); if (!n) { api.sfx('bad'); api.toast('NOTHING YOU CAN AFFORD RIGHT NOW'); } renderHead(); renderBody(); }}, '🛒 Buy all affordable')); box.appendChild(qr);
    // arrange the machines
    const SORTS = [['az', 'A–Z'], ['lv', 'Most upgraded'], ['cheap', 'Cheapest next'], ['can', 'Most I can buy'], ['mine', '✋ My order']];
    const ar = E('div', {style:{display:'flex', gap:'5px', flexWrap:'wrap', alignItems:'center', margin:'4px 0 8px'}}, E('span', {style:{fontSize:'12px', fontWeight:800, color:'#015640'}}, 'ARRANGE'));
    SORTS.forEach(([k, t]) => ar.appendChild(E('button', {cls:'wlp-chip'+(upgSort == k ? ' on' : ''), onclick:() => { upgSort = k; LSset('wl-upg-sort', k); renderBody(); }}, t)));
    ar.appendChild(E('button', {cls:'wlp-chip'+(affordOnly ? ' on' : ''), onclick:() => { affordOnly = !affordOnly; renderBody(); }}, 'Can afford'));
    if (upgSort == 'mine') ar.appendChild(E('span', {cls:'wlp-small'}, 'Drag machines, or use ◀ ▶, to put them where you like.'));
    box.appendChild(ar);
    const pos = id => { const i = upgOrder.indexOf(id); return i < 0 ? 1e6 + data.findIndex(g => g.id == id) : i; };
    const list = data.slice().sort({az:(a, b) => a.name.localeCompare(b.name), lv:(a, b) => info(b).lv - info(a).lv || a.name.localeCompare(b.name), cheap:(a, b) => info(a).cheap - info(b).cheap || a.name.localeCompare(b.name), can:(a, b) => info(b).can - info(a).can || a.name.localeCompare(b.name), mine:(a, b) => pos(a.id) - pos(b.id)}[upgSort] || ((a, b) => 0));
    const saveOrder = ids => { upgOrder = ids; LSset('wl-upg-order', ids); renderBody(); };
    const moveTo = (id, toId) => { const ids = list.map(g => g.id).filter(x => x != id), at = ids.indexOf(toId); ids.splice(at < 0 ? ids.length : at, 0, id); saveOrder(ids); };
    const nudge = (id, d) => { const ids = list.map(g => g.id), i = ids.indexOf(id), j = i + d; if (j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; saveOrder(ids); };
    if (!q.trim() && (upgF == 'all' || !list.some(g => g.id == upgF))) upgF = (list.find(g => !affordOnly || info(g).can) || list[0] || {}).id;
    // the machines, side by side
    const slim = (window.innerWidth || 800) < 640;   // phones: one swipeable row of machines, so the upgrades stay right below
    const mg = E('div', {style:slim ? {display:'grid', gridAutoFlow:'column', gridAutoColumns:'150px', gridTemplateRows:'auto auto', overflowX:'auto', gap:'6px', marginBottom:'12px', paddingBottom:'4px'} : {display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))', gap:'6px', marginBottom:'12px'}});
    list.forEach((g, i) => { const I = info(g), on = upgF == g.id && !q.trim(); if (affordOnly && !I.can && !on) return;
      const tile = E('button', {style:{display:'flex', alignItems:'center', gap:'8px', textAlign:'left', border:on ? '3px solid #F9BF01' : '1.5px solid #cfc8b0', background:on ? '#015640' : '#ffffff', color:on ? '#ffffff' : '#015640', borderRadius:'12px', padding:'6px 8px', cursor:upgSort == 'mine' ? 'grab' : 'pointer', fontFamily:'inherit', minWidth:0, position:'relative'},
        onclick:() => { upgF = g.id; if (q) { q = ''; try { const x = head.querySelector('input[type=search]'); if (x) x.value = ''; } catch(e) {} } renderBody(); }}, E('img', {src:g.icon, alt:'', style:{width:'30px', height:'30px', background:'#015640', borderRadius:'7px', flexShrink:0}}),
        E('div', {style:{minWidth:0, flex:1}}, E('div', {style:{fontWeight:800, fontSize:'12px', lineHeight:1.15}}, g.name), E('div', {style:{fontSize:'10px', fontWeight:700, opacity:.8}}, 'Lv '+W.fmt(I.lv)+(I.can ? ' · '+I.can+' to buy' : ''))));
      if (upgSort == 'mine') { tile.draggable = true; tile.ondragstart = e => { dragId = g.id; try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', g.id); } catch(x) {} }; tile.ondragover = e => { e.preventDefault(); tile.style.outline = '3px dashed #EA55AB'; }; tile.ondragleave = () => { tile.style.outline = ''; };
        tile.ondrop = e => { e.preventDefault(); tile.style.outline = ''; if (dragId && dragId != g.id) moveTo(dragId, g.id); dragId = null; };
        const nb = (t, d) => E('span', {style:{fontSize:'11px', fontWeight:900, padding:'2px 5px', borderRadius:'6px', background:'rgba(0,0,0,.12)', cursor:'pointer'}, onclick:e => { e.stopPropagation(); nudge(g.id, d); }}, t);
        tile.appendChild(E('div', {style:{display:'flex', flexDirection:'column', gap:'2px'}}, nb('◀', -1), nb('▶', 1))); }
      mg.appendChild(tile); });
    box.appendChild(mg); if (slim) setTimeout(() => { const sel = [...mg.children].find(c => c.style.border.startsWith('3px')); if (sel) sel.scrollIntoView({inline:'center', block:'nearest'}); }, 0);
    // the chosen machine's upgrades, side by side (a search shows matches from every machine)
    const show = q.trim() ? list : list.filter(g => g.id == upgF); let shown = 0;
    show.forEach(g => { const ups = g.ups.filter(u => match(u.n, u.d, g.name) && (!affordOnly || (u.lv < u.max && tix >= u.cost))); if (!ups.length) return;
      box.appendChild(E('div', {cls:'wlp-h', style:{display:'flex', alignItems:'center', gap:'8px'}}, E('img', {src:g.icon, alt:'', style:{width:'24px', height:'24px', background:'#015640', borderRadius:'6px'}}), g.name.toUpperCase()+(g.tm > 1.001 ? ' · +'+W.fmt(Math.round((g.tm-1)*100))+'% TICKETS' : '')+(g.cut > 0 ? ' · MASTERY: '+g.cut+'% CHEAPER' : '')));
      const ug = E('div', {style:{display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:'8px', marginBottom:'10px'}});
      ups.forEach(u => { shown++; const maxed = u.lv >= u.max, pl = api.upgPlan ? api.upgPlan(g.id, u.k, qN()) : {cnt:1, cost:u.cost}, n = Math.max(1, pl.cnt), cost = pl.cnt ? pl.cost : u.cost, can = !maxed && pl.cnt > 0;
        const b = E('button', {cls:'wlp-buy', style:{marginTop:'auto'}, onclick:() => { const got = api.buyUpg(g.id, u.k, qN()); if (got) { api.sfx('coin'); } renderHead(); renderBody(); }},
          maxed ? (u.one ? 'OWNED' : 'MAXED') : (can ? '✓ ' : '')+(n > 1 ? '×'+n+' · ' : '')+W.fmt(cost)+' 🎟'); if (!can) b.disabled = true;
        const pips = E('div', {style:{display:'flex', gap:'2px', marginTop:'2px'}}); if (u.cap || u.one) for (let i = 0; i < Math.min(10, u.one ? 1 : u.cap); i++) pips.appendChild(E('div', {style:{width:'12px', height:'5px', borderRadius:'3px', background: i < Math.min(u.lv, u.cap||1) ? '#F9BF01' : '#d9d3bd'}}));
        ug.appendChild(E('div', {style:{background:can ? '#ffffff' : '#f6f3e8', border:can ? '2px solid #00B451' : '1.5px solid #e0d9c0', borderRadius:'12px', padding:'10px 12px', display:'flex', flexDirection:'column', gap:'4px', minHeight:'118px', boxSizing:'border-box'}},
          E('div', {style:{fontWeight:800, color:'#015640', fontSize:'14px'}}, u.n, E('span', {style:{fontSize:'11px', color:'#8a8a8a', fontWeight:700}}, '  '+(u.one ? (u.lv ? 'unlocked' : 'locked') : 'level '+W.fmt(u.lv)+(u.max < 1e9 ? ' / '+u.max : '')))),
          E('div', {cls:'wlp-small'}, u.d+(u.cap && u.lv >= u.cap ? ' · effect maxed, each level now +2% tickets' : '')), maxed ? null : E('div', {style:{fontSize:'11px', fontWeight:700, color:'#AB2372'}}, 'Next: level '+W.fmt(u.lv + n)+(u.one ? ' (unlock)' : '')+' · '+W.fmt(cost)+' 🎟'), pips, b)); });
      box.appendChild(ug); });
    if (!shown) box.appendChild(E('div', {cls:'wlp-small'}, affordOnly ? 'Nothing you can afford here yet.' : 'No upgrades match.'));
    return box; };
  // ----- Avatar (the builder, inside the shop) -----
  const avatar = () => { const box = E('div'); if (!api.avatar) { box.appendChild(E('div', {cls:'wlp-small'}, 'Loading…')); return box; }
    box.appendChild(E('div', {cls:'wlp-small', style:{marginBottom:'6px'}}, 'Build your critter, buy avatar parts with tickets and see what achievements unlock.'));
    const host = E('div'); box.appendChild(host); setTimeout(() => { if (live && tab=='avatar') avOff = api.avatar(host); }, 0); return box; };
  // ----- Wilderland prizes (Golden Stars) -----
  const wild = () => { const p = P(), box = E('div');
    if (window.WLW) box.appendChild(window.WLW.panel({P, setP:set, sfx:api.sfx, toast:api.toast, admin:api.admin, log:api.log, rerender:()=>renderBody(), q, qty}));
    box.appendChild(E('div', {cls:'wlp-box', style:{border:'3px solid #F9BF01'}}, E('div', {style:{fontWeight:800, fontSize:'18px', color:'#015640'}}, '⭐ Wilderland prizes · '+W.fmt(freeStars(p))+' Golden Stars to spend'),
      E('div', {cls:'wlp-small'}, 'The rarest prizes. They cost Golden Stars (earned by Rebirthing) and each one gives a permanent power that survives every Rebirth.')));
    box.appendChild(perkCard());
    const gg = E('div', {cls:'wlp-grid', style:{marginTop:'10px'}}); const list = CAT.filter(it => isStar(it) && match(it.n, it.d) && (!affordOnly || freeStars(p) >= starPrice(it,p)));
    list.forEach(it => gg.appendChild(prizeCard(it))); if (!list.length) gg.appendChild(E('div', {cls:'wlp-small'}, 'No Wilderland prizes match.'));
    box.appendChild(E('button', {cls:'wlp-chip'+(affordOnly?' on':''), style:{margin:'10px 0 4px'}, onclick:()=>{ affordOnly = !affordOnly; renderBody(); }}, 'Can afford')); box.appendChild(gg); return box; };
  const renderBody = () => { if (!live) return; if (avOff) { try { avOff(); } catch(e){} avOff = null; } body.innerHTML = '';
    const eapi = bump => ({P, setP:set, sfx:api.sfx, toast:api.toast, admin:api.admin, games:api.games, rerender:k=>{ bumpK = k; render(); }, bump, buyN: qty === 'max' ? 1e4 : qty, setBuyN:n=>{ qty = n >= 1e4 ? 'max' : n; try { localStorage.setItem('wl-prize-qty', JSON.stringify(qty)); } catch(e){} }});
    const exp = () => window.WLE ? window.WLE.expPanel(eapi(bumpK)) : E('div', null, 'Loading…');
    const prestige = () => window.WLE ? window.WLE.ptPanel(eapi()) : E('div', null, 'Loading…');
    body.appendChild(({upg, shop, avatar, wild, trophy, mult, chal, caps, exp, rebirth, prestige, stats}[tab] || shop)()); bumpK = null; };
  const remember = () => { try { localStorage.setItem('wl-pz-mem', JSON.stringify({tab, colF, thF, doneF, rarF, affordOnly, catF, upgF})); } catch(e) {} };
  const render = () => { if (!live) return; remember(); renderHead(); renderBody(); };
  render();
  checkCols();
  if (window.WLTreeFind) setTimeout(() => { if (live) try { window.WLTreeFind.due(P(), id => openCap(CAPS.find(c => c.id == id) || CAPS[0], true), set, t => api.toast(t), () => !!(api.admin && api.admin())); } catch(e) {} }, 700);   // 30j: the Prestige Tree's Treasure Nose (a pet finds free capsules once a day)
  return () => { live = false; if (avOff) { try { avOff(); } catch(e){} } wrap.remove(); };
};

window.WLP = W;
})();
