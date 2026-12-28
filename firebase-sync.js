// Wilderland Arcade · Firebase connection (accounts, cloud saves, usernames, global leaderboard).
// Loaded as an ES module. If it can't load (offline, blocked), the arcade keeps working in on-device mode.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { connectAuthEmulator, signInWithCredential, getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, setPersistence, GoogleAuthProvider, signInWithPopup, browserLocalPersistence, browserSessionPersistence } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { connectFirestoreEmulator, getFirestore, doc, getDoc, getDocFromServer, setDoc, deleteDoc, where, collection, addDoc, query, orderBy, limit, getDocs, runTransaction, serverTimestamp, increment, onSnapshot, writeBatch, Timestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const zip = async str => { if (typeof str != 'string' || str.length < 4000 || typeof CompressionStream == 'undefined') return str; try { if (str.length > 4e5 && window.WLWork) { const z = await window.WLWork({op:'gz', js:str}); if (z) return 'Z1:' + z; } const buf = await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); return 'Z1:' + b64(new Uint8Array(buf)); } catch (e) { return str; } };
const unz = async str => { if (typeof str != 'string' || !str.startsWith('Z1:')) return str; const bin = atob(str.slice(3)), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); };

const firebaseConfig = {
  apiKey: "AIzaSyCVBNMAm4oDibHmWru9LIYnnT898NXFNu0",
  authDomain: "arcade-14b1a.firebaseapp.com",
  projectId: "arcade-14b1a",
  storageBucket: "arcade-14b1a.firebasestorage.app",
  messagingSenderId: "78745017621",
  appId: "1:78745017621:web:af73c75eca6c9235839d1c"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
// Local testing only: on localhost with wl-emu set, talk to the Firebase emulators instead of the real database.
const EMU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (() => { try { return localStorage.getItem('wl-emu') == '1'; } catch (e) { return false; } })();
if (EMU) { connectFirestoreEmulator(db, '127.0.0.1', 8085); connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); }
// ADMIN CONTROL RECORD — lives at usernames/~admin so it works with the database rules the arcade already has
// (anyone can read usernames; only the account that created a name can change it). The admin's game creates it the first
// time jonah@wilderland.academy logs in, so after that nobody else can edit it. It holds: the leaderboard season, full-reset
// time, reload time, shutdown timer, chat mutes/hidden messages, hidden scores and per-player admin adjustments.
// Stability & Security update: the control record moved to config/control, which ONLY the admin's Google account can
// write (enforced by firestore.rules). The old usernames/~admin record is still read until the new one exists.
const CTRL = doc(db, 'config', 'control'), LEGACY = doc(db, 'usernames', '~admin');
const ctrlGet = async () => { const c = await getDoc(CTRL); if (c.exists()) return c; return getDoc(LEGACY); };
let SEASON = 's2', RESET_AT = 0, FROZEN = false, DOWN = {until:0, msg:''}, MUTES = [], C = {};
const setDown = d => { MUTES = d.mutes || []; DOWN = {until: d.downUntil || 0, msg: d.downMsg || ''}; try { localStorage.setItem('wl-down', JSON.stringify(DOWN)); localStorage.setItem('wl-blocks', JSON.stringify(d.blocks || {g:[], p:[]})); localStorage.setItem('wl-evj', typeof d.evj == 'string' ? d.evj : ''); /* 27x: Events data mirrored here too, so it is there even if the control record arrives before events-core.js is listening */ } catch (e) {} /* 23b: mirrored so a reload closes things instantly */ window.dispatchEvent(new CustomEvent('wl-down', {detail: DOWN})); };
try { const c = await Promise.race([ctrlGet(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]); if (c && c.exists()) { C = c.data(); if (C.season) SEASON = C.season; RESET_AT = C.resetAt || 0; DOWN = {until: C.downUntil || 0, msg: C.downMsg || ''}; MUTES = C.mutes || []; } } catch (e) {}
const board = game => collection(db, 'boards', game + '@' + SEASON, 'scores');

const PL = {rows:null, at:0};   // shared cache for the player boards
const sigOf = z => typeof z == 'string' ? z.length + ':' + z.slice(0, 40) + z.slice(-60) : '';   /* 46o: tells two packed saves apart (gzip ends with a checksum) */
const PART_MAX = 800000;   // 35o: one piece of a split save (the rules allow < 900,000 per document)
const joinParts = async (uid, str) => { if (typeof str != 'string' || !str.startsWith('ZP:')) return str; const m = /^ZP:(\d+):([a-z0-9]+):/.exec(str); if (!m) throw new Error('split save: bad header'); const n = +m[1], stamp = m[2]; let out = str.slice(m[0].length);
  for (let i = 1; i < n; i++) { const p = await getDocFromServer(doc(db, 'profiles', uid, 'parts', String(i))); if (!p.exists() || p.data().stamp !== stamp) throw new Error('split save: piece ' + i + ' missing or from another save'); out += p.data().data; } return out; };
const POSTED = {}, TIXAT = {};   // best score already on the board this session, per game
const WLCloud = {
  ready: true,
  onAuth: cb => onAuthStateChanged(auth, cb),
  async signUp(email, pw, remember) { await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence); return (await createUserWithEmailAndPassword(auth, email, pw)).user; },
  async signIn(email, pw, remember) { await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence); return (await signInWithEmailAndPassword(auth, email, pw)).user; },
  async google(remember) { await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence); const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return (await signInWithPopup(auth, p)).user; },
  signOut: () => signOut(auth),
  reset: email => sendPasswordResetEmail(auth, email),
  // SAVE SAFETY (17c): read from the SERVER (never a stale or empty local cache). It throws when the server can't be reached, and the game then uploads nothing.
  // 'prev' = the save as it was when an earlier session started (one step of history, kept only while it fits), so a bad upload can be undone by hand.
  // 46o: has another device written this profile since we last read or wrote it? null = no (one small read, nothing unpacked), else the whole profile, like loadProfile
  async newer(uid) { const s = await getDocFromServer(doc(db, 'profiles', uid)); if (!s.exists() || (this._sig && this._sig === sigOf(s.data().data))) return null; return this.loadProfile(uid); },
  async loadProfile(uid) { const s = await getDocFromServer(doc(db, 'profiles', uid)); if (!s.exists()) return null; const d = s.data(); this._sig = sigOf(d.data); let P = null, bk = null, prev = null; const raw = await unz(await joinParts(uid, d.data)), rbk = await unz(d.bk), rprev = await unz(d.prev); try { P = JSON.parse(raw); } catch (e) {} try { bk = rbk ? JSON.parse(rbk) : null; } catch (e) {} try { prev = rprev ? JSON.parse(rprev) : null; } catch (e) {} return { P, bk, prev, raw: typeof raw == 'string' && raw ? raw : null, prevLife: Number(d.prevLife) || 0, name: d.name || '', created: d.created || '', updated: (d.updated && d.updated.toMillis) ? d.updated.toMillis() : 0 }; },
  // 32c (Jonah: "I got reset to where I was 5 days ago on the Chromebook"): a big save (Cog Hollow factories) went over the
  // cloud's size limit, so every upload was refused without a word and other devices kept loading the last copy that fitted.
  // Saves now go up gzip-compressed ('Z1:' + base64, ~10x smaller), old bk/prev copies that no longer fit are cleared
  // so they can't push the document over 1 MB, and a refused upload is reported (onSaveFail) instead of ignored.
  async saveProfile(uid, P, meta, bk, prev) { if (FROZEN) return; const js = typeof P == 'string' ? P : JSON.stringify(P), data = await zip(js), zbk = bk ? (bk === js ? data : await zip(bk)) : null,   /* 39j: the text is made once, and packed off the main thread */
    zprev = prev && prev.raw ? await zip(prev.raw) : null;
    // 35o (Jonah Dec 16: "my save file says its too large and it won't save progress"): a packed save over PART_MAX is SPLIT. The main document holds
    // 'ZP:<n>:<stamp>:' + the first piece, and profiles/{uid}/parts/1 .. n-1 hold the rest, all written in ONE batch (all or nothing). Loading joins the
    // pieces and refuses (throws, never "empty") if any piece is missing or from another save (stamp). Needs the parts rule in firestore.rules.
    if (data.length >= PART_MAX) { const n = Math.ceil(data.length/PART_MAX); if (n > 9) { const err = new Error('save too big: ' + data.length); err.big = true; throw err; }
      const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), b = writeBatch(db);
      for (let i = 1; i < n; i++) b.set(doc(db, 'profiles', uid, 'parts', String(i)), { data: data.slice(i*PART_MAX, (i + 1)*PART_MAX), stamp, updated: serverTimestamp() });
      b.set(doc(db, 'profiles', uid), { data: 'ZP:' + n + ':' + stamp + ':' + data.slice(0, PART_MAX), bk: '', prev: '', name: (meta && meta.name) || '', created: (meta && meta.created) || '', updated: serverTimestamp() }, { merge: true });
      const hd = 'ZP:' + n + ':' + stamp + ':' + data.slice(0, PART_MAX); return b.commit().then(v => { this._sig = sigOf(hd); return v; }); }
    const extra = {}; if (zbk) extra.bk = data.length + zbk.length < 850000 ? zbk : '';
    if (zprev && data.length + (extra.bk || '').length + zprev.length < 900000) { extra.prev = zprev; extra.prevLife = prev.life || 0; extra.prevAt = Date.now(); }
    if (!this._zMig) { this._zMig = 1; if (!('bk' in extra)) extra.bk = ''; if (!('prev' in extra)) extra.prev = ''; }   /* first upload this visit: clear old uncompressed copies */
    return setDoc(doc(db, 'profiles', uid), { ...extra, data, name: (meta && meta.name) || '', created: (meta && meta.created) || '', updated: serverTimestamp() }, { merge: true }).then(v => { this._sig = sigOf(data); return v; }); },
  _zip: s => zip(s), _unz: s => unz(s),
  claimUsername(name, uid, old) { const key = name.toLowerCase();
    return runTransaction(db, async tx => { const ref = doc(db, 'usernames', key), s = await tx.get(ref);
      if (s.exists() && s.data().uid !== uid) throw Object.assign(new Error('taken'), { code: 'taken' });
      tx.set(ref, { uid, name }); if (old && old.toLowerCase() !== key) tx.delete(doc(db, 'usernames', old.toLowerCase())); }); },
  // Leaderboard season: bump SEASON to start a fresh, empty leaderboard.
  postScore(game, row, cap) { const s2 = Math.min(Number(row.s) || 0, 9.99e299); if (!ME || !(s2 > 0)) return Promise.resolve();
    if (cap && s2 > cap) return addDoc(collection(db, 'flags'), { uid: ME.uid, u: String(row.u || '').slice(0, 16), g: String(game).slice(0, 20), s: s2, at: serverTimestamp() });
    const k = game + '@' + SEASON; if ((POSTED[k] || 0) >= s2) return Promise.resolve();
    const ref = doc(board(game), ME.uid);
    return runTransaction(db, async tx => { const cur = await tx.get(ref); const old = cur.exists() ? (cur.data().s || 0) : 0; POSTED[k] = Math.max(old, s2); if (old >= s2) return;
      tx.set(ref, { ...row, uid: ME.uid, s: s2, ts: serverTimestamp() }); })
      // (until the new database rules are published, the old ones only allow a new row per score)
      .catch(e => { if (String(e && e.code).includes('permission')) return addDoc(board(game), { ...row, s: s2 }); throw e; }); },
  // Overall ticket board: ONE always-current row per player, kept on the player's own username record
  // (the existing rules let each player update the name they own). This replaced a row-per-game board that filled up
  // with one player's old rows and stopped showing everyone else.
  setTix(uid, row) { if (!row || !row.u) return Promise.resolve(); const key = String(row.u).toLowerCase();
    const now = Date.now(); if (now - (TIXAT[key] || 0) < 3500) return Promise.resolve(); TIXAT[key] = now;
    return setDoc(doc(db, 'usernames', key), { uid, name: row.u, s: Math.min(Number(row.s) || 0, 9.99e299), av: row.av || '', al: row.al || 0, d: row.d || '', rb: row.rb || 0, db: row.db || 0, ov: Math.min(Number(row.ov) || 0, 9.99e299), ...(Number(row.fr) > 0 ? { fr: Math.round(Number(row.fr) * 1000) / 1000 } : {}), ss: SEASON, at: now, ts: serverTimestamp() }, { merge: true }); },   // 24l: fr = fastest Rebirth in seconds (to the ms)
  // Every player's progress row (rebirths, prestige, achievements) for the Overall / Rebirths / Diamond Stars / Achievements boards.
  // One shared fetch (cached a minute) feeds all of them, to keep reads low.
  async players() { if (PL.at && Date.now() - PL.at < 60000 && PL.rows) return PL.rows;
    const hs = new Set(C.hiddenScores || []), ht = C.hiddenTix || {}, hid = x => (hs.has(x.id) && !x.at) || (ht[x.id] && (x.at || 0) < ht[x.id]);
    const qs = await Promise.allSettled([...['ov', 'rb', 'al'].map(f => getDocs(query(collection(db, 'usernames'), orderBy(f, 'desc'), limit(100)))), getDocs(query(collection(db, 'usernames'), orderBy('fr', 'asc'), limit(100)))]);   // 24l: + the 100 fastest Rebirths
    const by = {}; qs.forEach(q => { if (q.status == 'fulfilled') q.value.docs.forEach(d => { by[d.id] = { ...d.data(), id: d.id, u: d.data().name }; }); });
    PL.rows = Object.values(by).filter(x => x.uid && x.ss === SEASON && !hid(x) && x.id !== '~admin'); PL.at = Date.now(); return PL.rows; },
  async top(game, n = 100) { if (game == '_pl') return WLCloud.players(); const hs = new Set(C.hiddenScores || []);
    if (game == '_tix') { const r = await getDocs(query(collection(db, 'usernames'), orderBy('s', 'desc'), limit(150))); const ht = C.hiddenTix || {};
      // old-style hides (no time) only count until the player posts again with the newer page
      const hid = x => (hs.has(x.id) && !x.at) || (ht[x.id] && (x.at || 0) < ht[x.id]);
      const fresh = r.docs.map(d => ({ ...d.data(), id: d.id, u: d.data().name })).filter(x => x.uid && x.ss === SEASON && !hid(x) && x.id !== '~admin');
      if (fresh.length >= 25) return fresh.slice(0, n);
      // While players are still moving over, also show each player's best row from the old board.
      const have = new Set(fresh.map(x => x.uid)); let old = [];
      try { const o = await getDocs(query(board('_tix'), orderBy('s', 'desc'), limit(250))); const seen = new Set();
        old = o.docs.map(d => ({ ...d.data(), id: d.id })).filter(x => !hs.has(x.id) && !have.has(x.uid) && !seen.has(x.uid) && seen.add(x.uid)); } catch (e) {}
      return fresh.concat(old).sort((a, b) => b.s - a.s).slice(0, n); }
    const r = await getDocs(query(board(game), orderBy('s', 'desc'), limit(200)));
    // each player's best score only, so one player can't fill the whole board
    const seen = new Set(); return r.docs.map(d => ({ ...d.data(), id: d.id })).filter(x => !hs.has(x.id) && !seen.has(x.uid) && seen.add(x.uid)).slice(0, n); },
};
// ---------- admin (writes go to the control record; only its owner can change it) ----------
let ME = null, skOff = null; onAuthStateChanged(auth, u => { ME = u;
  // 28g: "send home" from a moderator. Each signed-in player watches only their own small record; the page decides what to do (event 'wl-sendhome').
  try { if (skOff) { skOff(); skOff = null; } if (u) skOff = onSnapshot(doc(db, 'staffKicks', u.uid), s => { const at = s.exists() && s.data().at && s.data().at.toMillis ? s.data().at.toMillis() : 0; if (at) window.dispatchEvent(new CustomEvent('wl-sendhome', { detail: { at } })); }, () => {}); } catch (e) {} });
