// Wilderland Arcade · Snow Kingdom · HEARTLAND side quests on the Frontier quest engine (snow-fq-heart.js)
// specs/side-quests.md names quests for the old map that need step kinds only the Frontier engine has (puzzle, talk, track, timed, choice ...).
// This file gives that engine fixed anchor tiles in the Heartland (A.snowFQHeart.marks) and adds the quests as data, realm id 'heart'.
// A quest here may have `when: W => ...` (the engine only offers it while that is true) and `face` (a portrait key other than a villager's).
// Must load BEFORE snow-fquests.js builds its tables at init (it reads A.snowFQHeart.marks then) and AFTER it is defined for add(): so this file
// defines the marks at once and adds its quests in the same tick (snow-fquests.js is already loaded; init runs later, when the Kingdom opens).
// LORE held here: Minccino is Mau Mau's brother, he is only at the Driveway Shrine, and he never tells how he died. Nobody in this file asks him, and nothing here answers it.
(function(){
'use strict';
const A = window.Arcade; if (!A || !A.snowFQ) return;
A.snowFQHeart = {marks:[
  {id:'h_shrine', x:118, y:38, n:'The Driveway Shrine'}]};
A.snowFQ.add('heart', [
// ---------- The Driveway Shrine ----------
// Open once the shrine chapter of the main story is finished (W.sp >= 3: its three spirit lanterns are lit and stay as they are; these are small paper ones).
{id:'ht_lanterns', r:'h_shrine', n:'Minccino’s Lanterns', e:'◆', tone:'quiet', who:'Candlemaker Brisa', col:'#b9a26a', at:[4, 1], when:W => (W.sp | 0) >= 3,
  intro:['Oh. A visitor. Mind the wax. I am Brisa. I make the small paper lanterns for the path up to the shrine.', 'Six of them, every winter. The wind took five last night. I am too slow on the ice to go after them.', ['He likes them lit. He has never said why. I have never asked. Would you?', 'sad']],
  steps:[
    {k:'items', g:'Find the 5 paper lanterns the wind took', act:'Pick up the lantern', pts:[[9, -1], [-6, 1], [8, -6], [-9, -3, 'This one is caught in a bare bush. A small cat-shaped shadow is sitting beside it. When you look again, there is only the bush.'], [-3, 2]]},
    {k:'puzzle', g:'Light the three by the steps in Brisa’s order', at:[0, -3], names:['the small lantern', 'the tall lantern', 'the crooked lantern'], order:[1, 2, 0], hint:'Brisa said: the tall one first, the small one last.'},
    {k:'go', g:'Set the last lantern on the top step of the shrine', at:[3, -4], act:'Set the lantern down', say:['You set the last lantern on the top step.', 'Minccino is there. He was not there a moment ago. He looks at the six small lights for a long time.', '“Thank you,” he says. Only that. Then, quietly: “Tell Mau Mau to eat something.”', 'When you look up from the lantern, the step is empty. The lights are still burning.']}],
  done:['All six. Look at that. You can see the whole path from here.', ['He came, did he not? He always comes when they are lit. I never see him. I only see that they have not blown out by morning.', 'sad'], 'Here. For the walking. And thank you for not asking him anything.'],
  rw:{frost:60, flakes:4000, xp:150}}
]);
})();
