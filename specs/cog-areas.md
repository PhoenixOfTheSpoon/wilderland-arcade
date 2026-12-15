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

## Still to build
B2 overview mode (money, jams, power heat map) · B3 storage network (Network Chest + Network Port) · B4 pipes for water and oil.
