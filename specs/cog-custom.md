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

## Save design
- `G.cust = {id:{n, w, h, c, ground, nodes, all, from, at}}` and `G.custN` (a counter; ids `c1`, `c2`, ... and default names never repeat). Shared by all levels, so NOT in CX.lv.PM; CX.pack carries it beside Home. Nothing is added to a save until the first design is saved.
  - `n` name · `w`, `h` size in tiles · `all:1` a Copy all (has docks) · `from` level id · `at` time saved.
  - `ground`: one digit a tile, row by row (cog-land.js G_ values after digging), or '' when all plain. `nodes`: `[[dx, dy, kind]]`.
  - `c`: the buildings PACKED INTO ONE STRING, one line each, in reading order: `[place@]type.way[Mk][b][{settings}]`. place = dy*w + dx in base 36, left out when it is the tile after the one before; type left out for a belt; Mk left out at Mk I; `b` = skin 'base'; settings = JSON of the rest. Example: `.0b` / `smelt.03b{"rc":0}` / `1a@dock.2`.
  - ALWAYS read buildings with `CX.cust.cells(id)` (or `CX.cust.dec(design)`), which gives `[{dx, dy, t, d, mk, sk, ...settings}]`; write with `CX.cust.enc(cells, w)`. Lines that cannot be read are skipped.
- Why packed: 12 full designs of a factory built in lines take about 3,200 characters of the cloud save; as a list of objects the same took about 47,500. Worst case (random): 98,000.
- `G.bp` (the last Copy) gains `x0`, `y0`, `lv` and its cells gain `mk` / `sv`. Paste ignores them: stamped machines still start at Mk I.
- If `G.cust` cannot be read (not an object), the list shows nothing and the value is left alone; on the next save of a design it is moved to `G.custBad`, never thrown away.
- A placed Factory Box (stage A2) will be `{t:'box', cu:<design id>, ...}`. `CX.cust.used(id)` already counts those in this level, the parked levels and inside other designs.

## API (window.WLCogX.cust)
MAX, NAME_MAX, RAW_MAX, list(), cells(id), enc(cells, w), dec(design), raw(), copyAll(), fromCopy(), rename(id, name), del(id) (returns '' or the reason), used(id), draw(canvas, design, maxW, maxH), partsCost(design), open(editId). Also CX.openCustom(editId).
DOM hooks for tests: data-custom (the pill), data-copy-all, data-save-custom, data-card=custom, data-cu-all, data-cu-bp, data-cu-row, data-cu-pic, data-cu-n, data-cu-name (the name box), data-cu-ok, data-cu-ren, data-cu-del, data-cu-count.

## Still to build
- A2: measuring a design (adds `rate` to it) and placing a Factory Box. The price is the full cost of everything inside (Jonah's pick): `partsCost` is list price only and does not yet count Mk upgrades or bought deposits.
- A3: the box's Look card and Edit into the subfactory. A4: boxes inside boxes (3 deep) and the full Part A test list.
- The Custom pill opens a panel; when designs can be placed it may become a real tool group.

## Tests
dev-tests/cog-custom.js (browser, 25 checks: Copy all, Save to Custom, names, delete, the two limits, travel and Home on top, reload, an unreadable G.cust, a 390-wide touch screen) and dev-tests/cog-custom-size.js (node, 6 checks with the game's own packer).
