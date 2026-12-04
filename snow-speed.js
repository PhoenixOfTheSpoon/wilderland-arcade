// Wilderland Arcade · Snow Kingdom · SPEED SLIDER (snow-speed.js, build 24x). Jonah: "add a speed slider in the screen in snowball kingdom".
// A small slider at the bottom left of the Kingdom screen: 0.5x to 2x, in steps of 0.1. It sets how fast the KINGDOM runs, whatever arcade speed
// (Slow / Normal / Fast / Turbo) you picked; other games are untouched. Saved on this device ('wl-king-speed'); first time it starts at your arcade speed.
// How: snow-world.js calls A.snowSpeedTick() every frame; arcade-core.js A.loop multiplies by A.gameSpeed. When the Kingdom stops ticking, A.gameSpeed goes back to 1.
// The Snow Kingdom gives no speed ticket bonus (it is not in TIX_SPEED_GAMES), so this changes no payout.
(() => {
  const A = window.Arcade = window.Arcade || {}; let box = null, inp = null, lab = null, last = 0, val = null;
  const read = () => { let v = NaN; try { v = parseFloat(localStorage.getItem('wl-king-speed')); } catch (e) {} return v >= .5 && v <= 2 ? v : null; };
  const apply = () => { const base = A.speed || 1; A.gameSpeed = val / base; if (lab) lab.textContent = 'Speed ' + val.toFixed(1) + 'x'; if (inp && +inp.value != val) inp.value = val; };
  const make = () => { box = document.createElement('div'); Object.assign(box.style, {position:'fixed', left:'8px', bottom:'8px', zIndex:'460', display:'flex', alignItems:'center', gap:'6px', background:'rgba(20,32,74,.78)', color:'#fff', borderRadius:'999px', padding:'4px 10px', fontFamily:A.font || 'system-ui,sans-serif', fontWeight:'800', fontSize:'11px', userSelect:'none', WebkitUserSelect:'none', touchAction:'none'});
    lab = document.createElement('span'); lab.style.minWidth = '62px'; inp = document.createElement('input'); inp.type = 'range'; inp.min = '0.5'; inp.max = '2'; inp.step = '0.1'; inp.setAttribute('aria-label', 'Snow Kingdom speed'); Object.assign(inp.style, {width:'110px', margin:'0', accentColor:'#F9BF01'});
    inp.oninput = () => { val = Math.round(+inp.value*10)/10; try { localStorage.setItem('wl-king-speed', String(val)); } catch (e) {} apply(); };
    ['keydown', 'keyup'].forEach(k => inp.addEventListener(k, e => { if (!/^Arrow|^Home$|^End$/.test(e.key)) return; e.stopPropagation(); }));   // arrows move the slider when it has focus, not the hero
    inp.addEventListener('pointerup', () => inp.blur()); inp.addEventListener('change', () => inp.blur());   // give the keyboard back to the game
    box.append(lab, inp); document.body.appendChild(box); };
  A.snowSpeedTick = () => { last = performance.now(); if (val == null) val = read() || Math.max(.5, Math.min(2, Math.round((A.speed || 1)*10)/10)); if (!box) { make(); inp.value = val; } apply(); };
  setInterval(() => { if (box && performance.now() - last > 700) { box.remove(); box = inp = lab = null; A.gameSpeed = 1; } }, 350);
  A.snowSpeed = {get:() => val, set:v => { val = Math.max(.5, Math.min(2, Math.round(v*10)/10)); try { localStorage.setItem('wl-king-speed', String(val)); } catch (e) {} apply(); }, on:() => !!box};
})();
