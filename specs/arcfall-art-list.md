# ARCFALL KINGDOM art prompt (for the art tool)

STATUS Dec 20 (build 38x): EVERYTHING on this list was drawn (arcfall-kingdom-complete-art.zip) and is in the game, packed into art/arcfall/*.webp. The touch-button icons and the hero's fall animation are packed but not used yet.

Written Dec 20, 2026 for Jonah to hand to the tool that draws the art. Today every picture in Arcfall Kingdom is drawn by code as simple shapes. This says what the game is and lists every picture it needs, with the file name and size to use.

## What the game is
Arcfall Kingdom is an open world action game seen from above (top-down 2D), inside the Wilderland Arcade. A small hero in a blue hood and red cape roams a bright storybook kingdom with a sword and a bow. The sword swings wide sweeping arcs: a quick arc on a tap, a full glowing spin when charged. The hero clears enemy camps, beats four wardens to win four crown shards, then opens the gate of the Hollow Keep and faces the Hollow King.

The kingdom has five regions and a keep:
- Greenmeadow: sunny home fields, flowers, a few trees.
- Whisperwood: thick dark green forest.
- Saltmarsh: grey-green wetland, reeds, shallow pools.
- Emberridge: warm orange-brown rock, dead trees, glowing cracks.
- Frostreach: snow, pale pines, ice.
- The Hollow Keep: a round grey stone fortress with purple and gold trim.

## Style for everything
Bright cartoon storybook look. Bold dark outlines (dark purple-black, not pure black), flat shading with one soft highlight, small dot eyes, chunky readable shapes that still read when drawn only 30 to 60 pixels tall. Friendly, a little heroic. No text, no logos, no real brands, no licensed characters, no blood or gore (beaten enemies just puff into sparkles). Keep the same outline weight and the same light direction (from the top left) in every picture so they all belong together.

On screen one ground tile is 40 x 40 px, the hero is about 30 px, an ordinary enemy 25 to 40 px, a warden about 60 px.

## Rules for every animated character
- Seen from the front and a little above, facing and walking DOWN the picture (toward the viewer). The game turns the whole picture to face the way the character moves or aims, so draw it only once, facing down.
- One PNG sheet per animation, transparent background, frames left to right then top to bottom, every frame the same size (256 px for the hero and ordinary enemies, 512 px for wardens and the king), the figure centred on the middle of its frame.
- The figure must be THE SAME SIZE in every sheet of its set.
- Every animation starts on the standing pose.
- No shadow on the ground (the game draws its own).
- A JSON file per character with the frame size, columns, rows, frames, fps and loop for each animation.
- One folder per character, named as below, holding its sheets and its JSON. Sheet names: NAME-idle.png, NAME-walk.png and so on.

## 1. THE HERO (folder arcfall-hero)
A small round hero: blue hood, red cape, tan face, holding a silver sword with a gold hilt in the right hand, a wooden bow on the back.

| Animation | Frames | What it shows |
|---|---|---|
| idle | 4 | standing, breathing, cape moving a little |
| walk | 8 | walking, cape swinging |
| slash | 6 | a fast wide sword sweep from the right side across to the left side, the body twisting with it |
| charge | 4 | sword held back, body crouched, a gold glow growing on the blade (loops) |
| spin | 8 | a full turn with the sword held out, one whole circle |
| draw | 4 | bow raised and string pulled back further each frame (the last frame is the full draw, which is held) |
| shoot | 3 | the string snaps forward, the bow drops back |
| dash | 4 | leaning far forward, cape straight out behind |
| hurt | 3 | flinching back |
| fall | 6 | dropping to the knees and sitting down dizzy (no injury shown) |

## 2. ORDINARY ENEMIES (each: idle 4, walk 8, attack 8, hurt 4, defeat 6; 256 px frames)
The attack animation must begin with a clear wind-up pose for the first 3 frames, because the player dodges by watching it. The defeat animation is a puff: the figure squashes, then turns into a cloud of sparkles.

| Folder | What it is | Its attack |
|---|---|---|
| arcfall-slime | a round green jelly slime with two dot eyes | hops forward and squashes |
| arcfall-wolf | a lean grey wolf seen from above, pointed ears and snout | crouches low, then lunges in a straight line |
| arcfall-bandit | a stocky bandit in a brown mask and hood with a short club | lifts the club back, then swings it across |
| arcfall-archer | a thin purple-cloaked archer with a short bow | raises the bow, draws, lets go |
| arcfall-wisp | a floating pale blue frost spirit, a glowing ball with a wispy tail and dot eyes | swells up brighter, then spits an ice orb |
| arcfall-golem | a square heavy stone golem with a glowing orange core | lifts both fists high, then slams the ground |

## 3. WARDENS AND THE KING (each: idle 4, walk 8, lunge 8, ring 8, slam 8, hurt 4, defeat 8; 512 px frames)
Each warden is a big crowned creature of its region. lunge = a wind-up then a charge straight ahead. ring = it rears up and bursts a ring of magic out in every direction. slam = both arms up, then down onto the ground.

| Folder | What it is |
|---|---|
| arcfall-warden-thorns | Warden of Thorns (Whisperwood): a huge mossy tree-stump beast wrapped in thorny vines, a crown of leaves |
| arcfall-warden-tides | Warden of Tides (Saltmarsh): a broad teal marsh crab-turtle with a shell of reeds and a crown of shells |
| arcfall-warden-cinders | Warden of Cinders (Emberridge): a hulking dark rock giant with glowing orange cracks and a crown of flame |
| arcfall-warden-rime | Warden of Rime (Frostreach): a tall pale blue ice bear-knight with icicle shoulders and a crown of ice |
| arcfall-king | The Hollow King: an empty suit of dark purple armour with a tall gold crown and a glowing violet light where the face should be |

## 4. EFFECTS (transparent PNG sheets, frames left to right)
| File | Frame size, frames | What it shows |
|---|---|---|
| arcfall-fx-slash.png | 256 px, 6 | a white crescent sword trail sweeping a wide arc, drawn as if the hero is at the middle of the left edge and swings toward the right; fading on the last frames |
| arcfall-fx-spin.png | 512 px, 8 | a full gold ring of sword light around the middle of the frame, growing and fading |
| arcfall-fx-arrow.png | 128 px, 1 | one arrow pointing right, pale shaft, steel tip, blue feathers |
| arcfall-fx-arrow-gold.png | 128 px, 1 | the same arrow glowing gold (a fully drawn shot) |
| arcfall-fx-orb-fire.png | 128 px, 4 | a small orange fire ball flickering |
| arcfall-fx-orb-ice.png | 128 px, 4 | a pale blue ice ball with sparkles |
| arcfall-fx-orb-magic.png | 128 px, 4 | a violet magic ball |
| arcfall-fx-puff.png | 256 px, 6 | a soft cloud of white and gold sparkles bursting and fading (used when an enemy is beaten) |
| arcfall-fx-slam.png | 512 px, 6 | a ring of dust and cracks spreading outward on the ground, seen from above |
| arcfall-fx-warn.png | 256 px, 4 | a soft red-orange warning glow ring pulsing (shown under an enemy about to attack) |

## 5. GROUND TILES
Each: 256 x 256 px PNG, seen straight from above, NO transparency, SEAMLESS on all four edges (it repeats like wallpaper: nothing cut off at an edge, no object in a corner). Calm and low contrast so the hero and enemies stay easy to see. No shadows from one side, no big single object.

| File | What it shows |
|---|---|
| arcfall-ground-meadow.png | bright green grass with a few tiny white, yellow and pink flowers |
| arcfall-ground-forest.png | darker green forest floor with fallen leaves and moss |
| arcfall-ground-marsh.png | grey-green wet ground with small reeds and damp patches |
| arcfall-ground-ember.png | warm orange-brown cracked rock with a few faint glowing lines |
| arcfall-ground-snow.png | white snow with pale blue shading and a few sparkles |
| arcfall-ground-water.png | deep blue water with soft ripples |
| arcfall-ground-shallows.png | light blue shallow water, the bottom showing through |
| arcfall-ground-path.png | a pale sandy dirt road, worn and plain |
| arcfall-ground-stone.png | grey stone paving slabs for the keep floor |

## 6. THINGS THAT STAND ON THE GROUND
Each: 256 x 256 px PNG, TRANSPARENT background, seen from the front and a little above, standing on the bottom middle of the picture, no shadow. These are not turned by the game.

| File | What it shows |
|---|---|
| arcfall-tree-meadow.png | a round leafy green tree |
| arcfall-tree-forest.png | a tall dark green tree with a thick crown |
| arcfall-tree-marsh.png | a drooping blue-green willow |
| arcfall-tree-ember.png | a bare dead tree, brown and twisted |
| arcfall-tree-snow.png | a pale pine with snow on its branches |
| arcfall-rock.png | a grey boulder |
| arcfall-rock-ember.png | a dark red-brown boulder with a glowing crack |
| arcfall-bush.png | a low green bush with pink berries (the sword can cut it) |
| arcfall-bush-snow.png | the same bush, frosted |
| arcfall-chest.png | a closed wooden treasure chest with gold bands |
| arcfall-shrine.png | a small grey stone shrine pillar with a glowing green orb on top |
| arcfall-camp.png | an enemy camp: a brown tent with a red flag on a pole |
| arcfall-camp-done.png | the same tent collapsed, the flag down |
| arcfall-wall.png | one block of the keep wall: grey stone, lighter on top, to be placed side by side |
| arcfall-gate.png | one block of the keep gate: dark purple iron bars with gold studs |

## 7. PICKUPS AND ICONS (each 128 x 128 px, transparent)
| File | What it shows |
|---|---|
| arcfall-coin.png | a gold coin |
| arcfall-heart.png | a red heart |
| arcfall-heart-empty.png | the same heart, dark and empty |
| arcfall-shard.png | a gold crown shard, a pointed piece of a crown |
| arcfall-icon-sword.png | a sword, for the sword upgrade and the touch button |
| arcfall-icon-arc.png | a curved sweep trail, for the wider arc upgrade |
| arcfall-icon-bow.png | a bow, for the bow upgrade and the touch button |
| arcfall-icon-quiver.png | a quiver of arrows |
| arcfall-icon-dash.png | a pair of speed lines with a boot |

## 8. TITLE PICTURE
arcfall-title.png, 1280 x 720 px, no text: the hero seen from behind on a hill, sword raised, cape blowing, looking over the five regions of the kingdom toward the dark round keep on the horizon.

## What to send back
Zip files: one zip of the character folders (hero, enemies, wardens, king), one zip of the effects, one of the ground tiles, one of the standing things, one of the pickups and icons with the title picture. Use exactly the file and folder names above.
