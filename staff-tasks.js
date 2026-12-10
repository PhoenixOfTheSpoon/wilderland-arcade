// Wilderland Arcade · STAFF TASKS, stage 1 (staff-tasks.js, build 28y). Jonah, Dec 9: "I need more tasks for staff to rank up, the tasks are just sad, the screen is LACKING."
// Brief: specs/briefs/staff-tasks-big-build.txt. Stage 1 (this file): the new Tasks screen, and DAILY (3 a day from a pool of 21) and WEEKLY (3 a week from 16) tasks.
// Stage 2 adds a task list per rank and the big question bank; stage 3 milestones and badges. The rank tasks shown here are still staff.js TASKS.
// RULES THIS FILE KEEPS
//   · Every task is counted by the code (no ticking boxes). NO task counts mutes, removals, closed reports or how much anyone was punished.
//   · Pay is small: daily 25-50, weekly 150-300 tickets, once each; api.grant never pays more than 500 at a time.
//   · Progress lives in the profile (api.tasks, key "_dw" next to the per-rank records). Nothing old is changed or reset; a paid task stays paid.
//   · Days are this device's local days; weeks start on Monday. Each staff member gets their own three (picked from their account id and the date).
(function () {
'use strict';
const W = window.WLStaff; if (!W || W.STT) return;
// ---------- the pools ----------
// src: what counts it. fam: tasks of one family never come together. go: where its Go button takes you.
const DAY = [
  {k:'mins15', t:'Be on duty for 15 minutes (the panel can be closed)', need:15, pay:40, src:'mins', fam:'m'},
  {k:'mins30', t:'Be on duty for 30 minutes', need:30, pay:50, src:'mins', fam:'m'},
  {k:'hello', t:'Say hello in chat', need:1, pay:25, src:'hello', go:'chat'},
  {k:'read10', t:'Read 10 chat messages in the Chat tab', need:10, pay:30, src:'seen', fam:'r', go:'tab:chat'},
  {k:'read25', t:'Read 25 chat messages in the Chat tab', need:25, pay:45, src:'seen', fam:'r', go:'tab:chat'},
  {k:'play2', t:'Play any 2 games (finish a run in each)', need:2, pay:30, src:'games', fam:'p', go:'floor'},
  {k:'play4', t:'Play 4 different games', need:4, pay:50, src:'games', fam:'p', go:'floor'},
  {k:'lb1', t:'Look at a leaderboard', need:1, pay:25, src:'lb', go:'lb'},
  {k:'rule1', t:'Read a rule card (below)', need:1, pay:25, src:'rules', fam:'u', go:'rules'},
  {k:'rule3', t:'Read 3 different rule cards (below)', need:3, pay:40, src:'rules', fam:'u', go:'rules'},
  {k:'v_prize', t:'Visit the Prize Counter', need:1, pay:25, src:'v:prize', go:'prizes'},
  {k:'v_upg', t:'Visit the Upgrade Workshop', need:1, pay:25, src:'v:upg', go:'upg'},
  {k:'v_road', t:'Visit Rebirth Road', need:1, pay:25, src:'v:road', go:'road'},
  {k:'v_cal', t:'Open the Calendar', need:1, pay:25, src:'v:cal', go:'cal'},
  {k:'v_ach', t:'Look at your Achievements', need:1, pay:25, src:'v:ach', go:'ach'},
  {k:'v_home', t:'Visit your Home', need:1, pay:25, src:'v:home', go:'home'},
  {k:'v_tree', t:'Look at the Prestige Tree', need:1, pay:25, src:'v:tree', go:'tree'},
  {k:'tabs3', t:'Open 3 different tabs of this panel', need:3, pay:30, src:'tabs'},
  {k:'qday', t:"Answer today's staff question (below)", need:1, pay:40, src:'qday', go:'quiz'},
  {k:'twice', t:'Check in twice today, at least 2 hours apart', need:2, pay:40, src:'twice'},
  {k:'mutes', t:'Look at the Muted by staff tab', need:1, pay:25, src:'tab:muted', go:'tab:muted'}];
const WEEK = [
  {k:'days4', t:'Check in on 4 different days this week', need:4, pay:200, src:'days', fam:'d'},
  {k:'days6', t:'Check in on 6 different days this week', need:6, pay:300, src:'days', fam:'d'},
  {k:'streak3', t:'Check in 3 days in a row', need:3, pay:200, src:'streak'},
  {k:'mins60', t:'Be on duty for 1 hour this week', need:60, pay:150, src:'mins', fam:'m'},
  {k:'mins120', t:'Be on duty for 2 hours this week', need:120, pay:250, src:'mins', fam:'m'},
  {k:'play5', t:'Play 5 different games this week', need:5, pay:150, src:'games', fam:'p', go:'floor'},
  {k:'play10', t:'Play 10 different games this week', need:10, pay:250, src:'games', fam:'p', go:'floor'},
  {k:'qweek', t:"Pass this week's scenario quiz (3 questions, below)", need:1, pay:200, src:'qweek', go:'quiz'},
  {k:'help', t:'Help-desk practice: answer 5 "how do I...?" questions (below)', need:1, pay:200, src:'help', go:'quiz'},
  {k:'event', t:"Be on duty during one of the owner's live events", need:1, pay:250, src:'event'},
  {k:'welcome3', t:'Welcome 3 new players: say hello in chat soon after their first message', need:3, pay:200, src:'welcome', go:'chat'},
  {k:'read50', t:'Read 50 chat messages in the Chat tab', need:50, pay:150, src:'seen', go:'tab:chat'},
  {k:'lb3', t:'Look at the leaderboards on 3 different days', need:3, pay:150, src:'lbdays', go:'lb'},
  {k:'chat3', t:'Say hello in chat on 3 different days', need:3, pay:150, src:'hellodays', go:'chat'},
  {k:'visit5', t:'Visit 5 different parts of the arcade', need:5, pay:150, src:'visits', go:'floor'},
  {k:'rules7', t:'Read all 7 rule cards (below)', need:7, pay:150, src:'rules', go:'rules'}];
const RULES = ['Be kind and fair to every player.', 'Act on what breaks the rules, not on who you like or dislike.', 'Never use your powers for a friend, or against someone you are arguing with.',
  'If you are not sure, flag it and let a senior or the owner decide.', 'What you read in reports stays with staff.',
  'Links, emails, phone numbers and where someone lives: hide or flag them at once. They keep kids safe.', 'Mute for behaviour, never for an opinion, and never for beating you at a game.'];
// questions: [question, [right answer, wrong, wrong], why]. The first answer is right; they are shown in a turned order.
const SCEN = [
  ['A player types an unkind word at another player. What do you do?', ['Hide or flag it, and mute only if they keep going', 'Give the longest mute you can, straight away', 'Type something unkind back'], 'Start with the smallest step that stops it. Bigger steps are for players who keep going.'],
  ['Your friend breaks a chat rule. What do you do?', ['Treat them exactly like any other player', 'Let it go, because they are your friend', 'Tell them off in front of everyone'], 'Staff are fair to everyone. Friends get the same rules, said kindly.'],
  ['A player disagrees with you about a game, but breaks no rule. What do you do?', ['Nothing. Disagreeing is allowed', 'Mute them for 10 minutes', 'Hide their messages'], 'Powers are for rule breaks, never for winning an argument.'],
  ['You are not sure whether a message breaks the rules. What do you do?', ['Flag it and let a senior or the owner decide', 'Act on it anyway, to be safe', 'Ask the whole chat to vote'], 'When in doubt, hand it up. That is what seniors are for.'],
  ['A player types their phone number. What do you do?', ['Hide or flag it at once', 'Leave it, it is their own choice', 'Ask them for more details'], 'Personal details can put a kid in danger. Hide them first, talk later.'],
  ['Two players argue and only one of them broke a rule. Who do you act on?', ['Only the one who broke the rule', 'Both of them, to be fair', 'Neither of them'], 'Fair means acting on what each person did, not on who was there.'],
  ['A player you muted yesterday says hello today. What do you do?', ['Say hello back, like to anyone', 'Mute them again to be safe', 'Ignore them'], 'A mute is over when it is over. Everyone gets a fresh start.'],
  ['Someone posts a link to a website. What do you do?', ['Hide or flag it', 'Click it to see if it is safe', 'Copy it for later'], 'Never open links from chat. Hide or flag them.'],
  ['A player begs you to unmute their friend. What do you do?', ['Explain kindly that staff decide by the rules, then leave it', 'Unmute them to be nice', 'Mute the player who asked'], 'Requests do not change the rules. Be kind and stay fair.'],
  ['A player says they are being bullied outside the arcade. What do you do?', ['Tell them to talk to a grown-up they trust, and tell the owner', 'Ask them for every detail in chat', 'Tell them it is not your problem'], 'Staff are not counsellors. Point them to a trusted grown-up and let the owner know.'],
  ['You made a mistake and muted the wrong player. What do you do?', ['Undo it and say sorry', 'Leave it so nobody notices', 'Mute someone else too'], 'Everyone makes mistakes. Fixing them fast is what makes staff trusted.'],
  ['A senior on staff is unkind to a player. What do you do?', ['Tell the owner what happened', 'Copy what the senior did', 'Mute the senior'], 'You cannot act on seniors, but the owner wants to know.'],
  ['Chat is going very fast and getting silly. What can help most?', ['Slow mode, if your rank has it, or tell a moderator', 'Mute everyone who is talking', 'Switch off your screen'], 'Slow mode calms a whole room without punishing anyone.'],
  ['A player asks why they were muted. What do you do?', ['Tell them which rule, calmly and briefly', 'Ignore them', 'Mute them again for asking'], 'A short, calm reason helps them not do it again.'],
  ['Someone asks what is in the reports you read. What do you say?', ['That reports stay with staff', 'Tell them everything', 'Show them a screenshot'], 'Reports hold children\'s words. They stay with staff.']];
const HELP = [
  ['A player asks: where can I make a machine pay more tickets?', ['The Upgrade Workshop (Menu > Upgrade Workshop)', 'The Calendar', 'The Achievements page'], 'Workshop upgrades cost tickets and make that machine pay more.'],
  ['How do you save and leave a game?', ['Press Esc, or the Save & leave button', 'Close the browser tab', 'Wait for a timer'], 'Esc always saves the run and goes back to the arcade.'],
  ['Where do tickets turn into prizes?', ['The Prize Counter (Menu > Prize Counter & Wonders)', 'Rebirth Road', 'The chat'], 'Capsules and prizes are at the Prize Counter.'],
  ['A player wants the music off. What do you tell them?', ['Press M, or use Menu > Music', 'They must mute the whole computer', 'Music cannot be changed'], 'M switches the music; Menu > Music has more.'],
  ['Does the Learn Arcade give tickets?', ['No, it is just for learning', 'Yes, lots of them', 'Only on weekends'], 'The Learn Arcade has no rewards on purpose. Learn mode inside games pays a small bonus for right answers.'],
  ['Where can a player read what changed in the arcade?', ['Menu > What\'s new', 'In the chat', 'Nowhere'], 'What\'s new lists every change, newest first.'],
  ['What does a Rebirth do?', ['Starts your tickets over and gives you a lasting bonus', 'Deletes your account', 'Doubles your tickets at once'], 'A Rebirth trades your tickets for something that lasts.'],
  ['A player cannot find a game. What helps?', ['The A-Z button or the zones on the home screen', 'Reloading ten times', 'Asking for a refund'], 'A-Z lists every game; the zones group them.'],
  ['Where does a player change their username?', ['Menu > Username', 'In the chat', 'They cannot'], 'Menu > Username, once they are signed in.'],
  ['How does someone become staff?', ['Menu > Apply to be staff; the owner decides', 'By asking in chat many times', 'By finishing every game'], 'Only the owner hires. Asking again and again does not help.']];
// ---------- dates and picks ----------
const p2 = n => String(n).padStart(2, '0'), dkey = t => { const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const monday = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
const wkey = t => dkey(monday(t).getTime()), nextMon = t => { const m = monday(t); m.setDate(m.getDate() + 7); return m.getTime(); };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick3 = (pool, seed) => { const out = [], fams = new Set(); let h = hash(seed); for (let k = 0; out.length < 3 && k < 200; k++) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const t = pool[h % pool.length]; if (out.includes(t.k) || (t.fam && fams.has(t.fam))) continue; out.push(t.k); if (t.fam) fams.add(t.fam); } return out; };
const pickQ = (bank, seed, n) => { const out = []; let h = hash(seed); for (let k = 0; out.length < n && k < 200; k++) { h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; const i = h % bank.length; if (!out.includes(i)) out.push(i); } return out; };
// ---------- the record (profile: api.tasks().get()._dw) ----------
let api = null, uidF = () => '', lastSave = '';
const fresh = (key, uid, pool) => ({key, ids:pick3(pool, uid + '|' + key), c:{}, paid:{}, set:{}});
const load = () => { let all = null; try { all = api && api.tasks && api.tasks.get(); } catch (e) {} all = all && typeof all == 'object' ? all : {}; const u = uidF() || 'me', now = Date.now(), dw = all._dw = all._dw && typeof all._dw == 'object' ? all._dw : {};
  if (!dw.d || dw.d.key != dkey(now)) dw.d = fresh(dkey(now), u, DAY); if (!dw.w || dw.w.key != wkey(now)) dw.w = fresh(wkey(now), u, WEEK); dw.cis = Array.isArray(dw.cis) ? dw.cis.slice(-40) : [];
  ['d', 'w'].forEach(x => { dw[x].c = dw[x].c || {}; dw[x].paid = dw[x].paid || {}; dw[x].set = dw[x].set || {}; }); return {all, dw}; };
const save = all => { try { const v = JSON.stringify(all); if (v == lastSave) return false; lastSave = v; api.tasks.set(all); return true; } catch (e) { return false; } };
const addSet = (o, name, v, cap) => { const a = o.set[name] = Array.isArray(o.set[name]) ? o.set[name] : []; if (a.includes(v)) return false; a.push(v); if (cap && a.length > cap) a.splice(0, a.length - cap); return true; };
const have = (o, t) => { const s = t.src, S = o.set; if (s == 'mins') return o.c.mins | 0; if (s == 'seen') return o.c.seen | 0; if (s.indexOf('v:') == 0) return (S.visits || []).includes(s.slice(2)) ? 1 : 0; if (s.indexOf('tab:') == 0) return (S.tabs || []).includes(s.slice(4)) ? 1 : 0;
  if (s == 'games') return (S.games || []).length; if (s == 'rules') return (S.rules || []).length; if (s == 'tabs') return (S.tabs || []).length; if (s == 'visits') return (S.visits || []).length; if (s == 'days') return (S.days || []).length;
  if (s == 'lbdays') return (S.lbdays || []).length; if (s == 'hellodays') return (S.hellodays || []).length; if (s == 'welcome') return (S.welcome || []).length; if (s == 'twice') return o.c.twice | 0; if (s == 'streak') return o.c.streak | 0; return o.c[s] | 0; };
const pay = dw => { let paid = 0; [['d', DAY, "TODAY'S TASK"], ['w', WEEK, "THIS WEEK'S TASK"]].forEach(([x, pool, lab]) => { const o = dw[x]; o.ids.forEach(id => { const t = pool.find(q => q.k == id); if (!t || o.paid[id] || have(o, t) < t.need) return; o.paid[id] = 1; paid++;
    try { api.grant && api.grant(Math.min(500, t.pay)); api.toast && api.toast('STAFF · ' + lab + ' DONE · +' + (window.WLTF ? window.WLTF.LAB(t.pay) : t.pay + ' TICKETS')); } catch (e) {} flash = id; }); }); return paid; };
let flash = '';
// the one place everything is counted. kind: what happened; v: its detail.
const note = (kind, v) => { if (!api || !W.isStaff || !W.isStaff()) return; const {all, dw} = load(), now = Date.now(), D = dw.d, Wk = dw.w, today = dkey(now);
  const both = f => { f(D); f(Wk); };
  if (kind == 'checkin') { if (!(dw.days || []).includes(today)) dw.dn = Math.max(dw.dn | 0, (dw.days || []).length) + 1;   /* 29a: lifetime days on duty (the list below keeps only 60) */ dw.cis.push(now); const ci = dw.cis.filter(t => dkey(t) == today); D.c.twice = ci.length && ci[ci.length - 1] - ci[0] >= 2*3600e3 ? 2 : 1; addSet(Wk, 'days', today);
    const days = new Set([...(dw.days || []), today]); dw.days = [...days].sort().slice(-60); let s = 0; for (let t = now; days.has(dkey(t)); t -= 864e5) s++; Wk.c.streak = Math.max(Wk.c.streak | 0, s); }
  else if (kind == 'mins') both(o => { o.c.mins = (o.c.mins | 0) + (v | 0); });
  else if (kind == 'hello') { D.c.hello = 1; addSet(Wk, 'hellodays', today); }
  else if (kind == 'seen') both(o => { (v || []).forEach(id => { if (addSet(o, 'seenIds', id, o === D ? 120 : 400)) o.c.seen = (o.c.seen | 0) + 1; }); });
  else if (kind == 'tab') both(o => addSet(o, 'tabs', String(v)));
  else if (kind == 'lb') { D.c.lb = 1; addSet(Wk, 'lbdays', today); }
  else if (kind == 'visit') both(o => addSet(o, 'visits', v));
  else if (kind == 'games') both(o => { o.base = o.base || v; Object.keys(v).forEach(g => { if ((v[g] | 0) > ((o.base[g]) | 0)) addSet(o, 'games', g); }); });
  else if (kind == 'rule') both(o => addSet(o, 'rules', String(v)));
  else if (kind == 'qday') D.c.qday = 1; else if (kind == 'qweek') Wk.c.qweek = 1; else if (kind == 'help') Wk.c.help = 1; else if (kind == 'event') Wk.c.event = 1;
  else if (kind == 'welcome') addSet(Wk, 'welcome', String(v));
  const rc = W.STT.rankNote ? W.STT.rankNote(all, kind, v) : false; const mc = W.STT.msNote ? W.STT.msNote(all, kind, v) : false;   // 29a: milestones (staff-tasks3.js)   // 28z: the rank's own counters (staff-tasks2.js)
  pay(dw); const changed = save(all); if ((rc || mc) && W._bump) setTimeout(() => { try { W._bump('sync', 0); } catch (e) {} }, 0);   // staff.js pays rank tasks
  if (changed && W._render && !drawing && !redraw) redraw = setTimeout(() => { redraw = 0; try { W._render(); } catch (e) {} }, 0); };   // redraw only when something changed, and never from inside a draw
let drawing = false, redraw = 0;
// staff.js tells us through bump(): check-ins, minutes, a hello seen in chat, panel tabs, leaderboard looks
const fromBump = (k, n) => { if (k == 'checkin') note('checkin'); else if (k == 'mins') note('mins', n); else if (k == 'chat') note('hello'); else if (k == 'tabs') note('tab', n); else if (k == 'boards') note('lb'); };
// what is on screen, every 3 seconds: places visited, games finished, a live event running
let pollT = null, games0 = '';
const poll = () => { if (!api || !W.isStaff || !W.isStaff() || document.hidden) return; try { const v = api.view ? api.view() : {}; const at = v.prizes ? ({upg:'upg', prestige:'tree'}[v.prizes] || 'prize') : v.road ? 'road' : v.cal ? 'cal' : v.ach ? 'ach' : v.home ? 'home' : v.lb ? 'lb' : '';
    if (at == 'lb') note('lb'); else if (at) note('visit', at);
    const pl = (api.P && api.P().played) || {}, js = JSON.stringify(pl); if (js != games0) { games0 = js; note('games', JSON.parse(js)); }
    if (window.WLLive && window.WLLive.active && window.WLLive.active().length) note('event'); } catch (e) {} };
// chat rows (oldest first): the messages read in the Chat tab, and welcomes (the approximation Jonah agreed to: a player whose first message
// is not near the top of what we can see is new; saying something within 5 minutes after it counts once per new player)
const chatSeen = rows => { if (rows && rows.length) note('seen', rows.map(m => m.id).filter(Boolean)); };
const chatRows = (rows, me) => { if (!rows || !rows.length || !me) return; const first = {}; rows.forEach((m, i) => { if (m.uid && first[m.uid] == null) first[m.uid] = i; });
  try { const td = dkey(Date.now()), {dw} = load(); if ((dw.days || []).includes(td) && rows.some(m => m.uid != me && ['th', 'jh'].includes(W.rankOf(m.uid)) && dkey(m.at || 0) == td)) note('mentor'); } catch (e) {}   // 28z mentoring stand-in (agreed): on duty on a day a Trial or Jr. Helper chats
  Object.keys(first).forEach(u => { if (u == me || first[u] < 5) return; const t0 = rows[first[u]].at || 0; if (rows.some(m => m.uid == me && m.at > t0 && m.at - t0 <= 5*60e3)) note('welcome', u); }); };
// ---------- the screen ----------
const GROUP = {e:['#64CDF5', 'Event'], h:['#D9A441', 'Helpers'], m:['#7FA88B', 'Moderators'], a:['#C8507F', 'Admin line'], g:['#F9BF01', 'Manager']};
const badge = (rank, size) => { const R = W.RANKS || [], i = R.findIndex(r => r[0] == rank), g = (R[i] || [])[2] || 'h', col = GROUP[g] ? GROUP[g][0] : '#D9A441', lv = g == 'e' || g == 'g' ? 1 : R.filter(r => r[2] == g).findIndex(r => r[0] == rank) + 1,   /* 30r: pips = place inside the group */ s = size || 64;
  const shape = g == 'e' ? 'M32 6 A26 26 0 1 0 32.1 6 Z' : g == 'h' ? 'M32 6 L54 14 L54 32 C54 46 44 54 32 60 C20 54 10 46 10 32 L10 14 Z' : g == 'm' ? 'M32 5 L55 18 L55 46 L32 59 L9 46 L9 18 Z' : 'M32 5 L39 22 L57 23 L43 35 L48 53 L32 43 L16 53 L21 35 L7 23 L25 22 Z';
  const pips = []; for (let k = 0; k < lv; k++) pips.push('<circle cx="' + (32 + (k - (lv - 1)/2)*8) + '" cy="' + (g == 'a' ? 33 : 34) + '" r="3" fill="#121313"/>');
  const w = document.createElement('div'); w.innerHTML = '<svg viewBox="0 0 64 64" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="' + shape + '" fill="' + col + '" stroke="#121313" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><path d="' + shape + '" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" transform="translate(32 32) scale(.78) translate(-32 -32)"/>' + pips.join('') + '</svg>'; return w.firstChild; };
const ring = (done, all) => { const f = all ? done / all : 0, C = 2*Math.PI*26, w = document.createElement('div'); w.innerHTML = '<svg viewBox="0 0 64 64" width="76" height="76" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="#eee8d4" stroke-width="8"/><circle cx="32" cy="32" r="26" fill="none" stroke="#015640" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + (C*f).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="15" font-weight="800" fill="#121313" font-family="inherit">' + done + '/' + all + '</text></svg>'; return w.firstChild; };
const POW = {hide:'hide messages', mute:'mute', removeMessage:'remove messages', closeReport:'close reports', unmute:'unmute', slow:'slow mode', sendHome:'send players home', chatSwitch:'switch chat off', events:'run Events', readReports:'read reports'};
const unlocks = (a, b) => { const P3 = W.PERMS3; if (!P3) return ''; const A = P3(a), B = P3(b), out = Object.keys(POW).filter(k => B[k] && !A[k]).map(k => POW[k]); if ((B.muteMax | 0) > (A.muteMax | 0)) out.push('mutes up to ' + (B.muteMax >= 1440 ? '24 hours' : B.muteMax >= 60 ? '1 hour' : '10 minutes')); return out.join(', '); };
const until = t => { const m = Math.max(1, Math.ceil((t - Date.now()) / 60e3)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return d ? d + ' d ' + h + ' h' : h ? h + ' h ' + (m % 60) + ' min' : m + ' min'; };
const qa = {}; let qmsg = {};
// one quiz box: kind ('qday' | 'qweek' | 'help'), the question numbers, the bank
const quizBox = (ctx, kind, list, done, onPass) => { const el = ctx.el, box = el('div', {style:{display:'flex', flexDirection:'column', gap:'8px'}});
  if (done) { box.append(el('div', {cls:'wls-note', style:{color:'#015640', fontWeight:'800'}}, 'Done. Nice work.')); return box; }
  const idx = list.map((x, n) => n); list.forEach((item, n) => { const [q, opts, why] = item, qi = n, key = kind + qi, order = [0, 1, 2].map(i => (i + q.length + n + 1) % 3), pickd = qa[key];
    box.append(el('div', null, el('b', {style:{fontSize:'13px'}}, (list.length > 1 ? (n + 1) + '. ' : '') + q), el('div', {style:{display:'flex', gap:'6px', flexWrap:'wrap', marginTop:'4px'}}, order.map(i => el('button', {cls:'wls-btn ' + (pickd === i ? (i === 0 ? '' : 'red') : 'dim'), 'data-stq':kind + '-' + qi + '-' + i, onclick:() => { qa[key] = i; qmsg[kind] = ''; ctx.render(); }}, opts[i]))),
      pickd != null ? el('div', {cls:'wls-note', style:{marginTop:'4px', color:pickd === 0 ? '#015640' : '#8a3a1a'}}, (pickd === 0 ? 'Right. ' : 'Not that one. ') + why) : null)); });
  box.append(el('div', {cls:'wls-row'}, el('button', {cls:'wls-btn gold', 'data-stqgo':kind, onclick:() => { const all = idx.every(qi => qa[kind + qi] === 0); if (all) { (onPass || (() => note(kind)))(); qmsg[kind] = ''; } else { qmsg[kind] = idx.some(qi => qa[kind + qi] == null) ? 'Answer every question first.' : 'Have another look at the red ones. Wrong answers cost nothing.'; ctx.render(); } }}, 'Check'), el('span', {cls:'wls-note'}, qmsg[kind] || '')));
  return box; };
const go = (ctx, g) => { if (!g) return null; return ctx.el('button', {cls:'wls-btn dim', style:{padding:'6px 12px', fontSize:'12px'}, 'data-stgo':g, onclick:() => {
  if (g.indexOf('tab:') == 0) ctx.setTab(g.slice(4)); else if (g == 'rules' || g == 'quiz') { const t = document.getElementById(g == 'rules' ? 'stt-rules' : 'stt-quiz'); t && t.scrollIntoView({behavior:'smooth', block:'start'}); }
  else { ctx.close(); if (g != 'floor' && api && api.go) api.go(g); } }}, 'Go'); };
const taskRow = (ctx, t, o) => { const el = ctx.el, h = Math.min(t.need, have(o, t)), done = !!o.paid[t.k];
  return el('div', {cls:'wls-row' + (flash == t.k ? ' stt-flash' : ''), 'data-stt':t.k, style:{alignItems:'center'}}, el('div', {style:{width:'26px', height:'26px', borderRadius:'50%', flex:'0 0 26px', display:'flex', alignItems:'center', justifyContent:'center', background:done ? '#015640' : '#eee8d4', color:'#fff', fontWeight:'900'}}, done ? '✓' : ''),
    el('div', {style:{flex:'1 1 180px', minWidth:'0'}}, el('b', {style:{fontSize:'13px'}}, t.t), el('div', {cls:'wls-note'}, (done ? 'Done · ' : h + ' of ' + t.need + ' · ') + (window.WLTF ? window.WLTF.lab(t.pay) : t.pay + ' tickets')), el('div', {style:{height:'7px', background:'#eee8d4', borderRadius:'99px', marginTop:'4px', overflow:'hidden'}}, el('div', {style:{height:'100%', width:Math.round(100*h/t.need) + '%', background:done ? '#015640' : '#F9BF01'}}))),
    done ? null : go(ctx, t.go)); };
const css = () => { if (document.getElementById('stt-css')) return; const s = document.createElement('style'); s.id = 'stt-css'; s.textContent = '@keyframes sttf{0%{background:#D5F367}100%{background:transparent}}.stt-flash{animation:sttf 1.6s ease-out}.stt-head{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.stt-lad{display:flex;flex-wrap:wrap;gap:4px}.stt-lad span{font-size:11px;font-weight:800;padding:4px 8px;border-radius:999px;background:#eee8d4;color:#6b6b6b}.stt-lad span.d{background:#cfe3d9;color:#015640}.stt-lad span.h{background:#015640;color:#fff}.stt-card{background:#faf7ee;border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px}.stt-rc{display:flex;flex-wrap:wrap;gap:6px}'; document.head.appendChild(s); };
const render = (card, ctx) => { drawing = true; try { draw(card, ctx); } finally { drawing = false; } };
const draw = (card, ctx) => { css(); const el = ctx.el, mine = ctx.mine, {all, dw} = load(), R = W.RANKS || [], i = R.findIndex(r => r[0] == mine), nx = R[i + 1], TL = W.STT.rankTasks ? W.STT.rankTasks(mine) : ctx.TASKS(mine, ctx.stage3), rr = ctx.tGet(api, mine).r, HV = (r, t) => W.STT.rankHave ? W.STT.rankHave(r, t) : ctx.tHave(r, t.k), doneN = TL.filter(t => !t.opt && rr.paid[t.k]).length, allN = TL.filter(t => !t.opt).length;
  const streak = (() => { const days = new Set(dw.days || []); let s = 0; for (let t = Date.now(); days.has(dkey(t)); t -= 864e5) s++; return s; })();
  card.append(el('div', {cls:'stt-head'}, badge(mine, 64), el('div', {style:{flex:'1 1 160px'}}, el('div', {style:{font:'900 20px inherit', fontFamily:'inherit', color:'#015640'}}, ctx.NAME(mine)), el('div', {cls:'wls-note'}, (api && api.uname && api.uname()) || ''), el('div', {cls:'wls-note', style:{fontWeight:'800'}}, (dw.days || []).length + ' day' + ((dw.days || []).length == 1 ? '' : 's') + ' on duty · streak ' + streak + ' day' + (streak == 1 ? '' : 's'))), ring(doneN, allN)));
  card.append(el('div', {cls:'wls-sec'}, 'THE LADDER'), W.STT.ladder ? W.STT.ladder(ctx, mine) : el('div', {cls:'stt-lad'}, R.map((r, k) => el('span', {cls:k < i ? 'd' : k == i ? 'h' : ''}, (k < i ? '✓ ' : '') + r[1]))),
    el('div', {cls:'wls-note'}, nx ? 'Next: ' + nx[1] + (unlocks(mine, nx[0]) ? ' · unlocks ' + unlocks(mine, nx[0]) : '') + '. Only the owner promotes; finishing your rank tasks tells the owner you are ready.' : 'You are at the top of the ladder.'));
  const D = dw.d, Wk = dw.w;
  card.append(el('div', {cls:'stt-card'}, el('div', {cls:'wls-sec', style:{margin:'0'}}, 'TODAY · new tasks at midnight'), D.ids.map(id => taskRow(ctx, DAY.find(t => t.k == id), D))));
  card.append(el('div', {cls:'stt-card'}, el('div', {cls:'wls-sec', style:{margin:'0'}}, 'THIS WEEK · new tasks in ' + until(nextMon(Date.now()))), Wk.ids.map(id => taskRow(ctx, WEEK.find(t => t.k == id), Wk))));
  card.append(el('div', {cls:'stt-card'}, el('div', {cls:'wls-sec', style:{margin:'0'}}, 'RANK TASKS · ' + ctx.NAME(mine).toUpperCase()), TL.map(t => { const h = Math.min(t.need, HV(rr, t)), done = !!rr.paid[t.k]; return el('div', {cls:'wls-row', style:{alignItems:'center'}}, el('div', {style:{width:'26px', height:'26px', borderRadius:'50%', flex:'0 0 26px', display:'flex', alignItems:'center', justifyContent:'center', background:done ? '#015640' : '#eee8d4', color:'#fff', fontWeight:'900'}}, done ? '✓' : ''), el('div', {style:{flex:'1 1 180px', minWidth:'0'}}, el('b', {style:{fontSize:'13px'}}, t.t), el('div', {cls:'wls-note'}, (done ? 'Done · ' : h + ' of ' + t.need + ' · ') + (window.WLTF ? window.WLTF.lab(t.pay) : t.pay + ' tickets'))), (t.k == 'read' && !rr.read) ? el('button', {cls:'wls-btn', 'data-agree':'1', onclick:() => ctx.bump('read', 1)}, 'I have read it and I agree') : (!done && (t.quiz || t.k == 'quiz')) ? go(ctx, 'quiz') : (!done && t.k == 'rules') ? go(ctx, 'rules') : null); }),
    doneN == allN ? el('div', {cls:'wls-wait', style:{background:'#D5F367', fontWeight:'800'}}, 'Ready for review. The owner has been told. Only the owner decides promotions.') : null));
  if (W.STT.milestones) W.STT.milestones(card, ctx, all);   // 29a
  // quizzes: the rank quiz (staff.js), today's question, this week's scenario quiz, help-desk practice
  const q = el('div', {cls:'stt-card', id:'stt-quiz'}, el('div', {cls:'wls-sec', style:{margin:'0'}}, 'QUESTIONS · wrong answers cost nothing'));
  if (D.ids.includes('qday')) q.append(el('b', null, "Today's question"), quizBox(ctx, 'qday', pickQ(SCEN, 'd' + D.key, 1).map(i => SCEN[i]), !!D.c.qday));
  if (Wk.ids.includes('qweek')) q.append(el('b', null, "This week's scenario quiz"), quizBox(ctx, 'qweek', pickQ(SCEN, 'w' + Wk.key, 3).map(i => SCEN[i]), !!Wk.c.qweek));
  if (Wk.ids.includes('help')) q.append(el('b', null, 'Help-desk practice'), quizBox(ctx, 'help', pickQ(HELP, 'h' + Wk.key, 5).map(i => HELP[i]), !!Wk.c.help));
  if (!rr.quiz && TL.some(t => t.k == 'quiz')) q.append(el('b', null, 'The staff quiz (a rank task)'), ctx.rankQuiz());
  TL.filter(t => t.quiz && !HV(rr, t)).forEach(t => q.append(el('b', null, t.t.replace(/ \(.*$/, '') + ' (a rank task)'), quizBox(ctx, 'rq' + t.k, W.STT.rankItems(t), false, () => note('rq', t.k.slice(3)))));
  if (q.children.length > 1) card.append(q);
  const rs = (Wk.set.rules || []).concat(D.set.rules || []); card.append(el('div', {cls:'stt-card', id:'stt-rules'}, el('div', {cls:'wls-sec', style:{margin:'0'}}, 'RULE CARDS · tap one to read it'), el('div', {cls:'stt-rc'}, RULES.map((r, k) => el('button', {cls:'wls-btn ' + (rs.includes(String(k)) ? '' : 'dim'), 'data-rule':k, style:{fontSize:'12px', padding:'7px 12px'}, onclick:() => { openRule = k; note('rule', k); }}, 'Card ' + (k + 1)))),
    openRule != null ? el('div', {cls:'wls-note', 'data-rulet':'1', style:{background:'#fff', borderRadius:'10px', padding:'8px 10px', color:'#121313', fontWeight:'700'}}, 'Card ' + (openRule + 1) + ': ' + RULES[openRule]) : null));
  flash = ''; save(all); };
let openRule = null;
// 28z: stage 2 (a list per rank, the question bank) lives in staff-tasks2.js
['staff-tasks3.js'].forEach(f => { try { const e = document.createElement('script'); e.src = f + '?v=' + (window.WL_BUILD || ''); e.onload = () => { try { W._render && W._render(); } catch (x) {} }; document.head.appendChild(e); } catch (x) {} });   // 29a: stage 3
try { const e = document.createElement('script'); e.src = 'staff-tasks2.js?v=' + (window.WL_BUILD || ''); e.onload = () => { try { W._render && W._render(); } catch (x) {} }; document.head.appendChild(e); } catch (e) {}
const payT = (n, msg) => { if (!api) return; try { api.grant && api.grant(Math.min(500, n | 0)); api.toast && api.toast(msg); } catch (e) {} };
W.STT = {badge, _pay:payT, attach:(a, uid) => { api = a; uidF = uid; try { W.STT.faListen && W.STT.faListen(); } catch (e) {} if (!pollT) pollT = setInterval(poll, 3000); }, note, fromBump, chatSeen, chatRows, render, DAY, WEEK, SCEN, HELP, RULES, _dbg:{load, pick3, dkey, wkey, poll, have}};
})();
