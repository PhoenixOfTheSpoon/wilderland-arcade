// THE WILDS · people and words (the-wilds-story.js, part W1, build 25f). Dry, short lines. Nothing here comes from Wilderland.
// TRADES (Jonah, Dec 7): Archer, Warrior and Tank are taught in Cinder Halt. The Mage is taught by a man who is not where he is supposed to be.
// A trade is FOREVER. The three teachers ask "You sure?" and then "Really sure?", and each second question points at the mage. The mage asks once.
// What a trade gives and what it closes is always shown BEFORE the last yes.
(() => {
  'use strict';
  const W = window.WLWilds = window.WLWilds || {};
  const HINT = {
    warrior:'Really sure? I only ask because a man came through last week and cleared the road with no blade at all. Only his lamp. Then he went up the Sunk Road. I do mean up. Nobody goes up.',
    archer:'Really sure? There is a fellow sitting where the old span broke, high over the Sunk Road. He is not supposed to be there. He hits things without a bow. I find that rude. I also find it interesting.',
    tank:'Really, really sure? A man on the high planks of the Sunk Road told me hearts are not the only way to not die. Then he would not come down. Odd man. Anyway.'};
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
  const dude = () => { const sh = W.sh, S = sh.S(), who = S.seen.dude ? 'The man on the ledge' : 'A man on a ledge';
    if (S.cls == 'mage') return sh.lines(who, ['Do not tell Holt where I am. He will want me to stand in a line.']);
    if (S.cls != 'none') return sh.lines(who, ['Ah. You already picked a trade. They got to you first. They always do.', 'Nice lamp, though.']);
    const ask = () => sh.talk({who, text:'I can show you what the lamp is for. It is not for seeing.', choices:[{t:'Show me', fn:() =>
      sh.talk({who, text:card('mage'), choices:[{t:'Mage, forever', fn:() => lock('mage', who, 'There. That is all of it. The rest is practice and not falling off this ledge.')}, {t:'Not yet', fn:() => sh.lines(who, ['I will be here. I am always here. That is the problem.'])}]})}, {t:'Not yet', fn:() => sh.lines(who, ['I will be here. I am always here. That is the problem.'])}]});
    if (S.seen.dude) return ask(); S.seen.dude = 1; sh.save();
    sh.lines(who, ['Oh. Hello. I am not supposed to be here.', 'I was told to wait in the Halt with the other teachers. In a line. I do not do lines.', 'So I am up here. Nobody looks up. You looked up. That is a good sign.'], ask); };
  const oda = () => { const sh = W.sh, S = sh.S(), who = 'Oda Venn';
    if (S.seen.oda) return sh.lines(who, [S.cls == 'none' ? 'Three teachers, one trade. Still true. I checked again.' : 'Still here. So is the lamp. Both good.']);
    S.seen.oda = 1; sh.save();
    sh.lines(who, ['You are awake. Good. That makes one of us who is sure.', 'That lamp on your hip is the last one lit in the Lowmarch. I would like it to stay lit. I am not being soft. I am cold.', 'East of here is the Sunk Road. The road sank. We kept the name.', 'Before you go: three people in this town will teach you a trade. Sergeant Holt, Wren, and Big Marrow. Pick one. You get one. Ever.', 'People keep asking me if that is really true. It is really true.', 'Sit by a fire and press E to rest. The fire remembers you. It is the only thing out here that does.']); };
  const dog = () => W.sh.lines('The dog', ['The dog looks at you. You look at the dog. This goes on for a while.']);
  W.story = {talk:id => { if (TEACH[id]) teacher(id); else if (id == 'dude') dude(); else if (id == 'oda') oda(); else if (id == 'dog') dog(); }, TEACH, HINT};
})();
