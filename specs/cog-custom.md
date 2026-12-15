# Cog Hollow · Factory in a Box (the Custom tab)

Jonah's brief of Dec 14, 2026 (specs/cog-brief-dec14.md, Part A); his picks are in specs/cog-roadmap.md. Built in stages A1-A4 by the scheduled builder runs.

## Stage A1 · DONE in build 2026-12-33o (cog-custom.js): saving designs
- **Copy all** (tool bar, after Copy / Paste; also "Copy all of <level>" in the Custom tab): saves EVERY building of the level you are in as a design, docks included, cut to the part of the map that is built on, with the ground and the patches under it.
- **Save to Custom** (tool bar while pasting; also "Save my last Copy" in the Custom tab): saves the last Copy as a design. No dock (Copy skips it). The ground and patches come along while you are still in the level the Copy was taken in.
- **The Custom tab** (a pill after the tool groups, always shown): the list of designs, each with a drawn picture, its name, size, number of parts and what the parts cost at list price; Rename (a name box: Enter or "Save name" keeps it, Escape cancels; 24 letters at most) and Delete (asks "Really delete?"; refused while the design stands somewhere as a Factory Box).
- A new design is named "Custom N" and the name box opens at once, so it is named as it is saved.
- Copy all, Save to Custom and the two buttons in the tab need the research **Blueprint Table**, like Copy and Paste (builder's call, see MORNING-REPORT question 3). The tab itself shows without it and says what to research.
- What a design keeps for each building: kind, way, Mk, and the settings f, s, rc, os, pm, io, sk, sv. It does NOT keep what was on belts or inside machines, wear, or an old Endless Chest's `inf` mark.
- Limits: 12 designs, and 500,000 characters of designs in all (CX.cust.RAW_MAX; 12 full 44 x 26 maps of random machines with every setting are about 467,000). Past either, saving is refused with a reason.

## Stage A2 · DONE in build 2026-12-33p (cog-box.js): measuring designs and the Factory Box
- **Measuring.** Every design is measured by itself, in the background, as soon as it is saved (and again with "Measure again" in the Custom tab): it is run ALONE for 10 simulated minutes (4 to fill up, then 6 that count), about 5 ms a frame, with the game's own step(). For each slice the design's little map is swapped in for the level's (G.b, the patches, the ground, an unlimited power supply, Home's rules) and swapped back in a `finally`; inside a run docks and Teleport Pads only COUNT what reaches them (no coins, no sales, no store). The result is saved on the design: `rate = {o:{kind: a minute}, i:{kind: a minute}, pw, j, jw, u, at}` (j / jw = jams inside and the first reason, u = belts coming in that lead to no machine, err = could not be measured).
- **A whole level (Copy all)**: its outputs are what reaches its docks. **A part (Save to Custom)** has no dock: a belt that leaves its edge is an output, and a belt that comes in from its edge (and that nothing inside feeds) is an input. An input belt is fed whatever the first machine down that belt needs (its picked recipe, else its first one; a Boiler coal and water; a Heater coal; a box what it needs), as much as it will take: that is the design's "needs each minute".
- **The Custom tab** now shows for each design: what it puts out each minute and what that is worth, what it needs, its power, a jam note, the price as a box, **Place as a Factory Box** and **Measure again**.
- **Placing**: the button picks the Factory Box tool (a "Stop placing" button in the tool bar, or Escape, leaves it; Escape does not close the game). A tap builds ONE square: `{t:'box', cu:<design id>, spent:<price>}`. No limit per level.
- **Price** (Jonah: everything inside): list price of every part + the coins of every Mk upgrade + the deposit price (Deposits list) of every patch a Gatherer in the design works + the price of boxes inside. Upgrade MATERIALS are not charged. Remove gives half back (CX.refund reads `spent`).
- **At work** (never simulated inside): it hands out its measured outputs onto belts / docks / chests next to it, taking turns between sides; its Look card has the same side buttons as a machine (`b.os`). It takes its measured inputs from belts and refuses everything else; short of an input it stops and the jam finder says "Factory Box waiting for ...". It holds 6 finished things; full, it stops ("Factory Box full"). It draws its measured power from the level it stands in while it works (added to G.pw.d), and slows with everything else when power is short.
- Only what comes OUT and is sold at a real dock counts for coins, contracts, quests and the Board: a box sells nothing itself and does not add to G.made.
- **Look card** of a box: its picture, the design's name, outputs, inputs, power, jam note, the side buttons, what was paid. (EDIT comes with A3.)
- **Art**: a small crate-like factory with a brick chimney and a turning brass gear (stops when the box is stopped), drawn once per size and look and reused. Three looks by what the design is worth a minute: under 1,000 coins; 1,000+ (second chimney, lit window); 10,000+ (brass corner posts).
- **Boxes inside designs**: a design keeps the `cu` of boxes in it (Copy all of a level that has boxes), its price includes them, and it is measured with them working. Placing is refused past 3 deep. (The full nesting tests are stage A4.)
- **Copy / Paste** leaves boxes out for now (a pasted box would have no design and no price). Outside the Factory Box tool `CX.costAt('box')` is Infinity, so nothing can stamp one.
- Not yet: pasting boxes, a box Mk of its own, boxes working in a level that is measured again while you are away (parked levels earn at their last measured coins a second, which includes their boxes).

