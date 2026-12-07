# Achievements: two new tiers, and new secrets (PLAN ONLY, Dec 7)

Nothing here is built. It waits for Jonah's "go". Every number and name below is a PROPOSAL. The five existing tiers, their rewards and every goal already in use do not change.

## Part 1: two new tiers after Diamond

| Tier | Name (proposal) | Colour | Gradient | Tickets | Cap (share of Rebirth goal) | Bonus to all tickets |
|---|---|---|---|---|---|---|
| 6 | Obsidian | #7a5cff | near-black glass with a violet edge | 250,000 | 8% | +3% |
| 7 | Aurora | #5fe0a8 | green to blue to pink sweep | 1,000,000 | 12% | +5% |

- A.TIERS gets two entries. T_TIX, T_CAP and T_BONUS get two more numbers each; the first five stay 100 / 500 / 2,500 / 10,000 / 50,000, 0.5% / 1% / 2% / 3% / 5%, and 0 / 0 / 0 / +1% / +2%.
- Other name ideas if you do not like these: Ruby, Onyx, Opal, Starlight, Mythic.
- **Goals.** Each family with five tiers gets two more. Rule: the step from Platinum to Diamond is repeated (at least x1.5, at most x5) and rounded up to a tidy number. Families with fewer tiers (events, side quests, secrets) get nothing new.
- **Needs a check before building:** a goal that is a level number, or a count of things that exist (songs, prizes, pets, regions), must not be more than what exists. I will check each one against the game and cap it, and list the capped ones for you.
- The per-game score families (one per cabinet) follow the same rule; they are not in the table because their goals are made when the arcade starts.
- **Old saves:** p.at[family] already stores the tier index (0 to 4, Diamond = 4... stored as the count reached). Nothing is rewritten: tiers 6 and 7 simply become the next ones to earn. A Diamond save shows 5 of 7. No reward is paid twice, and nothing is taken away.
- **Text:** "x of y tiers unlocked" counts the new tiers; the bonus line becomes "Platinum, Diamond, Obsidian and Aurora tiers add +N% to all tickets".
- **Admin:** one row "Grant a tier (testing)" inside the Achievements admin controls only: pick a family, pick a tier.
- **Files:** new achievements-tiers7.js (tiers, numbers, goals table, admin row), a few hook lines in achievements.js. Test: new tiers show, old Diamond save keeps everything, rewards for tiers 1 to 5 are unchanged to the ticket.

### Proposed goals (id | category | today | tier 6 | tier 7)

