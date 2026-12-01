// GHOST PLAYERS · database.rules.json tested against the Realtime Database EMULATOR (never the live project).
// Start the emulator first (jar from firebase-tools; kept outside the repo):  java -jar firebase-database-emulator.jar --host 127.0.0.1 --port 9000
// Run: node dev-tests/ghost-rules.js
const fs = require('fs'), path = require('path'), H = 'http://127.0.0.1:9000', NS = 'wl-ghost-test-' + Date.now();
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const tok = (uid, email, provider) => b64({alg:'none', typ:'JWT'}) + '.' + b64({sub:uid, user_id:uid, iss:'https://securetoken.google.com/arcade-14b1a', aud:'arcade-14b1a', iat:Math.floor(Date.now()/1000), exp:Math.floor(Date.now()/1000) + 3600, auth_time:Math.floor(Date.now()/1000), email, email_verified:!!email, firebase:{sign_in_provider:provider || 'password', identities:{}}}) + '.';
const req = async (m, p, body, t) => { const R = await req0(m, p, body, t); return R == 403 ? 401 : R; };   // the emulator answers 401 or 403 for "permission denied"; treat both the same
const req0 = async (m, p, body, t) => { const r = await fetch(H + '/' + p + '.json?ns=' + NS + (t ? '&auth=' + t : ''), {method:m, body:body === undefined ? undefined : JSON.stringify(body)}); return r.status; };
const sleep = ms => new Promise(r => setTimeout(r, ms)), TS = {'.sv':'timestamp'};
let pass = 0, fail = 0; const ok = (n, c) => { if (c) pass++; else { fail++; } console.log((c ? 'PASS ' : 'FAIL ') + n); };
(async () => {
  try { await fetch(H + '/.json?ns=' + NS, {headers:{Authorization:'Bearer owner'}}); } catch (e) { console.log('SKIP: the Realtime Database emulator is not running on 127.0.0.1:9000'); process.exit(2); }
  const rules = fs.readFileSync(path.join(__dirname, '..', 'database.rules.json'), 'utf8'); const pr = await fetch(H + '/.settings/rules.json?ns=' + NS, {method:'PUT', headers:{Authorization:'Bearer owner'}, body:rules}); ok('the emulator accepts database.rules.json', pr.status == 200);
  const A = tok('uidA'), B = tok('uidB'), ADM = tok('uidJ', 'jonah@wilderland.academy', 'google.com'), FAKE = tok('uidF', 'jonah@wilderland.academy', 'password'), G = {u:'Maya_K', x:100, y:200, f:90, a:1, o:'guard', t:TS}, Z = 'ghosts/w_0_1/', TH = {n:1, x:5, y:6, ang:45, sp:520, k:'snow', t:TS};
  ok('not signed in: cannot read ghosts', await req('GET', 'ghosts/w_0_1') == 401);
  ok('signed in: can read a zone', await req('GET', 'ghosts/w_0_1', undefined, A) == 200);
  ok('cannot read the whole database', await req('GET', '', undefined, A) == 401);
  ok('you can write your OWN ghost', await req('PUT', Z + 'uidA', G, A) == 200);
  ok('you can NOT write someone else\'s ghost', await req('PUT', Z + 'uidA', G, B) == 401);
  ok('not signed in: cannot write', await req('PUT', Z + 'uidX', G) == 401);
  ok('too fast (straight away again) is refused', await req('PUT', Z + 'uidA', G, A) == 401);
  await sleep(170); ok('after 150 ms it is allowed again', await req('PUT', Z + 'uidA', {...G, x:101}, A) == 200);
  const bad = async (n, o, zone) => { await sleep(170); ok('refused: ' + n, await req('PUT', (zone || Z) + 'uidB', o, B) == 401); };
  await bad('an extra field', {...G, msg:'hello'}); await bad('a username longer than 16', {...G, u:'ABCDEFGHIJKLMNOPQ'}); await bad('a username with odd characters', {...G, u:'<b>hi</b>'}); await bad('x that is not a whole number', {...G, x:1.5}); await bad('x far out of range', {...G, x:9999999});
  await bad('facing out of range', {...G, f:400}); await bad('an unknown animation', {...G, a:9}); await bad('a made-up time', {...G, t:12345}); await bad('a missing field', {u:'B', x:1, y:1, t:TS}); await bad('text instead of a number', {...G, y:'12'}); await bad('a badly named zone', G, 'ghosts/Hello World/'); await bad('a zone with a long key', G, 'ghosts/r_' + 'a'.repeat(30) + '/');
  ok('a good write by B works (raid zone)', await req('PUT', 'ghosts/r_raid_frost/uidB', G, B) == 200);
  ok('the arcade floor zone works', (await sleep(170), await req('PUT', 'ghosts/floor/uidB', G, B)) == 200);
  ok('you can always remove your own ghost', await req('DELETE', Z + 'uidA', undefined, A) == 200);
  ok('you can NOT remove someone else\'s ghost', await req('DELETE', 'ghosts/floor/uidB', undefined, A) == 401);
  ok('ghost throw: your own works', await req('PUT', 'gthrow/w_0_1/uidA', TH, A) == 200);
  ok('ghost throw: too fast is refused', await req('PUT', 'gthrow/w_0_1/uidA', {...TH, n:2}, A) == 401);
  await sleep(220); ok('ghost throw: after 200 ms it works', await req('PUT', 'gthrow/w_0_1/uidA', {...TH, n:2, k:'boulder'}, A) == 200);
  await sleep(220); ok('ghost throw: an Arsenal type works', await req('PUT', 'gthrow/w_0_1/uidA', {...TH, n:3, k:'powder'}, A) == 200);
  await sleep(220); ok('ghost throw: an unknown snowball type is refused', await req('PUT', 'gthrow/w_0_1/uidA', {...TH, n:4, k:'nuke9000'}, A) == 401);
  await sleep(220); ok('ghost throw: text smuggled in as the type is refused', await req('PUT', 'gthrow/w_0_1/uidA', {...TH, n:4, k:'hello there friend'}, A) == 401);
  await sleep(220); ok('ghost throw: someone else\'s is refused', await req('PUT', 'gthrow/w_0_1/uidA', {...TH, n:5}, B) == 401);
  ok('ghost throw: speed out of range is refused', await req('PUT', 'gthrow/w_0_1/uidB', {...TH, sp:99999}, B) == 401);
  ok('a player cannot hide someone', await req('PUT', 'ghostHide/uidA', true, B) == 401);
  ok('a password account using the admin email cannot hide someone', await req('PUT', 'ghostHide/uidA', true, FAKE) == 401);
  ok('the admin (Google sign-in) can hide a player', await req('PUT', 'ghostHide/uidA', true, ADM) == 200);
  await sleep(220); ok('a hidden player cannot broadcast', await req('PUT', Z + 'uidA', G, A) == 401);
  ok('a hidden player cannot throw ghost snowballs', await req('PUT', 'gthrow/w_0_1/uidA', {...TH, n:9}, A) == 401);
  ok('the admin can unhide', await req('DELETE', 'ghostHide/uidA', undefined, ADM) == 200);
  ok('after unhide they can broadcast again', await req('PUT', Z + 'uidA', G, A) == 200);
  ok('a player cannot use the kill switch', await req('PUT', 'ghostCtl/off', true, A) == 401);
  ok('the admin can use the kill switch', await req('PUT', 'ghostCtl/off', true, ADM) == 200);
  await sleep(220); ok('kill switch on: nobody can broadcast', await req('PUT', Z + 'uidA', {...G, x:5}, A) == 401);
  ok('kill switch on: you can still remove yourself', await req('DELETE', Z + 'uidA', undefined, A) == 200);
  ok('the admin can turn ghosts back on', await req('PUT', 'ghostCtl/off', false, ADM) == 200);
  ok('everything else is denied (a made-up path)', await req('PUT', 'chat/uidA', {m:'hi'}, A) == 401);
  ok('even the admin cannot write a made-up path', await req('PUT', 'anything', 1, ADM) == 401);
  console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