### API (window.WLCogX.box)
price(id), depth(id), measure(id) (queue), measureNow(id) (blocking, for tests), progress(id), rateOf(id), worth(rate), tier(id), startPlace(id) (returns '' or the reason), placeAt(x, y), stop(), picture(size, id), placing. Hooks in cog-custom.js: CX.custRow(d, col, el), CX.custFoot(c, el).
DOM hooks for tests: data-cu-rate, data-cu-place, data-cu-meas, data-box-stop, data-box-card (in the Look card, with data-os side buttons).

## Stage A3 · DONE in build 2026-12-33q (cog-subfactory.js): Edit, inside a box
- **Look card of a box**: "Edit: go inside", and (when there are two or more boxes of the design) "Make this one separate", which gives that box its own copy of the design (named "<name> 2"; counts toward the 12).
- **Inside**: the design laid out on its own map (44 x 26, the design near the top left, the view fitted to it; zoom out and pan for more room), RUNNING. The top bar shows the path ("Home > Custom 1") and a green "Back to <level>" button. For a PART, each belt that leaves the design ends in a drawn OUT square and each belt that comes in has an IN arrow and is fed, exactly as when it is measured.
- **Rules inside**: building, pasting and upgrading cost no coins and Remove pays nothing back (upgrades still take their materials from the level's dock store); docks and Teleport Pads swallow things without paying, counting or sending; nothing made inside counts for quests, contracts or achievements; the level you came from keeps earning at its measured rate. Levels, Deposits, Contracts, Research, Stats, Board, Skins, Worth, Code, Quest help, Project and Other factory are hidden (Upgrade belts / machines, Recipes, the view buttons and Jams stay). No new patches can be added inside. Placing a Factory Box inside, and going inside a box that is inside, are refused until A4.
- **Back**: if nothing changed you are simply back. Otherwise a card asks: "Keep the changes" or "Go back without the changes" (closing the card stays inside). Keeping writes the map into the design, so EVERY box of that design changes (Jonah's pick); the price is settled for every box of it standing in any level: if what is inside now costs more, you pay the difference for each box; if less, you get half the difference back for each box. Without the coins it is refused and you stay inside. Each box's `spent` becomes the new price, and the design is measured again (its `rate` is deleted and it goes to the front of the queue).
- **Escape** inside opens that card (after it has closed any open card or tool); it never closes the game from inside. The Close button still closes the game.
- **Saving**: being inside is NEVER saved. While inside, CX.pack writes the real level (Home on top as always, the level's rate held at what it was when you went in), and a design only changes on "Keep the changes". Closing the game or reloading while inside drops the changes not yet brought back and costs nothing. No new save fields.
- The size of the design is worked out again on Back (the box around everything built), with the ground and patches under it.
- Not yet (A4): boxes inside boxes from the inside, the price of OUTER designs' boxes when an inner design changes, the full Part A test list.

### API (window.WLCogX.sub)
inside(), id(), enter(box) (returns '' or the reason), leave(keepChanges) (returns '' or the reason), askLeave(), quote() ({same} or {diff, n, pay, short, big, p0, p1}), separate(box), boxesOf(id, b). Hook in cog-custom.js: CX.custUsed(id, cnt).
DOM hooks for tests: data-box-edit, data-box-sep (on the box's card), data-sub=path, data-sub=back, data-card=subleave, data-sub-keep, data-sub-drop.

## Save design
- `G.cust = {id:{n, w, h, c, ground, nodes, all, from, at}}` and `G.custN` (a counter; ids `c1`, `c2`, ... and default names never repeat). Shared by all levels, so NOT in CX.lv.PM; CX.pack carries it beside Home. Nothing is added to a save until the first design is saved.
  - `n` name · `w`, `h` size in tiles · `all:1` a Copy all (has docks) · `from` level id · `at` time saved.
  - `ground`: one digit a tile, row by row (cog-land.js G_ values after digging), or '' when all plain. `nodes`: `[[dx, dy, kind]]`.
  - `c`: the buildings PACKED INTO ONE STRING, one line each, in reading order: `[place@]type.way[Mk][b][{settings}]`. place = dy*w + dx in base 36, left out when it is the tile after the one before; type left out for a belt; Mk left out at Mk I; `b` = skin 'base'; settings = JSON of the rest. Example: `.0b` / `smelt.03b{"rc":0}` / `1a@dock.2`.
  - ALWAYS read buildings with `CX.cust.cells(id)` (or `CX.cust.dec(design)`), which gives `[{dx, dy, t, d, mk, sk, ...settings}]`; write with `CX.cust.enc(cells, w)`. Lines that cannot be read are skipped.
- Why packed: 12 full designs of a factory built in lines take about 3,200 characters of the cloud save; as a list of objects the same took about 47,500. Worst case (random): 98,000.
- `G.bp` (the last Copy) gains `x0`, `y0`, `lv` and its cells gain `mk` / `sv`. Paste ignores them: stamped machines still start at Mk I.
- If `G.cust` cannot be read (not an object), the list shows nothing and the value is left alone; on the next save of a design it is moved to `G.custBad`, never thrown away.
- A placed Factory Box is `{t:'box', cu:<design id>, spent, os?, acc, fu, fr}` (33p). `CX.cust.used(id)` counts those in this level, the parked levels and inside other designs. A design keeps `cu` for boxes in it (KEEPC).

## API (window.WLCogX.cust)
MAX, NAME_MAX, RAW_MAX, list(), cells(id), enc(cells, w), dec(design), raw(), copyAll(), fromCopy(), rename(id, name), del(id) (returns '' or the reason), used(id), draw(canvas, design, maxW, maxH), partsCost(design), open(editId). Also CX.openCustom(editId).
DOM hooks for tests: data-custom (the pill), data-copy-all, data-save-custom, data-card=custom, data-cu-all, data-cu-bp, data-cu-row, data-cu-pic, data-cu-n, data-cu-name (the name box), data-cu-ok, data-cu-ren, data-cu-del, data-cu-count.

## Still to build
- A4: boxes inside boxes (3 deep) from the inside, and the full Part A test list.
- The Custom pill opens a panel; when designs can be placed it may become a real tool group.

## Tests
dev-tests/cog-subfactory.js (browser, 20 checks: Edit and the path, what is hidden, the saved copy while inside, no achievements, free building, Escape, Keep the changes for two boxes, not enough coins, back without the changes, Make this one separate, a part's ways in and out, closing the game while inside, Coldiron Pass, a 390-wide touch screen), dev-tests/cog-box.js (browser, 22 checks: background measuring that leaves the level alone, measured rate against the real factory, price, placing, Escape and Stop placing, a box selling through a dock, power, sides and the jam finder, the Look card, a part with an input, an input-limited box, Remove, Copy leaving boxes out, a box inside a design, travel and Home on top, reload, a 390-wide touch screen), dev-tests/cog-custom.js (browser, 25 checks: Copy all, Save to Custom, names, delete, the two limits, travel and Home on top, reload, an unreadable G.cust, a 390-wide touch screen) and dev-tests/cog-custom-size.js (node, 6 checks with the game's own packer).
