// Wilderland Arcade · BOUNCE UP: SKYWARD rules (bounce-rpg-core.js). Pure numbers, no drawing: levels, stats, hearts, tickets. Plan: specs/bounce-skyward.md section 4.
// Every number here is a proposal Jonah may change (MORNING-REPORT 107-111). Nothing here touches Classic.
(function(){
'use strict';
const A = window.Arcade; if (!A) return;
const MAXL = 50, STATS = ['b', 'a', 'h', 'l', 'f'], SNAME = {b:'BOUNCE', a:'AGILITY', h:'HEART', l:'LUCK', f:'FOCUS'}, SMAX = 50, HEARTCAP = 20;
const SHELP = {b:'Each point: jump 1.5% higher, stomp +2.2', a:'Each point: steer 2% faster in the air', h:'Each point: one more heart (20 at most)', l:'Each point: +1% crit chance', f:'Each point: +4 ability energy'};   /* 25g (Jonah: 'the hearts and points don't do anything'): every point now does something you can see, and the row says what */
// the four classes (specs section 4; proposals). A class is chosen at the class hall in Puffton; changing later costs coins.
const CLASSES = {
  stomper:{n:'Stomper', d:'Heavy stomps and two more hearts', stompMul:1.3, hearts:2},
  skydancer:{n:'Skydancer', d:'Longer combos and two dodges in a row', comboWin:1.5, dodgeN:2},
  windcaller:{n:'Windcaller', d:'Flying enemies take half as much again', flyMul:1.5},
  tinkerer:{n:'Tinkerer', d:'A bonus coin now and then (gadgets come later)', coinLuck:.15}};
const NOCLS = {n:'No class yet', d:''};
const NOB = {stompMul:0, hearts:0, dodgeCd:0, coinLuck:0, energy:0, crit:0, comboWin:0, flyMul:0, regen:0, jump:0, air:0};
const BN = s => A.bounceSkills ? A.bounceSkills.bonus(s) : NOB;   /* what the learned passive skills add (bounce-rpg-skills.js) */
const cls = s => (s && CLASSES[s.cls]) || NOCLS;
const classCost = s => !s.cls ? 0 : Math.min(5000, 500*((s.clsN | 0) + 1));
const setClass = (s, id) => { if (!CLASSES[id] || s.cls == id) return false; const c = classCost(s); if (s.coins < c) return false; if (s.cls) { s.coins -= c; s.clsN = (s.clsN | 0) + 1; if (A.bounceSkills) A.bounceSkills.refund(s); } else s.sp = (s.sp | 0) + 3;   /* a first class comes with 3 skill points; a change gives every spent point back */
  s.cls = id; return true; };
const xpNeed = L => 40 + 22*L + 3*L*L;
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
// only ADDS what is missing: an older slot keeps everything it has
const migrate = s => { if (!s) return s; if (!(s.lvl >= 1)) s.lvl = 1; if (!(s.xp >= 0)) s.xp = 0; s.st = s.st || {}; for (const k of STATS) if (!(s.st[k] >= 1)) s.st[k] = 1; if (!(s.pts >= 0)) s.pts = 0; if (!(s.sp >= 0)) s.sp = 0; if (!(s.coins >= 0)) s.coins = 0;
  s.got = s.got || {}; if (!(s.top >= 0)) s.top = 0; s.tix = s.tix || {day:'', n:0, last:0}; if (!(s.bank >= 0)) s.bank = 0; if (!(s.hp >= 0)) s.hp = maxHearts(s, 0); return s; };
const jumpMul = s => 1 + Math.min(.4, .015*(s.st.b - 1)) + BN(s).jump, stomp = s => (8 + 2.2*s.st.b)*(cls(s).stompMul || 1)*(1 + BN(s).stompMul), airMul = s => 1 + Math.min(.6, .02*(s.st.a - 1)) + BN(s).air, crit = s => Math.min(.30, .03 + .01*s.st.l + BN(s).crit), energy = s => 50 + 4*s.st.f + BN(s).energy, regen = s => 4 + .1*s.st.f + BN(s).regen;
// hearts and chutes together never pass 20 (chutes are the Workshop "life" upgrade and count as lives)
const maxHearts = (s, chutes) => Math.max(1, Math.min(HEARTCAP - Math.max(0, Math.min(HEARTCAP - 1, chutes | 0)), 3 + (s.st.h - 1) + (cls(s).hearts || 0) + BN(s).hearts));
const addXp = (s, n) => { let up = 0; n = Math.max(0, Math.floor(n)); s.xp += n; s.sess = (s.sess || 0) + n; while (s.lvl < MAXL && s.xp >= xpNeed(s.lvl)) { s.xp -= xpNeed(s.lvl); s.lvl++; s.pts += 3; s.sp += 1; up++; } if (s.lvl >= MAXL) s.xp = Math.min(s.xp, xpNeed(MAXL)); return up; };
const spend = (s, k) => { if (!STATS.includes(k) || s.pts < 1 || s.st[k] >= SMAX) return false; s.st[k]++; s.pts--; return true; };
// tickets: a Skyward session is worth XP / 2, at most 3,000 (the game's own target); one payout per 10 minutes of play, six a day
const TIX = {cap:3000, gap:600, perDay:6};
const sessScore = s => Math.min(TIX.cap, Math.floor((s.sess || 0)/2));
const canPay = s => { const d = today(), n = s.tix.day == d ? s.tix.n : 0; return sessScore(s) > 0 && n < TIX.perDay && (s.t || 0) - (s.tix.last || 0) >= TIX.gap; };
const pay = s => { if (!canPay(s)) return 0; const d = today(), sc = sessScore(s); s.tix = {day:d, n:(s.tix.day == d ? s.tix.n : 0) + 1, last:s.t || 0}; s.sess = 0; return sc; };
A.bounceCore = {BN, regen, CLASSES, cls, classCost, setClass, MAXL, STATS, SNAME, SHELP, SMAX, HEARTCAP, TIX, xpNeed, migrate, jumpMul, stomp, airMul, crit, energy, maxHearts, addXp, spend, sessScore, canPay, pay, today};
})();
