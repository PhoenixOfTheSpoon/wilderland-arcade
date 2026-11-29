// Wilderland Arcade · QUALITY OF LIFE — the Settings panel (number format, animations, sound and music volume),
// the "What's new" screen after each update, and the 5-second Undo for the last purchase.
(function(){
'use strict';
const Q = {};
const LS = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch(e) { return d; } };
const LSset = (k, v) => { try { localStorage.setItem(k, v); } catch(e) {} };
const el = (tag, at, ...kids) => { const n = document.createElement(tag); at = at || {}; Object.keys(at).forEach(k => { const v = at[k]; if (v == null || v === false) return; if (k == 'style' && typeof v == 'object') Object.assign(n.style, v); else if (k == 'cls') n.className = v; else if (k.slice(0,2) == 'on') n[k] = v; else n.setAttribute(k, v); });
  kids.flat().forEach(c => { if (c == null || c === false) return; n.appendChild(typeof c == 'object' ? c : document.createTextNode(String(c))); }); return n; };

// ---------------- What's new ----------------
const WN = {v:'2026-12-15n', items:[
  ['🕳', 'New mode: The Abyssal Descent', 'The hardest thing in the Snow Kingdom. Reach floor 10 of the Endless Dungeon to open it at the War Table. Enemies deal 15× damage and can knock you out in one hit, every floor is timed with no extensions, and you only get one life. Every attack warns you first with a red ring, so dodge! Floor 1 pays 1,000 Frost Crystals + 10,000 snowflakes and every floor pays 4× more, straight into your bank the moment you clear it.'],
  ['🌌', 'Abyss rewards: titles, achievements and an exclusive outfit', 'New floors, new layouts every run, a boss every 5 floors and a new modifier that sticks every 10 floors. Earn titles at floors 5, 10, 15, 20, 25 and 30, the Abyssal Diver outfit at floor 20, and climb the deepest-floor leaderboard. The Abyss has its own music too.'],
  ['🛒', 'New shop at Camp Cocoa: the Supply Post', 'A little market stall has moved into camp. Spend Frost Crystals and snowflakes on explorer tools. Walk up and press E (or tap Shop).'],
  ['🛸', 'Scout Drone', 'Buy it at the Supply Post, then press 1 (or tap 🛸) and fly it over walls, water and rock to fill in your map while you stay safe. It has a battery that recharges by itself, and you can upgrade its battery and speed. It flies home if you get hit.'],
  ['🎒', 'New items: Warmth Flask, Flare, Grapple Hook, Camp Beacon', 'Warmth Flask (2) fills your stamina. Flare (3) points to the nearest unexplored spot or unopened chest. Grapple Hook (4) pulls you across a wall or gap. Camp Beacon (5) warps you home. Press I (or tap 🎒) to see your bag.'],
  ['🪂', 'Snow Cloak: glide over walls, rocks and trees on stamina', 'With the Snow Cloak, walk into water, ice holes, walls, rocks, trees or houses anywhere in the Kingdom and you glide over them. It uses your stamina (the same meter as in the Saga lands), so Blessings of Endurance mean longer glides. Stamina refills on the ground, and if it runs out mid-glide you drift back to where you took off. Gates and spirit veils still need opening the normal way.'],
  ['🗺', 'No more spots you can never reach on the map', 'Places nobody can get to (inside solid rock, sealed-off corners) are now filled in on your map automatically, so you can actually reach 100% explored.'],
  ['😡', 'Bosses fight back against super-fast healing', 'Heal way faster than a boss can hurt you and it builds Fury: harder hits, quicker attacks, extra hazards, and aimed strikes if you just stand still. Normal healing is fine, and Fury calms down when you heal less and dodge more. Every boss also has its own anti-heal move (Frostburn, Spirit Dimming, Healer Hunt, Cleansing Wave or Overheal Slam). No single hit can take more than 40% of your hearts.'],
  ['🌑', 'New Threat levels past Wilderland', 'Abyssal, Eclipse, Cataclysm, Godfrost, Eternal, Primordial and Infinite, then Infinite II, III and beyond. Each one adds something new: Eclipse forms, falling hazards, bosses that resist your favourite move, totems that revive helpers, and random modifiers. Bigger rewards too.'],
  ['🏘', 'Villages with their own look', 'Pinecrest and Frostpine are cosy pine-log cabins with stone chimneys, Ember Springs has bathhouses with curved red roofs, paper lanterns and steam, and lake houses stand on stilts. Windows glow at night, chimneys smoke, and you’ll spot fences, lantern posts and little market stalls. Keep courtyards got wells, barrels, carts, training dummies and weapon racks, and walls near a fire get scorched.'],
  ['🌱', 'New tool: Snowbloom Seeds', 'Clean up scorch marks yourself: stand near burned ground and press P (or tap 🌱). The ash disappears and trees grow back where trees used to be. Everyone in the Lit story gets them; if you’re already further along, they arrive as a delivery.'],
  ['🏰', 'No more purple bricks: walls look like who built them', 'Walls and courtyards now have depth, snow, icicles and real stone. Dumpling’s keeps are black-ice slate with spikes and gecko banners in each keep’s colour, Scorched Keeps are charred with glowing cracks, Camp Cocoa is pale stone, Loki’s Shadow Lands have carved dark stone. Keep towers and gates got real roofs and portcullises.'],
  ['🔨', 'Captured keeps rebuild in your colours', 'Take a keep and your garrison rebuilds its walls and gate (with scaffolding). The gate opens for you and your team but shuts enemies out. The Walls upgrade changes the look: wooden palisade → stone → reinforced stone → crystal-ice fortress. Keeps you already own rebuild the first time you visit them.'],
  ['🔧', 'Fixed: doubled keeps and walls', 'Leaving the Kingdom and coming back could stamp keeps and roads onto the map a second time, leaving extra walls everywhere. Every visit now starts from a clean map.'],
  ['🌱', 'Replant burned trees', 'Burned spots can be cleaned up: at Camp Cocoa’s campfire choose “Replant the burned trees” (trees only grow back where trees really were). Healing a Scorched land replants it too.'],
  ['🪨', 'Rocks look like rocks', 'Rock fields are now solid cliffs with snowy tops and rounded edges, and lone rocks are real boulders instead of rows of the same stone.'],
  ['🪂', 'The Snow Cloak works everywhere', 'If you have the Snow Cloak from the Dumpling Saga, you can now glide over water and ice holes in the whole Kingdom (a 4 s glide meter that refills on land).'],
  ['🧹', 'A calmer screen', 'Boss fights in the open world clear their arena (trees fade and stop blocking) and teammates spread out around the boss. The action bar shows Throw, your ability, Use and Roll with the rest under “More” (Tab), and fades when you’re not using it. Teammate names only show when they’re hurt or busy, and the Heat panel only shows near fire. Golden critters have their own art now.'],
  ['🛤️', 'Roads, trail markers and a bigger minimap', 'Wide roads now link Camp Cocoa, the waystones, villages, keeps and landmarks (roads are faster to walk and ride). Click anywhere on the big map to get a dotted trail there; click the same spot to clear it. The + button under the minimap makes it bigger.'],
  ['🔧', 'Raid fix: rune plates you couldn’t reach', 'Rune plates, braziers, bells and keys could end up inside walls or water when a raid room changed shape. They now always sit on open floor you can walk to.'],
  ['🌲', 'A fresh, easier-to-walk Snow Kingdom (part 1)', 'Trees now grow in natural groves with clearings instead of rows, and every region has its own scenery: dark firs and dead oaks with ravens in Ravenwatch, round pines and stumps in Pinecrest, canes and steam vents in Ember Springs, willows and reeds by the lakes, standing stones on the tundra… Trees only block at their trunk, you slide around corners instead of getting stuck, and each region has 3 big landmarks you can spot on the map.'],
  ['◇', 'New top rarity: PURE', 'Fuse NINE Phoenix +12 pieces of the same slot into one PURE piece. It comes at max level, glows white, and maxes that slot for good: no more forging or fusing needed there.'],
  ['⚔', 'Every boss phase plays differently', 'Charge-and-release no longer works everywhere. Each phase has its own way to stagger the boss, shown under its health bar: weak points, pylons to smash, wind-ups to interrupt, icicles to drop on it, reflected throws, Frostbite combos, parries, treats to lure it and more. From phase 2 the arena changes too (cracking ice, closing walls, darkness, wind, rising water) and most bosses move and attack in new ways. Repeating the same move over and over now does less and less: switch it up!'],
  ['🔥', 'New castle room: Forge Max', 'Unlocks at base level 8. Every level lets the Forge make one grade higher: Snow, Celestial, Phoenix, then Phoenix +1 all the way to Phoenix +9 at level 12 (Phoenix +10 to +12 still need fusing). In Loadout → Forge pick “Random up to max” (cheaper) or “At max rarity” (pricey). The upgrades get very expensive: level 12 is a long-term goal.'],
  ['🆕', 'Shorter What’s New', 'This box now only shows what you haven’t seen yet. Menu → Settings → What’s new still shows the recent list.'],
  ['🏰', '8 enemy keeps to conquer', 'What’s left of Dumpling’s army has dug into 8 keeps across the Wider Kingdom. Smash the gate (or a cracked wall) with snowballs, topple the 4 towers, free the prisoners, then beat the Keep Lord. A keep you take becomes YOUR outpost: a waystone for fast travel, a rest spot, and upgrades bought with Frost Crystals (walls, snow turrets, a frost cannon and a garrison). Enemies may counterattack while you play (never while you’re away). Later in the Lit story, some keeps get seized by the Kindled…'],
  ['⏳', 'No more endless “Loading game…”', 'If a game file hiccups while downloading (often right after an update), the arcade now tries it again by itself. If a game still can’t load, you get a Reload button instead of waiting forever. Your progress is always safe.'],
  ['🗺', 'Map fix', 'Pressing M no longer closes the Snow Kingdom with “Something went wrong” once your Map Room is level 4 or higher. Travel flags work again.'],
  ['🔥', 'THE BURNING WINTER begins (after the Gecko God)', 'Beat the Gecko God and bring Oswald home, and the kingdom’s party is cut short: smoke over Ember Springs. Five new chapters: fires to fight, the Kindled, a mystery to solve and three fights with Lit, a hooded figure of fire who always gets away. You earn the Snow Pump, Cold Lantern, Frostforged snowballs, Blizzard Bomb and Frozen Heart along the way. Burned lands become Scorched: heal them by putting out fires and beating the Kindled. From Chapter 3, chase smoke columns for Lit sightings.'],
  ['🐺', 'New creatures in the Wider Kingdom', 'Frost Wolves hunt in packs of three, Ice Eagles dive from Northwatch Cliffs (watch for their shadow), Quarry Rock Crabs need charged hits, Marsh Lurkers hide under the snow, and a rare Ice Serpent lurks in Mirrormere. If you are lucky you might meet a Starlight Elk: stand still near it and it will trust you. (Something hotter is coming later…)'],
  ['🔥', 'Fire vs Frost is ready (for what is coming…)', 'The Snow Kingdom now knows fire: heat melts snowballs in flight, fires spread through trees and wooden houses near you and leave ash, and Mau Mau sits on small fires. Five frost tools are ready for the story to hand you: Frostforged Snowballs, the Cold Lantern (L), the Blizzard Bomb (Z), the Snow Pump (hold R) and Frozen Heart (N). Nothing burns while you are away, and Camp Cocoa never burns.'],
  ['🗺', 'The Snow Kingdom is 4× bigger', 'The map now stretches east and south: Pinecrest Hollow, Mirrormere (skate the giant frozen lake), Northwatch Cliffs, Ravenwatch Woods, Ember Springs, Starlight Tundra, Old Mill Marsh and Shiverstone Quarry, plus two new villages, Pinecrest Village and Emberford, each with a shop, an inn (rest to wake up there) and a quest board with 3 daily jobs. Find 60 new chests, 16 lore notes, 8 viewpoints that reveal the map, 8 new waystones and the Expedition Gates. Everything you had stays exactly where it was.'],
  ['⚒️', 'Mass forging', 'The Forge (Snowball → Loadout) can now forge many pieces at once: pick ×1, ×10, ×50, ×250 or MAX, for one slot or across ALL slots. Auto-fuse (on by default) fuses as it forges, so your bag never throws good gear away. The top grade is now Phoenix +12.'],
  ['⏳', 'Endless Dungeon rebalanced', 'Rewards now grow 30% every floor instead of doubling (doubling handed out billions). Every floor has golden hourglasses: grab one for +12 seconds.'],
  ['🦎', 'Dumpling fights like a raid boss', 'Every Dumpling fight (1–6) and the three godlike fights now have raid-style mechanics: step on rune plates in order, hide behind ice pillars from his Frost Breath, break the crystals of his ice shield, win a beam struggle by hitting him, and stay inside a turning light. Each one is announced first, his normal attacks pause while it runs, and winning stuns him.'],
  ['🎵', 'Every game plays its own music again', 'Your playlist (and Hex Pup Hustle) now only plays on the arcade floor. Inside games and the Snow Kingdom you hear the area\'s own music. Want your playlist everywhere? Settings → Game music → My playlist.'],
  ['♾', 'Endless Dungeon', 'New at the War Table: endless generated floors, each with a time limit. Rewards start at 10 Frost Crystals + 250 snowflakes and grow every floor, with a guardian every 5th floor. Run out of time and the run ends, but you keep everything you earned. Your best floor is saved.'],
  ['🚪', 'Raid door fix', 'Pressing E at a raid door now takes you to the next floor instead of out of the raid. Leaving a raid needs a second E press, and your floor is saved.'],
  ['🫧', 'The Sunken Ice Temple is underwater', 'The whole temple raid is now underwater: enemies and bosses are twice as strong and every reward is doubled. Watch your air meter (it lasts longer the more stamina you have) and refill it at the bubble vents. Buy a Breathing Mask at the War Table with Frost Crystals to make your air last much longer, and keep upgrading it.'],
  ['⚔️', 'Raids change every run', 'Every raid run now shuffles its floors and changes the shape of the rooms. Harder difficulties add more than bigger numbers: Heroic adds an Elite Pack floor and traps on every floor, Mythic also adds a Guardian\'s Echo floor and floor twists (darkness, slippery ice, a shrinking safe ring), and Nightmare adds a second echo and gives the final boss an extra phase. Extra floors pay extra.'],
  ['⭐', 'Developed Games', 'Snowball Showdown, Fishing Hole, Trailhead Defense and Deep Mines now have their own section at the top of the arcade floor, with big glowing cabinets and brand-new animated artwork.'],
  ['❄', 'Space throws snowballs + auto-target', 'In the Snow Kingdom, Space now throws a snowball (hold to charge), Q is your ability and T turns auto-target on or off: throws go to the strongest enemy in range, closest first. Space no longer skips dialogue, and a click right as a new line appears won\'t skip it either.'],
  ['📈', 'Kingdom skills have no max', 'Keep spending skill points: Strong Arm, Big Heart, Deep Pockets and Snow Factory keep growing, Quick Feet keeps getting a little faster, and Lucky Shot past rank 5 makes critical hits hit harder.'],
  ['🦎', 'Dumpling fixes', 'Arena Freeze and Starfall never happen at the same time, and safe circles are never inside the Starfall. The Gecko God\'s 50 layers are much deeper now.'],
  ['🧤', 'Two arms', 'You and your teammates now show both arms, and they stay visible when lowered.'],
  ['🍭', 'Sugar Siege: fixes and a lot harder', 'Smashed buildings now come back by themselves at full health next wave (same level, same branch, free). Coins from defeated enemies show up right away and can be spent during the wave, and you can repair damaged buildings. The Broccoli Army is tougher: bigger waves, golden elite enemies from wave 4, Brutes and Avocado Tanks smash towers, Carrot Casters hunt the Sugar Sorcerer (2 hearts now), and every boss has a new attack. Easy stays gentle.'],
  ['💥', 'Way more Snow Kingdom damage', 'Your gear now raises snowball damage in the Snow Kingdom and raids: every equipped piece adds to it, and better grades and + levels add more (see 💥 Gear damage in Loadout). Plain snowballs no longer do half damage to bosses, stunned bosses take ×3, and Frost Guards only cut damage to 70%.'],
  ['⚔️', 'Bigger raid rewards', 'Raids now give about 3–4× the Frost Crystals, snowflakes and Raid Tokens, every clear drops a set piece, and the weekly chest is 3× bigger.'],
  ['🔥', 'Fusing goes past Snow, forever', 'Fuse 3 Snow pieces into ✦ Celestial, 3 Celestial into 🔥 Phoenix, then Phoenix +1, +2, +3… with no limit. Fusing now refunds every snowflake and Frost Crystal you spent on the + levels of the pieces you fused.'],
  ['🍭', 'New extra game: Sugar Siege', 'Be the Evil Sugar and defend your Sugar Keep from the healthy Broccoli Army across 24 levels! Build towers on the spots, train sugar troops, upgrade your keep with specializations, and beat 8 bosses up to the Broccoli King. Open it from ☰ Menu → Extras. It has its own coins, achievements and leaderboard, and it gives no tickets.'],
  ['❄', 'Threat: the Kingdom matches your gear', 'Snow Kingdom bosses and enemies now get tougher as your best Gear Score grows: Calm, Rising, Fierce, Savage, Brutal, Dire, Mythic and Wilderland (tap the Threat badge under your hearts). Higher Threat also gives more Frost Crystals and brings elite enemies (shielded, fast, splitting, healers). Unequipping gear never lowers it.'],
  ['💫', 'Bosses: read, dodge, punish', 'Every boss attack now has a wind-up (red glow and aim lines), rings always leave a gap, and bosses take breathers between attacks. Charged throws fill the boss’s STAGGER bar: stun it to deal double damage and grab the hearts it drops. Plain snowball spam only does half damage. At Fierce, Frost Guards shield bosses; at Brutal, bosses get a second form with slam circles; at Mythic, icicles fall (lure the boss under one!).'],
  ['🏳', 'No leaving to heal', 'Knocked out in a boss fight? You get back up in the arena with half your hearts, and the boss goes back to the top of its current phase. Leaving the arena counts as a knockout, and Cocoa can’t fully heal you during a boss fight.'],
  ['🏰', 'Your castle goes to Level 12', 'The Snow Kingdom base now has 12 levels, from Snow Camp to the Wilderland Winter Kingdom, and every level looks grander (taller walls, more towers, banners, lights, aurora skies). Rooms grow up to your base level, all the way to 12. Every level from 5 to 12 gives a one-time reward, and Level 12 gives the Winter Kingdom Crown. “Upgrade all you can afford” buys the cheapest upgrades for you, and a red dot on your castle shows when something is affordable.'],
  ['🏗', '9 new rooms', 'Snow Friends Lodge (teammates, bought with Frost Crystals), Ice Armory, Map Room (chests on the map, travel flags), Infirmary, Beacon Tower, Frost Crystal Mine (digs crystals even while you’re away), War Room, Royal Hall and Spirit Vault. Each one has its own building at Camp Cocoa that grows with its level.'],
  ['⚔️', 'No more leave-and-heal', 'If you get knocked out or leave a boss fight, the boss comes back at the top of the phase it was in. Phases you beat stay beaten.'],
  ['🎟', 'Snowball Workshop = tickets', 'Snow Buddy, Thick Coat, Strong Arm and Snow Boots now give +2% Snowball tickets per level. Teammates, hearts and speed come from Frost Crystal upgrades in the Snow Kingdom. If you already owned them, you keep that power until your next Rebirth.'],
  ['🕹', 'Joystick on iPads and phones', 'In the Snow Kingdom, drag anywhere on the left side to move, and press the big THROW button to throw at the nearest enemy (hold it for a bigger snowball). You can still tap anywhere to throw there.'],
  ['⚔️', 'Raid Season!', 'The Raid board is now the War Table (next to Camp Cocoa): 10 raids with 5–8 themed floors each, Normal → Heroic → Mythic → Nightmare, weekly modifiers, raid keys with no level limit, raid sets, relics, Raid Tokens and the Quartermaster, weekly lockouts and a weekly chest, a Trophy Hall, raid achievements, titles and leaderboards (with World First).'],
  ['🧠', 'Raid bosses you learn', 'Every attack has a warning and a counter: dodge charges into walls, hide from breath behind pillars, roll through shockwaves, knock gold orbs back, interrupt spells with a charged snowball, stack or spread with your team, solve puzzles mid-fight. Fill the stagger bar for a big damage window. Mau Mau tanks — feed him!'],
  ['🧭', 'Raid fixes', 'Every objective has an arrow, a mini-map star and a banner. The bottom buttons never overlap (icons only on small screens). Teammates keep a spread-out formation. Online and couch co-op raids come with the Couch Co-op update.'],
  ['🌌', 'After the credits: the Gecko God', 'Cat Gone Missing: find Oswald, stop the ritual, survive 3 godlike fights (each unlocks a power: Seal-Breaker Snowballs, Starlight Cloak, Flight on X), then the Gecko God with 50 layered bars. Rewards: Gecko God Slayer title, godlike outfit, a statue in the Hall of Paws with a timed rematch.'],
  ['🦎', 'The Dumpling Saga', 'After Spirits of the Snow: a new 9-chapter main story across 8 new lands (Expedition Board at camp). Climb cliffs, glide with the Snow Cloak, sled, swim, solve 66 Ice Shrines, cook at campfires, collect Frost Feathers, and face Dumpling, the sealed gecko king. Press J for the saga journal.'],
  ['⚪', 'Way faster snowballs', 'Snowballs come back much faster: new Snow Factory skill, Snow Well room, Bottomless Mitten and Snow Globe Charm in the village shop, a Snow Machine upgrade that refills you anywhere, Fast Scoop up to level 10, knockouts hand snowballs back, and a ×3 refill when you pause throwing.'],
  ['⚒️', 'Forge gear', 'Forge any gear piece you want in Snowball → Loadout, or at your Ice Fort (the Forge is now the first row and builds itself with one tap). Fuse 3 spare pieces into 1 rarer one.'],
  ['📗', 'Snow Kingdom side stories', 'Ten new side quests after Loki and Spirits of the Snow: The Great Snack Heist, Trials of the Royal Guard, Loki’s Lost Ball, Bau Bau’s Memories, The Cat Nobody Knew, Teammate Tales and The Frozen Bard. Look for the purple ! and open your journal with J.'],
  ['👑', 'Admin events', 'Live events for everyone online at once: Ticket Storms, Multiplier Madness, Gift Drops, World Bosses you hit by playing any game, Flash Tournaments, disco, frogs and more. See them in Menu → Admin events. Calm visuals: Menu → Settings.'],
  ['❄️', 'Snow Kingdom: raids & sieges', 'Five raid dungeons with rune puzzles, guardians and big bosses (Empowered Loki is in the Sunken Library) that reset every week with new modifiers. Defend Frostpine Village from catapults, rams and giant snowmen alongside Royal Guard Mau Mau.'],
  ['🏰', 'Your Ice Fort', 'Grow your base from Snow Camp to Crystal Castle and build rooms that boost you everywhere. Plus kingdom levels with a skill tree (K), mounts (V), a dodge-roll (Shift), team combos and % explored per land on the map.'],
  ['🛣️', 'Rebirth Road', 'Tap the ⭐ NEXT REBIRTH bar (or press R) to see every rebirth milestone and its rewards. Players who already rebirthed got every reward they passed.'],
  ['🎧', 'Music Player', '9 new original songs unlock along the Rebirth Road. From Rebirth 10: pick any song, shuffle, repeat and make playlists. Every song shows its credit.'],
  ['🌈', 'Wilderland Wonders', '44 new Golden-Star prizes with permanent bonuses, 5 upgrade levels each, themed sets and a ×10 bonus for the whole Wilderland Collection.'],
  ['💠', 'Founder rarity', 'Every founding player gets the Founder’s Pin. Five more Founder prizes unlock when you own every Wonder.'],
  ['⚡', 'Faster rebirths', 'Starting tickets, Quick Start Workshop levels, kept expansions and Workshop auto-buy, plus a rebirth summary and a Fastest Rebirth leaderboard.'],
  ['⛏️', 'Deep Mines', 'No level cap, hires come in at your full upgrade level, merging always makes a stronger miner, and Best keeps counting past 100M.'],
  ['🛒', 'Easier shopping', 'Buy all affordable, ✓ on things you can afford, next-level costs, Claim all for challenges, search in achievements and the Trophy Room, and Undo for 5 seconds after a purchase.'],
  ['⚙️', 'Settings & hotkeys', 'Menu → Settings: number format, animation level, sound and music volume. Press ? on the arcade floor for every hotkey.'],
]};
Q.WN = WN;
// only what you HAVEN'T seen pops up: every item is remembered by its title once shown (wl-wn-seen).
// Old saves (no list yet) count everything as seen except the newest entry. The menu button (force) shows the last 12.
const wnSeen = () => { let v = null; try { v = JSON.parse(LS('wl-wn-seen', 'null')); } catch (e) {} if (Array.isArray(v)) return new Set(v);
  const was = LS('wl-wn', ''); return new Set(was == WN.v ? WN.items.map(q => q[1]) : was ? WN.items.slice(1).map(q => q[1]) : []); };
Q.whatsNew = force => { const seen = wnSeen(), fresh = WN.items.filter(q => !seen.has(q[1])); if (!force && !fresh.length) { LSset('wl-wn', WN.v); return false; }
  const show = force ? WN.items.slice(0, 12) : fresh.slice(0, 6);   /* never a wall of text: the newest 6 at most */ LSset('wl-wn', WN.v); LSset('wl-wn-seen', JSON.stringify(WN.items.map(q => q[1]))); css();
  const o = el('div', {cls:'wlq-ov'}), close = () => { o.remove(); document.removeEventListener('keydown', kd, true); }, kd = e => { if (e.key == 'Escape') { e.stopPropagation(); close(); } };
  o.appendChild(el('div', {cls:'wlq-card'}, el('div', {style:{fontSize:'40px'}}, '🆕'), el('div', {cls:'wlq-h1'}, 'What’s new'), el('div', {cls:'wlq-sub'}, 'Update '+WN.v),
    el('div', {cls:'wlq-list'}, show.map(([e, n, d]) => el('div', {cls:'wlq-item'}, el('div', {style:{fontSize:'26px'}}, e), el('div', null, el('b', null, n), el('div', {style:{fontSize:'13px', color:'#3d3d3d'}}, d))))),
    el('button', {cls:'wlq-btn', onclick:close}, 'Let’s play!')));
  o.onclick = e => { if (e.target === o) close(); }; document.addEventListener('keydown', kd, true); document.body.appendChild(o); return true; };

// ---------------- Undo (5 seconds) ----------------
let pill = null, undoT = null;
Q.mark = (api, prev, label, refund) => { css(); if (undoT) clearInterval(undoT); if (pill) pill.remove();
  const until = Date.now() + 5000; pill = el('button', {cls:'wlq-undo', title:'Undo your last purchase', onclick:() => { if (Date.now() > until) return; const P = api.P(); api.setP({...prev, tickets:(P.tickets||0) + (refund||0)}); api.toast('UNDONE · '+String(label).toUpperCase()+(refund ? ' · TICKETS BACK' : '')); api.sfx && api.sfx('blip'); kill(); }});
  const kill = () => { if (undoT) clearInterval(undoT); undoT = null; if (pill) pill.remove(); pill = null; };
  const tick = () => { const s = Math.ceil((until - Date.now())/1000); if (s <= 0) { kill(); return; } if (pill) pill.textContent = '↩ Undo “'+String(label).slice(0, 40)+'” · '+s; };
  tick(); undoT = setInterval(tick, 250); document.body.appendChild(pill); };

// ---------------- Number format ----------------
Q.sci = () => LS('wl-numfmt', 'short') == 'sci';

// ---------------- Settings panel ----------------
Q.settings = api => { css(); const o = el('div', {cls:'wlq-ov'}), close = () => { o.remove(); document.removeEventListener('keydown', kd, true); }, kd = e => { if (e.key == 'Escape') { e.stopPropagation(); close(); } };
  const card = el('div', {cls:'wlq-card', style:{textAlign:'left'}}); o.appendChild(card);
  const render = () => { card.innerHTML = ''; const A = window.Arcade || {}, M = window.WLMusic, anim = api.anim ? api.anim() : 'full';
    const seg = (cur, opts, fn) => el('div', {cls:'wlq-seg'}, opts.map(([k, n]) => el('button', {cls:cur == k ? 'on' : '', onclick:() => { fn(k); render(); }}, n)));
    const slider = (val, fn) => { const r = el('input', {type:'range', min:0, max:100, value:Math.round(val*100)}); r.oninput = () => fn(r.value/100); return r; };
    const row = (e, n, d, ctl) => el('div', {cls:'wlq-row'}, el('div', {style:{fontSize:'24px', width:'32px', textAlign:'center'}}, e), el('div', {style:{flex:1, minWidth:0}}, el('b', null, n), d ? el('div', {style:{fontSize:'12px', color:'#4a4a4a'}}, d) : null), ctl);
    card.append(el('div', {style:{display:'flex', alignItems:'center', gap:'8px'}}, el('div', {cls:'wlq-h1', style:{margin:0}}, '⚙️ Settings'), el('button', {cls:'wlq-x', onclick:close}, '✕')),
      row('🔢', 'Number format', 'How big numbers are written everywhere', seg(Q.sci() ? 'sci' : 'short', [['short', '1.5M · 2.3Qa'], ['sci', '1.5e6 · 2.3e15']], k => { LSset('wl-numfmt', k); api.refresh && api.refresh(); })),
      row('🎬', 'Animations', 'Reduced or Off helps slower computers (same as Performance mode)', seg(anim, [['full', 'Full'], ['reduced', 'Reduced'], ['off', 'Off']], k => api.setAnim && api.setAnim(k))),
      row('🔊', 'Sound effects', A.muted ? 'Sound is muted' : Math.round((A.sfxVol == null ? 1 : A.sfxVol)*100)+'%', slider(A.sfxVol == null ? 1 : A.sfxVol, v => { A.sfxVol = v; LSset('wl-sfx-vol', v); if (A.tone && v > 0) A.tone(880, .05, 'square', .05); })),
      row('🎵', 'Music volume', M && M.on && !M.on() ? 'Music is off (turn it on in the Music Player or with M)' : '', slider(M && M.volume ? M.volume() : 1, v => M && M.setVolume && M.setVolume(v))),
      row('🎮', 'Game music', 'Area music: every game and area plays its own music (your playlist only plays on the arcade floor). My playlist: your playlist plays in games too', seg(M && M.gameMusic ? M.gameMusic() : 'area', [['area', 'Area music'], ['mine', 'My playlist']], k => M && M.setGameMusic && M.setGameMusic(k))),
      row('🎧', 'Music Player & playlists', 'Every song, its credit, shuffle and playlists', el('button', {cls:'wlq-btn sm', onclick:() => { close(); window.WLR && window.WLR.open('music'); }}, 'Open')),
      row('👑', 'Admin event effects', 'Calm keeps every event reward but skips the big visuals (flips, disco, snow, stampedes)', seg(window.WLLive ? window.WLLive.fxMode() : 'full', [['full', 'Full'], ['calm', 'Calm']], k => window.WLLive && window.WLLive.setFx(k))),
      row('🔔', 'Notifications', 'Pop-up messages while you play', el('button', {cls:'wlq-btn sm alt', onclick:() => { api.toggleNotif && api.toggleNotif(); render(); }}, (api.notif ? api.notif() : 'all').toUpperCase())),
      row('⌨️', 'Hotkeys', 'Y full screen · M music · R Rebirth Road · U Workshop · P Prize Counter · ? help', el('button', {cls:'wlq-btn sm alt', onclick:() => { close(); api.keys && api.keys(); }}, 'Show')),
      api.saves ? row('💾', 'Your save', 'Export a backup, import one, or go back to an earlier save', el('button', {cls:'wlq-btn sm', onclick:() => { close(); Q.savePanel(api.saves); }}, 'Open')) : null,
      row('🆕', 'What’s new', 'The latest update', el('button', {cls:'wlq-btn sm alt', onclick:() => { close(); Q.whatsNew(true); }}, 'Show'))); };
  render(); o.onclick = e => { if (e.target === o) close(); }; document.addEventListener('keydown', kd, true); document.body.appendChild(o); };

// ---------------- Save safety net: Export / Import / Restore previous save ----------------
Q.savePanel = S => { css(); const o = el('div', {cls:'wlq-ov'}), card = el('div', {cls:'wlq-card', style:{textAlign:'left'}}); o.appendChild(card);
  const close = () => { o.remove(); document.removeEventListener('keydown', kd, true); }, kd = e => { if (e.key == 'Escape') { e.stopPropagation(); close(); } else e.stopPropagation(); };
  let msg = '', snaps = null, armed = -1, code = '';
  const when = t => new Date(t).toLocaleString([], {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'});
  const fmt = n => window.WLP && window.WLP.fmt ? window.WLP.fmt(n) : String(n);
  const download = async (name, text) => { try { const cl = window.claude && window.claude.use ? await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(() => r(null), 1500))]) : null;
      if (cl && cl.save) { await cl.save({filename:name, data:text}); return true; } } catch(e){}
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type:'application/json'})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); return true; } catch(e){ return false; } };
  const render = () => { card.innerHTML = '';
    const sec = t => el('div', {style:{fontWeight:900, fontSize:'13px', letterSpacing:'.06em', color:'#4a4a4a', margin:'14px 0 6px'}}, t);
    card.append(el('div', {style:{display:'flex', alignItems:'center', gap:'8px'}}, el('div', {cls:'wlq-h1', style:{margin:0}}, '💾 Your save'), el('button', {cls:'wlq-x', onclick:close}, '✕')),
      el('div', {cls:'wlq-sub'}, 'Everything you’ve earned: tickets, prizes, pets, homes, stars, rebirths, game progress and settings.'),
      msg ? el('div', {style:{fontWeight:800, color:'#015640', background:'#eaf7d0', borderRadius:'10px', padding:'8px 10px', margin:'6px 0'}}, msg) : null);
    // export
    card.append(sec('⬇️ EXPORT A BACKUP'), el('div', {style:{display:'flex', gap:'8px', flexWrap:'wrap'}},
      el('button', {cls:'wlq-btn sm', onclick:async () => { const ok = await download('wilderland-save-' + S.user().replace(/[^a-z0-9_-]/gi, '') + '-' + new Date().toISOString().slice(0, 10) + '.json', S.exp()); msg = ok ? '✓ Save file downloaded. Keep it somewhere safe.' : 'Download was blocked here. Use “Copy save code” instead.'; render(); }}, 'Download save file'),
      el('button', {cls:'wlq-btn sm alt', onclick:async () => { const t = 'WL1:' + btoa(unescape(encodeURIComponent(S.exp()))); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch(e){} code = t; msg = ok ? '✓ Save code copied. Paste it into a note or email to yourself.' : 'Copy the code in the box below.'; render(); }}, 'Copy save code')));
    if (code) { const ta = el('textarea', {readonly:true, style:{width:'100%', height:'64px', fontSize:'11px', fontFamily:'ui-monospace,monospace', marginTop:'6px', borderRadius:'8px', border:'2px solid #d9d3bd', padding:'6px'}}); ta.value = code; card.append(ta); setTimeout(() => ta.select(), 0); }
    // import
    const fi = el('input', {type:'file', accept:'.json,.txt,application/json,text/plain', style:{display:'none'}}), paste = el('textarea', {placeholder:'…or paste a save code here', style:{width:'100%', height:'54px', fontSize:'12px', borderRadius:'8px', border:'2px solid #d9d3bd', padding:'6px', marginTop:'6px'}});
    const doImp = async t => { msg = '…'; render(); const e = await S.imp(t); msg = e ? '✖ ' + e : '✓ Save imported. Your old save is kept below under “Restore”, just in case.'; snaps = null; load(); };
    fi.onchange = () => { const f = fi.files && fi.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => doImp(r.result); r.readAsText(f); };
    card.append(sec('⬆️ IMPORT A BACKUP'), el('div', {style:{fontSize:'12px', color:'#4a4a4a'}}, 'Replaces this save with the backup. Your current save is backed up first, so you can always come back to it.'),
      el('div', {style:{display:'flex', gap:'8px', flexWrap:'wrap', marginTop:'6px'}}, el('button', {cls:'wlq-btn sm', onclick:() => fi.click()}, 'Choose save file'), fi), paste,
      el('button', {cls:'wlq-btn sm alt', style:{marginTop:'6px'}, onclick:() => { if (paste.value.trim()) doImp(paste.value); }}, 'Import pasted code'));
    // restore
    card.append(sec('⏪ RESTORE A PREVIOUS SAVE'), el('div', {style:{fontSize:'12px', color:'#4a4a4a'}}, 'Copies kept on this device: when you open the arcade (every few hours), before every save update, and before an import or restore.'));
    if (!snaps) card.append(el('div', {cls:'wlq-sub'}, 'Loading…'));
    else if (!snaps.length) card.append(el('div', {cls:'wlq-sub'}, 'No earlier saves on this device yet.'));
    else snaps.forEach(x => card.append(el('div', {cls:'wlq-row'}, el('div', {style:{flex:1, minWidth:0}}, el('b', null, when(x.at)), el('div', {style:{fontSize:'12px', color:'#4a4a4a'}}, 'Saved ' + x.reason + ' · 🎟 ' + fmt(x.tix) + (x.rb ? ' · ' + x.rb + ' rebirths' : ''))),
      x.ok ? el('button', {cls:'wlq-btn sm' + (armed == x.i ? '' : ' alt'), onclick:async () => { if (armed != x.i) { armed = x.i; render(); return; } armed = -1; msg = '…'; render(); const e = await S.restore(x.i); msg = e ? '✖ ' + e : '✓ Restored. The save you had a moment ago is now at the top of this list.'; snaps = null; load(); }}, armed == x.i ? 'Tap again to restore' : 'Restore')
        : el('div', {style:{fontSize:'11px', color:'#8a8a8a'}}, 'before a reset'))));
  };
  const load = () => S.list().then(l => { snaps = l; render(); }).catch(() => { snaps = []; render(); });
  render(); load(); o.onclick = e => { if (e.target === o) close(); }; document.addEventListener('keydown', kd, true); document.body.appendChild(o); };

