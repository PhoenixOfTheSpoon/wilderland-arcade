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
| Trial and Jr. (both lines) | Flag a chat message to the owner with a preset reason | Read the reports list; hide a message from the staff view only |
| Helper, Sr. Helper, Mod, Sr. Mod | same | + mute a player for a set time; review flagged scores |
| Head Helper, Head Moderator | same | + close a report; remove a chat message |
| Head Admin, Manager | same | + add and remove game and part blocks |
| Nobody but the owner, ever | | Admin Abuse, maintenance, seasons, leaderboard edits, staff changes, the owner's account |

The table lives in one place in code: PERMS in staff.js. Stage 2 copies it into the rules.

## 3. Where staff live, and the rules
STAGE 1 (no rule change): the list and the audit log are two fields of config/control (staff, staffLog). Today's rule already says `match /config/{id} { allow read: if true; allow write: if isAdmin(); }`, so only the owner's Google account can change staff. Staff are keyed by account id with their arcade username. NO EMAIL is stored: config/control is readable by everyone, and staff may be children. (The brief said "hire by email"; this is the one place I did not follow it, on purpose. Hiring is by arcade username.)

STAGE 2 rules diff (NOT published; for Jonah and his helper chat to read):
```
+    // ---------- staff ----------
+    function staffRank() { return hasControl() && me() in control().get('staff', {}) ? control().staff[me()].r : ''; }
+    function rankIn(list) { return signedIn() && staffRank() in list; }
+    function anyStaff() { return rankIn(['th','jh','he','sh','hh','tm','jm','mo','sm','hm','ha','mg']); }
+    function canMute()  { return rankIn(['he','sh','hh','mo','sm','hm','ha','mg']); }
+    function canClose() { return rankIn(['hh','hm','ha','mg']); }
+    function canBlock() { return rankIn(['ha','mg']); }

     match /reports/{id} {
       allow create: ... (unchanged)
-      allow read, delete: if isAdmin();
+      allow read: if isAdmin() || anyStaff();
+      allow delete: if isAdmin() || canClose();
     }
     match /flags/{id} {
-      allow read, delete: if isAdmin();
+      allow read: if isAdmin() || canMute();
+      allow delete: if isAdmin();
     }
     match /boards/_chat/scores/{id} {
-      allow delete: if isAdmin();
+      allow delete: if isAdmin() || canClose();
     }
+    // timed mutes by staff: one small record per muted player, so staff never write config/control
+    match /staffMutes/{uid} {
+      allow read: if true;
+      allow create, update: if canMute() && data().keys().hasOnly(['until','by','at']) && data().by == me() && data().at == request.time
+        && data().until is timestamp && data().until <= request.time + duration.value(24, 'h') && uid != me();
+      allow delete: if isAdmin() || canClose();
+    }
+    // every staff action leaves a line nobody can edit
+    match /staffLog/{id} {
+      allow create: if anyStaff() && data().by == me() && data().at == request.time && data().keys().hasOnly(['by','rank','what','target','at']);
+      allow read: if isAdmin() || canClose();
+      allow update, delete: if false;
+    }
```
and `muted()` gains `|| (exists(/databases/$(database)/documents/staffMutes/$(me())) && get(/databases/$(database)/documents/staffMutes/$(me())).data.until > request.time)`.
Game and part blocks for Head Admin and Manager need the blocks record moved out of config/control into its own document with `allow write: if isAdmin() || canBlock()`; not written yet.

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
