(Spec from the user, Nov 30 1:57 pm — PART 1 (Q follows auto-target) DONE in 17b; PART 2 GHOST PLAYERS: plan sent, waiting for "go"; see HANDOFF)
TWO UPDATES for the SNOW KINGDOM + ARCADE. Read HANDOFF.md first. Do PART 1 right away (small fix, publish it). PART 2 is a big build: send me a short plan first and wait for my "go".

═══ PART 1: Q (CLASS ABILITY) WORKS WITH AUTO-TARGET ═══
Bug: with auto-target on (T), Q / the touch ability button still aims at the mouse. useAbility() in snow-world.js uses toWorld(aim) for its target, but the throw button already uses W.autoT ? autoAim() : ...
Fix:
- When auto-target is ON, every aimed ability (Q key AND the touch ⭐ button) aims at the same target auto-target would pick, following my O-panel order and tie-break (snow-targets.js), including the "always the closest monster" option.
- No target in range → aim where the player is facing, like the throw button.
- Auto-target OFF → aims at the mouse exactly as now.
- Check every other aimed action too (fire tools on L/Z, bombs, stick, Endless/raid/Abyss abilities, aerial throws while gliding) so they all follow the same rule.
- Test: dev-tests/ability-aim.js (Q with auto on hits the picked target for every class; off = mouse; touch button same). Add a What's New entry with a NEW title.

═══ PART 2: GHOST PLAYERS (see other players live, no effect on your game) ═══
GOAL: you can see other players who are online at the same time as see-through "ghosts", in the Snow Kingdom and on the arcade floor. Ghosts are only for looks and fun. They NEVER affect your game: no damage, no blocking, no stealing kills, no changing enemies, bosses, loot, quests, saves or leaderboards.

WHAT YOU SEE (Snow Kingdom)
- Other players near you show up as ghosts: their own character and outfit, drawn ~40% see-through with a pale blue-white tint, a soft shimmer and a faint trail. A small username tag above them (username only, never email or real name).
- They walk, roll, glide, throw and use abilities the way they actually do. Smooth movement (interpolate with a ~150 ms buffer, no teleport jitter; if they fast-travel, fade out and fade in).
- Their snowballs show up as see-through ghost snowballs. They pass through enemies, bosses, walls you built and you.
- If a ghost snowball passes through YOU: a small message only, e.g. "You were hit by a ghost snowball from Maya_K!" No damage, no knockback, no sound spam. Max one message every 5 s; extra hits stack into "×3". Nothing else happens.
- Enemies, bosses, auto-target, aim assist, team combos and teammates (Maya, Leo, Ava, Sam) all ignore ghosts completely. Ghosts don't collide with anything.
- Where ghosts show: the open world, Camp Cocoa and villages. In raids, saga realms, boss arenas, the Abyssal Descent and the Endless Dungeon, only show ghosts who are in the SAME place (same raid/floor/realm key); otherwise none.
- Show at most ~20 ghosts at once (the nearest ones). In Low effects mode, draw them simpler (no trail/shimmer).
- The minimap can show ghosts as small pale dots (setting).

WHAT YOU SEE (Arcade floor)
- A small live "Ghosts here" area: little see-through avatars of players online right now, each next to the game they're playing (e.g. a ghost floating by the game's card), and a count like "12 players online". Tapping one shows their username and what they're playing. No messages, no friend requests.
- (Snowball Showdown's ticket arcade modes don't show ghosts.)

SETTINGS & SAFETY (this is a school site)
- Settings: "Show ghosts" (on/off), "Let others see my ghost" (on/off), "Ghost hit messages" (on/off). Default all ON. Parent controls (Learn mode) can turn "Let others see my ghost" off and lock it.
- Only signed-in players are shown or can broadcast. Guests can SEE ghosts but are never shown.
- Banned or muted players (moderation.js) don't broadcast. Admin can hide any player's ghost instantly.
- No new way to talk: ghosts carry no text except the username.

TECH: FIREBASE REALTIME DATABASE (project arcade-14b1a)
- Use the Realtime Database (not Firestore) for ghost positions. Firestore's per-write cost is too high for this. Build the connection layer so the planned Multiplayer Arena + raid groups (specs/multiplayer.md) can reuse it later.
- I still have to create the database myself: tell me exactly what to click (location, locked mode) and exactly what to add to the Firebase config (databaseURL). Don't assume it exists. If it's missing, ghosts quietly stay off and the game works normally.
- Zones: split the world into areas (e.g. ~64×64-tile cells; raids/realms by their own key; arcade floor = one zone). Each player listens only to their own cell + the neighbours and moves listeners as they walk.
- Paths (short keys, rounded integers to keep data tiny):
  /ghosts/{zone}/{uid} = {u, x, y, f(facing), a(anim state), o(outfit/class), t}: sent ~4 times a second while moving, ~once every 3 s while standing still.
  /gthrow/{zone}/{uid} = {n(seq), x, y, ang, sp, k(ball type), t}: ONE node per player that gets overwritten on each throw (no push lists, nothing piles up). Receivers draw a ghost ball when n changes.
- onDisconnect().remove() for both. Remove yourself when you change zone, leave the Kingdom, or the tab is hidden.
- CONNECTION LIMIT: the free Spark plan allows only 100 open connections at once. Only connect while you're in the Kingdom or on the arcade floor AND the tab is visible; disconnect (goOffline) after 60 s hidden or idle; reconnect when back. If a connection is refused, quietly hide ghosts, show "Ghosts are busy right now" once, retry later. Never let it break the game.
- Keep download small (the Spark plan has a monthly download limit): only nearby zones, throttled updates, no history.
- database.rules.json in the repo (reviewed by my helper chat before I publish it, so don't tell me to publish without that):
  - reads: signed-in users only;
  - write /ghosts/{zone}/{uid} and /gthrow/{zone}/{uid} only when auth.uid == uid;
  - validate every field (types, number ranges, u ≤ 16 chars, zone key format, k from the known list), no extra fields;
  - rate limit with t (now-based: no faster than ~150 ms for ghosts, ~200 ms for throws);
  - deny everything else.
- Also add a tiny Firestore setting if needed for admin "hide this ghost" (or put it in RTDB /ghostHide/{uid}, admin-only write). Explain which in the plan.

PERFORMANCE & DEVICES
- Must run smoothly on school Chromebooks and phones: ghost sprites pre-rendered to a cache (draw the player sprite once at low alpha), ghost balls cheap and separate from the 260-ball cap (own cap ~40).
- No effect on saves; everything works after a reload.

ADMIN (Snow Kingdom admin + arcade admin, each only its own controls)
- Ghost stats (connected?, zone, ghosts seen, updates/sec, bytes/min), "spawn 10 test ghosts" (fake, local only), hide/unhide a player's ghost, a kill switch to turn ghosts off for everyone (one flag in Firestore or RTDB, admin-only).

TESTS
- dev-tests/ghosts.js (use the Firebase emulator for RTDB): ghosts appear/move/vanish on disconnect; ghost balls never damage you or hit enemies, only show the message (rate-limited, stacking); settings off = nothing sent/drawn; guests never broadcast; rules reject writing someone else's uid, bad fields, too-fast writes; game runs normally with the database missing. Run the old tests too.
- Add a What's New entry with a NEW title. Update HANDOFF.md and put the full spec in specs/ghosts.md.

Plan for PART 2 first (e.g. 1 RTDB setup + rules + connection layer, 2 Kingdom ghosts + ghost balls + hit message, 3 arcade floor ghosts, 4 settings/parent controls/admin/kill switch, 5 tests + performance), then wait for my "go".