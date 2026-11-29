(Spec from the user, Nov 29 11:42 am — DUMPLING'S EYE LICK, full animation + sound. User: 'most important' → do it right after shipping Frontier Part 1)
DUMPLING'S EYE LICK — FULL ANIMATION + SOUND SPEC (Snow Kingdom; publish to PhoenixOfTheSpoon/wilderland-arcade, bump BUILD)

Dumpling's eyeball lick is his signature move: in idle, cutscenes, boss tells, the camouflage clue sound and Act X. Make it one shared, polished animation used everywhere, in the new house art style (bold even black outlines, flat muted colors, one-tone shading, deadpan timing).

═══ 1. THE LOOK ═══
- Dumpling is a leopard gecko, the "Little King": always drawn SIDE VIEW, lying flat like a real gecko, never standing.
  - The lick happens with his head in profile, facing left or right.
- His eye for licking: a slightly larger dot eye than other characters (so the lick reads), solid black with a tiny white highlight in the upper corner.
- Real leopard geckos have eyelids and blink, so he also blinks normally with his lids. The lick is NOT a blink replacement: it's his smug little habit.
- TONGUE:
  - short, thick and fleshy with a rounded blunt tip (a leopard gecko's tongue, not a snake's fork);
  - flat soft pink with one darker pink shade on the underside;
  - a thin darker center line down the middle;
  - the same bold black outline as everything else.
- WET SHEEN: after a lick, a small extra white highlight crescent on the eye that fades out.
- Cute-gross, not gross: no drool puddles, no dripping strings. At most one tiny sparkle.

═══ 2. THE STANDARD LICK (about 0.9 s), FRAME BY FRAME ═══
1. ANTICIPATION (0.00–0.15 s): his head tilts up about 5°; the front corner of the mouth opens a crack; a tiny pause.
2. TONGUE OUT (0.15–0.30 s): the tongue pushes out of the front of the mouth and curls upward around the tip of his snout. Squash it a little as it leaves the mouth, stretch it as it reaches.
3. THE SWIPE (0.30–0.55 s):
   - the tongue sweeps in one smooth arc over the eye, from lower-front to upper-back;
   - the eye squashes vertically by about 20% as the tongue passes, then pops back;
   - his head follows the swipe slightly.
4. RETRACT (0.55–0.65 s): the tongue snaps back into the mouth fast (2–3 frames, a small motion smear); the mouth closes.
5. HOLD (0.65–0.90 s+): deadpan stare. The wet sheen highlight sits on the eye, then fades over 0.5 s. A single tiny sparkle can pop next to the eye.
- Use a smooth curve for the tongue (a bezier path), not stiff straight segments.
- Pre-render every frame into the sprite cache (both facing directions, every size used) so it costs nothing at runtime.

═══ 3. VARIANTS ═══
- QUICK LICK (0.5 s): a faster version for idle.
- SLOW SAVOR (1.6 s): after eating ("…Crunchy." in Act X, after a big hit, after a win). The tongue lingers over the eye, his eyes half-close with satisfaction, and a longer hold at the end.
- DOUBLE LICK (1.3 s): two quick licks, then a smug stare at the camera. Used when he taunts.
- MENACING LICK (boss tell): a slow lick while his eye stays locked on the player, then a short hold. Used as the wind-up before his big attacks:
  - it must last at least 0.6 s (the boss tell rule);
  - always means the same type of attack within a phase, so players learn it.
- GIANT LICK (Act X, enormous Dumpling): the same animation at huge scale, slower (×1.5), with a deep sound. Snow puffs blow off nearby hills when his tongue passes, and a small screen shake (none in low-effects mode).
- PORTRAIT LICK: in dialogue portraits, a close-up version of the standard lick with the same timing, used on his smug lines.

═══ 4. WHEN HE LICKS ═══
- Idle: a quick lick every 6–15 s at random, plus a slow savor about once a minute. Never in the middle of another animation.
- Cutscenes: only where the script calls for it (mark it in the script as [lick], [savor], [double], [menace]).
- Boss fights: the menacing lick as an attack tell (see above), and a double lick when he lands a knockout on the player.
- Camouflage phase: while invisible, play the lick SOUND (no visuals except a faint shimmer at his location) every 3–5 s. The sound comes from his real position (louder and panned toward him) so players can find him.

═══ 5. THE SOUND ═══
- Synthesized (Web Audio), no files: a short wet "shlrrp" (filtered noise with a quick rising-then-falling filter sweep, ~0.25 s), then a tiny soft "pop" on retract.
- Variants:
  - quick lick: shorter and higher;
  - slow savor: longer, with a contented "mm" hum after;
  - menacing lick: lower, slower, slightly louder;
  - giant lick: very low, with a rumble.
- Stereo panning and volume by distance from the player. Respects the Sound Effects volume slider and mute.

═══ 6. CONSISTENCY ═══
- Every place Dumpling appears (all saga fights, fake fights, godlike forms in their own colors, the Gecko God form adapted to its look, statues stay still, Act X, side-story cameos, Dumpling's minions DON'T lick: it's his thing) uses this shared animation, not separate versions.
- Admin (Snow Kingdom only): a "Dumpling lick test" panel to play every variant at any size and direction, with and without sound.

═══ TEST ═══
- Every variant plays smoothly at 60 fps on a school Chromebook and a phone.
- The tongue is a thick, rounded, pink gecko tongue with a black outline.
- The eye squash and wet sheen show.
- Boss lick tells are at least 0.6 s and consistent.
- The camouflage lick sound points to his real position.
- Low-effects mode removes the shake.
- Nothing about saves changes.

ALWAYS:
- Never reset or delete progress.
- No emojis for characters or bosses; custom art only.
- Keep the lore exact.
- No real money, no ads.
- Each game shows only its own admin controls.