const ctrlSet = async patch => { if (!ME) throw Object.assign(new Error('Log in first'), { code: 'not-logged-in' });
  const cur = await getDoc(CTRL); if (!cur.exists()) { const old = await getDoc(LEGACY); const base = old.exists() ? { ...old.data() } : {}; delete base.uid; delete base.name; delete base.email; return setDoc(CTRL, { ...base, ...patch }); }
  return setDoc(CTRL, patch, { merge: true }); };
WLCloud.ensureAdmin = async () => { if (!ME) return false; try { const cur = await getDoc(CTRL); if (!cur.exists()) await ctrlSet({ adminSince: Date.now() }); if ((cur.exists() ? cur.data().ownerUid : '') != ME.uid) await ctrlSet({ ownerUid: ME.uid });   /* 28g: the owner's account id, so the rules and the staff panel can refuse any staff action aimed at the owner (only the owner can write this record) */ return true; } catch (e) { return false; } };
const hide = async (field, vals) => { const cur = await ctrlGet(); const list = new Set((cur.exists() && cur.data()[field]) || []); [].concat(vals).forEach(v => list.add(v)); return ctrlSet({ [field]: [...list].slice(-5000) }); };
// Real deletes still work if the newer rules are ever published; otherwise the score is hidden for everyone.
WLCloud.deleteScore = async (game, id) => { try { await deleteDoc(doc(db, 'boards', game + '@' + SEASON, 'scores', id)); } catch (e) { await hide('hiddenScores', id); } };
WLCloud.deleteUserScores = async (game, uid) => { if (game == '_tix') { const r = await getDocs(query(collection(db, 'usernames'), where('uid', '==', uid))); const names = r.docs.map(d => d.id).filter(id => id !== '~admin'), ids = []; try { const o = await getDocs(query(board('_tix'), where('uid', '==', uid))); o.docs.forEach(d => ids.push(d.id)); } catch (e) {}
  // A player's ticket row is hidden only until their game posts a fresh total (so nobody vanishes from the board for good).
  if (names.length) { const cur = await ctrlGet(); const ht = { ...((cur.exists() && cur.data().hiddenTix) || {}) }; names.forEach(n => ht[n] = Date.now()); await ctrlSet({ hiddenTix: ht }); }
  if (ids.length) await hide('hiddenScores', ids); return names.length + ids.length; }
  const r = await getDocs(query(board(game), where('uid', '==', uid))); const failed = [];
  for (const d of r.docs) { try { await deleteDoc(d.ref); } catch (e) { failed.push(d.id); } } if (failed.length) await hide('hiddenScores', failed); return r.size; };
