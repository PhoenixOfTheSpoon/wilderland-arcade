// Wilderland Arcade · STAFF POWERS, stage 3 (staff-powers.js, build 28g). Jonah, Dec 9: "hmm thats rather lacking in power" then "yes do that".
// This file only ADDS tabs and buttons to the Permission Powers panel (staff.js calls WLStaff.ext). Every action is one batched write with its staff log line
// (firebase-sync.js WLCloud.staffX) and every limit is enforced by firestore.rules stage 3, which the owner publishes by hand. If those rules are not live,
// staff.js never calls into this file (its probe3 read is refused) and the panel looks the way it did in stage 2.
//   · every rank: Hide a chat message (players stop seeing it; it is NOT deleted; a moderator then removes it or shows it again), and flag a leaderboard score.
//   · Head Helper, Mod and up: Send home (the player's game closes after saving; nothing is taken), slow mode (15 seconds between messages; staff are not slowed).
//   · Head Moderator and up: chat off and on for everyone.
// Same fairness rule as before: only on players who are not staff, or on staff BELOW your rank. No emojis. Phones and Chromebooks. Nothing here touches a save.
(function () {
'use strict';
const W = window.WLStaff; if (!W) return;
// the games that have a leaderboard (the ids the rules know)
const GAMES = ['snake', 'breakout', 'flappy', 'pong', 'memory', 'whack', '2048', 'tictactoe', 'reaction', 'typing', 'simon', 'mines', 'connect4', 'td', 'crossing', 'stack', 'rootout', 'trace', 'space', 'secrets', 'bounce', 'gems', 'maze', 'comets', 'lumber', 'runner', 'pinball', 'fishing', 'rhythm', 'platformer', 'racing', 'bubble', 'sokoban', 'airhockey', 'skeeball', 'words', 'pipes', 'snowball', 'farm', 'cardbattle', 'idle'];
const gname = id => { try { const g = ((window.Arcade || {}).games || {})[id]; if (g && (g.name || g.title)) return g.name || g.title; } catch (e) {} return id.charAt(0).toUpperCase() + id.slice(1); };
let game = 'snake', top = null, topMsg = '', sureRm = '';   /* 30a: sureRm = the score waiting for its second tap */
W.ext = {
  tabs(t, c) { const p = c.P(), add = []; if (p.slow) add.push(['chatctl', 'Chat controls']); if (p.flagScore) add.push(['boards', 'Leaderboards']); if (p.events) add.push(['events', 'Events']);   /* 30a: the Manager */ const at = t.findIndex(x => x[0] == 'tasks'); t.splice(at < 0 ? t.length : at, 0, ...add); },
  // extra buttons on one chat message in the Chat tab
  row(m, c) { const p = c.P(), el = c.el, out = [];
    if (m.hid) out.push(el('span', {cls:'wls-note', 'data-hidden':'1', style:{fontWeight:'800', color:'#8a5a00'}}, 'Hidden from players'));
    if (!c.canActOn(m.uid)) return out;
    if (m.hid) { if (p.removeMessage || m.hid == c.myUid()) out.push(el('button', {cls:'wls-btn alt', 'data-show':'1', onclick:() => c.act('message shown again', () => c.X().showMsg(m.id, m.uid, m.u, c.who()))}, 'Show again')); }
    else if (p.hide) out.push(el('button', {cls:'wls-btn gold', 'data-hide':'1', onclick:() => c.act('message hidden until a moderator looks', () => c.X().hideMsg(m.id, m.uid, m.u, c.who()))}, 'Hide'));
    if (p.sendHome) out.push(el('button', {cls:'wls-btn dim', 'data-home':'1', onclick:() => c.act((m.u || 'player') + ' sent to the home screen', () => c.X().sendHome(m.uid, m.u, c.who()))}, 'Send home'));
    return out; },
  render(c) { const el = c.el, card = c.card, p = c.P();
    if (c.tab == 'chatctl' && p.slow) { const s = c.X().chatCtl();
      card.append(el('div', {cls:'wls-sec'}, 'CHAT CONTROLS'), el('div', {cls:'wls-note'}, 'Use these when chat is too fast or unkind for everyone, not for one player. Each change is written in the staff log.'));
      card.append(el('div', {cls:'wls-row'}, el('div', {style:{flex:'1 1 200px'}}, el('b', null, 'Slow mode is ' + (s.slow ? 'ON' : 'off')), el('div', {cls:'wls-note'}, 'One message every 15 seconds for players. Staff are not slowed.')),
        el('button', {cls:'wls-btn' + (s.slow ? ' dim' : ' gold'), 'data-slow':'1', onclick:() => c.act(s.slow ? 'slow mode off' : 'slow mode on', () => c.X().setChatCtl({slow:!s.slow}, c.who()))}, s.slow ? 'Turn slow mode off' : 'Turn slow mode on')));
      card.append(el('div', {cls:'wls-row'}, el('div', {style:{flex:'1 1 200px'}}, el('b', null, 'Chat is ' + (s.off ? 'OFF for everyone' : 'on')), el('div', {cls:'wls-note'}, p.chatSwitch ? 'Nobody can send while chat is off. Everyone can still read.' : 'Only a Head Moderator or higher can switch chat off or on.')),
        p.chatSwitch ? el('button', {cls:'wls-btn' + (s.off ? ' alt' : ' red'), 'data-chatoff':'1', onclick:() => c.act(s.off ? 'chat is back on' : 'chat is off for everyone', () => c.X().setChatCtl({off:!s.off}, c.who()))}, s.off ? 'Turn chat back on' : 'Turn chat off') : null)); }
    if (c.tab == 'boards' && p.flagScore) { card.append(el('div', {cls:'wls-sec'}, 'LEADERBOARDS: THE TOP 10 OF ONE GAME'), el('div', {cls:'wls-note'}, 'See a score that looks impossible? Flag it. The owner checks it and decides. Flagging does not change the score.'));
      const sel = el('select', {'data-game':'1', onchange:e => { game = e.target.value; top = null; topMsg = ''; c.render(); }}); GAMES.forEach(g => { const o = el('option', {value:g}, gname(g)); if (g == game) o.selected = true; sel.appendChild(o); });
      card.append(el('div', {cls:'wls-row'}, sel, el('button', {cls:'wls-btn', 'data-load':'1', onclick:async () => { topMsg = 'Loading...'; top = null; c.render(); try { top = await c.X().top(game); try { W._bump && !c.owner && W._bump('boards', game); } catch (e) {} topMsg = top.length ? '' : 'No scores on this board yet.'; } catch (e) { topMsg = 'Could not load this board.'; } c.render(); }}, 'Show the top 10')));
      if (topMsg) card.append(el('div', {cls:'wls-note'}, topMsg));
      (top || []).forEach((r, i) => card.append(el('div', {cls:'wls-row'}, el('b', null, (i + 1) + '. ' + r.u), el('span', null, Number(r.s).toLocaleString('en-US')),
        (c.owner || c.canActOn(r.uid)) ? el('button', {cls:'wls-btn dim', 'data-flagscore':'1', style:{marginLeft:'auto'}, onclick:() => c.act(r.u + '\'s score flagged for the owner', () => c.X().flagScore(r, game, c.who()))}, 'Flag for the owner') : null,
        (p.events && !c.owner && c.canActOn(r.uid) && !(window.WLStaff.rankOf && window.WLStaff.rankOf(r.uid)) && c.X().removeScore) ? el('button', {cls:'wls-btn ' + (sureRm == r.uid ? 'red' : 'dim'), 'data-rmscore':'1', title:'Takes this score off the board for good (it is written in the staff log)', onclick:() => { if (sureRm != r.uid) { sureRm = r.uid; c.render(); return; } sureRm = ''; c.act(r.u + '\'s score removed from the board', async () => { await c.X().removeScore(r, game, c.who()); top = (top || []).filter(x => x !== r); }); }}, sureRm == r.uid ? 'Sure? Remove it' : 'Remove score') : null))); }   /* 30a: the Manager removes an impossible score (two taps) */
    if (c.tab == 'events' && p.events) { card.append(el('div', {cls:'wls-sec'}, 'EVENTS (MANAGER)'), el('div', {cls:'wls-note'}, 'Run the owner\'s Events pane: lock or hide games for a while (with a message and a time they come back), choose the Spotlight row, and switch on Chaos looks. Everything you change is saved for every player at once. Maintenance, staff and everything else stay with the owner.'),
      el('div', {cls:'wls-row'}, el('button', {cls:'wls-btn gold', 'data-openevents':'1', onclick:() => { try { c.api.go('events'); } catch (e) {} }}, 'Open the Events pane'))); } },   /* 30a */
};
})();
