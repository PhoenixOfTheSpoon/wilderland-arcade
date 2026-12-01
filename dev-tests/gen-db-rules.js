// Builds database.rules.json (Realtime Database rules for GHOST PLAYERS) so the list of snowball types always matches the game.
// Run: node dev-tests/gen-db-rules.js      (writes ../database.rules.json; it is NEVER deployed by this script)
// !!! These rules are NOT live. Jonah publishes them himself, and only after his helper chat has reviewed them. !!!
const fs = require('fs'), path = require('path'); global.window = {}; require('../snow-arsenal-data.js');
const kinds = ['snow', 'shard', 'slush', 'sparkle', 'boulder', 'bomb', 'stick'].concat(window.Arcade.snowBallData.T.map(r => r[0])).filter((k, i, a) => a.indexOf(k) == i);
const int = (lo, hi) => `newData.isNumber() && newData.val() % 1 === 0 && newData.val() >= ${lo} && newData.val() <= ${hi}`;
const ZONE = "$zone.matches(/^(floor|w_-?[0-9]{1,3}_-?[0-9]{1,3}|r_[a-z0-9_]{1,24})$/)";
const ADMIN = "auth != null && auth.token.email === 'jonah@wilderland.academy' && auth.token.email_verified === true && auth.token.firebase.sign_in_provider === 'google.com'";
// a write is allowed when: it is your own node, the zone name is well formed, and EITHER you are removing it OR (ghosts are not switched off, you are not hidden, and your last write was at least MS ago)
const own = ms => `auth != null && auth.uid === $uid && ${ZONE} && (!newData.exists() || (root.child('ghostCtl/off').val() !== true && !root.child('ghostHide/' + $uid).exists() && (!data.exists() || now - data.child('t').val() >= ${ms})))`;
const rules = {rules:{
  ".read":false, ".write":false,
  ghosts:{$zone:{".read":"auth != null", $uid:{".write":own(150), ".validate":"newData.hasChildren(['u', 'x', 'y', 'f', 'a', 't'])",
    u:{".validate":"newData.isString() && newData.val().length >= 1 && newData.val().length <= 16 && newData.val().matches(/^[A-Za-z0-9_ .-]+$/)"},
    x:{".validate":int(-200000, 200000)}, y:{".validate":int(-200000, 200000)}, f:{".validate":int(0, 360)}, a:{".validate":int(0, 5)},
    o:{".validate":"newData.isString() && newData.val().length <= 24 && newData.val().matches(/^[a-z0-9_:.-]*$/)"},
    t:{".validate":"newData.val() === now"}, $other:{".validate":false}}}},
  gthrow:{$zone:{".read":"auth != null", $uid:{".write":own(200), ".validate":"newData.hasChildren(['n', 'x', 'y', 'ang', 'sp', 'k', 't'])",
    n:{".validate":int(0, 100000000)}, x:{".validate":int(-200000, 200000)}, y:{".validate":int(-200000, 200000)}, ang:{".validate":int(0, 360)}, sp:{".validate":int(0, 2000)},
    k:{".validate":"newData.isString() && newData.val().matches(/^(" + kinds.join('|') + ")$/)"},
    t:{".validate":"newData.val() === now"}, $other:{".validate":false}}}},
  ghostHide:{".read":"auth != null", $uid:{".write":ADMIN, ".validate":"newData.val() === true"}},
  ghostCtl:{".read":"auth != null", off:{".write":ADMIN, ".validate":"newData.isBoolean()"}, $other:{".validate":false}}
}};
fs.writeFileSync(path.join(__dirname, '..', 'database.rules.json'), JSON.stringify(rules, null, 1) + '\n'); console.log('database.rules.json written ·', kinds.length, 'snowball types');