// Per-player adjustments: a list of {id, rm|all|upg|full}. The player's game applies any it hasn't seen yet.
const addAdj = async (uid, item) => { const cur = await ctrlGet(); const adj = { ...((cur.exists() && cur.data().adj) || {}) }; adj[uid] = [...(adj[uid] || []), { id: Date.now(), ...item }].slice(-20); return ctrlSet({ adj }); };
WLCloud.adjust = (uid, amount) => addAdj(uid, amount < 0 ? { all: true } : { rm: amount });
WLCloud.adminFlag = (uid, data) => addAdj(uid, data);
WLCloud.adjList = uid => ((C.adj || {})[uid] || []);
WLCloud.takeAdjust = async uid => null; // (old path, kept so older pages don't break)
WLCloud.resetAt = () => RESET_AT;
WLCloud.resetEveryone = async () => { const now = Date.now(), season = 's' + now.toString(36); await ctrlSet({ season, resetAt: now, hiddenScores: [], adj: {} }); return season; };
WLCloud.reloadEveryone = () => ctrlSet({ reloadAt: Date.now() });
// 24e: an admin can be in a player's Sugar Siege game. The player writes ssLive/<uid> about once a second while watched; only the admin can read it (firestore.rules).
WLCloud.ssLive = { put: s => ME ? setDoc(doc(db, 'ssLive', ME.uid), { s: String(s).slice(0, 190000), at: serverTimestamp() }) : Promise.resolve(), watch: (uid, cb) => onSnapshot(doc(db, 'ssLive', uid), d => cb(d.exists() ? d.data() : null), () => cb(null)) };
WLCloud.sugarCmd = c => ctrlSet({ ssCmd: { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), to: String((c && c.to) || 'all').slice(0, 64), cmd: String((c && c.cmd) || '').slice(0, 12), a: c && c.a != null ? String(c.a).slice(0, 32) : null, at: Date.now() } });   // 24b: admin → Sugar Siege games (sugar-siege.js applies it once)
WLCloud.setEv = (ev, bl) => { const evj = JSON.stringify(ev || {}); return ctrlSet(bl ? { evj, blocks: { g: [...new Set(bl.g || [])], p: [...new Set(bl.p || [])] } } : { evj }); };   // 27x: saved as ONE text field (evj). ctrlSet merges, and a merge never removes a key inside a saved map, so a cleared message or reopen time would have stayed forever.   // 27i: Events pane (events-core.js): lock messages, hidden games, reopen times, spotlight; one write with the block lists
WLCloud.setBlocks = bl => ctrlSet({ blocks: { g: [...new Set((bl && bl.g) || [])], p: [...new Set((bl && bl.p) || [])] } });   // 23b: blocked games/parts (lists, so unblocking really removes)
// Live: shutdown, reloads, resets and adjustments reach every open tab within a second or two.
let RELOAD_AT = null;
let CTRL_OK = false, CTRL_AT = 0, ctrlRetry = 0;
const onCtrl = d => { C = d; CTRL_AT = Date.now(); setDown(d);
  window.dispatchEvent(new CustomEvent('wl-ctrl', { detail: d }));
  if (RELOAD_AT === null) { RELOAD_AT = d.reloadAt || 0; return; }
  if ((d.resetAt || 0) > RESET_AT || (d.reloadAt || 0) > RELOAD_AT) { const reset = (d.resetAt || 0) > RESET_AT; if (reset) FROZEN = true; RELOAD_AT = d.reloadAt || 0; RESET_AT = d.resetAt || 0;
    // 18y: an admin 'Reload everyone' SAVES first (the running game + a cloud upload), then reloads. A full reset never saves (FROZEN).
    if (!reset) { try { window.dispatchEvent(new CustomEvent('wl-force-reload')); } catch (e) {} setTimeout(() => location.reload(), 2200 + Math.random() * 1500); } else setTimeout(() => location.reload(), 600 + Math.random() * 1500); } };
