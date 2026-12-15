# Cog Hollow: Explain (stage X1, build 2026-12-34u)

Jonah, Dec 15 13:50: "add an explanation for every item in an explanation tab".

## What players get
- An **Explain** button in the top row. It is not one of the essential buttons, so it shows after More is pressed (cog-more.js marks it by itself).
- A card, "Explain: every item", with every item of the game (60 today) in three groups, cheapest first: Dug from the ground, Parts (worth under 100), Big builds and inventions (worth 100 or more). Three buttons at the top jump to a group.
- Each item: its drawn icon, its name, and four lines.
  - **What it is**: a raw material / a liquid (it can travel in pipes) / a part (other machines use it) / a finished good (no other machine uses it) / left over (it is never the first thing a recipe makes, like Slag).
  - **Where it comes from**: the levels that have a patch of it, a deposit and its price if one can be bought, the game's own note for Ignonite Ore, and EVERY recipe that makes it: machine, tool tab, what goes in, what comes out, seconds.
  - **Used for**: everything machines make from it, the machines that burn it (Boiler, Heater), upgrades that take it, the big projects that need it, and Hollow Town (places one / asks for it). If nothing uses it: "Nothing else needs it: sell it at a dock."
  - **Sells for**: the list price, and what a dock pays right now when that is different (a better dock, the Lighthouse, the Heart).
- A **Recipe** button beside every made item opens its step-by-step page in the Recipe Book.

## How it is built (cog-explain.js, last in ADDONS)
- Every fact is read from the game's data each time the card opens: K.IT (name, price), K.BD[*].rec (recipes), CX.lv.LV[id].nodes (patches; Home's kinds are noted when the file loads, before any level is entered), CX.DEP, CX.rawNote, CX.pipes.LIQ, CX.cost (upgrade materials), CX.proj.PROJ (project stages), CX.town.PLOTS, CX.sell.
- The only table written by hand is FUEL = {boiler:[coal, water], heater:[coal]} (burning is code, not a recipe). The test checks each row against the machine's own description. A later machine that burns something without a recipe needs a row there.
- CX.explain = {open(jumpToItem), facts(item), all(), FUEL, GROUPS}.
- Nothing is saved. No game rule, price or recipe is touched. The wording of the lines is the builder's.

## Test
dev-tests/cog-explain.js (13 checks): the button and More; all items once with a really drawn icon and four lines; every price, recipe, level, deposit, project, town and upgrade fact against the data; fuel; plain examples; no secret names, plain letters only; the "right now" price; jump and Recipe buttons; the same card from Coldiron Pass and from a Puzzle Bench; nothing saved; a 390-wide touch screen.
