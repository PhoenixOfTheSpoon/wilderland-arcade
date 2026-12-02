# REPORT · THE BIG ONE (Opus session, overnight from Dec 1, 9:47 pm)

Short on purpose: read in 2 minutes. The work list (shrinking) is OVERNIGHT-BIG.md.

## SHIPPED
- 19w (bug, before the list): Wilderland Wonders + Founder prizes vanished on reload. The save only writes a fixed field list and `wonders` (plus 16 other fields: Rebirth Road, rebirth timers/streak, favourites, recently played, floor theme, music lists…) was never on it. Added; new dev-tests/save-fields.js fails if any setP field is ever left off again.

## TESTS
(filled in by P1)

## GECKO GOD ASCENDED SIM
(filled in by P1e)

## SPEED
(filled in by P7a)

## QUESTIONS FOR JONAH (numbered, with my default)
1. Strip emojis from player-typed chat too? Default: NO, player chat is left exactly as typed (only the game's own text gets icons).
2. Festival name and dates: "The Frostlight Festival", Dec 3 to Jan 2. Default: as written (one constant to change).
3. New arcade games (I build only after your OK): (a) Sled Slope: endless downhill sled, steer past trees and moguls, grab cocoa, jumps; (b) Lantern Lines: connect each lantern pair without crossing (Learn mode: the pairs are sums); (c) Snowman Stack: drop snowballs to build the tallest wobbly snowman. Default: build (a) and (b).
4. Festival order: built right after Part 1 + the icon system + emoji batch 1, before the other emoji batches, because it is time-limited.
