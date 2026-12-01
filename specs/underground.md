NOTE (Dec 1): this file is in a public repo, so the exact phrase is written as [THE PHRASE] below. It is stored only as base64 (decode to read): SGF2ZSB5b3UgZXZlciBjaGVja2VkIGJlaGluZCB0aGUgdGhyb25lPw== · SHA-256: c738b537628dbe83a10e731c2e5c3b07f5868ae0f11c797dc250da09a56615f6. In the game it is compared by this hash and shown (decoded at run time) only from the 12th find on.

THE UNDERGROUND: a secret below the castle, found through the Totally Normal Guy, Bau Bau, an exact phrase, a throne cutscene and the SHADIEST DEALER, the ultimate endgame. Plus a SECRET 13th castle level, THE RADIANT FORT. Read HANDOFF.md, specs/interiors.md, specs/castle-inside.md and snow-palace.js first. Repo: PhoenixOfTheSpoon/wilderland-arcade (branch main). GIANT build: send me a short plan (parts + a sketch of the Underground's layers), then wait for my "go".

═══ 0. OTHER CHATS ARE WORKING IN THIS REPO ═══
- The castle interior is being built by other chats (snow-palace.js "Frostpine Palace", 19e, and the castle-inside plan in specs/castle-inside.md; also snow-decor.js). DON'T rewrite their files. Build all of this in NEW files (e.g. snow-underground.js, snow-underground-data.js, snow-dealer.js, snow-normalguy.js, snow-radiant.js) and hook in with as few lines as possible. List those lines in the plan.
- The Throne Room / throne is whichever one is live (snow-palace.js today). Ask its code for the throne position and the castle rooms that exist at each castle level; don't hard-code them.
- git pull before every commit, small commits, rebase on conflicts, re-run tests. Never force-push, never undo other chats' work. Add a line to HANDOFF.md so they know what you're doing.

═══ 1. THE TOTALLY NORMAL GUY (the trail of 12) ═══
- A new character standing in the corner of a castle room, trying very hard to look normal: hood, sunglasses indoors, a fake moustache that's slightly crooked, leaning on the wall, whistling. His name tag says "Totally Normal Guy". Custom art, house style (simple round character, dot eyes behind the glasses, deadpan), NOT the Shady Dude (snow-shady.js) and not the Shadiest Dealer.
- He hides in a DIFFERENT castle room for each castle level 1–12, always somewhere new: a corner, behind a pillar, inside a suit of armour, under a banquet table, on a bookshelf ladder, etc. Each level's room is one that exists at that level.
- Talk to him (E): a short deadpan line + "Find me again." Then he vanishes (poof of snow). He appears again in the NEXT hiding room once the castle reaches the next level. Each find counts once.
- His lines get more suspicious and more helpful each time: hints that something is under the castle, that the throne is "heavy for a reason", that Bau Bau "never looks behind things". At least one new line per find, funny and a bit creepy (deadpan comedy, no gore).
- Players who are ALREADY castle level 12 (like me) don't have to wait: he goes through all 12 rooms one after another, one find at a time.
- The 12th find (castle level 12, the 12th room): he leans in, "Pst… check behind Bau Bau's throne." Then, slowly and exactly: "Ask him: [THE PHRASE]" The exact phrase is also written in the player's journal (J) under "Things the Totally Normal Guy said".
- Progress saved (W.ug.guy = finds 0–12), never lost, works after a reload.

═══ 2. TALKING TO BAU BAU (key 4) ═══
- New: walking up to Lord Emperor Bau Bau and pressing 4 (touch: a "Talk" button) opens a TALK menu: 4–6 suggestions to say to him, e.g. "How's the kingdom?", "Want a snack?", "Tell me about Mau Mau", "Any royal orders?", and ONE BLANK option.
- Each normal suggestion gets a short deadpan Bau Bau reply (several variations, so it's fun even without the secret).
- The blank option: tapping it turns it into a "Type here…" text box (on phones it opens the on-screen keyboard; max 60 characters). Enter sends it.
- If the typed text is EXACTLY "[THE PHRASE]" (ignore only spaces at the start/end; everything else must match, capital H and the question mark included) AND the Totally Normal Guy has been found 12 times AND the castle is level 12: Bau Bau answers "No..." and the cutscene starts (section 3).
- Anything else typed: Bau Bau gives a random deadpan reply ("Hm.", "The Emperor has heard you. The Emperor is unmoved.", "…Is that a snack?"). If the phrase is exact but the guy isn't found 12 times yet or the castle isn't 12: "No... why would I?" and nothing happens.
- SCHOOL SAFETY: typed text is NEVER saved, logged, sent online or shown to anyone else. It's only compared, then thrown away. Typed words are never repeated back.
- Bau Bau's existing rules for where he is still apply. If he's travelling in your party, the Talk menu works wherever he is, and for the cutscene he walks back to his throne first.
- Make sure 4 isn't used for anything else in the Kingdom (check every key handler) and add it to the controls overlay / key hints.

═══ 3. THE THRONE CUTSCENE ═══
- A real cutscene, house style, pose-to-pose with holds, blinks, deadpan comedic timing, depth-of-field blur on the foreground:
  1. Bau Bau: "No..." A long pause. He slowly turns his head to look at the throne. Another pause.
  2. He tries to push the throne. It doesn't move. He tries again. Royal Guard Mau Mau walks in, sizes it up, and helps: "SHIELD BELLY!" The throne slides with a heavy stone scrape (synthesized sound, screen shake not in Reduce motion).
  3. Dust settles. A dark staircase going down. Cold air, a faint flicker of candle light far below, a distant shuffle of cards.
  4. Bau Bau stares down. "...I have ruled here for years." Mau Mau: "Snacks down there, maybe?"
  5. The camera slowly pans down the stairs and fades.
- Skippable after the first time. After it, the throne stays moved (a small rope barrier + "To the Underground" stairs prompt). Bau Bau sometimes peeks down the stairs nervously.
- Lore exact: Bau Bau is a TABBY, Mau Mau is the chubby orange tabby. No emojis.

═══ 4. THE SHADIEST DEALER: THE ULTIMATE ENDGAME ═══
- At the bottom of the stairs: the first Underground room, a hidden gambling den lit by candles. The SHADIEST DEALER: shadier than the Shady Dude, completely insane, talks too fast, laughs at nothing, shuffles cards that aren't there, has too many coats. Original character (custom art, house style, no emojis). He knew about this place long before Bau Bau did; his identity is a mystery to reveal later (propose ideas, don't decide; it must NOT be Chao Chao, Minccino, Little Mow or any existing character).
- He is THE endgame hub. Everything hard, deep and secret goes through him:
  - CHALLENGES:
    - CONTRACTS: pick a boss or area + stack MODIFIERS for bigger rewards: no healing, one heart, double speed, ×10 / ×100 boss HP, no teammates, no gear, only one snowball type, darkness, mirror (bosses copy your moves), time limit, Fury starts maxed.
    - THE GAUNTLETS: boss rushes (every story boss in a row, every raid boss in a row, the Gecko God Ascended at the end), with leaderboards.
    - THE DEALER'S WAGERS: bet Frost Crystals/snowflakes that you can beat a challenge; win = big payout, lose = you lose the bet. In-game currency only, never real money, never tickets, with a clear max bet (propose it) and a "nope" button. Show the exact odds/terms up front.
    - DAILY and WEEKLY "deals" with rotating rules; the weekly one has a leaderboard.
    - His own boss fight, unlocked after enough contracts: THE DEALER'S TABLE (card-themed attacks, every phase different with its own stagger method).
  - QUESTS: a long chain of Dealer quests that send you exploring every layer of the Underground (find things, map places, bring him strange items, settle "debts" with odd NPCs in the Sunken Market, open sealed doors). Some quests he gives are lies or traps (deadpan, never mean-spirited); the journal marks them once you find out.
  - EXPLORING: he sells maps, keys and rumours that open the deeper layers (section 5), and he knows more than he says.
- Normal challenges follow my boss rules (telegraphs ≥ 0.6 s, safe gaps, 2 s breathers, projectile cap, every phase different, variety bonus, no hit over 40% of max hearts). A contract may switch the 40% cap off ONLY if the player picks a modifier clearly labelled "NO CAP", like the Abyssal Descent.
- REWARDS: his own currency (Shady Chips) for his shop: titles, cosmetics, outfits, trails, Underground-only snowball types (via the Snowball Arsenal), pets/mounts, decorations for the castle. Do NOT add a new gear grade above PURE. Rewards scale with the modifiers.
- He reacts to everything: wins, losses, the player's titles, the Gecko God, the Totally Normal Guy ("Him? Never seen him. Who?").

═══ 5. BENEATH THE CASTLE THERE IS SO MUCH MORE ═══
- The Underground is HUGE, many layers going down, each its own look, enemies, music (original, area music always plays) and secrets:
  - the Dealer's Den;
  - the Undercroft (old cellars, the castle's forgotten storerooms);
  - the Frozen Catacombs (puzzles, traps, spirits; dark and sad but no gore);
  - the Sunken Market (more odd NPCs, side quests, trades);
  - the Echo Mines;
  - the Lightless Lake (a boat crossing);
  - the Vault of Forgotten Kings (who ruled here before Bau Bau?);
  - at the very bottom a sealed door with a mystery left for a later update (a tease only, nothing that contradicts the story).
- Each layer opens by doing things in the one above (Dealer contracts, his quests, puzzles, finding things). Waystones down there for fast travel back. A map (M) for the Underground with layers.
- Side quests down there, collectibles, lore notes, and a few things that tie back to the Totally Normal Guy.
- Story tone: can be dark and sad, never gory. Keep all existing lore exact. The Underground's history is NEW lore. Put your proposal in the plan for me to approve before writing it.

═══ 6. SECRET 13TH CASTLE LEVEL: THE RADIANT FORT ═══
- The castle's normal max is level 12 ("Wilderland Winter Kingdom"). There's a SECRET level 13: THE RADIANT FORT. It can't be bought with Frost Crystals or snowflakes and doesn't show anywhere (castle panel, guide, upgrade lists) until it's unlocked. Before that, level 12 still says 12/12.
- The ONLY way to get it: a DEAL with the Shadiest Dealer. Once you've proven yourself (e.g. finished his main quest chain, beaten the Dealer's Table, explored every open Underground layer; propose the exact requirements), he offers "THE DEAL": a huge, clearly shown price in Frost Crystals + snowflakes + Shady Chips + one rare item, with his terms written out (deadpan, a little scary, but no hidden catch that takes away anything the player owns). Accept → he laughs way too long → a cutscene: light bursts up through the Underground, through the stairs behind the throne, and the whole castle transforms.
- The Radiant Fort, outside: the castle rebuilt in radiant gold-white crystal and warm light: tall glowing towers, light beams into the sky at night, shimmering banners, a crown of light over the keep. House style still (bold outlines, flat colours, one light source); the glow is the 1–2 strong accents.
- Inside: every castle room gets a radiant version, new Radiant wings/rooms (propose them), and a Radiant Throne for Bau Bau. Bau Bau and Mau Mau react (Bau Bau: deadpan, secretly delighted; Mau Mau: asks if the light is edible).
- Perks: a castle-level-13 bonus in line with the jump from 11 → 12 (propose the numbers; don't break my fixed numbers or the balance), a title "Lord of the Radiant Fort", a unique outfit/trail, a castle name tag "The Radiant Fort · Lv 13".
- The Totally Normal Guy shows up one last time in the Radiant Fort with one final line (no identity reveal).
- Save: the castle level becomes 13 and survives reloads. Old saves are never affected. If the castle later goes past 12 by the normal upgrade path (the level-111 plan), the Radiant Fort stays a separate secret tier; explain in the plan how they'd fit together.

═══ 7. MY RULES (always) ═══
- NEVER reset or delete progress. Old saves load. Everything saves and survives a reload (including mid-Underground).
- Snow Kingdom upgrades cost Frost Crystals; no real money, no ads. Golden Stars rules unchanged.
- My numbers unchanged: knockout rule (back at 50% hearts, boss refills to the top of its phase), Fury up to ×2.5, Threat tiers, Forge Max, Abyssal Descent, group raids, Arena.
- No emojis for characters/pets/enemies/bosses; custom art in house style:
  - bold even black outlines with rounded ends;
  - flat muted warm colours, 1–2 accents;
  - one light source + one flat shade;
  - dot eyes, noodle limbs, deadpan.
- Must run on phones and school Chromebooks: pre-rendered caches, only the current layer drawn, people/effects caps, Low effects.
- Each game only its own admin controls.

═══ 8. KEEP THE SECRET ═══
- What's New: do NOT show any of this in the update. The ONLY player-facing update note is exactly: "Someone is waiting in the castle." (a NEW What's New entry with that text and nothing else: no Underground, no throne, no phrase, no Dealer, no Radiant Fort).
- Nothing about it in help screens, the guide, the castle panel or the achievements list before it's found: hidden achievements show "???"; the Radiant Fort stays invisible until unlocked.
- The exact phrase only appears in-game from the Totally Normal Guy's 12th find (and the journal after that). Don't put it in plain text in the repo's player-facing strings any earlier; comparing a hash is fine.

═══ 9. ADMIN & TESTS ═══
- Snow Kingdom admin only:
  - set Totally Normal Guy finds 0–12;
  - teleport to his current room;
  - force the cutscene / reset the throne (testing only);
  - unlock any Underground layer;
  - give Shady Chips;
  - start any contract with any modifiers;
  - Dealer boss phase jump;
  - offer THE DEAL now / preview the Radiant Fort (temporary, doesn't change the save) / unlock it for real;
  - show a hidden-room / door / station overlap view.
- dev-tests/underground.js:
  - the guy appears once per castle level in 12 different rooms, and the catch-up works for level-12 saves;
  - 4 opens Talk only near Bau Bau, and 4 clashes with nothing;
  - the blank option becomes a text box (desktop + phone);
  - the exact phrase works only with 12 finds + level 12; near-misses (all lower case, or missing the question mark) don't;
  - typed text is never saved or sent (check storage + network);
  - the cutscene plays, saves, is skippable later, and the throne stays moved after reload;
  - the Dealer's challenges follow the boss rules (NO CAP only when picked);
  - wagers never touch tickets or real money and respect the max bet;
  - every Underground layer is reachable after unlocking;
  - the Radiant Fort is invisible before the deal, unlocks only through it, becomes castle level 13, and stays 13 after reload;
  - What's New shows only "Someone is waiting in the castle.";
  - old saves load untouched;
  - fps OK at 1366×768;
  - screenshots in dev-tests/art/ug-*.png and radiant-*.png.
- Run the old tests (interiors, palace, camp tests, tutorial, keeps, fury, abyss, phases, lick, balls, geckogod-ascended).
- Update HANDOFF.md. Full spec in specs/underground.md (a repo file is fine, but every in-game text keeps the secret).

Plan (short): e.g. 1 the Totally Normal Guy trail + journal → 2 Bau Bau Talk menu (4) + text box + phrase check → 3 the throne cutscene + stairs → 4 the Dealer's Den + contracts + Shady Chips shop → 5 gauntlets, wagers, dailies/weeklies, leaderboards → 6 the Dealer's quests + the deeper layers in batches → 7 the Dealer's Table boss → 8 THE DEAL + the Radiant Fort (outside, inside, perks) → 9 tests + screenshots. Then wait for my "go" (and my OK on the Underground lore, the max bet, THE DEAL's requirements and price, and the level-13 perks).