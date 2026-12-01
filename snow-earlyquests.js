// Wilderland Arcade · Snow Kingdom · FIRST WINTER: 8 easy side quests around Camp Cocoa (snow-earlyquests.js)
// For brand-new players: short, close to camp, and each one pays starter gear, Frost Crystals and class XP so the first bosses
// feel fair. Plain data for the side-story engine; snow-sidequests.js merges them into its quest list (so hunt steps work).
// Ids start with 'fw_'. Open as soon as you've met Old Pip. Loaded before snow-sidequests.js.
(function(){ 'use strict'; const A = window.Arcade = window.Arcade || {};
A.snowEarlyQ = H => { const {W, N, NAR, give, MAUF, PIPF, done, title} = H, met = () => !!W.met;
  const MAYA = N('Maya', 'Maya'), LEO = N('Leo', 'Leo'), AVA = N('Ava', 'Ava'), SAM = N('Sam', 'Sam'), gearMsg = it => it && !it.gone ? ' · new gear: ' + it.name : '';
  return {
    fw_wood:{e:'🪵', n:'Firewood for the Campfire', who:'Old Pip', tone:'cozy', giver:[48, 84], avail:met, reward:'+30 🔷 · a piece of starter gear',
      intro:[[...PIPF, 'The fire is getting low, hero. There are three woodpiles around camp. Would you fetch them? Walk up to each one and press E.', '']],
      steps:[{k:'items', g:'Collect the 3 woodpiles around Camp Cocoa', items:[
          {at:[44, 90], e:'🪵', line:[[...NAR, 'A neat stack of pine logs. Someone has drawn a smiley face on the top one.', '']]},
          {at:[56, 84], e:'🪵', line:[[...NAR, 'Birch logs, dry and light. Perfect.', '']]},
          {at:[57, 92], e:'🪵', line:[[...NAR, 'The last pile, half buried in snow. You dig it out.', '']]}]},
        {k:'go', g:'Bring the firewood to Old Pip', at:[47, 85], act:'Give', done:[[...PIPF, 'Wonderful! A warm fire means everyone at camp heals faster. Here, take this. Every hero needs gear.', 'happy']]}],
      finish:() => { const it = give({frost:30, flakes:500, xp:60, gear:0}); return '🎁 Starter gear' + gearMsg(it) + ' · press U to see your Loadout'; }},
    fw_targets:{e:'🎯', n:'Target Practice Day', who:'Maya', tone:'funny', giver:[46, 92], avail:met, reward:'+40 🔷 · better gear',
      intro:[[...MAYA, 'Practice squad day! The snow pups come at us in three little waves. Stand your ground and keep throwing. Hold the button for a BIG snowball!', 'happy']],
      steps:[{k:'waves', g:'Hold the training yard through 3 small waves', at:[45, 91], waves:[['pup'], ['pup', 'pup'], ['pup', 'pup', 'goon']], done:[[...MAYA, 'Three waves, zero panic. You’re a natural. Take this, it’s better than what you’ve got.', 'happy']]}],
      finish:() => { const it = give({frost:40, flakes:700, xp:90, gear:1}); return '🎁' + gearMsg(it); }},
    fw_mittens:{e:'🧤', n:'The Lost Mittens', who:'Sam', tone:'funny', giver:[54, 92], avail:met, reward:'+35 🔷 · snowflakes',
      intro:[[...SAM, 'I dropped my mittens outside the south gate. Both of them. And… also a third one. Don’t ask why I had three.', 'worried']],
      steps:[{k:'items', g:'Find Sam’s 3 mittens outside the south gate', items:[
          {at:[44, 113], e:'🧤', line:[[...NAR, 'A red mitten, frozen stiff, pointing north like a tiny signpost.', '']]},
          {at:[39, 116], e:'🧤', line:[[...NAR, 'A blue mitten. A snow pup has been using it as a bed. It gives it back, grumpily.', '']]},
          {at:[49, 116], e:'🧤', line:[[...NAR, 'The mysterious third mitten. It has six fingers. You decide not to think about it.', '']]}]},
        {k:'go', g:'Bring the mittens back to Sam', at:[52, 91], act:'Give', done:[[...SAM, 'All three! You’re the best. The six-finger one is for… special occasions.', 'happy']]}],
      finish:() => { give({frost:35, flakes:1500, xp:70}); return '❄ A pocketful of snowflakes'; }},
    fw_pups:{e:'🐾', n:'Pups at the Gate', who:'Leo', tone:'brave', giver:[50, 94], avail:met, reward:'+45 🔷 · better gear',
      intro:[[...LEO, 'A little pack of snow pups keeps yapping at the south gate. They’re not dangerous, just LOUD. Go and shoo them off, would you?', '']],
      steps:[{k:'hunt', g:'Shoo the snow pups away from the south gate', at:[44, 114], foes:['pup', 'pup', 'pup'], done:[[...LEO, 'Peace and quiet! You’re getting good at this.', 'happy']]}],
      finish:() => { const it = give({frost:45, flakes:800, xp:100, gear:1}); return '🎁' + gearMsg(it); }},
    fw_cocoa:{e:'☕', n:'Cocoa for the Lookout', who:'Ava', tone:'cozy', giver:[54, 86], avail:met, reward:'+40 🔷 · class XP',
      intro:[[...AVA, 'The lookout on the east road has been out all night. Would you take this cocoa before it goes cold? Follow the gold dot on your map.', '']],
      steps:[{k:'go', g:'Carry the cocoa to the east road lookout', at:[88, 94], act:'Hand over', done:[[...NAR, 'The lookout wraps both hands around the cup. “Best. Cocoa. Ever. Tell Ava the road is clear.”', '']]},
        {k:'go', g:'Tell Ava the road is clear', at:[54, 86], act:'Tell', done:[[...AVA, 'Clear road, warm lookout. Thank you! Roads make you faster, by the way. Stick to them when you’re in a hurry.', 'happy']]}],
      finish:() => { give({frost:40, flakes:900, xp:160}); return '📈 Lots of class XP (K opens your skills)'; }},
    fw_tracks:{e:'👣', n:'Strange Tracks', who:'Maya', tone:'mystery', giver:[46, 80], avail:() => met() && done('fw_wood'), lock:'Finish “Firewood for the Campfire” first', reward:'+50 🔷 · a lore note',
      intro:[[...MAYA, 'Something walked around the camp wall last night. The tracks are tiny. And there are a LOT of them. Come and look.', 'worried']],
      steps:[{k:'items', g:'Follow the strange tracks north of camp', items:[
          {at:[42, 55], e:'👣', line:[[...NAR, 'Little three-toed prints, side by side, like something that never lifts its belly off the snow.', '']]},
          {at:[46, 53], e:'👣', line:[[...NAR, 'The tracks circle a rock. On top of the rock, the snow is licked perfectly clean.', '']]},
          {at:[49, 55], e:'👣', line:[[...NAR, 'The tracks stop at the wall. Whatever it was climbed straight up. Sideways.', ''], [...MAUF, 'I do not like things that climb sideways. They are usually up to something.', 'worried']]}]},
        {k:'go', g:'Tell Maya what you found', at:[46, 80], act:'Tell', done:[[...MAYA, 'Climbs walls. Licks rocks. Lots of little feet. I’m writing that down under “probably nothing”. Probably.', '']]}],
      finish:() => { give({frost:50, flakes:1200, xp:120}); return '📜 Lore: “the little king was watching”'; }},
    fw_goons:{e:'⛄', n:'The Goon Patrol', who:'Leo', tone:'brave', giver:[40, 88], avail:() => met() && done('fw_pups'), lock:'Finish “Pups at the Gate” first', reward:'+60 🔷 · rare gear',
      intro:[[...LEO, 'Loki’s snow goons are patrolling right outside the west gate. Goons hit harder than pups: keep moving, and roll (Shift) when they wind up.', 'angry']],
      steps:[{k:'hunt', g:'Break up the goon patrol outside the west gate', at:[21, 88], foes:['goon', 'goon', 'pup', 'pup'], done:[[...LEO, 'That’s a real fight won. You’re ready for the forest.', 'happy']]}],
      finish:() => { const it = give({frost:60, flakes:1500, xp:180, gear:2}); return '🎁 Rare gear' + gearMsg(it); }},
    fw_ready:{e:'🏅', n:'Ready for the Road', who:'Old Pip', tone:'brave', giver:[48, 84], avail:() => met() && done('fw_targets') && done('fw_goons'), lock:'Finish “Target Practice Day” and “The Goon Patrol” first', reward:'+80 🔷 · epic gear · title “Camp Champion”',
      intro:[[...PIPF, 'One last test before the wide world, hero. Three proper waves at the south gate. If you can hold them, you can face Grumblebark.', '']],
      steps:[{k:'waves', g:'Hold the south gate through 3 proper waves', at:[44, 112], waves:[['goon', 'goon'], ['goon', 'pup', 'pup', 'goon'], ['goon', 'goon', 'imp', 'pup']], done:[[...PIPF, 'Splendid! Camp Cocoa is proud of you. Press Y any time to see what to do next.', 'happy']]}],
      finish:() => { const it = give({frost:80, flakes:2500, xp:260, gear:3}); title('Camp Champion'); return '🏅 Title: Camp Champion' + gearMsg(it); }}}; };
})();
