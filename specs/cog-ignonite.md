# Cog Hollow · Ignonite (build 2026-12-33n, cog-ignonite.js)

Jonah, Dec 14 15:18: a super expensive deposit and four Ignonite-only machines in a chain that ends in a core worth 20,000 coins.

## What Jonah picked
- The deposit costs 2,500,000 coins (Deposits panel). It can be removed like any other bought deposit: full price back, Gatherer off first.
- Four machines that take nothing but Ignonite: Crusher, Crucible, Drawing Mill, Core Forge.
- The Ignonite Core sells for 20,000 coins.

## The chain (recipe amounts are the roadmap's suggestion)
| Machine (Factory tab, no key) | In | Out | Seconds | Power | Price |
|---|---|---|---|---|---|
| Ignonite Crusher `ign_crush` | 2 ore | 1 dust | 3 | 8 | 5,000 |
| Ignonite Crucible `ign_cruc` | 3 dust | 1 ingot | 12 | 20 | 20,000 |
| Ignonite Drawing Mill `ign_draw` | 1 ingot | 2 filament | 4 | 8 | 15,000 |
| Ignonite Core Forge `ign_core` | 4 ingots + 8 filament | 1 core | 30 | 30 | 100,000 |

One core = 8 ingots = 24 dust = 48 ore. One Mk I Gatherer on the deposit digs 30 ore a minute, so about one core every 96 seconds (12,500 coins a minute) before upgrades and research.

Sell values: ore 40, dust 100, ingot 400, filament 250, core 20,000.

FIRST GUESS (Jonah may change any of these): the four machine prices, the seconds, the power, and what ore, dust, ingot and filament sell for.

## How it is built
- Items `ignonite_ore / _dust / _ingot / _filament / _core` added to K.IT; machines added to K.BD with ordinary `rec`, so cards, Mk upgrades, power, wear, jam finder, skins, blueprints, Stats, Worth and the Recipe Book treat them like any machine.
- `CX.accept` wrap: an Ignonite machine refuses anything that is not an input of its recipe (other machines let strangers pass through; these do not). It holds two rounds of each input (the Core Forge needs 8 filament, more than the usual 6).
- Deposit: `CX.DEP.push(['ignonite_ore', 2500000])`. A bought one is `[x, y, 'ignonite_ore']` in G.dep (per level, already in PM). No new save fields.
- Recipe Book: `CX.rawNote[kind]` (read by cog-crafts.js patchOf / chain) says where a raw thing with no patch of its own comes from.
- Art: CX.itemArt (five items) and CX.machArt (four machines), drawn, no emoji.

## Tests
dev-tests/cog-ignonite.js (14), dev-tests/cog-deposits.js (now expects 12 deposits).
