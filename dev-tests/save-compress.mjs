// 32c: cloud saves are gzip-compressed; run: node dev-tests/save-compress.mjs firebase-sync.js
import fs from 'fs';
const src = fs.readFileSync(process.argv[2], 'utf8');
const helpers = src.slice(src.indexOf('const b64 ='), src.indexOf('const firebaseConfig'));
const {zip, unz} = new Function(helpers + '; return {zip, unz};')();
// a big realistic-ish save: Cog factory grid + many items
const cog = {v:1, b:{}, items:[]}; for (let i = 0; i < 12000; i++) cog.b[(i%200)+','+(i/200|0)] = {k:['belt','gatherer','smelter','chest'][i%4], d:i%4, inv:{iron:i%50, coal:i%7}, rr:i%3, sv:3};
const P = {tickets:1.7976931348623157e308, lifeTix:1.7976931348623157e308, ach:Array.from({length:900},(_, i)=>'ach_'+i), gdata:{cog}};
const raw = JSON.stringify(P), z = await zip(raw), back = await unz(z);
console.log('raw', raw.length, 'zipped', z.length, 'ratio', (raw.length/z.length).toFixed(1), 'roundtrip', back === raw, 'small-untouched', (await zip('{"a":1}')) === '{"a":1}', 'plain-passthrough', (await unz('{"x":2}')) === '{"x":2}');