const listenCtrl = () => { try { onSnapshot(CTRL, async snap => { CTRL_OK = true; ctrlRetry = 0; if (snap.exists()) onCtrl(snap.data()); else { try { const o = await getDoc(LEGACY); onCtrl(o.exists() ? o.data() : {}); } catch (e) { onCtrl({}); } } },
  e => { CTRL_OK = false; console.warn('[cloud] control listener stopped:', e && (e.code || e.message)); ctrlRetry = Math.min(ctrlRetry + 1, 6); setTimeout(listenCtrl, 15000 * ctrlRetry); }); } catch (e) {} };
listenCtrl();
// Backup check so a shutdown still arrives if the live listener died (bad wifi, iPad asleep, database busy).
const pollCtrl = async force => { if (document.hidden) return; if (!force && CTRL_OK && Date.now() - CTRL_AT < 600000) return;
  try { const c = await ctrlGet(); onCtrl(c.exists() ? c.data() : {}); } catch (e) {} };
setInterval(() => pollCtrl(false), 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - CTRL_AT > 30000) pollCtrl(true); });
WLCloud.down = () => DOWN;
WLCloud.shutdown = async (minutes, msg) => { const until = minutes > 0 ? Date.now() + minutes * 60000 : 0; await ctrlSet({ downUntil: until, downMsg: msg || '' }); setDown({ ...C, downUntil: until, downMsg: msg || '' }); return until; };
// Arcade chat: stored with the leaderboards (allowed by the existing rules). The page filters words, links and personal info.
const CHAT = collection(db, 'boards', '_chat', 'scores');
// 28g STAFF STAGE 3: messages a helper hid (chatHides) are left out for players; the staff panel asks for them marked (opt.all). The staff chat switches (staffCtl/chat) are read here too.
let HID = new Map(), SC = {}, s3on = false; const hidCbs = new Set();
const stage3 = () => { if (s3on) return; s3on = true;
  try { onSnapshot(query(collection(db, 'chatHides'), orderBy('at', 'desc'), limit(100)), s => { HID = new Map(s.docs.map(d => [d.id, d.data()])); hidCbs.forEach(f => { try { f(); } catch (e) {} }); }, () => {}); } catch (e) {}
  try { onSnapshot(doc(db, 'staffCtl', 'chat'), s => { SC = s.exists() ? s.data() : {}; window.dispatchEvent(new CustomEvent('wl-ctrl', { detail: C })); }, () => {}); } catch (e) {} };
WLCloud.chatListen = (cb, opt) => { stage3(); let last = null; const emit = () => { if (!last) return; const hid = new Set(C.hiddenChat || []);
    cb(last.docs.filter(d => !hid.has(d.id) && ((opt && opt.all) || !HID.has(d.id))).map(d => ({ id: d.id, ...d.data(), at: d.data().at && d.data().at.toMillis ? d.data().at.toMillis() : Date.now(), ...(HID.has(d.id) ? { hid: HID.get(d.id).by || '?' } : {}) })).reverse()); };
  hidCbs.add(emit); const off = onSnapshot(query(CHAT, orderBy('at', 'desc'), limit(60)), snap => { last = snap; emit(); }, () => cb(null)); return () => { hidCbs.delete(emit); off(); }; };
WLCloud.chatSlow = () => !!SC.slow;
WLCloud.chatSend = row => { if (!ME) return Promise.reject(Object.assign(new Error('login'), { code: 'not-logged-in' })); const b = writeBatch(db);
  const msg = { ...row, uid: ME.uid, s: 0, d: new Date().toISOString().slice(0, 10), at: serverTimestamp() };
  b.set(doc(db, 'chatRate', ME.uid), { ts: serverTimestamp() }); b.set(doc(CHAT), msg);
  // (until the new database rules are published, the old ones don't know chatRate; then a plain message still works)
  return b.commit().catch(e => { if (String(e && e.code).includes('permission') && !C.rulesV2) return addDoc(CHAT, msg); throw e; }); };
