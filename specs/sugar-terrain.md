# Sugar Siege: new terrain, the Lollipop Forest, secret level 23.5, tree towers and the Cake Tank
Brief: Jonah, Dec 10 (pasted "SUGAR SIEGE: NEW TERRAIN + THE LOLLIPOP FOREST"). Plan sent 12:00, "go" 12:04 with the answers below.

## Decisions (Jonah, Dec 10)
- The Lollipop Forest is a SECRET LEVEL 23.5. After you beat Last Lollipop (23), level 24 shows as locked with no reason given. A small, very suspicious button in the corner of the level list says "Not Sus don't press". It opens 23.5; beating 23.5 unlocks 24. Anyone who already reached or beat 24 keeps it (nothing resets). 23.5 has its own stars; LEVELS stays 24; finale and achievements unchanged.
- Balance kept as planned: caramel bog slows the hero and troops too (60%); sprinkle sand +40% enemy speed; gumdrop hills +20% tower range; licorice brambles 3 HP a second.
- Chocolate river swimmers: the small light ones (carrots, peas, radishes), at 40% speed.
- Forest regrowth: 1 stump in 4 grows back after each wave (seeded), never closing the last route and never under anyone.
- TREE TOWERS: both (a) any lollipop tree can become a build spot (a tower hidden in the canopy, +range) and (b) a new Lollipop Tree tower kind built on grove floor (swats with its swirl top, slows with sticky wrappers).
- CAKE TANK: one of a kind, buildable anywhere, one per run. It rolls along the road, has a huge frosting cannon (long range, splash), a sprinkle machine gun, and heals the keep (each slice served repairs it). Its card must say it is REALLY worthwhile. It is NOT bought with coins: it costs SUGAR CUBES, a new currency earned by finishing a BOUNTY LIST (kill the listed enemies).

## Terrain rules (speeds multiply into the enemy's existing slow; cost: grass = 1)
| tile | char | walking | path cost | build spots | tanks / Drill | floods | safe zone / bouncy |
|---|---|---|---|---|---|---|---|
| grove floor | 8 | enemies 80% | 2 | yes | as now | yes | yes / yes |
| caramel bog | 9 | everyone 60% (hero and troops too); under a burning enemy or a Hot Caramel puddle it is hard toffee for 20 s (full speed) | 3 | no | as now | no | yes / no |
| frosting snow | a | small enemies 75%, tracks (look only); frost towers next to it +25% slow | 1 | yes | as now | yes | yes / yes |
| gumdrop hill | b | enemies 75%; towers on it +20% range | 2 | yes | as now | no | yes / yes |
| chocolate river | c | swimmers 40%, others cannot cross | 6 swimmers, never others | no | cannot cross | is water | no / no |
| sprinkle sand | d | enemies 140% | 1 | yes | as now | yes | yes / yes |
| licorice brambles | e | enemies lose 3 HP/s; hero not hurt | 2 | no | as now | yes | yes / no |
| candy crystal | f | wall | never, everyone | no | cannot chew | no | no / no |
| stump | g | like grass | 1 | no | n/a | yes | yes / yes |
Every map: every spawn reaches the keep for every enemy kind (walkers and swimmers separately); no bridge blocked.

## Stages
1. Rules engine (sugar-terrain.js) and hooks in sugar-siege.js; tests.
2. The look (sugar-terrain-art.js, painted once to the ground canvas).
3. The Lollipop Forest (sugar-forest.js): groves, stumps, regrowth, canopy; tree towers.
4. The 24 levels get their terrain (layout version 3; runs in progress keep version 2).
5. Creative mode brushes.
6. Secret level 23.5 and the "Not Sus don't press" button.
7. Sugar Cubes, the bounty list and the Cake Tank.
