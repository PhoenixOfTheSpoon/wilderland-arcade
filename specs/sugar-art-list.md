# SUGAR SIEGE art list (for the art tool)

Written Dec 18, 2026 for Jonah to hand to the tool that draws the art. It says what the game is, what is already drawn, and every picture that is still drawn by code, with the file name and size to use.

## What the game is
Sugar Siege is a tower defense seen from above. You are the Evil Sugar. An army of vegetables (the Broccoli Army) marches along a pale road toward your pink candy castle (the Sugar Keep). You build candy towers on marked spots beside the road. The whole world is candy and cake: pastel colours, bold dark outlines, flat shading, small dot eyes, cute and a little grumpy. No text, no logos, no real brands, no licensed characters, no gore.

One ground tile is 32 x 32 px on screen. An ordinary enemy is about 20 to 50 px, a boss about 45 to 85 px, a tower about 50 to 70 px.

## Already drawn (do not redo)
- All 8 big bosses: radish, cauli, beet, eggplant, pumpkin, cabbage, artichoke, king.
- All 16 mini-bosses: pea, corn, onion, leek, cucumber, potato, mushroom, zucchini, pepper, bean, garlic, turnip, parsnip, iceberg, asparagus, chard.
- 10 ordinary enemies: foot, celery, kale, spinach, lettuce, bomber, drill, avocado, shroom, mini.
- Dec 19 (build 38j, sugar-pics.js): all 12 ground tiles (section 1), all 8 ground objects (section 2), all 13 buildings in every look (section 3, 67 pictures), the Sugar Keep levels 1 to 5 (section 4) and the Carrot Caster (section 7) are drawn and IN THE GAME.
- STILL TO DRAW: troops (section 5), heroes (section 6), and new: the Sugar Keep levels 6 to 10 (sugar-keep-l6.png to sugar-keep-l10.png, same rules as section 4, each grander; from level 6 it has candy cannons on its walls, at 8 gold roofs, at 10 a crown). Until then levels 6 to 10 show the level 5 picture a little bigger.

## Rules for every animated character (these worked)
- Seen from the front and a little above, walking DOWN the picture (toward the viewer). The game turns the whole picture to face the way it walks.
- One PNG sheet per animation, transparent background, frames left to right then top to bottom, every frame the same size (512 px for bosses, 256 px for small characters), the figure centred on the middle of its frame.
- Animations: idle (4 frames), walk (8), attack (8), hurt (4), defeat (6); bosses also special (8).
- The figure must be THE SAME SIZE in every sheet. Several sets had one sheet drawn 5 to 25% smaller.
- Every animation starts on the standing pose.
- A JSON file with the frame size, columns, rows, frames, fps and loop for each animation.
- No "turn" sheet is needed: the game rotates every frame itself.

## 1. GROUND TILES (none drawn yet)
Each: 256 x 256 px PNG, seen straight from above, NO transparency, SEAMLESS on all four edges (it is repeated like wallpaper, so nothing may be cut at an edge and no object may sit in a corner). Calm and low contrast: towers, the road and enemies are drawn on top and must stay easy to see. No shadows from one side, no big single object.

| File | Used for | What it shows |
|---|---|---|
| sugar-meadow.png | the base ground everywhere | soft pale green or cream candy grass, a few tiny sugar flowers and sprinkles, very calm |
| sugar-grove.png | grove floor (Lollipop Trees grow here) | darker mint grass with fallen candy wrappers and small swirl shapes |
| sugar-caramel.png | caramel bog (slows walkers) | sticky golden-brown caramel with slow swirls and a few bubbles |
| sugar-snow.png | frosting snow | white frosting drifts with pale blue shading and tiny sugar crystals |
| sugar-gumdrop.png | gumdrop hills | low rounded pastel gumdrop bumps, sugar-dusted |
| sugar-river.png | chocolate river | flowing milk chocolate with lighter ripples, no banks (the game draws the banks) |
| sugar-sand.png | sprinkle sand | pale biscuit-crumb sand scattered with rainbow sprinkles |
| sugar-brambles.png | licorice brambles | tangled black and red licorice vines over dark ground |
| sugar-crystal.png | candy crystal ground | pink and blue rock-candy shards lying flat |
| sugar-water.png | plain river water | light blue syrup water with soft ripples, no banks |
| sugar-road.png | the army's road | pale worn cookie-crumb path, plain, lighter than the meadow |
| sugar-keepyard.png | the 3 x 3 yard under the castle | pink and white checkerboard candy paving |

## 2. GROUND OBJECTS (each stands on one tile; none drawn yet)
Each: 256 x 256 px PNG, TRANSPARENT background, seen from the front and a little above, standing on the bottom middle of the picture, one soft shadow under it.

| File | What it shows |
|---|---|
| sugar-rock.png | a rounded rock-candy boulder (blocks the way) |
| sugar-tree.png | a candy tree: striped trunk, round cotton-candy top |
| sugar-cliff.png | a block of layered cake cliff with frosting on top |
| sugar-stump.png | a cut candy-cane stump |
| sugar-rubble.png | a small heap of broken cookie and candy pieces |
| sugar-bridge.png | a short wafer-biscuit bridge seen from above, planks running left to right |
| sugar-field.png | a Broccoli Field (where enemies come from): a dark soil patch with rows of small broccoli, seen from above |
| sugar-buildspot.png | an empty building spot: a rounded dashed outline in dark pink on a pale pad, seen from above |

