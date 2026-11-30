(Spec from the user, Nov 30 1:46 pm — SNOWBALL ARSENAL; plan sent, waiting for "go"; see HANDOFF)
SNOWBALL ARSENAL UPDATE for the SNOW KINGDOM (Snowball Showdown). Read HANDOFF.md first. Big build: send me a short plan split into parts before you start, and I'll say "go".

THE PROBLEM
Right now everyone throws only the Mega Boulder, because it's the only snowball that matters for damage. The Kingdom has just 6 types (BALLS in games-more3.js: snow, shard, slush, sparkle, boomer, boulder; X.ballK() → throwAt in snow-world.js), and the other 5 are weak side-grades. I want HUNDREDS of new snowball types, real upgrades for each one (slushier, harder, larger, etc.), and a game where picking the right snowball for the fight matters.

═══ 1. KEEP EVERYTHING (no resets) ═══
- Never reset or delete progress. Migrate old saves: PERM.balls, PERM.ball and every owned snowball carry over. Anyone who owns the Mega Boulder keeps it.
- Don't lower the Mega Boulder's current damage. If it still beats everything after the new system is in, tell me first and suggest a fix. Don't nerf it on your own.
- The Snowball Showdown ARCADE modes (the ones that give tickets) keep the current 6 snowballs, so ticket earnings don't change. Everything new is for the Snow Kingdom (world, raids, sieges, keeps, saga, Abyssal Descent, Endless Dungeon).
- The Multiplayer Arena (if built) keeps equal stats: no snowball upgrades there, just a fixed fair set.
- No real money, no ads. Snow Kingdom upgrades cost Frost Crystals (plus snowflakes where it fits). Nothing new goes in the arcade Upgrade Workshop; it stays ticket boosters only.

═══ 2. HUNDREDS OF TYPES (aim for ~200, all hand-tuned data, no random junk) ═══
Build a data-driven SNOWBALL ENGINE: each type = a data entry made from shared behaviour pieces (flight, hit, effect, area, status), so adding types is cheap and each one plays differently. No two types should be the same thing with a different colour. Make about 20 FAMILIES with about 10 types each, for example:
 1. Classic Packs: powder, wet-packed, crusty, double-packed, iceball-core…
 2. Ice: shards, icicle lances, frost needles, glacier chunks (pierce + armor break)
 3. Slush & Sleet: slows, puddles that slow/slip, sleet sprays, meltwater splash
 4. Heavy: Mega Boulder, snow anvil, avalanche ball, iceberg (huge stagger, slow, costs more ammo)
 5. Splitters: cluster, triple, scatter, popcorn, "fireworks" bursts
 6. Bouncers: boomerball, ricochet, pinball, ice-skipper (skips across ICE tiles)
 7. Sticky: glue snow, syrup slush, tar slush (root, stack slows, stick-on timed bursts)
 8. Bombs: powder bomb, blizzard bomb, frost mine, delayed charge
 9. Seekers: curving/homing flakes for fast or dodgy enemies
10. Zones: whiteout cloud, ice patch, frost field, snow wall that blocks shots
11. Chain: static-snow that jumps between enemies, chain frost
12. Lances & Pierce: long straight lines through crowds and shields
13. Support: cocoa ball (heals teammates it hits), shield pack, a ball that speeds teammates up
14. Control: stun, knockback, pull/vortex, push-back walls
15. Firefighting: Frostforged, meltproof, steam-burst (strong vs Lit's Kindled and fires; works with the snow-fire heat/melt rules, so normal balls melt in heat but these don't)
16. Crystal: crit-focused, gem-cut, prism split
17. Story balls: Loki's Fetch Ball (Loki and any dog-like enemy can't resist chasing it, so it's a distraction), Mau Mau's Belly Bounce ("SHIELD BELLY!" knockback), Pell's Ink Ball (reveals hidden/camouflaged things, incl. Dumpling's camouflage), Wren's Chime Ball (sound pulse), Old Pip's Fishball… Keep all lore exact. Don't use Minccino or Chao Chao for jokes.
18. Celestial & Starlight
19. Phoenix (fiery-frost, a late-game top tier)
20. Abyss / Unmapped (late game; tie in with the Abyssal Descent and The Unmapped)
Plus a few joke/secret balls (fun, not overpowered).

Every type has: a name, a 1-line description, a role tag (Burst, Swarm, Armor-break, Control, Support, Boss/Stagger, Firefight, Utility), ammo cost (1–4), throw/charge speed, range, damage, size, and its special effect(s).

