# MORNING REPORT (overnight Mon Nov 30 → Tue Dec 1)

Scheduling: working. I wake myself every ~30 minutes and stop at 11 am Denver or when you write.

## Built and published
- **17x** · The Unmapped, Act III "Ashes and Ink" (was already built and passing when the overnight list arrived, so it shipped first).

- **17y** · Building Interiors part 1: walk into the Forge (enter/exit system, real-building levels for all 19 rooms, hold-E quick-open, reload inside, softer indoor music).
- **17z** · Building Interiors part 2: all 19 Camp Cocoa rooms and the keep (Throne Hall) can be walked into; Pantry, Training Yard and Snow Well get a small house from level 3.
- **18a** · Building Interiors part 3: workers in every building (talk to them), ledger board, payday at dusk, night shifts. Wages come only from each building's own till.
- **18b** · Building Interiors part 4: Shop and Inn in Pinecrest and Emberford, and the main hall of every captured outpost. Also fixed: fast travel while inside a building now puts you where you travelled.
- **18c** · Building Interiors part 5 (the feature is complete): hidden finds, real trophies, Archivist Pell, Infirmary beds, Mine lift, bunks, vault piles, Wren at the inns, cat, bell, Mau Mau's good shelf.
- **18d** · Snowball Arsenal part 1: engine, save migration, 6-slot belt (R / Z / tap), Snowball Codex (N), first 30 types in 3 families, Frostbite / FROZEN / SHATTER and armour break.
- **18e** · Snowball Arsenal part 2: 206 types in 21 families, with 20 more behaviour pieces (chain, seekers, mines, walls, healing, fetch, burn, echo, pull…).
- **18f** · Snowball Arsenal part 3: 15 upgrade tracks (25 levels each, Frost Crystals + snowflakes, before → after shown), milestones that change behaviour, mastery stars.
- **18g** · Snowball Arsenal part 4: enemy and boss drops, story unlocks, duplicates → grades (Common to Phoenix +12) with Fuse all and locks, the Snowball Workbench in Camp Cocoa with 32 recipes.
- **18h** · Snowball Arsenal part 5: enemy traits with icons and matching bonuses, pierce breaks shields, boss variety bonus counts snowball types, teammates throw from their own belts.
- **18i** · Snowball Arsenal part 6 (the feature is complete as scoped): Codex filters / sort / compare, belt presets, the Training dummy with traits and a damage breakdown, admin tools, balance table.

## Tests
- 17x: um-act3 18/18, unmapped 30/30, um-act1 23/23, um-act2 16/16, camp-layout 15, tutorial 17, keeps 22, guide-early 14, lick 11, fury 15, abyss 16, ability-aim 7. No failures.

- 17y: interiors 18/18, camp-layout 15, camp-clear 9, camp-dir 11, camp-full 6, tutorial 17, keeps 22, guide-early 14, lick 11, fury 15, abyss 16, ability-aim 7, forgemax 8, base12-migrate 15. No failures.
- Note: dev-tests/phases.js has one FLAKY check ("Reflect: charged throws bounce back"): it counts enemy projectiles and fails about 2 runs in 3. I measured the same rate on the build from before tonight's snowball work, so it is the test's timing, not a new bug. All its other checks pass every time.
- Note: dev-tests/massforge.js has 4 failing checks that were already failing BEFORE tonight (checked on the untouched code): the test expects old Forge prices. Not caused by tonight's work; I left it alone.
- 17z: interiors 21/21 (floods all 20 interiors at 4 levels = 120 floors), camp-layout 15, camp-clear 9, camp-dir 11, camp-full 6, tutorial 17, keeps 22, guide-early 14, lick 11, fury 15, abyss 16, ability-aim 7, forgemax 8, base12-migrate 15. No failures.
- 18a: interiors 28/28 (includes: your snowflakes, crystals and tickets are identical after 10 paydays) + the old set, see below.
- 18b: interiors 32/32, keeps 23/23 + the old set (see the commit).
- 18c: interiors 40/40, keeps 23 + the old set, no failures. Screenshots of all 20 interiors at two levels and two screen sizes are in dev-tests/art/int-*.png.
- 18d: balls 11/11 (old save migrates, Mega Boulder exactly 3× for 3 ammo on its old code, all 30 types throw, pieces work, belt, Codex, cap ≤ 260, reload, arcade untouched) + the old set.
- 18e: balls 12/12 (all 206 types throw; 24 behaviour pieces checked one by one) + the old set incl. phases.
- 18f: balls 17/17 (every type has 3-6 tracks and 2+ milestones; all 206 still throw with every track at 25) + the old set.
- 18g: balls 22/22 + camp tests (the new Workbench does not overlap anything) + the old set.
- 18h: balls 25/25 + phases, fury, abyss, lick, keeps, tutorial, ability-aim, guide-early, interiors.
- 18i: balls 30/30 + camp tests + the old set.

