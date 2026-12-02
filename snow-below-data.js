// Wilderland Arcade · Snow Kingdom · THE WARM BELOW (specs/warm-below.md) · DATA AND SCRIPT (snow-below-data.js)
// Everything you can read in the chapter lives here: the Keeper's note, the five acts, the six districts, the kept things' new homes,
// the Keeper snowball family (added to the Snowball Arsenal ONLY for players who have reached the Lowest Stair), recipes, rounds, drawings, thimbles,
// house decorations and the reward numbers. No emojis anywhere. Lore care (binding, from the vault): no graves, tombs, bones or coffins; nothing about
// Bau Bau's family; no Chao Chao; Minccino is not here; Little Mow is not here; Dumpling is not here; the dragon and the small careful hand are not touched.
// The Keepers are small, round, soft folk with dot eyes and knitted aprons. They are not cats. All the cats in the school drawings are generic round cats.
(function(){
'use strict';
const A = window.Arcade = window.Arcade || {};
const K = 'The Last Keeper', N = '', BAU = 'Lord Emperor Bau Bau', MAU = 'Royal Guard Mau Mau';
// [speaker, portrait, text]. portrait keys: 'keeper' (Tansy), 'kp0'..'kp7' (the Keepers who come home), 'bau', 'mau', 'guy', 'dealer', 'none'
const L = (who, pk, t) => [who, pk, t];
const KEEPERS = [['Bobbin', 'kp0', '#c86a4a'], ['Purl', 'kp1', '#6a8ac8'], ['Dipper', 'kp2', '#4a9a8a'], ['Old Slate', 'kp3', '#8a8a96'], ['Tamp', 'kp4', '#b08a4a'], ['Simmer', 'kp5', '#c8a04a'], ['Stoker', 'kp6', '#a05a4a'], ['Squint', 'kp7', '#7a6ab0']];
const KP = i => (t => L(KEEPERS[i][0], KEEPERS[i][1], t));
// THE KEY ----------------------------------------------------------------------------------------------------------------------------------
const DOOR4 = 'Whatever is on the other side is waiting for a snowflake. A real one. A perfect one.';
const NOTE = ['A square of paper slides out from under the door. Slowly. As if it was pushed by someone who had to bend a very long way down to do it.',
  'Dear whoever knocks.',
  'A perfect flake opens this door. Catch one at the top of the Kingdom, on Storm Peak, when the snow is coming down hardest. Only one flake in a whole snowfall is perfect. You will know it when you see it. It looks like it means it.',
  'Use a cold jar. There is one in the box in the round room. I put it there a long time ago in case.',
  'Carry it down. Do not let it get warm. Do not let anything hit it. You may take the quick way between snowy waystones, but the last part, the stairs under the castle, it has to walk. It has to learn the way down.',
  'Mind the stairs. There are a great many. I have counted. — K.'];
const JAR = 'The box is not empty after all. Under the folded card there is a glass jar with a cork lid, cold to the touch and somehow staying that way. It fits your hand like it was made for a hand about your size. It probably was.';
const CARRY = {
  catch:'The flake drops into the jar and the cork goes in by itself. Six arms. Not one of them the same as any flake that has ever fallen. It looks like it means it. Now carry it down: the bar under it is how warm it is getting. Keep it cold.',
  melted:'The jar is warm in your hand. The flake is a drop of water now, rolling about in the bottom, a little sorry. The jar is fine. Go back up to Storm Peak and catch another.',
  heavy:'The snow on Storm Peak is coming down hard now. Somewhere in it, one flake is perfect.',
  light:'The snow on Storm Peak is only drifting. Wait for it to come down hard.',
  noJar:'You have nothing cold enough to carry a flake in. The note said there was a jar in the box in the round room.',
  walk:'The flake shivers against the glass. It does not know the way down. It came the quick way. Go back up to the Dealer’s Den and walk it down every stair.',
  mau:[L(MAU, 'mau', 'I could keep it cold for you. In my mouth.'), L(N, 'none', 'No.'), L(MAU, 'mau', '...It would be very cold in there. I would not chew.'), L(N, 'none', 'No.')],
  shade:'Your teammates crowd round the jar and shade it. It melts more slowly with friends about.',
  hit:'Something hits you and the jar rings. A thin crack. The flake does not like it.'};
const OPEN = [L(N, 'none', 'You hold the jar up to the keyhole. The cork comes out by itself. The flake drifts out, turns once in the air as if to look at you, and slides into the keyhole. It fits as if the keyhole had been waiting for it.'),
  L(N, 'none', 'The lowest crown lights up. The small one. The one from the stone bowl.'),
  L(N, 'none', 'Then the one above it. Then the next.'),
  L(N, 'none', 'Then the top one. All four, gold, warm.'),
  L(N, 'none', 'The door swings inward, slowly, on warmth. On light. On the smell of cocoa.')];
// ACT I · SOMETHING KNOCKED BACK -----------------------------------------------------------------------------------------------------------
const ACT1 = [L(K, 'keeper', 'Oh. You came the long way.'),
  L(K, 'keeper', 'Most people knock and then go home. I have been counting. It is most people.'),
  L(K, 'keeper', 'Wipe your feet. Not because it is dirty. Because it is polite.'),
  L(K, 'keeper', 'Cocoa? Sit. You carried something cold a long way. Now you hold something warm. That is the rule down here. It is the only rule.'),
  L(N, 'none', 'You sit by the hearth. The cup is the size of your head. The kettle behind her is the size of a castle tower.'),
  L(K, 'keeper', 'You will want to know what this is.'),
  L(K, 'keeper', 'This is where the snow comes from.'),
  L(N, 'none', 'Above the hearth the great kettle breathes out, very slowly. The steam climbs into chimneys that go up and up into the dark.'),
  L(K, 'keeper', 'The kettle boils. The steam goes up the chimneys, through the cracks under your castle, and out into the sky. Up there it gets cold, and it remembers how to be snow.'),
  L(K, 'keeper', 'Every flake you have ever caught on your tongue was in this kettle first. You are welcome.'),
  L(K, 'keeper', 'The crowns on the door were not for kings. They were for Head Keepers. One for the Weavers. One for the Well. One for the Kitchen. One for the Glass.'),
  L(K, 'keeper', 'The crowns were for the job. Nobody ruled anybody. We were far too busy.'),
  L(K, 'keeper', 'We dug downward to stay near the warm. We sealed the bottom door so nobody would wander in and fall in the kettle. People used to fall in things a great deal. It was a different time.'),
  L(K, 'keeper', 'That is why the snowball and the little ice lens upstairs never melt. They were made down here. Things made down here are stubborn.'),
  L(K, 'keeper', 'I am the Last Keeper. My name is Tansy. Nobody has said it out loud for a long time, so it may sound strange. It sounds strange to me.'),
  L(K, 'keeper', 'There used to be a whole town of us. Then the kettle got harder to keep. People got tired. One by one they went up the stairs to look at the sky, and they did not come back down. Up there is very big.'),
  L(K, 'keeper', 'I stayed. Somebody has to keep it boiling. Otherwise, no snow.'),
  L(N, 'none', 'She says it the way you would say otherwise, no bread. She does not say how long. She does not have to. Her apron has been mended more times than it has been apron.'),
  L(K, 'keeper', 'The kettle is weak. The town is cold. I am very old and very tired, and when you knocked, I knocked back, because I thought: perhaps. Help.'),
  L(K, 'keeper', 'So. Help?'),
  L(N, 'none', 'ACT I is done. New: The Warm Below. Talk to Tansy at the hearth for the Keeper’s Rounds.')];
// THE SIX DISTRICTS · ACT II · THE KEEPER'S ROUNDS ----------------------------------------------------------------------------------------
// k room key · n name · kept: the Long Gallery thing that belongs here · ks: Keepers who come home · col: the district's accent colour
// gm: the district's puzzle (snow-below-ui.js) · steps: intro (Tansy) → look (the problem) → chill-mites (a small fight) → puzzle → home (the scene)
const DIST = [
  {k:'wbweave', n:'The Weavers’ Hall', kept:0, ks:[0, 1], col:'#c86a4a', gm:'loom', job:'Knit a cloud',
    intro:[L(K, 'keeper', 'The Weavers’ Hall first, I think. The looms knit the clouds that the snow falls out of. Without clouds the snow has nothing to fall out of. It just stands about in the sky, embarrassed.')],
    look:'Six great looms, each one as tall as a house, every one of them stopped. The threads are tangled in a hundred knots. Something small and grey is nesting in the wool.',
    fight:'Chill-mites. Little grey crawling cold. They came in when the hall got cold, and they like it that way. Shoo them off the looms.',
    puzzle:'The threads are free. Now set the shuttles so each loom knits the pattern on its card.',
    home:[L(N, 'none', 'The looms start up. Clack. Clack. Clack-clack. Somewhere far above, a cloud thickens a little.'), KP(0)('We heard the looms from the top of the stairs.'), KP(1)('We were halfway up the world. We came straight back down. It is much easier going down.'), KP(0)('Who tied all these knots?'), KP(1)('The cold did. The cold is a terrible knitter.'), L(K, 'keeper', 'Bobbin. Purl. You are late.'), KP(1)('We are about two hundred years late, Tansy.'), L(K, 'keeper', 'Then you had better start.')]},
  {k:'wbwell', n:'The Cup-Well', kept:1, ks:[2], col:'#4a9a8a', gm:'well', job:'Fill the cups',
    intro:[L(K, 'keeper', 'The Cup-Well is the warm spring that feeds the kettle. It is cracked. The water is going everywhere it should not. Water is like that. So are children.')],
    look:'A round stone well, steaming, with a ring of cups hanging on hooks around it. Long cracks run down the stone and the warm water is leaking out into the dark faster than the spring can fill it.',
    fight:'Chill-mites again, licking at the leaks. They freeze the water where it runs. Clear them away from the well.',
    puzzle:'The cracks are clear. Seal each one as it opens: wait for the crack to glow, then press.',
    home:[L(N, 'none', 'The last crack closes. The water rises, slowly, until it is just below the brim, and steams contentedly.'), KP(2)('I went up to find a bigger well. A better well.'), KP(2)('There is not one. This is the biggest well. It is just in the dark.'), L(K, 'keeper', 'Your cup is still on its hook, Dipper.'), KP(2)('...So it is. I glued that.'), KP(2)('Twice.')]},
  {k:'wbschool', n:'The Little School', kept:2, ks:[3], col:'#d8a84a', gm:'lamps', job:'Tidy the desks',
    intro:[L(K, 'keeper', 'The Little School. Keeper children learned to draw snowflakes there. It has been dark a long time. Go gently. There is nothing in it to hurt you. That is not the hard part.')],
    look:'Small desks in rows, and little benches, and on every wall, drawings. Snowflakes, mostly. And cats. A great many round cats, drawn by small hands, with far too many whiskers. All the lamps are out.',
    fight:'The chill-mites have got into the drawings and are making the paper curl. Shoo them off the walls.',
    puzzle:'The school lamps are joined by old copper pipe. Light one and its neighbours change too. Light them all.',
    home:[L(N, 'none', 'The lamps come on, one after another. The drawings look warmer. They look like somebody is coming back for them.'), KP(3)('Nobody is coming back for them.'), KP(3)('The children grew up and went up. That is what children are for. I kept the desks in case.'), KP(3)('In case of what, I could not tell you. In case.'), L(K, 'keeper', 'Old Slate. Will you teach again?'), KP(3)('Teach who?'), L(K, 'keeper', 'Them.'), L(N, 'none', 'She nods at you. Old Slate looks at you for a long time over the top of his desk.'), KP(3)('Can you draw a snowflake?'), KP(3)('No. Nobody can, at first. Sit down.')]},
  {k:'wbfoundry', n:'The Snowball Foundry', kept:3, ks:[4], col:'#b08a4a', gm:'moulds', job:'Cast snowballs',
    intro:[L(K, 'keeper', 'The Foundry. Where we made snowballs that do not melt. For special occasions. And for throwing at Tamp, who made them.')],
    look:'Great iron moulds in rows, each one shaped like half a snowball. They are cold and empty and the pouring channels are blocked with old grey frost.',
    fight:'Chill-mites in the moulds. They have been living in the moulds like little grey eggs. Out.',
    puzzle:'The moulds still remember the pouring order. Watch which ones glow, then pour them in the same order.',
    home:[L(N, 'none', 'The first new snowball in a long time rolls out of the last mould and sits there, perfectly round, being perfect.'), KP(4)('A perfect snowball does not melt. That is a fact. Do not argue with the fact. I argued with it for forty years.'), KP(4)('It won.'), L(K, 'keeper', 'The Foundry can make new kinds now. Tamp will show you, after.'), KP(4)('After what?'), L(K, 'keeper', 'After.')]},
  {k:'wbkitchen', n:'The Great Kitchen', kept:4, ks:[5, 6], col:'#c8a04a', gm:'paddles', job:'Stir the kettle',
    intro:[L(K, 'keeper', 'The Great Kitchen is the kettle itself. Its stirring paddles have not turned freely in a very long time. They squeal. I have been stirring with a spoon. It has not been enough. Obviously.')],
    look:'You stand at the foot of the kettle. It goes up past where you can see. Three iron paddles as long as bridges reach into it from the walls, and every one of them is stiff with grey frost.',
    fight:'The chill-mites love the paddles. They hold on to them with all their little legs. Shoo them off.',
    puzzle:'Oil the paddles as they swing round: press when each paddle passes the oil spout.',
    home:[L(N, 'none', 'The paddles turn. The kettle sighs out a long breath of steam, and the whole cavern seems to stand up straighter.'), KP(5)('You let it go off the boil.'), L(K, 'keeper', 'I did not let it do anything. It did it by itself. I was holding a spoon.'), KP(6)('Where is the big spoon?'), L(K, 'keeper', 'Upstairs. In the gallery. Kept.'), KP(5)('...Oh.'), KP(6)('We will use the second-best spoon, then.')]},
  {k:'wbobs', n:'The Flake Observatory', kept:5, ks:[7], col:'#7a6ab0', gm:'lens', job:'Polish the lenses',
    intro:[L(K, 'keeper', 'The Flake Observatory is where every snowflake’s pattern was drawn up, so that no two would ever be the same. Its lenses are frosted over. Somewhere up in your sky there are flakes repeating themselves. It is very embarrassing.')],
    look:'A round room under a dome of glass lenses. Each lens is frosted grey. On the tables are thousands of drawings of snowflakes, every one different, every one labelled in a very small hand.',
    fight:'Chill-mites on the lenses, breathing on them to keep them frosted. Clear them.',
    puzzle:'Turn the lens rings until the snowflake lines up.',
    home:[L(N, 'none', 'The lenses clear. Light comes down through them in six-sided patterns that move slowly over the floor.'), KP(7)('Do you know how many snowflakes there are?'), KP(7)('Neither do I. I lost count in a year I cannot remember.'), KP(7)('I had to start again from one. That was a bad day.'), L(K, 'keeper', 'You missed this place.'), KP(7)('I missed it every day. I was in a city. Nothing in a city is six-sided.')]}];
const DONE2 = [L(K, 'keeper', 'Listen.'), L(N, 'none', 'The looms. The well. The school bell, once, by accident. The Foundry. The paddles. The lenses ticking round. The town sounds like a town.'), L(K, 'keeper', 'That is what it used to sound like. I had forgotten. I had not forgotten. I had put it somewhere.'), L(N, 'none', 'ACT II is done.')];
// ACT III · THE COLD THAT DOESN'T SNOW --------------------------------------------------------------------------------------------------
const ACT3 = [L(K, 'keeper', 'There is something I did not tell you.'),
  L(K, 'keeper', 'Far under the kettle there is a cold that does not snow. It does not do anything at all. That is the whole of it. It only stops things.'),
  L(K, 'keeper', 'We called it the Stillness. It is the reason most of us left, if I am honest. It is very hard to keep a kettle going when the floor wants you to stop.'),
  L(K, 'keeper', 'With the kettle weak, it has been creeping up. You have woken the whole town. That is a lot of noise. It has noticed.'),
  L(N, 'none', 'Up in the Kingdom, in a few places, the snow stops falling. Patches of grey frost spread on the ground. No snow falls on them. The colours drain out. Everything there goes quiet.'),
  L(K, 'keeper', 'It will try every district. Go and stand in each one and push it back down. Warm things beat it. Moving things beat it. Do not stand still near it.'),
  L(N, 'none', 'ACT III: The Cold That Doesn’t Snow. Push the Stillness back in all six districts.')];
const ACT3D = 'The floor here has gone grey and quiet. The Stillness is coming up through the stones in slow grey shapes. Push it back.';
const ACT3END = [L(N, 'none', 'The last grey shape sinks back through the floor. The district sounds like itself again.'), L(K, 'keeper', 'It has gone back down. It has not gone.'), L(K, 'keeper', 'It is waiting for the kettle to get tired. So am I, a little.'), L(N, 'none', 'ACT III is done. The grey patches in the Kingdom are still there. They will be until the Stillness is beaten.')];
// ACT IV · EVERYONE WHO KEPT SOMETHING ----------------------------------------------------------------------------------------------------
const ACT4 = [L(K, 'keeper', 'The six things in the gallery upstairs. You looked at them. Properly. I could tell, because the box opened.'),
  L(K, 'keeper', 'Every Keeper kept one thing. Not treasure. A reason. When the work is long and the floor is cold, you need a reason to get up in the morning. You keep it somewhere you can see it.'),
  L(K, 'keeper', 'The mitten is Purl’s. Her child’s first mitten. Purl can knit a whole cloud, but she cannot darn to save her life. She darned it anyway.'),
  L(K, 'keeper', 'The cup is Dipper’s. He drank from the well out of it every morning. Then it broke, and he glued it. Then it broke, and he glued it again.'),
  L(K, 'keeper', 'The drawing is from the school. Old Slate kept it. Nobody knows whose it was. Everybody’s, maybe. That is the point of a school.'),
  L(K, 'keeper', 'The snowball is Tamp’s first perfect one. The thumbprint is his. He did not mean to leave it. He has been proud of it ever since.'),
  L(K, 'keeper', 'The spoon is Simmer’s. Simmer stirred for everybody. Every morning. You can see the light through it, she stirred so much.'),
  L(K, 'keeper', 'The spectacles are mine.'),
  L(N, 'none', 'She touches the frame on her face. One lens. On the other side there is nothing at all.'),
  L(K, 'keeper', 'I broke them in half on purpose. One half for me, down here. One half for upstairs, so that a little bit of me was in the gallery with the others while I kept the kettle.'),
  L(K, 'keeper', 'We are all home now, more or less. The things should be home too. Will you fetch them down? They are not heavy. They only feel heavy.'),
  L(N, 'none', 'ACT IV: Everyone Who Kept Something. Take the six kept things down from the Long Gallery and bring each one to its district.')];
// what each returned thing gives in the Stillness fight (snow-below-boss.js), and the district's scene when it comes home
const KEPTHOME = [
  {help:'Purl’s mitten: once per fight, when your hearts drop below a third, a knitted cloud shields you for 3 seconds.', scene:[KP(1)('...Oh. Oh, look at it.'), KP(1)('I did the thumb wrong. I always did the thumb wrong.'), KP(0)('It is a very good thumb, Purl.'), KP(1)('It is a terrible thumb. Hang it where I can see it.')]},
  {help:'Dipper’s cup: each time the Stillness changes phase, you get a sip from the well (1 heart back).', scene:[KP(2)('My cup.'), L(N, 'none', 'He turns it round until he finds the ring at the bottom, where the last of something was left to dry.'), KP(2)('That was a very good morning, that one. I left a little, for later.'), KP(2)('Later took a long time.')]},
  {help:'The school drawing: the school bells hold their order twice as long, so it is easier to remember.', scene:[KP(3)('Ah.'), KP(3)('I never knew whose it was. Did I tell you that? Nobody owned up.'), KP(3)('Look at the whiskers. Nobody needs that many whiskers. Somebody loved drawing whiskers.'), KP(3)('That is enough to know about a person.')]},
  {help:'Tamp’s snowball: the first frozen pillar is already warm when the fight starts.', scene:[KP(4)('My thumbprint.'), KP(4)('Do not tell anyone I am pleased. I am very pleased.'), KP(4)('There. I have told you. Do not tell anyone else.')]},
  {help:'Simmer’s spoon: the hearth lamps burn 5 seconds longer before the Great Still.', scene:[KP(5)('The big spoon.'), KP(6)('We will use the big spoon again, then.'), KP(5)('No. Hang it up. We will use the second-best spoon. The big spoon has done enough.'), L(N, 'none', 'She hangs it beside the kettle, where the light comes through it.')]},
  {help:'Tansy’s spectacles: you can see what the Stillness is about to do: its spells take a quarter longer, so they are easier to interrupt.', scene:[L(K, 'keeper', 'Thank you.'), L(N, 'none', 'She holds the two halves together. They do not quite fit any more. She puts the old half in her apron pocket anyway, and pats it.'), L(K, 'keeper', 'There. Now I am all in one place. That is better. Being in two places is tiring at my age.')]}];
const ACT4END = [L(K, 'keeper', 'Everybody is home. Everything is home.'), L(N, 'none', 'Under your feet, far down, something very large and very grey stops pretending to be asleep.'), L(K, 'keeper', 'And now it is coming up.'), L(N, 'none', 'ACT IV is done.')];
// ACT V · THE STILLNESS ---------------------------------------------------------------------------------------------------------------
const ACT5 = [L(K, 'keeper', 'It is coming up through the floor of the Great Kitchen. Right under the kettle. It wants the fire.'),
  L(K, 'keeper', 'It has no shape. Hit it and it will have to have one. Things are easier to beat once they have a shape. That is true of most things.'),
  L(K, 'keeper', 'At the end I am going to stir. I am going to stir harder than I have ever stirred. Do not let it stop me.'),
  L(N, 'none', 'ACT V: The Stillness. Go to the Great Kitchen and face it.')];
const WIN = [L(N, 'none', 'The last of the grey goes back through the floor, all of it at once, like a sigh going the wrong way.'),
  L(N, 'none', 'Tansy stirs. The kettle roars. Every chimney in the cavern breathes out at once.'),
  L(N, 'none', 'Up in the Kingdom it begins to snow. Real snow, big and soft, everywhere. On the castle. On Camp Cocoa. On the grey patches, which are not grey any more.'),
  L(K, 'keeper', 'Oh.'),
  L(K, 'keeper', 'I am going to sit down now.'),
  L(N, 'none', 'She sits down on the hearth step. It takes her a while. Her knees have to be asked twice.'),
  L(K, 'keeper', 'I have not sat down in... I do not know. My legs have forgotten how. They will remember.')];
const EPI = [L(N, 'none', 'Footsteps on the stair. Two sets. One heavy and careful. One heavy and not careful at all.'),
  L(N, 'none', 'Lord Emperor Bau Bau comes down the last step into the warm. He looks at the kettle. He looks at it for a long time.'),
  L(BAU, 'bau', '...I have ruled here for years.'),
  L(K, 'keeper', 'You have. Up there. We were down here. Nobody introduced us. Cocoa?'),
  L(N, 'none', 'She holds out a cup. Bau Bau looks at it. Then he takes it, with both paws, carefully, the way you hold something that matters.'),
  L(BAU, 'bau', '...It is very good cocoa.'),
  L(K, 'keeper', 'It is the first cocoa. All the others are copies.'),
  L(N, 'none', 'Royal Guard Mau Mau has found the Keepers’ pantry. Nobody showed him. Nobody needed to.'),
  L(N, 'none', 'Somebody reaches for the last biscuit.'),
  L(MAU, 'mau', 'SHIELD BELLY!'),
  L(N, 'none', 'The biscuit is safe. It is inside Mau Mau, but it is safe.'),
  L(N, 'none', 'In the corner of the Little School, behind the last desk, someone in a hood and sunglasses is standing very still, trying very hard to look like a coat stand.'),
  L('Totally Normal Guy', 'guy', 'I was never here. I am still not here. Nice kettle.'),
  L(N, 'none', 'There is a small puff of snow. The corner is empty. There is a fake moustache on the desk.'),
  L(N, 'none', 'THE WARM BELOW is done. Talk to Tansy: she has one more thing to show you.')];
const DEALER = [L('The Shadiest Dealer', 'dealer', 'A KITCHEN? Under my Den? A WHOLE KITCHEN?'), L('The Shadiest Dealer', 'dealer', 'All this time! I have been eating COLD SANDWICHES! HA!'), L('The Shadiest Dealer', 'dealer', '...Ha.'), L('The Shadiest Dealer', 'dealer', 'Cold sandwiches.'), L('The Shadiest Dealer', 'dealer', 'Do not look at me like that. I know nothing about any Keepers. I never lost anything in any bet. Next customer!')];
const NICHE = [L(K, 'keeper', 'Walk up with me. Slowly. I have only just remembered how to sit, and now I have to remember stairs.'),
  L(N, 'none', 'The two of you climb the round stair to the Long Gallery. The seventh niche is still empty. Still clean. Still being kept ready.'),
  L(K, 'keeper', 'Every Keeper kept something.'),
  L(K, 'keeper', 'You are a Keeper now.'),
  L(K, 'keeper', 'Choose one thing from your journey to keep here. It is not taken away from you. We will make a copy. We are very good at copies. We made all the snow.')];
// THE STILLNESS (the boss) · eight phases, each with its own way to stagger it (snow-below-boss.js)
const PHASES = [['Frozen Pillars', 'Warm the 4 frozen pillars with kettle steam (stand at each and press E)'], ['The Silence', 'Ring the school bells in the order they flash'],
  ['Grey Frost', 'Send the grey frost back: hit its orbs with snowballs'], ['The Grey Kept Things', 'Warm the grey copies of the kept things in the right order'],
  ['The Creep', 'Make it crash into a wall when it creeps at you'], ['The Long Quiet', 'Interrupt its spell with a charged snowball, then stand in a warm circle'],
  ['The Great Still', 'Light the 3 hearth lamps before the Great Still lands'], ['Keep Her Stirring', 'Defeat the grey shapes going for Tansy, and stop it putting the kettle out']];
// THE KEEPER SNOWBALL FAMILY (Foundry). Rows in the arsenal's own format; balanced like the other families (damage × ≈ ammo cost).
// mat: Foundry materials needed [wool, water, ash, glass] + Frost Crystals
const BALLS = [
  ['k_unmelt', 'Unmelting Snowball', 'keeper', 'Burst', 1, 1.15, {}, 'Made in the Foundry. Heat cannot shrink it, cold cannot crack it', {life:2.2}, [0, 1, 1, 0], 3000],
  ['k_cloud', 'Cloud-Soft', 'keeper', 'Control', 1, .7, {slow:1.5, splash:[50, .4]}, 'Knitted from a Weavers’ cloud. Soft, wide, slow', {r:7}, [2, 0, 0, 0], 3000],
  ['k_steam', 'Kettle Steam', 'keeper', 'Control', 2, 1.6, {zone:['slow', 70, 3]}, 'A puff of kettle steam that hangs in the air and slows', {r:8}, [0, 2, 1, 0], 4000],
  ['k_flake', 'Perfect Flake', 'keeper', 'Armor-break', 1, 1, {armor:12, crit:[.12, .5]}, 'One perfect flake packed into a ball. Finds the weak spot', {}, [0, 0, 0, 2], 4000],
  ['k_thimble', 'Thimbleshot', 'keeper', 'Swarm', 1, .6, {multi:[3, .25]}, 'Three little thimble-sized snowballs at once', {r:4}, [1, 0, 1, 0], 3500],
  ['k_thread', 'Loom Thread', 'keeper', 'Control', 1, .8, {pierce:2, slow:1}, 'A long thread of cloud that goes through and ties things up', {sp:620}, [2, 0, 0, 1], 4500],
  ['k_well', 'Cup-Well Splash', 'keeper', 'Swarm', 2, 1.9, {splash:[64, .6]}, 'Warm spring water, frozen just in time', {r:7}, [0, 3, 0, 0], 5000],
  ['k_spoon', 'Second-Best Spoon', 'keeper', 'Utility', 1, 1, {kb:2.2}, 'A big stir. Shoves whatever it hits', {}, [1, 1, 1, 0], 4000],
  ['k_lens', 'Observatory Lens', 'keeper', 'Boss', 3, 3.3, {pierce:1, crit:[.1, .6]}, 'A frozen lens that focuses everything on one point', {r:7, sp:600}, [0, 1, 0, 3], 8000],
  ['k_patience', 'Keeper’s Patience', 'keeper', 'Boss', 2, 2.2, {cold:2, heavy:1}, 'Slow, cold, certain. It has waited a long time to be thrown', {r:7}, [1, 1, 2, 1], 7000]];
const MATS = [['Cloud wool', '#f4efe6'], ['Well water', '#9fd4ee'], ['Kettle ash', '#8a8a96'], ['Lens glass', '#cfe3f5']];
// KEEPER'S ROUNDS: three small jobs a day (district, mini-game, material it gives). Missing days never loses anything.
const ROUNDS = [['wbweave', 'loom', 0], ['wbwell', 'well', 1], ['wbschool', 'lamps', 2], ['wbfoundry', 'moulds', 2], ['wbkitchen', 'paddles', 2], ['wbobs', 'lens', 3], ['wbhearth', 'sweep', 2]];
// THE KETTLE KITCHEN: recipes (learned as the story goes) · buff: what it does for 30 minutes (only inside this chapter's own activities)
const RECIPES = [['Keeper’s Cocoa', 'Keeper’s Rounds pay 25% more', 'rounds'], ['Long-Carry Broth', 'a flake in a jar melts half as fast', 'melt'], ['Foundry Fudge', 'Foundry types cost 25% fewer Frost Crystals', 'fudge'],
  ['Chimney Pancakes', 'the steam vents in the Chimney Climb push you higher', 'climb'], ['Weavers’ Wool Buns', 'Rounds jobs give 1 extra material', 'mats'], ['Big Batch Stew', 'feeds the whole town: every Keeper says thank you', 'town'],
  ['Lens-Clear Lemon Drops', 'your designed flake falls twice as often', 'flake'], ['The Last Biscuit', 'nothing at all. Mau Mau ate it.', 'none']];
// the Little School's drawings (a book). All generic round cats and snowflakes. Two in each district, found by looking.
const DRAWINGS = [['wbweave', 'A round cat tangled in wool, looking pleased about it.'], ['wbweave', 'A cloud with a face. The face is asleep.'],
  ['wbwell', 'A round cat looking down a well. There is another round cat looking back up.'], ['wbwell', 'A cup of cocoa, enormous, with a tiny cat on the rim.'],
  ['wbschool', 'A snowflake with eleven arms. Corrected, in a grown-up hand, to six. Changed back to eleven.'], ['wbschool', 'Every Keeper in a row, very round, holding hands. One is holding a spoon instead.'],
  ['wbfoundry', 'A snowball with a cat inside it. Or a cat shaped like a snowball. It is not clear. It is very clear that it is happy.'], ['wbfoundry', 'A round cat throwing a snowball at a round cat throwing a snowball.'],
  ['wbkitchen', 'The kettle, drawn as a very large cat. The steam is its whiskers.'], ['wbkitchen', 'A spoon. Just a spoon. Drawn with enormous care.'],
  ['wbobs', 'A round cat looking at the stars through the wrong end of a lens.'], ['wbobs', 'A snowflake with “MINE” written under it, and then crossed out, and then “OURS”.']];
// lost thimbles: [room, x, y]. Ten, one or two to a room, hidden in corners.
const THIMBLES = [['wbhearth', 40, 252], ['wbhearth', 740, 252], ['wbweave', 520, 230], ['wbwell', 40, 220], ['wbschool', 200, 236], ['wbfoundry', 36, 232], ['wbkitchen', 540, 236], ['wbobs', 44, 232], ['wbhouse', 420, 214], ['wbschool', 60, 236]];
// your Keeper house: decorations bought with Frost Crystals (Kingdom upgrades cost Frost Crystals). [id, name, price, x, y]
const DECOR = [['rug', 'A round knitted rug', 2000, 240, 150], ['chair', 'A deep armchair', 3000, 110, 110], ['kettle', 'A small kettle of your own', 4000, 370, 92], ['shelf', 'A shelf of jars', 2500, 60, 30],
  ['frame', 'A framed school drawing', 1500, 240, 26], ['cloud', 'A knitted cloud for the ceiling', 3500, 320, 24], ['lamp', 'A Keeper’s lamp', 2000, 430, 40], ['bed', 'A round bed with too many blankets', 5000, 380, 190]];
// REWARDS (proposed for Jonah in the report; Frost Crystals · Shady Chips · snowflakes)
const PAY = {act1:{frost:2000, chips:50}, dist:{frost:1500, chips:40, flakes:8000}, act3:{frost:4000, chips:100}, ret:{frost:500}, act4:{frost:2500, chips:60},
  boss:{frost:15000, chips:400, flakes:50000}, rematch:{frost:2000, chips:50}, niche:{frost:2000}, round:{frost:300, flakes:2000}, climb:{frost:500, flakes:3000}, flake:{flakes:150}, thimbles:{frost:1500}, drawings:{frost:1500}};
A.snowBelowData = {KEEPERS, DOOR4, NOTE, JAR, CARRY, OPEN, ACT1, DIST, DONE2, ACT3, ACT3D, ACT3END, ACT4, KEPTHOME, ACT4END, ACT5, WIN, EPI, DEALER, NICHE, PHASES, BALLS, MATS, ROUNDS, RECIPES, DRAWINGS, THIMBLES, DECOR, PAY,
  TITLES:['Keeper of the Warm Below', 'The Seventh Keeper', 'Long Carrier']};
})();
