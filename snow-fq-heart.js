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
  {id:'h_aurora', x:62, y:116, n:'Aurora Fields'},   /* open ground: x 48..73, y 109..126 */
  {id:'h_meadow', x:46, y:74, n:'Snowy Meadows'},   /* the rise north of Camp Cocoa; open ground: x 36..61, y 70..78 */
  {id:'h_lake', x:73, y:92, n:'Glimmer Lake'},   /* the south shore; open ground: x 63..83, y 83..97 */
  {id:'h_forest', x:13, y:63, n:'Frostpine Forest'},   /* a clearing; open ground: x 5..20, y 61..66 (not 9,62) */
  {id:'h_south', x:52, y:97, n:'Camp Cocoa South Gate'},   /* the meadow strip under the camp; open ground: x 36..61, y 94..99 (workbench, dummy and Quilla are at x 39..42) */
  {id:'h_caves', x:10, y:7, n:'Crystal Caves'},   /* the north chamber; open ground: x 5..16, y 3..9 (not 4,5), widening at y 10 */
  {id:'h_east', x:60, y:86, n:'Camp Cocoa East Fence'},   /* a narrow meadow strip outside the camp; open ground: x 58..61, y 78..93 */
  {id:'h_wood', x:18, y:48, n:'Whisperpine Clearing'},   /* forest; open ground: x 12..25, y 46..50 (row 50 only to x 23) */
  {id:'h_pass', x:51, y:18, n:'Howling Pass'}]};   /* a slope: open ground x 44..57 at y 10..13, widening to x 40..58 by y 18..25 */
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
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Snowy Meadows (the rise north of Camp Cocoa) ----------
// Only after the Lord Emperor is back on his throne (W.bau). Bau Bau himself stays where the story put him: he is quoted, never moved. He is a TABBY cat.
{id:'ht_portrait', r:'h_meadow', n:'Bau Bau’s Royal Portrait', e:'◆', tone:'silly', who:'Court Painter Fennimore', col:'#c88a4a', at:[-3, 0], when:W => !!W.bau,
  intro:['Ah. A person with arms. Excellent. I am Fennimore. As of this morning I am the Court Painter. I was not asked. I was TOLD.', 'The Lord Emperor has decreed a Royal Portrait. His exact words were: “Paint me. Make it accurate. Make it magnificent. These are the same thing.”', 'He then fell asleep. He has been asleep for the three sittings since. I need paint, and I need somebody to sit still who is not him.'],
  steps:[
    {k:'items', g:'Find Fennimore’s 3 paint pots on the rise', act:'Pick up the paint pot', pts:[[5, -3, 'Royal Orange. The label says: FOR STRIPES ONLY.'], [-8, 2, 'Stripe Brown. Also for stripes. A tabby is mostly stripes, it turns out.'], [8, 3, 'A very small pot labelled DIGNITY. It is nearly empty.']]},
    {k:'photo', g:'Be the stand-in: stand perfectly still on the box', at:[0, -2], t:3.5},
    {k:'choice', g:'Choose which portrait goes to the throne', at:[-2, 2], act:'Look at the two portraits', q:'Which portrait does the Lord Emperor get?', opts:[['The accurate one: a round tabby, mid-yawn', 'Brave. Very brave. ...A guard has just come back with his answer. He looked at it for one full minute and said: “Who is that handsome, well-rested cat. Hang it where I can see it.”'], ['The magnificent one: a striped lion on a mountain of fish', 'Safe. Very safe. ...A guard has just come back with his answer. He looked at it for one full minute and said: “Accurate. The fish are too small.”']]}],
  done:['He approved it. He APPROVED it. I am to paint eleven more. One for every room he naps in.', ['He has also decreed that you stood “adequately still”. From him, I am told, that is a medal.', 'happy']],
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Howling Pass ----------
// Leo is one of the four teammates. Nothing here says where he is from (that is still open); it is only about his sled.
{id:'ht_sled', r:'h_pass', n:'Leo’s Lost Sled', e:'◆', tone:'fast', who:'Pass Warden Ossian', col:'#6a8ab0', at:[-4, -2],
  intro:['You are with Leo, are you not? The loud one. The one who says “watch this” before things.', 'He rode his sled off the top of my pass this morning. He stopped. The sled did not. It has been going downhill by itself ever since.', 'It is a good sled. Fetch it back, and then, since you will be up there anyway, do the thing he was TRYING to do.'],
  steps:[
    {k:'track', g:'Follow the sled’s runner marks across the top', pts:[[-2, -7], [2, -8], [4, -5]], act:'Dig the sled out of the drift'},
    {k:'course', g:'Ride the sled down the slope: hit all 5 flags before it stops', t:40, pts:[[1, -4], [0, -1], [-2, 1], [0, 3], [3, 5]]},
    {k:'go', g:'Bring the sled back to Ossian’s rack', at:[-6, 0], act:'Hang up the sled', say:['You hang the sled on the rack. Somebody has carved LEO into the front in very large letters.', 'Under that, smaller, in the same knife: “fastest sled in the kingdom (not tested)”.']}],
  done:['All five flags. He has never done all five. Do not tell him. No. Do tell him. Tell him loudly.', ['The sled stays on my rack until he asks nicely. He will not ask nicely. I will give it back anyway.', 'happy']],
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Glimmer Lake ----------
// Gentle and sad. Nobody here is a story character, and nothing says what became of the writer: only that she went north and the letters stayed.
{id:'ht_letters', r:'h_lake', n:'The Frozen Letters', e:'◆', tone:'wistful', who:'Ice Fisher Tindra', col:'#7aa0b8', at:[-4, -2],
  intro:['Mind the hole. I fish here every winter. This morning the line came up with a buckle on it. A mail satchel buckle.', 'There is a whole satchel down in the ice. Old. The letters in it were written and never sent. I can see three of them through the frost.', ['I cannot read the names from up here. My eyes. Would you chip them out? Somebody was waiting for those.', 'sad']],
  steps:[
    {k:'items', g:'Chip the 3 frozen letters out of the shore ice', act:'Chip the letter free', pts:[[5, -6, 'A blue envelope. The ink has run, but the name is still there: “Quillon, at the ferry”.'], [-8, 3, 'A letter folded very small, tied with red thread. “For Sunna, who taught me the loom.”'], [8, 2, 'The last one has no name on it at all. Only: “For my sister, when I am brave enough to send it.”']]},
    {k:'talk', g:'Deliver the two letters that have names', pts:[[3, -3, 'Old Ferryman Quillon', 'For me? ...This is her writing. She says she is sorry she left without saying goodbye. Thirty winters, I thought she was cross with me. She was only in a hurry.'], [-6, -7, 'Weaver Sunna', 'Red thread. I gave her that thread. She says the scarf came out crooked and she wore it anyway. Oh, I am glad. I am so glad she wore it.']]},
    {k:'choice', g:'Bring the last letter to Tindra', at:[2, 3], act:'Show Tindra the last letter', q:'The letter is for a sister. Tindra has gone very quiet. What do you do?', opts:[['Read it to her, slowly', 'It is for me. I knew the satchel when I saw the buckle. ...She says the north was beautiful and she thought of this lake every day. Thank you for reading it. I could not have.'], ['Hand it to her, and sit with her while she reads', 'It is for me. I knew the satchel when I saw the buckle. ...She says the north was beautiful and she thought of this lake every day. Thank you for staying. I did not want to read it alone.']]}],
  done:['Three letters. Thirty winters late, and they still got where they were going.', ['I am going to write back. I know there is nowhere to send it. I am going to write it anyway.', 'sad'], 'Here. For the chipping. You have careful hands.'],
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Frostpine Forest ----------
// Maya is one of the four teammates. Nothing here says where she is from (that is still open); it is only about her map. The reward is the normal one: the spec's "map upgrade" would change the map screens and waits for Jonah (MORNING-REPORT).
{id:'ht_map', r:'h_forest', n:'Maya’s Map', e:'◆', tone:'curious', who:'Surveyor Finnick', col:'#6a9a6a', at:[-5, 0],
  intro:['You travel with Maya? Good. She left this with me. It is her map of the forest. It is the best map of the forest. It has three holes in it.', 'She wrote “SOMETHING HERE??” on each hole and then, I quote, “had to go and hit a snow golem”.', 'Find the three somethings, tell me what they are, and I will ink them in before she is back.'],
  steps:[
    {k:'investigate', g:'Find the 3 hidden spots in the clearing', pts:[[6, -2, 'Behind a fallen pine: a spring that has not frozen. It steams a little. Something small has been drinking here.'], [-8, -2, 'A hollow tree, wide enough to stand in. Somebody has scratched a height mark inside, and a second, taller one.'], [3, 3, 'A flat stone under the snow with a spiral carved in it. It is very old. It is not on any map.']]},
    {k:'puzzle', g:'Mark the three spots on the map from north to south', at:[1, 1], names:['the spiral stone', 'the warm spring', 'the hollow tree'], order:[2, 1, 0], hint:'Finnick said: north to south. The hollow tree and the spring were up top. The stone was lowest.'},
    {k:'go', g:'Pin the finished sheet on Finnick’s map board', at:[5, -1], act:'Pin up the map', say:['You pin the sheet to the board. No holes.', 'In the corner, in Maya’s writing: “if you are reading this the map is done and I owe somebody a cocoa”.']}],
  done:['No holes! A map with no holes. Do you know how rare that is? I have been a surveyor for a long time and I have made exactly none.', ['I am telling her you found the stone. She will be up here by morning with a shovel.', 'happy']],
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Frostpine Village (south end) ----------
// A follow-up to Cat Gone Missing: only once Oswald is home again (the saga's own flag, read only). Nell stays at her bakery. Oswald is Nell the Baker's cat.
{id:'ht_ninelives', r:'h_village', n:'Oswald’s Nine Lives', e:'◆', tone:'chaotic', who:'Bell-Ringer Corwin', col:'#b08a5a', at:[5, 6], when:W => !!(((W.saga || {}).flags || {}).oswaldHome),
  intro:['You are the one who brought Oswald home. Good. Then this is partly your fault.', 'A cat has nine lives. Everybody knows it. I have been keeping count for Nell on this slate. He has been home for one week.', 'The slate says he is on life number six. I need a witness. Go and look at what he did TODAY.'],
  steps:[
    {k:'investigate', g:'Look at what Oswald did today (3 places)', pts:[[-9, 8, 'A flour barrel, tipped over. A perfectly cat-shaped hole in the flour. Small white paw prints lead out of it, very calmly.'], [8, 7, 'The village bell is on the ground. There is a dent in the snow under it, and a note in Corwin’s writing: “he was ASLEEP in it. I rang it. I am sorry. He is not.”'], [-3, 10, 'A roof with one long, straight slide mark from the top to the edge. At the bottom: a snowdrift with a cat-shaped hole. A second, smaller hole where he climbed out to do it again.']]},
    {k:'chase', g:'Catch Oswald before he tries the roof again (3 times)', at:[2, 9], n:3},
    {k:'choice', g:'Tell Corwin how many lives to cross off', at:[6, 9], act:'Give your count', q:'How many lives did Oswald use today?', opts:[['Three. Barrel, bell, roof.', 'Three. That is what I had. So he is on... nine. NINE? ...No. Wait. Nell says the count starts over every time he gets home safe. She made that rule up this morning. I am not arguing with Nell.'], ['None. He landed on his feet every time.', 'None?! The barrel? The BELL? ...He did walk away from all of them, I suppose. Nell says the same. She says a life only counts if he looks sorry. He has never once looked sorry.']]}],
  done:['I have wiped the slate. Life number one. Again.', ['He is on the bakery roof now. I can see him from here. He is looking at the chimney. Do not tell me what he does next.', 'surprised']],
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Camp Cocoa South Gate ----------
// Not the Snack Heist (that one is a detective case about a thief). Here nothing is stolen: Mau Mau is on a diet he invented, and has asked to be stopped.
// Royal Guard Mau Mau stays at his own post: he is quoted, never moved. Only after he is freed (W.mau).
{id:'ht_diet', r:'h_south', n:'Mau Mau’s Diet', e:'◆', tone:'sneaky', who:'Pantry Helper Clove', col:'#c87a5a', at:[-4, 1], when:W => !!W.mau,
  intro:['Shh. Shh! Is he looking? The Royal Guard is on a DIET. He announced it at breakfast. During breakfast. With his mouth full.', 'His orders, word for word: “Hide every snack. Do not tell me where. If I ask, I am a spy. If I ask nicely, I am a very good spy.”', 'He also hid three snacks of his own “for emergencies”. Find those first. Then help me carry the lot past his junior guards. They tell him EVERYTHING. He made them promise.'],
  steps:[
    {k:'items', g:'Find Mau Mau’s 3 emergency snacks', act:'Take the snack', pts:[[6, -1, 'A fish, inside a helmet. The helmet has a label: NOT A FISH.'], [-7, 0, 'Two cocoa biscuits under a loose flagstone. One has a bite out of it. The bite has been put back.'], [3, 2, 'A wheel of snow cheese disguised as a shield. It is a very good disguise. He has clearly used it before.']]},
    {k:'stealth', g:'Carry the snacks to the locked cupboard without the junior guards seeing', at:[-6, 2], from:[8, 1], guards:[[3, 2, 90, 30], [-2, 2, 90, 30]]},
    {k:'choice', g:'Mau Mau has sent a note. Answer it', at:[-2, -1], act:'Read the note', q:'The note says: “IS THERE CAKE. ANSWER HONESTLY. SIGNED, DEFINITELY NOT MAU MAU.”', opts:[['Write back: “There is no cake.”', 'A second note came back at once: “GOOD. I AM VERY STRONG. I DID NOT WANT CAKE. (IS THERE PIE.)”'], ['Write back: “There is cake. You said not to tell you.”', 'A second note came back at once: “CORRECT. YOU PASSED THE TEST. I AM PROUD. THE DIET IS GOING WELL. IT ENDS AT LUNCH.”']]}],
  done:['He lasted until lunch. That is a record. The old record was “until he remembered”.', ['He says the diet was a complete success and he will do another one next year. He ate the shield.', 'happy']],
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Aurora Fields (north-east corner) ----------
// Ava is one of the four teammates. Nothing here says where she is from (that is still open). A friendly tournament: nobody is hurt, no enemies are spawned.
{id:'ht_league', r:'h_aurora', n:'Ava’s Snowball League', e:'◆', tone:'sporty', who:'Referee Rudi', col:'#c85a5a', at:[5, -5],
  intro:['Welcome to the Aurora Fields Snowball League! Founded by Ava. This morning. She has already made a trophy. It is a bucket.', 'Leo is in. Maya is in. Sam is in, but only as “moral support”. Half the village is in. Ava is winning. Ava is winning by a LOT.', 'Three rounds. I am the referee. I have a whistle and I am not afraid to use it. Ready?'],
  steps:[
    {k:'course', g:'Round 1, Targets: hit all 5 targets before the whistle', t:40, pts:[[8, -6], [10, -3], [8, 0], [5, -1], [4, -3]]},
    {k:'timed', g:'Round 2, Relay: carry the snowball bucket to the far flag', at:[3, -6], act:'Grab the bucket', to:[10, 1], t:20},
    {k:'photo', g:'Round 3, Statues: FREEZE. The last one to move wins', at:[7, -3], t:4},
    {k:'choice', g:'The final: you and Ava are tied. Rudi needs a ruling', at:[9, -5], act:'Talk to the referee', q:'It is a tie. Ava says: “Your call. I am fine with either. (I am not fine with either.)”', opts:[['One more round. Winner takes the bucket.', 'TWEEEET! Sudden-death round! ...It is still a tie. Three more times. Ava says that is the best game she has ever played and you may hold the bucket on odd days.'], ['Share the trophy.', 'TWEEEET! Joint champions! Ava has written both your names on the bucket. Hers is slightly bigger. She says that is “just how the pen went”.']]}],
  done:['That is the League, folks! Same time tomorrow. Ava has already changed the rules. There are now eleven rounds.', ['Leo wants a rematch. Maya wants the scores in writing. Sam wants to know when it is safe to come out.', 'happy']],
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Crystal Caves ----------
{id:'ht_echoes', r:'h_caves', n:'Echoes in the Glacier', e:'◆', tone:'ringing', who:'Echo-Keeper Thora', col:'#7ab8c8', at:[-4, 1],
  intro:['Quiet. ...There. Did you hear it? The ice in this chamber sings. Three notes. It has sung the same three notes since before the camp was built.', 'I write them down every day. Low, middle, high. But this week it has started singing something NEW, and my ears are not what they were.', 'Listen for me. Then sing it back on the pillars. The glacier only answers if you get it right.'],
  steps:[
    {k:'investigate', g:'Listen at the 3 singing cracks', pts:[[4, -3, 'A thin crack in the wall. You put your ear to it. A long, low hum, like a very large cat asleep far away.'], [-5, -2, 'A crack in the floor. A bright, HIGH ping, like a spoon on a glass. It comes right after the low one.'], [5, 2, 'A crack behind an icicle. A soft middle note, last of the three. Then the whole song starts over: low, high, middle.']]},
    {k:'puzzle', g:'Ring the pillars the way the glacier sang it', at:[0, -2], names:['the low pillar', 'the middle pillar', 'the high pillar'], order:[0, 2, 1], hint:'The cracks sang: low first, then high, then middle.'},
    {k:'puzzle', g:'The glacier answers BACKWARDS. Ring its answer', at:[2, 1], names:['the low pillar', 'the middle pillar', 'the high pillar'], order:[1, 2, 0], hint:'An echo comes back the other way round: low, high, middle becomes middle, high, low.'},
    {k:'go', g:'Stand in the middle of the chamber and listen', at:[-1, 3], act:'Listen', say:['You stand still. For a moment there is nothing.', 'Then the whole chamber rings: all three notes at once, low and middle and high, like a chord.', 'It fades. A little snow falls from the ceiling. Somewhere deep in the ice, something settles, comfortably, and is quiet.']}],
  done:['All three at once? It has never done that. Not once in all my days of listening.', ['I think it was saying thank you. Or good night. With a glacier it is hard to tell. I am writing down both.', 'happy']],
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Camp Cocoa East Fence ----------
// Sam is one of the four teammates. Nothing here says where he is from (that is still open). The scare is kid-safe and it is NOT about Chao Chao.
// Outside the camp on purpose: the defend step brings real enemies.
{id:'ht_watch', r:'h_east', n:'Sam’s Night Watch', e:'◆', tone:'tense', who:'Watch-Captain Sigrun', col:'#5a6a8a', at:[-1, -5],
  intro:['You. Good. Sam took the night watch on the east fence. First time. He did it properly. He did not fall asleep once.', 'At midnight he came and woke me. He said: “Something is walking the fence. It is big. It breathes. It has been round four times.”', ['He was right to wake me. I heard it too. I have not told him that part. Come and look before it gets dark again.', 'frightened']],
  steps:[
    {k:'investigate', g:'Look for signs along the east fence (3 signs)', pts:[[0, -3, 'Scratch marks on the gate post. Low down. Whatever made them was pushing, not clawing. Pushing with its whole side.'], [1, 2, 'Prints in the snow. Big ones. They go along the fence, turn at the corner, and come back. Again. And again. A path worn flat.'], [-2, 5, 'A frayed rope end, chewed soft, tied to nothing. It has been dragged a long way. There is grey fur on it.']]},
    {k:'defend', g:'Night falls. Hold the east gate (25 s)', at:[0, 0], t:25, foes:['wisp', 'stormling']},
    {k:'track', g:'It is back. Follow the big prints north', pts:[[1, -5], [1, -6], [1, -7]], act:'Lift the lantern'},
    {k:'go', g:'Go back and tell Sam what it was', at:[-1, -4], act:'Tell Sam', say:['You lift the lantern. Two eyes shine back. Huge. Low to the ground. It breathes out, and the breath smokes.', 'Then it wags.', 'It is a sled dog. A very old, very large, very grey sled dog, with a chewed rope round his neck. He has been walking the fence every night, the way he was taught, long ago, by somebody.', 'Sam looks at the dog for a long time. Then he says: “He was doing the watch. He was doing MY watch.” He moves over. The dog sits down beside him.']}],
  done:['A sled dog. Retired, by the look of him. Nobody told HIM that. He has been guarding this fence for nothing and for no one.', ['Not any more. Sam has asked for the night watch every night this week. He says he has a partner now. He has named him Barley.', 'happy']],
  rw:{frost:60, flakes:4000, xp:150}},
// ---------- Whisperpine Clearing (Frostpine Forest) ----------
// The watcher is NOT Archivist Pell and not any story character: only a young snow lynx.
{id:'ht_watcher', r:'h_wood', n:'The Whisperwood Watcher', e:'◆', tone:'hushed', who:'Woodcutter Pemberly', col:'#6a7a5a', at:[-5, 0],
  intro:['Do not turn round. Keep looking at me. There. Up in the pines behind you. Do you feel that?', 'Something has been watching this clearing for nine days. I stack wood, it watches. I eat lunch, it watches. I sang yesterday. It LEFT. That was rude.', 'My two lads charge at every snapping twig and scare it off before anybody sees it. Go quietly. Go round them. See what it is.'],
  steps:[
    {k:'stealth', g:'Cross the clearing without the two jumpy woodcutters spotting you', at:[6, -2], from:[-4, 2], guards:[[0, 0, 90, 40], [3, 1, 90, 30]]},
    {k:'follow', g:'There! Follow the watcher, and stay close', who:'the watcher', col:'#d8dce4', pts:[[6, -2], [7, 0], [5, 2], [2, 1]]},
    {k:'go', g:'Look behind the last pine', at:[1, 2], act:'Look, very slowly', say:['Behind the pine there is a woodpile. A very small one. Twelve twigs, stacked the way Pemberly stacks his: badly, and with great care.', 'Beside it sits a snow lynx kitten, all ears and feet. It has been watching for nine days to learn how it is done.', 'It looks at you. It looks at its woodpile. It pushes one twig a little straighter, and looks at you again.']}],
  done:['A kitten. A LYNX kitten. Copying ME. Nobody has ever copied me. My own lads do not copy me.', ['I have left it a proper log. A small one. It has added it to the pile. Sideways. We will work on that.', 'happy']],
  rw:{frost:60, flakes:4000, xp:150}}
]);
})();