## Reverted
- Nothing.

## QUESTIONS FOR JONAH
1. Quill tutorial: you asked for it "after camp update". It is not on the overnight list, so it is waiting. Build it next after the overnight list? (Default: yes.)

2. Outside art: the Pantry (crates), Training Yard (targets) and Snow Well never look like buildings at any level. I gave each a small house with a door from level 3 (pantry shed, drill hall behind the targets, well house); below level 3 they look as before. Keep it? (Default: keep. Easy to change the level or the look.)
3. The Royal Guard Post is a tower at every level; I set it enterable from level 2. Change? (Default: level 2.)

4. Building takings are a made-up number ("snowpennies": 100 × level × workers bonus per day, +5% per visit) because there is no real per-building income to tie them to yet. Want takings tied to real activity (forging fees, cocoa sold, mine ore)? That would need new counters. (Default: keep the simple version.)

5. Village homes and a bakery: the villages only have a Shop, an Inn and a Quest board to interact with. Homes are just map tiles with no door spot, and there are no Frontier villages yet. Should I add door spots to a few homes (and a bakery) so they can be entered? (Default: not built; it is new content, not on tonight's list.)

6. Interiors, left out on purpose (each needs a decision or data I could not find safely): (a) the Armory mannequin wearing your REAL equipped gear with a PURE glow; (b) Maya, Leo, Ava and Sam actually resting in their bunks when not with you (the bunks have their name plates); (c) sitting in chairs. Want these next? (Default: after the overnight list.)
7. Wren the Frozen Bard did not exist in the game yet, so I drew a frosty-blue bard with a lute and a pointed hat and wrote three deadpan lines. Tell me if Wren should look or talk differently. (Default: keep.)

8. Snowball upgrades: the original six (incl. the Mega Boulder) have NO upgrade tracks, mastery or grades, because any upgrade would make the Mega Boulder even further ahead. Should the original six get tracks too? (Default: no; they stay exactly as they were.)

9. Snowball fusing lives in the new Snowball Workbench panel, not inside the gear Fusion Forge screen (that screen is built around gear slots). Same ladder and names, with Fuse all and favourite locks. Move it into the Forge screen? (Default: keep it at the Workbench.)
10. Snowballs come from: the Codex shop (first 8 families), enemy drops, boss kills, 32 recipes and 18 story unlocks. NOT hooked up yet: chests, side quests, keep captures, raid loot, Threat tier milestones, achievements, Act X. Want those too? (Default: add later; nothing is locked forever, drops cover every non-story type.)

11. THE MEGA BOULDER (you asked to be told): I did not touch it; a test checks it is still exactly 3× a snowball for 3 ammo on its old code. Where it stands now:
   - With NO upgrades it is still among the best single-target throws: 3.0 per throw. Only the 4-ammo heavies beat it per throw (Iceberg 4.2, Zenith 4.0, Abyssal Core 4.0), and per snowball spent it is 1.00 against 0.17-1.45 for the new types.
   - It does not get trait bonuses, and it cannot be upgraded. A new type with Harder 25, five mastery stars and a high grade does several times its damage, so late on the Mega Boulder falls BEHIND rather than beating everything.
   - Options: (a) leave it as the strong starter it is (default); (b) give the original six their own upgrade tracks, mastery and grades; (c) make the Mega Boulder count as a Heavy ball for traits (it already SHATTERS frozen enemies).
12. Not built from the Arsenal spec (each is a real chunk of work or a design call): boss phases that REQUIRE a specific snowball property, more than 6 belt slots, a touch wheel (phones tap the belt slots), per-family hit sounds (each family has its own pitch only), Pell's Ink Ball revealing Dumpling's camouflage, Firefighting balls inside the snow-fire melt rules, upgrades for the original six. Which of these do you want? (Default: none until you say.)

## What's next
- Ghost Players (offline parts only: code, database.rules.json, settings, admin, emulator tests; OFF on the live site). Then Snowball Arsenal, then Ghost Players (offline parts).
