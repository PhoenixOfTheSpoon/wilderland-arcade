// MONTY'S MOUNTAINS · the fact deck (monty-facts.js, build 26c). Every fact here has a row with its source in specs/learn-arcade-facts.md and was checked before it went in.
// RULES (Jonah): no invented facts; a fact that is not checked is not in this file; the same material never gives the same fact twice in a playthrough.
// How the deck works: each material has its own shuffled pile and a place in it (saved). A pickup takes the next fact of that pile. When a pile is used up it is
// reshuffled, and the new first fact is never the one shown last. A pile with only ONE fact gives it once and then stays quiet (the fact is in the Field Notes).
(() => {
  'use strict';
  const F = window.WLMontyFacts = {};
  F.MATS = {wood:{n:'Pine wood'}, limestone:{n:'Limestone'}, basalt:{n:'Basalt'}, obsidian:{n:'Obsidian'}, pumice:{n:'Pumice'}, marble:{n:'Marble'}, granite:{n:'Granite'}, ice:{n:'Glacier ice'}, summit:{n:'Summit limestone'}, air:{n:'Thin air'}};
  F.LIST = [
    {id:'g1', m:'granite', t:'Granite forms from melted rock that cools very slowly, deep underground. Cooling slowly gives its crystals time to grow big enough to see.'},
    {id:'g2', m:'granite', t:'Granite forms miles underground. You can find it on mountain tops because the land was pushed up and the rock above it wore away over millions of years.'},
    {id:'o1', m:'obsidian', t:'Obsidian is natural glass. It forms when thick lava cools so fast that crystals do not have time to grow.'},
    {id:'o2', m:'obsidian', t:'Obsidian breaks with smooth, curved faces and very sharp edges. People have made tools from it for thousands of years.'},
    {id:'p1', m:'pumice', t:'Pumice is lava that was frothed up by gas and cooled while still full of bubbles. Many pieces are light enough to float on water.'},
    {id:'b1', m:'basalt', t:'Basalt is a dark volcanic rock, rich in iron and magnesium. Most of the ocean floor is made of it.'},
    {id:'s1', m:'summit', t:'The rock at the very top of Mount Everest is limestone that formed on a sea floor about 470 million years ago. It holds pieces of sea-animal shells.'},
    {id:'m1', m:'marble', t:'Marble starts out as limestone. Heat and squeezing deep in the Earth make its grains grow into crystals that lock together.'},
    {id:'i1', m:'ice', t:'A glacier forms where more snow falls than melts, year after year. The snow is pressed into ice, and when the ice is thick enough it starts to move.'},
    {id:'a1', m:'air', t:'The higher you climb, the less air there is above you pressing down, so the air is thinner and there is less oxygen in each breath.'},
    {id:'w1', m:'wood', t:'Go high enough up a mountain and it gets too cold for trees to grow. The zone where they stop is called the treeline.'},
    {id:'l1', m:'limestone', t:'Limestone forms on the bottoms of seas and lakes, where shells, sand and mud settle and slowly harden into rock. You can often see bits of shell in it.'},
    // 26f: three more, each with its row in specs/learn-arcade-facts.md
    {id:'l2', m:'limestone', t:'Rain picks up a gas from the air and the soil that makes it a very weak acid. Over a very long time, that water can dissolve limestone and hollow out caves.'},
    {id:'i2', m:'ice', t:'Thick glacier ice looks blue. Ice soaks up the red part of sunlight and lets the blue part through, so the farther light travels through ice, the bluer it looks.'},
    {id:'w2', m:'wood', t:'A tree usually grows one new ring of wood each year, so you can count the rings on a stump to learn how old the tree was. A wet year often makes a wider ring.'},
    // 26h: three more, rows 16 to 18 in specs/learn-arcade-facts.md
    {id:'b2', m:'basalt', t:'When a thick flow of basalt lava cools, it shrinks and cracks. In some places the cracks split the rock into tall columns, and many of them have six sides.'},
    {id:'g3', m:'granite', t:'The word granite comes from an old Latin word for grain. Look closely and you can see the grains: granite is made of several minerals, such as quartz and feldspar.'},
    {id:'m2', m:'marble', t:'Marble is usually a light color. The colored streaks you see in some marble are small amounts of other minerals mixed in.'},
    // 27h (Jonah: "add more learning into montys mountains"): three more, rows 19 to 21 in specs/learn-arcade-facts.md
    {id:'p2', m:'pumice', t:'Pumice is so light and full of holes that people build with it, in lightweight blocks. Ground up, it is gritty enough to scrub with. It is even in some pencil erasers.'},
    {id:'a2', m:'air', t:'High on a mountain there is less air pressing down, so water boils at a lower temperature. Food cooked in boiling water takes longer up there.'},
    {id:'w3', m:'wood', t:'A pine is a conifer: a tree that carries its seeds in cones. Most conifers keep their needles all year, which is why people call them evergreens.'}];
  F.by = id => F.LIST.find(f => f.id == id);
  const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd()*(i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // deck = the saved object {mat:{o:[ids], i, last}}. Returns the next fact for this material, or null when there is nothing new to say.
  F.next = (deck, mat, rnd) => { rnd = rnd || Math.random; const ids = F.LIST.filter(f => f.m == mat).map(f => f.id); if (!ids.length) return null; let d = deck[mat];
    if (!d || !Array.isArray(d.o)) d = deck[mat] = {o:shuffle(ids, rnd), i:0, last:''};
    for (const id of ids) if (!d.o.includes(id)) d.o.push(id);                      // a fact added in a later build joins the end of the pile
    if (d.i >= d.o.length) return null;   /* NO-REPEAT (26o, Jonah: "the same response ... does not repeat messages multiple times"): each fact is taught once. When a material has nothing new, the pick-up is quiet. A fact added later is taught the next time. */
    const id = d.o[d.i++]; d.last = id; return F.by(id); };
  // how long a fact plays (26j, Jonah: "the text should take like 3-4 seconds to finish maybe 2.5"): the words appear over 2.5 seconds, then 1 second to look at the whole thing = 3.5 seconds, the same for every fact. Nothing can shorten it.
  F.WPS = 2.5; F.REVEAL = 2.2; F.HOLD = .8;   /* 26k, Jonah: "3 seconds actually" */
  F.words = f => f.t.split(/\s+/).length;
  F.seconds = f => F.REVEAL + F.HOLD;
})();
