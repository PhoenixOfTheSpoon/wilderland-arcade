// Wilderland Arcade · ARCFALL KINGDOM part 8a (arcfall-evo-data.js, 44a): the 195 EVOLUTIONS of Jonah's class tree (doc "Arcfall: Class Tree", tab "Class moves"). One line = one class: Name | move | what it does | how it works. The indent is the tier: 1 space T1 (level 50, key V), 2 T2 (150, R), 3 T3 (250, T).
// "How" is a list of parts, split by ; · each part: kind key=value ... The kinds are explained in arcfall-evo.js. The damage is worked out from the tier, so a part only says its share (w, 1 = all of it).
(function () {
'use strict';
const D = window.WLArcData; if (!D) return;
const T = `
fighter
 Knight|Shield wall|A big shield stops every hit and shot for 4 seconds, then pushes everyone back|buff life=4 safe col=a8c8f0 vis=shield; area R=150 wait=4 kb=460 stun=1 col=cfe0ff
  Guardian|Guardian ring|Nobody can hurt you inside a ring for 5 seconds|zone at=me R=140 n=10 ev=.5 out block col=8fb4ff vis=rune; buff life=5 safe
   Living Fortress|Walking castle|You become a castle for 10 seconds: slow, almost unbreakable, with cannons on every side|form life=10 sheet=golem-t6 size=170 guard=.9 spd=-.25 col=b8b4c4; shots n=6 vol=10 ev=1 sp=6.28 r=11 boom=55 vis=ball col=5a5468
   Aegis Lord|Mirror shield|For 8 seconds every hit and shot flies back, twice as strong|buff life=8 refl=2 safe col=ffe08a vis=shield; area R=170 n=2 ev=7.6 col=ffe9a8
   Titan Shield|Titan size|You grow huge and every step shakes the ground|form life=12 size=215 guard=.7 R=170 stun=.4 col=c89060 vis=rock
  Dragon Knight|Dragon breath|A long cone of fire that keeps burning|cone R=270 n=6 ev=.22 a=.5 burn col=ff7a2e vis=fire
   Dragon Emperor|Dragon form|You turn into a dragon for 12 seconds, fly over everything and breathe fire|form life=12 sheet=salamander-t6 size=200 fly guard=.5 col=ffb02e w=.4; cone R=260 n=16 ev=.7 a=.55 burn col=ff7a2e vis=fire w=.6
   Dragon Slayer|Slayer’s leap|Jump on the biggest enemy near you. Four times the damage on wardens|rush n=1 big boss=4 slam=150 col=ff5d5d vis=sword
   Wyrm Rider|Call the wyrm|Ride a green wyrm for 12 seconds. It bites and spits fire while you fight|form life=12 mount=serpent-t5 size=170 spd=.35 guard=.4 col=7be08a w=.5; shots n=3 vol=12 ev=1 sp=.4 r=11 boom=50 burn vis=fire col=8ae060 w=.5
  Warlord|To me!|Four soldiers fight beside you for 15 seconds|help n=4 life=15 sheet=bandit-t4 col=ff6b6b
   War God|Rain of weapons|Giant swords, axes and spears fall from the sky all around you|rain n=34 life=4 R=280 r=52 vis=sword col=ffb35c
   Banner Lord|Great banner|A flag in the ground: more damage, healing and faster moves near it for 12 seconds|zone at=me R=190 n=12 ev=1 heal col=ffd166 vis=flag w=.6; buff life=12 dmg=.6 spd=.15 quick
   High King|Royal guard|Eight golden guards surround you and strike everything that comes close|orbit n=8 R=95 life=14 vis=guard col=ffd166 block
 Blademaster|Five cuts|Five very fast cuts in a row, each one stronger|cone R=120 n=5 ev=.13 a=1.2 up col=eef4ff vis=cut
  Samurai|Quick draw|Stand still for a moment, then one cut goes through everything in a long line|beam len=430 wid=54 wait=.4 n=1 dash col=ffffff vis=cut
   Ronin|One against all|The more enemies are near you, the harder you hit, for 10 seconds|buff life=10 crowd=.18 crit=.2 col=c0c8d8; area R=150 n=4 ev=2.5 col=dfe6f0 vis=cut
   Moon Cutter|Crescent moons|Seven moon blades fly out and come back to you|shots n=7 sp=6.28 back r=20 v=340 life=2.4 pierce=99 vis=moon col=dfeaff h=3
   Sword Saint|Perfect counter|The next hit does nothing to you, and everyone near you takes a huge cut|buff life=8 counter=1 col=fff0b0 vis=ring; area R=230 n=1 onhit col=fff6d0 vis=cut
  Dual Blade|Second sword|For 8 seconds every swing hits twice|buff life=8 twice=1 spd=.1 col=8fb0ff; area R=120 n=3 ev=.2 w=.4 vis=cut col=ff8a8a
   Hundred Blades|Hundred blades|Many swords circle you, then fly at the enemies|orbit n=14 R=85 life=7 end vis=sword col=e8eef8
   Blade Storm|Blade storm|You are a tornado of cuts for 6 seconds and can walk while you spin|area R=135 n=24 ev=.25 follow block col=7fe0d8 vis=whirl
   Twin Dragon|Fire and ice dragon|A fire dragon and an ice dragon burst out of your swords|shots n=1 r=30 v=330 hom pierce=99 life=3 vis=dragon col=ff7a3c w=.5 burn h=3; shots n=1 r=30 v=300 hom pierce=99 life=3 vis=dragon col=7cd0ff w=.5 slow=2 h=3
  Spellblade|Magic edge|For 10 seconds every swing sends out a wave of magic|buff life=10 wave=1 dmg=.25 col=b98cff vis=ring; area R=130 w=.4 col=b98cff
   Rune Knight|Seven runes|Seven runes light up one after another, each makes you stronger. The last one explodes|buff life=9 ramp=.15 rt=1 col=5aa8ff vis=rune; area R=260 wait=7 col=7cc7ff vis=rune kb=400
   Void Blade|Cut through space|A tear in the air pulls enemies in and closes on them|zone R=210 n=8 ev=.35 pull col=8a4dff vis=hole w=.4; zone R=210 n=1 wait=2.9 col=c08aff vis=ring w=.6
   Star Saber|Falling star slash|Your sword grows into a beam of starlight and sweeps half the screen|beam len=520 wid=70 n=9 ev=.12 sweep=3.4 col=ffe98a vis=star
 Berserker|Rage|More damage and speed for 8 seconds, the more hearts you miss the stronger|buff life=8 dmg=.35 miss=1 spd=.2 col=ff4d4d vis=ring; area R=120 w=.5 col=ff7a6a
  Warbringer|War drums|Each hit makes the next one stronger, up to three times as strong|buff life=12 stack=.12 col=ff6a4a vis=ring; area R=170 n=4 ev=1.5 col=ffa080 kb=200
   Rage King|Endless rage|Rage lasts as long as you keep hitting something|buff life=6 more=1.2 dmg=.7 spd=.25 crit=.15 col=ff3030 vis=ring; area R=190 n=3 ev=.5 col=ff5a4a burn
   Avatar of War|Giant of war|You become a burning giant with a huge axe for 12 seconds|form life=12 size=225 guard=.6 dmg=.5 R=180 burn col=ff8a2e vis=fire
   Red Tyrant|Terror|Weak enemies run away, strong ones shake with fear and take double damage|deb R=420 fear=6 weak=1 life=8 col=ff2e4d; area R=300 n=5 ev=1 col=c0203a vis=skull
  Beast Warrior|Bear shape|You are as strong as a bear for 10 seconds, with big claws and extra hearts|form life=10 size=165 guard=.45 heal=6 R=125 dmg=.3 col=b07a4a vis=cut
   Bear King|King of bears|A giant bear in armour, and two bears follow you|form life=12 size=215 guard=.6 heal=8 R=165 col=d0a050 vis=cut w=.6; help n=2 life=12 sheet=boar-t6 size=130 col=d0a050 w=.4
   Werewolf|Full moon|A werewolf for 15 seconds, very fast, every bite heals you. Longer at night|form life=15 sheet=wolf-t6 size=165 spd=.4 steal night=1.5 R=110 col=c0c8e8 vis=cut
   Primal Titan|Ancient beast|A mossy titan that throws rocks and stomps for 12 seconds|form life=12 sheet=treant-t6 size=215 guard=.6 R=170 stun=.4 col=8ab060 w=.6; rain n=12 life=11 R=320 r=48 vis=rock col=9a8a70 w=.4
  Earthbreaker|Rock wave|A wave of rocks runs away from you and throws enemies up|beam len=400 wid=80 n=5 ev=.11 walk stun=1 col=b08a5a vis=rock
   Mountain King|Raise the mountain|Stone peaks rise in a ring and lock the enemies in with you|zone at=me R=230 n=10 ev=.8 in col=a8b0bc vis=spike slow=1; buff life=8 guard=.5 dmg=.4
   Quake Lord|Earthquake|The whole screen shakes for 5 seconds. Everyone on the ground takes damage and falls|all n=10 ev=.5 stun=.35 shake vis=rock col=d0b060
   Volcano Fist|Volcano|Punch the ground: a volcano grows and throws lava for 10 seconds|zone R=95 n=20 ev=.5 burn col=ff6a1e vis=volcano w=.4; rain n=24 life=10 R=260 r=46 at=aim vis=fire burn col=ff7a2e w=.6
ranger
 Beastmaster|Wolf friend|A wolf fights beside you for 25 seconds|help n=1 life=25 sheet=wolf-t4 size=96 col=9ad07a
  Wolf Lord|Wolf pack|Four wolves hunt with you for 20 seconds|help n=4 life=20 sheet=wolf-t4 size=92 col=b0b8c8
   Moon Alpha|Moon pack|Seven ghost wolves. Stronger at night|help n=7 life=18 sheet=wolf-t5 size=94 ghost night=1.4 col=c8d8ff
   Fenrir|Fenrir|One gigantic wolf breaks its chains and freezes whoever it bites|help n=1 life=20 sheet=wolf-t6 size=210 stun=1 reach=70 col=7cd0ff
   Wild Hunt|The hunt rides|A huge ghost pack runs across the screen and through everything|shots n=12 side vol=2 ev=.7 r=30 v=430 life=2.6 pierce=99 vis=@e/wolf-t5 ghost col=8ae0a0 h=5
  Falconer|Diving falcons|Three falcons dive on your targets again and again|rush none n=14 ev=.5 bird vis=bird col=c89a60
   Griffin Rider|Griffin flight|Fly on a griffin for 12 seconds and shoot from the air. Nobody on the ground can reach you|form life=12 mount=harpy-t6 size=180 fly safe spd=.3 col=ffd98a w=0; shots n=5 vol=12 ev=1 sp=.5 vis=arrow r=8 v=620 col=ffd166
   Phoenix Master|Phoenix|A fire bird circles you. If you fall, it brings you back with half your hearts|orbit n=1 R=90 life=20 vis=phoenix col=ff8a2e burn r=34; buff life=30 revive=.5 col=ff9a3c
   Raven King|Cloud of ravens|Hundreds of ravens hide you and pick at every enemy around you|area R=190 n=20 ev=.5 follow col=3a3450 vis=birds; buff life=10 hide guard=.6
  Druid|Roots and flowers|Roots hold the enemies while flowers heal you|deb R=260 stun=2.5 life=3 col=6fbf5a vis=thorn; zone at=me R=230 n=6 ev=.6 heal col=8ae070 vis=leaf
   World Tree|World tree|A giant tree grows for 15 seconds, heals you and hits enemies with its branches|zone at=me R=240 n=22 ev=.68 heal slow=1 col=7ad05a vis=tree
   Shapeshifter|Any shape|Stand still for the bear, walk for the wolf, dash for the eagle: strong, fast or flying|form life=15 shape size=165 guard=.4 spd=.2 R=130 col=c8a070 vis=cut
   Nature Caller|Nature wakes up|Trees and bushes attack your enemies|help n=5 life=15 sheet=treant-t4 size=120 stun=.4 col=8ad060 w=.6; all n=6 ev=2 stun=.5 vis=thorn col=7ad05a w=.4
 Sniper|Long shot|Aim for a moment, then one arrow flies through everything on the screen|beam len=760 wid=36 wait=.7 n=1 bow col=ffe9a8 vis=line
  Deadeye|Weak spot|Your next three arrows are always critical hits and much stronger|buff life=20 arrows=3 am=2.6 col=ff6b6b vis=target
   Fate Archer|It was always going to hit|For 10 seconds your arrows find a target by themselves|buff life=10 seek=1 am=1.6 free col=ffe08a vis=target; shots n=6 hom sp=2 vis=arrow v=480 life=2 col=ffe08a w=.5
   One Shot|One shot|One arrow with all your power|beam len=900 wid=46 wait=1 n=1 col=ff3b3b vis=line w=1.5 shake
   Bullseye King|Winning streak|Every hit in a row does more damage. A miss starts again|buff life=15 stack=.15 crit=.2 free col=ff7070 vis=target; shots n=3 hom vol=4 ev=1 sp=.5 vis=arrow v=560 life=1.6 col=ffd166 w=.5
  Bomb Archer|Bomb arrows|Five exploding arrows|shots n=1 vol=5 ev=.28 r=9 v=520 boom=85 vis=bomb col=ff9a3c
   Mega Bomber|Mega bomb|One enormous bomb. Then run|zone R=300 n=1 wait=2.4 at=me kb=700 col=ffb02e vis=bomb shake
   Firework Master|Grand finale|Rockets in every colour jump from enemy to enemy|shots n=3 vol=7 ev=.35 sp=1.6 hom r=9 v=400 life=2.2 boom=70 vis=rocket rainbow
   Rocket Ranger|Rocket swarm|Twenty small rockets that follow enemies|shots n=5 vol=4 ev=.25 sp=3 hom r=9 v=380 life=2.6 boom=58 vis=rocket col=ff5d5d
  Ghost Shot|Ghost cloak|Invisible for 5 seconds. Your first shot does triple damage|buff life=5 hide arrows=1 am=5 col=dfe8f0
   Silent Death|Silent death|Invisible for 8 seconds, and shooting does not show where you are|buff life=8 hide stay am=2.2 free col=8a86a0
   Phantom|Phantom walk|Walk through trees, houses and enemies for 8 seconds. Everyone you touch gets hurt|form life=8 fly ghost safe R=70 spd=.3 col=9fd6ff
   Mist Walker|Thick mist|Mist covers the screen. Enemies cannot find you, you see them all|buff life=9 hide stay mist am=1.7 col=e0e6ee; all n=9 ev=1 vis=orb col=e8eef6 w=.6
 Windrunner|Tailwind|Very fast for 6 seconds, and arrows fly while you run|buff life=6 spd=.45 free col=9fe0ff vis=ring; shots n=1 vol=10 ev=.55 aim r=6 v=640 vis=arrow col=cfeeff
  Storm Archer|Thunder arrow|Where the arrow lands, lightning strikes five times|zone R=110 n=5 ev=.3 col=ffe45a vis=bolt stun=.3
   Chain Lightning|Endless chain|One lightning jumps from enemy to enemy until all are hit twice|chain n=24 ev=.08 col=ffe45a
   Thunder God|Wrath of thunder|Lightning hits every enemy on the screen for 6 seconds|all n=10 ev=.6 vis=bolt col=fff0a0 stun=.25
   Sky Breaker|Break the sky|One huge storm arrow falls from the clouds|zone R=210 n=1 wait=.9 col=9fd0ff vis=drop kb=600 shake w=.7; zone R=210 n=5 ev=.35 wait=1 vis=bolt col=cfe6ff w=.3
  Arrow Rain|Rain of arrows|Arrows fall on a big circle for 4 seconds|rain n=36 life=4 R=170 r=34 at=aim vis=arrow col=d8c890
   Thousand Arrows|Thousand arrows|The sky goes dark, then arrows fall everywhere|rain n=110 life=6 R=520 r=34 vis=arrow dark col=e0d0a0
   Endless Quiver|Never stop|For 10 seconds you shoot ten arrows a second|shots n=1 vol=100 ev=.1 aim sp=.12 jit r=6 v=680 vis=arrow col=c08aff
   Star Rain|Star rain|Gold star arrows fall and leave small stars that explode|rain n=30 life=5 R=330 r=44 vis=star col=ffd84d w=.6; trap n=9 R=260 r=60 wait=1 life=7 vis=star col=ffd84d w=.4
  Tempest|Tornado|A tornado pulls enemies in and spins them around|tor n=1 life=7 R=120 col=b8c8d8
   Hurricane King|Eye of the storm|A hurricane turns around you for 10 seconds. In the middle it is calm|area R=240 n=20 ev=.5 follow block spin col=8ac0d8 vis=whirl; buff life=10 guard=.5
   Tornado Lord|Seven tornadoes|Seven tornadoes chase the enemies by themselves|tor n=7 life=9 R=72 col=d8c8a0
   Sky Emperor|Throne of clouds|You rise on a cloud, out of reach, and rule the wind for 10 seconds|form life=10 fly safe cloud col=e8f4ff w=0; all n=10 ev=1 vis=wind col=cfe8ff kb=260
mage
 Elementalist|Three elements|A fire, an ice and a lightning ball fly out together|shots n=1 off=-.28 r=15 v=430 boom=70 burn vis=fire col=ff8a3c w=.34; shots n=1 r=15 v=430 boom=70 stun=1 vis=ice col=9fe0ff w=.33; shots n=1 off=.28 r=15 v=430 boom=70 vis=bolt col=ffe45a w=.33
  Pyromancer|Wall of fire|A wall of fire moves forward and burns everything|tor n=1 wall life=4 R=120 v=120 burn col=ff7a2e
   Sun Lord|Small sun|A sun over your head burns everyone near you for 12 seconds|area R=230 n=24 ev=.5 follow burn col=ffd84d vis=sun
   Inferno|Inferno|The whole ground catches fire, except where you stand|all n=14 ev=.5 burn vis=fire col=ff6a1e far=70
   Meteor Mage|Meteor shower|Nine burning meteors, the last one is giant|rain n=8 life=3 R=260 r=80 hom vis=meteor burn col=ff7a2e w=.6; zone R=230 n=1 wait=3.6 vis=drop burn kb=500 shake col=ff7a2e w=.5
  Stormcaller|Thunder cloud|A cloud follows your enemies and strikes them for 8 seconds|tor n=1 life=8 R=120 v=150 vis=cloud col=ffe45a
   Lightning Lord|Become lightning|You are lightning for 5 seconds and flash through enemies|rush n=10 ev=.42 safe col=fff0a0 vis=bolt
   Plasma Mage|Plasma ball|A slow ball that shoots beams at everything it passes, then bursts|tor n=1 life=6 R=190 v=70 vis=plasma col=e07aff w=.7; zone R=200 n=1 wait=6 col=e07aff vis=ring w=.3
   Heaven’s Smiter|Wrath of the heavens|The clouds open, and pillars of holy light strike every enemy again and again|all n=9 ev=.6 vis=pillar col=fff0b0 dark stun=.3
  Geomancer|Stone fists|Two giant stone hands clap together on the enemies|zone R=130 n=1 wait=.6 stun=1.6 col=a89880 vis=fists shake
   Crystal Mage|Crystal garden|Sharp crystals grow everywhere and shoot splinters|trap n=9 R=220 r=90 life=12 again=1.4 vis=crystal col=c08aff
   Lava Mage|River of lava|A river of lava flows where you point and stays for 10 seconds|beam len=430 wid=95 n=20 ev=.5 stay burn slow=1 col=ff6a1e vis=lava
   World Shaper|Move the world|The land folds up: hills throw enemies together, then it all falls flat|zone R=330 n=6 ev=.4 pull col=8ac070 vis=rock w=.4; zone R=330 n=1 wait=2.6 stun=1.5 shake col=c0a070 vis=ring w=.6
 Arcanist|Magic beam|A long beam of pure magic that you can turn|beam len=420 wid=40 n=12 ev=.15 col=ff8af0 vis=beam
  Runesmith|Rune trap|Three signs on the ground that explode when an enemy steps on them|trap n=3 R=90 r=100 life=20 vis=rune col=3fe0c0
   Weapon Enchanter|Dancing weapons|Six magic weapons fight by themselves for 15 seconds|help n=6 life=15 vis=sword size=54 fly col=c08aff
   Seal Master|Great seal|Every enemy on the screen is locked in place for 4 seconds|deb all stun=4 weak=.3 life=5 col=ff5d5d vis=rune; all n=4 ev=1 vis=rune col=ff6b6b
   Rune God|Golden runes|Runes fill the whole screen and go off one after another|rain n=42 life=5 R=430 r=62 vis=rune col=ffd84d
  Star Mage|Falling stars|Five stars fall on the strongest enemies|rain n=5 life=1.4 R=300 r=78 hom vis=star col=ffe45a
   Galaxy Mage|Planets|Six planets circle you, hit enemies and stop shots for 15 seconds|orbit n=6 R=115 life=15 r=26 block vis=planet rainbow
   Supernova|Supernova|You shine brighter for 3 seconds, then a gigantic blast|buff life=3 guard=.5 col=fff0b0 vis=sun; area R=430 n=1 wait=2.6 kb=500 shake col=fff0b0 vis=burst
   Black Hole|Black hole|Pulls everything in, gets smaller, then bursts|zone R=280 n=10 ev=.4 pull col=ff9a3c vis=hole w=.5; zone R=250 n=1 wait=4.2 kb=500 shake col=ffb35c vis=burst w=.5
  Illusionist|Two copies|Two copies of you appear and fight|help n=2 life=15 copy col=ff9ad8
   Mirror King|Hall of mirrors|Eight copies fight all around you|help n=8 life=14 copy col=dfeaff
   Dream Master|Sleep|Everyone falls asleep. The first hit on a sleeper does triple damage|deb all sleep=6 life=6 col=c8b0ff vis=moon; all n=2 ev=6.2 vis=star col=d8c8ff w=.7
   Nightmare|Nightmare|Shadow monsters chase your enemies, who run around in panic|help n=5 life=13 sheet=ghost-t5 size=100 ghost fly col=8a4dff w=.7; deb all fear=5 life=5 col=6a3dc0; all n=4 ev=1.3 vis=eye col=ff3b5d w=.3
 Chronomancer|Slow time|Everyone but you is much slower for 5 seconds|deb all slow=5 weak=.25 life=5 col=ffd9a0 vis=clock; all n=5 ev=1 vis=clock col=ffd9a0
  Time Keeper|Time bubble|Enemies and shots inside a big bubble stand still for 4 seconds|zone R=190 n=8 ev=.5 stun=.7 block col=7cb0ff vis=clock
   Time God|Stop the world|Time stops for 6 seconds. Then all of it lands at once|deb all stun=6 life=6 stop col=fff0b0 vis=clock; all n=1 wait=6 vis=clock col=ffe08a w=1.2
   Clockwork King|Clock army|Six clock soldiers and a giant gear roll over the enemies|help n=6 life=14 sheet=automaton-t4 size=92 col=d8a850 w=.6; tor n=1 life=10 R=90 v=190 vis=gear col=d8a850 w=.4
   Eternal|Eternal|For 8 seconds you cannot lose hearts and your moves come back very fast|buff life=8 safe nocd dmg=.6 col=f4f4ff vis=ring; area R=160 n=8 ev=1 follow col=ffffff
  Rewinder|Rewind|Go back to where you were 4 seconds ago, with the hearts you had then|sp do=rewind; area R=170 n=2 ev=.25 col=7be08a vis=clock
   Paradox|Past self|Two selves from the past fight beside you, and you go back to your best hearts|sp do=best; help n=2 life=16 copy rate=.5 col=c0c0d0
   Second Chance|Second chance|If you fall in the next 20 seconds, time turns back and you have all your hearts|buff life=20 revive=1 col=ffb35c vis=clock; area R=210 n=4 ev=.4 vis=clock col=ffb35c
   Future Seer|I saw that|For 8 seconds you dodge every attack by yourself and hit back|buff life=8 dodge refl=3 safe col=9fc0ff vis=eye; area R=170 n=8 ev=1 follow vis=cut col=9fc0ff w=.6
  Time Thief|Steal time|Enemies get slow, and you get all the speed they lose|deb R=360 slow=7 weak=.3 life=7 col=c8a070 vis=clock; buff life=7 spd=.5 quick dmg=.3 col=c8a070; area R=200 n=3 ev=.4 vis=clock col=d8b080
   Lightspeed|Lightspeed|You hit every enemy on the screen before anyone can blink|rush n=18 ev=.07 safe col=cfeeff vis=cut
   Moment Taker|Taken moment|Takes the attacks of all enemies away and throws them back|deb all stun=2.5 life=3 block col=a35cff vis=clock; shots n=6 vol=4 ev=.35 sp=6.28 hom r=12 v=360 life=2 boom=50 vis=orb col=a35cff
   Age Stealer|A hundred years|Enemies get old: weak, slow and with much less health. Wardens lose a little|sp do=age; deb all slow=8 weak=.4 life=8 col=b0a890 vis=clock; all n=6 ev=1 vis=clock col=c8c0a8 w=.6
rogue
 Assassin|Backstab|Jump behind the nearest enemy. Huge damage from behind|rush n=1 behind col=ff5d73 vis=cut
  Ninja|Star fan|Nine throwing stars in every direction, and a puff of smoke|shots n=9 sp=6.28 vol=2 ev=.2 r=11 v=470 pierce=3 vis=shuriken col=cfd8e8 h=3; buff life=1.5 hide
   Shadow Master|Shadow army|Five shadows of you fight for 12 seconds|help n=5 life=12 copy dark col=6a3dc0
   Star Thrower|Giant star|One gigantic throwing star flies in circles around you|orbit n=1 R=170 life=8 r=52 grow w=2.4 vis=shuriken col=e8eef8
   Grand Ninja|Fire, water, wind|Three tricks one after another: fire breath, a wave, a whirlwind|cone R=230 n=3 ev=.15 burn col=ff7a2e vis=fire w=.35; beam len=380 wid=110 wait=.8 n=3 ev=.12 walk col=5ac0ff vis=drop kb=300 w=.3; tor n=1 wait=1.6 life=5 R=120 col=c8f0d0 w=.35
  Executioner|Finish|Enemies with less than a third of their health are beaten at once. Wardens take big damage|sp do=exec R=260; area R=200 n=2 ev=.25 vis=cut col=ff3b3b
   Final Judge|Guilty|Marks an enemy. All damage it takes in 6 seconds hits it once more at the end|sp do=judge life=6; zone R=90 n=1 wait=6 vis=pillar col=ffe08a w=.6
   Guillotine|Guillotine|A giant blade falls on a line and cuts everything on it|beam len=460 wid=110 wait=.7 n=1 col=e8eef8 vis=blade shake
   Cold-Blooded Killer|Hunt them down|Rushes at each target, jumps up and pounds the ground, wave after wave|rush n=8 ev=.45 slam=120 safe col=9fd0ff vis=ice
  Nightblade|Night cut|A dark cut that heals you a little. Stronger at night|cone R=170 n=3 ev=.14 a=1.3 heal=2 night=1.6 col=6a5dff vis=cut
   Night King|Long live the night|It is night around you for 15 seconds. Dark blades fall on your enemies|rain n=34 life=14 R=360 r=44 hom vis=sword dark col=8a7aff
   Moon Shadow|In the moonlight|Invisible for 10 seconds, also while you hit|buff life=10 hide stay dmg=.9 crit=.2 col=dfe8ff
   Eclipse|Eclipse|The sun goes out. Enemies see nothing and take double damage for 8 seconds|deb all weak=1 blind=8 life=8 dark col=ff9a3c vis=hole; all n=8 ev=1 vis=orb col=ff9a3c w=.5
 Poisoner|Poison cloud|A cloud stays on the ground for 6 seconds and poisons everyone in it|zone R=130 n=12 ev=.5 burn col=7ad04a vis=cloud
  Plague Doctor|Spreading sickness|Poison jumps from one enemy to all others near it|sick n=8 ev=.8 col=8ae05a
   Rat King|A hundred rats|A river of rats runs over your enemies|shots n=8 side vol=5 ev=.35 r=15 v=330 life=2.8 pierce=99 vis=rat col=9a8f8a h=8
   Pandemic|Pandemic|Every enemy on the screen gets sick, and gets sicker every second|all n=12 ev=.9 up vis=drop col=8ae05a slow=1
   Mr. "Doctor"|The best cure in town|A shiny bottle calls all enemies. They drink, feel great for a second, then the poison starts|zone R=360 n=5 ev=.4 pull vis=bottle col=7affb0 w=.1; zone R=230 n=12 ev=.45 wait=2.4 burn weak=.3 col=7ad04a vis=cloud w=.9
  Toxic Bomber|Toxic bombs|Three bombs that leave big green clouds|shots n=3 sp=.7 r=11 v=400 boom=80 vis=bomb col=8ae05a w=.4; zone R=150 n=10 ev=.5 wait=.6 burn col=8ae05a vis=cloud w=.6
   Mushroom Lord|Mushroom field|Mushrooms grow everywhere and pop when an enemy comes near|trap n=12 R=270 r=95 life=18 vis=mushroom col=ff5d5d
   Swamp Lord|Swamp|The ground turns into swamp. Enemies sink and frogs jump on them|zone at=me R=270 n=14 ev=.7 slow=1 col=6a8a3a vis=swamp w=.5; help n=4 life=10 sheet=toad-t4 size=88 col=8ab04a w=.5
   Acid King|Acid wave|A wave of acid melts armour, so enemies take double damage for 10 seconds|deb R=340 weak=1 life=10 col=c8ff3a vis=drop; area R=340 n=3 ev=.35 burn col=b8f03a vis=swamp
  Viper|Snake bite|Two quick bites. The second one poisons three times as hard|rush n=2 ev=.22 burn=3 col=7ad04a vis=cut
   Hydra|Many heads|Seven snake heads grow around you and bite by themselves for 12 seconds|area R=190 n=22 ev=.55 follow burn vis=heads col=3aa088
   Basilisk|Stone eyes|Everyone in front of you turns to stone for 5 seconds. Wardens get slow|cone R=330 a=.8 n=2 ev=.3 stun=5 col=c8c0a8 vis=beam
   Venom Fang|Last bite|One bite that gets stronger with all the poison already in the enemy|rush n=1 venom burn=4 col=b05aff vis=cut
 Pirate|Pistol shot|A loud shot that throws enemies back. Beaten enemies drop more coins|shots n=1 r=14 v=760 pierce=4 kb=600 vis=ball col=5a5468 shake; buff life=10 coin=1 col=ffd166
  Captain|All hands!|Three pirates fight for you for 15 seconds|help n=3 life=15 sheet=bandit-t5 size=100 col=5a8aff
   Admiral|Fleet, fire!|Ships far away shoot: cannonballs fall on the whole screen|rain n=36 life=5 R=460 r=58 vis=ball col=5a5468 shake
   Ghost Captain|Ghost ship|A ghost ship sails through everything and takes the enemies along|shots n=1 r=70 v=210 life=3.6 pierce=99 drag vis=ship ghost col=9ff0d0 h=3 tick=.3
   Kraken Caller|Kraken|Eight tentacles break out of the ground and grab enemies|trap n=8 R=210 r=100 life=12 again=1 stun=.5 vis=tentacle col=a35cc0
  Treasure Hunter|Dig here|A treasure pops up: coins, ore or a potion, and a trap for the enemies|sp do=dig; trap n=3 R=110 r=100 life=14 vis=chest col=ffd166
   Relic Hunter|Old relic|A random relic wakes up: a sandstorm, a golden shield or a beam|pick; tor n=2 life=8 R=130 col=e0c080 | buff life=9 safe refl=2 dmg=.5 col=ffd84d vis=shield / area R=190 n=8 ev=1 follow col=ffd84d | beam len=520 wid=80 n=14 ev=.2 col=ffd84d vis=beam
   Lucky Legend|Lucky day|For 12 seconds every hit is critical, and enemies trip over|buff life=12 crit=1 coin=1 col=5adc5a vis=ring; all n=8 ev=1.4 stun=.7 vis=clover col=5adc5a w=.6
   That Guy|Whatever|Shrugs. Something incredibly lucky happens, and now and then he finds gear|sp do=luck; pick; all n=6 ev=.5 vis=star col=ffd84d stun=1 | rain n=26 life=3 R=330 r=60 hom vis=meteor col=ff9a3c | help n=4 life=14 copy col=5a8aff | zone R=330 n=1 wait=.8 kb=600 shake vis=drop col=5a8aff
  Cannoneer|Cannon|A cannon stands beside you and shoots for 12 seconds|turret life=12 ev=.8 r=13 boom=70 vis=ball col=5a5468
   Mega Cannon|Mega shot|One cannonball as big as a house|shots n=1 r=60 v=330 life=2.6 pierce=99 kb=700 shake vis=ball col=4a4658 h=1
   Iron Warship|Warship|You drive an iron ship on wheels for 12 seconds and run over everything|form life=12 size=190 ship guard=.75 spd=.45 R=115 kb=420 col=b08050 w=.6; shots n=2 vol=12 ev=1 sp=3.14 off=1.57 r=11 boom=55 vis=ball col=5a5468 w=.4
   Broadside|Broadside|Ten cannons in a row fire three times|shots n=10 side vol=3 ev=.7 r=13 v=520 life=1.6 boom=52 vis=ball col=5a5468 shake h=5
necro
 Lifestealer|Blood whirlpool|A red whirlpool pulls enemies in and sends their hearts to you, wherever you stand|zone R=150 n=10 ev=.32 pull at=aim gain=5 vis=whirl col=e0244a; area n=1 wait=.05 R=70 w=.1 vis=ring col=ff5d7d
  Reaper|Soul cleave|A wide blue scythe arc that marks enemies. The next hit on a mark does huge damage|cone R=230 n=1 a=1.5 mark=8 col=6ac8ff pic=soul:2; buff life=10 dmg=.35 col=6ac8ff
   Grim Reaper|Beyond the veil|You become Death for 8 seconds. A giant scythe falls on the strongest enemy, everyone else on the screen is reaped, the fallen fight for you, and every kill brings this move back sooner|area R=270 n=3 ev=.9 wait=.5 up souls col=6ac8ff pic=big:0
   Death Stealer|Phantom hands|Ghost hands grab enemies, steal their speed and give you a shield|zone R=200 n=6 ev=.5 stun=.6 col=b07aff pic=big:1; deb R=300 slow=6 weak=.4 life=6 col=b07aff; buff life=7 guard=.7 spd=.35 col=b07aff vis=shield
   Eldritch Omen|Hundred eyes|Eyes watch a big ring for 10 seconds. Every enemy inside is hit again and again|zone at=me R=260 n=20 ev=.5 weak=.3 col=3fe0c0 pic=big:2
  Death Artist|Red paint|Paint a line on the ground, then everything on it is cut|beam len=400 wid=100 wait=.55 n=2 ev=.2 col=ff3b4d vis=paint
   Last Masterpiece|Masterpiece|A moment of painting, then one perfect picture hits the whole screen|buff life=2.6 guard=.6 col=ffd166; all n=1 wait=2.6 vis=burst col=ffd166 shake stun=1.5
   Soul Painter|Living paint|Three painted monsters come alive and fight for you for 15 seconds|help n=1 life=15 sheet=golem-t5 size=130 paint col=5ad0ff w=.4; help n=1 life=15 sheet=wolf-t5 size=110 paint col=8ae05a w=.3; help n=1 life=15 sheet=harpy-t5 size=110 paint fly col=ff7ad1 w=.3
   Dark Musician|Last song|A song drains life from everyone who hears it for 10 seconds|area R=280 n=20 ev=.5 follow heal=8 vis=note col=c08aff
  Bloodmonger|Good deal|Pay two hearts and hit twice as hard for 10 seconds|sp do=pay k=4; buff life=10 dmg=1 col=ff3b4d vis=ring; area R=150 w=.6 col=ff5d6d
   Vampire Lord|Night feast|For 12 seconds every hit heals you, and bats bite all around|buff life=12 steal dmg=.5 spd=.2 col=ff3b5d; orbit n=7 R=100 life=12 vis=bat col=5a1a2e
   Crimson King|Crimson blades|Ten red blades circle you and fly at enemies|orbit n=10 R=100 life=9 end vis=sword miss col=ff3b4d
   Life Trader|All or nothing|Pay all hearts but one: the more you pay, the bigger the blast. Each hit enemy pays some back|sp do=trade; area R=320 n=1 wait=.25 paid shake kb=400 vis=burst col=ff5d73
 Death Priest|Quiet vigil|A blessed circle: you take much less damage in it, and it gives you souls|zone at=me R=150 n=12 ev=.6 col=cfd0e8 vis=rune; buff life=7 guard=.6 soul col=cfd0e8
  Soul Keeper|Soul jar|Your souls fly out as arrows and come back to you|shots n=10 sp=6.28 hom r=12 v=330 life=2.4 pierce=3 vis=@soul:0 col=8ae0ff h=5; sp do=souls
   Soul King|Army of souls|Twelve blue souls fight for you for 15 seconds|help n=12 life=15 vis=@soul:0 size=46 fly ghost col=6ac8ff
   Lantern Lord|Soul lantern|A lantern pulls enemies in and takes their souls|zone R=270 n=16 ev=.45 pull soul vis=lantern col=6aff9a
   Soul Eater|Eat|Eat all your souls and grow: stronger for each one, for 20 seconds|sp do=eat; form life=20 size=185 guard=.4 heal=6 R=135 col=6ac8ff vis=cut
  Grave Bishop|Dark prayer|Heals you and hurts everyone near you|area R=210 n=4 ev=.35 heal=6 vis=rune col=a35cff
   Fallen Angel|Black wings|Fly on black wings for 10 seconds, dark feathers fall like knives|form life=10 fly safe wings spd=.3 col=5a5468 w=0; rain n=34 life=9 R=300 r=40 vis=feather col=5a5070
   Tomb Saint|Holy tombs|Gravestones rise in a ring. They stop everything and burst at the end|zone at=me R=170 n=8 ev=.9 out block vis=tomb col=b0b8a8 w=.4; buff life=7 safe; area R=250 n=1 wait=7.2 kb=500 col=d8e0c8 w=.6 shake
   Dark Choir|Choir of ghosts|A choir sings. Each beat hurts enemies, and it gets louder and louder|area R=250 n=12 ev=.7 follow up vis=note col=d8d8f0; help n=4 life=9 sheet=ghost-t4 size=80 ghost fly col=e8e8ff w=.2
  Doom Prophet|Black sun|A dark sun appears where you point. One second later it bursts and slows everyone left|zone R=200 n=1 wait=1 slow=4 kb=200 shake col=ff9a3c pic=big:3
   Omen Bringer|Falling omen|A red comet falls on a marked spot and leaves a burning ring|zone R=220 n=1 wait=1.1 kb=500 shake col=ff3b3b pic=doom:1 w=.6; zone R=200 n=10 ev=.5 wait=1.2 burn col=ff4a3a vis=fire w=.4
   Last Prophet|Final seal|A golden seal protects you and strikes the enemies again and again|buff life=9 safe col=ffe9a8; zone at=me R=300 n=12 ev=.75 weak=.3 col=ffe08a pic=doom:2
   Doom Clock|Midnight|A red clock counts down for 5 seconds. At twelve, everyone near it takes enormous damage|zone R=320 n=1 wait=5 shake kb=600 col=ff2e3d pic=doom:3 w=1.6; deb R=360 slow=5 life=5 col=ff2e3d
 Necromancer|Rise|Three skeletons stand up and fight for you for 20 seconds|help n=3 life=20 sheet=skeleton-t3 size=88 col=9ae07a
  Lich|Frozen heart|An ice blast. If you fall in the next 15 seconds, you come back once|area R=230 n=2 ev=.3 stun=2 vis=ice col=9fe0ff; buff life=15 revive=.4 col=9fe0ff vis=ice
   Lich King|Frozen dead|Ice covers the ground and six frozen warriors rise from it|area R=260 stun=2.5 vis=ice col=9fe0ff w=.3; help n=6 life=15 sheet=frostknight-t5 size=100 stun=.4 col=9fe0ff w=.7
   Archlich|Forbidden magic|Dark beams come from a floating crown and hit everything for 6 seconds|all n=12 ev=.5 vis=ray col=8aff7a
   Undying|Not today|For 15 seconds you always stand up again, each time with a blast|buff life=15 revive=.35 again=9 col=8affa0 vis=ring; area R=190 n=8 ev=1.8 follow vis=skull col=8affa0
  Undead General|Bone squad|Six skeletons march with you|help n=6 life=16 sheet=skeleton-t4 size=92 col=e8e0c8
   Legion Master|The legion|A long line of skeletons walks forward and pushes everything back|shots n=14 side vol=2 ev=1.2 r=26 v=240 life=4.5 pierce=99 kb=300 vis=@e/skeleton-t4 col=e8e0c8 h=4 tick=.8
   Bone Dragon Rider|Bone dragon|Ride a bone dragon for 12 seconds. It breathes cold green fire|form life=12 mount=salamander-t5 bone size=195 fly guard=.6 spd=.3 col=e8e8d0 w=.4; cone R=260 n=16 ev=.7 a=.5 burn col=6aff9a vis=fire w=.6
   Grave Emperor|Serve me|Enemies you beat in the next 15 seconds fight for you|help n=3 life=16 sheet=skeleton-t5 size=100 col=ffd166; buff life=15 raise dmg=.4 col=ffd166 vis=ring
  Bone Lord|Bone wall|A wall of bones protects you and stabs whoever touches it|orbit n=12 R=80 life=8 r=20 block vis=bone col=f0e8d0; buff life=8 guard=.5
   Spike Lord|Field of spikes|Bone spikes shoot out of the ground in waves|area R=120 n=1 col=f0e8d0 vis=bspike w=.25 stun=.5; area R=220 n=1 wait=.35 col=f0e8d0 vis=bspike w=.35 stun=.5; area R=330 n=1 wait=.7 col=f0e8d0 vis=bspike w=.4 stun=.5
   Skeleton King|Bone throne|Skeletons keep coming out of the ground for 12 seconds|help n=9 life=14 ev=1.2 sheet=skeleton-t5 size=94 col=ffd166; buff life=12 guard=.6 vis=ring col=ffd166
   Bone Colossus|Colossus|You become a giant of bones for 12 seconds and smash everything|form life=12 sheet=skeleton-t6 size=230 guard=.65 R=180 stun=.4 kb=300 col=f0e8d0 vis=rock
`;
const sl = n => n.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), part = s => { const w = s.trim().split(/\s+/), o = {o:w[0]}; for (const t of w.slice(1)) { const i = t.indexOf('='), k = i < 0 ? t : t.slice(0, i), v = i < 0 ? '1' : t.slice(i + 1); o[k] = /^-?[\d.]+$/.test(v) && k != 'col' ? Number(v) : k == 'col' ? '#' + v : v; } return o; };
const E = D.EVO = {}; let base = '', up = [];
for (const l of T.trim().split('\n')) { const t = l.length - l.trimStart().length, f = l.trim(); if (!t) { base = f; up = [f]; continue; } const c = f.split('|'), id = sl(c[0]), spec = c.slice(3).join('|'); up.length = t; const e = E[id] = {id, n:c[0], base, t, up:up[t - 1], mv:c[1], d:c[2]}; up[t] = id;
  const pk = spec.indexOf('pick;'); e.s = (pk < 0 ? spec : spec.slice(0, pk)).split(';').map(x => x.trim()).filter(Boolean).map(part); if (pk >= 0) e.pick = spec.slice(pk + 5).split('|').map(x => x.split('/').map(part)); if (up.includes('reaper') || up.includes('doom-prophet')) e.hard = 1; }
// the order of the faces in c/faces3.webp (20 in a row, 96 px), and the classes that wear the wide cape of the pattern (a cloak replaces it; with the others the cloak hangs behind them)
D.EVOFACES = 'fighter knight guardian living-fortress aegis-lord titan-shield dragon-knight dragon-emperor dragon-slayer wyrm-rider warlord war-god banner-lord high-king blademaster samurai ronin moon-cutter sword-saint dual-blade hundred-blades blade-storm twin-dragon spellblade rune-knight void-blade star-saber berserker warbringer rage-king avatar-of-war red-tyrant beast-warrior bear-king werewolf primal-titan earthbreaker mountain-king quake-lord volcano-fist ranger beastmaster wolf-lord moon-alpha fenrir wild-hunt falconer griffin-rider phoenix-master raven-king druid world-tree shapeshifter nature-caller sniper deadeye fate-archer one-shot bullseye-king bomb-archer mega-bomber firework-master rocket-ranger ghost-shot silent-death phantom mist-walker windrunner storm-archer chain-lightning thunder-god sky-breaker arrow-rain thousand-arrows endless-quiver star-rain tempest hurricane-king tornado-lord sky-emperor mage elementalist pyromancer sun-lord inferno meteor-mage stormcaller lightning-lord plasma-mage heavens-smiter geomancer crystal-mage lava-mage world-shaper arcanist runesmith weapon-enchanter seal-master rune-god star-mage galaxy-mage supernova black-hole illusionist mirror-king dream-master nightmare chronomancer time-keeper time-god clockwork-king eternal rewinder paradox second-chance future-seer time-thief lightspeed moment-taker age-stealer rogue assassin ninja shadow-master star-thrower grand-ninja executioner final-judge guillotine cold-blooded-killer nightblade night-king moon-shadow eclipse poisoner plague-doctor rat-king pandemic mr-doctor toxic-bomber mushroom-lord swamp-lord acid-king viper hydra basilisk venom-fang pirate captain admiral ghost-captain kraken-caller treasure-hunter relic-hunter lucky-legend that-guy cannoneer mega-cannon iron-warship broadside necro lifestealer reaper grim-reaper death-stealer eldritch-omen death-artist last-masterpiece soul-painter dark-musician bloodmonger vampire-lord crimson-king life-trader death-priest soul-keeper soul-king lantern-lord soul-eater grave-bishop fallen-angel tomb-saint dark-choir doom-prophet omen-bringer last-prophet doom-clock necromancer lich lich-king archlich undying undead-general legion-master bone-dragon-rider grave-emperor bone-lord spike-lord skeleton-king bone-colossus'.split(' ');
D.EVOCUT = 'guardian aegis-lord wyrm-rider warlord dual-blade twin-dragon spellblade rune-knight void-blade star-saber earthbreaker quake-lord fate-archer one-shot bomb-archer mega-bomber firework-master silent-death mist-walker storm-archer chain-lightning sky-breaker lightning-lord plasma-mage lava-mage world-shaper arcanist runesmith weapon-enchanter seal-master rune-god star-mage galaxy-mage supernova black-hole illusionist time-keeper eternal rewinder paradox second-chance future-seer time-thief lightspeed moment-taker rogue star-thrower grand-ninja final-judge nightblade night-king eclipse pandemic mr-doctor toxic-bomber kraken-caller relic-hunter cannoneer broadside lifestealer last-masterpiece soul-painter dark-musician bloodmonger life-trader lantern-lord tomb-saint dark-choir fighter'.split(' ');
// 43r: the 135 last forms merged with their power (Jonah's Mega Art pack). Their sheets are c/t3-<id>; the clothes from before are still there as c/hero-<id>
D.heroPic = (id, up) => 'c/' + (D.EVO[id] && D.EVO[id].t == 3 ? (up ? 't4-' : 't3-') : 'hero-') + id;   /* up (Dec 29): the Ascended (tier 4) form, Jonah's Tier 4 pack: 135 sheets c/t4-<id>, small pictures c/faces-t4 (15 in a row, 128 px), the 15 final moves m/asc-<branch> and their icons c/icons-asc (5 in a row, 128 px) */
D.FACES4 = 'acid-king admiral aegis-lord age-stealer archlich avatar-of-war banner-lord basilisk bear-king black-hole blade-storm bone-colossus bone-dragon-rider broadside bullseye-king chain-lightning clockwork-king cold-blooded-killer crimson-king crystal-mage dark-choir dark-musician death-stealer doom-clock dragon-emperor dragon-slayer dream-master eclipse eldritch-omen endless-quiver eternal fallen-angel fate-archer fenrir final-judge firework-master future-seer galaxy-mage ghost-captain grand-ninja grave-emperor griffin-rider grim-reaper guillotine heavens-smiter high-king hundred-blades hurricane-king hydra inferno iron-warship kraken-caller lantern-lord last-masterpiece last-prophet lava-mage legion-master lich-king life-trader lightning-lord lightspeed living-fortress lucky-legend mega-bomber mega-cannon meteor-mage mirror-king mist-walker moment-taker moon-alpha moon-cutter moon-shadow mountain-king mr-doctor mushroom-lord nature-caller night-king nightmare omen-bringer one-shot pandemic paradox phantom phoenix-master plasma-mage primal-titan quake-lord rage-king rat-king raven-king red-tyrant relic-hunter rocket-ranger ronin rune-god rune-knight seal-master second-chance shadow-master shapeshifter silent-death skeleton-king sky-breaker sky-emperor soul-eater soul-king soul-painter spike-lord star-rain star-saber star-thrower sun-lord supernova swamp-lord sword-saint that-guy thousand-arrows thunder-god time-god titan-shield tomb-saint tornado-lord twin-dragon undying vampire-lord venom-fang void-blade volcano-fist war-god weapon-enchanter werewolf wild-hunt world-shaper world-tree wyrm-rider'.split(' '); D.ASCICONS = 'arcanist assassin beastmaster berserker blademaster chronomancer death-priest elementalist knight lifestealer necromancer pirate poisoner sniper windrunner'.split(' ');
 D.EVOCUT = D.EVOCUT.filter(id => !D.EVO[id] || D.EVO[id].t < 3);
// c/icons: 195 evolution moves (order of EVOFACES), the 15 moves of the base classes, 14 skills, the Dark Star, the crown of hard mode; 16 in a row, 88 px
D.ICONS = D.EVOFACES.filter(id => D.EVO[id]).concat('slam block charge fan roll mark fireball bolt ice vanish poison kill drain souls curse fighter1 fighter2 ranger1 ranger2 mage1 mage2 rogue1 rogue2 necro1 necro2 might tough quick master darkstar hardcrown'.split(' '));
D.EVOKIDS = id => Object.values(E).filter(e => e.up == id);
})();
