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
  {id:'h_shrine', x:118, y:38, n:'The Driveway Shrine'},
  {id:'h_village', x:30, y:110, n:'Frostpine Village'},   /* open ground: x 16..41, y 100..122 */
  {id:'h_aurora', x:62, y:116, n:'Aurora Fields'}]};   /* open ground: x 48..73, y 109..126 */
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
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Frostpine Village ----------
// Nell herself stays at her bakery in Camp Cocoa; her delivery boy does the asking.
{id:'ht_buns', r:'h_village', n:'Nell’s Bakery Rush', e:'◆', tone:'busy', who:'Baker’s Boy Oatley', col:'#c8a25a', at:[-6, -2],
  intro:['You! You have legs! Good legs? Nell sent me from the bakery with two trays of cinnamon buns and I have ONE of me.', 'They have to arrive WARM. A cold bun is just a small sad rock. Nell says so. Take a tray and run. Please run.'],
  steps:[
    {k:'timed', g:'Run the first tray to the far end of the village while it is warm', at:[-5, -1], act:'Take the warm tray', to:[8, -6], t:22},
    {k:'talk', g:'Hand out the buns', pts:[[6, -3, 'Granny Pernille', 'Still steaming! Oh, well done. I ordered six. I am going to say I ordered four and eat two on the way home.'], [4, 4, 'Postman Bramwell', 'A warm bun on a cold round. You have no idea. I have been thinking about this bun since the Old Road.']]},
    {k:'timed', g:'One more tray, all the way down to the south gate', at:[-4, 0], act:'Take the second tray', to:[-10, 9], t:25}],
  done:['Both trays! WARM! I am telling Nell I did it myself.', ['I am not. I am telling her about you. She will send a bun. She always sends a bun.', 'happy']],
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Aurora Fields ----------
{id:'ht_snowman', r:'h_aurora', n:'The Snowman Who Moved', e:'◆', tone:'odd', who:'Little Juna', col:'#7a9ac8', at:[-5, -3],
  intro:['That is MY snowman. I built him THERE. By the fence post. Yesterday.', 'This morning he was HERE. The day before he was over by the rocks. Snowmen do not walk. Do they? ...Do they?', 'Nobody believes me. Will you look?'],
  steps:[
    {k:'investigate', g:'Look for clues around the snowman (3 clues)', pts:[[-8, -1, 'The snowman. Carrot nose, two coal eyes, a slightly worried look. All around his base: dozens of very small paw prints.'], [-6, 2, 'A long smooth groove in the snow, as wide as a snowman. He was not rolled. He was PUSHED. Slowly. By a lot of small pushers.'], [-9, 3, 'The carrot nose has been nibbled. Only a little. As if somebody was paid in carrot.']]},
    {k:'track', g:'Follow the small paw prints', pts:[[-4, 5], [0, 7], [5, 6]], act:'Look behind the snowdrift'},
    {k:'choice', g:'Tell Juna who moves her snowman', at:[6, 4], act:'Tell Juna', q:'Who is moving the snowman?', opts:[['A family of snow hares', 'Hares?! There is a burrow behind the drift? And they push him in front of it every night... to keep the wind out. He is their DOOR.'], ['The snowman walks at night', 'I KNEW it! ...Oh. No? Hares? A whole family? They push him in front of their burrow to keep the wind out? He is their DOOR?']]}],
  done:['He is a door. My snowman is a door for hares.', ['I am going to build them a second one. A proper one. With a bigger carrot.', 'happy']],
  rw:{frost:60, flakes:4000, xp:150}}
]);
})();
