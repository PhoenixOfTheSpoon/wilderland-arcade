# GIANT PRESTIGE TREE (Jonah's brief of Dec 8; plan agreed in chat the same evening)

Jonah's words: "Make the Prestige Tree a GIANT tree that really looks like a tree." "Most upgrades should CHANGE HOW THINGS WORK. Keep plain multipliers to a minimum." "I want the full tree to span 1,000,000 diamond stars (so at rebirth ten million you finish it)." Either/or forks: none, no respec (he said yes). Costs: "make it cost what you want".

## Rules that do not change
- The 22 old nodes keep their ids, effects and prices (1 / 2 / 3 / 5; 58 stars in all). P.ptree stays {id: true}; new nodes only add keys. Never refund or remove.
- E.pt(P) keeps its 14 keys. New effects are read with WLE.ptHas(P, id) / WLE.ptVal(P, key).
- At most about 1 new node in 6 is a plain number; no new node multiplies ALL tickets. A node is only added with a working effect and a test.
- Not touched: Snow Kingdom, The Wilds, Sugar Siege, Monty's Mountains, Skyward. No secret content. Capsules never hold Cosmic or Wilderland.
- Admin mode cannot buy.

## Cost table (new nodes) and the plan: 204 new nodes + 22 old = 226, exactly 1,000,000 stars
| Rarity | Cost | Planned | Stars |
|---|---|---|---|
| Common | 5 | 70 | 350 |
| Uncommon | 25 | 50 | 1,250 |
| Rare | 150 | 35 | 5,250 |
| Epic | 1,000 | 22 | 22,000 |
| Legendary | 6,000 | 12 | 72,000 |
| Mythic | 30,000 | 7 | 210,000 |
| Cosmic | 80,000 | 4 | 320,000 |
| Wilderland (crown) | 92,273 | 4 | 369,092 |
| Old nodes | 1 to 5 | 22 | 58 |

If a planned node is left out (its effect cannot be wired), the counts change and the Wilderland price is re-set so the total stays 1,000,000 (dev-tests/prestige-tree.js checks the total).

## Budget (1 star per 10 Rebirths, plus Wonder bonuses)
| Rebirth | Stars | Roughly |
|---|---|---|
| 100 | 10 | the first row of the old tree |
| 300 | 30 | half the old tree |
| 1,000 | 100 | the old tree and 8 Commons |
| 10,000 | 1,000 | every Common, about half the Uncommons |
| 100,000 | 10,000 | through Rare, a few Epics |
| 1,000,000 | 100,000 | through Legendary |
| 10,000,000 | 1,000,000 | everything |

## Boughs (old branch -> bough)
1. Roots (old Head Starts) 2. Automation (old Automation) 3. Machines (old Machines) 4. Combos 5. Luck and Critters (old Combos & Luck) 6. Prizes 7. Rebirth and Stars (old Tickets) 8. Pets and Home 9. Learning (old Learning) 10. Crown (four Wilderland capstones, each needs three boughs grown to Legendary).
Sample nodes per bough are in the chat plan and get written here bough by bough as they are built.

## Keys (checked against every handler before stage 2 ships)
Arrows move between joined nodes, Enter buys, + and - zoom, 0 zoom to fit, Escape closes. No letter keys.

## Stages
1. DONE (27m): prestige-tree-data.js, prestige-tree.js, migration test. Nothing looks different.
2. prestige-tree-art.js: the full-screen tree with the old 22 nodes; the old panel becomes a summary + "Open the Tree".
3+. One bough per build, each node wired and tested.

## Built nodes (new)
### Roots (27r) · effects in prestige-tree-fx.js, they only ADD to the Rebirth patch
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| root_tools1 | Tool Shed | Common | 5 | Head Start | every Workshop upgrade starts each Rebirth at Lv 2 |
| root_keep1 | Deep Roots | Uncommon | 25 | Tool Shed | keep 10% of every Arcade Expansion level |
| root_tools2 | Workbench | Rare | 150 | Tool Shed | every Workshop upgrade starts at Lv 6 |
| root_keep2 | Taproot | Epic | 1,000 | Deep Roots | keep 25% of every Arcade Expansion level |
Not built from the brief's Roots ideas: "combo warm at the start" (the combo meter's saved shape must be read first) and "smarter auto-buy priorities" (belongs with the auto-buy settings). 4 of 204 planned new nodes exist.

### Automation (27s)
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| auto_plan | Rebirth Planner | Rare | 150 | Overflow | you choose 1 / 5 / 10 / 25 / 50 / 100: an AUTO Rebirth waits until tickets pay for that many in a row (P.rbTarget); Rebirth now is never held |
Not built from the brief's Automation ideas, with the reason: auto-claim daily rewards (the dailies already pay by themselves; there is nothing to claim); auto-open capsules (capsules are bought and opened in one step, so "auto" would spend tickets by itself: needs Jonah's word); a second cabinet earning while you play (a new ticket source: needs balance numbers from Jonah). 5 of 204 planned new nodes exist.

### Machines (27t) · effects multiply into WLE.ptGame (prestige-tree-fx.js)
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| mach_mast | Machine Mastery | Uncommon | 25 | Favorite Machine | each machine: a level at 5 / 15 / 40 / 100 / 250 finished runs (P.played), +10% tickets on that machine per level, +50% at most |
| mach_fav2 | Second Favorite | Epic | 1,000 | Machine Mastery | pick a second favorite (P.ptFav2); it gets the first favorite's bonus (x5, x15 with Machine Master) |
Plain-number count so far: 1 of 7 new nodes (Machine Mastery). Not built from the brief's Machines ideas: an extra continue (each game handles lives its own way), "best run of the day pays again" (a new payout: needs a number from Jonah), a calmer start speed (a speed setting already exists). 7 of 204 planned new nodes exist.

### Combos (27u) · the combo meter is P.combo = {g: last machine, n, t: time of the last run}
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| combo_keep | Warm Embers | Common | 5 | the trunk | a Rebirth no longer clears the combo |
| combo_long | Long Fuse | Uncommon | 25 | Warm Embers | warm for 15 minutes between runs instead of 5 |
| combo_same | Encore | Rare | 150 | Long Fuse | the same machine twice in a row holds the combo instead of dropping it to 1 |
Not built: "combo carries to the next session" (the 5 / 15 minute clock already runs while the arcade is closed, so this would mean stopping the clock: ask Jonah), "a combo bank you cash in" (needs a design). 10 of 204 planned new nodes exist; 1 of 10 is a plain number.

### Prizes (27v) · both wrap WLP.rollCap and only call the old roll again (so Common to Mythic only, as before)
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| prize_fresh | Fresh Eyes | Common | 5 | the trunk | a capsule prize you already own gets one more roll; the second is kept if new to you and at least as rare |
| prize_pity | Kind Machine | Uncommon | 25 | Fresh Eyes | capsule number 25, 50, 75... (P.capsules) is Epic or better |
Not built: duplicates turn into shards (needs a shard currency and something to spend it on: ask Jonah), choose 1 of 3 capsule rewards (needs a new reveal screen). 12 of 204 planned new nodes exist; 1 of 12 is a plain number.