═══ 3. UPGRADES FOR EVERY SNOWBALL ═══
Shared UPGRADE TRACKS. Each type uses the 3–6 tracks that make sense for it:
- Harder (damage, armor break), Larger (size + splash radius), Slushier (slow strength/duration), Colder (freeze/Frostbite build-up), Faster (flight speed), Heavier (knockback + stagger), Stickier (root/stick time), Sharper (crit chance/damage), Bouncier (extra bounces), Splittier (more fragments), Longer (range), Lighter (ammo cost down, never below 1), Quicker Pack (charge speed), Bigger Blast (explosion size), Seekier (homing strength).
- Tracks have many levels (around 25 each; your call, show it in the plan), cost Frost Crystals (+ snowflakes) that scale up, and show exact before → after numbers when you buy.
- MILESTONES at certain levels change how the ball behaves, not just its numbers (e.g. Larger 10: splash leaves a slush puddle; Bouncier 15: +1 bounce that seeks; Harder 20: breaks shields in one hit). At least 2 milestones per type.
- MASTERY: each type earns mastery XP from use (hits, kills, boss stagger). Mastery stars give small bonuses and a trail cosmetic. This rewards using many types.
- GRADES: snowballs can be fused through the same grade ladder as gear (Common → Mythic → Snow → Celestial → Phoenix → Phoenix +12) using duplicates from drops, in the existing Fusion Forge, including "Fuse all" and favourite locks. Don't change the Forge Max rules (forging up to Phoenix +9, +10 to +12 fusing-only).
- RECIPES: a Snowball Workbench at Camp Cocoa crafts new types by combining two you know (e.g. Slush + Bomb → Sleet Bomb). Hidden recipes show as "???" until discovered.

═══ 4. HOW YOU GET THEM ═══
Spread unlocks across the whole Kingdom so there's always a next one to chase: village shops (Frost Crystals), enemy/chest drops, side quests, keep captures, raid loot, boss first kills, Threat tier milestones, Abyssal Descent floor milestones, Endless Dungeon depth, achievements, story chapters (Dumpling saga, Gecko God, Burning Winter, The Unmapped, Act X), Workbench recipes and secrets. Early game: a steady trickle; late game: rare exotic types.

═══ 5. MAKE CHOICE MATTER (the real fix) ═══
- Per-ammo damage of the best type in each role should be close. Each role wins in its own situation, and no ball is best everywhere.
- Give enemies clear traits players can read (small custom-drawn icons on their health bar): Armored (Harder/Heavy/Ice win), Swarm (Splitters/Zones/Chain), Fast or Dodgy (Seekers/Slush), Shielded (Pierce/Lances), Kindled/Hot (Firefighting), Camouflaged (Ink), Flying or over gaps (Bouncers/Seekers). Resistances reduce damage, they never make you immune.
- Bosses: tie stagger methods to snowball properties (e.g. one phase needs a Heavy hit to stagger, another needs Colder to freeze). The existing boss VARIETY BONUS must count snowball types too, so swapping types beats spamming one. Keep all my boss rules (0.6 s telegraphs, safe gaps, 2 s breathers, projectile cap, every phase different, no hit over 40% of max hearts except the Abyssal Descent).
- DAMAGE OVERHAUL: check HANDOFF.md. If Frostbite stacks / Shatter / combo aren't built yet, build the status layer for this update so they plug straight in (Colder → Frostbite stacks, Heavy on a frozen target → Shatter). Don't change my numbers: Fury up to ×2.5, the knockout rule (50% hearts, boss back to the top of its phase), Threat tiers, Abyssal 15× damage, group raids ×3/×4/×5 HP and damage with 10× rewards. Flag anything that breaks balance.
- Teammates (Maya, Leo, Ava, Sam) throw from their own small belts, so they're useful with the new system.
- Add a damage breakdown + a DPS test dummy at Camp Cocoa so I can compare types.

═══ 6. LOADOUT & UI ═══
- SNOWBALL BELT: 6 slots (more slots unlock later). Quick-switch with number keys or a wheel (check the existing keymap first, e.g. key 6 is the Arcade Tent, so don't clash; pick free keys or a modifier) and a touch wheel on phones. Remember the belt after a reload.
- Option to save belt presets (e.g. "Boss", "Swarm", "Fire").
- SNOWBALL CODEX: collection book with every type (undiscovered = silhouette + hint), filters by family/role/owned, sort, compare two side by side, upgrade tracks, mastery, recipes.
- Works inside the Kingdom (the U Loadout panel) and from the outside Snowball menu.
- Clean and uncluttered on phones and school Chromebooks.

═══ 7. ART, SOUND, SPEED ═══
- No emojis for the snowballs: custom-drawn icons and projectiles in the house style (bold even black outlines with rounded ends, flat muted warm colours, 1–2 accents, one light source + one flat shade). Family looks should be easy to tell apart at a glance; grades add glow (Phoenix: orange-gold glow, ember trail).
- Pre-render ball sprites/icons to caches. Keep under the existing projectile cap (balls.length 260). Trails and particles get cut in Low effects mode. Hold ~the current fps on a Chromebook with a full fight on screen.
- Short distinct hit sounds per family (synthesized, original). Area music keeps playing.

═══ 8. ADMIN & TESTS ═══
- Snow Kingdom admin only (each game shows only its own admin controls): unlock all / lock all snowballs, set any track level, set mastery, give duplicates, spawn a dummy with chosen traits, show DPS per type.
- dev-tests/balls.js: old saves migrate (owned balls + Mega Boulder kept), every type throws without errors, upgrades + milestones apply, fusing works through the grades, belt switching + presets save after reload, variety bonus counts ball types, arcade modes still only show the original 6, projectile cap holds. Run the old tests (fury, abyss, keeps, phases, lick, tutorial) too.
- Add a What's New entry with a NEW title. Update HANDOFF.md and put the full spec in specs/snowball-arsenal.md.

Plan first: list the parts (e.g. 1 engine + migration, 2 belt/codex UI, 3 families in batches, 4 upgrades/milestones/mastery, 5 grades + Workbench, 6 enemy traits + boss ties, 7 balance pass + DPS dummy), then wait for my "go".