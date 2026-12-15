# Cog Hollow · Keep big factories tidy (Part B of Jonah's Dec 14 brief)

The brief is specs/cog-brief-dec14.md (Part B); the queue is specs/cog-roadmap.md (B1 areas, B2 overview mode, B3 storage network, B4 pipes).

## Stage B1 · DONE in build 2026-12-33s (cog-areas.js): area labels and colours
- **The Areas tool**: a button "Areas" in the tool bar (no key). With it on, DRAG over part of the map: that part becomes an area, a tinted patch of floor (under the belts and machines) with an outline and a name tag. Its card opens at once with the name box ready ("Area 1" until you type one; Enter or "Save name" keeps it, Escape cancels) and eight colour buttons (Brass, Rust, Moss, Teal, Violet, Rose, Sand, Steel). A new area takes the first colour not used yet in that level.
- With the tool on, TAP an area to change its name or colour or to delete it (Delete asks "Really delete?"). A tap on bare floor does nothing. With the tool off, taps work as always (cards, building).
- "Stop areas" (the same button) or Escape leaves the tool. Escape closes an open card first, then leaves the tool, and only then would close the game.
- **Area list** (a button shown while the tool is on): every area of the level with Change, and "Hide areas on the map" / "Show areas on the map" (one switch for all levels). Making a new area shows them again.
- **Names when zoomed out** (brief: "labels show when zoomed out"): when tiles are smaller than 30 pixels (for example the whole map on a laptop) the name is drawn big in the middle of its area; zoomed in, it is a small tag on the area's top edge, and it stays on screen under the button bar while the area is.
- Areas are only a picture: they cost nothing, block nothing and change nothing about how the factory runs. They may overlap (the newer one is on top). A single square is not an area (drag over two or more). An area dragged past the edge is cut to the map.
- Each level has its own areas. Inside a Factory Box there are none: the button is hidden and nothing is drawn (the map there is the design's). Designs and Factory Boxes do not carry areas.
- Limits (builder's numbers, not from Jonah): 12 areas a level, 20 letters a name.

### Save design
- `G.ar = {<level id>:[[x, y, w, h, colour 0-7, name], ...]}` and `G.arHide` (1 = hidden). Only added fields; nothing is written until the first area is made, and deleting the last area removes `G.ar` again.
- One object for all levels, kept beside them: NOT in CX.lv.PM, so travel and CX.pack (Home on top) never move it, and an older build carries it along unread.
- Entries that make no sense (not a list, off the map, no name) are skipped and left alone. If `G.ar` itself cannot be read, nothing is shown and it is left alone; on the next new area it is moved to `G.arBad`, never thrown away.
- Save size (dev-tests/cog-custom-size.js): the most the game allows (12 areas in each of 6 levels, in both factories, 20 random letters a name) adds 5,664 characters to the cloud save, about 39 an area.

### API (window.WLCogX.areas)
MAX, NAME_MAX, FAR, COLS, list() (this level's), at(x, y), add(x0, y0, x1, y1) (returns {a} or {why}), rename(a, name), recolor(a, i), del(a), hide(on), start(), stop(), open(a), touch() (call after changing G.ar by hand), shown().
Hooks (all wraps; the file is last in ADDONS): CX.floor (the tint), CX.over2 (outlines and names), CX.toolDown / toolMove / toolUp / toolDraw (tool 'area'), CX.barExtra (the two buttons), CX.opened (Escape, capture phase).
DOM hooks for tests: data-areas, data-area-list (tool bar); data-card=areas, data-ar-count, data-ar-hide, data-ar-row, data-ar-n, data-ar-edit, data-ar-name (the name box), data-ar-ok, data-ar-col, data-ar-del.

### Tests
dev-tests/cog-areas.js (browser, 33 checks: the button and the tool, a real drag, the name box and keys, names, Escape order, the tint on the floor by pixel, a tap on an area, colours, hide / show, delete, the cap, the edge of the map, a list for each level and Home on top, zoomed out, reload, inside a Factory Box, an unreadable G.ar, a finger drag on a 390-wide touch screen) and one check in dev-tests/cog-custom-size.js.

## Stage B2 · DONE in build 2026-12-33t (cog-overview.js): overview mode
- **The Overview button** (top bar, after Jams; no key): dims the map and draws one rounded square on every machine, coloured by the view picked on a strip above the tool bar: **Money**, **Jams** or **Power**. The strip has a key to the colours, one line of words that sums the view up, and "Close overview". The button reads "Overview: on" while it is on. It opens in the view used last (Money the first time).
- **Money** (coins a minute): a machine shows what it makes is worth at list price (things finished x their value); a Gatherer what it digs; a Factory Box what its design was measured to put out; a dock (ringed) the coins it really took in. Dull to bright is little to most, compared with the best machine on the map (docks against the best dock); a dark hollow square makes nothing. Belts and Move pieces are not coloured.
- **Jams**: red = stuck (exactly the game's jam finder, CX.jams, belts' heads too), green = working, grey = waiting. The line counts them and repeats the "not enough power" note.
- **Power**: a machine shows what it uses while it works (Mk counts; a Factory Box its measured power), dull to bright; hollow = not working now; teal = a Boiler or Water Wheel, with what it gives now. The line gives the power meter's "using N of M" and the biggest user.
- With tiles 30 pixels or bigger each square has its number on it; smaller, colour only.
- **Measured, not simulated**: every 2 seconds the game notes how many things each machine has finished (`b.made`, which it keeps anyway) and how many coins each dock took in; a rate is the change since a note 30 to 60 seconds old (just placed: since it was first seen; "..." for the first 4 seconds). A machine that pauses between two things still counts as working for 3 seconds, so squares do not blink. The picture is worked out again twice a second while the overview is on.
- A dock's coins: a sale is recognised by the game's own count of things sold going up by one for that dock, and valued as the game values it (list price x the sell bonuses). Things a dock keeps for its store, and anything a dock swallows inside a Factory Box or a measuring run, count as nothing.
- The map keeps working while the overview is on (build, Look, Remove, travel). Escape closes an open card first, then the overview, and never closes the game from it. Inside a Factory Box the button stays and shows the inside; Escape there closes the overview before the "go back" card.
- **Nothing is saved**: no new field. After a reload the overview is off and the measuring starts again.
- Known limits: a machine with more than one recipe and none picked is valued by the recipe it used last; list price leaves out the dock's sell bonuses for machines (docks include them); it shows the level you are in only.

### API (window.WLCogX.overview)
show(view), hide(), mode (null / 'money' / 'jams' / 'power'), data ({tiles:[{x, y, c, txt, hollow, ring}], legend, line, mode}), money(b) (coins a minute; null = still measuring; undefined = not a money maker), power(b) ({use} / {give} / null).
Hooks (all wraps; the file is last in ADDONS): CX.accept (passes everything through; notes dock sales), CX.biz (notes and repaints), CX.over2 (the picture), CX.opened (the button; Escape on window in the capture phase). cog-power.js gained one line: CX.pwUse(b), CX.pwC = {BOIL, WHEEL}.
DOM hooks for tests: data-v=overview (the button), data-ov-strip, data-ov-view=money|jams|power, data-ov-close, data-ov-legend, data-ov-line.

### Tests
dev-tests/cog-overview.js (browser, 30 checks: the button and strip, measured money against the real counts, a dock's coins against the game's own, zero for idle and full machines, the pixels on the map, the jam view against the jam finder, the power view, a Boiler, taps and Escape order, kept things at a dock, a Factory Box and its inside, another level, reload, a 390-wide touch screen).

## Stage B3 · DONE in build 2026-12-33u (cog-network.js): the storage network
Jonah's pick: a Network Chest and a Network Port (not drones), unlocked by research.
- **Research "Storage Network"**: 30 research points, no other research needed first (first guess). Until then the two pieces are not in the Move tab.
- **Network Chest** (Move tab, 400 coins, first guess): takes anything a belt brings it, and machines next to it put their products straight in (like a Storage Chest). Room: the same as a Storage Chest: 200, 400 with Bigger Chests, no limit with Endless Chests. No filter, no "sell everything".
- **Network Port** (Move tab, 250 coins, first guess): Look at it and tap what it should give out (up to 6 kinds; the buttons list what the network holds, with how many). It takes those from ANY Network Chest of the level and hands them to its neighbours the way a machine does: belts that lead away from it, Storage Chests, Move pieces, Boilers and docks; never into a Network Chest. With several kinds it takes turns between them, and it takes turns between its sides. It gives out as fast as its neighbours take (a belt takes about 3 a second at Mk I). It takes nothing in.
- One network a level: every Network Chest of the level is one store. The chest's card shows what this chest holds and what the whole network holds.
- **Remove**: half the price back like any building. What is inside a Network Chest moves to another Network Chest of the level (ignoring its room); from the LAST Network Chest it is lost, as with a Storage Chest. A thing waiting in a removed Port goes back to a chest.
- Copy / Paste and Custom designs carry a Port's picks (they are kept in `f`); pasted and designed chests start empty. A design measured for a Factory Box, and the inside of a box, run their own network: everything is kept inside the map's buildings, nothing outside.
- Levels you are not in are not simulated, so their networks wait as they are. Network pieces have no Mk and use no power.
- Art: a banded wooden chest and a round stone hatch, each with the same teal lamp on a short mast; the Port shows the thing it will give next; the chest a small teal bar for how full it is. Drawn once for each size, then reused.

### Save design
- Only added fields, and only on the two new kinds of building: `{t:'nchest', st:{kind:n}}` and `{t:'nport', f:[kinds], ni, gave, rr}`. Research id `net` in G.rsd. Nothing at the top of the save and nothing per level, so travel, CX.pack and old builds are not touched. An older build that meets these buildings does not know their type (the build number forces the new files, so this should not happen in play).
- Save size: a Network Chest costs what a Storage Chest with the same contents costs; no new worst case was added to dev-tests/cog-custom-size.js.

### API (window.WLCogX.net)
RP, MAXPICK, cap(), total() ({kind:n} for this level), chests(), picks(b), inside(b), picture(type, size).
Hooks (all wraps; the file is last in ADDONS): CX.locked, CX.accept, CX.isLog, CX.step, CX.refund, CX.drawB, CX.cardMore; CX.RES gains `net`; BD gains nchest and nport; TOOLS gains both before Remove.
DOM hooks for tests: data-tool=nchest, data-tool=nport, data-net-card=nchest|nport, data-net-in, data-net-pick=<kind>.

### Tests
dev-tests/cog-network.js (browser, 20 checks: the research, prices, in at a chest and out at a Port far away, nothing lost or made, a Port takes nothing in, room, two kinds in turn from two chests, both cards, Remove, Copy / Paste and designs, a Factory Box measuring run, a network for each level and Home on top, reload, a 390-wide touch screen).

## Stage B4 · DONE in build 2026-12-33v (cog-pipes.js): pipes for water and oil
The brief: "liquids flow through pipes instead of taking belt space (pumps, junctions, a pipe tunnel). Existing water and oil belts keep working."
Four Move pieces, in the tab from the start (no research, no keys). ALL FOUR PRICES, THE PUMP'S ROOM AND THE TUNNEL'S REACH ARE A FIRST GUESS.
- **Pump** (60 coins): takes Water and Oil, and nothing else, from a Gatherer next to it (a Gatherer on a water or oil patch hands straight in) or from a belt that points into it. Holds 8. It is the way INTO the pipes; it does not stand on the patch itself (builder's call: the game only lets a Gatherer stand on a patch, and this way every Gatherer upgrade, Mk and research still counts and no new production number was needed).
- **Pipe** (2 coins): drag to draw (the only tool besides Belt that draws by dragging). A pipe joins to every pipe piece next to it, on all four sides, so there is NO separate Junction piece: wherever pipes meet is a junction. Two lines that must not mix need a gap of one tile, or a Pipe Tunnel to cross.
- **Pipe Tunnel** (30 coins): joins to the first Pipe Tunnel within 6 tiles the way it points, under whatever is between. Only one of the two has to point at the other. It also joins to pipes beside it like a pipe.
- **Pipe Tap** (40 coins): puts the liquid back on belts that lead away from it, and into docks, Storage Chests, Network Chests, Boilers and Move pieces next to it. Its card: Any (water and oil in turn), Water only, Oil only.
- **Feeding machines**: a Pump, a Pipe or a Pipe Tunnel NEXT TO a building that uses water or oil feeds it with no Tap: any machine with a recipe that needs it (today the Furnace for bricks, the Blender for oil, the Potter for vases; a picked recipe is respected), a Boiler (water), and a Factory Box whose design needs it. The machine's own room decides how much it takes.
- **How it flows**: all pieces that touch (or are joined by a tunnel) are one network. Nothing is kept in the pipes. Each step, liquid goes straight from the network's Pumps to whatever has room, one unit at a time, in turn between the machines, in turn between the Taps, and machines and Taps take turns at being first. So there is no limit a minute other than what the Gatherers bring, like the Teleport Pad and the Storage Network. A network with no Pump carries nothing; a full Pump makes its Gatherer wait (nothing is lost).
- Water and oil that ride on belts are not touched: pipes only ever take liquid from a Pump.
- **Remove**: half back (Pipe 1, Pump 30, Tunnel 15, Tap 20). The one unit a Tap may hold goes back to a Pump of its network; what a Pump holds (at most 8) is lost with it, like a Gatherer's.
- Pipe pieces have no Mk and use no power. Levels you are not in are not simulated. A design measured for a Factory Box, and the inside of a box, run their own pipes.
- Art: steel tubes with brass collars that join toward every neighbour they connect to (and toward a machine they feed), a little glass in each joint that shows blue for water or ochre for oil while it flows; the Pump is a green tank with a brass hand wheel and a gauge that fills; the Tunnel a stone ring round a dark shaft with a brass arrow the way it runs; the Tap a brass valve wheel, a spout and one drop. Each shape is drawn once for a size and reused.

### Save design
- Nothing new: the four are ordinary buildings (`t` = pump, pipe, ptun, ptap). A Pump keeps what it holds in `out` (like a Gatherer), a Tap its pick in `f` (the field Copy / Paste and designs keep) and its turns in `ni` and `rr`. No top-level field, no per-level field, nothing in PM. A pipe costs the save what a belt with nothing on it costs, so dev-tests/cog-custom-size.js needed no new worst case (a full map of random buildings is already the worst).
- What a pipe "carried a moment ago" (the glass) is kept in memory only.

### API (window.WLCogX.pipes)
LIQ (['water', 'oil']), PBUF (8), TUN (6), PT (the four types), uses(building, liquid), net(piece) ({pieces, pumps, taps, feeds, cons, has}), ahead(tunnel), mask(piece), picture(type, mask, dir, size).
A later level that adds a machine or a liquid: wrap `CX.pipeUses(building, liquid)` (return true / false, or null for "not mine"); a new liquid also has to be added to LIQ.
Hooks (all wraps; the file is last in ADDONS): CX.accept (only a Pump takes, only liquids), CX.isLog (a Gatherer hands into a Pump), CX.step (the flow, from the step's own list), CX.refund, CX.toolDown / toolMove / toolUp (dragging with the Pipe tool), CX.drawB, CX.cardMore. BD gains the four; TOOLS gains them before Remove.
DOM hooks for tests: data-tool=pump|pipe|ptun|ptap, data-pipe-card=<type>, data-pipe-holds, data-pipe-net (pieces,pumps,taps,feeds), data-pipe-pick=any|water|oil.

### Tests
dev-tests/cog-pipes.js (browser, 25 checks: the tools and prices, water through a Pump and pipes into a Furnace and through a Tap to a dock, what pipes refuse, nothing lost or made, the network count and the art's joins, the Tap's card and Oil only, a tunnel under belts into a Boiler, pipes with no Pump, water on belts as before, the cards, a real mouse drag, Remove and a cut line, Copy / Paste and designs, a Factory Box measuring run, a level of its own and Home on top, no new save fields, reload, and on a 390-wide touch screen the tools, a finger drag and the Tap's card).

### Known limits
- The Jam finder does not list a full Pump (its card says so). Overview mode gives pipe pieces no square.
- A network that carries both water and oil shares its Pumps' room: if nothing takes the oil, the Pumps fill with oil and the water stops. Keep the two in separate networks, or drain one with a Tap.

## Still to build
Part B is done. Next in the queue: Part C (specs/cog-levels.md), starting with The Sunken Works.

## The Freight Yard (DONE, 34j, cog-fyard.js). PRICE AND LIMIT ARE A FIRST GUESS (MORNING-REPORT question 25).
- **Freight Yard** (Move tab, 300 coins, type `fyard`): takes the kinds picked on its card (up to 6, in turn) out of THIS level's dock store and hands them to a belt that leads away from it, or to a Storage Chest, Network Chest, Move piece, Boiler or dock next to it, taking turns between its sides. It takes only what the store holds above what the dock keeps (`G.keep`). Nothing can be put into it.
- Why: a Teleport Pad and Home supply deliver into the dock store, which only projects and upgrades could use.
- Save: only fields on the building (`f`, `ni`, `rr`, `out`, `gave`). API: window.WLCogX.fyard = {T ('fyard'), MAXPICK, picks(b), spare(kind), picture(size)}. DOM: data-fy-card, data-fy-picks, data-fy-pick (= kind), data-fy-keep. Test: dev-tests/cog-fyard.js.

