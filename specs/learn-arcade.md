# The Learn Arcade and Monty's Mountains (PLAN ONLY, Dec 7, 2026)

Nothing here is built. Nothing is in the lobby. It waits for Jonah's "go". The game is **Monty's Mountains** (Jonah corrected the name from "Mounty's"). Every number below is a PROPOSAL.

## 1. The PIN
- Proposal: **reuse the parent code** that Learn mode already has (PBKDF2, 120,000 rounds, random salt, 5 wrong tries = 60 seconds locked). One code for a parent to remember, and no second copy of security code. Question 145 asks if you want a separate PIN instead.
- Set: the first time someone opens the Learn Arcade, if no parent code exists, the same "set a code" card as today (4 to 8 digits, typed twice).
- Entered on a phone with a big on-screen number pad (ten digits, delete, enter), not the phone keyboard.
- Said plainly on the card, for the parent: this is a child-friendly gate, not real security. It lives in this browser. Clearing the site's data removes it.
- NOT decided, needs your answer: what the PIN is for. (a) To get INTO the Learn Arcade (keeps little kids' area private), or (b) to get OUT of it, back to the full arcade (keeps a child in the learning area). Today's parent code works like (b). Your note says "entering it requires a PIN", so the plan assumes (a) unless you say otherwise.

## 2. Layout, in and out
- A new tile in the lobby, "Learn Arcade", and a row in the menu. Tap, enter the PIN, and you are in a separate lobby: its own background, its own game list (one game at first), its own Field Notes button.
- Out: a "Back to the arcade" button, always visible, one tap, no PIN.
- Each Learn Arcade game shows only its own admin controls.

## 3. Mountains, materials, forging, gear
Five mountains, climbed in order. The names are made up; the heights are in the range of real mountains of that kind.

| # | Mountain | Top | Materials found there | Hazards |
|---|---|---|---|---|
| 1 | Greenfoot Hill | 800 m | pine wood, limestone | loose stones |
| 2 | Old Smoky (a quiet volcano) | 1,800 m | basalt, obsidian, pumice | steam vents that push you back |
| 3 | Marble Shoulder | 3,000 m | marble, limestone, iron ore | wind gusts |
| 4 | The Grey Giant | 4,500 m | granite, glacier ice | ice that is slippery, falling snow |
| 5 | The Roof | 8,000 m | summit limestone (with shell pieces), granite | very thin air |

Forging at a camp (materials → items → gear). Four kinds of gear, three tiers each:
- **Boots** (grip: climb faster, slip less): wood + limestone → Trail Boots; + basalt → Rock Boots; + granite → Summit Boots.
- **Rope** (reach: cross wider gaps; if you pass out you wake higher): wood → Short Rope; + iron ore → Clipped Rope; + marble → Long Rope.
- **Pick** (which materials you can break loose): limestone → Stone Pick; obsidian → Glass-edge Pick; iron ore + granite → Iron Pick.
- **Air bottle** (a bigger air meter): pumice → Light Bottle; iron ore → Steel Bottle; glacier ice + iron ore → Twin Bottles.
A mountain's top needs the gear tier of the mountain before it. Altitude is the score; each top is a goal.

## 4. The air meter (proposals)
- 100 units of air. Drain per second = 1 + (your height in metres / 1,000). At 800 m: 1.8 a second. At 8,000 m: 9 a second.
- Standing still on a ledge or in a camp refills 20 a second. Ledges are placed so there is always one within reach with the right gear.
- At 0: you PASS OUT. The screen fades to dark for 3 seconds, a calm line says "The air was too thin. You rested and woke up lower down." You wake on the last ledge you rested on, with full air and everything you carried. It is not shown as a failure and costs nothing.

## 5. The lecture
- A card slides in when you pick up a material. The game is frozen behind it (the air meter does not drain).
- The words appear a few at a time at a fixed pace of 2.5 words a second, then the whole fact stays for 2 more seconds, then the card closes by itself. There is no skip button, no "hold to speed up", and taps and keys do nothing to it.
- The only thing that stops it is the game's normal pause, which stops the pacing clock and hides nothing: on resume it carries on from the same word.
- A typical fact is 25 to 40 words: 12 to 18 seconds in all.
- On a phone: the card is the bottom half of the screen, 18 px text or larger, with a thin bar that shows how much is left.
- Why it cannot be skipped (your words): "not skippable or speedupable at all".

## 6. The fact deck
- Lives in a NEW file, monty-facts.js: a list of {id, material, text, source id}. Every entry has a row in specs/learn-arcade-facts.md.
- A full playthrough is about 60 pickups (the recipes above need about 55 materials). So the deck must hold at least 60 facts: about 4 per material, plus the air and treeline ones.
- Each material has its own shuffled pile and a cursor saved in the save file. A pickup takes the next fact from that material's pile, so the same fact never comes twice until that pile is used up.
- When a pile runs out it is reshuffled, and if the new first fact is the one just shown it is swapped with another, so the last fact is never repeated back to back. (With 4 facts a pile only runs out after the 4th pickup of that material.)
- If a material has no checked fact yet, it does not ship.
- First eleven facts and their sources: specs/learn-arcade-facts.md.
- FIELD NOTES: a page that lists every fact you have collected, with its material and the mountain it came from, in the order you found them. Always open from the Learn Arcade lobby and from the game. The facts live there; nothing is sent as a notification.

## 7. Rewards
Not decided: question 146. Options: (a) nothing but the climb and the notes, (b) a small, fixed number of tickets for each new mountain top (once each), (c) the same Learn bonus the Learn-mode games give.

## 8. Controls and keys
- Phone and touch Chromebook: a left/right pad, a Climb/Jump button, a Pick up button; Forge and Field Notes are buttons on screen.
- Keyboard: arrows or A / D to move, W or Space to climb and jump, E to pick up, F to forge at a camp, N for Field Notes.
- Checked against the arcade's keys (Y, M, R, U, P, ?, Escape, F9): none of them is used by the game. Escape stays "save and leave". P stays the arcade's pause.

## 9. Build order (each part can ship on its own)
1. The PIN card, the number pad, the Learn Arcade lobby (empty game list, hidden behind a switch like the Wilds was). Tests: PIN, lockout.
2. Monty's Mountains: mountain 1, climbing, the air meter, passing out, saving. Tests: save and reload.
3. The lecture and the fact deck with the facts that are checked by then, and Field Notes. Tests: no repeat, cannot skip.
4. Forging and gear; mountains 2 and 3.
5. Mountains 4 and 5, the rest of the deck (each fact checked first).

## 10. Questions (also in MORNING-REPORT.md, 145 to 149)
145. The PIN: the same as the parent code (my proposal), or its own?
146. Rewards: nothing, a few tickets per new mountain top, or the Learn bonus?
147. Is the PIN for getting IN to the Learn Arcade, or for getting OUT of it back to the full arcade?
148. Who is Monty? A person, an animal (a mountain goat?), and what does he look like? No emoji: I will draw him once you say.
149. Should the old Learn-mode games (Trace & Write, Root Out) also appear in the Learn Arcade's list?


## Jonah's answers (Dec 7) — these replace anything above that disagrees
1. PIN: "merge it so same technically": ONE code, the parent code.
2. What it guards: "getting out of it your stuck there and its blocked calender isn't": the PIN is for getting OUT. Inside the Learn Arcade the rest of the arcade is blocked; the Calendar is NOT blocked. (So: anyone can walk in; leaving needs the code. Part 2 above, "Back to the arcade ... no PIN", is wrong: it asks for the PIN.)
3. Rewards: "NO REWARDS only progression and learning based facts". No tickets, no Learn bonus, nothing.
4. Monty: "He's the a retired mountain climber and he's the owner of the shop and he's the players boss". So the camp forge is Monty's shop; he sends you up the mountains for materials.
5. Old Learn games: no. "not unless you make trace and write camera only but we're not there yet and root out is too stack tower based it needs to be completely learn based."
Still needed before building: his "go".
