# Cog Hollow · Deep deposits (stage D0 of specs/cog-roadmap.md)

Jonah, Dec 16 ("GO"): 20 new deposits in four tiers and about 8 new machines. One tier per stage. EVERY NUMBER BELOW IS A FIRST GUESS
(Jonah set only the price and sell ranges); change them in the tier's file and here.

## Tier 1 (D0a, build 2026-12-35q, cog-deep1.js, test dev-tests/cog-deep1.js)

Deposits (Deposits panel, open everywhere, removable for the full price with the Gatherer off first). The raws have no patch of their own.

| Raw | Deposit price | Sells for |
|---|---|---|
| Cotton `cotton` | 300,000 | 8 |
| Marble `marble` | 350,000 | 8 |
| Quartz `quartz` | 400,000 | 10 |
| Graphite `graphite` | 500,000 | 12 |
| Bauxite `bauxite` | 600,000 | 14 |

New machines on the new **Deep** tab (no key). The tab shows once 250,000 coins have been earned in all (G.earned) or a Deep deposit stands on the map.

| Machine | Price | Power | Recipes |
|---|---|---|---|
| Loom `loom` | 8,000 | 5 | 3 thread = 1 cloth (3 s); 4 cloth + 1 silver bar = 1 tapestry (8 s) |
| Refinery `refinery` | 25,000 | 10 | 3 fused quartz = 1 silicon wafer (6 s); 3 graphite + 1 water = 1 pure graphite (5 s); 3 bauxite + 1 water = 1 alumina (6 s) |

New recipes ADDED at the end of existing machines (their old recipes and numbers are untouched):

| Machine | Recipe | Seconds |
|---|---|---|
| Wire Mill | 1 cotton = 1 thread | 1.5 |
| Stonecutter | 2 marble = 1 marble slab | 2 |
| Glassworks | 2 quartz + 1 coal = 1 fused quartz | 2.5 |
| Lathe | 1 marble slab = 1 marble column | 3 |
| Lathe | 1 pure graphite = 2 carbon brushes | 2 |
| Furnace | 2 alumina + 1 coal = 1 aluminium | 5 |
| Gear Press | 2 aluminium = 1 aluminium frame | 4 |
| Circuit Bench | 1 silicon wafer + 3 wire + 1 silver bar = 1 microchip | 6 |
| Grand Assembler | 4 carbon brushes + 6 wire = 1 electric motor | 8 |
| Builder's Yard | 4 marble columns + 2 marble slabs + 1 water = 1 marble fountain | 10 |

The five chains (3 steps each) and what things sell for:

| Chain | Steps | End product | Raws in one |
|---|---|---|---|
| cotton | thread 30 > cloth 120 > **tapestry 750** | Loom | 12 cotton |
| marble | slab 40 > column 110 > **fountain 1,000** | Builder's Yard | 12 marble |
| quartz | fused quartz 60 > silicon wafer 220 > **microchip 650** | Circuit Bench | 6 quartz |
| graphite | pure graphite 200 > carbon brush 110 > **electric motor 700** | Grand Assembler | 6 graphite |
| bauxite | alumina 250 > aluminium 600 > **aluminium frame 1,500** | Gear Press | 12 bauxite |

How the numbers were picked: a deposit is one patch, one Gatherer (30 a minute at Mk I). The end product is worth about 60 (cotton) to 125 (bauxite)
coins per raw dug, so a Mk I line pays a deposit back in roughly 2 to 3 hours (Ignonite: about 417 per ore at 2,500,000).

## How it is built (for D0b to D0d)
- Items in K.IT, machines in K.BD with `grp:'deep'` (the Deep tab: one entry in GRPS in cog-hollow.js and one word in CX.whereIs in cog-crafts.js).
- Extra recipes: `CX.deep1.ADD` pushes onto `K.BD[machine].rec` (never insert: b.rc is a recipe's index). Avoid a new recipe whose inputs are a subset of an
  older recipe's on the same machine (the first recipe that can run wins).
- Deposits: `CX.DEP.push([kind, price])`; where-from text in `CX.rawNote[kind]` (Recipe Book and Explain read it).
- Art: CX.itemArt and CX.machArt wraps. The Deep lock is a CX.locked wrap (`CX.deep1.open()`); later tiers can reuse it.
- Saves: nothing new (a deposit is [x, y, kind] in G.dep; the machines are ordinary buildings).