### Luck and Critters (27z) · they watch the .wle-critter element and use WLE.spawnCritter (economy.js keeps the critter private)
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| luck_back | Come Back | Common | 5 | Quick Combo | a critter you miss returns once, 20 s later |
| luck_pair | Two by Two | Rare | 150 | Come Back | a caught critter sends one more right after; no chains |
Not built: new critter kinds with new rewards (the reward table is private to economy.js: needs a small hook there and Jonah's numbers), a jackpot ladder. 14 of 204 planned new nodes exist; 1 of 14 is a plain number.

### Luck and Critters, one more (28b)
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| luck_shield | Streak Shield | Uncommon | 25 | Come Back | one missed day no longer breaks the login streak (WLP.login: last visit the day before yesterday carries on); two missed days still start it again |
15 of 204 planned new nodes exist; 1 of 15 is a plain number. Boughs with no new node yet: Rebirth and Stars (see MORNING-REPORT 179), Pets and Home, Learning, Crown.

## 28h · STAGE B, part 1: the plan for 600 nodes, and the first chains (59 nodes, 96 built in all)
The PRICES per rarity did not change (so every node already bought keeps its price). Only the planned COUNTS changed, to reach 600 nodes for the same 1,000,000 stars:
| Rarity | Cost | Planned before | Planned now | Stars now |
|---|---|---|---|---|
| Common | 5 | 70 | 130 | 650 |
| Uncommon | 25 | 50 | 178 | 4,450 |
| Rare | 150 | 35 | 105 | 15,750 |
| Epic | 1,000 | 22 | 110 | 110,000 |
| Legendary | 6,000 | 12 | 45 | 270,000 |
| Mythic | 30,000 | 7 | 5 | 150,000 |
| Cosmic | 80,000 | 4 | 1 | 80,000 |
| Wilderland (crown) | 92,273 | 4 | 4 | 369,092 |
| Old nodes | 1 to 5 | 22 | 22 | 58 |
| Total | | 226 | 600 | 1,000,000 |
FLAG for Jonah (question 180): the early part is DEARER in total than he approved in question 175 (Common + Uncommon + Rare was 6,850 stars, now 20,850), because there are far more of them; each single node costs the same. The late part has fewer Mythic and Cosmic nodes and many more Epic and Legendary ones.
Every chain link is its own node with its own value (all 'max' keys: the strongest link you own counts). Effects: prestige-tree-fx.js. Test: dev-tests/prestige-chains.js (24).
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| root_tools3 | Tool Wall | Rare | 150 | root_tools2 | From your next Rebirth: start every Rebirth with EVERY Workshop upgrade at Lv 8 |
| root_tools4 | Machine Shop | Epic | 1,000 | root_tools3 | From your next Rebirth: start every Rebirth with EVERY Workshop upgrade at Lv 10 |
| root_tools5 | Foundry | Epic | 1,000 | root_tools4 | From your next Rebirth: start every Rebirth with EVERY Workshop upgrade at Lv 12 |
| root_tools6 | Iron Works | Epic | 1,000 | root_tools5 | From your next Rebirth: start every Rebirth with EVERY Workshop upgrade at Lv 15 |
| root_tools7 | Great Forge | Legendary | 6,000 | root_tools6 | From your next Rebirth: start every Rebirth with EVERY Workshop upgrade at Lv 20 |
| root_tools8 | Heart of the Forge | Legendary | 6,000 | root_tools7 | From your next Rebirth: start every Rebirth with EVERY Workshop upgrade at Lv 25 |
| root_one1 | Keepsake | Rare | 150 | root_tools2 | From your next Rebirth: the one-time Workshop upgrades you own on your FAVORITE machine are kept through a Rebirth |
| root_one2 | Heirlooms | Legendary | 6,000 | root_one1 | From your next Rebirth: the one-time Workshop upgrades you own on EVERY machine are kept through a Rebirth |
| root_keep3 | Root Web | Epic | 1,000 | root_keep2 | From your next Rebirth: keep 30% of every Arcade Expansion level through a Rebirth |
| root_keep4 | Old Growth | Epic | 1,000 | root_keep3 | From your next Rebirth: keep 35% of every Arcade Expansion level through a Rebirth |
| root_keep5 | Bedrock Roots | Epic | 1,000 | root_keep4 | From your next Rebirth: keep 40% of every Arcade Expansion level through a Rebirth |
| root_keep6 | Stone Roots | Legendary | 6,000 | root_keep5 | From your next Rebirth: keep 45% of every Arcade Expansion level through a Rebirth |
| root_keep7 | World Roots | Legendary | 6,000 | root_keep6 | From your next Rebirth: keep HALF of every Arcade Expansion level through a Rebirth |
| combo_warm1 | Slow Burn | Common | 5 | combo_long | Your combo stays warm for 20 minutes between runs |
| combo_warm2 | Banked Coals | Uncommon | 25 | combo_warm1 | Your combo stays warm for 30 minutes between runs |
| combo_warm3 | Hearth | Uncommon | 25 | combo_warm2 | Your combo stays warm for 45 minutes between runs |
| combo_warm4 | Night Fire | Rare | 150 | combo_warm3 | Your combo stays warm for 1 hour between runs |
| combo_warm5 | Kiln | Rare | 150 | combo_warm4 | Your combo stays warm for 1 hour 30 minutes between runs |
| combo_warm6 | Furnace | Epic | 1,000 | combo_warm5 | Your combo stays warm for 2 hours between runs |
| combo_warm7 | Ever Ember | Epic | 1,000 | combo_warm6 | Your combo stays warm for 3 hours between runs |
| combo_warm8 | Sun Stone | Legendary | 6,000 | combo_warm7 | Your combo stays warm for 4 hours between runs |
| combo_fav1 | Home Fire | Rare | 150 | combo_warm2 | While your last run was on your FAVORITE machine, your combo stays warm for 6 hours |
| combo_fav2 | Hearth Keeper | Epic | 1,000 | combo_fav1 | While your last run was on your FAVORITE machine, your combo stays warm for 12 hours |
| combo_fav3 | Eternal Hearth | Legendary | 6,000 | combo_fav2 | While your last run was on your FAVORITE machine, your combo stays warm for a whole day |
| prize_pity2 | Kinder Machine | Uncommon | 25 | prize_pity | Every 23rd capsule you open is Epic or better (it was every 25th) |
| prize_pity3 | Soft Gears | Uncommon | 25 | prize_pity2 | Every 21st capsule you open is Epic or better (it was every 23rd) |
| prize_pity4 | Warm Gears | Rare | 150 | prize_pity3 | Every 19th capsule you open is Epic or better (it was every 21st) |
| prize_pity5 | Gentle Claw | Rare | 150 | prize_pity4 | Every 17th capsule you open is Epic or better (it was every 19th) |
| prize_pity6 | Lucky Chute | Epic | 1,000 | prize_pity5 | Every 15th capsule you open is Epic or better (it was every 17th) |
| prize_pity7 | Golden Chute | Epic | 1,000 | prize_pity6 | Every 13th capsule you open is Epic or better (it was every 15th) |
| prize_pity8 | Generous Machine | Legendary | 6,000 | prize_pity7 | Every 11th capsule you open is Epic or better (it was every 13th) |
| prize_pity9 | Kindest Machine | Legendary | 6,000 | prize_pity8 | Every 10th capsule you open is Epic or better (it was every 11th) |
| prize_fresh2 | Second Look | Uncommon | 25 | prize_fresh | A capsule that would give a prize you already own rolls up to 2 more times (it was 1). The first roll that is new to you and at least as rare is kept |
| prize_fresh3 | Sharp Eyes | Rare | 150 | prize_fresh2 | A capsule that would give a prize you already own rolls up to 3 more times |
| prize_fresh4 | Collector's Eye | Epic | 1,000 | prize_fresh3 | A capsule that would give a prize you already own rolls up to 4 more times |
| luck_fast1 | Quick Return | Common | 5 | luck_back | A golden critter you miss comes back after 17 seconds (it was 20) |
| luck_fast2 | Short Wait | Uncommon | 25 | luck_fast1 | A golden critter you miss comes back after 14 seconds (it was 17) |
| luck_fast3 | Shortcut | Uncommon | 25 | luck_fast2 | A golden critter you miss comes back after 11 seconds (it was 14) |
| luck_fast4 | Hurry Back | Rare | 150 | luck_fast3 | A golden critter you miss comes back after 8 seconds (it was 11) |
| luck_fast5 | Right Back | Epic | 1,000 | luck_fast4 | A golden critter you miss comes back after 5 seconds (it was 8) |
| luck_again1 | Third Chance | Rare | 150 | luck_fast1 | A golden critter you keep missing comes back up to 2 times (it was once) |
| luck_again2 | Stubborn Critter | Epic | 1,000 | luck_again1 | A golden critter you keep missing comes back up to 3 times |
| luck_pair2 | Three by Three | Epic | 1,000 | luck_pair | Catch the second golden critter and a third runs by. The third does not bring a fourth |
| luck_pair3 | Critter Parade | Legendary | 6,000 | luck_pair2 | Catch the third golden critter and a fourth runs by. The fourth is the last |
| luck_shield2 | Long Weekend | Rare | 150 | luck_shield | Missing up to 2 days in a row no longer breaks your login streak (it was 1) |
| luck_shield3 | Short Trip | Rare | 150 | luck_shield2 | Missing up to 3 days in a row no longer breaks your login streak |
| luck_shield4 | Holiday | Epic | 1,000 | luck_shield3 | Missing up to 5 days in a row no longer breaks your login streak |
| luck_shield5 | Long Journey | Legendary | 6,000 | luck_shield4 | Missing up to a whole week no longer breaks your login streak |
| mach_cap1 | Journeyman | Rare | 150 | mach_mast | Machine Mastery can reach Lv 6 on a machine, at 600 finished runs |
| mach_cap2 | Expert | Epic | 1,000 | mach_cap1 | Machine Mastery can reach Lv 7 on a machine, at 1,500 finished runs |
| mach_cap3 | Virtuoso | Epic | 1,000 | mach_cap2 | Machine Mastery can reach Lv 8 on a machine, at 4,000 finished runs |
| mach_cap4 | Grand Master | Legendary | 6,000 | mach_cap3 | Machine Mastery can reach Lv 9 on a machine, at 10,000 finished runs |
| mach_cap5 | Living Legend | Legendary | 6,000 | mach_cap4 | Machine Mastery can reach Lv 10 on a machine, at 25,000 finished runs |
| mach_quick1 | Practice Makes | Rare | 150 | mach_mast | Finished runs on your FAVORITE machine count double toward its mastery |
| mach_quick2 | Second Nature | Epic | 1,000 | mach_quick1 | Finished runs on your FAVORITE machine count three times toward its mastery |
| mach_fav3 | Third Favorite | Legendary | 6,000 | mach_fav2 | Choose a third favorite machine. It gets the same bonus as your first |
| mach_daily | Machine of the Day | Epic | 1,000 | mach_fav2 | Every day one machine you have played becomes a favorite for that day and gets the favorite bonus. It changes at midnight |
| auto_plan2 | Long Plan | Epic | 1,000 | auto_plan | The Rebirth Planner can wait for 250 Rebirths in a row |
| auto_plan3 | Grand Plan | Legendary | 6,000 | auto_plan2 | The Rebirth Planner can wait for 500 Rebirths in a row |

## 28m · STAGE B, part 2: Pets and Home (22 nodes, 118 built in all). File: prestige-tree-pets.js. Test: dev-tests/prestige-pets.js (10)
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| pets_xp1 | Good Company | Common | 5 | trunk | Your active pet earns +10% XP from every run you finish |
| pets_xp2 | Play Time | Common | 5 | pets_xp1 | Your active pet earns +20% XP from every run you finish |
| pets_xp3 | Best Friends | Uncommon | 25 | pets_xp2 | Your active pet earns +35% XP from every run you finish |
| pets_xp4 | Training Days | Uncommon | 25 | pets_xp3 | Your active pet earns +50% XP from every run you finish |
| pets_xp5 | Star Pupil | Rare | 150 | pets_xp4 | Your active pet earns +75% XP from every run you finish |
| pets_xp6 | Kindred Spirits | Epic | 1,000 | pets_xp5 | Your active pet earns DOUBLE XP from every run you finish |
| pets_share1 | Watching and Learning | Uncommon | 25 | pets_xp1 | Every pet you own that is NOT active also gets 5% of the XP your active pet earns from a run |
| pets_share2 | Pet School | Rare | 150 | pets_share1 | Every pet you own that is NOT active also gets 10% of the XP your active pet earns from a run |
| pets_share3 | Whole Pack | Epic | 1,000 | pets_share2 | Every pet you own that is NOT active also gets 20% of the XP your active pet earns from a run |
| pets_share4 | One Big Family | Legendary | 6,000 | pets_share3 | Every pet you own that is NOT active also gets 30% of the XP your active pet earns from a run |
| pets_treat1 | Tasty Treats | Uncommon | 25 | pets_xp2 | Treats and play-taps give your pet +25% XP |
| pets_treat2 | Gourmet Treats | Rare | 150 | pets_treat1 | Treats and play-taps give your pet +50% XP |
| pets_treat3 | Feast | Epic | 1,000 | pets_treat2 | Treats and play-taps give your pet DOUBLE XP |
| pets_two1 | Side by Side | Rare | 150 | pets_xp3 | Choose a SECOND pet. It adds 25% of its own perk on top of your active pet. (THE ONE cannot be the second pet.) |
| pets_two2 | Two Companions | Epic | 1,000 | pets_two1 | Choose a SECOND pet. It adds 40% of its own perk on top of your active pet. (THE ONE cannot be the second pet.) |
| pets_two3 | Partners | Epic | 1,000 | pets_two2 | Choose a SECOND pet. It adds 50% of its own perk on top of your active pet. (THE ONE cannot be the second pet.) |
| pets_two4 | Inseparable | Legendary | 6,000 | pets_two3 | Choose a SECOND pet. It adds 60% of its own perk on top of your active pet. (THE ONE cannot be the second pet.) |
| pets_two5 | Twin Hearts | Legendary | 6,000 | pets_two4 | Choose a SECOND pet. It adds 75% of its own perk on top of your active pet. (THE ONE cannot be the second pet.) |
| pets_full1 | Late Bloomer | Rare | 150 | pets_two1 | A pet's perk grows at full speed up to Lv 70 (it was Lv 60). After that each level still counts a quarter |
| pets_full2 | Still Growing | Epic | 1,000 | pets_full1 | A pet's perk grows at full speed up to Lv 80 (it was Lv 70). After that each level still counts a quarter |
| pets_full3 | Grown Strong | Epic | 1,000 | pets_full2 | A pet's perk grows at full speed up to Lv 90 (it was Lv 80). After that each level still counts a quarter |
| pets_full4 | Full Grown | Legendary | 6,000 | pets_full3 | A pet's perk grows at full speed up to Lv 100 (it was Lv 90). After that each level still counts a quarter |
Not built on this bough yet: home set perks (the home code must be read first) and "a pet finds a free capsule a day" (needs the prize-granting path; capsules still never give Cosmic or Wilderland).

## 28p · STAGE B, part 3: Learning (13 nodes, 131 built in all). File: prestige-tree-learn.js. Test: dev-tests/prestige-learn.js (18)
The second try, the longer card and the how-to line work in the shared question box (A.quiz), which most Learn-mode games use. Games that draw their own questions (the learning games in games-edu.js, Memory pairs) keep their own screens; the streak shield and the deck's "missed" list work through the shared box and the shell counter.
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| learn_shield1 | Steady Mind | Common | 5 | learn1 | In each run, your first wrong answer does not break your right-in-a-row answer streak |
| learn_shield2 | Calm Mind | Uncommon | 25 | learn_shield1 | In each run, your first 2 wrong answers do not break your right-in-a-row answer streak |
| learn_shield3 | Clear Mind | Rare | 150 | learn_shield2 | In each run, your first 3 wrong answers do not break your right-in-a-row answer streak |
| learn_shield4 | Unshaken | Epic | 1,000 | learn_shield3 | In each run, your first 5 wrong answers do not break your right-in-a-row answer streak |
| learn_read1 | Take Your Time | Common | 5 | learn1 | After a wrong answer, the worked answer stays on screen for 3 seconds (it was 1.5) |
| learn_read2 | Look Again | Uncommon | 25 | learn_read1 | After a wrong answer, the worked answer stays on screen for 5 seconds (it was 3) |
| learn_read3 | No Rush | Rare | 150 | learn_read2 | After a wrong answer, the worked answer stays on screen until you tap Got it |
| learn_how | Show Me How | Epic | 1,000 | learn_read2 | After a wrong answer, the card also tells you how to work out that kind of question |
| learn_deck1 | Notebook | Uncommon | 25 | learn_shield1 | The last 10 questions you missed are kept on this device. Practise them again any time from this card. Practice pays nothing; a question you get right leaves the deck |
| learn_deck2 | Study Cards | Rare | 150 | learn_deck1 | The last 25 questions you missed are kept on this device. Practise them again any time from this card. Practice pays nothing; a question you get right leaves the deck |
| learn_deck3 | Library Card | Epic | 1,000 | learn_deck2 | The last 50 questions you missed are kept on this device. Practise them again any time from this card. Practice pays nothing; a question you get right leaves the deck |
| learn_try1 | Second Try | Rare | 150 | learn_shield2 | A wrong pick in a question box is greyed out and you may try once more. A right answer on a later try keeps your game going, but pays no Learn bonus and does not count for your streak |
| learn_try2 | Third Try | Legendary | 6,000 | learn_try1 | A wrong pick in a question box is greyed out and you may try twice more. A right answer on a later try keeps your game going, but pays no Learn bonus and does not count for your streak |

## 28s · STAGE B, part 4: Rebirth and Stars, first chains (9 nodes, 140 built in all). File: prestige-tree-stars.js. Test: dev-tests/prestige-stars.js (7)
| id | Name | Rarity | Cost | Grows from | What it does |
|---|---|---|---|---|---|
| stars_mine1 | Pit Props | Uncommon | 25 | Diamond Pockets | keep 10% of every Deep Mines upgrade level through a Rebirth |
| stars_mine2 | Timbered Shafts | Rare | 150 | Pit Props | keep 25% |
| stars_mine3 | Old Workings | Epic | 1,000 | Timbered Shafts | keep half |
| stars_crew1 | Loyal Miner | Rare | 150 | Pit Props | your best Deep Mines miner stays through a Rebirth |
| stars_crew2 | Loyal Crew | Epic | 1,000 | Loyal Miner | your 2 best miners stay |
| stars_crew3 | Loyal Company | Legendary | 6,000 | Loyal Crew | your 4 best miners stay |
| stars_str1 | Day Off | Uncommon | 25 | Diamond Pockets | missing 1 day does not break your Rebirth day streak |
| stars_str2 | Weekend Off | Rare | 150 | Day Off | missing up to 2 days |
| stars_str3 | Week Away | Epic | 1,000 | Weekend Off | missing up to 4 days |
Not built here: flat Golden Stars (question 179), Overflow changes (the Opus session reworked Overflow today in 28m; leave it alone until that settles), Rebirth Road quality of life (rebirth-road.js must be read first), keeping the "hires" count (it makes the next hire dearer, so keeping it would hurt).

## 28v · THE CROWN (4 nodes, 144 built in all). File: prestige-tree-crown.js. Test: dev-tests/prestige-crown.js (8)
A Crown node grows from the trunk and has a `needs` list: every node on it must be owned (WLTree.can names the first missing one; the card shows the whole list).
| id | Name | Cost | Needs | What it does |
|---|---|---|---|---|
| crown_warm | Everwarm | 92,273 | Sun Stone, Eternal Hearth, Long Journey | your combo never goes cold |
| crown_fest | Festival | 92,273 | Machine of the Day, Third Favorite, Living Legend, Twin Hearts | three Machines of the Day instead of one |
| crown_ever | Evergreen | 92,273 | World Roots, Heart of the Forge, Heirlooms, Loyal Company, Grand Plan | a Rebirth no longer lowers your Arcade Expansions |
| crown_hand | Open Hand | 92,273 | Kindest Machine, Collector's Eye, Critter Parade, Third Try | Kind Machine's sure capsule is Legendary or better (never Cosmic or Wilderland) |
None multiplies all tickets. Festival gives the favorite bonus to two more machines a day (question 181 covers how strong extra favorites are).

## 30i · STAGE B, part 7: the next links on 18 chains (28 nodes, 172 built in all). File: prestige-tree-forks.js. Test: dev-tests/prestige-forks.js (13)
Every link reuses an effect key that is already wired and read as 'max' (the strongest owned link counts), so it works the moment it is bought. Chains whose code has a hard cap were not extended: Machine Mastery's level cap (mastCap, 5), Quick Hands (critFast, 15), Full Grown (petFull, 40).
| id | name | rarity | grows from | value |
|---|---|---|---|---|
| combo_warm9 | Night Watch Embers | Legendary | combo_warm8 | combo warm for 6 hours |
| combo_warm10 | Hearth That Never Sleeps | Mythic | combo_warm9 | combo warm for 8 hours |
| combo_fav4 | Home Fire, Two Days | Legendary | combo_fav3 | 48 hours on your favorite |
| luck_again3 | Fourth Chance | Epic | luck_again2 | a missed golden critter comes back up to 4 times |
| luck_again4 | Never Gone | Legendary | luck_again3 | up to 5 times |
| luck_pair4 | Whole Parade | Legendary | luck_pair3 | a catch sends up to 4 more |
| prize_fresh5 | Keen Eyes | Legendary | prize_fresh4 | Fresh Eyes rolls up to 5 times |
| prize_fresh6 | Curator | Legendary | prize_fresh5 | up to 6 times (never Cosmic or Wilderland) |
| mach_quick3 | Muscle Memory | Epic | mach_quick2 | favorite runs count 4 times toward Mastery |
| mach_quick4 | Born to It | Legendary | mach_quick3 | 5 times |
| auto_plan4 | Long Game | Legendary | auto_plan3 | the Rebirth Planner can wait for 1,000 in a row |
| auto_plan5 | Patience of Ages | Mythic | auto_plan4 | 2,500 in a row |
| stars_mine4 | Deep Workings | Epic | stars_mine3 | keep 75% of every Deep Mines upgrade level |
| stars_mine5 | The Mine Remembers | Legendary | stars_mine4 | keep EVERY level |
| stars_crew4 | Loyal Guild | Legendary | stars_crew3 | your 6 best miners stay |
| stars_crew5 | The Whole Shift | Mythic | stars_crew4 | your 8 best miners stay |
| stars_str4 | Long Holiday | Legendary | stars_str3 | 7 days off keep the Rebirth day streak |
| pets_xp7 | Fast Learner | Epic | pets_xp6 | active pet +150% XP |
| pets_xp8 | Prodigy | Legendary | pets_xp7 | +200% XP |
| pets_share5 | Pack Lessons | Legendary | pets_share4 | resting pets get 40% |
| pets_share6 | Everyone Grows | Legendary | pets_share5 | resting pets get 50% |
| pets_treat4 | Banquet | Epic | pets_treat3 | treats +150% XP |
| pets_treat5 | Royal Banquet | Legendary | pets_treat4 | treats +200% XP |
| learn_shield5 | Unhurried | Epic | learn_shield4 | 7 wrong answers in a run keep the streak |
| learn_shield6 | Unshakable | Legendary | learn_shield5 | 10 wrong answers |
| learn_deck4 | The Whole Library | Legendary | learn_deck3 | the notebook keeps the last 100 missed questions |
| root_keep8 | Heartwood | Legendary | root_keep7 | keep 60% of every Arcade Expansion level |
| root_keep9 | Ancient Rings | Mythic | root_keep8 | keep 75% (Evergreen in the Crown keeps 100%) |
Rarity counts stay within the plan (checked by the test); the plan total is still 1,000,000. None of these is a plain number: each makes one named rule stronger.

## 30j · STAGE B, part 8: Pets and Home, the Treasure Nose chain (6 nodes, 178 built in all). File: prestige-tree-find.js. Test: dev-tests/prestige-find.js (8)
The brief's "a pet that finds a free capsule a day". Your ACTIVE pet finds capsules once a day (local date); you get them the next time you open the Prize Counter, through the Prize Counter's own free-capsule path (the one challenge rewards use: 1 line in prizes2.js W.mount), with the usual reveal. Capsules still only roll Common to Mythic, never Cosmic or Wilderland. In admin mode the find waits and the day is not used up. Saved as P.petFind {d, n} (in PEXTRA).
| id | name | rarity | grows from | value |
|---|---|---|---|---|
| pets_find1 | Treasure Nose | Common | pets_xp1 | 1 free Basic Capsule a day |
| pets_find2 | Good Nose | Uncommon | pets_find1 | the find is a Deluxe Capsule |
| pets_find3 | Two Finds | Uncommon | pets_find1 | 2 capsules a day |
| pets_find4 | Truffle Hunter | Rare | pets_find2 | Mega Capsules |
| pets_find5 | Three Finds | Rare | pets_find3 | 3 capsules a day |
| pets_find6 | Buried Treasure | Epic | pets_find4 | Royal Capsules |

## 30k · STAGE B, part 9: Pets and Home, home set perks (6 nodes, 184 built in all). File: prestige-tree-home.js. Test: dev-tests/prestige-home.js (8)
The brief's "home set perks". A home furniture set is complete when every piece of it is placed (WLH.setsDone). Completing a set already gives +3% tickets (unchanged). These nodes add a perk to each complete set, never tickets. E.ptVal is wrapped once: for these keys the perk joins the strongest owned value ('max'), so nothing you own gets smaller.
| id | name | rarity | grows from | while this set is complete |
|---|---|---|---|---|
| home_cozy | Hearth Corner | Common | pets_xp1 | Cozy Cabin: resting pets get 10% of your active pet's run XP |
| home_crystal | Crystal Window | Common | home_cozy | Crystal Cave: a duplicate capsule prize rolls 1 more time |
| home_space | Star Chart | Common | home_crystal | Space Station: golden critters come 3 s sooner |
| home_ruins | Old Scrolls | Common | home_space | Ancient Ruins: 1 wrong Learn answer per run keeps the streak |
| home_royal | Royal Kennel | Common | home_ruins | Royal Castle: your pet finds a free Basic Capsule a day |
| home_full | Full House | Uncommon | home_royal | ALL FIVE: every perk doubled (20%, 2 rolls, 6 s, 2 answers, 2 capsules) |
Also in 30k: BUG FIX in prestige-tree-fx.js, Kind Machine / Open Hand: the sure capsule rerolled the same capsule up to 600 times; from a Basic Capsule (1% Legendary) Open Hand still missed about 1 time in 400. It now keeps rolling on the Mega Capsule's odds when the 600 tries miss (never above Mythic). Measured: 0 misses in 3,000.

## 37p · STAGE C, batch 1 (builder chat, Dec 18): 35 nodes, 219 built in all (197 new + 22 old). File: prestige-tree-batch1.js. Test: dev-tests/prestige-batch1.js (12)
Jonah, Dec 18: "finish the prestige tree all of the nodes and new raritys". Asked; he chose BIG BATCHES (then, 19:06 MT: "make prestige tree builder sheducled"), ALL FOUR thin boughs first, and "new rarities" = NEW NODE RARITIES above Wilderland (names and prices NOT given yet: asked; do not invent them).
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| mach_ease1..5 Warm Hands, Quick Study, Sure Hands, Natural, Old Hand | Machines | mach_mast | mastEase 10..50 | C C U U R | every Machine Mastery level needs that % fewer finished runs (fx mastLv) |
| mach_new1..4 New Machine Smell .. Long Welcome | Machines | mach_fav2 | favNew 5, 10, 20, 40 | C U U R | a machine with fewer finished runs than that pays the favorite bonus (P.played is never reset, so this is once per machine) |
| mach_least1..3 Dusty Corner, Back Row, No Machine Left Behind | Machines | mach_daily | favLeast 1..3 | U R E | your N least-played machines (of those played) pay the favorite bonus |
| mach_dayx1..2 Daily Practice, Daily Drill | Machines | mach_daily | mastDayX 2, 3 | U R | the Machine of the Day counts its runs x2 / x3 toward Mastery |
| prize_tenth1..4 Lucky Tenth .. Blessed Tenth | Prizes | prize_fresh | capTenthN 2..5 | C U R E | every 10th capsule rolls N times, keeps the rarest (old roll only) |
| prize_tcut1..3 Lucky Eighth, Sixth, Fifth | Prizes | prize_tenth1 | capTenthCut 2, 4, 5 | U R E | the lucky capsule comes every (10 - cut)th |
| prize_tmin1..3 No Duds, Fair Company, Fine Company | Prizes | prize_tenth2 | capTenthR 1..3 | C U R | the lucky capsule is never below Uncommon / Rare / Epic |
| root_favtool1..5 Favorite Tools .. Master's Bench | Roots | root_tools1 | toolFavLv 2..10 | C U R R E | after a Rebirth the favorite machine's Workshop upgrades start that many levels above toolLv |
| stars_ore1..4 Ore Sack, Cart, Train, Vault | Rebirth and Stars | stars_mine1 | keepOre 10, 25, 50, 75 | C U R E | that % of Deep Mines ore is kept through a Rebirth |
| learn_stick1..2 Stick With It, Know It Cold | Learning | learn_deck1 | eduDeckN 2, 3 | U R | a missed question leaves the practice deck after N right answers |
Counts after this batch (built / planned): Common 23 / 130, Uncommon 36 / 178, Rare 43 / 105, Epic 48 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 381 TO GO: mostly Common (107) and Uncommon (142), then Rare 62, Epic 62, Legendary 6, Mythic 1, Cosmic 1.
Not built, with the reason: "start a Rebirth with N miners hired" (idle.hires may set the next hire's price: read the mines code first); expUp / saves kept through a Rebirth (their shape was not read); new Automation nodes (the shell's auto code was not read).

## 37r · STAGE C, batch 2 (the scheduled builder, Dec 19 ~03:20 UTC): 20 nodes, 239 built in all (217 new + 22 old). File: prestige-tree-batch2.js. Test: dev-tests/prestige-batch2.js (13)
Automation first (it had 5 new nodes; it now has 17), then Rebirth and Stars. The code that decides each rule was read first: WLP.autoCapTick (prizes2.js), Arcade.minesBg (games-idle.js), keepEarnTick / startSess (the shell), WLP.doRebirth (prizes2.js) with every wrapper on it.
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| auto_caps1..4 Wider Chute, Double Chute, Capsule Conveyor, Capsule Line | Automation | auto1 | capAutoMax 250, 300, 400, 500 | C C U U | Auto-open capsules opens up to that many at a time (it was 200); still only the share of tickets the player chose, still the arcade's own roll (W.autoCapTick asks W.capAutoMax) |
| auto_bgh1..3 Lantern Oil, Spare Lanterns, Lamp Room | Automation | auto1 | bgMineH 1, 2, 4 | C C U | Auto Cash Out away from the Deep Mines counts that many more hours (A.minesBg asks A.minesBgFx) |
| auto_bgs1..3 Steady Picks, Trusted Crew, Self-Run Mine | Automation | auto_bgh1 | bgMineAdd 10, 20, 25 | U U R | ... and digs at 60 / 70 / 75% of full speed instead of 50% (85 / 95 / 100% with Night Owls; never above full speed) |
| auto_keep1..2 Two Cabinets Humming, Three Cabinets Humming | Automation | over1 | keepCabs 2, 3 | R E | Keep Earning (31i) pays for the last 2 / 3 cabinets played before this one, each 5% of its biggest payout a minute as before (the shell keeps _prevCabs, newest first; never the Mines, never the cabinet being played, each once) |
| stars_mult1..5 Marked Dials, Set Dials, Locked Dials, Dial Memory, Master Dials | Rebirth and Stars | all2 | keepMult 5, 10, 15, 20, 25 | C C C U U | that % of every Multiplier level (P.mult and P.mult.game) is kept through a Rebirth, rounded down (wraps WLP.doRebirth, only ADDS) |
| stars_expup1..3 Grand Opening, Standing Attractions, Landmarks | Rebirth and Stars | stars_mult1 | keepExpUp 1, 2, 3 | U R E | the first N special upgrades (P.expUp, x1.5 each) owned on every Arcade Expansion are kept through a Rebirth; the next one still needs its expansion level |
Counts after this batch (built / planned): Common 30 / 130, Uncommon 44 / 178, Rare 46 / 105, Epic 50 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 361 TO GO: Common 100, Uncommon 134, Rare 59, Epic 60, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now (counted in the page): Roots 24, Automation 17, Machines 27, Combos 17, Luck and Critters 19, Prizes 25, Rebirth and Stars 26, Pets and Home 40, Learning 18, Crown 4. THINNEST NEXT: Automation and Combos (17), Learning (18), Luck and Critters (19).
BUG FIXED in prestige-tree-grow.js (it showed when these nodes were added): two nodes could be given the same place on the tree, because a long chain further down an earlier sibling may "hop" onto a free place that a later sibling was already promised. A promised place that is taken is now skipped (the node gets a new twig or the nearest free place). Only nodes that would have shared a place move.
Not built, with the reason: an auto-buy that runs more often than every half second (the setting, its 250 ms timer and its whitelist are in three places; no rule to gain); Auto Rebirth inside a game (the shell freezes the open game before a Rebirth: not safe to change unattended); a higher share than 50% for auto-open capsules (the 50% limit is a safety limit); "start a Rebirth with N miners hired" (still not read: idle.hires sets the next hire's price).
NEW RARITIES: HANDOFF 37q says Jonah named them (Dark, Celestial, Indicridculum, Solid, Avenwood) but gave NO prices and NO counts, so they are still not added and the 1,000,000 plan is unchanged.

## 37t · STAGE C, batch 3 (the scheduled builder, Dec 19 ~04:20 UTC): 20 nodes, 259 built in all (237 new + 22 old). File: prestige-tree-batch3.js. Test: dev-tests/prestige-batch3.js (15)
The thinnest boughs: Automation and Combos (17 each), Luck and Critters (19). The code that decides each rule was read first: the shell's auto-capsule timer and keepEarnTick, comboN and W.payout (prizes2.js), spawnCritter (economy.js).
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| auto_tick1..3 Quick Chute, Brisk Chute, Racing Chute | Automation | auto_caps1 | capAutoS 1, 2, 3 | C C U | Auto-open capsules works every 4 / 3 / 2 seconds (it was every 5). The shell's timer now looks once a second and asks WLP.capAutoEvery(P); share of tickets and the roll are unchanged |
| auto_beat1..3 Half-Minute Shifts, Short Shifts, Ten-Second Shifts | Automation | over1 | keepBeat 1, 2, 3 | C U U | Keep Earning pays for every full 30 / 20 / 10 seconds played (it was every full minute), at the same 5% a minute (keepEarnTick asks WLTreeB3.keepBeat). A beat too short to pay a whole ticket keeps its time |
| combo_floor1..4 Pilot Light, Low Flame, Steady Flame, Guarded Flame | Combos | combo_keep | comboFloor 2, 3, 4, 5 | C C U U | the combo never reads below N: a first run, the same machine twice and a cold combo land on N instead of 1 (comboN and W.payout ask W.comboFx) |
| combo_bank1..3 Raked Coals, Covered Coals, Buried Coals | Combos | combo_long | comboBank 25, 50, 75 | U U R | a combo that goes cold keeps that % of itself, rounded down (it fell to 1); the same machine twice still drops it |
| luck_stay1..4 Slow Stroll, Easy Amble, Lazy Wander, Sunday Walk | Luck and Critters | luck_back | critStay 1, 2, 3, 5 | C C U U | a golden critter takes 10 / 11 / 12 / 14 seconds to cross the screen (it was 9) (spawnCritter asks WLE.critFx) |
| luck_big1..3 Plump Critters, Well-Fed Critters, Grand Critters | Luck and Critters | luck_stay1 | critBig 15, 30, 50 | C U U | a golden critter is drawn 15 / 30 / 50% bigger, so it is easier to tap; rewards unchanged |
Counts after this batch (built / planned): Common 38 / 130, Uncommon 55 / 178, Rare 47 / 105, Epic 50 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 341 TO GO: Common 92, Uncommon 123, Rare 58, Epic 60, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 24, Automation 23, Machines 27, Combos 24, Luck and Critters 26, Prizes 25, Rebirth and Stars 26, Pets and Home 40, Learning 18, Crown 4. THINNEST NEXT: Learning (18), then Automation (23), Roots and Combos (24), Prizes (25).
Hooks are one answer per saved tree (a WeakMap on P.ptree, re-read when the tree gains a key), because the combo is read many times a second on some screens.
Not built, with the reason: Keep Earning that remembers your last cabinet after the arcade is closed (it needs a new saved field or per-account storage on the device: ask Jonah); Learning (thinnest now, but its ideas left are a display only, "questions practised on the card", or touch how questions are asked: the next run should read prestige-tree-learn.js and the shared question box first); "a combo that survives one run on another machine" (a different machine already GROWS the combo, so there is nothing to survive).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 37u · STAGE C, batch 4 (the scheduled builder, Dec 19 ~05:16 UTC): 20 nodes, 279 built in all (257 new + 22 old). File: prestige-tree-batch4.js. Test: dev-tests/prestige-batch4.js (25)
Learning was the thinnest bough (18), then Automation (23), Prizes (25), Rebirth and Stars (26). The code that decides each rule was read first: the challenge panel, claim and claimAll and openCap (prizes2.js W.mount), W.doRebirth with its "keeps 10% of your wallet" guard and every wrapper on it, the shell's Learn answer handler (`edu:` in the game api) and its one-second auto-capsule timer.
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| auto_claim1..2 Self-Stamping Cards, Weekly Post | Automation | auto1 | chalAuto 1, 2 | C U | a finished DAILY (then also WEEKLY) challenge that pays TICKETS claims itself within a second (the shell's one-second timer asks WLTreeB4.autoClaim). Capsule rewards are never auto-claimed: they keep their reveal at the Prize Counter. Never in admin mode |
| prize_chal1..3 Gift Wrap, Ribbon and Bow, Grand Prize Box | Prizes | prize_fresh | chalCapUp 1, 2, 3 | C U R | a capsule won from a challenge is 1 / 2 / 3 sizes bigger (Basic, Deluxe, Mega, Royal; never Golden). The challenge panel's button text, claim and claimAll ask W.chalCap(P, id) |
| prize_chalx1..2 Shake the Box, Pick of the Shelf | Prizes | prize_chal1 | chalCapN 2, 3 | U R | a capsule won from a challenge rolls 2 / 3 times and keeps the rarest (prizes2.js sets W._chalOpen while it opens one; the wrap on WLP.rollCap only calls the old roll again, so Common to Mythic as ever) |
| stars_purse1..6 Sewn Pocket, Coin Purse, Money Belt, Strongbox, Iron Chest, Travelling Vault | Rebirth and Stars | all1 | keepWallet 12, 14, 16, 18, 20, 25 | C C C U U R | that % of your tickets (and of the currency ladder above them) is kept through a Rebirth instead of 10% (wraps WLP.doRebirth, only ADDS). Jonah's 31g guard is kept exactly: never so much that it pays for the next Rebirth by itself; a share that fails the guard steps down to the next smaller link, and at worst the 10% stays |
| learn_mark1..3 Bookmark, Ribbon Marker, Pressed Flower | Learning | learn_shield1 | eduMark 1, 7, 999 | C U U | the right-in-a-row answer streak is remembered on this device when the arcade is closed: until the end of the day / for a week / for good (localStorage `wl-edu-run` = {u: username, n, t}; the shell's answer handler asks WLTreeB4.eduLoad once and eduSave after each answer). A wrong answer still ends it |
| learn_hot1..4 Warm Streak, Hot Streak, Blazing Streak, Shining Streak | Learning | learn1 | eduHot 1..4 | C C U U | in a Learn-mode game every 10th / 8th / 6th / 5th right answer in a row pays the Learn bonus twice (the shell's answer handler asks WLTreeB4.eduHot(P, run)). A right answer on a second try still pays nothing |
Counts after this batch (built / planned): Common 46 / 130, Uncommon 64 / 178, Rare 50 / 105, Epic 50 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 321 TO GO: Common 84, Uncommon 114, Rare 55, Epic 60, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 24, Automation 25, Machines 27, Combos 24, Luck and Critters 26, Prizes 30, Rebirth and Stars 32, Pets and Home 40, Learning 25, Crown 4. THINNEST NEXT: Roots and Combos (24), then Automation and Learning (25), Luck and Critters (26), Machines (27).
Learning rule check: neither Learning chain shows an answer or changes a question; they only remember and pay for answers the player gave.
Things found while reading, useful for the next run: the shell's answer streak (_eduRun) was never cleared between runs, only by a wrong answer or a reload (so "a streak that carries from run to run" already existed); the golden critter's reward table and its first-arrival clock are private to economy.js (a node there needs a hook like E.critFx); challenge lists are made once a day / week and saved (P.chal), so a node that changes how many challenges there are, or what they ask for, would have to change lists that already exist.
Not built, with the reason: challenge CAPSULE rewards that claim themselves (they would lose their reveal, and a node cannot be given back); Keep Earning on the arcade floor between games (Jonah's rule for Keep Earning is "only while playing"); "every Nth capsule is free" (the price is decided in three places: the Capsules page, auto-open and the ×10 / ×100 / Max counter); saved games kept through a Rebirth (a kept run could be finished with the new Rebirth's bigger multiplier: needs Jonah's word).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 37v · STAGE C, batch 5 (the scheduled builder, Dec 19 ~06:17 UTC): 20 nodes, 299 built in all (277 new + 22 old). File: prestige-tree-batch5.js. Test: dev-tests/prestige-batch5.js (26)
The thinnest boughs: Roots and Combos (24), Automation and Learning (25), Luck and Critters (26). The code that decides each rule was read first: comboN and W.payout (prizes2.js) with every wrapper on WLE.comboWarmMs (fx, crown), W.doRebirth with every wrapper on it, the shell's mount / unmountGame, startSess / endSess and its Learn answer handler, catchCritter and ticketRain (economy.js).
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| combo_play1..5 Cupped Hands, Lantern Glass, Storm Lantern, Hearth Screen, Fire Door | Combos | combo_keep | comboPlay 5, 10, 20, 30, 60 | C C U U R | time spent inside a machine does not cool the combo, for up to that many minutes (wraps WLE.comboWarmMs, so the meter, the payout and Encore agree; the shell sets Arcade._ptCabT when a cabinet opens and 0 when it closes; counted from the later of "cabinet opened" and "last payout") |
| root_spark1..4 Kindling, Tinder Box, Flint and Steel, Bonfire Start | Roots | head1 | rootCombo 3, 5, 7, 10 | C C U R | a Rebirth starts with a warm combo of that size (the brief's "combo warm at the start"; wraps WLP.doRebirth, only ADDS: a kept combo that already reads that high is not touched; a kept warm one keeps its machine; otherwise g = '~kindling', no machine, so the first run on any machine grows it) |
| learn_early1..4 First Bell, Morning Lesson, Early Bird, Head of the Class | Learning | learn1 | eduEarly 3, 5, 8, 12 | C C U U | the first N right answers of a day in a Learn-mode game pay the Learn bonus once more (the shell's answer handler asks WLTreeB5.eduEarly(P, sess); today's count = P.sessLog visits of this day with learn:true + this visit). With Hot Streak both add (three times at most) |
| auto_rain1..4 Rain Barrel, Rain Gutter, Downspout, Cistern | Automation | auto1 | rainAuto 1..4 | C U U R | in a Ticket Rain every 4th / 3rd / 2nd / every ticket that is not tapped is caught for the player and pays double like a tap (economy.js ticketRain asks E.critFx(P).rain where a ticket lands; works with the rain hidden) |
| luck_spark1..3 Critter Spark, Firefly, Lightning Bug | Luck and Critters | luck_back | critSpark 1, 2, 3 | C U U | catching a golden critter starts the clock of a WARM combo over, then also adds 1 / 2 to it, never past the cap (economy.js catchCritter asks E.critCombo(P)); a cold combo is not brought back |
Counts after this batch (built / planned): Common 54 / 130, Uncommon 73 / 178, Rare 53 / 105, Epic 50 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 301 TO GO: Common 76, Uncommon 105, Rare 52, Epic 60, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 28, Automation 29, Machines 27, Combos 29, Luck and Critters 29, Prizes 30, Rebirth and Stars 32, Pets and Home 40, Learning 29, Crown 4. THINNEST NEXT: Machines (27), then Roots (28), then Automation, Combos, Luck and Critters and Learning (29). EPIC is the rarity furthest behind its share (50 of 110): the next runs should end their chains with an Epic link where the rule can carry one.
Learning rule check: First Bell does not show an answer or change a question; it only pays for answers the player gave.
Things found while reading, useful for the next run: WLP.comboNow(P) (new, prizes2.js) reads the combo exactly as the payout does; the combo's saved machine (combo.g) is only compared with the machine being paid and with the favorite (Home Fire), so a name that is no machine is safe; Ticket Rain already pays every ticket that lands and double for a tap (WLE._rain() gives the live rain: total, caught, landed, fell, auto, val); P.sessLog keeps the last 40 visits ({t, g, learn, ok, bad}) and a parent can clear it in the learning report (then First Bell pays its early answers again that day); there is no per-day count of right answers in the save.
Not built, with the reason: Machines (thinnest now): no idea left that is not a plain number or a new favorite (Jonah's question 181 on how strong extra favorites are is still open): the next run should read the Workshop (A.upgList, upgCost in the shell) for Machines rules that are not payouts; a missed golden critter caught for you (its Frenzy is x7 on everything: needs Jonah's word); auto-buy for Arcade Expansions (Settings, Auto-buy covers the Workshop and the Prize Counter multipliers; whether the Expansions panel in economy.js has its own was NOT read: read E.expPanel first, it may be a good Automation chain).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 37w · STAGE C, batch 6 (the scheduled builder, Dec 19 ~07:17 UTC): 20 nodes, 319 built in all (297 new + 22 old). File: prestige-tree-batch6.js. Test: dev-tests/prestige-batch6.js (23)
Machines was the thinnest bough (27), then Roots (28), Automation and Combos (29). The code that decides each rule was read first: the Workshop in the shell (UPG, upgCost and every caller: upgPlan / buyUpg, buyAllUpg, autoBuyTick, upgData, the old shop list, the one-time Parachute refund in normP), mastLv and ptGame (prestige-tree-fx.js), W.doRebirth with every wrapper on it, E.expPanel (buyExp, buyUp, the "never as dear as the next Rebirth" rule) and WLP.autoPlan / autoShare / autoQty (prizes2.js), every wrapper on WLE.comboWarmMs.
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| mach_shop1..5 Shop Talk, Trade Discount, Friends in the Workshop, Master Rates, Guild Prices | Machines | mach_mast | mastShop 2, 3, 4, 5, 6 | C C U U E | every Machine Mastery level a machine has makes ITS Workshop upgrades that % cheaper (10 to 30% at Lv 5, 60% at most at Lv 10). The shell's upgCost(u, L) asks Arcade._ptUpgCut(u), so the price shown, ×10 / ×100 / Max, Buy all affordable and auto-buy all agree. The Workshop tab's heading says "MASTERY: N% CHEAPER" |
| mach_cross1..5 Cross Training, Transferable Skills, Well Rounded, All-Rounder, Jack of All Machines | Machines | mach_mast | mastCross 1..5 | C C U R E | every 10 / 6 / 4 / 3 / 2 finished runs on your OTHER machines (never 2048) count as 1 more run toward your FAVORITE machine's Mastery (fx mastLv asks WLTreeFx.cross; the added runs are doubled by Practice Makes like its own) |
| root_favmult1..5 Favorite Dial, Painted Dial, Brass Dial, Engraved Dial, Heirloom Dial | Roots | root_favtool1 | keepFavMult 30, 40, 50, 60, 75 | C C U R E | that % of the FAVORITE machine's Machine Multiplier levels (P.mult.game[P.ptFav]) is kept through a Rebirth, rounded down (wraps WLP.doRebirth, only ADDS; the bigger of this and Master Dials counts) |
| auto_exp1..2 Building Crew, Ribbon Cutters | Automation | auto1 | expAuto 1, 2 | C U | auto-buy for Arcade Expansions: levels, cheapest first (1), and also an expansion's special upgrades as soon as its level allows (2). OFF until the player switches it on on the node's card (pick, P.ptAutoExp, new in PEXTRA). Same engine, share of tickets, amount and pace as Settings, Auto-buy (WLP.autoPlan); like the Expansions page never a level or upgrade that costs as much as the next Rebirth. The shell's one-second timer asks WLTreeB6.autoExp(P); never in admin mode |
| combo_hfire1..3 Guest Hearth, Family Hearth, Hearth of the Day | Combos | combo_fav1 | comboFavMore 1, 2, 3 | U R E | Home Fire's hours also count while the last run was on your SECOND favorite (1), your THIRD favorite (2), the Machine of the Day (3); each only with its Machines node owned (wraps WLE.comboWarmMs: the older readers are asked again with that machine in the favorite's place; only ever longer) |
Counts after this batch (built / planned): Common 61 / 130, Uncommon 79 / 178, Rare 56 / 105, Epic 54 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 281 TO GO: Common 69, Uncommon 99, Rare 49, Epic 56, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 33, Automation 31, Machines 37, Combos 32, Luck and Critters 29, Prizes 30, Rebirth and Stars 32, Pets and Home 40, Learning 29, Crown 4. THINNEST NEXT: Luck and Critters and Learning (29), then Prizes (30), Automation (31). EPIC is still the rarity furthest behind its share (54 of 110), and Common has the most left (69).
Plain numbers: none of these multiplies tickets. Shop Talk is a price rule tied to Mastery; because the Workshop rounds prices to two figures, a cut of 2% (one Mastery level with Shop Talk) often does not show.
Things found while reading, useful for the next run: every Workshop price goes through the shell's upgCost(u, L) (an upgrade object belongs to exactly one machine, so Arcade.upgList() maps it back); the Workshop rounds prices to two significant figures; buying Arcade Expansion levels gives the arcade's own achievement rewards (tickets can go UP after an auto-buy round: that is the achievement, not the node); E.EXP, E.MILES, E.expCost and E.upCost are public, so Expansion rules can be written outside economy.js; a node's `pick` with fixed options stores a number in the named profile field, which must be added to PEXTRA in the shell to be saved.
Not built, with the reason: a Workshop discount for the favorite machine alone (it would be a plain number); upgrades whose effect is capped (Extra Life and the like) going past their cap (the caps are there "so nothing breaks" in the games); auto-buy that buys the favorite machine's Workshop levels first (the auto-buy engine is cheapest-first for everything: a second order would need its own setting); Luck and Critters and Learning (thinnest now): the critter's reward table and first-arrival clock are still private to economy.js, and the Learning ideas left only show a count: the next run should start there (a hook like E.critFx for the reward table needs Jonah's numbers).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 37x · STAGE C, batch 7 (the scheduled builder, Dec 19 ~08:17 UTC): 20 nodes, 339 built in all (317 new + 22 old). File: prestige-tree-batch7.js. Test: dev-tests/prestige-batch7.js (16)
Luck and Critters and Learning were the thinnest boughs (29 each). The code that decides each rule was read first: catchCritter, ticketRain and the critter timer (economy.js), the shell's Learn answer handler (`edu:` in the game api) and its one-second timer, WLH.addXp / treatXp / norm and the pet page's own feed button (pets.js).
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| luck_nth1..5 Rain Dance, Cloud Caller, Storm Friend, Rainmaker, Monsoon Herald | Luck and Critters | luck_back | critNth 1..5 | C U U R E | every 10th / 8th / 6th / 5th / 4th golden critter you catch (P.critters, counted as always) also brings a Ticket Rain on top of its own reward (economy.js catchCritter asks E.critNth(P)). If that catch's own reward is a rain, the two join |
| luck_rmax1..4 Long Shower, Steady Downpour, Rainy Season, Endless Drizzle | Luck and Critters | luck_nth1 | rainMax 120, 150, 180, 240 | C U R E | a Ticket Rain that starts while one is falling joins it; the joined rain may last 2 / 2.5 / 3 / 4 minutes from that moment (it was 90 seconds) (economy.js ticketRain asks E.critFx(P).rainMax). One rain alone is still a minute at most |
| learn_pet1..5 Reading Buddy, Story Time, Homework Helper, Class Pet, Teacher's Pet | Learning | learn1 | eduPetXp 2, 4, 6, 8, 12 | C C U U R | every right answer in a Learn-mode game gives the ACTIVE pet that much XP (the shell's answer handler asks WLTreeB7.eduRight, in the same place the Learn bonus is paid: first try only, never in admin mode). Flat XP through WLH.addXp; no ticket is paid |
| learn_gold1..4 Gold Star, Sticker Sheet, Honor Roll, Top of the Class | Learning | learn_hot1 | eduGold 1..4 | U R E E | every 30th / 25th / 20th / 15th right answer in a row in a Learn-mode game calls a golden critter (WLE.spawnCritter, which does nothing while one is on screen). The count is the shell's answer streak (_eduRun), so the Steady Mind and Bookmark chains count for it |
| auto_treat1..2 Treat Dispenser, Open Pantry | Automation | auto1 | treatAuto 1, 2 | C U | pet treats are fed to the ACTIVE pet for you: one every 5 seconds (1), all at once (2), for the pet page's own XP (WLH.treatXp). OFF until the player switches it on on the node's card (pick, P.ptAutoTreat, new in PEXTRA). Never a pet at its top level, never in admin mode (the shell's one-second timer asks WLTreeB7.autoTreat(P)) |
Counts after this batch (built / planned): Common 66 / 130, Uncommon 86 / 178, Rare 60 / 105, Epic 58 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 261 TO GO: Common 64, Uncommon 92, Rare 45, Epic 52, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 33, Automation 33, Machines 37, Combos 32, Luck and Critters 38, Prizes 30, Rebirth and Stars 32, Pets and Home 40, Learning 38, Crown 4. THINNEST NEXT: Prizes (30), then Combos and Rebirth and Stars (32), Roots and Automation (33). EPIC is still furthest behind its share (58 of 110).
Learning rule check: neither Learning chain shows an answer or changes a question; they only reward answers the player gave (pet XP, a critter to tap).
Things found while reading, useful for the next run: the first critter of a visit comes 45 to 105 seconds after the page loads and every later one 70 to 180 seconds (divided by the critter rate) after the one before, only while the player was active in the last 15 seconds; a caught critter's reward is one of four (Frenzy 42%, Double Time 24%, Lucky Jackpot 20%, Ticket Rain 14%); buffs (Frenzy, Double Time) are a private list in economy.js and two of the same kind multiply; treats can be fed to ANY pet on the pet page and their XP grows with the pet's level; the highest pet level is WLH.lv of a huge number.
Not built, with the reason: "the first golden critter of a visit comes sooner" (reloading the page would then farm critters, each a 42% chance of Frenzy x7); a reward that is never the same twice in a row (it would make Frenzy rarer for a player who owns it: a node cannot be given back); a missed critter leaving a few tickets (a new payout: needs Jonah's number); buffs of the same kind adding their time instead of multiplying (would LOWER what two Frenzies pay today); Prizes (thinnest now): the ideas left need a reveal screen or a price rule decided in three places (see 37u): the next run should read the Capsules page in prizes2.js (W.mount, the reveal and the duplicate path) and start there.
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 37y · STAGE C, batch 8 (the scheduled builder, Dec 19 ~09:17 UTC): 20 nodes, 359 built in all (337 new + 22 old). File: prestige-tree-batch8.js. Test: dev-tests/prestige-batch8.js (19)
Prizes was the thinnest bough (30), then Combos and Rebirth and Stars (32), Roots and Automation (33). The code that decides each rule was read first: rollCap / rollCap1, the capsule catalog (W.catalog), openCap and W.autoCapTick (prizes2.js) with every wrapper on WLP.rollCap (fx, batch 1, batch 4); comboN and W.payout (prizes2.js) with Encore's wrapper (fx) and every reader of P.combo (batch 3, batch 5, the shell's finish()); W.doRebirth with every wrapper on it (fx, batches 1, 2, 4, 5, 6).
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| prize_shelf1..5 Full Shelf, Crowded Shelf, Second Shelf, Display Case, Trophy Wall | Prizes | prize_fresh | capShelf 1..5 | C C U R E | when a capsule gives a prize of a rarity you have FINISHED (you own every capsule prize of that rarity: the same list the arcade's own roll picks from), it rolls up to N more times and keeps the first RARER prize (wraps WLP.rollCap; only calls the roll it wrapped, so Common to Mythic as ever; never the Golden Capsule) |
| prize_cent1..4 Hundredth Capsule, Milestone Capsule, Banner Capsule, Jubilee Capsule | Prizes | prize_pity | capCent 1..4 | U U R E | capsule number 100 / 80 / 60 / 50 and every multiple (P.capsules, counted as always) is Legendary or better (same wrap: this capsule is tried 12 more times, then the Mega Capsule's odds, like the Kind Machine's own fix; never above Mythic) |
| combo_tour1..5 Scenic Route, Change of Scenery, Grand Tour, World Tour, Tour de Force | Combos | combo_keep | comboTour 1..5 | C C U U R | while the combo is WARM, a run on a machine that is not one of the last 5 / 4 / 3 / 2 machines played grows it by 1 more (Tour de Force: the last 2, by 2 more); never past the combo's top (wraps WLP.payout the way Encore does: the old payout gets a copy whose warm combo already reads that much higher, so the sums are the old code's). The last five machines are kept in the combo's own saved object, P.combo.h (newest last, no machine twice in a row); a save without the node gets no new field |
| root_gdial1..3 Guest Dial, Family Dial, Dial of the Day | Roots | root_favmult1 | keepFavMore 1, 2, 3 | U R E | Favorite Dial's share of Machine Multiplier levels (30 to 75%) is also kept on the SECOND favorite (1), the THIRD favorite (2), the Machine of the Day at the moment of the Rebirth (3); each only with its Machines node owned (wraps WLP.doRebirth, only ADDS) |
| stars_notch1..3 First Notch, Second Notch, Third Notch | Rebirth and Stars | stars_mult1 | keepMultMin 1, 2, 3 | C C U | every Multiplier the player owns a level of (the Prize Counter multipliers and every machine multiplier) starts the next Rebirth at Lv 1 / 2 / 3, never above the level they had (same wrap, only ADDS; the bigger of this and Master Dials counts) |
Counts after this batch (built / planned): Common 72 / 130, Uncommon 93 / 178, Rare 64 / 105, Epic 61 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 241 TO GO: Common 58, Uncommon 85, Rare 41, Epic 49, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 36, Automation 33, Machines 37, Combos 37, Luck and Critters 38, Prizes 39, Rebirth and Stars 35, Pets and Home 40, Learning 38, Crown 4. THINNEST NEXT: Automation (33), then Rebirth and Stars (35), Roots (36). EPIC is still furthest behind its share (61 of 110).
Plain numbers: none of these multiplies tickets. First Notch is a head start with a number in it (like Tool Shed); the other four chains are rules.
Things found while reading, useful for the next run: W.catalog() gives every prize (built once); a capsule prize is one with r 0 to 5, no `season`, no `noCap`, not the Golden Hall, not `repeat`: 208 Common, 256 Uncommon, 263 Rare, 292 Epic, 259 Legendary, 134 Mythic; duplicates only add to the count in the Trophy Room (the Prize Hoarder multiplier counts DIFFERENT prizes); P.combo is saved whole and every reader copies it with a spread, so a new key inside it is safe (the payout itself writes a fresh {g, n, t}); the shell pays a run in finish(id, score) and saves the payout's patch as it is; a Rebirth empties P.mult, and the keep-wrappers each raise single levels in the patch, so they stack as "the biggest counts".
Not built, with the reason: Automation (now the thinnest): no idea left that is safe unattended. The Deep Mines' own buying (hiring, mine upgrades in games-idle.js) was NOT read and may be a good auto-buy chain; feeding treats to a resting pet when the active one is fully grown is one node only. "The first capsule of each day rolls twice" (needs a saved day and a patch from three places that open capsules: the Capsules page, auto-open, challenge rewards); a combo step for the favorite machine alone (close to a plain number); saved games kept through a Rebirth (still needs Jonah's word, see 37u).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 37z · STAGE C, batch 9 (the scheduled builder, Dec 19 ~10:17 UTC): 20 nodes, 379 built in all (357 new + 22 old). File: prestige-tree-batch9.js. Test: dev-tests/prestige-batch9.js (22)
Automation was the thinnest bough (33), then Rebirth and Stars (35), Roots (36), Machines (37). This batch opens a part of the arcade no node had touched: goals.js (the three dailies, the Stamp Card, the Last Quarter). The code that decides each rule was read first: goals.js whole (dailies, cardPay, nextUp, lqState, arm, G.onFinish, the lobby box and the Today panel) and the shell's finish() where it calls G.onFinish; W.doRebirth with every wrapper on it (fx, stars, batches 1, 2, 4, 5, 6, 8); the Deep Mines' save, its start-up repair and hireCost (games-idle.js).
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| stars_card1..4 Punch Card, Short Card, Pocket Card, Calling Card | Rebirth and Stars | all1 | cardNeed 1..4 | C C U R | the daily Stamp Card is full at 6 / 5 / 4 / 3 stamps (it was 7); the bonus is the card's own (5% of the next Rebirth's price, +2% a gold stamp). Stamps over the new size stay on the next card (goals.js asks WLTreeB9.goalFx through its own `ptx`, which checks every answer and falls back to the old rule) |
| stars_gold1 Gilt Edge | Rebirth and Stars | stars_card1 | goldTwo 1 | C | a day with TWO dailies done earns the gold stamp (it was all three); still one gold stamp a day |
| stars_stamp1 Double Stamp | Rebirth and Stars | stars_card1 | stampTwo 1 | U | a day with all three dailies done earns a second stamp, once a day (P.goals.st.xd = that day) |
| mach_lq1..5 Quarter on a String, Lucky Quarter, Returning Quarter, Boomerang Quarter, Bottomless Pocket | Machines | fav1 | lqBack 1, 2, 3, 5, 10 | C C U R E | a Last Quarter run that does not beat the best gives the quarter back (it stays armed on that cabinet and the cabinet is not "spent today"), that many times a day in all (P.goals.lqBack = {d, n}); a new best still pays x3 and spends it |
| mach_lqtie Photo Finish | Machines | mach_lq1 | lqTie 1 | U | with the Last Quarter on, MATCHING the best (a score above 0) counts like beating it |
| auto_lq1..3 Ready Quarter, Roll of Quarters, Coin Slot Minder | Automation | auto1 | lqAuto 1..3 | C U R | the Last Quarter is put on by itself: on the favorite machine (1), also the second and third favorite and the Machine of the Day, each only with its Machines node (2), every cabinet with a best score (3). The first finished run of the day there counts. OFF until the player switches it on on the node's card (pick, P.ptAutoLq, new in PEXTRA). Never the Deep Mines or the secrets cabinet; a quarter armed by hand on another cabinet stays armed |
| root_crew1..5 Helping Hand, Work Party, Dig Team, Night Shift, Full Roster | Roots | head1 | startCrew 2, 3, 4, 6, 8 | C C U U R | after a Rebirth the Deep Mines holds at least that many miners: empty places are filled with Lv 1 Pebble Pickers (wraps WLP.doRebirth, only ADDS; miners kept by the Loyal Crew count; `hires` stays 1, so the next hire costs what it did) |
Counts after this batch (built / planned): Common 80 / 130, Uncommon 100 / 178, Rare 68 / 105, Epic 62 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 221 TO GO: Common 50, Uncommon 78, Rare 37, Epic 48, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 41, Automation 36, Machines 43, Combos 37, Luck and Critters 38, Prizes 39, Rebirth and Stars 41, Pets and Home 40, Learning 38, Crown 4. THINNEST NEXT: Automation (36), then Combos (37), Luck and Critters and Learning (38). EPIC is still furthest behind its share (62 of 110): this batch found only one rule that could carry an Epic link.
Plain numbers: none of these multiplies tickets. The Helping Hand chain is a head start with a number in it (like Tool Shed); the other chains change how the Stamp Card and the Last Quarter work.
Things found while reading, useful for the next run: goals.js is one self-contained file and G.onFinish(P, id, score, tix, g, daily) is a pure function (it returns {tix, lines, patch}), so its rules are easy to test; P.goals is saved whole (it is in PEXTRA), so a new key inside it is safe; the Medium and Hard dailies are chosen per day from a hash and pay 0.5% / 1.5% of the next Rebirth's price; the Easy daily is the shell's own (P.daily); the Last Quarter needs a best score on the cabinet and compares with the best BEFORE the run; the Deep Mines repairs its own save on opening (a grid of any Lv 1 miners is fine) and the hire price only reads S.hires; the Mines already have their own Foreman (auto-hire, auto-merge), so an auto-buy node there would only repeat it.
Not built, with the reason: a Last Quarter on two cabinets at once (P.goals.lq is one {d, id}; changing its shape touches arm(), the panel and old saves); the Medium / Hard daily on a machine the player chooses (the list is the same for everyone each day, by design); a new best with the Last Quarter that is not spent (every new best would then pay x3: needs Jonah's word); starting a Rebirth with miners above Lv 1 (the hire level comes from mine upgrades and the Gem Tree inside the open game; it cannot be worked out safely outside it); auto-feeding treats to a resting pet (one node only, and the top pet level is practically never reached).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 38a · STAGE C, batch 10 (the scheduled builder, Dec 19 ~11:16 UTC): 20 nodes, 399 built in all (377 new + 22 old). File: prestige-tree-batch10.js. Test: dev-tests/prestige-batch10.js (23)
Automation was the thinnest bough (36), then Combos (37), Luck and Critters and Learning (38), Prizes (39). This batch opens a part of the arcade no node had changed: how the daily and weekly CHALLENGES count (P.chal; batch 4 only claimed them and made their capsules bigger). The code that decides each rule was read first: genChal, W.ensureChal, bump, W.onFinish, W.onEdu, W.onBuy, the Challenges page (claim, claimAll), openCap and W.autoCapTick (prizes2.js); catchCritter (economy.js); the shell's finish(), its Learn answer handler, keepEarnTick and its one-second timer; batch 4's autoClaim.
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| luck_errand1..5 Errand Runner, Busy Critters, Weekend Errands, Critter Couriers, Express Couriers | Luck and Critters | luck_back | critChal 1..5 | C U U R E | catching a golden critter moves challenges one step on: the daily one nearest to done (1), every unfinished daily (2), also the weekly one nearest to done (3), every daily and weekly (4), two steps each (5). A step = 1 game, 1 machine, 1 prize or a tenth of a ticket goal; "Score X in one run" and "Answer N Learn questions" are never moved (economy.js catchCritter asks E.critChal(P)) |
| combo_roll1..5 On a Roll, In the Groove, In the Zone, Hitting Your Stride, Unstoppable | Combos | combo_keep | chalHot 1..5 | C C U U E | a run finished with the combo at 8 / 6 / 4 / 3 or more counts twice toward "Finish N games" and "Finish N games of X" challenges; Unstoppable: three times from a combo of 3 (prizes2.js W.onFinish asks W.chalFx(P, g, learn); the combo is read with WLP.comboNow after the run's payout) |
| combo_rolltix Hot Ticket | Combos | combo_roll1 | chalHotTix 1 | R | when a run counts for more because of the combo, its tickets count double toward "Earn tickets" challenges (nothing more is paid) |
| learn_chal1 Show Your Work | Learning | learn1 | eduChalTix 1 | C | the Learn bonus of a right answer counts toward "Earn tickets from games" challenges (the shell's answer handler now passes the bonus to W.onEdu(P, b)) |
| learn_chal2..3 Study Hall, Study Group | Learning | learn_chal1 | eduChalRun 2, 3 | C U | a run finished in Learn mode counts 2 / 3 times toward "Finish N games" challenges (the shell's finish() now tells W.onFinish whether the run was in Learn mode) |
| learn_chal4 Substitute Teacher | Learning | learn_chal3 | eduChalAny 1 | R | a Learn-mode run on ANY machine counts once toward a "Finish N games of X" challenge |
| auto_meter Meter Reader | Automation | over1 | keepChal 1 | C | Keep Earning tickets count toward "Earn tickets" challenges (the shell's keepEarnTick asks WLTreeB10.keepPaid) |
| auto_bulk Bulk Order | Automation | auto_caps1 | capChalAuto 1 | U | capsules opened by Auto-open count toward "Buy N prizes" challenges, each as one prize (W.autoCapTick asks W.capChal(P, n, 'auto')) |
| auto_lost Lost and Found | Automation | auto_claim1 | chalKeep 1 | U | a challenge that was FINISHED but not claimed when its list is replaced (midnight, the new week) keeps its reward: W.ensureChal puts {k, v} into P.chal.owed (the newest 20); the Challenges page shows a Lost and Found box whose Claim button pays the tickets and opens the capsules through the page's own free-capsule path |
| prize_rcpt1..2 Capsule Receipt, Gift Receipt | Prizes | prize_chal1 | capChal 1, 2 | C U | a capsule paid for and opened on the Capsules page counts as a prize bought for "Buy N prizes" challenges (1); free capsules too: challenge rewards, a pet's finds (2) (openCap asks W.capChal(P, n, 'hand' or 'free')) |
Counts after this batch (built / planned): Common 87 / 130, Uncommon 108 / 178, Rare 71 / 105, Epic 64 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 201 TO GO: Common 43, Uncommon 70, Rare 34, Epic 46, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 41, Automation 39, Machines 43, Combos 43, Luck and Critters 43, Prizes 41, Rebirth and Stars 41, Pets and Home 40, Learning 42, Crown 4. THINNEST NEXT: Automation (39), then Pets and Home (40), Roots, Prizes and Rebirth and Stars (41). EPIC is still furthest behind its share (64 of 110).
Plain numbers: none of these multiplies tickets or pays tickets by itself; every node changes what counts on the challenge board. What a challenge PAYS did not change (tickets fixed when the list is made, or a capsule).
Learning rule check: none of the four Learning nodes shows an answer or changes a question; they count runs and answers the player finished. A critter never moves the Learn-question challenge.
Things found while reading, useful for the next run: W.chalBump(P, fn) (new, prizes2.js) is the challenge board's own "move on" (it never goes past a goal and now keeps other keys of P.chal); P.chal is saved whole, so a key inside it is safe; a challenge's ticket reward is a number fixed when the list is made (the difficulty that made it is not saved); "Play N different machines" keeps the machines in x.seen and sets prog = seen.length (a critter's step is a marker in that list); the Prize Counter replaces a stale list when it opens, the shell when the profile loads; Rebirth Road rewards already hand themselves out (rebirth-road.js), so an auto-claim node there would do nothing; the Deep Mines' Auto Cash Out pays through app.grantTix (not read).
Not built, with the reason: a challenge's ticket reward worked out again at claim time with the multiplier of that moment (the list does not save how hard each challenge was, so the sum cannot be redone); Deep Mines Auto Cash Out tickets counting toward "Earn tickets" (grantTix was not read); auto-claim for Rebirth Road (already automatic); more or different challenges a day (lists that already exist would have to change, see 37u); a third Automation chain of several links (the three Automation nodes here are single rules: the next run should look for an Automation RULE that can carry a chain, e.g. the Settings auto-buy order or the Auto Rebirth pop-ups).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 38b · STAGE C, batch 11 (the scheduled builder, Dec 19 ~12:17 UTC): 20 nodes, 419 built in all (397 new + 22 old). File: prestige-tree-batch11.js. Test: dev-tests/prestige-batch11.js (20)
Automation was the thinnest bough (39), then Pets and Home (40), Roots, Prizes and Rebirth and Stars (41). This batch opens a part of the arcade no node had changed: the Mystery Pet EGGS (Pet Shop, Eggs page). The code that decides each rule was read first: H.hatch, the Eggs page's own hatch handler, H.norm, H.addXp, H.treatXp and the pet page's feed button (pets.js); WLTreeB7.autoTreat and the shell's one-second timer; claimOwed, claimAll and W.chalBump (prizes2.js) with WLTreeB4.autoClaim; W.doRebirth with every wrapper on it (fx, stars, batches 1, 2, 4, 5, 6, 8, 9) and the Roots rule for keepExp (prestige-tree-fx.js).
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| pets_nest1..5 Nest Sense, Careful Brooder, Patient Brooder, Wise Old Hen, Master Hatcher | Pets and Home | pets_xp1 | eggFresh 1, 2, 3, 4, 6 | C C U U E | an egg that would hatch a pet you already have looks again up to N times among pets of the SAME rarity and keeps the first one you do not have (pets.js hatch asks WLH.hatchFx(P, pet, own) and checks the answer: a real pet, the same rarity, not owned). The rarity is decided by the egg's printed odds as always, so the odds on the egg stay true |
| pets_crumb1..3 Shell Crumbs, Snack Shells, Picnic Shells | Pets and Home | pets_nest1 | eggTreat 1, 2, 3 | C U U | a duplicate pet from an egg also leaves 1 / 2 / 3 pet treats, on top of its bonus XP (pets.js hatch asks WLH.eggFx(P, dups, own, active); only ever MORE) |
| pets_crumb4 Golden Yolk | Pets and Home | pets_crumb3 | eggTreatR 1 | E | those treats are multiplied by the duplicate's rarity step: Common x1, Uncommon x2, Rare x3 ... (a Mythic duplicate leaves 18) |
| pets_cheer1..4 Sibling Cheer, Family Cheer, Whole Nest Cheer, Hatch Day Party | Pets and Home | pets_nest1 | eggShare 25, 50, 75, 100 | C U R E | the ACTIVE pet also gets that % of a duplicate's bonus XP (100 x the rarity step), unless the duplicate IS the active pet; the hatched pet keeps its own bonus (WLH.eggFx) |
| prize_eggs Hatchery Receipt | Prizes | prize_rcpt2 | eggChal 1 | U | every egg hatched counts as a prize bought for "Buy prizes" challenges (pets.js hatch asks WLH.eggChal(P, n), which uses W.chalBump: never past a goal; not in admin mode) |
| auto_owed Returned Mail | Automation | auto_lost | owedAuto 1 | C | TICKET rewards waiting in the Lost and Found claim themselves within a second (the shell's one-second timer asks WLTreeB11.owedClaim(P)); capsules stay in the box for the Challenges page, so they keep their reveal |
| auto_bench1 Second Bowl | Automation | auto_treat1 | treatBench 1 | C | when the active pet is fully grown the Treat Dispenser feeds the LOWEST-level pet instead: one treat every 5 seconds (Treat Dispenser), up to 25 a second (Open Pantry), each treat to the pet that is lowest at that moment, for the pet page's own XP (the shell's timer asks WLTreeB11.autoTreat(P), which answers exactly what WLTreeB7.autoTreat answers whenever the active pet is the one to feed) |
| auto_bench2 Feeding Rota | Automation | auto_bench1 | treatBench 2 | U | a choice on the node's card (pick, P.ptTreatTo, new in PEXTRA): the Treat Dispenser feeds the active pet (as before) or always the lowest-level pet. Same On / Off switch as the Treat Dispenser (P.ptAutoTreat) |
| root_plot1..3 Cornerstones, Foundations, Ground Floor | Roots | root_keep1 | startExp 1, 2, 3 | C C U | every Arcade Expansion the player owns a level of starts the next Rebirth at Lv 1 / 2 / 3, never above the level they had (wraps WLP.doRebirth, only ADDS; the bigger of this and Deep Roots' share counts) |
Counts after this batch (built / planned): Common 95 / 130, Uncommon 116 / 178, Rare 72 / 105, Epic 67 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 181 TO GO: Common 35, Uncommon 62, Rare 33, Epic 43, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 44, Automation 42, Machines 43, Combos 43, Luck and Critters 43, Prizes 42, Rebirth and Stars 41, Pets and Home 53, Learning 42, Crown 4. THINNEST NEXT: Rebirth and Stars (41), then Automation, Prizes and Learning (42). Pets and Home is now the thickest (the egg rules all belong there): leave it alone for a few batches. EPIC is still furthest behind its share (67 of 110).
Plain numbers: none of these multiplies tickets or pays tickets. Cornerstones is a head start with a number in it (like Tool Shed and First Notch); the egg chains change what a duplicate egg does.
Things found while reading, useful for the next run: H.norm(P) rebuilds P.pets as {own, active, treats, eggs, lastPlay}, so a NEW key inside P.pets is lost at the next pet change (a key inside `eggs` survives: it is copied whole); an egg's price is a share of the next Rebirth's price (the Forest Egg 0.2%) and a treat costs 0.08% of it, so treats from duplicates cannot be farmed cheaper than about the shop's price even with Golden Yolk on dearer eggs; H.hatch picks from EVERY pet of the rolled rarity (also Rebirth Road, Wonder and event pets); the pet level top is H.lv(1e15) = Lv 10,000,001, so "fully grown" is rare and Feeding Rota is the link most players will use; the shell caps tickets at 1e299 (a test save with 1e300 tickets reads as 0).
Not built, with the reason: auto-hatch for eggs and auto-buy for treats (they would spend tickets by themselves: needs Jonah's word, like auto-open capsules did); "every Nth egg hatches a pet of the egg's best rarity" (it would make the odds printed on the egg untrue); a duplicate capsule prize that gives pet XP (a wrap on WLP.rollCap can only answer a prize, it cannot change the profile; the three places that open capsules would each need a line); mid-game saves (P.saves) kept through a Rebirth (a saved game would wake up with the Workshop levels of before the Rebirth); Rebirth Road rules (rebirth-road.js works everything out from the total Rebirth count, so there is no rule a node could bend without changing what was already handed out); the Deep Mines' own buying as an Automation chain (games-idle.js still not read: 900 lines, and the mine runs inside the open game); Keep Earning giving the pet play XP (a plain number in disguise: the run being played already gives it).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 38c · STAGE C, batch 12 (the scheduled builder, Dec 19 ~13:17 UTC): 20 nodes, 439 built in all (417 new + 22 old). File: prestige-tree-batch12.js. Test: dev-tests/prestige-batch12.js (14)
Rebirth and Stars was the thinnest bough (41), then Automation, Prizes and Learning (42). The code that decides each rule was read first: goals.js whole again (ptx, dailies, G.onFinish and the stamp card's "full" line), rollCap / rollCap1 and W.autoCapTick (prizes2.js) with every wrapper on WLP.rollCap (fx, batches 1, 4, 8), the shell's Learn answer handler (`edu:` in the game api) with WLTreeB7.eduRight, H.norm (pets.js), W.capAutoMax and WLTreeB2.keepMore (prestige-tree-batch2.js) with the shell's startSess (it keeps the last 4 cabinets).
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| stars_aim1..4 Fair Target, Friendly Target, Gentle Target, Open Target | Rebirth and Stars | stars_gold1 | dailyNear 5, 10, 15, 20 | C C U R | the Medium and Hard dailies are done at that % below their target score, rounded up (goals.js dailies() asks its own `ptx`, which now also asks WLTreeB12.goalFx and checks the answer; every place that shows a target shows the lower one). What they pay and the Easy daily do not change |
| stars_back1..3 Rain Check, Late Pass, Catch-Up Week | Rebirth and Stars | stars_stamp1 | stampMake 1, 2, 3 | C U R | the first daily stamp after missed days also stamps up to N of the days missed (days between the card's last stamp day st.d and today, less one). Stamps over a full card stay on the next card; a second full card is paid at the next finished run. A card that was never stamped gets nothing extra |
| prize_set1..5 Set Sense, Shelf Sense, Sorting Hands, Catalog Memory, Complete Catalog | Prizes | prize_fresh | capSet 1, 2, 3, 4, 6 | C C U U E | a capsule prize the player already owns looks again up to N times among capsule prizes of the SAME rarity and keeps the first one not owned (the outermost wrap on WLP.rollCap; the list is exactly the one the arcade's own roll picks from, so Common to Mythic, no season prizes, never the Golden Capsule). The capsule's odds decide the rarity as always |
| prize_setnear Set Finisher | Prizes | prize_set2 | capSetNear 1 | R | Set Sense uses all its looks and keeps the new prize whose SET has the fewest prizes missing |
| learn_snack1..4 Lunch Box, Apple for the Teacher, Snack Break, Bake Sale | Learning | learn_pet1 | eduTreat 1..4 | C U U R | every 20th / 15th / 10th / 8th right answer in a row in a Learn-mode game leaves 1 pet treat (the shell's answer handler asks WLTreeB12.eduRight(P, run) where the Learn bonus is paid: first try only, never in admin mode; the count is the shell's answer streak, so Steady Mind and Bookmark count for it) |
| auto_caps5..6 Capsule Freight, Capsule Factory | Automation | auto_caps4 | capAutoMax 750, 1000 | R E | Auto-open capsules opens up to 750 / 1,000 at a time (batch 2's key; W.capAutoMax's top is now 1,000) |
| auto_keep3 Four Cabinets Humming | Automation | auto_keep2 | keepCabs 4 | E | Keep Earning pays for the last 4 cabinets played before this one (batch 2's key and helper; the shell already keeps 4) |
Counts after this batch (built / planned): Common 101 / 130, Uncommon 122 / 178, Rare 77 / 105, Epic 70 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 161 TO GO: Common 29, Uncommon 56, Rare 28, Epic 40, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 44, Automation 45, Machines 43, Combos 43, Luck and Critters 43, Prizes 48, Rebirth and Stars 48, Pets and Home 53, Learning 46, Crown 4. THINNEST NEXT: Machines, Combos and Luck and Critters (43), then Roots (44), Automation (45). EPIC is still furthest behind its share (70 of 110).
Plain numbers: none of these multiplies tickets. The three Automation nodes are the next links of two batch 2 chains (a bigger number on a rule that exists); Fair Target is a rule with a number in it. The other chains are new rules.
Learning rule check: Lunch Box does not show an answer or change a question; it only rewards answers the player gave, with a pet treat.
Things found while reading, useful for the next run: goals.js `ptx(P)` is the one place the tree talks to the dailies, the Stamp Card and the Last Quarter (it now asks WLTreeB9.goalFx and WLTreeB12.goalFx and checks every field); G.dailies(P) decides the targets for every screen; the stamp card's saved day (P.goals.st.d) is the arcade's own today() string, so whole days between two stamps can be counted; a wrap on WLP.rollCap that stays inside one rarity cannot break what the older wraps promised (Kind Machine, the lucky capsules, the shelves all promise a rarity); dev-tests/prestige-batch2.js counted its nodes by prefix (auto_caps, auto_keep) and had to be told its own ids when the chains grew: a chain that is extended later needs the same care in its old test.
Not built, with the reason: a Hard daily on a machine the player chooses (the list is the same for everyone each day, by design, see 37z); gold stamps kept over a full card (the card's bonus counts them: it would be a payout number); Auto-open that stops when a capsule has nothing new to give (some players open capsules for the Trophy Room's duplicate counts: needs Jonah's word or a switch); Keep Earning on a fifth cabinet (the shell keeps 4; no rule to gain); Auto Cash Out counting more than 4 more hours (A.minesBg in games-idle.js was not read this run).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 38d · STAGE C, batch 13 (the scheduled builder, Dec 19 ~14:17 UTC): 20 nodes, 459 built in all (437 new + 22 old). File: prestige-tree-batch13.js. Test: dev-tests/prestige-batch13.js (16)
Machines, Combos and Luck and Critters were the thinnest boughs (43 each), then Roots (44), Automation (45). The code that decides each rule was read first: mastLv, ptGame and the cross hook (prestige-tree-fx.js, batch 6), W.doRebirth with every wrapper on it (fx, stars, batches 1, 2, 4, 5, 6, 8, 9, 11) and batch 1's Favorite Tools rule, WLTreeB6.favMore, catchCritter with every hook it asks (economy.js), H.norm, H.addXp, H.onPlay, H.treatXp and the pet page's own play button (pets.js) with the wrappers in prestige-tree-pets.js, comboN / W.comboNow and comboMult (prizes2.js), the shell's finish(), petXp and its one-second timer.
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| mach_crit1..5 Critter Coach, Critter Trainer, Cheering Section, Home Crowd, Standing Ovation | Machines | mach_mast | mastCrit 1, 2, 3, 5, 8 | C U U R E | every golden critter the player has caught (P.critters, the arcade's own count, so critters caught before count) is that many finished runs toward the FAVORITE machine's Mastery (wraps WLTreeFx.cross, which fx mastLv already adds for the favorite; Practice Makes multiplies these runs like the machine's own; Cross Training's runs and these add up). Nothing is saved |
| root_gtool1..3 Guest Tools, Family Tools, Tools of the Day | Roots | root_favtool1 | toolFavMore 1, 2, 3 | U R E | Favorite Tools' extra Workshop levels (toolLv + toolFavLv, never the one-time upgrades) also start on the SECOND favorite (1), the THIRD favorite (2), the Machine of the Day at the moment of the Rebirth (3); each only with its Machines node owned and a machine chosen (wraps WLP.doRebirth, flag _b13, only ADDS) |
| luck_gift1..5 Acorn Stash, Berry Trail, Nut Hoard, Harvest Basket, Horn of Plenty | Luck and Critters | luck_back | critTreat 1..5 | C C U R E | every 5th / 4th / 3rd / 2nd / every golden critter caught leaves 1 pet treat on top of its own reward (economy.js catchCritter asks E.critGift(P) and checks the answer: a pets object with an `own` list and n of 1 or more; never in admin mode). The count is P.critters, as always |
| combo_pet1..5 Warm Lap, Fireside Nap, Hearth Rug, Ember Glow, Toasty Paws | Combos | combo_keep | comboPetXp 2, 3, 4, 6, 8 | C C U U R | the active pet earns that % more XP from play for every step of the combo above 1 (9 steps at a combo of 10, 19 with Combo Crown; the combo is read with WLP.comboNow, the payout's own reader, after the run was paid). Wraps WLH.onPlay as the outermost rule: Good Company's share is counted first, resting pets get what they got before |
| auto_play1..2 Wind-Up Toy, Ball Launcher | Automation | auto_treat1 | petPlay 1, 2 | C U | the ACTIVE pet is played with for the player once a minute / every 20 seconds while the arcade is open: exactly the pet page's own play (a quarter of a treat's XP at the pet's level, then P.pets.lastPlay = now, so the 20 seconds of rest hold). The shell's one-second timer asks WLTreeB13.autoPlay(P); never in admin mode or on a hidden tab. No switch: it spends nothing |
Counts after this batch (built / planned): Common 107 / 130, Uncommon 129 / 178, Rare 81 / 105, Epic 73 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 141 TO GO: Common 23, Uncommon 49, Rare 24, Epic 37, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 47, Automation 47, Machines 48, Combos 48, Luck and Critters 48, Prizes 48, Rebirth and Stars 48, Pets and Home 53, Learning 46, Crown 4. THINNEST NEXT: Learning (46), then Roots and Automation (47). EPIC is still furthest behind its share (73 of 110).
Plain numbers: none of these multiplies tickets or pays tickets. Warm Lap is a pet-XP number tied to the combo (a rule with a number in it); Critter Coach makes Mastery levels come sooner, and a Mastery level is +10% tickets on that one machine, as it always was.
Things found while reading, useful for the next run: fx mastLv adds WLTreeFx.cross(P, g) only for the favorite machine, so any "something else counts toward the favorite's Mastery" rule is one wrap of that function; the shell calls petXp(mins) AFTER it saved the run's payout, so WLH.onPlay sees the combo that run was paid with (the Deep Mines also call petXp(.5) every 30 seconds while open, so Warm Lap counts there too while the combo is warm); WLH.treatXp reads the LIVE profile's tree (not the profile handed to it), so a test must set the live tree; the pet page's play is free, gives treatXp(level)/4 and only needs 20 seconds of rest (P.pets.lastPlay, which H.norm keeps); with Ball Launcher the pet is nearly always resting, so a play-tap by hand on the pet page will usually say the pet is resting (the XP is the same either way); catchCritter gives its hooks the profile BEFORE the catch is counted; economy.js `host.admin()` tells admin mode there.
Not built, with the reason: a golden critter called by a combo at its top (short runs could farm critters, each a 42% chance of Frenzy x7: needs Jonah's word); a caught critter counting as a run for EVERY machine's Mastery (close to a plain number on everything); play-taps for resting pets too (H.norm keeps one play clock, P.pets.lastPlay, for all pets; a second clock inside P.pets would be lost at the next pet change, see 38b); a new best score that leaves a treat (the shell's finish() would need a new line and "new best" is farmable on a fresh machine: not read far enough this run); Auto Rebirth pop-up rules and the Settings auto-buy order (still not read).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 38e · STAGE C, batch 14 (the scheduled builder, Dec 19 ~15:17 UTC): 20 nodes, 479 built in all (457 new + 22 old). File: prestige-tree-batch14.js. Test: dev-tests/prestige-batch14.js (16)
Learning was the thinnest bough (46), then Roots and Automation (47). EPIC was furthest behind its share, so every chain here ends in an Epic link. The code that decides each rule was read first: the shell's Learn answer handler (`edu:` in the game api) with the hooks of batches 4, 5, 7 and 12, comboN / W.comboNow and W.payout (prizes2.js) with Critter Spark's E.critCombo (batch 5) and every wrapper on WLE.comboWarmMs, the practice deck's review() and quizMiss (prestige-tree-learn.js), H.norm / H.addXp / H.treatXp (pets.js), W.doRebirth with every wrapper on it (fx, stars, batches 1, 2, 4, 5, 6, 8, 9, 11, 13), A.minesBg (games-idle.js) with batch 2's A.minesBgFx, the shell's grantTix, W.chalBump and W.onFinish (prizes2.js).
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| learn_study1..6 Warm-Up Questions, Quick Quiz, Pop Quiz, Study Session, Brain Spark, Bright Idea | Learning | learn1 | eduWarm 1..6 | C C U U R E | in a Learn-mode game every 8th / 5th / 3rd / every right answer in a row starts a WARM combo's clock over, as a finished run does (1 to 4); Brain Spark and Bright Idea: every right answer, and every 10th / 5th in a row also adds 1 to the combo, never past its top (the shell's answer handler asks WLTreeB14.eduRight(P, run) where the Learn bonus is paid: first try only, never in admin mode). A cold combo is not brought back; the clock is never set back; the count is the shell's answer streak, so Steady Mind and Bookmark count for it |
| learn_prac1..4 Tidy Notebook, Neat Handwriting, Corrected Page, Clean Slate | Learning | learn_deck1 | eduPrac 1, 2, 4, 8 | C U R E | a missed question that LEAVES the practice deck (after the right answers Stick With It asks for) gives the ACTIVE pet the XP of 1 / 2 / 4 / 8 play-taps on the pet page (a play-tap is a quarter of a treat's XP at the pet's level) (prestige-tree-learn.js review() asks WLTreeB14.pracDone; never in admin mode). Practice still pays no tickets |
| root_grip1..6 Broken In, Worn Handles, Seasoned Tools, Trusty Kit, Lifelong Kit, Tools for Life | Roots | root_favtool1 | keepFavUpg 10, 15, 20, 30, 40, 50 | C C U U R E | that % of every Workshop upgrade level of the FAVORITE machine (P.upg[P.ptFav], never the one-time upgrades) is kept through a Rebirth, rounded down (wraps WLP.doRebirth, flag _b14, only ADDS; the bigger of this and Tool Shed + Favorite Tools counts) |
| auto_bgh4..5 Oil Reserve, Everlit Shafts | Automation | auto_bgh3 | bgMineH 6, 8 | R E | Auto Cash Out away from the Deep Mines counts 6 / 8 more hours (batch 2's key; A.minesBgFx's top is now 8) |
| auto_bgs4 Mine That Never Rests | Automation | auto_bgs3 | bgMineAdd 50 | E | ... and digs at full speed without Night Owls (batch 2's key; A.minesBgFx's top is now 50; the Mines never dig above full speed) |
| auto_assay Assay Office | Automation | auto_bgh1 | bgMineChal 1 | U | the tickets of an Auto Cash Out away from the Deep Mines count toward "Earn tickets from games" challenges (games-idle.js A.minesBg tells A.minesBgPaid(app, got) what it paid; it moves the board on through W.chalBump, never past a goal; nothing is paid) |
Counts after this batch (built / planned): Common 112 / 130, Uncommon 135 / 178, Rare 85 / 105, Epic 78 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 121 TO GO: Common 18, Uncommon 43, Rare 20, Epic 32, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 53, Automation 51, Machines 48, Combos 48, Luck and Critters 48, Prizes 48, Rebirth and Stars 48, Pets and Home 53, Learning 56, Crown 4. THINNEST NEXT: Machines, Combos, Luck and Critters, Prizes and Rebirth and Stars (48 each); leave Learning (56), Roots and Pets and Home (53) alone for a few batches. EPIC is still furthest behind its share (78 of 110): keep ending chains with an Epic link. The 6 Legendary, 1 Mythic and 1 Cosmic nodes left should be the last links of strong chains (not built in this run).
Plain numbers: Oil Reserve, Everlit Shafts and Mine That Never Rests are bigger numbers on a rule that exists (3 of 20). None of the 20 multiplies tickets. Bright Idea raises the combo, which the payout reads; the combo's top is unchanged.
Learning rule check: neither Learning chain shows an answer or changes a question; they only count answers the player gave (in a game, or in the practice deck).
Things found while reading, useful for the next run: games-idle.js is loaded AFTER the tree files (it is in the GAMES list), so a rule for the Mines must be a hook the Mines ask (A.minesBgFx, A.minesBgPaid), not a wrap made when the batch file loads; the Mines' cash outs go through the shell's grantTix, which does NOT count for challenges (only finish() does); a non-shell file can read and set the live profile with Arcade._rbP / _rbSet / _rbToast and ask Arcade._appState().admin; WLH.norm gives a save without pets its starter pet; dev-tests/prestige-batch2.js counted auto_bgh and auto_bgs by prefix and now names its own ids (1 to 3).
Not built, with the reason: Auto-open capsules every second (Capsule Factory opens 1,000 a round: too heavy every second on a school Chromebook); Keep Earning every 5 seconds (no rule to gain, and the shell's whitelist of beats would have to change); the Deep Mines' own cash outs (while the Mines are open) counting for challenges (grantTix is the pay path of every cabinet: not safe to change unattended); right answers counting as runs toward a machine's Mastery (there is no saved count of right answers per machine); a practice-deck question that pays tickets (Jonah's rule: practice pays nothing).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## 38f · STAGE C, batch 15 (the scheduled builder, Dec 19 ~16:17 UTC): 20 nodes, 499 built in all (477 new + 22 old). File: prestige-tree-batch15.js. Test: dev-tests/prestige-batch15.js (13)
Machines, Combos, Luck and Critters, Prizes and Rebirth and Stars were the thinnest boughs (48 each); four of them got a chain of five (Rebirth and Stars is next, see below). The code that decides each rule was read first: WLE.comboWarmMs with every wrapper on it (fx, crown, batches 5, 6), mastLv (prestige-tree-fx.js), comboN / W.comboNow and W.payout (prizes2.js) with Encore's wrapper (fx) and the Tour wrapper (batch 8), catchCritter with every hook it asks (economy.js), prestige-tree-find.js whole (waiting, due) with the line in W.mount that calls it and PEXTRA in the shell, rollCap / rollCap1, openCap and W.autoCapTick (prizes2.js) with every wrapper on WLP.rollCap (fx, batches 1, 4, 8, 12), W.doRebirth (what a Rebirth resets).
| chain (ids) | bough | grows from | key | rarities | rule |
|---|---|---|---|---|---|
| mach_seat1..5 Familiar Seat, Worn Buttons, Favorite Stool, Regular's Corner, Home Cabinet | Machines | mach_mast | mastWarm 1, 2, 3, 5, 10 | C U U R E | every Machine Mastery level of the machine played LAST (P.combo.g; the tree's own WLTreeFx.mastLv) keeps the combo warm that many more minutes (the outermost wrap on WLE.comboWarmMs, so the meter, the payout and every "is it warm" reader agree; only ever longer; the level is worked out at most once every 5 seconds for the same save) |
| combo_home1..5 Curtain Call, Second Bow, Return Engagement, Held Over, Sold-Out Run | Combos | combo_same | comboHome 3, 4, 5, 7, 99 | C U U R E | on the FAVORITE machine (P.ptFav) the same machine twice in a row GROWS a warm combo, as a different machine would, while the combo reads below 3 / 4 / 5 / 7 / its top; at the limit Encore holds it as before (the outermost wrap on WLP.payout: the older payout gets a copy whose combo has no machine, '~home', like Encore's '~encore', so the sums are the old code's; the saved combo is the payout's own {g, n, t}; the Tour list is kept and no tour step is added) |
| luck_post1..5 Dropped Parcel, Paw Post, Burrow Mail, Forest Post Office, Special Delivery | Luck and Critters | luck_back | critCap 1..5 | C U U R E | every 10th / 8th / 6th / 5th / 4th golden critter caught (P.critters, counted as always) leaves a free capsule (Basic; Deluxe from link 4) that waits at the Prize Counter, 10 waiting at most (economy.js catchCritter asks E.critCap(P), never in admin mode; the count is P.petFind.c, a key inside the pet's saved find, which is saved whole; WLTreeFind.due is wrapped: the pet's own find first, then the waiting capsules open through the Prize Counter's own free-capsule path with the usual reveal; in admin mode they wait) |
| prize_hot1..5 Lucky Find, Finder's Luck, Winning Streak, Hot Hand, Collector's Fever | Prizes | prize_fresh | capHot 1, 2, 3, 5, 8 | C U U R E | after a capsule gives a prize that is NEW to the player, the next 1 / 2 / 3 / 5 / 8 capsules roll twice and keep the rarer prize (the outermost wrap on WLP.rollCap; it only calls the roll it wrapped, so Common to Mythic as ever; never the Golden Capsule). The count of lucky capsules left lives in the open page only (per player name): it is not saved and ends when the arcade is closed |
Counts after this batch (built / planned): Common 116 / 130, Uncommon 143 / 178, Rare 89 / 105, Epic 82 / 110, Legendary 39 / 45, Mythic 4 / 5, Cosmic 0 / 1, Wilderland 4 / 4, old 22 / 22. 101 TO GO: Common 14, Uncommon 35, Rare 16, Epic 28, Legendary 6, Mythic 1, Cosmic 1.
New nodes per bough now: Roots 53, Automation 51, Machines 53, Combos 53, Luck and Critters 53, Prizes 53, Rebirth and Stars 48, Pets and Home 53, Learning 56, Crown 4. THINNEST NEXT: Rebirth and Stars (48), then Automation (51). EPIC is still furthest behind its share (82 of 110): keep ending chains with an Epic link (two Epic links where the rule can carry them). The 6 Legendary, 1 Mythic and 1 Cosmic nodes left should be the last links of strong chains (not built in this run).
Plain numbers: none of the 20 multiplies tickets or pays tickets. Familiar Seat is a rule with a number in it (minutes tied to Mastery); the other three chains are new rules.
Things found while reading, useful for the next run: a Rebirth resets tickets, cur, mult, exp, expUp, combo, saves, idle (grid, up, ore, hires), upg and snowLeg; every one of them except saves and snowLeg (Snow Kingdom: not ours) now has a keep-rule, so a new Rebirth and Stars chain should come from goals.js (the dailies, the Stamp Card), the Rebirth day streak (rbStr, not read this run) or the Rebirth pop-ups; P.petFind is {d, n} written whole by WLTreeFind.due (a key beside them must be put back by whoever wraps due, as batch 15 does); the Prize Counter opens free capsules one at a time 900 ms apart through openCap(c, true), which asks the live profile each time; openCap and W.autoCapTick hand WLP.rollCap a profile whose `prizes` already holds the capsules opened before it in the same round, so "new to you" is true inside a round of 1,000; toasts are shown one after another, so a test must wait for a toast instead of looking at once.
Not built, with the reason: Rebirth and Stars (as thin as the four boughs built): no rule was found in the time of this run that is not a keep-rule that already exists; the next run should start there (goals.js and rbStr). A golden critter you MISS leaving a treat (the miss is decided inside prestige-tree-fx.js by watching the critter's element: not read far enough); a combo that grows on the same machine on EVERY machine (it would make Encore and the whole "change machines" rule pointless: needs Jonah's word); a caught critter that opens its capsule at once (a reveal on top of a running game); capsules opened counting toward the favorite's Mastery (Auto-open opens 1,000 a round: Mastery would be full at once).
The five rarities above Wilderland: still no nodes (they wait for Jonah to confirm the prices).

## THE SCHEDULED BUILDER (Jonah, Dec 18 19:06 MT). Read this whole file first, then HANDOFF.md's last entries.
- ONE RUN = one batch of about 20 nodes (2 to 5 chains), each with a rule that works, wired where the rule is decided, and a dev-tests/prestige-batchN.js that checks the rule for real. New file prestige-tree-batchN.js, added to the list in "Wilderland Arcade.dc.html" right after the previous batch file. Record the batch here (the table above is the pattern) and update the counts line.
- RARITIES: fill what is short. Most new nodes must be Common and Uncommon; never go past a rarity's planned count; WLTree.planTotal() must stay 1,000,000. THE FIVE RARITIES ABOVE WILDERLAND now exist in RAR (37s; Jonah gave the names Dec 18, the builder chat chose the prices and counts, Jonah has NOT yet confirmed them): dark 150,000 x4, celestial 300,000 x3, indicridculum 750,000 x2, solid 2,000,000 x1, avenwood 4,000,000 x1 = 11 nodes, 9,000,000 stars. Each has `beyond:1`, is left out of WLTree.planTotal() (still 1,000,000) and is counted by WLTree.beyondTotal(); dev-tests/prestige-beyond.js checks this. DO NOT BUILD their 11 nodes in a scheduled run: they wait for Jonah to confirm the prices, and each must be a big rule-changing capstone at the end of a bough.
- RULES (the top of this file): old nodes untouched; P.ptree only gains keys; never refund, remove, reset or lower anything; no node multiplies ALL tickets; at most 1 new node in 6 is a plain number; capsules never give Cosmic or Wilderland; nothing touches Snow Kingdom, The Wilds, Sugar Siege, Monty's Mountains, Skyward or the Learn Arcade; Learning nodes never reveal an answer early or make a question easier; no emojis; every name different from every other node's name (dev-tests/prestige-find.js checks).
- READ THE CODE THAT DECIDES A RULE BEFORE WIRING A NODE INTO IT. If a rule cannot be wired safely in this run, leave it out and write the reason here.
- IDEAS NOT YET TAKEN (check each against the code first): the brief's unbuilt ideas listed under each bough above; a combo that survives one run on another machine; critters that stay on screen longer; a capsule that shows two prizes and you keep one (needs a reveal screen); pet nodes that share XP with the bench; a Rebirth that keeps part of expUp; Learning: a count of questions practised shown on the card.
- THICKEN THE THIN BOUGHS FIRST (Jonah): Automation (5), then Machines, Rebirth and Stars, Prizes, Learning.
- LOCK: add `PT IN PROGRESS: batch N since <UTC time>` as the LAST line of this file and push it (docs-only commit) before starting; if such a line is less than 100 minutes old, stop without changing anything. Remove the line in the build's commit.
- STOP when 600 nodes exist (the 11 nodes of the five rarities above Wilderland are extra and are not yours to build): write that in HANDOFF.md and change nothing.
PT IN PROGRESS: batch 16 since 2026-12-19T17:17Z