WLCloud.chatOff = () => !!C.chatOff || !!SC.off;
WLCloud.setChatOff = off => ctrlSet({ chatOff: !!off });
WLCloud.report = m => ME ? addDoc(collection(db, 'reports'), { mid: String(m.id || ''), t: String(m.t || '').slice(0, 200), u: String(m.u || '').slice(0, 16), uid: String(m.uid || ''), by: ME.uid, byU: String(m.byU || '').slice(0, 16), at: serverTimestamp() }) : Promise.reject(Object.assign(new Error('login'), { code: 'not-logged-in' }));
// ---------- admin moderation (all of these are refused by the rules unless you're the admin's Google account) ----------
const rows = s => s.docs.map(d => ({ id: d.id, ...d.data(), at: d.data().at && d.data().at.toMillis ? d.data().at.toMillis() : (d.data().at || 0) }));
WLCloud.mod = {
  reports: cb => onSnapshot(query(collection(db, 'reports'), orderBy('at', 'desc'), limit(100)), s => cb(rows(s)), e => cb(null, e)),
  clearReport: id => deleteDoc(doc(db, 'reports', id)),
  flags: cb => onSnapshot(query(collection(db, 'flags'), orderBy('at', 'desc'), limit(100)), s => cb(rows(s)), e => cb(null, e)),
  clearFlag: id => deleteDoc(doc(db, 'flags', id)),
  // remove every leaderboard row a player has this season (all games), and zero their overall ticket row
  resetPlayer: async (uid, games) => { let n = 0; for (const g of games) { try { const r = await getDocs(query(board(g), where('uid', '==', uid))); for (const d of r.docs) { await deleteDoc(d.ref); n++; } } catch (e) {} }
    const u = await getDocs(query(collection(db, 'usernames'), where('uid', '==', uid))); for (const d of u.docs) if (d.id !== '~admin') { await setDoc(d.ref, { s: 0, ov: 0 }, { merge: true }); n++; } return n; },
  findPlayer: async name => { const d = await getDoc(doc(db, 'usernames', String(name).toLowerCase())); return d.exists() ? { id: d.id, ...d.data() } : null; },
  clearChat: async () => { const r = await getDocs(query(CHAT, orderBy('at', 'desc'), limit(200))); for (const d of r.docs) await deleteDoc(d.ref); return r.size; },
};
WLCloud.chatDelete = async id => { try { await deleteDoc(doc(db, 'boards', '_chat', 'scores', id)); } catch (e) { await hide('hiddenChat', id); } };
WLCloud.setMutes = mutes => ctrlSet({ mutes });
WLCloud.mutes = () => MUTES;
// STAFF (27a, staff.js): the staff list and its audit log live in config/control, which only the admin's Google account can write.
WLCloud.staff = () => C.staff || {}; WLCloud.staffLog = () => C.staffLog || []; WLCloud.setStaff = (staff, staffLog) => ctrlSet({ staff, staffLog }); WLCloud.myUid = () => (ME && ME.uid) || ''; WLCloud.ownerUid = () => C.ownerUid || '';
WLCloud.uidOfName = async name => { const s = await getDoc(doc(db, 'usernames', String(name || '').trim().toLowerCase())); return s.exists() && s.data().uid ? { uid: s.data().uid, name: s.data().name || name } : null; };
// STAFF STAGE 2 (27f, staff.js; needs the stage 2 firestore.rules to be published). Every action goes in ONE batch with its staffLog line, so a button press cannot skip the log.
const sLog = (b, rank, what, target, n) => b.set(doc(collection(db, 'staffLog')), { by: ME.uid, rank: String(rank || ''), what: String(what).slice(0, 40), target: String(target || '').slice(0, 128), n: String(n || '').slice(0, 16), at: serverTimestamp() });
const needMe = () => { if (!ME) throw Object.assign(new Error('Log in first'), { code: 'not-logged-in' }); };
// 31j SNOW KINGDOM TOGETHER (rules: snowLive/{uid}, snowHits/{id}): see other players in the Snow Kingdom and throw harmless snowballs.
WLCloud.snowLive = {
  set: row => { if (!ME) return Promise.resolve(); return setDoc(doc(db, 'snowLive', ME.uid), { u: String(row.u || 'player').slice(0, 16), x: Math.round(+row.x || 0), y: Math.round(+row.y || 0), a: String(row.a || '').slice(0, 20), av: String(row.av || '').slice(0, 200), at: serverTimestamp() }); },
  off: () => ME ? deleteDoc(doc(db, 'snowLive', ME.uid)).catch(() => {}) : Promise.resolve(),
  listen: cb => onSnapshot(query(collection(db, 'snowLive'), orderBy('at', 'desc'), limit(40)), s => cb(s.docs.map(d => ({ uid: d.id, ...d.data(), at: msOf(d.data().at) }))), () => cb(null)),
  hit: (to, u) => ME ? addDoc(collection(db, 'snowHits'), { by: ME.uid, u: String(u || 'player').slice(0, 16), to: String(to), at: serverTimestamp() }) : Promise.resolve(),
  hits: cb => ME ? onSnapshot(query(collection(db, 'snowHits'), where('to', '==', ME.uid), limit(20)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), at: msOf(d.data().at) }))), () => cb([])) : () => {},
  clearHit: id => deleteDoc(doc(db, 'snowHits', id)).catch(() => {}),
  me: () => ME ? ME.uid : '' };
