(Spec from the user, Nov 29 11:40 am — ART + ANIMATION OVERHAUL, new house style; supersedes the graphics half of Burning Winter part 8; see HANDOFF)
ART + ANIMATION OVERHAUL — NEW HOUSE STYLE (start with the Snow Kingdom, then the arcade) (publish to PhoenixOfTheSpoon/wilderland-arcade, bump BUILD)

Redraw the game in ONE consistent art style, described exactly below. Apply it to OUR OWN characters (Bau Bau, Mau Mau, Loki, Dumpling, Old Pip, Nell, Oswald, Little Mow, Minccino, Chao Chao, Maya, Leo, Ava, Sam, enemies, bosses).
- Don't copy any existing artist's characters.
- No real brand logos (no real soda labels, etc.).
Build it in parts (characters → props/buildings → terrain → UI/portraits/cutscenes → other games), publish and test after each part.

═══ THE STYLE ═══
LINES
- Bold, clean, solid black outlines of the SAME thickness everywhere (about 3 px at normal zoom, scaled with zoom), with rounded line caps and joins.
- Smooth vector-ink look: hand-drawn feeling but tidy. No sketchy strokes, no outline color changes, no gradients on outlines.
- Inner detail lines (wood grain, fur stripes, fabric folds, drawer edges) are thinner black lines, used sparingly.

COLOR
- Flat color fills. A muted, warm, slightly desaturated palette:
  - creamy tans and beiges, sage and olive greens, warm browns, soft slate greys and blue-greys;
  - snow is soft off-white with pale blue-grey shading, NEVER pure flat white everywhere.
- Only one or two strong accent colors per scene, used on the important thing: a red scarf, a gold crown, a glowing lantern, a quest item. Everything else stays calm.
- Each region keeps this palette family, shifted for mood: Ember Springs warmer, Ravenwatch cooler and darker, Mirrormere paler.

SHADING + LIGHT
- One clear light source per scene (sun, lantern, campfire, window).
- Shading is a single darker flat tone of the same color on the side away from the light: a simple crescent or block shape with a clean edge, no soft airbrush.
- A soft warm gradient is allowed only on light sources themselves (lamp shades, lantern glass, fire, glowing windows).
- Windows and glowing things: bright, near-white panes with dark frames.
- At night, warm light pools around lanterns and fires on the snow.

CHARACTERS (simple, round, deadpan)
- Very simple shapes:
  - big rounded heads;
  - two small SOLID black dot eyes set fairly far apart;
  - a tiny short flat line for a mouth (changes only slightly for emotion);
  - no nose lines;
  - shading as a grey/darker crescent on one side of the head.
- Limbs: thin, slightly bendy "noodle" lines with small rounded hands/paws and simple feet. Clothes are simple flat shapes (scarves, hats, shirts) with an outline and one shade.
- Animals keep their identity in this style:
  - Bau Bau and Mau Mau as round tabby cats with simple stripe lines (Mau Mau extra round, orange, Royal Guard helmet).
  - Loki a round golden retriever with floppy ears and a sorcerer's hat.
  - Old Pip a round penguin.
  - Dumpling a leopard gecko drawn SIDE VIEW lying flat (never standing): smooth long body, simple spots, a dot eye, a tiny flat mouth.
- Expressions are DEADPAN: most emotion comes from eyes (blinks, half-closed lids, a single sweat drop), head tilts and body poses, not big mouths. That's where the comedy comes from.

BACKGROUNDS + PROPS
- More detailed than the characters, still clean:
  - thick-outlined furniture, buildings, trees, rocks;
  - wood-grain lines on wood, plank lines on floors;
  - small "lived-in" marks (tiny scuff lines, little cracks, a few dust flecks) scattered lightly on walls and ground.
- In the world, a slight three-quarter top-down view with real perspective on buildings (you see the front and a bit of the roof/top), consistent across all buildings and props.
- Interiors and cutscenes use the same look: cozy rooms, lamps, armchairs, shelves, windows with curtains.

DEPTH
- In cutscenes and portraits, use depth of field: objects closest to the camera are slightly blurred and darker; the focus character is sharp; the background is crisp but calmer.
- In gameplay, a subtle darker band/vignette at the screen edges and soft shadows under characters and objects.

═══ ANIMATION ═══
- Pose-to-pose with HOLDS: characters hit a clear pose and hold it. Comedy comes from timing (a pause, a slow blink, a head turn toward the camera).
- Idle life:
  - every character breathes (a 1–2 px body bob every ~2 s);
  - blinks at random intervals (a 2-frame blink);
  - occasionally does a small idle action (Mau Mau sniffs for food, Loki's tail wags, Dumpling licks his eyeball).
- Movement: simple walk cycles with a small bounce; arms and legs swing as noodle lines; a little squash on landing and a little stretch on jumps.
- Attacks: a short anticipation pose (the wind-up, which also works as the boss "tell"), a fast action frame with a simple motion smear, then a recovery hold.
- Hits: a 1-frame white flash, a tiny knockback and a small screen shake (none in low-effects mode).
- Cutscenes:
  - slow camera pans and zooms; letterbox bars;
  - characters animate with blinks, head turns and simple mouth changes;
  - deadpan beats are allowed: a few seconds of a character just staring.
- UI animations: buttons gently squash when pressed; panels slide in with a small overshoot.

═══ TECH (must stay fast on school Chromebooks and phones) ═══
- Draw characters and props with canvas paths, but pre-render each sprite and pose into offscreen canvases (sprite caches) at load or on first use. Don't redraw complex paths every frame.
- Keep line thickness consistent when scaling (scale cached sprites per zoom level).
- Low-effects mode: no depth blur, fewer idle animations, no screen shake.
- No emojis anywhere for characters, pets, enemies or bosses; replace every remaining emoji character (including the fox) with art in this style.

═══ TEST ═══
- Side-by-side screenshots (before/after) for Camp Cocoa, a village, Ravenwatch Woods, a keep, a boss fight and a cutscene in the HANDOFF.
- Every character is recognizable in the new style.
- Outlines are the same thickness everywhere.
- The palette is muted, with one or two accents.
- Smooth on a phone and a Chromebook.
- Old saves are untouched.

ALWAYS:
- Never reset or delete progress.
- Keep the lore exact.
- No real money, no ads.
- Each game shows only its own admin controls.
- Must work on phones and school Chromebooks and save after a reload.