| Family | Category | Goals today | Tier 6 | Tier 7 |
|---|---|---|---|---|
| snakeLevel | Games | 3, 5, 8, 12, 16 | 24 | 36 |
| brkLevel | Games | 3, 6, 10, 15, 20 | 30 | 45 |
| bossKills | Games | 1, 5, 20, 50, 100 | 200 | 400 |
| pongShutout | Games | 1, 5, 20, 50, 100 | 200 | 400 |
| memPerfect | Games | 1, 5, 20, 50, 100 | 200 | 400 |
| whackLevel | Games | 3, 5, 10, 15, 20 | 30 | 45 |
| whackKing | Games | 1, 3, 10, 25, 50 | 100 | 200 |
| whackCombo | Games | 10, 20, 30, 50, 80 | 130 | 210 |
| tileLvl | Games | 7, 9, 11, 12, 13 | 20 | 30 |
| tttStreak | Games | 2, 3, 5, 8, 12 | 18 | 27 |
| wpm | Games | 20, 40, 60, 80, 100 | 150 | 230 |
| minesHard | Games | 1, 5, 20, 50, 100 | 200 | 400 |
| c4Boss | Games | 1, 3, 10, 25, 50 | 100 | 200 |
| tdWave | Games | 5, 10, 25, 40, 60 | 90 | 140 |
| tdPerfect | Games | 3, 5, 10, 15, 25 | 42 | 70 |
| crossLevel | Games | 2, 5, 8, 12, 16 | 24 | 36 |
| stackLines | Games | 10, 20, 40, 80, 150 | 290 | 550 |
| rootHeight | Games | 5, 10, 25, 40, 60 | 90 | 140 |
| rootPulled | Games | 10, 50, 200, 500, 1000 | 2000 | 4000 |
| spaceWave | Games | 5, 10, 20, 30, 50 | 84 | 140 |
| secretsFound | Games | 1, 4, 8, 12, 15 | 23 | 35 |
| secretsChapters | Games | 1, 2, 3, 5, 6 | 9 | 14 |
| spaceBoss | Games | 1, 3, 10, 25, 50 | 100 | 200 |
| rootBoss | Games | 1, 3, 10, 25, 50 | 100 | 200 |
| mineGolem | Games | 1, 5, 20, 50, 100 | 200 | 400 |
| tdBoss | Games | 1, 5, 15, 40, 100 | 250 | 630 |
| mineDepth | Games | 10, 50, 100, 200, 300 | 450 | 680 |
| mineChests | Games | 3, 10, 25, 50, 100 | 200 | 400 |
| mineGemTree | Games | 1, 5, 15, 30, 60 | 120 | 240 |
| snowWave | Games | 5, 10, 20, 35, 50 | 75 | 120 |
| snowBoss | Games | 1, 5, 15, 40, 100 | 250 | 630 |
| snowPerfect | Games | 1, 5, 15, 40, 100 | 250 | 630 |
| snowClass_slinger | Games | 2, 5, 10, 20, 30 | 45 | 68 |
| snowClass_builder | Games | 2, 5, 10, 20, 30 | 45 | 68 |
| snowClass_medic | Games | 2, 5, 10, 20, 30 | 45 | 68 |
| snowClass_tank | Games | 2, 5, 10, 20, 30 | 45 | 68 |
| snowClass_sniper | Games | 2, 5, 10, 20, 30 | 45 | 68 |
| snowClass_trapper | Games | 2, 5, 10, 20, 30 | 45 | 68 |
| snowFeed | Games | 1, 10, 50, 150, 500 | 1700 | 5700 |
| evSeen | Games | 1, 10, 25, 50, 100 | 200 | 400 |
| snowAtlas | Games | 1, 2, 4, 6, 8 | 12 | 18 |
| snowRaids | Games | 1, 5, 15, 40, 100 | 250 | 630 |
| snowFort | Games | 1, 2, 3, 7, 11 | 18 | 29 |
| snowLoki | Games | 1, 3, 10, 25, 50 | 100 | 200 |
| snowExplore | Games | 10, 25, 50, 75, 100 | 150 | 230 |
| snowChest | Games | 1, 5, 15, 30, 40 | 60 | 90 |
| snowGuard | Games | 1, 3, 5, 10, 25 | 63 | 160 |
| snowBuild | Games | 10, 50, 150, 400, 1000 | 2500 | 6300 |
| minerLevel | Games | 5, 10, 15, 20, 30 | 45 | 68 |
| eduRight | Learning | 10, 100, 500, 2000, 10000 | 50000 | 250000 |
| eduStreak | Learning | 5, 10, 30, 60, 100 | 170 | 290 |
| learnTix | Learning | 1000, 10000, 100000, 1000000, 10000000 | 50000000 | 250000000 |
| learnG | Learning | 1, 3, 6, 10, 15 | 23 | 35 |
| traceRound | Learning | 5, 10, 20, 30, 40 | 60 | 90 |
| rebirths | Rebirth & Prestige | 1, 3, 10, 25, 50 | 100 | 200 |
| roadMiles | Rebirth & Prestige | 1, 5, 10, 16, 22 | 33 | 50 |
| fastRb | Rebirth & Prestige | 1, 2, 4, 12, 60 | 300 | 1500 |
| rbStreak | Rebirth & Prestige | 2, 3, 5, 7, 14 | 28 | 56 |
| prestige | Rebirth & Prestige | 1, 2, 3, 5, 10 | 20 | 40 |
| ptree | Rebirth & Prestige | 1, 3, 6, 10, 20 | 40 | 80 |
| mult | Rebirth & Prestige | 10, 50, 100, 200, 500 | 1300 | 3300 |
| wildPrizes | Rebirth & Prestige | 1, 3, 6, 10, 20 | 40 | 80 |
| expansions | Rebirth & Prestige | 10, 100, 500, 1000, 2000 | 4000 | 8000 |
| prizes | Collector | 25, 100, 200, 300, 350 | 530 | 800 |
| collections | Collector | 1, 5, 12, 20, 28 | 42 | 63 |
| rarity | Collector | 3, 4, 5, 6, 7 | 11 | 17 |
| avItems | Collector | 10, 25, 50, 100, 150 | 230 | 350 |
| capsules | Collector | 5, 25, 100, 500, 2000 | 8000 | 32000 |
| earned | Collector | 1000, 100000, 10000000, 10000000000, 1000000000000000 | 5000000000000000 | 25000000000000000 |
| variety | Explorer | 3, 8, 13, 17, 0 | 0 | 0 |
| targets | Explorer | 1, 5, 10, 14, 0 | 0 | 0 |
| modes | Explorer | 2, 4, 6, 9, 12 | 18 | 27 |
| plays | Explorer | 10, 50, 250, 1000, 5000 | 25000 | 130000 |
| hard | Explorer | 10, 50, 200, 500, 1000 | 2000 | 4000 |
| login | Streaks | 3, 7, 14, 30, 100 | 340 | 1200 |
| daily | Streaks | 1, 7, 30, 100, 365 | 1400 | 5200 |
| combo | Streaks | 3, 5, 8, 10, 15 | 23 | 35 |
| critters | Streaks | 1, 25, 100, 250, 1000 | 4000 | 16000 |
| jackpots | Streaks | 1, 10, 50, 200, 1000 | 5000 | 25000 |

## Part 2: three new secret achievements

All three: shown as a question mark until earned, no tickets, no Golden Stars, no prizes: a title only. None of them touches the castle secrets, and none of their text hints at them.

| Hidden name | How you get it (never shown) | Hint shown | Reward |
|---|---|---|---|
| Early Bird | Finish a game between 5 and 7 in the morning | "The arcade is quiet before breakfast." | Title: Early Bird |
| Full Circle | Play every cabinet on the floor in one day | "Say hello to everyone." | Title: Regular |
| Photo Finish | Beat your own best score on any cabinet by exactly 1 | "Just barely counts." | Title: By a Whisker |

**Secrets page (games-secrets.js).** The page has six places (Attic, Whispering Woods, Crystal Cave, Sunken Library, Clock Tower, Keeper's Vault). I propose NO new items there for now: its puzzles are a closed set that ends at the Vault, and an extra item would need a new puzzle to earn it. If you want one, tell me which place and I will plan a puzzle for it.

## Questions
See MORNING-REPORT.md, questions 129 to 132.
