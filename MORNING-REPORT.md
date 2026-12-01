# MORNING REPORT (overnight Mon Nov 30 → Tue Dec 1)

Scheduling: working. I wake myself every ~30 minutes and stop at 11 am Denver or when you write.

## Built and published
- **17x** · The Unmapped, Act III "Ashes and Ink" (was already built and passing when the overnight list arrived, so it shipped first).

- **17y** · Building Interiors part 1: walk into the Forge (enter/exit system, real-building levels for all 19 rooms, hold-E quick-open, reload inside, softer indoor music).
- **17z** · Building Interiors part 2: all 19 Camp Cocoa rooms and the keep (Throne Hall) can be walked into; Pantry, Training Yard and Snow Well get a small house from level 3.

## Tests
- 17x: um-act3 18/18, unmapped 30/30, um-act1 23/23, um-act2 16/16, camp-layout 15, tutorial 17, keeps 22, guide-early 14, lick 11, fury 15, abyss 16, ability-aim 7. No failures.

- 17y: interiors 18/18, camp-layout 15, camp-clear 9, camp-dir 11, camp-full 6, tutorial 17, keeps 22, guide-early 14, lick 11, fury 15, abyss 16, ability-aim 7, forgemax 8, base12-migrate 15. No failures.
- Note: dev-tests/massforge.js has 4 failing checks that were already failing BEFORE tonight (checked on the untouched code): the test expects old Forge prices. Not caused by tonight's work; I left it alone.
- 17z: interiors 21/21 (floods all 20 interiors at 4 levels = 120 floors), camp-layout 15, camp-clear 9, camp-dir 11, camp-full 6, tutorial 17, keeps 22, guide-early 14, lick 11, fury 15, abyss 16, ability-aim 7, forgemax 8, base12-migrate 15. No failures.

## Reverted
- Nothing.

## QUESTIONS FOR JONAH
1. Quill tutorial: you asked for it "after camp update". It is not on the overnight list, so it is waiting. Build it next after the overnight list? (Default: yes.)

2. Outside art: the Pantry (crates), Training Yard (targets) and Snow Well never look like buildings at any level. I gave each a small house with a door from level 3 (pantry shed, drill hall behind the targets, well house); below level 3 they look as before. Keep it? (Default: keep. Easy to change the level or the look.)
3. The Royal Guard Post is a tower at every level; I set it enterable from level 2. Change? (Default: level 2.)

## What's next
- Building Interiors part 3 (workers, wages from the building's own takings, ledger, payday), then 4 (villages, captured outposts), then 5 (extras + full tests).
