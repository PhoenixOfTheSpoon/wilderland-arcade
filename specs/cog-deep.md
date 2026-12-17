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

## Tier 2 (D0b, build 2026-12-35r, cog-deep2.js, test dev-tests/cog-deep2.js)

| Raw | Deposit price | Sells for |
|---|---|---|
| Rubber Latex `rubber_latex` | 700,000 | 16 |
| Gold Ore `gold_ore` | 800,000 | 20 |
| Lithium `lithium` | 900,000 | 22 |
| Titanium Ore `titanium_ore` | 1,000,000 | 25 |
| Gemstone `gemstone` | 1,200,000 | 30 |

| Machine (Deep tab) | Price | Power | Recipes |
|---|---|---|---|
| Arc Furnace `arcf` | 60,000 | 25 | 4 titanium ore + 1 coal = 1 titanium ingot (8 s) |
| Gem Cutter `gemcut` | 40,000 | 8 | 3 gemstones = 1 cut gem (6 s); 4 cut gems = 1 laser crystal (10 s) |

Recipes added at the end of other machines: Furnace 2 latex + 1 coal = 1 rubber (4 s); Gear Press 2 rubber = 1 tyre (3 s); Smelter 2 gold ore = 1 gold bar (3 s);
Wire Mill 1 gold bar = 2 gold wire (2 s); Refinery 2 lithium + 1 water = 1 lithium salt (4 s); Blender 1 lithium salt + 1 carbon brush = 1 battery cell (3 s);
Lathe 1 titanium ingot = 2 titanium rods (3 s); Circuit Bench 1 microchip + 4 gold wire = 1 processor (8 s); Grand Assembler 2 tyres + 1 aluminium frame = 1 bicycle (8 s)
and 6 battery cells + 1 microchip = 1 battery pack (10 s); Assembler 6 titanium rods + 1 electric motor = 1 turbine (10 s) and 1 laser crystal + 1 battery cell +
2 titanium rods = 1 laser (10 s).

| Chain | Steps | End product | Raws in one |
|---|---|---|---|
| latex | rubber 300 > tyre 650 > **bicycle 3,000** (+ an aluminium frame) | Grand Assembler | 8 latex |
| gold | gold bar 400 > gold wire 230 > **processor 2,400** (+ a microchip) | Circuit Bench | 8 gold ore |
| lithium | lithium salt 420 > battery cell 600 (+ a carbon brush) > **battery pack 4,400** (+ a microchip) | Grand Assembler | 12 lithium |
| titanium | titanium ingot 900 > titanium rod 480 > **turbine 4,000** (+ an electric motor) | Assembler | 12 titanium ore |
| gemstone | cut gem 800 > laser crystal 3,000 > **laser 5,200** (+ a battery cell and 2 titanium rods) | Assembler | 12 gemstones |

About 190 (latex) to 300 (gemstone) coins per raw dug once the tier 1 parts are paid for. The tier 2 chains need tier 1 parts (aluminium frame, microchip,
carbon brush, electric motor), so a player buys tier 1 first.

## Tier 3 (D0c, build 2026-12-35s, cog-deep3.js, test dev-tests/cog-deep3.js)

| Raw | Deposit price | Sells for |
|---|---|---|
| Platinum Ore `platinum_ore` | 1,300,000 | 35 |
| Tungsten Ore `tungsten_ore` | 1,450,000 | 40 |
| Amber `amber` | 1,600,000 | 45 |
| Pearl `pearl` | 1,800,000 | 50 |
| Meteorite `meteorite` | 2,000,000 | 60 |

| Machine (Deep tab) | Price | Power | Recipes |
|---|---|---|---|
| Induction Forge `indf` | 150,000 | 30 | 3 platinum ore = 1 platinum ingot (6 s); 3 tungsten ore + 1 coal = 1 tungsten ingot (8 s); 2 star iron + 1 tungsten ingot = 1 star steel (10 s) |
| Fine Bench `fineb` | 100,000 | 12 | 3 platinum wire + 1 processor = 1 sensor (8 s); 2 sensors + 1 turbine = 1 weather station (15 s); 2 polished amber + 2 gold wire = 1 amber pendant (6 s); 4 polished pearls + 1 gold wire = 1 pearl strand (6 s); 3 amber pendants + 2 cut gems = 1 royal necklace (12 s); 2 star steel + 1 laser + 1 telescope = 1 great telescope (16 s) |

Recipes added at the end of other machines: Wire Mill 1 platinum ingot = 2 platinum wire (2 s); Lathe 1 tungsten ingot = 1 drill bit (4 s); Grand Assembler
4 drill bits + 1 electric motor + 1 battery pack = 1 mining drill (14 s); Gem Cutter 2 amber = 1 polished amber (4 s) and 2 pearls = 1 polished pearl (4 s);
Loom 3 pearl strands + 1 tapestry = 1 pearl gown (12 s); Arc Furnace 2 meteorite = 1 star iron (6 s).

