// Firestore RULES test against the real emulator (28x). Run from a folder with firebase-tools, @firebase/rules-unit-testing and firebase installed:
//   firebase emulators:exec --only firestore --project demo-arcade "node rules-test.mjs <path to firestore.rules>"
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, serverTimestamp, writeBatch, Timestamp, runTransaction, getDocs, collection, query, where } from 'firebase/firestore';
import { readFileSync } from 'fs';
const env = await initializeTestEnvironment({ projectId: 'demo-arcade', firestore: { rules: readFileSync(process.argv[2], 'utf8'), host: '127.0.0.1', port: 8080 } });
let pass = 0, fail = 0; const t = async (name, p) => { try { await p; pass++; console.log('PASS ' + name); } catch (e) { fail++; console.log('FAIL ' + name + ' → ' + String(e && e.message || e).slice(0, 200)); } };
const OWNER = { email: 'jonah@wilderland.academy', email_verified: true, firebase: { sign_in_provider: 'google.com' } };
const as = (uid, tok) => env.authenticatedContext(uid, tok || {}).firestore(), guest = () => env.unauthenticatedContext().firestore();
const seed = async f => env.withSecurityRulesDisabled(async c => f(c.firestore()));
const ctrl = async extra => seed(db => setDoc(doc(db, 'config', 'control'), { staff: { 'u-mod': { r: 'mo', n: 'Moe' }, 'u-trial': { r: 'th', n: 'Tri' }, 'u-head': { r: 'hm', n: 'Hed' }, 'u-mgr': { r: 'mg', n: 'Mgr' } }, ownerUid: 'u-owner', ...(extra || {}) }));
const prof = db => setDoc(doc(db, 'profiles', db._uid), { data: '{"tickets":1}' });
const save = uid => setDoc(doc(as(uid), 'profiles', uid), { data: '{"tickets":5}' });
const score = uid => setDoc(doc(as(uid), 'boards', 'snake@s2', 'scores', uid), { uid, u: 'Zed', s: 10, ts: serverTimestamp() });
const app = (uid, extra) => setDoc(doc(as(uid), 'applications', uid), { uid, n: 'Zed', a: 'w:s,h:f,r:y', t: 'I like the games', at: serverTimestamp(), st: 'wait', ...(extra || {}) });
// ---------- no control record at all ----------
await env.clearFirestore();
await t('no control record: a player still saves', assertSucceeds(save('u-zed')));
// ---------- the door switched OFF (how it ships) ----------
await env.clearFirestore(); await ctrl();
await t('door off: a normal player saves', assertSucceeds(save('u-zed')));
await t('door off: a normal player posts a score', assertSucceeds(score('u-zed')));
await t('door off: a guest cannot save (as before)', assertFails(setDoc(doc(guest(), 'profiles', 'x'), { data: '{}' })));
await t('door off: nobody writes their own member record', assertFails(setDoc(doc(as('u-zed'), 'members', 'u-zed'), { ok: true })));
await t('door off: the owner writes a member record', assertSucceeds(setDoc(doc(as('u-owner', OWNER), 'members', 'u-amy'), { ok: true, n: 'Amy', at: serverTimestamp() })));
// ---------- the door switched ON ----------
await ctrl({ gate: { on: true, all: false, until: 0 } });
await t('door on: a player who is not accepted cannot save', assertFails(save('u-zed')));
await t('door on: ... cannot post a score', assertFails(score('u-zed')));
await t('door on: an accepted player saves', assertSucceeds(save('u-amy')));
await t('door on: staff save', assertSucceeds(save('u-trial')));
await t('door on: the owner saves', assertSucceeds(setDoc(doc(as('u-owner', OWNER), 'profiles', 'u-owner'), { data: '{}' })));
await ctrl({ gate: { on: true, all: true, until: Date.now() + 3600e3 } });
await t('door on + open to everyone for an hour: anyone signed in saves', assertSucceeds(save('u-zed')));
await ctrl({ gate: { on: true, all: true, until: Date.now() - 1000 } });
await t('door on + the open time has ended: closed again', assertFails(save('u-zed')));
await ctrl({ gate: { on: true, all: true, until: 0 } });
await t('door on + open to everyone with no end time: anyone saves', assertSucceeds(save('u-zed')));
await ctrl({ gate: { on: true, all: false, until: 0 } });
// ---------- applications ----------
await t('a player applies', assertSucceeds(app('u-zed')));
await t('the player reads their own application', assertSucceeds(getDoc(doc(as('u-zed'), 'applications', 'u-zed'))));
await t('another player cannot read it', assertFails(getDoc(doc(as('u-bob'), 'applications', 'u-zed'))));
await t('the owner reads it', assertSucceeds(getDoc(doc(as('u-owner', OWNER), 'applications', 'u-zed'))));
await t('applying again within 5 minutes is refused', assertFails(app('u-zed')));
await seed(db => setDoc(doc(db, 'applications', 'u-old'), { uid: 'u-old', n: 'Old', a: 'w:s', t: '', at: Timestamp.fromMillis(Date.now() - 6 * 60e3), st: 'no' }));
await t('applying again after 5 minutes works', assertSucceeds(app('u-old')));
await t('a typed line with a link is refused', assertFails(app('u-bob', { t: 'see www.bad.com' })));
await t('a typed line with a phone number is refused', assertFails(app('u-bob', { t: 'call 555 123 4567' })));
await t('a typed line over 80 letters is refused', assertFails(app('u-bob', { t: 'x'.repeat(81) })));
await t('answers must be short codes, not text', assertFails(app('u-bob', { a: 'Hello I live at Main Street' })));
await t('a player cannot mark their own application accepted', assertFails(app('u-bob', { st: 'yes' })));
await t('applying for someone else is refused', assertFails(setDoc(doc(as('u-bob'), 'applications', 'u-zed'), { uid: 'u-bob', n: 'B', a: '', t: '', at: serverTimestamp(), st: 'wait' })));
await t('the owner accepts (application + member record in one batch)', assertSucceeds((() => { const db = as('u-owner', OWNER), b = writeBatch(db); b.update(doc(db, 'applications', 'u-bob2'), { st: 'yes' }); b.set(doc(db, 'members', 'u-bob2'), { ok: true, n: 'Bob', at: serverTimestamp() }); return seed(d => setDoc(doc(d, 'applications', 'u-bob2'), { uid: 'u-bob2', n: 'Bob', a: '', t: '', at: serverTimestamp(), st: 'wait' })).then(() => b.commit()); })()));
await t('accepted, Bob saves at once', assertSucceeds(save('u-bob2')));
// ---------- staff applications ----------
const sapp = (uid, extra) => setDoc(doc(as(uid), 'staffApps', uid), { uid, n: 'Amy', a: 'j:b,w:a,p:y', t: 'I am kind', at: serverTimestamp(), st: 'wait', ...(extra || {}) });
await t('door on: an accepted player applies for staff', assertSucceeds(sapp('u-amy')));
await t('door on: a player who is not accepted cannot apply for staff', assertFails(sapp('u-zed')));
await t('staff cannot apply for staff', assertFails(sapp('u-trial')));
await ctrl();
await t('door off: any signed-in player applies for staff', assertSucceeds(sapp('u-zed')));
// ---------- chat still works with the door off (needs a username row and the rate record in the same batch) ----------
await seed(db => setDoc(doc(db, 'usernames', 'zed'), { uid: 'u-zed', name: 'Zed' }));
const chat = uid => { const db = as(uid), b = writeBatch(db); b.set(doc(db, 'chatRate', uid), { ts: serverTimestamp() }); b.set(doc(db, 'boards', '_chat', 'scores', 'm' + Math.random().toString(36).slice(2)), { uid, u: 'Zed', t: 'hello', at: serverTimestamp() }); return b.commit(); };
await t('door off: chat works', assertSucceeds(chat('u-zed')));
await ctrl({ gate: { on: true } });
await seed(db => deleteDoc(doc(db, 'chatRate', 'u-zed')));
await t('door on: a player who is not accepted cannot chat', assertFails(chat('u-zed')));
// ---------- STAFF POWERS (28g), never run before ----------
await ctrl();
const mute = (by, uid, mins) => setDoc(doc(as(by), 'staffMutes', uid), { until: Timestamp.fromMillis(Date.now() + mins * 60e3), by, at: serverTimestamp(), n: 'Zed' });
await t('staff: a Trial Helper mutes a player for 10 minutes', assertSucceeds(mute('u-trial', 'u-zed', 10)));
await seed(db => deleteDoc(doc(db, 'staffMutes', 'u-zed')));
await t('staff: a Trial Helper cannot mute for an hour', assertFails(mute('u-trial', 'u-zed', 60)));
await t('staff: a Mod mutes for a day', assertSucceeds(mute('u-mod', 'u-zed', 1430)));
await t('staff: a Mod cannot mute a Head Moderator', assertFails(mute('u-mod', 'u-head', 10)));
await t('staff: nobody on staff can mute the owner', assertFails(mute('u-head', 'u-owner', 10)));
await t('staff: a Mod turns slow mode on', assertSucceeds(setDoc(doc(as('u-mod'), 'staffCtl', 'chat'), { slow: true, off: false, by: 'u-mod', at: serverTimestamp() })));
await t('staff: a Mod cannot switch chat off', assertFails(setDoc(doc(as('u-mod'), 'staffCtl', 'chat'), { slow: true, off: true, by: 'u-mod', at: serverTimestamp() })));
await t('staff: a Head Moderator switches chat off', assertSucceeds(setDoc(doc(as('u-head'), 'staffCtl', 'chat'), { slow: true, off: true, by: 'u-head', at: serverTimestamp() })));
await t('staff: a Mod sends a player home', assertSucceeds(setDoc(doc(as('u-mod'), 'staffKicks', 'u-zed'), { by: 'u-mod', at: serverTimestamp(), n: 'Zed' })));
await t('staff: a Trial Helper cannot send a player home', assertFails(setDoc(doc(as('u-trial'), 'staffKicks', 'u-bob'), { by: 'u-trial', at: serverTimestamp(), n: 'Bob' })));
await seed(db => setDoc(doc(db, 'boards', '_chat', 'scores', 'm1'), { uid: 'u-zed', u: 'Zed', t: 'hi', at: Timestamp.now() }));
await t('staff: a Trial Helper hides a message', assertSucceeds(setDoc(doc(as('u-trial'), 'chatHides', 'm1'), { by: 'u-trial', uid: 'u-zed', n: 'Zed', at: serverTimestamp() })));
await t('staff: a Manager changes ONLY the Events data', assertSucceeds(updateDoc(doc(as('u-mgr'), 'config', 'control'), { evj: '{}' })));
await t('staff: a Manager cannot change the staff list', assertFails(updateDoc(doc(as('u-mgr'), 'config', 'control'), { staff: {} })));
await t('staff: a Manager cannot switch the door', assertFails(updateDoc(doc(as('u-mgr'), 'config', 'control'), { gate: { on: true } })));
await t('nobody but the owner switches the door', assertFails(updateDoc(doc(as('u-zed'), 'config', 'control'), { gate: { on: false } })));
await t('the owner switches the door', assertSucceeds(updateDoc(doc(as('u-owner', OWNER), 'config', 'control'), { gate: { on: true, all: false, until: 0 } })));
// ---------- ACCEPTED FLAGS (29b) ----------
await ctrl();
const okw = (by, uid, n, day, dn) => setDoc(doc(as(by, by == 'u-owner' ? OWNER : null), 'flagOk', uid), { n, day, dn, at: serverTimestamp() });
await t('flags: a Mod marks a Trial Helper\'s flag correct (first one)', assertSucceeds(okw('u-mod', 'u-trial', 1, '2026-12-10', 1)));
await t('flags: the second and third the same day', assertSucceeds(okw('u-mod', 'u-trial', 2, '2026-12-10', 2).then(() => okw('u-head', 'u-trial', 3, '2026-12-10', 3))));
await t('flags: a fourth the same day is refused', assertFails(okw('u-mod', 'u-trial', 4, '2026-12-10', 4)));
await t('flags: the next day counts again', assertSucceeds(okw('u-mod', 'u-trial', 4, '2026-12-11', 1)));
await t('flags: jumping by two is refused', assertFails(okw('u-mod', 'u-trial', 6, '2026-12-11', 2)));
await t('flags: a Trial Helper cannot mark flags correct', assertFails(okw('u-trial', 'u-zed', 1, '2026-12-11', 1)));
await t('flags: nobody marks their own', assertFails(okw('u-mod', 'u-mod', 1, '2026-12-11', 1)));
await t('flags: the owner marks one correct', assertSucceeds(okw('u-owner', 'u-mod', 1, '2026-12-11', 1)));
await t('flags: the flagger reads their own count', assertSucceeds(getDoc(doc(as('u-trial'), 'flagOk', 'u-trial'))));
await t('flags: another player cannot read it', assertFails(getDoc(doc(as('u-zed'), 'flagOk', 'u-trial'))));
await seed(db => setDoc(doc(db, 'reports', 'r1'), { mid: 'm1', t: 'STAFF Trial Helper: Unkind', u: 'Zed', uid: 'u-zed', by: 'u-trial', byU: 'Tri', at: Timestamp.now() }));
await t('flags: mark correct + close the report + log it, in one batch', assertSucceeds((() => { const db = as('u-mod'), b = writeBatch(db); b.set(doc(db, 'flagOk', 'u-trial'), { n: 5, day: '2026-12-11', dn: 2, at: serverTimestamp() }); b.delete(doc(db, 'reports', 'r1')); b.set(doc(db, 'staffLog', 'l1'), { by: 'u-mod', rank: 'mo', what: 'flag marked correct', target: 'u-trial', n: 'Tri', at: serverTimestamp() }); return b.commit(); })()));
// ---------- 30a: the Manager removes an impossible score (client: staffX.removeScore = delete + staffLog line in one batch) ----------
const seedScore = uid => seed(db => setDoc(doc(db, 'boards', 'snake@s2', 'scores', uid), { uid, u: 'P' + uid.slice(-3), s: 999999, ts: Timestamp.now() }));
const rmScore = (who, uid, rank) => { const db = as(who), b = writeBatch(db); b.delete(doc(db, 'boards', 'snake@s2', 'scores', uid)); b.set(doc(db, 'staffLog', 'L' + Math.random().toString(36).slice(2)), { by: who, rank, what: 'remove score snake', target: uid, n: 'Zed', at: serverTimestamp() }); return b.commit(); };
await seedScore('u-zed'); await t('scores: a Manager removes a player\'s score (with the staff log line)', assertSucceeds(rmScore('u-mgr', 'u-zed', 'mg')));
await seedScore('u-zed'); await t('scores: a Moderator cannot remove a score', assertFails(rmScore('u-mod', 'u-zed', 'mo')));
await seedScore('u-head'); await t('scores: a Manager may remove a Head Moderator\'s score (the Manager is the top staff rank; only the owner is above)', assertSucceeds(rmScore('u-mgr', 'u-head', 'mg')));
await seedScore('u-mgr'); await t('scores: a Head Moderator cannot remove the Manager\'s score', assertFails(rmScore('u-head', 'u-mgr', 'hm')));
await seedScore('u-mgr'); await t('scores: a Manager cannot remove their own score', assertFails(rmScore('u-mgr', 'u-mgr', 'mg')));
await seedScore('u-owner'); await t('scores: a Manager cannot remove the owner\'s score', assertFails(rmScore('u-mgr', 'u-owner', 'mg')));
await t('events: a Manager saves Events data and game blocks together (what the Events pane writes)', assertSucceeds(updateDoc(doc(as('u-mgr'), 'config', 'control'), { evj: '{"h":[]}', blocks: { g: ['snake'], p: [] } })));
// ---------- 48c GeoFrenz: shared levels ----------
await env.clearFirestore(); await ctrl(); const lev = (uid, slot, x, who) => setDoc(doc(as(who || uid), 'geoLevels', uid + '_' + slot), { uid, u: 'Zed', n: 'My hill', f: 2, d: '{"o":[]}', at: serverTimestamp(), ...(x || {}) });
await t('geo: a player shares a level', assertSucceeds(lev('u-zed', 0))); await t('geo: not again within 30 seconds', assertFails(lev('u-zed', 0))); await t('geo: a second level in another place', assertSucceeds(lev('u-zed', 9))); await t('geo: no eleventh place', assertFails(lev('u-zed', 10))); await t('geo: not in the name of somebody else', assertFails(lev('u-amy', 1, {}, 'u-zed')));
await t('geo: no rude name', assertFails(lev('u-zed', 1, { n: 'shit hill' }))); await t('geo: no link as a name', assertFails(lev('u-zed', 1, { n: 'www.x.com' }))); await t('geo: not too big', assertFails(lev('u-zed', 1, { d: 'x'.repeat(30001) }))); await t('geo: no extra fields', assertFails(lev('u-zed', 1, { x: 1 }))); await t('geo: everybody can read', assertSucceeds(getDoc(doc(guest(), 'geoLevels', 'u-zed_0'))));
await t('geo: another player cannot remove it', assertFails(deleteDoc(doc(as('u-amy'), 'geoLevels', 'u-zed_0')))); await t('geo: a moderator can', assertSucceeds(deleteDoc(doc(as('u-mod'), 'geoLevels', 'u-zed_0')))); await t('geo: the maker can', assertSucceeds(deleteDoc(doc(as('u-zed'), 'geoLevels', 'u-zed_9'))));
const std = db => setDoc(doc(db, 'geoStd', 'a'), { u: 'Zed', n: 'My hill', f: 2, d: '{}', ord: 1 }); await t('geo: a player cannot add a standard level', assertFails(std(as('u-zed')))); await t('geo: a moderator cannot either', assertFails(std(as('u-mod')))); await t('geo: the owner can', assertSucceeds(std(as('u-owner', OWNER)))); await t('geo: everybody reads standard levels', assertSucceeds(getDoc(doc(guest(), 'geoStd', 'a'))));
// ---------- 48f GeoFrenz: likes and players ----------
await env.clearFirestore(); await ctrl(); await assertSucceeds(lev('u-amy', 0)); const LV = 'u-amy_0', gp = (u, pl, st, l = LV, db = as(u)) => runTransaction(db, async t => { if (pl != null) t.set(doc(db, 'geoPlays', l + '_' + u), { uid: u, id: l, k: pl }); if (st) t.set(doc(db, 'geoStats', l), { p: st[0], l: st[1] }); });
await t('geo: a player counts', assertSucceeds(gp('u-zed', 0, [1, 0]))); await t('geo: but not twice', assertFails(gp('u-zed', 0, [2, 0]))); await t('geo: no count without the paper', assertFails(gp('u-mod', null, [2, 0]))); await t('geo: no paper without the count', assertFails(gp('u-mod', 0, null)));
await t('geo: like', assertSucceeds(gp('u-zed', 1, [1, 1]))); await t('geo: no second like', assertFails(gp('u-zed', 1, [1, 2]))); await t('geo: no like of ten', assertFails(gp('u-zed', 0, [1, 10]))); await t('geo: no silent like', assertFails(gp('u-zed', 0, null))); await t('geo: take the like back', assertSucceeds(gp('u-zed', 0, [1, 0])));
await t('geo: a second player counts', assertSucceeds(gp('u-mod', 0, [2, 0]))); await t('geo: no first play with a like in it', assertFails(gp('u-owner', 0, [3, 1]))); await t('geo: no level, no count', assertFails(gp('u-zed', 0, [1, 0], 'u-amy_7'))); await t('geo: own papers can be read', assertSucceeds(getDocs(query(collection(as('u-zed'), 'geoPlays'), where('uid', '==', 'u-zed'))))); await t('geo: papers of others cannot', assertFails(getDocs(collection(as('u-zed'), 'geoPlays')))); await t('geo: a missing own paper can be looked up', assertSucceeds(getDoc(doc(as('u-amy'), 'geoPlays', 'u-amy_0_u-amy')))); await t('geo: everybody reads the counts', assertSucceeds(getDocs(collection(guest(), 'geoStats'))));
console.log('RULES ' + pass + ' pass, ' + fail + ' fail'); if (fail) process.exitCode = 1; await env.cleanup();
