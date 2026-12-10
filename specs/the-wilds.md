# THE WILDS: plan (Dec 7, nothing is built yet)

Jonah's request is in the Dec 7 chat ("NEW GAME: THE WILDS"). His decided points are copied at the end. Everything in sections 1 to 11 is a PROPOSAL until he says so. Numbers are mine unless marked "rule".

## 1. Setting and map
- **Name of the place:** the Lowmarch. A flat, grey country by a cold sea. One day, called the Quiet, the Beacon on the coast went dark and every lamp in the country went out with it. Nothing from Wilderland appears here: no names, no characters, no currencies.
- **You are** the Walker, who carries the last lit lamp from a railway town to the Beacon.
- **Six regions, about 45 screens in all** (one screen = 480 x 270 game pixels, scaled to the device):

| # | Region | View | Size | What it is |
|---|---|---|---|---|
| 1 | Cinder Halt | FLAT | 4 screens long | the last station town: the hub, shops, the campfire |
| 2 | The Sunk Road | SIDE | 9 wide x 2 high | a fallen viaduct: the first platforming |
| 3 | Saltgrass Flats | TOP DOWN | 3 x 3 | open marsh, ruins, three side caves (SIDE, 1 screen each) |
| 4 | The Hollow Mill | SIDE | 4 wide x 5 high | a dead mill: moving platforms, the dungeon |
| 5 | Greywater Yard | FLAT | 6 screens long | a drowned rail yard: lanes between wagons |
| 6 | The Last Beacon | TOP DOWN, then SIDE, then FLAT | 2 x 2, 1 x 4, 1 | the approach, the stair, the lamp room and the boss |

## 2. Tone
Desolate and quiet. Sad where the story needs it (people who stayed, people who did not come back). Deadpan humour from the few people left. No gore: enemies fall apart into ash and lamp-smoke.