| Chain | Steps | End product (all below the Ignonite Core's 20,000) | Raws in one |
|---|---|---|---|
| platinum | ingot 1,000 > platinum wire 550 > sensor 5,000 (+ processor) > **weather station 15,000** (+ turbine) | Fine Bench | 9 platinum ore |
| tungsten | ingot 1,200 > drill bit 1,500 > **mining drill 13,000** (+ electric motor + battery pack) | Grand Assembler | 12 tungsten ore |
| amber | polished amber 700 > amber pendant 2,400 (+ gold wire) > **royal necklace 9,500** (+ 2 cut gems) | Fine Bench | 12 amber |
| pearl | polished pearl 550 > pearl strand 2,600 (+ gold wire) > **pearl gown 10,000** (+ tapestry) | Loom | 24 pearls |
| meteorite | star iron 900 > star steel 3,600 (+ tungsten ingot) > **great telescope 16,000** (+ laser + telescope) | Fine Bench | 8 meteorite |

## Tier 4 (D0d, build 2026-12-35t, cog-deep4.js, test dev-tests/cog-deep4.js)

Jonah: "if they cost more than ignonite they have to sell for more than ignonite and be part of processes that make it worth SO MUCH and complicated stuff".

| Raw | Deposit price | Sells for |
|---|---|---|
| Aurorite `aurorite` | 3,000,000 | 80 |
| Sunstone `sunstone` | 4,000,000 | 100 |
| Stormquartz `stormquartz` | 5,500,000 | 130 |
| Frostcore `frostcore` | 7,500,000 | 170 |
| Celestium `celestium` | 10,000,000 | 220 |

| Machine (Deep tab) | Price | Power | Recipes |
|---|---|---|---|
| Aether Crucible `aethc` | 400,000 | 40 | 3 aurorite = 1 aurora ingot (8 s); 2 cut sunstone + 1 Ignonite ingot = 1 sun crystal (10 s); 4 stormquartz = 1 charged quartz (8 s); 3 celestium + 1 Ignonite filament = 1 celestial ingot (10 s) |
| Master Assembler `master` | 750,000 | 50 | 2 light cores + 1 Ignonite Core + 1 weather station = Aurora Lighthouse (20 s); 3 solar panels + 2 battery packs + 1 aluminium frame = Sun Glider (24 s); 2 storm brains + 1 automaton + 2 battery packs = Clockwork Guardian (20 s); 3 cryo engines + 1 Ignonite Core + 2 processors = Ice Breaker (28 s); 2 star engines + 1 great telescope + 1 weather station = Celestial Orrery (30 s) |

Recipes added at the end of other machines: Gem Cutter 2 sunstone = 1 cut sunstone (6 s); Wire Mill 1 aurora ingot = 2 aurora wire (3 s); Fine Bench 4 aurora wire +
1 sensor = 1 light core (12 s), 4 solar lenses + 1 processor = 1 solar panel (14 s), 2 storm chips + 1 processor = 1 storm brain (12 s); Glassworks 1 sun crystal +
2 lenses = 1 solar lens (6 s); Circuit Bench 1 charged quartz + 1 microchip + 2 platinum wire = 1 storm chip (8 s); Induction Forge 3 frostcore + 1 water = 1 frost
crystal (8 s), 2 celestial ingots + 1 star steel = 1 celestial alloy (14 s); Lathe 1 frost crystal = 2 frost rods (4 s); Arc Furnace 2 frost rods + 1 star steel =
1 cryo coil (10 s); Assembler 2 cryo coils + 1 turbine + 1 sensor = 1 cryo engine (14 s); Gear Press 1 celestial alloy = 4 celestial gears (6 s); Grand Assembler
6 celestial gears + 1 Ignonite Core = 1 star engine (16 s).

| Chain | Steps | End product (Master Assembler) | Raws in one |
|---|---|---|---|
| aurorite | aurora ingot 4,000 > aurora wire 2,200 > light core 16,000 | **Aurora Lighthouse 80,000** (+ Ignonite Core + weather station) | 12 aurorite |
| sunstone | cut sunstone 2,500 > sun crystal 7,500 (+ Ignonite ingot) > solar lens 9,000 > solar panel 42,000 | **Sun Glider 150,000** (+ 2 battery packs + aluminium frame) | 48 sunstone |
| stormquartz | charged quartz 6,000 > storm chip 9,500 > storm brain 24,000 | **Clockwork Guardian 75,000** (+ automaton + 2 battery packs) | 16 stormquartz |
| frostcore | frost crystal 7,000 > frost rod 4,000 > cryo coil 13,000 > cryo engine 40,000 | **Ice Breaker 180,000** (+ Ignonite Core + 2 processors) | 18 frostcore |
| celestium | celestial ingot 12,000 (+ Ignonite filament) > celestial alloy 30,000 > celestial gear 8,500 > star engine 80,000 (+ Ignonite Core) | **Celestial Orrery 250,000** (+ great telescope + weather station) | 18 celestium |

Every tier 4 chain needs at least one tier 3 part and either an Ignonite part or tier 2 parts, so a player needs most of the earlier deposits first.
Roughly 2,000 to 3,000 coins of value added per raw dug (Ignonite: about 417 per ore).

## How it is built (for D0b to D0d)
- Items in K.IT, machines in K.BD with `grp:'deep'` (the Deep tab: one entry in GRPS in cog-hollow.js and one word in CX.whereIs in cog-crafts.js).
- Extra recipes: `CX.deep1.ADD` pushes onto `K.BD[machine].rec` (never insert: b.rc is a recipe's index). Avoid a new recipe whose inputs are a subset of an
  older recipe's on the same machine (the first recipe that can run wins).
- Deposits: `CX.DEP.push([kind, price])`; where-from text in `CX.rawNote[kind]` (Recipe Book and Explain read it).
- Art: CX.itemArt and CX.machArt wraps. The Deep lock is a CX.locked wrap (`CX.deep1.open()`); later tiers can reuse it.
- Saves: nothing new (a deposit is [x, y, kind] in G.dep; the machines are ordinary buildings).
