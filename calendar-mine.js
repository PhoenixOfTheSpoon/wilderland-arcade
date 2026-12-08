// Wilderland Calendar · MY EVENTS (calendar-mine.js, build 26b). Jonah: "make calender work like a normal calender because it has preset stuff on there
// make it work with saves like an actual calender". The school's events still come from calendar-events.json. This adds YOUR OWN events: add, see, delete.
// They are saved in this browser AND in your account (the profile's gdata.cal), so they follow you to another computer. Only you can see them: they are never
// put in the shared file, the leaderboards or chat. A title is at most 60 letters. Hooks in calendar.js are marked "26b".
(() => {
  'use strict';
  const M = window.WLCalMine = {}, KEY = 'wl-cal-mine';
  let api = null, list = null, open = false, armed = '';
  const read = () => { if (list) return list; let acct = [], loc = []; try { acct = (api && api.mine && api.mine.get()) || []; } catch (e) {} try { loc = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { loc = []; }
    const by = {}; for (const e of [].concat(Array.isArray(loc) ? loc : [], Array.isArray(acct) ? acct : [])) if (e && e.id && e.title && /^\d{4}-\d\d-\d\d$/.test(e.start || '')) by[e.id] = e;   // the two copies are joined: nothing is lost on either computer
    const gone = new Set((() => { try { return JSON.parse(localStorage.getItem(KEY + ':gone') || '[]'); } catch (e) { return []; } })()); list = Object.values(by).filter(e => !gone.has(e.id)).sort((a, b) => a.start < b.start ? -1 : 1); return list; };
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {} try { api && api.mine && api.mine.set(list); } catch (e) {} };
  M.events = () => read().map(e => ({id:e.id, title:e.title, start:e.start, time:e.time || '', category:'mine', description:'Your own event. Only you can see it.', repeat:e.rep ? (e.rep == 'yearly' ? {freq:'monthly', interval:12} : {freq:e.rep}) : null}));   // the calendar has no 'yearly': every 12 months is the same thing
  M.add = (title, start, time, rep) => { title = String(title || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (!title || !/^\d{4}-\d\d-\d\d$/.test(start || '')) return false; read().push({id:'me-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title, start, time:/^\d\d:\d\d$/.test(time || '') ? time : '', rep:['daily', 'weekly', 'monthly', 'yearly'].includes(rep) ? rep : ''}); list.sort((a, b) => a.start < b.start ? -1 : 1); write(); return true; };
  M.remove = id => { read(); list = list.filter(e => e.id != id); try { const g = JSON.parse(localStorage.getItem(KEY + ':gone') || '[]'); g.push(id); localStorage.setItem(KEY + ':gone', JSON.stringify(g.slice(-200))); } catch (e) {} write(); };
  M.reset = () => { list = null; };
  const E = (tag, props, ...kids) => { const e = document.createElement(tag); for (const k in (props || {})) { if (k == 'style') Object.assign(e.style, props.style); else if (k == 'cls') e.className = props.cls; else if (k.startsWith('on')) e[k] = props[k]; else if (props[k] != null) e.setAttribute(k, props[k]); } kids.flat().forEach(c => { if (c != null) e.append(c); }); return e; };
  // the card under the Today card: a button, the form, and the list of your own events
  M.panel = (a, render, cur) => { if (a) api = a; list = null; const L = read(), box = E('div', {cls:'wlc-card wlc-noprint wlc-mine', style:{marginBottom:'12px', border:'2px solid #015640'}});
    box.append(E('div', {cls:'wlc-k'}, 'MY EVENTS · only you can see these'));
    if (!open) box.append(E('button', {cls:'wlc-btn', onclick:() => { open = true; render(); }}, '+ Add my own event'));
    else { const ti = E('input', {cls:'wlc-in wlc-mine-title', type:'text', maxlength:'60', placeholder:'What is it? (60 letters at most)', style:{flex:'2 1 200px'}}), da = E('input', {cls:'wlc-in wlc-mine-date', type:'date', value:cur, style:{flex:'1 1 130px'}}), tm = E('input', {cls:'wlc-in wlc-mine-time', type:'time', style:{flex:'1 1 100px'}}),
        rp = E('select', {cls:'wlc-in wlc-mine-rep', style:{flex:'1 1 130px'}}, ...[['', 'Does not repeat'], ['weekly', 'Every week'], ['monthly', 'Every month'], ['yearly', 'Every year']].map(o => E('option', {value:o[0]}, o[1])));
      box.append(E('div', {style:{display:'flex', gap:'8px', flexWrap:'wrap', marginBottom:'8px'}}, ti, da, tm, rp), E('div', {style:{display:'flex', gap:'8px', flexWrap:'wrap'}},
        E('button', {cls:'wlc-btn gold wlc-mine-save', onclick:() => { if (M.add(ti.value, da.value, tm.value, rp.value)) { open = false; api && api.toast && api.toast('SAVED TO YOUR CALENDAR'); render(); } else { ti.style.borderColor = '#FF4539'; ti.focus(); } }}, 'Save'), E('button', {cls:'wlc-btn alt', onclick:() => { open = false; render(); }}, 'Cancel'))); }
    if (L.length) { const tl = E('div', {style:{marginTop:'10px', maxHeight:'180px', overflow:'auto', border:'1px solid #ece8d6', borderRadius:'12px'}});
      L.forEach(ev => tl.append(E('div', {style:{display:'flex', gap:'8px', alignItems:'center', padding:'6px 10px', borderBottom:'1px solid #ece8d6', fontSize:'13px'}}, E('b', {style:{flex:'0 0 auto'}}, ev.start + (ev.time ? ' ' + ev.time : '')), E('span', {style:{flex:'1 1 auto', minWidth:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}, ev.title + (ev.rep ? ' · every ' + ({weekly:'week', monthly:'month', yearly:'year', daily:'day'})[ev.rep] : '')),
        E('button', {cls:'wlc-btn alt', style:{padding:'4px 10px', fontSize:'12px'}, onclick:() => { if (armed != ev.id) { armed = ev.id; render(); return; } armed = ''; M.remove(ev.id); render(); }}, armed == ev.id ? 'Tap again to delete' : 'Delete')))); box.append(tl); }
    else if (!open) box.append(E('div', {cls:'wlc-rs', style:{marginTop:'6px'}}, 'Add a birthday, a practice, a test, anything. It is saved with your account.'));
    return box; };
})();
