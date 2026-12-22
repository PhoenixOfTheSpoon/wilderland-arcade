// Wilderland Arcade · FISHING HOLE painted fish (fish-art.js, 39t), from Jonah's FishZIP / Wilderland-Giant-V2 pack. LOOK ONLY: no size, price, depth or catch changes.
// art/fish/<water>.webp: 96 px cells, 8 across, in the order of IDS. A sheet is fetched the first time one of its fish is drawn; until then (or if it fails)
// draw() returns false and games-more2.js draws the fish by code. ONE still picture per fish: the swimming is done here by bending it (thin upright slices, the
// tail moves most), so eight frames of 280 fish never have to sit in a Chromebook's memory.
// NOT USED from the pack, the code drawings are better: birds (every one became the same round bird), skeleton fish, whales and narwhals, flatfish, ghost fish, the rainbow FISH!!
(function () {
  'use strict';
  const C = 96, IDS = {
    lake:'minnow perch sunfish trout bluegill bass catfish pike walleye salmon muskie sturgeon lmin gcarp gleel koi gulper moonp shpike serpent ccarp acat gar drift ssturg legend skoi lake-godly lake-dang secret-lake',
    isle:'isle-0-0 isle-0-1 isle-0-2 isle-0-3 isle-1-0 isle-1-1 isle-1-2 isle-1-3 isle-2-1 isle-2-2 isle-2-3 isle-3-0 isle-3-1 isle-3-2 isle-3-3 isle-4-0 isle-4-1 isle-4-2 isle-5-0 isle-5-1 isle-5-2 isle-5-3 isle-6-1 isle-6-2 isle-6-3 isle-7-1 isle-dang',
    coast:'coast-0-0 coast-0-1 coast-0-2 coast-0-3 coast-1-0 coast-1-1 coast-1-2 coast-1-3 coast-2-0 coast-2-1 coast-2-2 coast-2-3 coast-3-0 coast-3-1 coast-3-2 coast-3-3 coast-4-0 coast-4-1 coast-4-2 coast-4-3 coast-5-0 coast-5-1 coast-5-2 coast-5-3 coast-6-0 coast-6-1 coast-6-2 coast-6-3 coast-7-0 coast-7-1 coast-7-2 coast-godly coast-dang secret-coast',
    vent:'vent-0-0 vent-0-1 vent-0-2 vent-0-3 vent-1-0 vent-1-1 vent-1-2 vent-1-3 vent-2-0 vent-2-1 vent-2-2 vent-2-3 vent-3-0 vent-3-1 vent-3-2 vent-3-3 vent-4-0 vent-4-1 vent-4-2 vent-4-3 vent-5-0 vent-5-1 vent-5-2 vent-5-3 vent-6-0 vent-6-1 vent-6-2 vent-6-3 vent-7-0 vent-7-1 vent-godly vent-dang secret-vent',
    star:'star-0-0 star-0-1 star-0-2 star-0-3 star-1-0 star-1-1 star-1-2 star-1-3 star-2-0 star-2-1 star-2-2 star-2-3 star-3-0 star-3-1 star-3-2 star-3-3 star-4-0 star-4-1 star-4-2 star-5-0 star-5-1 star-5-2 star-5-3 star-6-0 star-6-1 star-6-2 star-7-1 star-7-2 star-7-3 star-godly secret-star',
    fwish:'fwish-0-0 fwish-0-1 fwish-0-2 fwish-0-3 fwish-1-0 fwish-1-1 fwish-1-2 fwish-1-3 fwish-2-0 fwish-2-1 fwish-2-2 fwish-2-3 fwish-3-0 fwish-3-1 fwish-3-2 fwish-3-3 fwish-4-0 fwish-4-1 fwish-4-2 fwish-4-3 fwish-5-0 fwish-5-1 fwish-5-2 fwish-5-3 fwish-6-0 fwish-6-2 fwish-6-3 fwish-7-0 fwish-7-1 fwish-7-3 fwish-godly fwish-dang secret-fwish',
    deep:'deep-0 deep-1 deep-2 deep-3 deep-4 deep-5 deep-7 deep-8 deep-10 deep-11 deep-12 deep-13 deep-14 deep-15 deep-16 deep-17 deep-18 deep-19 deep-20 deep-21 deep-23 deep-24 deep-26 deep-27 deep-28 deep-29 deep-30 deep-31 deep-32 deep-33 deep-34 deep-36 deep-37 deep-38 deep-39 deep-40 deep-41 deep-42 deep-43 deep-44',
    any:'boot chest',
    sky:'sky-1-0 sky-1-1 sky-1-3 sky-2-1 sky-2-3 sky-3-1 sky-4-1 sky-4-2 sky-5-0 sky-5-2 sky-6-0 sky-6-1 sky-6-3 sky-7-1 sky-7-2 sky-8-1 sky-8-2 sky-9-1 sky-9-3 sky-10-1 sky-11-1 sky-11-2 sky-11-3 sky-12-1 sky-13-1 sky-13-3 sky-14-1 sky-14-3'}, AT = {}, SH = {}, icon = {};
  for (const w in IDS) IDS[w].split(' ').forEach((k, i) => { AT[k] = [w, i % 8*C, (i >> 3)*C]; });
  const STILL = {turtle:1, octo:1, crab:1, star:1, puffer:1, squid:1, seahorse:1, shrimp:1};
  const sheet = w => { let q = SH[w]; if (!q) { q = SH[w] = {im:new Image(), ok:0}; q.im.onload = () => { q.ok = 1; }; q.im.onerror = () => { q.bad = 1; }; q.im.src = 'art/fish/' + w + '.webp?v=' + (window.WL_BUILD || ''); } return q; };
  const gold = q => { if (q.gold) return q.gold; const c = document.createElement('canvas'); c.width = q.im.naturalWidth; c.height = q.im.naturalHeight; const g = c.getContext('2d'); g.drawImage(q.im, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = '#FFC400'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(q.im, 0, 0); return q.gold = c; };
  const has = f => !!(f && AT[f.k]), ready = f => { const a = f && AT[f.k]; return !!(a && sheet(a[0]).ok); };
  // draws fish f round 0,0 facing right; s = the game's size of the fish (its body is about 2.4 s long)
  const draw = (g, f, s, ph, isGold, simple, t) => { const a = f && AT[f.k]; if (!a) return false; const q = sheet(a[0]); if (!q.ok) return false; const im = isGold ? gold(q) : q.im, d = s*3, h = d/2, sh = f.look && f.look.shape;
    if (simple || g.shadowBlur > 0 || STILL[sh] || !sh) { const b = sh ? 1 + .04*Math.sin(t*3 + ph) : 1; g.drawImage(im, a[1], a[2], C, C, -h, -h*b, d, d*b); return true; }
    const n = 8, w = C/n, long = sh == 'eel' || sh == 'dragon'; for (let k = 0; k < n; k++) { const tail = 1 - (k + .5)/n, y = Math.sin(t*(long ? 5 : 8) + ph + k*(long ? .8 : .5))*d*(long ? .035 : .06*tail*tail); g.drawImage(im, a[1] + k*w, a[2], w, C, -h + k*d/n, -h + y, d/n + .6, d); } return true; };
  window.WLFish = {draw, has, ready, AT, sheet, icon, ask:w => IDS[w] && sheet(w), waters:Object.keys(IDS)};
})();
