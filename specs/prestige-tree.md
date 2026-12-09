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