// 48c GEOFRENZ: levels the players share (10 each, id = uid_0 to uid_9) and the levels the owner added to the standard ones
WLCloud.geo = {
  list: async () => { const r = await getDocs(query(collection(db, 'geoLevels'), orderBy('at', 'desc'), limit(80))); return r.docs.map(d => ({ id: d.id, ...d.data() })); },
  std: async () => { const r = await getDocs(query(collection(db, 'geoStd'), limit(100))); return r.docs.map(d => ({ id: d.id, ...d.data() })); },
  put: (slot, row) => { needMe(); return setDoc(doc(db, 'geoLevels', ME.uid + '_' + slot), { uid: ME.uid, u: row.u, n: row.n, f: row.f, d: row.d, at: serverTimestamp() }); },
  del: slot => { needMe(); return deleteDoc(doc(db, 'geoLevels', ME.uid + '_' + slot)); }, delId: id => { needMe(); return deleteDoc(doc(db, 'geoLevels', id)); },
  stdPut: (id, row) => { needMe(); return setDoc(doc(db, 'geoStd', id), { u: row.u, n: row.n, f: row.f, d: row.d, ord: row.ord, at: serverTimestamp() }); }, stdDel: id => { needMe(); return deleteDoc(doc(db, 'geoStd', id)); },
  // 48f: likes and players. geoStats/{level} {p players, l likes}, geoPlays/{level}_{uid} {uid, id, k 0 or 1}. The rules only take a count that fits what this player did.
  stats: async ids => { const n = {}, me = {}, r = await getDocs(query(collection(db, 'geoStats'), limit(500))); r.docs.forEach(d => { if (ids.includes(d.id)) n[d.id] = d.data(); }); if (ME) { const q = await getDocs(query(collection(db, 'geoPlays'), where('uid', '==', ME.uid), limit(500))); q.docs.forEach(d => { me[d.data().id] = d.data().k; }); } return { n, me }; },
  played: id => { needMe(); const P = doc(db, 'geoPlays', id + '_' + ME.uid), S = doc(db, 'geoStats', id); return runTransaction(db, async t => { const p = await t.get(P), s = await t.get(S); if (p.exists()) return { k: p.data().k, fresh: false }; const o = s.exists() ? s.data() : { p: 0, l: 0 }; t.set(P, { uid: ME.uid, id, k: 0 }); t.set(S, { p: o.p + 1, l: o.l }); return { k: 0, fresh: true }; }); },
  like: (id, on) => { needMe(); const P = doc(db, 'geoPlays', id + '_' + ME.uid), S = doc(db, 'geoStats', id); return runTransaction(db, async t => { const p = await t.get(P), s = await t.get(S); if (!p.exists() || !s.exists() || p.data().k === on) return; t.set(P, { uid: ME.uid, id, k: on }); t.set(S, { p: s.data().p, l: s.data().l + (on ? 1 : -1) }); }); } };
WLCloud.staffX = {
  probe: async reports => { needMe(); await getDocs(query(collection(db, 'staffMutes'), limit(1))); if (reports) await getDocs(query(collection(db, 'reports'), limit(1))); return true; },   // a harmless read the new rules allow
  mutes: cb => onSnapshot(query(collection(db, 'staffMutes'), limit(200)), s => cb(s.docs.map(d => ({ uid: d.id, ...d.data(), until: d.data().until && d.data().until.toMillis ? d.data().until.toMillis() : 0 }))), e => cb(null, e)),
  mute: (uid, name, mins, rank) => { needMe(); mins = Math.max(1, Math.min(1435, mins | 0));   /* 24 h less 5 minutes, so a fast clock is never refused */ const b = writeBatch(db); b.set(doc(db, 'staffMutes', uid), { until: Timestamp.fromMillis(Date.now() + mins * 60000), by: ME.uid, at: serverTimestamp(), n: String(name || '').slice(0, 16) }); sLog(b, rank, 'mute ' + mins + ' min', uid, name); return b.commit(); },
  unmute: (uid, name, rank) => { needMe(); const b = writeBatch(db); b.delete(doc(db, 'staffMutes', uid)); sLog(b, rank, 'unmute', uid, name); return b.commit(); },
  removeOwnMsg: id => { needMe(); return deleteDoc(doc(db, 'boards', '_chat', 'scores', id)); },   // 30r (Q189): staff delete their OWN message; no log line, counts for nothing (needs the 30r rules diff)
  removeMsg: (id, uid, name, rank) => { needMe(); const b = writeBatch(db); b.delete(doc(db, 'boards', '_chat', 'scores', id)); if (HID.has(id)) b.delete(doc(db, 'chatHides', id)); sLog(b, rank, 'remove message', uid, name); return b.commit(); },
  // 28g STAGE 3 (needs the stage 3 firestore.rules). Same shape as above: one batch, the action and its log line together.
  hideMsg: (id, uid, name, rank) => { needMe(); const b = writeBatch(db); b.set(doc(db, 'chatHides', id), { by: ME.uid, uid: String(uid || ''), n: String(name || '').slice(0, 16), at: serverTimestamp() }); sLog(b, rank, 'hide message', uid, name); return b.commit(); },
  showMsg: (id, uid, name, rank) => { needMe(); const b = writeBatch(db); b.delete(doc(db, 'chatHides', id)); sLog(b, rank, 'show message again', uid, name); return b.commit(); },
  probe3: async () => { needMe(); await getDocFromServer(doc(db, 'staffCtl', 'chat')); return true; },   // only the stage 3 rules allow this read
  chatCtl: () => ({ slow: !!SC.slow, off: !!SC.off }),
  setChatCtl: (patch, rank) => { needMe(); const next = { slow: !!SC.slow, off: !!SC.off, ...patch }, b = writeBatch(db); b.set(doc(db, 'staffCtl', 'chat'), { slow: !!next.slow, off: !!next.off, by: ME.uid, at: serverTimestamp() });
    sLog(b, rank, 'slow' in patch ? (next.slow ? 'slow mode on' : 'slow mode off') : (next.off ? 'chat off' : 'chat on'), 'chat', ''); return b.commit(); },
  sendHome: (uid, name, rank) => { needMe(); const b = writeBatch(db); b.set(doc(db, 'staffKicks', uid), { by: ME.uid, at: serverTimestamp(), n: String(name || '').slice(0, 16) }); sLog(b, rank, 'send home', uid, name); return b.commit(); },
  top: async game => { const r = await getDocs(query(board(game), orderBy('s', 'desc'), limit(10))); return r.docs.map(d => ({ id: d.id, uid: d.data().uid || d.id, u: d.data().u || '?', s: d.data().s || 0 })); },
  flagScore: (row, game, rank) => { needMe(); const b = writeBatch(db); b.set(doc(collection(db, 'flags')), { uid: String(row.uid || ''), g: String(game).slice(0, 20), s: Number(row.s) || 0, u: String(row.u || '').slice(0, 16), at: serverTimestamp(), by: ME.uid }); sLog(b, rank, 'flag score ' + String(game).slice(0, 20), row.uid, row.u); return b.commit(); },
  removeScore: (row, game, rank) => { needMe(); const b = writeBatch(db); b.delete(doc(board(game), String(row.uid || row.id))); sLog(b, rank, 'remove score ' + String(game).slice(0, 20), String(row.uid || row.id), row.u); return b.commit(); },   /* 30a: a Manager takes an impossible score off (firestore.rules: canEvents, never a senior's or their own) */
  closeReport: (id, name, rank) => { needMe(); const b = writeBatch(db); b.delete(doc(db, 'reports', id)); sLog(b, rank, 'close report', id, name); return b.commit(); },
  reports: cb => onSnapshot(query(collection(db, 'reports'), orderBy('at', 'desc'), limit(60)), s => cb(rows(s)), e => cb(null, e)),
  flags: cb => onSnapshot(query(collection(db, 'flags'), orderBy('at', 'desc'), limit(60)), s => cb(rows(s)), e => cb(null, e)),
  note: (rank, what) => { needMe(); return addDoc(collection(db, 'staffLog'), { by: ME.uid, rank: String(rank || ''), what: String(what).slice(0, 40), target: ME.uid, n: '', at: serverTimestamp() }); },   /* 27g: a plain line for the owner, e.g. 'finished rank tasks' */
  log: cb => onSnapshot(query(collection(db, 'staffLog'), orderBy('at', 'desc'), limit(50)), s => cb(rows(s)), e => cb(null, e)),
  // 29b ACCEPTED FLAGS (needs the 29b rules): mark a staff member's flag correct = their count + 1 (3 a day), the report closed, one log line. All in one transaction.
  acceptFlag: (rid, by, name, rank, day) => { needMe(); const ref = doc(db, 'flagOk', by); return runTransaction(db, async tx => { const cur = await tx.get(ref), o = cur.exists() ? cur.data() : null, n = ((o && o.n) | 0) + 1, dn = o && o.day == day ? ((o.dn | 0) + 1) : 1;
    if (dn > 3) throw Object.assign(new Error('That staff member already has 3 flags marked correct today. Close the report the usual way.'), { code: 'cap' });
    tx.set(ref, { n, day: String(day).slice(0, 10), dn, at: serverTimestamp() }); tx.delete(doc(db, 'reports', rid)); tx.set(doc(collection(db, 'staffLog')), { by: ME.uid, rank: String(rank), what: 'flag marked correct', target: String(by), n: String(name || '').slice(0, 16), at: serverTimestamp() }); }); },
  myFlagOk: cb => { if (!ME) return () => {}; return onSnapshot(doc(db, 'flagOk', ME.uid), s => cb(s.exists() ? s.data() : { n: 0 }), e => cb(null, e)); },
  ready: cb => onSnapshot(query(collection(db, 'staffLog'), where('what', '==', 'finished rank tasks'), limit(300)), s => cb(rows(s)), e => cb(null, e)),   // 29a: staff who finished their rank list (the owner's Hire and manage tags)
};
// Temporary kick: the player's tabs show a countdown screen until the time is up.
WLCloud.kick = async (uid, minutes) => { const cur = await ctrlGet(); const kicks = { ...((cur.exists() && cur.data().kicks) || {}) }; const now = Date.now();
  Object.keys(kicks).forEach(k => { if (kicks[k] < now) delete kicks[k]; }); if (minutes > 0) kicks[uid] = now + minutes * 60000; else delete kicks[uid]; return ctrlSet({ kicks }); };