## 3. The character
- **Hearts:** 5 at the start, never more than 20.
- **Four stats** (2 points per level, levels 1 to 20): **Grit** (+1 heart per 2 points), **Edge** (attack damage), **Pace** (move and attack speed), **Wits** (ability strength, shorter cooldowns).
- **Three Callings**, chosen in Cinder Halt after the first area, changeable at a campfire for a fee in cinders (the game's only money, found in the world): **Warden** (melee, guard), **Fletch** (thrown blades, a roll), **Kindler** (lamp fire).
- **Skills:** each Calling has 3 abilities and 6 passive skills (one skill point per level).
- **Gear:** 4 slots (Weapon, Coat, Boots, Charm). Four grades with their own words: Worn, Sound, Fine, Kept (1, 2, 3, 4 stat lines).
- **Flask:** 3 drinks that each heal 2 hearts, refilled at campfires.
- One page per thing on a phone: Stats, Skills, Gear, Bag. Big rows, no small print.

## 4. Combat (real time)
- **Attack:** click, tap or F. A three-hit chain; the third hit is wider. In SIDE and FLAT it hits the way you face; in TOP DOWN it hits toward the pointer, or the way you last moved on keys and touch.
- **Abilities:** keys **1, 2, 3**. **Q** drinks from the flask. (Checked against Y, M, R, U, P, ?, Escape, E, F, Space and the move keys: no clash.)
- **Eight enemies:** Husk (walks at you), Ash Moth (flies), Rail Hound (charges in a line), Salt Crab (armoured in front), Wick Thief (steals lamp oil and runs), Mill Gear (a fixed hazard that throws sparks), Drowned Porter (throws crates), Bell Crow (dives).
- **Rule kept for every enemy, not only the boss:** no hit takes more than 40% of your max hearts.
- **How a fight ends:** enemies turn to ash and drop cinders and sometimes gear. At 0 hearts you wake at the last campfire with everything you had; the enemies of that area come back.
- **The boss: Aurel, Keeper of the Last Light.** Three phases, one in each view:
  1. **Courtyard (TOP DOWN).** Lantern sweeps: a cone shown for 0.8 s. Stagger: hit the lantern three times while it rests after a sweep.
  2. **The stair (SIDE).** Falling bells: a shadow for 0.7 s. Stagger: knock a landed bell back into him.
  3. **The lamp room (FLAT).** Long arcs along one lane: shown for 0.9 s. Stagger: stand in each of the three lit lanes to light its lamp.
  - **Boss rules (rule):** every telegraph at least 0.6 s (mine are 0.7 to 0.9); every pattern has a safe gap; a 2 s breather after every pattern; at most 8 projectiles alive; each phase has a different stagger; variety bonus: +15% damage for each different kind of attack among your last four hits (up to +45%), and the third same attack in a row does 30% less; no hit over 40% of max hearts (2 hearts at 5).

## 5. Platforming (SIDE areas)
- Gravity and jump are built new, with the feel of Bounce Up Skyward's numbers as the starting point. Nothing is imported from another game's files.
- Jump: Space, about 3 tiles high; hold for the full height. 0.1 s of grace after walking off a ledge, and a jump pressed 0.1 s early still counts.
- One-way platforms: jump up through them, Down or S to drop.
- Moving platforms carry you. Ledges are plain edges (no ledge grab in the first version).
- Falling into a pit: back on the last safe ground, minus 1 heart (never more than 40%). There is no long-fall death.

## 6. Story: "The Last Lamp"
- **Act 1, Cinder Halt and the Sunk Road.** The stationmaster, Oda Venn, has kept one lamp alight since the Quiet. She cannot walk that far. You can.
- **Act 2, Saltgrass Flats and the Hollow Mill.** The miller, Hask, saw the Beacon go out. It did not fail. The Keeper put it out.
- **Act 3, Greywater Yard and the Last Beacon.** The light was calling something in from the sea, and Aurel chose the dark to stop it. He fights you because he thinks you came to undo that.
- **Two endings, your choice at the lamp:** *Relight it* (people find their way home; the sea is listening again), or *Leave it dark and carry small lamps from house to house* (safe, slow and lonely; Pim, a ferry child you met, comes with you).
- **People:** Oda Venn, Pim, Hask, Aurel, and a dog at the Halt that belongs to nobody.

## 7. Phones and touch
- Left thumb: a round stick (8 directions in TOP DOWN; left, right, up, down in FLAT; left and right plus Down in SIDE).
- Right thumb: a big Attack button, Jump above it (SIDE areas only), three ability buttons in an arc, the flask.
- Top right: Bag (the E key) and Pause. Tapping the world also attacks toward the tap.

## 8. Saving
- `gdata.wilds = {v:1, cur, slots:[…3]}`. A slot: `{v:1, area, gate, hp, lvl, xp, pts, sp, st:{g,e,p,w}, call, skills, gear, bag, cinders, flask, flags, fires, t}`.
- The snap is `{v:'wilds1', slot}`. It saves at every campfire, every area change and on pause.
- Later versions only ADD fields: an `upgrade(slot)` step fills anything missing from defaults. A save that cannot be read is never treated as empty and never written over.

## 9. Art
- Every sprite and background is drawn in code, as in Skyward: no image files, nothing copied or licensed.
- Thin, even outlines (2 px), boxes before ovals, nothing floating off a body.
- Flat muted warm colours: ash grey, rust, ochre, bone, and one bright colour, lamp yellow.
- One light source: your lamp. Everything is lit from it.
- Deadpan faces: two dots and a short line.

## 10. Music
Four original tunes written note by note in the format of music-bounce.js: the Halt, the road, the flats and the mill, the boss. Never "Hex Pup Hustle". Nobody will have heard them until you do.

## 11. Build order (each part can ship on its own)
- **W1.** The engine, saving and reloads, Cinder Halt (FLAT), the Sunk Road (SIDE), 3 enemies, stats and levels, phone controls, the view switch. Hidden behind an admin preview switch until you say it is public.
- **W2.** Saltgrass Flats (TOP DOWN), gear and the bag, the three Callings and their abilities.
- **W3.** The Hollow Mill (moving platforms) and Greywater Yard.
- **W4.** The Last Beacon, the boss and both endings.
- **W5.** Music, admin controls (only The Wilds' own), polish.
- **Files (all new):** the-wilds.js (registers the game and lazy-loads the rest), the-wilds-core.js, the-wilds-areas.js, the-wilds-side.js, the-wilds-top.js, the-wilds-flat.js, the-wilds-combat.js, the-wilds-art.js, the-wilds-story.js, the-wilds-boss.js, music-wilds.js. Hooks: one loader entry and one lobby card in the arcade page, the way Sugar Siege is opened (it also pays nothing). It never calls `api.over`.
- **Tests:** dev-tests/wilds-save.js (save, reload, migration), wilds-switch.js (the view switch), wilds-boss.js (every boss rule), wilds-phone.js (touch layout).

## 12. Your three questions, answered as proposals
- **TOP DOWN and FLAT, the difference.** TOP DOWN is seen from above: you move in 8 directions over open ground, attacks go toward the pointer or the way you face, and enemies come from all sides. FLAT is a street seen from the side with no gravity: you move left and right along it and up and down between 3 lanes (4 directions, no diagonals), and attacks only hit left or right in your own lane. FLAT is for towns and corridors; TOP DOWN is for open country.
- **Golden Stars, achievements, a Learn-mode owl.** None of the three. The Wilds is a separate world, so nothing in it should touch the arcade's rewards. I would add its own list of "Waymarks" inside the game (things you found and did), with no reward outside it.
- **Length.** About 2.5 to 3 hours for a first full playthrough.

## 13. How a view switch works
Each area ends in gates (a doorway, a road sign, a stair). Walking into one fades the screen for 0.3 s, saves, loads the next area and puts you at its matching gate, facing in. Hearts, cooldowns and the flask carry over; a jump in progress ends. A gate never opens during a boss phase.

## 14. Questions for Jonah
1. Is the Lowmarch, the Walker and "The Last Lamp" the right setting, or do you want a different one?
2. Callings: Warden, Fletch and Kindler, or classes of your own?
3. Should Space do something in TOP DOWN and FLAT areas (a short dodge step), or nothing?
4. Three save slots, like Skyward, or one?
5. Should The Wilds be hidden behind an admin preview switch until W4 is done, or public from W1?
6. At 0 hearts you lose nothing. Do you want a cost (for example 10% of carried cinders)?

## Decided by Jonah (copied; not to be changed)
A separate world with nothing from Wilderland. No tickets, prizes, Golden Stars, real money or ads. A classic RPG with its own rules. Real-time action: click or tap attacks, F also attacks. Move with arrows or WASD, jump with Space where there is gravity, abilities on their own keys, inventory on E, Down or S drops through a one-way platform. Three kinds of area (SIDE with gravity, TOP DOWN in 8 directions, FLAT in 4), switching at area edges. Every boss rule in the list. Nothing resets; saves migrate. No emojis. Phones, Chromebooks and touch. New files named the-wilds*.js.


## Jonah's answers (Dec 7) — these replace anything above that disagrees
1. Setting: yes (the Lowmarch, the Walker, "The Last Lamp").
2. Classes (his words): "have it Be Archer, Warrior, and Tank, and then there's a dude who's totally not were he's SUPPOUSED to be that lets you be mage and once you lock in your classes its permeant and everything except the mage is like you sure you really sure and they all hint toward mage."
   So: NO Warden / Fletch / Kindler, and NO changing class for cinders. A class ("trade" in the game's words) is forever.
3. Space is jump, in every view.
4. Three save slots.
5. Public from the first part. (Later the same day his menu note said: the row sits behind WILDS_IN_MENU = false until he says go. The newer note wins: W1 is built and tested but NOT listed.)

## Expansion (his note, Dec 7): class paths, tiers, lock-ins, boss art — PLAN
- **Tiers.** Each class path climbs tiers. The first three are Bronze, Brass, Alloy. More are "to be named": by Jonah, not by me. No tier stats are invented: MORNING-REPORT question 128 asks for the full list and the numbers. W.TIERS holds the three names and nothing uses it yet.
- **Permanent lock-ins.** Every choice that cannot be undone shows, on the same card, what you get and what closes for good, before the last yes. Built for the class choice in W1; the same card will be used for tier branches.
- **Melee and ranged.** Every class gets both a melee and a ranged option. W1 has one attack each (Warrior and Tank melee, Archer and Mage ranged); the second option comes with the class abilities in W2 (proposal: Warrior a thrown hatchet, Archer a knife up close, Tank a shield shove and a thrown shield, Mage a lamp-fire touch).
- **One build page.** One phone-sized page: class, tier, stats, and the next lock-in. W1's character page (C) is that page's first version.
- **Boss art.** Aurel is a figure: body, head, arms holding the lamp, a different clear outline in each of the three phases. No boss is ever a single ellipse. (W4.)

## W1 as built (build 25f)
Files: the-wilds.js (shell, save, input, title, talk, character page), the-wilds-areas.js (areas, classes, enemies as data), the-wilds-art.js, the-wilds-story.js, the-wilds-play.js (FLAT and SIDE views), music-wilds.js. Opened by openWilds() in the main file; menu row behind WILDS_IN_MENU.
- Cinder Halt (FLAT, 3 lanes, Space hops), the Sunk Road (SIDE: gravity, one-way planks, moving planks, a pit).
- Husk, Ash Moth, Rail Hound (it glows red for 0.6 s before it charges).
- 5 hearts (+1 per Grit, cap 20), flask 2 sips of 3 hearts (+1 sip per 2 Wits), Edge +10% damage, Pace +4% speed, 2 points a level, level need 20 + 14 per level.
- No hit takes more than 40% of max hearts. At 0 hearts you wake at your last fire or gate and lose nothing. A fall costs 1 heart.
- Save: localStorage wl-wilds-v1:<profile> = {v:1, cur, slots:[3]}. Saved at every fire, gate, level, point spent, class choice and on leaving. An unreadable save is never written over.
- Differences from the plan above: the flask is 2 sips of 3 (plan said 3 of 2); the character page key is C because E is talk/rest.

## Tiers (Jonah, Dec 7, his order)
Bronze, Brass, Alloy, Azure, Sapphire, Ruby, Emerald, Diamond, Lowpre, Middlepre, Maxpre.01, Anomaly, Electric. Thirteen tiers. What each one gives each class is not decided: nothing is invented.

## Class upgrades by tier (Jonah, Dec 7, his words)
"every 3 milestones your class upgrades execpt for the 13th you upgrade there too"
Read as: your class upgrades at tiers 3, 6, 9 and 12 (Alloy, Ruby, Lowpre, Anomaly) and again at tier 13 (Electric): five class upgrades. NOT decided yet, and not invented: how you reach a tier (what a "milestone" is), and what each upgrade changes. MORNING-REPORT 139.

## The mage teacher (Jonah, Dec 7, later): "make it so the mage dude is behind instead of forward and when you go back theres a place and a room and a cat and the cat is wizard thats mage dude"
Built in 25l: west out of Cinder Halt, the Back Lot, a door, a room, a wizard cat. He is the mage teacher.

## Tiers as built (25p). Jonah: "climbing a tier is really hard take inspiration from uhhh.... cradle by will wight"
See the header of the-wilds-tiers.js for the rules and numbers. Inspiration only: gather slowly, then a breakthrough you can fail. Nothing is copied.

## TRADE ASCENSIONS (build 30c, Part 1 of Jonah's brief "wilds-ascensions-and-drowned-stair.txt")
At each growth (tiers 3 Alloy, 6 Ruby, 9 Lowpre, 12 Anomaly, 13 Electric) the trade ASCENDS: a new name, a new look, a new rule and a big jump in power, with a short scene. File: the-wilds-ascend.js (W.asc). All names and numbers are proposals (MORNING-REPORT).
- Warrior: Warrior, Blade-Sworn, Ironhand, Warbreaker, Lord of the Lowmarch Blade, The Last Edge. Rules: Wide Swing (+10 reach), Round Cut (hits behind too), Iron Skin (+1 heart), Heavy Edge (throws enemies back), The Last Edge (swings a quarter faster).
- Archer: Archer, Longeye, Windcutter, Storm Fletcher, Marsh-Lantern Hunter, Skyfall. Rules: Twin Shot (2 arrows), Piercing Arrow (+1 pierce), Quick Draw (a fifth faster), Volley (3 arrows), Skyfall (pierces everything).
- Tank: Tank, Bulwark, Stonewall, Cinder Gate, The Unmoving, The Mountain That Walks. Rules: Shield Bash (0.8 s stun; never a boss), Stonewall (+2 hearts), Quake (hits all around), The Unmoving (+8 reach), The Mountain That Walks (+2 hearts).
- Mage: Mage, Lampwright, Emberseer, Flamecaller, Keeper of the Ninth Flame, The Living Lantern. Rules: Chain Bolt (jumps to a second enemy), Piercing Fire (+1 pierce), Burst (half damage to enemies near the hit), Quick Cast (a fifth faster), The Living Lantern (chains 4 times).
- Power: the trade's attack damage x1.35 per ascension (x4.5 at the fifth). Tier damage is now x1.08 a tier (Diamond x1.85, Electric x2.72; was +5% a tier). Hearts still stop at 20.
- Look: a cape in the trade's colour (longer each time), shoulder plates (gold from the fourth), a lamp aura (third), a trim (fourth), a gold circlet (fifth).
- Old saves: a walk already past tier 3 / 6 gets its ascensions the first time it loads, with the scene once (S.asc). Nothing is taken away.

## PART 2: THE DROWNED STAIR AND BEYOND (story, written Dec 10 overnight; proposals for Jonah)
1. Under the Wreckers' Climb a stair winds down into Lowhaven, the old lamp-keepers' harbour town that the sea took long ago. Nobody goes down it, because the sea still follows anyone who carries a light.
2. The Drowned Stair is the inside of Lowhaven's sunken lighthouse: ledge after ledge going down, and the water coming down the stair behind you. Every fire you pass pushes it back.
3. At the bottom waits the Tide Warden, Mother Brine. When a fire she could not stop swept Lowhaven, she opened the sea gates and let the water in. It put the fire out, and the town with it. She has kept every light away from the gate below ever since.
4. Beaten, she does not fight on. She says the town was gone either way, and that she only wanted it to stop hurting. She gives you the gate.
5. The gate opens on the Sunken Crossing, a dark hall of doors where four drowned places meet: the Runners' Shafts (a parkour world), the Pit of Echoes (a combat world), the Lantern Fields (a strategy world) and the Crooked Court (a board game whose pieces will not behave).
6. In every world, people of Lowhaven who went down with the town are still doing what they did that day. Your lamp lets them finish, and rest.

### The Drowned Stair (build 30d)
- View: a climb seen from the side that goes DOWN, ledge by ledge (the-wilds-stair.js). The water floods down the stair after you (about 26 px a second); if it reaches your head it hurts once a second and pushes you on. Walking past a fire pushes it back above that fire. The arena at the bottom stays dry.
- Enemies: the Drowned (slow, tough walkers), Stair Eels (glow, then lunge along a ledge), Bubble Wisps (drift in the air).
- Boss: the Tide Warden, a tall figure in a robe with a crown of shells and a lantern full of water. Three phases, each with its own attack and its own way to break her guard:
  1. Wave Sweep: she raises the lantern (0.8 s warning, a blue line on the floor), then a wave rolls along the floor: jump it. She is open to hits all the time.
  2. Falling Water: up to three spots glow on the floor (0.9 s warning), then water drops on them. A bubble shields her except in the 2 s after the drops land.
  3. Undertow: arrows show the pull (1 s warning), then the water drags you toward her for 1.4 s and she slams. Hit her 5 times in a breather and she kneels for 3 s (more damage).
  - Always: a 2 s breather after every attack, no hit over 40% of your hearts, at most 3 drops at once, and hits from the other side than your last hit do half again (she cannot guard both sides).
- Fires: two new fires (stair1, stair2). They do NOT count for "every fire" in the tier lists (Jonah's call; asked in MORNING-REPORT).


### The Sunken Crossing and the Runners' Shafts (build 30e, world 1 of 4: parkour)
- The Sunken Crossing: a dark hall past the Tide Warden's gate with four doors. The Runners' Shafts door is open; the Pit of Echoes, the Lantern Fields and the Crooked Court are still under water.
- Story: the runners of Lowhaven carried word across the rooftops and down the shafts. On the last day Edda, the fastest of them, ran to ring the warning bell for the lower town. She never got there, and she is still running.
- How you move here (the-wilds-shafts.js, only in the Shafts): speed builds after 0.6 s of running one way (x1.45); Space against a wall in the air wall-jumps; you catch a ledge by holding toward it as your hands pass its top (Up or Space climbs, Down lets go); Down while running slides, under low beams too; cracked planks shake for 0.5 s, fall, and come back after 3 s. A fall costs no heart: you are back at the last fire you passed.
- Three runs, each with a start line and a finish: the Rope Walk, the Chimney (straight up), the Long Gutter. The clock keeps running after a fall. The run board by the Rope Walk's start shows this walk's best, the best of all three walks and Edda's time (20 s, 30 s, 26 s). First finish of a run +40 cinders, first time faster than Edda +60.
- Enemies: Gutter Gulls and Slate Crawlers, few of them: getting through is the challenge.
- Boss: Edda the Bellrunner on the Bell Roof (160 health, grown like the Warden, x1.35 per ascension). Phase 1: she runs to a bell, rings it (0.8 s warning) and two waves roll along the roof; hit her while she rests, three hits make her stumble. Phase 2: she stands at the middle bell, too high to hit, and slates fall (0.8 s warning, at most 3); ring both side bells within 6 s and she falls, dazed. Phase 3: she races you (0.8 s warning); slide under her and she trips. 2 s breathers, a different move from your last hit does +50%, no hit over 40% of your hearts. Beaten, she rings the bell once more and rests.
- The Shafts' fires do not count for "every fire" in the tier lists until Jonah says.

### The Pit of Echoes (build 30f, world 2 of 4: combat)
- Story: the Pit was where the Watch of Lowhaven trained. When the water came, Captain Hesk and her Watch held the Pit's stairs until the last people were out. Their echoes are still drilling.
- Seen from above (the-wilds-pit.js). Three places: the Echo Steps (three training waves that teach the moves), the Ring of Echoes (six waves, the Echo Sergeant elite in two of them), the Captain's Floor (the boss). The way on opens when a place is won; afterwards a gong lets you fight the waves again.
- Two moves, only in the Pit: Guard (K, or the Guard button) is a 0.25 s parry: a strike caught in it does nothing and the attacker staggers 1.4 s (hits on it +50%); an arrow flies back into the archer for a quarter of its health. Dodge (Shift or L, or the Dodge button) is a 0.22 s dash (about 110 px) that nothing can hurt; dashing through a strike is "Close!". On phones the two buttons show only in the Pit.
- Combo meter: every hit +1, a parry +2, a Close! +1; +5% damage a step up to +100%; it fades after 3 s without one and breaks when you are hit.
- Echoes: Recruits (one strike), Spearmen (two), Archers (an aim line, then an arrow), the Echo Sergeant (three strikes, the last one gold; a quarter damage from the front unless staggered). Every strike warned at least 0.6 s (a red arc), never more than two echoes winding up at once, at most 4 arrows in the air. They grow with you like the Warden.
- Boss: Captain Hesk (200 health, grown like the Warden). Phase 1: a three-strike combo (0.7, 0.6, 0.8 s warnings), the third one gold: Guard it and she staggers 3 s; from the front she blocks while she comes at you; a 2 s breather after each combo. Phase 2: two echoes of her attack while she throws spears from the back (0.8 s aim line, at most 3); she can't be hit; Guard each echo's strike to shatter it, and when both are gone she staggers. Phase 3: she swings a chain that sweeps out in a ring (0.8 s warning); Dodge through it three times in a row and she is winded. A hit that follows a different move than your last (parry, dodge, plain) does +50%. No hit over 40% of your hearts. Beaten: "Dismissed. All of you. Go home."
- First win of the Steps +40 cinders, of the Ring +80. The Pit's fires do not count for "every fire" until Jonah says.

### The Lantern Fields (build 30g, world 3 of 4: strategy)
- Story: Tamsin lit the lamps in the fields below Lowhaven every night for forty years so the night carts could find their way home. The night the water came she could not get up the hill in time, and the dark sat on the town like a lid. She is still waiting at the hearth with an empty lamp.
- Two places seen from above: the Lantern Fields (two Field Tables: the Near Rows and the Old Ford) and the Hearth Hill (one table, the Hush). The way to the hill opens when both tables are won. Talk to a table (E) to open its board.
- The board (the-wilds-fields.js, drawn in the shell's own-screen panel): 12 by 7 squares, the hearth on the left, the dark coming from the right edge. PLAN: spend oil on Lamps (3: light slows the dark to half and burns it), Barriers (1: walkers go round; you can never close the last way to the hearth) and Lamplighters (4, at most 3: a spark every 1.2 s, at most 6 in the air). Then Start and WATCH. Three rounds a board, oil added each round (12, 8, 8 on the Near Rows), what you built stays. The hearth has 10 light; a Shade takes 1, a Gloom 2, a Flit 1 (Flits fly over everything). If the hearth goes dark you try the round again with what you had. Nothing on a board touches your hearts.
- Keys (none new): arrows move the cursor, F changes the tool, E places (or Flares while watching), Space starts, C goes back. Every square and button can be tapped.
- Boss: the Hush, a tall figure of smoke (150). It walks to the hearth; each action is warned 0.8 s and followed by 2 s standing still. Phase 1 it points at your nearest lamp and snuffs it for 6 s; caught in two lamps' light at once it is dazzled (3 s). Phase 2 it marks up to 3 lamplighters and throws dark orbs (at most 3) that knock them down for 5 s; sparks from three different lamplighters within 2 s make it reel. Phase 3 it sweeps a whole row (lamps out, barriers broken until the next plan); the hearth's Flare (E, every 10 s) blinds it when it is within 2.5 squares. Between phases you get a plan break. A different kind of hit than the last (spark, Flare) +50%. Touching the hearth costs 3 light (never over 40%) and throws it back to the far edge.
- First win of the Near Rows +40 cinders, of the Old Ford +60; the Hush pays 200 and experience. The Fields' fires do not count for "every fire" until Jonah says.

### The Crooked Court (build 30h, world 4 of 4: really bad chess)
- Story: Lowhaven's chess club met in the courthouse every evening, with the town judge keeping order. The water came in the middle of a game. They are still playing it, and nobody has ever finished.
- Two places seen from above: the Crooked Court (two club tables: Mr. Pell's Stubborn Pawns and Old Agnes's Runaway King) and the Judge's Bench (the Judge). The way to the Bench opens when both tables are won.
- The game (the-wilds-court.js, the shell's own-screen panel): 6 by 6, you are white at the bottom, take their king to win (no check rules). Pieces move as in chess, except pawns never move two squares and become a queen on the far side ("She has always wanted this."). The other side thinks for 0.7 s and looks one move ahead: it takes what is worth most and tries not to leave pieces hanging. Lose and the board is set back; nothing else is lost. Nothing here touches your hearts.
- The Stubborn Pawns: GERALD, your pawn with a gold collar, thinks he is a queen and moves one square any way. DORIS, their pawn with a red scarf, thinks she is a horse and jumps like a knight, forwards only. The rooks are not speaking: a rook will not move along a row or column its partner is on ("Not along HIS line.").
- The Runaway King: their king, when threatened, must run, up to two squares, somewhere safe if he can. The bishops swap places every third turn (they glow the turn before). Knights get tired: a knight that moved sits out its side's next turn ("I have only just sat down.").
- The Judge: three rulings. One, Opening statements: take their queen. Two, Recess: their king runs; the Judge marks one square with the gavel (never a king, one at a time, a rest turn after) and whoever stands there after their next move is removed from court; take 3 pieces, a capture by a different kind of piece than your last counts double. Three, the Verdict: swapping bishops and tired knights; take the king. Each ruling is read out for 2 s before play goes on, and losing sets the board back to the start of that ruling. Beaten: "The club is dismissed. Go home, all of you. Mind the stairs."
- First win of each table +40 / +60 cinders, the Judge 200 and experience. The Court's fires do not count for "every fire" until Jonah says.
- With this, all four doors of the Sunken Crossing are open.