// ---------------- styles ----------------
let done = false;
const css = () => { if (done) return; done = true; const s = document.createElement('style'); s.textContent = `
.wlq-ov{position:fixed;inset:0;z-index:9650;background:rgba(1,30,22,.84);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;font-family:"Uncut Sans","Inter",system-ui,sans-serif}
.wlq-ov *{box-sizing:border-box}
.wlq-card{background:#fff;border-radius:20px;padding:20px;max-width:560px;width:100%;max-height:92vh;overflow-y:auto;text-align:center;box-shadow:0 0 0 4px #D5F367,0 20px 60px rgba(0,0,0,.4);color:#121313}
.wlq-h1{font-weight:800;font-size:26px;color:#015640;margin:4px 0}
.wlq-sub{font-size:12px;color:#4a4a4a;margin-bottom:10px}
.wlq-list{display:flex;flex-direction:column;gap:8px;text-align:left;margin-bottom:14px}
.wlq-item{display:flex;gap:10px;align-items:flex-start;background:#f6f3e6;border-radius:12px;padding:9px 11px}
.wlq-btn{border:none;border-radius:999px;padding:11px 24px;font:800 15px inherit;font-family:inherit;cursor:pointer;background:#015640;color:#fff}
.wlq-btn.sm{padding:7px 14px;font-size:13px}.wlq-btn.alt{background:#D5F367;color:#015640}
.wlq-x{margin-left:auto;border:none;background:#eee8d4;border-radius:999px;width:34px;height:34px;cursor:pointer;font-size:15px}
.wlq-row{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #eee8d4;flex-wrap:wrap}
.wlq-row input[type=range]{width:160px}
.wlq-seg{display:flex;background:#eee8d4;border-radius:999px;padding:3px;gap:2px}
.wlq-seg button{border:none;background:transparent;border-radius:999px;padding:6px 10px;font:700 12px inherit;font-family:inherit;cursor:pointer;color:#015640}
.wlq-seg button.on{background:#015640;color:#fff}
.wlq-undo{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9800;border:2px solid #015640;background:#F9BF01;color:#121313;border-radius:999px;padding:10px 18px;font:800 14px "Uncut Sans",system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:92vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.wl-noanim *,html.wl-noanim *::before,html.wl-noanim *::after{animation:none!important;transition:none!important}
`; document.head.appendChild(s); };
// sound-effects volume (saved per device)
{ const v = parseFloat(LS('wl-sfx-vol', '')); if (window.Arcade && !isNaN(v)) window.Arcade.sfxVol = v; }
window.WLQ = Q;
})();
