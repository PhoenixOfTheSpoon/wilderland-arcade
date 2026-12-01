ADMIN TOOLS + PERMANENT BANS: a banned player gets NO access at all, not even for a moment on reload. Read HANDOFF.md first. Send me a short plan, then wait for my "go". The firestore.rules changes come to my helper chat for review before I publish them.

THE PROBLEM
Kicks today are temporary and client-side only: the arcade renders from the local save first, and checkKick() (Wilderland Arcade.dc.html) only runs after sign-in finishes and config/control loads, so on every reload a kicked player gets a few seconds of access. Firestore still accepts their scores, chat, presence and username writes. They can also sign out and play as a guest. There are no permanent bans at all.

═══ 1. BANS (temporary AND permanent) ═══
- Ban record per player: /bans/{uid} = {until: time or 0 for PERMANENT, reason, by, at, email (lowercase, if known), username}. Only the admin can create/update/delete. The banned player can read ONLY their own record (so their game can show the screen). Nobody else can read it.
- Email bans: /banEmails/{email} (same fields), so a banned player making a new account with the same email is also banned. Admin-only write; readable only by a signed-in user whose verified token email matches.
- Keep the existing temporary kick (it's useful for "cool off for 10 min"), but make it go through the same gate below so it's also instant on reload.
- The admin account (jonah@wilderland.academy, verified, Google sign-in) can NEVER be banned or kicked (the tools refuse, and the rules too).

═══ 2. DENIED BEFORE ANYTHING LOADS (no brief access) ═══
- Boot gate: the arcade must NOT render the floor, any game, chat or the save until the access check is done. Show a plain "Checking…" screen (house style, no game content) while: auth state resolves → own ban record (+ email ban) is read → the kick list is read.
- Remember bans on the device: once a device sees a ban, store a ban marker (localStorage + IndexedDB) so the NEXT reload shows the ban screen instantly, before any network call. The marker is cleared only when the server says the ban is over or was lifted.
- Guest play on a device with a ban marker is also blocked (no "sign out and play as guest").
- Fail closed for marked devices: if the check can't reach the server, a device with a ban marker stays blocked. Unmarked devices may load normally after a short timeout (so a slow school network doesn't lock everyone out). Explain this choice in the plan.
- Ban screen: "You're banned from Wilderland Arcade" + reason + "until …" (or "permanently"), and a short line telling them to talk to their teacher. No buttons into the arcade, no chat, no music. Signing out from there is allowed (so a different, unbanned person can sign in on a shared Chromebook), but a marked device then still blocks guest play.
- A ban that arrives while someone is playing: within ~2 seconds every open tab closes the game and shows the ban screen (live listener on their own ban record), saving nothing new to leaderboards.

═══ 3. ENFORCED BY THE SERVER (firestore.rules) ═══
- Add a helper notBanned() = no /bans/{uid} with until == 0 or until > now, AND no /banEmails/{token email}. Require it on EVERY write a player can make: profiles, usernames, boards scores, chat + chatRate, reports, suggestions, presence, eventPlay, eventCodes claims, biz* collections, activity rows, and anything else in the file. Banned players can still read their own ban record and nothing they'd use to play.
- Realtime Database (ghosts, not live yet): the admin's ban tool also writes /ghostHide/{uid} so banned players can never broadcast.
- Start from the current repo firestore.rules (the fixed version that ALSO still needs publishing) and keep every existing protection. Add emulator tests to the rules test file: banned uid can't write anywhere; ban expires correctly; email ban catches a new account; banned user can read only their own ban; non-admin can't create/read/delete bans; admin can't be banned.

═══ 4. ADMIN TOOLS ═══
- Admin player card (search by username): uid, ticket/rebirth/stars from their usernames row, last seen (presence), recent activity rows, past adjustments/restore receipts, ban/kick history, and buttons: Kick (minutes), Ban (1 day / 7 days / 30 days / custom / PERMANENT) with a required reason, Unban, Mute chat, Hide from leaderboards, Restore best save, Set rebirths ≥.
- Banned players: their leaderboard rows hidden while banned (shown again if unbanned), their chat messages hidden.
- Bans list: everyone currently banned, sorted by newest, with time left, reason and Unban.
- Admin log: every admin action (kick, ban, unban, mute, reset, adjust, restore, hide) written to an admin-only /adminLog collection with who/what/when/why. Viewer in the admin panel.
- Confirm dialogs on Ban PERMANENT and on anything that resets a player.
- All admin buttons stay admin-only in the UI AND in the rules.

═══ TESTS ═══
- dev-tests/bans.js (browser + emulator): a banned player reloading 20 times NEVER sees the floor, a game, chat or their save (check the DOM on every frame of load, not just at the end); a ban landing mid-game closes it within ~2 s; signing out on a marked device can't start guest play; a temp ban ends on time and the marker clears; unban works live; the admin is never blocked; a slow network doesn't lock out unmarked players.
- Run the old tests (save/restore, adjust, chat, leaderboard, ghosts, tutorial, interiors).
- What's New: nothing for players (silent). Update HANDOFF.md and SECURITY.md.
- Tell me exactly what to publish (firestore.rules), and in what order, AFTER my helper chat reviews it.

Plan first, then wait for my "go".