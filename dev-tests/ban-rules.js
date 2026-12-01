// BANS: firestore.rules tested against the Firestore EMULATOR (never the live project). The rules in the repo are NOT live until Jonah publishes them.
// Start it first:  java -jar cloud-firestore-emulator-v1.22.0.jar --host=127.0.0.1 --port=8085     Run: node dev-tests/ban-rules.js
const fs = require('fs'), path = require('path'), H = 'http://127.0.0.1:8085', PR = 'wl-ban-' + Date.now(), DOCS = H + '/v1/projects/' + PR + '/databases/(default)/documents';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const tok = (uid, email, provider, verified) => b64({alg:'none', typ:'JWT'}) + '.' + b64({sub:uid, user_id:uid, iss:'https://securetoken.google.com/' + PR, aud:PR, iat:Math.floor(Date.now()/1000), exp:Math.floor(Date.now()/1000) + 3600, auth_time:Math.floor(Date.now()/1000), ...(email ? {email, email_verified:verified !== false} : {}), firebase:{sign_in_provider:provider || 'password', identities:{}}}) + '.';
const val = v => v === null ? {nullValue:null} : typeof v == 'number' ? (Number.isInteger(v) ? {integerValue:String(v)} : {doubleValue:v}) : typeof v == 'boolean' ? {booleanValue:v} : typeof v == 'string' ? {stringValue:v} : Array.isArray(v) ? {arrayValue:{values:v.map(val)}} : {mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)]))}};
const hdr = t => ({'Content-Type':'application/json', ...(t ? {Authorization:'Bearer ' + t} : {})});
// write with optional server-time fields (the rules want `at == request.time` in many places): a commit with an update + a transform
const put = async (p, body, t, times) => { const name = 'projects/' + PR + '/databases/(default)/documents/' + p, w = {update:{name, fields:Object.fromEntries(Object.entries(body).map(([k, x]) => [k, val(x)]))}}; if (times) w.updateTransforms = times.map(f => ({fieldPath:f, setToServerValue:'REQUEST_TIME'})); return (await fetch(DOCS + ':commit', {method:'POST', headers:hdr(t), body:JSON.stringify({writes:[w]})})).status; };
const get = async (p, t) => (await fetch(DOCS + '/' + p, {headers:hdr(t)})).status, del = async (p, t) => (await fetch(DOCS + '/' + p, {method:'DELETE', headers:hdr(t)})).status;
let pass = 0, fail = 0, reads = null; const ok = (n, c, v) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(v))); }, sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let r; try { r = await fetch(H + '/emulator/v1/projects/' + PR + ':securityRules', {method:'PUT', body:JSON.stringify({rules:{files:[{name:'firestore.rules', content:fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8')}]}})}); } catch (e) { console.log('SKIP: the Firestore emulator is not running on 127.0.0.1:8085'); process.exit(2); }
  ok('the emulator loads firestore.rules', r.status == 200, [r.status, (await r.text()).slice(0, 300)]);
  const ADM = tok('uidJ', 'jonah@wilderland.academy', 'google.com'), FAKE = tok('uidF', 'jonah@wilderland.academy', 'password'), GOOD = tok('good1', 'good@school.test'), BAD = tok('bad1', 'bad@school.test'), TMP = tok('tmp1', 'tmp@school.test'), ALT = tok('alt9', 'bad@school.test'), ALTU = tok('alt8', 'bad@school.test', 'password', false), OWNER = 'owner';
  const BAN = (until, extra) => ({until, reason:'Being unkind in chat', by:'uidJ', ...(extra || {})});
  // what every player write looks like (one per collection a player can write)
  const WRITES = uid => [
    ['profiles/' + uid, {data:'{}'}, null, 'save (profiles)'],
    ['usernames/name' + uid, {uid, name:'Name' + uid, s:5, rb:1}, null, 'username + ticket row'],
    ['boards/snake/scores/' + uid, {uid, u:'Name' + uid, s:10}, ['ts'], 'a leaderboard score'],
    ['boards/_activity/scores/a' + uid + Date.now(), {uid, u:'Name' + uid, k:'join', t:'came online', s:0}, null, 'an activity row'],
    ['boards/_suggest/scores/s' + uid + Date.now(), {uid, u:'Name' + uid, t:'more snow please', s:0}, null, 'a suggestion'],
    ['reports/r' + uid + Date.now(), {mid:'m1', t:'x', u:'someone', uid:'x', by:uid, byU:'Name' + uid}, ['at'], 'a chat report'],
    ['flags/f' + uid + Date.now(), {uid, g:'snake', s:9e9, u:'Name' + uid}, ['at'], 'a flagged score'],
    ['presence/' + uid, {u:'Name' + uid, g:'floor'}, ['at'], 'an "I am online" ping'],
    ['chatRate/' + uid, {}, ['ts'], 'the chat rate record'],
    ['biz/' + uid, {name:'Snow Co', credit:500, value:10, cash:10, created:null, shieldUntil:null}, null, 'a business (biz)'],
    ['bizAlliances/al' + uid + Date.now(), {name:'Pals', members:[uid], founder:uid}, null, 'an alliance (bizAlliances)'],
    ['bizMsgs/m' + uid + Date.now(), {from:uid, to:'good1', m:1}, ['at'], 'a preset message (bizMsgs)']];
  // --- setup (as the database owner, rules bypassed): usernames exist so chat checks can run; an open event + a code drop
  await put('usernames/namegood1', {uid:'good1', name:'Namegood1'}, OWNER); await put('usernames/namebad1', {uid:'bad1', name:'Namebad1'}, OWNER); await put('usernames/nametmp1', {uid:'tmp1', name:'Nametmp1'}, OWNER);
  await put('events/live', {open:['ev1']}, OWNER); await put('eventCodes/CODE1', {left:5, who:[], t1:Date.now() + 9e6}, OWNER); await put('eventCodes/CODE2', {left:5, who:[], t1:Date.now() + 9e6}, OWNER); await put('profiles/bad1', {data:'{"tickets":5}'}, OWNER); await put('biz/good1', {name:'Good Co', credit:500, value:10, cash:10}, OWNER); await put('biz/bad1', {name:'Bad Co', credit:500, value:10, cash:10}, OWNER); await put('bizLots/lot1', {owner:'bad1', bid:5}, OWNER);
  // --- 1. an ordinary player can still do everything they could before (nothing existing got broken)
  const skipBiz = new Set(['a business (biz)']); let allOk = [];
  for (const [p, b, tm, n] of WRITES('good1')) { if (skipBiz.has(n)) continue; const s = await put(p, b, GOOD, tm); if (s != 200) allOk.push([n, s]); }
  ok('an unbanned player can still write every kind of record they could before', allOk.length == 0, allOk);
  ok('…and take an event code and post an event score', await put('eventCodes/CODE1', {left:4, who:['good1'], t1:0}, OWNER) == 200 && await put('eventPlay/ev1_good1', {e:'ev1', uid:'good1', u:'Namegood1', v:5}, GOOD, ['at']) == 200);
  ok('…and read their own save and the chat', await get('profiles/good1', GOOD) == 200 && await get('boards/_chat/scores/none', GOOD) != 403);
  // --- 2. who can ban
  ok('a player can NOT create a ban', await put('bans/good1', BAN(0), BAD, ['at']) == 403);
  ok('a password account using the admin email can NOT create a ban', await put('bans/good1', BAN(0), FAKE, ['at']) == 403);
  ok('a ban needs a reason', await put('bans/bad1', {until:0, reason:'', by:'uidJ'}, ADM, ['at']) == 403);
  ok('a ban can NOT carry extra fields', await put('bans/bad1', {...BAN(0), note:'x'}, ADM, ['at']) == 403);
  ok('the admin can NOT ban the admin account (uid)', await put('bans/uidJ', BAN(0), ADM, ['at']) == 403);
  ok('the admin can NOT ban the admin email', await put('banEmails/jonah@wilderland.academy', BAN(0), ADM, ['at']) == 403 && await put('bans/x9', BAN(0, {email:'Jonah@Wilderland.Academy'}), ADM, ['at']) == 403);
  ok('the admin CAN ban a player permanently (with a reason)', await put('bans/bad1', BAN(0, {email:'bad@school.test', username:'Namebad1'}), ADM, ['at']) == 200);
  ok('the admin CAN ban an email', await put('banEmails/bad@school.test', BAN(0, {email:'bad@school.test'}), ADM, ['at']) == 200);
  // --- 3. who can read bans
  ok('the banned player can read their OWN ban record', await get('bans/bad1', BAD) == 200);
  ok('another player can NOT read it', await get('bans/bad1', GOOD) == 403);
  ok('nobody signed out can read it', await get('bans/bad1') == 403);
  ok('a player can NOT list all bans', (await fetch(DOCS + '/bans', {headers:hdr(GOOD)})).status == 403);
  ok('the admin can list all bans', (await fetch(DOCS + '/bans', {headers:hdr(ADM)})).status == 200);
  ok('a player can NOT delete (lift) a ban, not even their own', await del('bans/bad1', BAD) == 403 && await del('bans/bad1', GOOD) == 403);
  ok('the email ban is readable only by an account with that verified email', await get('banEmails/bad@school.test', ALT) == 200 && await get('banEmails/bad@school.test', GOOD) == 403 && await get('banEmails/bad@school.test', ALTU) == 403);
  // --- 4. a banned uid can't write anywhere
  let leaks = []; for (const [p, b, tm, n] of WRITES('bad1')) { const s = await put(p, b, BAD, tm); if (s != 403) leaks.push([n, s]); }
  ok('a BANNED player can not write ANY kind of record (' + WRITES('x').length + ' kinds tried)', leaks.length == 0, leaks);
  ok('…can not take an event code or post an event score', await put('eventCodes/CODE2', {left:4, who:['bad1'], t1:0}, BAD) == 403 && await put('eventPlay/ev1_bad1', {e:'ev1', uid:'bad1', u:'Namebad1', v:5}, BAD, ['at']) == 403);
  ok('…can not send chat', await put('boards/_chat/scores/c1', {uid:'bad1', u:'Namebad1', t:'hello'}, BAD, ['at']) == 403);
  ok('…can not bid on a town lot, change or delete their business, or delete their username / presence', await put('bizLots/lot1', {owner:'bad1', bid:9}, BAD, ['at']) == 403 && await put('biz/bad1', {name:'New Name', credit:500, value:10, cash:10}, BAD) == 403 && await del('biz/bad1', BAD) == 403 && await del('usernames/namebad1', BAD) == 403 && await del('presence/bad1', BAD) == 403);
  { const a = await get('profiles/bad1', BAD), b2 = await get('boards/_chat/scores/none', BAD); ok('…can not load their save or read the chat', a == 403 && b2 == 403, [a, b2]); }
  // --- 5. the email ban catches a new account with the same (verified) email
  leaks = []; for (const [p, b, tm, n] of WRITES('alt9').slice(0, 5)) { const s = await put(p, b, ALT, tm); if (s != 403) leaks.push([n, s]); }
  ok('a NEW account with the banned email is banned too', leaks.length == 0, leaks);
  // --- 6. temporary bans end on time
  ok('the admin can ban for a short time', await put('bans/tmp1', BAN(Date.now() + 2500), ADM, ['at']) == 200);
  ok('during a temporary ban: no writes', await put('profiles/tmp1', {data:'{}'}, TMP) == 403);
  await sleep(2800); ok('when the time is up the same player can write again (no unban needed)', await put('profiles/tmp1', {data:'{}'}, TMP) == 200);
  // --- 7. unban
  ok('the admin can lift a ban (and the email ban)', await del('bans/bad1', ADM) == 200 && await del('banEmails/bad@school.test', ADM) == 200);
  ok('after the unban the player can write and read again', await put('profiles/bad1', {data:'{}'}, BAD) == 200 && await get('profiles/bad1', BAD) == 200);
  // --- 8. admin log
  ok('the admin can write the admin log; players can neither write nor read it', await put('adminLog/l1', {by:'uidJ', what:'ban', who:'bad1', why:'Being unkind in chat'}, ADM, ['at']) == 200 && await put('adminLog/l2', {by:'good1', what:'ban'}, GOOD, ['at']) == 403 && await get('adminLog/l1', GOOD) == 403 && await get('adminLog/l1', ADM) == 200);
  ok('admin log rows can not be edited or deleted, even by the admin', await put('adminLog/l1', {by:'uidJ', what:'nothing happened'}, ADM, ['at']) == 403 && await del('adminLog/l1', ADM) == 403);
  // --- 9. the admin is never blocked, even if a ban record is forced in from outside the rules
  await put('bans/uidJ', {until:0, reason:'forced', by:'x'}, OWNER); await put('banEmails/jonah@wilderland.academy', {until:0, reason:'forced', by:'x'}, OWNER);
  ok('even with a ban record forced into the database, the admin account still works', await put('profiles/uidJ', {data:'{}'}, ADM) == 200 && await put('config/control', {chatOff:false}, ADM) == 200);
  console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
