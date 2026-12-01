// ADMIN FIXES: who may queue an adjustment and who may write/read a receipt, tested against the Firestore EMULATOR with the repo's firestore.rules
// (the live rules are NOT changed by this build). Start it first:  java -jar cloud-firestore-emulator.jar --host=127.0.0.1 --port=8085
const fs = require('fs'), path = require('path'), H = 'http://127.0.0.1:8085', PR = 'wl-fix-' + Date.now(), DOCS = H + '/v1/projects/' + PR + '/databases/(default)/documents/';
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
const tok = (uid, email, provider) => b64({alg:'none', typ:'JWT'}) + '.' + b64({sub:uid, user_id:uid, iss:'https://securetoken.google.com/' + PR, aud:PR, iat:Math.floor(Date.now()/1000), exp:Math.floor(Date.now()/1000) + 3600, auth_time:Math.floor(Date.now()/1000), email, email_verified:!!email, firebase:{sign_in_provider:provider || 'password', identities:{}}}) + '.';
const val = v => typeof v == 'number' ? {integerValue:String(v)} : typeof v == 'boolean' ? {booleanValue:v} : typeof v == 'string' ? {stringValue:v} : Array.isArray(v) ? {arrayValue:{values:v.map(val)}} : {mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k, x]) => [k, val(x)]))}};
const req = async (m, p, body, t) => (await fetch(DOCS + p, {method:m, headers:{'Content-Type':'application/json', ...(t ? {Authorization:'Bearer ' + t} : {})}, body:body ? JSON.stringify({fields:Object.fromEntries(Object.entries(body).map(([k, x]) => [k, val(x)]))}) : undefined})).status;
let pass = 0, fail = 0; const ok = (n, c, v) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + v)); };
(async () => {
  let r; try { r = await fetch(H + '/emulator/v1/projects/' + PR + ':securityRules', {method:'PUT', body:JSON.stringify({rules:{files:[{name:'firestore.rules', content:fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8')}]}})}); } catch (e) { console.log('SKIP: the Firestore emulator is not running on 127.0.0.1:8085'); process.exit(2); }
  ok('the emulator loads firestore.rules', r.status == 200, r.status);
  const KID = tok('kid1'), KID2 = tok('kid2'), ADM = tok('uidJ', 'jonah@wilderland.academy', 'google.com'), FAKE = tok('uidF', 'jonah@wilderland.academy', 'password'), ADJ = {adj:{kid1:[{id:1, rbMin:999, starsMin:999999}]}};
  let s = await req('PATCH', 'config/control', ADJ, KID); ok('a player can NOT queue an adjustment (not for themselves either)', s == 403, s);
  s = await req('PATCH', 'config/control', ADJ); ok('someone not signed in can NOT queue an adjustment', s == 403, s);
  s = await req('PATCH', 'config/control', ADJ, FAKE); ok('a password account using the admin email can NOT queue an adjustment', s == 403, s);
  s = await req('PATCH', 'config/control', {adj:{kid1:[{id:1, restore:1}]}}, ADM); ok('the admin (Google sign-in) CAN queue "restore best save"', s == 200, s);
  s = await req('GET', 'config/control', null, KID); ok('the player\'s game can read the queue (that is how it applies it)', s == 200, s);
  s = await req('PATCH', 'boards/_activity/scores/r1', {uid:'kid1', u:'W01ST', k:'admin', t:'admin restore: rebirths 2 → 15, stars 25 → 4,073', r:15, s:0}, KID); ok('the player\'s game can write its own receipt', s == 200, s);
  s = await req('PATCH', 'boards/_activity/scores/r2', {uid:'kid1', u:'W01ST', k:'admin', t:'fake receipt', r:15, s:0}, KID2); ok('nobody can write a receipt in another player\'s name', s == 403, s);
  s = await req('GET', 'boards/_activity/scores/r1', null, KID2); ok('other players can NOT read receipts', s == 403, s);
  s = await req('GET', 'boards/_activity/scores/r1', null, ADM); ok('the admin can read the receipt', s == 200, s);
  s = await req('PATCH', 'profiles/kid1', {data:'{}'}, ADM); ok('(why the fix runs in the player\'s game) the admin can NOT write a player\'s profile', s == 403, s);
  s = await req('GET', 'profiles/kid1', null, ADM); ok('…and can NOT read it', s == 403, s);
  console.log('\n' + pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
})();
