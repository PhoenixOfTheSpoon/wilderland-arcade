// Wilderland Arcade · STAFF TASKS, stage 2 (staff-tasks2.js, build 28z). Brief: specs/briefs/staff-tasks-big-build.txt.
// A task list for EVERY one of the 12 ranks (9 to 11 each, growing harder and more senior), and a bank of 62 questions in six categories, each with a reason.
//   Helpers: knowing the arcade and helping people. Moderators: fair judgement. Heads and the admin line: mentoring, senior judgement, events, long streaks.
// Kept from before: the keys read, days, mins, quiz, tabs, chat and flags mean what they meant, so a task already paid stays paid.
// New counters live in the rank's record as r.x = {qz:{passed quizzes}, rules, welcome, visits, games, lbdays, times, mentor, events (lists), streak (number)}.
// Still true: NO task counts mutes, removals, closed reports, or how many people were punished. Flags are a bonus (3 a day count at most).
// Finishing a rank's list tells the owner once (staffLog "finished rank tasks"); only the owner promotes.
(function () {
'use strict';
const W = window.WLStaff, S = W && W.STT; if (!S || S.rankTasks) return;
// ---------- the question bank: [question, [right, wrong, wrong], why] ----------
const BANK = {
 fair:[
  ['Your friend breaks a chat rule. What do you do?', ['Treat them exactly like any other player', 'Let it go, because they are your friend', 'Tell them off in front of everyone'], 'Staff are fair to everyone. Friends get the same rules, said kindly.'],
  ['A player disagrees with you about a game, but breaks no rule. What do you do?', ['Nothing. Disagreeing is allowed', 'Mute them for 10 minutes', 'Hide their messages'], 'Powers are for rule breaks, never for winning an argument.'],
  ['Two players argue and only one of them broke a rule. Who do you act on?', ['Only the one who broke the rule', 'Both of them, to be fair', 'Neither of them'], 'Fair means acting on what each person did, not on who was there.'],
  ['A player you muted yesterday says hello today. What do you do?', ['Say hello back, like to anyone', 'Mute them again to be safe', 'Ignore them'], 'A mute is over when it is over. Everyone gets a fresh start.'],
  ['A player begs you to unmute their friend. What do you do?', ['Explain kindly that staff decide by the rules, then leave it', 'Unmute them to be nice', 'Mute the player who asked'], 'Requests do not change the rules. Be kind and stay fair.'],
  ['You made a mistake and muted the wrong player. What do you do?', ['Undo it and say sorry', 'Leave it so nobody notices', 'Mute someone else too'], 'Everyone makes mistakes. Fixing them fast is what makes staff trusted.'],
  ['A senior on staff is unkind to a player. What do you do?', ['Tell the owner what happened', 'Copy what the senior did', 'Mute the senior'], 'You cannot act on seniors, but the owner wants to know.'],
  ['A player beat you at a game and is happy about it, kindly. What do you do?', ['Say well done', 'Mute them for bragging', 'Report them'], 'Winning and being happy about it breaks no rule.'],
  ['Two players break the same rule. One is your friend. What do you do?', ['Give both the same step', 'Give your friend a smaller step', 'Give your friend a bigger step to look fair'], 'The same rule break gets the same step, whoever it is.'],
  ['You are in a bad mood and a player annoys you. What do you do?', ['Take a break and let another staff member handle it', 'Mute them anyway', 'Tell them off'], 'Staff act on rules, not on moods. Stepping back is a strength.'],
  ['A player says staff are unfair. What do you do?', ['Listen calmly, and tell the owner if it matters', 'Mute them for complaining', 'Argue until they stop'], 'Complaints are allowed. Listening calmly earns trust.'],
  ['Should a player be muted for spelling mistakes?', ['No, mistakes are not rule breaks', 'Yes, to keep chat tidy', 'Only on weekends'], 'Only rule breaks get acted on.']],
 chat:[
  ['A player types an unkind word at another player. What do you do?', ['Hide or flag it, and mute only if they keep going', 'Give the longest mute you can, straight away', 'Type something unkind back'], 'Start with the smallest step that stops it.'],
  ['Chat is going very fast and getting silly. What helps most?', ['Slow mode, if your rank has it, or tell a moderator', 'Mute everyone who is talking', 'Switch off your screen'], 'Slow mode calms a whole room without punishing anyone.'],
  ['A player asks why they were muted. What do you do?', ['Tell them which rule, calmly and briefly', 'Ignore them', 'Mute them again for asking'], 'A short, calm reason helps them not do it again.'],
  ['Someone posts a link to a website. What do you do?', ['Hide or flag it', 'Click it to see if it is safe', 'Copy it for later'], 'Never open links from chat. Hide or flag them.'],
  ['A player writes the same message ten times in a row. What do you do?', ['Ask them to stop, then a short mute if they keep going', 'Nothing, they are excited', 'Switch chat off for everyone'], 'Repeating floods chat for everyone. Small steps first.'],
  ['A player writes a rude word with some letters swapped for stars or numbers. What do you do?', ['Treat it like the rude word', 'It is fine because it is hidden', 'Copy it to show others'], 'Hiding letters does not change what it says.'],
  ['Is it OK for players to talk about other games in chat?', ['Yes, as long as it is kind', 'No, only this arcade', 'Only staff may'], 'Kind chat about anything is fine.'],
  ['A player keeps asking everyone for tickets. What do you do?', ['Explain that tickets come from playing, and ask them to stop', 'Give them yours', 'Mute them straight away'], 'Explain first; act only if it keeps going.'],
  ['Two players are joking with each other and both are laughing. What do you do?', ['Nothing, it is friendly', 'Mute both', 'Hide every message'], 'Friendly jokes are fine; watch only for someone getting hurt.'],
  ['A player writes in capitals once because they are excited. Is that a rule break?', ['No, once is fine', 'Yes, mute them', 'Yes, report them'], 'Excitement is fine. Shouting at someone again and again is different.']],
 priv:[
  ['A player types their phone number. What do you do?', ['Hide or flag it at once', 'Leave it, it is their own choice', 'Ask them for more details'], 'Personal details can put a kid in danger. Hide them first, talk later.'],
  ['A player says they are being bullied outside the arcade. What do you do?', ['Tell them to talk to a grown-up they trust, and tell the owner', 'Ask them for every detail in chat', 'Tell them it is not your problem'], 'Point them to a trusted grown-up and let the owner know.'],
  ['A player asks another player what school they go to. What do you do?', ['Hide or flag it, and remind them to keep private things private', 'Answer for them', 'Ignore it'], 'Schools, addresses and full names stay private.'],
  ['A player shares their full name and town. What do you do?', ['Hide or flag it at once', 'Leave it', 'Ask for their street too'], 'Hide personal details first, then remind them kindly.'],
  ['Someone in chat asks another player to meet up in real life. What do you do?', ['Hide or flag it and tell the owner', 'Say it sounds fun', 'Ignore it'], 'Meeting up is never arranged through the arcade. The owner needs to know.'],
  ['A player asks you for your password so you can help them. What do you do?', ['Never share it, and remind them never to share theirs', 'Share it to be nice', 'Share half of it'], 'Passwords are never shared, not even with staff.'],
  ['A player says they will hurt themselves. What do you do?', ['Tell them to talk to a grown-up they trust right now, and tell the owner', 'Ignore it', 'Joke about it'], 'Take it seriously. A trusted grown-up and the owner must know.'],
  ['A player posts a link to a photo of their house. What do you do?', ['Hide or flag it at once', 'Open it to check', 'Leave it'], 'Never open it; hide it.'],
  ['Can staff look up who a player is outside the arcade?', ['No, never', 'Yes, to be safe', 'Only for friends'], 'Staff powers stay inside the arcade.'],
  ['A player tells you a secret about another player. What do you do?', ['Keep it to yourself; tell the owner only if someone is in danger', 'Post it in chat', 'Tell your friends'], 'Private things stay private unless someone is in danger.']],
 rep:[
  ['Someone asks what is in the reports you read. What do you say?', ['That reports stay with staff', 'Tell them everything', 'Show them a screenshot'], 'Reports hold children\'s words. They stay with staff.'],
  ['A report says "he is annoying", but the message breaks no rule. What do you do?', ['No action: close it if your rank can, or leave it for a senior', 'Mute the player anyway', 'Mute the person who reported'], 'A report is a question, not a verdict.'],
  ['You find a report about your friend. What do you do?', ['Leave it for another staff member', 'Close it quietly', 'Warn your friend'], 'Never judge someone close to you.'],
  ['A player sends many reports about the same person. What do you do?', ['Read each one fairly, and tell the owner about the pattern', 'Ignore them all', 'Mute the reported player at once'], 'Many reports can be real, or can be bullying. Look at each one.'],
  ['A report is about a senior staff member. What do you do?', ['Pass it to the owner', 'Close it', 'Act on the senior yourself'], 'Only the owner acts on senior staff.'],
  ['Before acting on a report, what should you look at?', ['The message itself, not just the report', 'Only who sent the report', 'How many friends the player has'], 'Check what was really said.'],
  ['A report holds a rude word. Can you repeat it in chat to explain?', ['No, reports stay with staff', 'Yes, so everyone learns', 'Only in capitals'], 'Never repeat reported words in chat.'],
  ['You are not sure what a report means. What do you do?', ['Leave it for a senior or the owner', 'Close it to clear the list', 'Guess'], 'Unsure means hand it up.'],
  ['A player asks if you got their report. What do you say?', ['Thank them; staff are looking at it', 'Tell them who you muted', 'Show them the report list'], 'Thank them, and keep the details with staff.'],
  ['Is closing lots of reports quickly the goal?', ['No, getting each one right is the goal', 'Yes, speed is everything', 'Only on weekends'], 'Fair beats fast.']],
 guide:S.HELP.concat([
  ['Where can a player see their achievements?', ['Menu > Achievements', 'The Calendar', 'The chat'], 'Achievements are in the menu.'],
  ['Where does a player change their avatar?', ['Menu > Avatar', 'The Upgrade Workshop', 'They cannot'], 'Avatar is in the menu.']]),
 mentor:[
  ['A Trial Helper mutes too fast. What do you say?', ['Kindly show them the smaller steps first', 'Tell them off in chat', 'Say nothing'], 'Mentors teach in private, and kindly.'],
  ['A Jr. Helper asks you to decide a case for them. What do you do?', ['Talk it through so they can decide, and help if they are still unsure', 'Decide without explaining', 'Tell them to work it out alone'], 'Help them learn to decide.'],
  ['A new staff member made a mistake. What do you do?', ['Help them fix it and explain', 'Tell everyone about it', 'Laugh about it'], 'Fixing it together builds trust.'],
  ['Where should you correct another staff member?', ['In private, kindly', 'In public chat', 'Never'], 'Correct in private, praise in public.'],
  ['A newer staff member is doing great. What do you do?', ['Tell them, and tell the owner', 'Say nothing', 'Take the credit'], 'Noticing good work matters.'],
  ['A newer staff member keeps breaking the staff promise. What do you do?', ['Talk to them, then tell the owner if it goes on', 'Ignore it', 'Mute them'], 'The owner decides about staff.'],
  ['How do you show new staff what good looks like?', ['By being fair yourself, every time', 'By being strict with everyone', 'By telling stories'], 'Example teaches best.'],
  ['A new helper is nervous about chat. What helps?', ['Be on duty with them and answer their questions', 'Leave them alone to learn', 'Give them all the hard cases'], 'Being there helps most.']]};
const CAT = {fair:'Fairness', chat:'Chat rules', priv:'Privacy and safety', rep:'Reports', guide:'Arcade guide', mentor:'Mentoring', senior:'Senior judgement'};
// ---------- the rank lists ----------
const T = (k, t, need, pay, x) => Object.assign({k, t, need, pay}, x || {}), Q = (id, cat, n, pay) => T('qz:' + id, 'Pass the ' + CAT[cat] + ' quiz (' + n + ' questions, below)', 1, pay, {cat, n, quiz:1});
const read = pay => T('read', 'Read the staff promise and agree to it', 1, pay), days = (n, pay) => T('days', 'Check in on ' + n + ' different days', n, pay), mins = (n, pay) => T('mins', 'Be on duty for ' + (n >= 60 ? (n % 60 ? n + ' minutes' : n / 60 + ' hour' + (n > 60 ? 's' : '')) : n + ' minutes'), n, pay);
const streak = (n, pay) => T('streak', 'Check in ' + n + ' days in a row', n, pay), welcome = (n, pay) => T('welcome', 'Welcome ' + n + ' new player' + (n > 1 ? 's' : '') + ' (say hello soon after their first message)', n, pay);
const mentor = (n, pay) => T('mentor', 'Mentor: be on duty on ' + n + ' day' + (n > 1 ? 's' : '') + ' when a Trial or Jr. Helper is chatting', n, pay), events = (n, pay) => T('events', 'Be on duty during ' + (n > 1 ? n + ' of the owner\'s live events' : 'one of the owner\'s live events'), n, pay);
const times = (n, pay) => T('times', 'Be on duty at ' + n + ' different times of day (morning, afternoon, evening)', n, pay), flags = (n, pay) => T('flags', 'Bonus: ' + n + ' flag' + (n > 1 ? 's' : '') + ' that a senior or the owner marks correct (3 a day count at most)', n, pay, {opt:1});
const RT = {
 th:[read(100), days(2, 150), mins(10, 100), T('quiz', 'Pass the staff quiz (5 questions, below)', 1, 150), T('tabs', 'Take the tour: open 3 different tabs of this panel', 3, 50), T('chat', 'Say something friendly in chat', 1, 100), T('rules', 'Read all 7 rule cards (below)', 7, 100), Q('th_guide', 'guide', 5, 150), flags(1, 150)],
 jh:[read(100), days(3, 150), mins(20, 120), Q('jh_chat', 'chat', 5, 150), Q('jh_guide', 'guide', 6, 150), welcome(1, 150), streak(2, 120), T('visits', 'Visit 5 different parts of the arcade', 5, 120), T('chat', 'Say something friendly in chat on 2 different days', 2, 120), flags(2, 150)],
 he:[read(100), days(4, 180), mins(30, 150), Q('he_priv', 'priv', 5, 180), Q('he_desk', 'guide', 8, 180), welcome(3, 180), streak(3, 150), T('lbdays', 'Look at the leaderboards on 3 different days', 3, 120), T('games', 'Play 5 different games', 5, 120), flags(3, 150)],
 sh:[read(100), days(5, 200), mins(45, 180), Q('sh_fair', 'fair', 6, 200), Q('sh_priv', 'priv', 6, 200), welcome(5, 200), streak(4, 180), times(2, 150), T('visits', 'Visit 8 different parts of the arcade', 8, 150), flags(3, 180)],
 hh:[read(100), days(6, 250), mins(60, 200), Q('hh_fair', 'fair', 7, 250), Q('hh_rep', 'rep', 6, 250), Q('hh_mentor', 'mentor', 5, 250), welcome(8, 250), streak(5, 200), times(3, 200), mentor(2, 300), events(1, 250), flags(3, 200)],
 tm:[read(100), days(3, 150), mins(20, 150), T('quiz', 'Pass the staff quiz (5 questions, below)', 1, 150), Q('tm_fair', 'fair', 5, 150), Q('tm_chat', 'chat', 5, 150), streak(2, 120), T('chat', 'Say something friendly in chat on 2 different days', 2, 120), T('rules', 'Read all 7 rule cards (below)', 7, 100), flags(2, 150)],
 jm:[read(100), days(4, 180), mins(30, 180), Q('jm_fair', 'fair', 6, 180), Q('jm_rep', 'rep', 5, 180), Q('jm_priv', 'priv', 5, 180), streak(3, 150), welcome(2, 150), T('lbdays', 'Look at the leaderboards on 3 different days', 3, 120), flags(3, 150)],
 mo:[read(100), days(5, 220), mins(45, 200), Q('mo_fair', 'fair', 7, 250), Q('mo_rep', 'rep', 7, 250), Q('mo_priv', 'priv', 6, 220), streak(4, 200), events(1, 250), times(2, 180), flags(3, 180)],
 sm:[read(100), days(6, 280), mins(60, 250), Q('sm_fair', 'fair', 8, 300), Q('sm_rep', 'rep', 8, 300), Q('sm_mentor', 'mentor', 5, 280), mentor(2, 300), streak(5, 250), events(1, 280), flags(3, 200)],
 hm:[read(100), days(7, 350), mins(90, 300), Q('hm_senior', 'senior', 8, 400), Q('hm_mentor', 'mentor', 7, 350), mentor(3, 350), streak(7, 300), events(2, 350), welcome(5, 300), flags(3, 250)],
 eh:[read(100), events(1, 200), Q('eh_chat', 'chat', 5, 150), T('chat', 'Say something friendly in chat during the event', 1, 100), T('rules', 'Read all 7 rule cards (below)', 7, 100), flags(1, 150)],
 ta:[read(100), days(7, 360), mins(90, 320), Q('ta_senior', 'senior', 7, 380), Q('ta_rep', 'rep', 7, 350), mentor(3, 350), streak(7, 320), events(2, 350), flags(3, 250)],
 ja:[read(100), days(7, 370), mins(100, 330), Q('ja_fair', 'fair', 8, 380), Q('ja_priv', 'priv', 7, 360), mentor(3, 360), streak(8, 340), times(3, 300), flags(3, 250)],
 ad:[read(100), days(8, 380), mins(110, 340), Q('ad_senior', 'senior', 8, 420), Q('ad_mentor', 'mentor', 7, 380), mentor(4, 380), streak(9, 360), events(2, 380), welcome(6, 320), flags(3, 250)],
 sa:[read(100), days(8, 390), mins(120, 345), Q('sa_senior', 'senior', 8, 440), Q('sa_rep', 'rep', 8, 420), Q('sa_guide', 'guide', 8, 350), mentor(4, 390), streak(10, 390), events(2, 390), flags(3, 250)],
 ha:[read(100), days(8, 400), mins(120, 350), Q('ha_senior', 'senior', 8, 450), Q('ha_mentor', 'mentor', 8, 400), Q('ha_guide', 'guide', 8, 350), mentor(4, 400), streak(10, 400), events(2, 400), flags(3, 250)],
 mg:[read(100), days(10, 450), mins(150, 400), Q('mg_senior', 'senior', 8, 500), Q('mg_rep', 'rep', 8, 450), mentor(5, 450), streak(14, 450), events(3, 450), welcome(10, 400), flags(3, 300)]};
const rankTasks = rank => RT[rank] || [];
const len = a => Array.isArray(a) ? a.length : 0;
const rankHave = (r, t) => { const x = r.x || {}, k = t.k; if (k == 'read') return r.read | 0; if (k == 'days') return len(r.days); if (k == 'mins') return r.mins | 0; if (k == 'quiz') return r.quiz | 0; if (k == 'tabs') return len(r.tabs); if (k == 'chat') return len(r.chat);
  if (k == 'flags') return S.faLive ? (r.fa | 0) : (r.flags | 0);   /* 29b: once the accepted-flag rules are live, only flags marked correct count */ if (k == 'boards') return len(r.boards); if (k.indexOf('qz:') == 0) return (x.qz || {})[k.slice(3)] ? 1 : 0; if (k == 'streak') return x.streak | 0; return len(x[k]); };
// a rank quiz's questions: picked from its category with the rank and quiz as the seed, so each rank gets its own set
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const items = t => { const pool = t.cat == 'senior' ? [].concat(BANK.fair, BANK.rep, BANK.priv, BANK.mentor) : BANK[t.cat] || []; const out = []; let h = hash(t.k); for (let k = 0; out.length < Math.min(t.n, pool.length) && k < 500; k++) { h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; const q = pool[h % pool.length]; if (!out.includes(q)) out.push(q); } return out; };
// counting for the rank record. Called by staff-tasks.js note() with the whole tasks record; returns true when something changed.
const pd = n => String(n).padStart(2, '0'), today = () => { const d = new Date(); return d.getFullYear() + '-' + pd(d.getMonth() + 1) + '-' + pd(d.getDate()); };
const slot = () => { const h = new Date().getHours(); return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'; };
const rankNote = (all, kind, v) => { const rank = W.myRank && W.myRank(); if (!rank || !RT[rank]) return false; const r = all[rank] = all[rank] && typeof all[rank] == 'object' ? all[rank] : {read:0, mins:0, days:[], flags:0, paid:{}, told:0, tabs:[], chat:[], boards:[]}; const x = r.x = r.x && typeof r.x == 'object' ? r.x : {}; const before = JSON.stringify(x);
  const add = (name, val) => { const a = x[name] = Array.isArray(x[name]) ? x[name] : []; if (!a.includes(val)) a.push(val); if (a.length > 400) a.splice(0, a.length - 400); };
  if (kind == 'checkin' || kind == 'mins' || kind == 'rankinit') { add('times', slot()); const days = new Set((all._dw && all._dw.days) || []); let s = 0; for (let t = Date.now(); ; t -= 864e5) { const d = new Date(t), k = d.getFullYear() + '-' + pd(d.getMonth() + 1) + '-' + pd(d.getDate()); if (!days.has(k)) break; s++; } x.streak = Math.max(x.streak | 0, s); }
  else if (kind == 'rule') add('rules', String(v)); else if (kind == 'welcome') add('welcome', String(v)); else if (kind == 'lb') add('lbdays', today()); else if (kind == 'visit') add('visits', String(v));
  else if (kind == 'games') { const dw = all._dw || {}; [].concat((dw.d && dw.d.set && dw.d.set.games) || [], (dw.w && dw.w.set && dw.w.set.games) || []).forEach(g => add('games', g)); }
  else if (kind == 'event') add('events', today()); else if (kind == 'mentor') add('mentor', today()); else if (kind == 'rq') { x.qz = x.qz || {}; x.qz[String(v)] = 1; }
  return JSON.stringify(x) != before; };
Object.assign(S, {rankTasks, rankHave, rankNote, rankItems:items, BANK, CAT, RT});
// the panel's check-in happened before this file arrived: count it for the rank now (and pay anything an old save had already earned)
try { if (W._api && W.isStaff && W.isStaff()) S.note('rankinit'); } catch (e) {}
})();
