// THE WILDS · people and words (the-wilds-story.js, part W1, build 25f). Dry, short lines. Nothing here comes from Wilderland.
// TRADES (Jonah, Dec 7): Archer, Warrior and Tank are taught in Cinder Halt. The Mage is taught by someone who is not where he is supposed to be: since 25l a wizard CAT in a room behind the Halt (go WEST, back from the start).
// A trade is FOREVER. The three teachers ask "You sure?" and then "Really sure?", and each second question points at the mage. The mage asks once.
// What a trade gives and what it closes is always shown BEFORE the last yes.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {};
  const HINT = {
    warrior:'Really sure? I only ask because somebody cleared this street last week with no blade at all. Only a lamp. Then he went back. West, behind the Halt. Nobody goes back.',
    archer:'Really sure? There is a door in the Back Lot, behind the Halt, back past where you woke up. Somebody in there hits things without a bow. He is not supposed to be there. I find that rude. I also find it interesting.',
    tank:'Really, really sure? Somebody small in a room behind the Halt told me hearts are not the only way to not die. Then he washed his face with his paw. Odd fellow. Anyway.'};
  const TEACH = {
    holt:{c:'warrior', who:'Sergeant Holt', hi:'Sergeant Holt. I teach the blade. It is a short lesson: swing first.', ask:'Teach me the blade', same:'Swing first. You remembered. Good.', other:'You already chose a trade. I respect that. I do not like it.'},
    wren:{c:'archer', who:'Wren', hi:'Wren. I teach the bow. The trick is to be somewhere else when it lands.', ask:'Teach me the bow', same:'Still somewhere else when it lands? Good.', other:'You already chose. A pity. You have the arms for it.'},
    marrow:{c:'tank', who:'Big Marrow', hi:'Big Marrow. I teach standing there. It is harder than it looks. Mostly it hurts.', ask:'Teach me to stand there', same:'Still standing. That is the whole lesson.', other:'You already chose. Fine. More soup for me.'}};
  const lock = (c, who, bye) => { const sh = W.sh, S = sh.S(); if (S.cls != 'none') return; S.cls = c; S.hp = sh.maxHp(S); sh.save(); W.play.fx && W.play.fx(); sh.say('You are a ' + W.CLASSES[c].n + '. Forever.', 4); sh.lines(who, [bye]); };
  const card = c => { const C = W.CLASSES[c]; return C.n + '. You get: ' + C.gives + ' Closed for good: ' + C.closes; };
  const teacher = id => { const sh = W.sh, S = sh.S(), t = TEACH[id], C = W.CLASSES[t.c];
    if (S.cls == t.c) return sh.lines(t.who, [t.same]);
    if (S.cls != 'none') return sh.lines(t.who, [t.other]);
    const no = () => sh.lines(t.who, ['Take your time. It is only forever.']);
    sh.lines(t.who, [t.hi], () => sh.talk({who:t.who, text:'One trade. No changing it later. Not for cinders, not for anything.', choices:[{t:t.ask, fn:() =>
      sh.talk({who:t.who, text:card(t.c) + ' You sure?', choices:[{t:'I am sure', fn:() =>
        sh.talk({who:t.who, text:HINT[t.c], choices:[{t:'Really sure. ' + C.n + ', forever', fn:() => lock(t.c, t.who, 'Done. It cannot be undone. I checked.')}, {t:'Let me think', fn:no}]})}, {t:'Not yet', fn:no}]})}, {t:'Not yet', fn:no}]})); };
  const dude = () => { const sh = W.sh, S = sh.S(), who = S.seen.dude ? 'The cat in the hat' : 'A cat in a hat';
    if (S.cls == 'mage') return sh.lines(who, ['Do not tell Holt where I am. He will want me to stand in a line. I do not stand. I sit.']);
    if (S.cls != 'none') return sh.lines(who, ['Ah. You already picked a trade. They got to you first. They always do.', 'Nice lamp, though.']);
    const ask = () => sh.talk({who, text:'I can show you what the lamp is for. It is not for seeing.', choices:[{t:'Show me', fn:() =>
      sh.talk({who, text:card('mage'), choices:[{t:'Mage, forever', fn:() => lock('mage', who, 'There. That is all of it. The rest is practice. And naps.')}, {t:'Not yet', fn:() => sh.lines(who, ['I will be here. I am always here. That is the problem.'])}]})}, {t:'Not yet', fn:() => sh.lines(who, ['I will be here. I am always here. That is the problem.'])}]});
    if (S.seen.dude) return ask(); S.seen.dude = 1; sh.save();
    sh.lines(who, ['Oh. Hello. Yes, I am a cat. Yes, the hat is mine. I am not supposed to be here.', 'I was told to wait in the Halt with the other teachers. In a line. Cats do not do lines.', 'So I am back here. Everybody walks forward. You walked back. That is a good sign.'], ask); };
  const oda = () => { const sh = W.sh, S = sh.S(), who = 'Oda Venn';
    if (S.seen.oda) return sh.lines(who, [S.cls == 'none' ? 'Three teachers, one trade. Still true. I checked again.' : 'Still here. So is the lamp. Both good.']);
    S.seen.oda = 1; sh.save();
    sh.lines(who, ['You are awake. Good. That makes one of us who is sure.', 'That lamp on your hip is the last one lit in the Lowmarch. I would like it to stay lit. I am not being soft. I am cold.', 'East of here is the Sunk Road. The road sank. We kept the name.', 'Before you go: three people in this town will teach you a trade. Sergeant Holt, Wren, and Big Marrow. Pick one. You get one. Ever.', 'People keep asking me if that is really true. It is really true.', 'Sit by a fire and press E to rest. The fire remembers you. It is the only thing out here that does.']); };
  // 25x (Jonah: 'make it you go back to beacon but theres a respawn altar if you want to fight him'): once Aurel is beaten the courtyard is quiet; the altar calls him back.
  const altar = () => { const sh = W.sh, S = sh.S(); if (!(S.boss && S.boss.beat)) return sh.lines('The altar', ['A stone altar with a cold lamp bowl. It does nothing. Not yet.']); if (W.boss.state()) return sh.lines('The altar', ['The bowl is burning. He is already here.']);
    sh.talk({who:'The altar', text:'The bowl is cold. If you light it, the Keeper comes back up the stair to stop you. He is stronger each tier you hold.', choices:[{t:'Light it: fight Aurel', fn:() => W.play.reboss()}, {t:'Leave it', fn:() => {}}]}); };
  const dog = () => W.sh.lines('The dog', ['The dog looks at you. You look at the dog. This goes on for a while.']);
  // THE DOG OF THE FLATS (Jonah: 'a random dog that appears in saltgrass flats and if you talk to him 12 times you gain a new ability/attack'). One line a visit; then he trots off.
  const DOG = ['A dog. He does not seem to belong to anyone. He seems fine with that.', 'The dog again. He has found a stick. He does not offer it.', 'He lets you scratch one ear. Only the one.', 'The dog sneezes at a salt pan. The salt pan does not react.', 'He walks beside you for four steps. Then he remembers he is busy.', 'The dog shows you the stick. From a distance.', 'He sits on your boot. This appears to be a decision.', 'The dog watches a Husk fall over, far away. He looks at you. He looks at the Husk.', 'He brings you the stick. He takes it back. This was a test and you do not know if you passed.', 'The dog leans on your leg. He is heavier than he looks.', 'He growls at something behind you. There is nothing behind you. There is now, he seems to say.', 'The dog drops the stick at your feet and waits.'];
  const saltdog = () => { const sh = W.sh, S = sh.S(); S.dogN = (S.dogN | 0); if (S.abil && S.abil.dog) return sh.lines('The dog', ['The dog wags once. Whistle (R) and he comes running.'], () => W.play.moveWho('saltdog'));
    const line = DOG[Math.min(S.dogN, DOG.length - 1)]; S.dogN++; sh.save();
    if (S.dogN >= 12) { S.abil = Object.assign({}, S.abil, {dog:1}); sh.save(); W.play.fx && W.play.fx(); return sh.lines('The dog', [line, 'You pick up the stick. The dog is now, in some way neither of you will discuss, with you.', 'NEW: Whistle. Press R (or the Dog button) and he runs in and bites the nearest enemy. He needs 8 seconds between bites.'], () => { sh.say('New ability: Whistle (R)', 4); W.play.moveWho('saltdog'); }); }
    sh.lines('The dog', [line], () => { sh.say('The dog trots off. (' + S.dogN + ' of 12)', 2.5); W.play.moveWho('saltdog'); }); };
  // THE SALT TRADER (26m, Jonah: "a shop in salt grass flats to get piercing damage to do half your regular damage to the turtle"). One thing for sale. S.buy.pierce is kept for good.
  const PIERCE_COST = 80;
  const trader = () => { const sh = W.sh, S = sh.S(), who = 'The Salt Trader'; if (S.buy && S.buy.pierce) return sh.lines(who, ['That point will outlast the both of us. Shells first, questions after.']);
    sh.talk({who, text:'Salt Crabs. Hit the shell and you may as well knock on a door. I sell a Piercing Point: fitted to whatever you swing or shoot, it puts half your blow through the shell. ' + PIERCE_COST + ' cinders. You have ' + (S.cin | 0) + '.', choices:[{t:'Buy it (' + PIERCE_COST + ' cinders)', fn:() => { if ((S.cin | 0) < PIERCE_COST) return sh.lines(who, ['Not enough cinders. The crabs carry some. I see the problem. I do not solve it.']); S.cin -= PIERCE_COST; S.buy = Object.assign({}, S.buy, {pierce:1}); sh.save(); sh.lines(who, ['Fitted. Hit a shell from the front now and half of it goes through. From behind you still do it all.'], () => sh.say('New: Piercing Point', 4)); }}, {t:'Not now', fn:() => {}}]}); };
  W.story = {talk:id => { if (id == 'trader') return trader(); if (TEACH[id]) teacher(id); else if (id == 'dude') dude(); else if (id == 'oda') oda(); else if (id == 'dog') dog(); else if (id == 'saltdog') saltdog(); else if (id == 'altar') altar(); }, TEACH, HINT};
})();