## 3. TOWERS AND BUILDINGS (13 kinds, all drawn by code today)
Each building has FIVE looks: level 1, level 2, level 3, and two (sometimes three) level-4 branches. A higher level is the same building, bigger and fancier: level 2 gets a cookie-stone base and trim, level 3 gets gold trim and candy-cane posts, each branch has its own clear look.

Each look: 256 x 256 px PNG, transparent, seen from the front and a little above (NOT turned by the game), standing on the bottom middle. File name: sugar-tower-KEY-LOOK.png, where LOOK is l1, l2, l3, a, b (and c where there are three branches). Example: sugar-tower-sprinkle-l1.png, sugar-tower-sprinkle-a.png.
Optional, for towers that shoot: a 4-frame sheet of the firing motion, 1024 x 256 px (4 frames of 256), named sugar-tower-KEY-LOOK-fire.png.

| KEY | Name | What it is and does | Branch a | Branch b | Branch c |
|---|---|---|---|---|---|
| sprinkle | Sprinkle Tower | a slim tower that fires fast sprinkle darts at one enemy | Rainbow Gatling: a spinning many-barrel sprinkle gun | Sniper Sprinkler: one very long barrel with a scope | |
| ginger | Gingerbread House | a gingerbread house with icing roof; it earns coins | Ginger Bank: a house with a vault door and coin stacks | Gingerbread Fortress: thick walls, battlements | |
| gumball | Gumball Cannon | a gumball machine turned into a cannon; slow, big splash | Jawbreaker Mortar: a fat short mortar with a huge jawbreaker | Gumball Gatling: three barrels | |
| syrup | Syrup Spout | a syrup jug on a stand pouring a sticky puddle that slows enemies | Frozen Syrup: icy blue, icicles | Hot Caramel: glowing orange, steaming | |
| rock | Rock Candy Spire | a tall pointed rock-candy crystal that fires beams | Prism Spire: a cluster of three rainbow crystals | Crystal Lance: one very tall sharp crystal | |
| bounce | Bouncy House | an inflatable bouncy castle; pulls enemies in and bounces them out | Mega Bouncer: bigger, with springs | Party Castle: balloons, streamers, candy flying | |
| gazebo | Safe Gazebo | a round candy garden gazebo; a safe ring for the hero | Grand Gazebo: much wider roof | Healing Gazebo: a glowing heart on top | |
| duck | Duck Pond | a small round pond with yellow rubber ducks; ducks come out to fight | Golden Duck Knights: ducks in helmets by the pond | Bath Duck Brigade: a pond crowded with small ducks | |
| palace | Gold Candy Palace | a golden candy palace for the duck army; pays coins | Royal Treasury: piles of chocolate coins | Duck Throne: a big throne with a crowned duck | |
| ltree | Lollipop Tree | a tall lollipop with a swirl top that swats enemies around it | Giant Swirl: a huge swirl top | Taffy Wrappers: draped in sticky wrappers | |
| taffy | Taffy Gate | a stretchy taffy gate across the road that enemies must chew through | Jawbreaker Wall: a wall of big jawbreakers | Thorny Taffy: taffy with sugar spikes | |
| melee | Melee Barracks | a candy barracks where sword fighters train | Deep-Fried Butter Champions: a greasy golden hall | Caramel Golems: a caramel cave | Peppermint Paladins: a red and white striped chapel |
| ranged | Ranged Barracks | a candy barracks with a shooting range on top | Cotton Candy Sorcerers: a tower in a pink cloud | Triple-Chocolate Cannoneers: chocolate cannons on the roof | Jellybean Jugglers: a bright circus tent |

## 4. THE SUGAR KEEP (the castle you defend)
Five looks, levels 1 to 5, each bigger: sugar-keep-l1.png to sugar-keep-l5.png. 512 x 512 px, transparent, front and a little above, standing on the bottom middle. Level 1 is a small pink candy castle with two pointed towers, a round window and an arched chocolate door. Level 5 is a grand candy palace with many towers and flags.

## 5. TROOPS (your own fighters; small animated characters, same rules as the enemies, 256 px frames)
| File set | What it is |
|---|---|
| sugar-troop-melee | a sugar-cube soldier with a candy-cane sword |
| sugar-troop-ranged | a marshmallow archer with a licorice bow |
| sugar-troop-duck | a yellow rubber duck soldier |
| sugar-troop-duckknight | a duck in a golden helmet |
| sugar-troop-butter | a big round deep-fried butter champion |
| sugar-troop-golem | a chunky caramel golem |
| sugar-troop-paladin | a peppermint knight, red and white |
| sugar-troop-sorcerer | a cotton-candy wizard |
| sugar-troop-cannoneer | a chocolate soldier carrying a small cannon |
| sugar-troop-juggler | a jellybean juggler |

## 6. HEROES (the character the player walks around; same rules, 256 px frames, sets named sugar-hero-KEY)
| KEY | Name | What it is |
|---|---|---|
| sorcerer | Sugar Sorcerer | a small wizard in a purple star hat with a candy wand |
| donut | Donut Lord | a proud frosted donut in a cape |
| knight | Knight of the Gumdrop Order | a gumdrop in shining armour with a sword and shield |
| guard | Royal Guard | a tall royal guard with a spear and a plumed helmet |

## 7. STILL MISSING FROM THE ENEMIES
- sugar-carrot: the Carrot Caster, an enemy that throws leaves from far away. Today it looks exactly like the Spinach Brute; it could be its own carrot wizard. Same rules as the other enemies.

## What to send
Zip files like the ones before: one folder per character with its sheets and JSON. For tiles and towers, a zip of the PNGs with exactly the file names above.
