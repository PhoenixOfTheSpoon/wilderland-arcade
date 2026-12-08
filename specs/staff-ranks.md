# STAFF RANKS: plan, permissions, rules diff (Dec 8)

Jonah's brief: a staff ladder; hire, fire, promote, demote from an admin panel; permissions by rank enforced in firestore.rules; no self-grants; plan first.
Then, the same afternoon: "please ASAP admin update cause I have a 15-20 minute event tomorrow morning and I need moderators and helpers".

So this was split in two. STAGE 1 is built (build 27a) because it needs NO new database rules. STAGE 2 is only written down here and waits for "go" and for Jonah to publish rules.

## 1. The ladder (lowest to highest)
| Line | Ranks |
|---|---|
| Helpers | Trial Helper, Jr. Helper, Helper, Sr. Helper, Head Helper |
| Moderators | Trial Mod, Jr. Mod, Mod, Sr. Mod, Head Moderator |
| Admin line | Head Admin, Manager |
| Owner | Jonah (above the ladder, never on the list) |

Promote and demote move one step along that single order (Head Helper's next step up is Trial Mod). The owner can also set any rank directly.
QUESTION: the "small time ranks" are not named. Ideas only, not built: Event Helper (for one event, ends by itself), Builder, Tester, Guide. Which do you want, and where do they sit?

## 2. Permissions (PROPOSALS, flagged)
| Rank | Stage 1 (live now) | Stage 2 (needs the rules below) |
|---|---|---|
| Trial and Jr. (both lines) | Flag a chat message to the owner with a preset reason | nothing more (flag only; they do not read reports) |
| Helper, Sr. Helper, Mod, Sr. Mod | same | + mute for 10 minutes, 1 hour or 24 hours; read reports; look at flagged scores |
| Head Helper, Head Moderator | same | + close a report; remove a chat message; unmute; read the staff log |
| Head Admin, Manager | same | the same as heads for now (game blocks stay with the owner) |
| Nobody but the owner, ever | | Admin Abuse, maintenance, seasons, leaderboard edits, staff changes, the owner's account |

The table lives in one place in code: PERMS in staff.js. Stage 2 copies it into the rules.

## 3. Where staff live, and the rules (STAGE 2, build 27f: Jonah said "go")
The staff list and the rank-change log stay in config/control (staff, staffLog), which only the owner's Google account can write. Staff are keyed by account id with their arcade username. No email is stored.

Stage 2 adds two collections and changes four rules. The full file is firestore.rules in the repo. NOTHING IS PUBLISHED: Jonah copies it into the Firebase console himself. Every rule the diff does not touch is exactly as it was (including the earlier security fixes that are still waiting to be published).

What the new rules say, in plain words:
- Ranks have an order (th 1 ... mg 12). Mute-capable = Helper, Sr. Helper, Head Helper, Mod, Sr. Mod, Head Moderator, Head Admin, Manager. Heads = Head Helper, Head Moderator, Head Admin, Manager.
- Staff act only on players who are not staff, or on staff BELOW their own rank. Never themselves, an equal, or anyone higher. (Jonah, Dec 8. The brief's fix 2 said "never other staff"; his later message allows juniors.)
- muted() now starts with !isAdmin(): the owner can never be muted, whatever any record says.
- staffMutes/{uid}: create by mute-capable staff (or the owner); until must be a time in the future and at most 24 hours ahead; update only by the staff member who set it, or a head; delete by the owner or a head.
- reports: read by the owner and mute-capable staff (NOT Trial or Jr.); delete (close) by the owner or a head.
- flags (impossible scores): read by the owner and mute-capable staff; only the owner clears.
- chat messages: delete by the owner, or by a head when the author is not their equal or senior.
- staffLog/{id}: a line can be created by staff (rank must be their real rank) and never changed or removed; read by the owner and heads.
- Game and part blocks, Admin Abuse, maintenance, seasons, leaderboard edits and staff changes are untouched: owner only.

WHAT THE RULES CANNOT DO: they cannot force a log line to exist for an action. The app always writes the action and its log line in ONE batch (firebase-sync.js WLCloud.staffX), so a normal button press cannot skip it; someone writing to the database by hand could.

NOT RUN AGAINST THE FIRESTORE EMULATOR: this workspace has no emulator (it needs Java and a download that is not on the allow-list). The tests in dev-tests/staff-ranks.js run the panel against a JavaScript model of these rules. Please have your helper chat read the diff, and test with one real helper tonight.

The exact diff against the repo's previous firestore.rules (`<` = old line, `>` = new line):
```
28c28,43
<     function muted() { return hasControl() && me() in control().get('mutes', []); }
---
>     // STAFF (stage 2). The staff list is config/control.staff: {uid: {r: rank, n: username, ...}}. Only the owner writes it (match /config below).
>     // Ranks, lowest to highest: th jh he sh hh (helpers) · tm jm mo sm hm (moderators) · ha mg (admin line). The owner is never on the list.
>     function staffOf(uid) { return hasControl() && uid in control().get('staff', {}) ? control().staff[uid].r : ''; }
>     function staffRank() { return signedIn() ? staffOf(me()) : ''; }
>     function rankNum(r) { return {'th': 1, 'jh': 2, 'he': 3, 'sh': 4, 'hh': 5, 'tm': 6, 'jm': 7, 'mo': 8, 'sm': 9, 'hm': 10, 'ha': 11, 'mg': 12}.get(r, 0); }
>     function anyStaff() { return rankNum(staffRank()) > 0; }
>     function canMute()  { return staffRank() in ['he', 'sh', 'hh', 'mo', 'sm', 'hm', 'ha', 'mg']; }   // not Trial, not Jr.
>     function canClose() { return staffRank() in ['hh', 'hm', 'ha', 'mg']; }                          // heads and the admin line
>     // Staff may only act on players who are not staff, or on staff BELOW their own rank. Never on themselves, an equal or anyone higher.
>     function canActOn(uid) { return uid != me() && rankNum(staffOf(uid)) < rankNum(staffRank()); }
>     function staffMuted() {
>       return exists(/databases/$(database)/documents/staffMutes/$(me()))
>         && get(/databases/$(database)/documents/staffMutes/$(me())).data.until > request.time;
>     }
>     // The owner can never be muted by anyone.
>     function muted() { return !isAdmin() && ((hasControl() && me() in control().get('mutes', [])) || staffMuted()); }
95c110,111
<       allow read, delete: if isAdmin();
---
>       allow read: if isAdmin() || canMute();      // staff may look; only the owner clears
>       allow delete: if isAdmin();
112c128
<       allow delete: if isAdmin();
---
>       allow delete: if isAdmin() || (canClose() && canActOn(resource.data.uid));   // heads remove messages, never a senior's
120c136
<     // Report a chat message: any signed-in player; only the admin can read and clear reports.
---
>     // Report a chat message: any signed-in player. Reading: the owner and mute-capable staff (not Trial or Jr.: reports hold children's words). Closing: the owner and heads.
124c140,163
<       allow read, delete: if isAdmin();
---
>       allow read: if isAdmin() || canMute();
>       allow delete: if isAdmin() || canClose();
>     }
> 
>     // ---------- staff: timed mutes (one small record per muted player; staff never write config/control) ----------
>     match /staffMutes/{uid} {
>       function goodMute() {
>         return data().keys().hasOnly(['until', 'by', 'at', 'n']) && data().by == me() && data().at == request.time
>           && data().until is timestamp && data().until > request.time && data().until <= request.time + duration.value(24, 'h')
>           && (!('n' in data()) || (data().n is string && data().n.size() <= 16));
>       }
>       allow read: if isAdmin() || anyStaff() || (signedIn() && me() == uid);
>       allow create: if goodMute() && (isAdmin() || (canMute() && canActOn(uid)));
>       allow update: if goodMute() && (isAdmin() || (canMute() && canActOn(uid) && (resource.data.by == me() || canClose())));
>       allow delete: if isAdmin() || (canClose() && canActOn(uid));
>     }
>     // ---------- staff: what staff did. A line can be added, never changed or removed. The app writes it in the same batch as the action. ----------
>     match /staffLog/{id} {
>       allow create: if (isAdmin() || anyStaff()) && data().keys().hasOnly(['by', 'rank', 'what', 'target', 'n', 'at'])
>         && data().by == me() && data().at == request.time && data().rank == (isAdmin() ? 'owner' : staffRank())
>         && data().what is string && data().what.size() <= 40 && data().target is string && data().target.size() <= 128
>         && (!('n' in data()) || (data().n is string && data().n.size() <= 16));
>       allow read: if isAdmin() || canClose();
>       allow update, delete: if false;
```

## 4. The panel on a phone
One card, full width, scrolls. Owner: HIRE (username box, rank picker, Hire) · STAFF (one row each: name, rank, hired by, when; Promote, Demote, a rank picker, Fire) · EVERY CHANGE (newest first). Staff member: YOUR RANK, what it allows, and FLAG A CHAT MESSAGE (the last 30 messages, five reason buttons each: Spam, Unkind words, Personal information, Cheating, Needs help). Buttons are at least 36 px tall. It opens from the Menu row "Staff", which only the owner and staff see.

## 5. The audit log
Stage 1: config/control.staffLog, one line per change: time, who was changed (id + username), what (hire, promote, demote, fire), from rank, to rank, by (always the owner). The last 200 lines are kept. Stage 2 adds the staffLog collection above for staff ACTIONS (mute, close, remove), kept 90 days (proposal).

## 6. Migration
Nothing to migrate. Today's only admin stays the owner. Every moderation power stays owner-only until stage 2's rules are published. No player save is touched.

## 7. Questions (also in MORNING-REPORT)
1. Small time ranks: names and where they sit?
2. Is hiring by arcade username (not email) acceptable? Emails cannot go in a record everyone can read.
3. The permissions table above: change anything?
4. Timed mutes: longest allowed 24 hours (proposal)?
5. Should staff show a badge next to their name in chat?
6. Stage 2: say "go" and confirm you will publish the rules after your helper chat reads the diff.

## FOR TOMORROW'S EVENT (what works with no rule change)
1. Tonight, signed in with Google as the owner: Menu > Staff > hire each helper and moderator by username. If "Hire" answers that the database refused it, the live rules are not the ones in this repo (HANDOFF says they may be unpublished); tell me and hire nobody.
2. Staff open Menu > Staff during the event and flag messages with one tap.
3. You keep F8 open: their flags arrive in your reports list, marked "STAFF <rank>: <reason>", and you mute or remove.