WLCloud.kickedUntil = uid => ((C.kicks || {})[uid]) || 0;
// Admin activity tracker: short notes about what signed-in players do (games finished, rebirths, big prizes, coming online).
// Stored next to the leaderboards like chat. Only usernames and game events — never emails or personal info.
const ACT = collection(db, 'boards', '_activity', 'scores');
WLCloud.logAct = row => addDoc(ACT, { ...row, s: 0, d: new Date().toISOString().slice(0, 10), at: serverTimestamp() });
WLCloud.actListen = (cb, n = 200) => onSnapshot(query(ACT, orderBy('at', 'desc'), limit(n)), snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data(), at: d.data().at && d.data().at.toMillis ? d.data().at.toMillis() : Date.now() }))), () => cb(null));
// Suggestion box (used when no Google Form link is set): stored with the boards, read in Admin tools.
const SUG = collection(db, 'boards', '_suggest', 'scores');
WLCloud.suggest = row => addDoc(SUG, { ...row, s: 0, d: new Date().toISOString().slice(0, 10), at: serverTimestamp() });
// 28x THE DOOR: applications to enter the arcade and to become staff (needs the 28x firestore.rules; door.js uses these).
const appCol = k => k == 'staff' ? 'staffApps' : 'applications';
WLCloud.door = {
  gate: () => C.gate || {},
  known: () => CTRL_AT > 0,   // the live control record has arrived
  setGate: g => ctrlSet({ gate: { on: !!(g && g.on), all: !!(g && g.all), until: Math.max(0, +(g && g.until) || 0) } }),   // merge: gate.sch is kept
  // 35p (Jonah Dec 16): the door's SCHEDULE, gate.sch = {tz, a, b (minutes after local midnight: closed from a until b; b < a wraps past midnight),
  // days (1 = Monday ... 7 = Sunday), o1, cut, o2 (the time zone's offset from UTC in minutes now, the moment it next changes, and after)}. null = no schedule.
  setSched: s => ctrlSet({ gate: { sch: s || null } }),
  me: () => (ME && ME.uid) || '',
  member: (uid, cb) => onSnapshot(doc(db, 'members', uid), s => cb(s.exists() ? s.data() : null), () => cb(undefined)),
  myApp: (kind, uid, cb) => onSnapshot(doc(db, appCol(kind), uid), s => cb(s.exists() ? { ...s.data(), at: msOf(s.data().at) } : null), () => cb(undefined)),
  apply: (kind, n, a, t) => { needMe(); return setDoc(doc(db, appCol(kind), ME.uid), { uid: ME.uid, n: String(n || '').slice(0, 16), a: String(a || '').slice(0, 40), t: String(t || '').slice(0, 80), at: serverTimestamp(), st: 'wait' }); },
  list: (kind, cb) => onSnapshot(query(collection(db, appCol(kind)), orderBy('at', 'desc'), limit(300)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), at: msOf(d.data().at) }))), e => cb(null, e)),
  members: cb => onSnapshot(query(collection(db, 'members'), limit(1000)), s => cb(s.docs.map(d => ({ id: d.id, ...d.data(), at: msOf(d.data().at) }))), e => cb(null, e)),
  decide: (kind, uid, yes, n) => { needMe(); const b = writeBatch(db); b.update(doc(db, appCol(kind), uid), { st: yes ? 'yes' : 'no' }); if (kind != 'staff' && yes) b.set(doc(db, 'members', uid), { ok: true, n: String(n || '').slice(0, 16), at: serverTimestamp() }); return b.commit(); },
  admit: (uid, n) => { needMe(); return setDoc(doc(db, 'members', uid), { ok: true, n: String(n || '').slice(0, 16), at: serverTimestamp() }); },
  remove: uid => { needMe(); return deleteDoc(doc(db, 'members', uid)); },
  probe: async () => { needMe(); await getDocs(query(collection(db, 'members'), limit(1))); return true; }   // only the 28x rules let the owner read this
};
WLCloud.sugRead = () => C.sugRead || []; WLCloud.setSugRead = ids => ctrlSet({ sugRead: [...new Set(ids || [])].slice(-800) });   // 28k: which ideas the owner has marked as read (ids only; the control record is owner-write)
WLCloud.sugDelete = id => deleteDoc(doc(db, 'boards', '_suggest', 'scores', id));
WLCloud.sugListen = cb => onSnapshot(query(SUG, orderBy('at', 'desc'), limit(200)), snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data(), at: d.data().at && d.data().at.toMillis ? d.data().at.toMillis() : Date.now() }))), () => cb(null));
// ================= ADMIN ABUSE: live arcade-wide events =================
// events/live holds every running, upcoming and finished-but-not-cleared event. Everyone reads it live; ONLY the admin's
// Google account can write it (enforced by the Firestore rules in firestore.rules, not just by this page).
const EV = doc(db, 'events', 'live'), EVH = doc(db, 'events', 'history');
const msOf = v => v && v.toMillis ? v.toMillis() : (typeof v == 'number' ? v : 0);
WLCloud.ev = {
  listen: cb => { let off = null, n = 0; const go = () => { try { off = onSnapshot(EV, s => { n = 0; cb(s.exists() ? s.data() : {}); }, e => { cb(null, e); n = Math.min(n + 1, 6); setTimeout(go, 10000 * n); }); } catch (e) {} }; go(); return () => off && off(); },
  get: async () => { const s = await getDoc(EV); return s.exists() ? s.data() : {}; },
  put: data => setDoc(EV, { ...data, at: serverTimestamp() }),
  hist: async () => { const s = await getDoc(EVH); return s.exists() ? (s.data().items || []) : []; },
  histAdd: async items => { const s = await getDoc(EVH); const cur = (s.exists() && s.data().items) || []; return setDoc(EVH, { items: cur.concat(items).slice(-150) }); },
  me: () => ME ? { uid: ME.uid, email: (ME.email || '').toLowerCase(), verified: !!ME.emailVerified, google: (ME.providerData || []).some(p => p.providerId == 'google.com') } : null,
  // presence: signed-in players say "I'm here" every minute. The reply also tells us how far this device's clock is off.
  presence: async row => { if (!ME) return null; const ref = doc(db, 'presence', ME.uid), t0 = Date.now();
    await setDoc(ref, { u: String(row.u || '').slice(0, 16), g: String(row.g || '').slice(0, 20), at: serverTimestamp() });
    const s = await getDoc(ref), t1 = Date.now(), at = s.exists() ? msOf(s.data().at) : 0; return at ? at - (t0 + t1) / 2 : null; },
  online: async () => { const r = await getDocs(query(collection(db, 'presence'), where('at', '>', new Date(Date.now() - 150000)))); return r.docs.map(d => ({ uid: d.id, ...d.data(), at: msOf(d.data().at) })); },
  // shared boss bars and tournament boards: one row per player per event, written by that player
  play: (eid, u, v) => ME ? setDoc(doc(db, 'eventPlay', eid + '_' + ME.uid), { e: eid, uid: ME.uid, u: String(u || 'player').slice(0, 16), v: Math.min(Math.max(0, Number(v) || 0), 9.99e299), at: serverTimestamp() }) : Promise.resolve(),
  playListen: (eid, cb) => onSnapshot(query(collection(db, 'eventPlay'), where('e', '==', eid), limit(500)), s => cb(s.docs.map(d => d.data())), () => cb(null)),
  // one-time codes: the first X players to type it get the reward
  codeMake: (code, o) => setDoc(doc(db, 'eventCodes', code), { left: o.max, max: o.max, who: [], pct: o.pct, t1: o.t1 }),
  codeClaim: code => runTransaction(db, async tx => { if (!ME) throw Object.assign(new Error('login'), { code: 'login' });
    const ref = doc(db, 'eventCodes', code), s = await tx.get(ref); if (!s.exists()) throw Object.assign(new Error('none'), { code: 'none' });
    const d = s.data(); if ((d.who || []).includes(ME.uid)) throw Object.assign(new Error('again'), { code: 'again' });
    if (d.t1 && d.t1 < Date.now() - 60000) throw Object.assign(new Error('expired'), { code: 'expired' }); if (!(d.left > 0)) throw Object.assign(new Error('gone'), { code: 'gone' });
    tx.update(ref, { left: d.left - 1, who: [...(d.who || []), ME.uid] }); return d; }),
};
if (EMU) WLCloud._emuGoogle = (email, sub) => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: sub || email, email, email_verified: true })));
// GHOST PLAYERS transport (ghosts.js). INERT: it returns null (ghosts quietly stay off) unless firebaseConfig.databaseURL exists. Jonah creates the Realtime
// Database himself (steps in MORNING-REPORT.md) and publishes database.rules.json only after his helper chat has reviewed it. The database SDK is downloaded only then.
WLCloud.ghostTransport = async () => { if (!firebaseConfig.databaseURL || !ME) return null;
  const R = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js'), rdb = R.getDatabase(app), armed = {}; if (EMU) R.connectDatabaseEmulator(rdb, '127.0.0.1', 9000);
  return {kind:'rtdb', connect:() => R.goOnline(rdb), disconnect:() => R.goOffline(rdb), now:() => Date.now(),
    set:(path, uid, val) => { const r = R.ref(rdb, path + '/' + uid); if (!armed[path]) { armed[path] = 1; R.onDisconnect(r).remove().catch(() => {}); } return R.set(r, {...val, t:R.serverTimestamp()}).catch(() => {}); },
    remove:(path, uid) => { delete armed[path]; return R.remove(R.ref(rdb, path + '/' + uid)).catch(() => {}); },
    listen:(path, cb) => { const r = R.ref(rdb, path), a = R.onChildAdded(r, s => cb(s.key, s.val()), () => {}), c = R.onChildChanged(r, s => cb(s.key, s.val()), () => {}), d = R.onChildRemoved(r, s => cb(s.key, null), () => {}); return () => { a(); c(); d(); }; },
    ctl:cb => { const v = {off:false, hide:{}}; R.onValue(R.ref(rdb, 'ghostCtl/off'), s => { v.off = s.val() === true; cb(v); }, () => {}); R.onValue(R.ref(rdb, 'ghostHide'), s => { v.hide = s.val() || {}; cb(v); }, () => {}); },
    admin:{kill:on => R.set(R.ref(rdb, 'ghostCtl/off'), !!on), hide:(uid, on) => on ? R.set(R.ref(rdb, 'ghostHide/' + uid), true) : R.remove(R.ref(rdb, 'ghostHide/' + uid))}}; };
window.WLCloud = WLCloud;
window.dispatchEvent(new Event('wlcloud-ready'));
