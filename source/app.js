{
const E = window.VSTUDIO, D = window.VDRAW, X = window.VTEXT, LG = window.VLOGO, $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STEPS = [['pattern', 'Pattern'], ['format', 'Format'], ['logo', 'Logo']], FIELDS = [['head', 'Heading', 2, 60], ['hl', 'Highlight', 1, 40], ['body', 'Text', 2, 140], ['btn', 'Button', 1, 20], ['web', 'Web address', 1, 40]];
const HINTS = { hl: 'Words from the heading', body: 'Optional', btn: 'Optional', web: 'Optional' };
const KEYS = ['arr', 'hold', 'slot', 'form', 'seed', 'size', 'bands', 'gap', 'turn', 'fh', 'fv', 'pal', 'tone', 'img', 'ratio', 'psize', 'hy', 'bg', 'logo', 'scheme', 'head', 'hl', 'body', 'btn', 'web', 'photoId', 'pz', 'px', 'py'];
const START = { ...Object.fromEntries(KEYS.filter(k => k in E.DEF).map(k => [k, E.DEF[k]])), photoId: '', pz: 1, px: 0, py: 0 };
const NUM = { slot: [0, 9], seed: [0, 99999], size: [0, 200], bands: [2, 5], gap: [0, 100], turn: [0, 345], psize: [.5, 2], hy: [0, 1], pz: [1, 3], px: [-1, 1], py: [-1, 1] };
const ONE = { arr: E.ARRS.map(a => a[0]), hold: E.HOLDS.map(h => h[0]), form: E.FORMS.map(f => f[0]), pal: ['purple', 'blue'], tone: ['light', 'soft', 'mid', 'dark'], ratio: Object.keys(E.RATIOS), logo: ['', ...E.LOGOS.map(l => l[0])], scheme: ['auto', ...Object.keys(E.SCHEMES)], bg: ['', 'photo', ...new Set([...E.TONES.purple.light, ...E.TONES.blue.light])] };
/* a saved file only carries choices, and every one is checked */
function clean(o) {
  const s = { ...START }; if (!o || typeof o !== 'object') return s;
  /* designs from the first version named one layout; it becomes an arrangement and a place for the words */
  if (o.layout && !o.arr) { const on = o.layout !== 'band' && o.layout !== 'frame'; o = { ...o, arr: on ? o.layout : 'rhythm', hold: on ? 'on' : o.layout, scheme: 'auto', psize: 1, seed: 0, bands: 3, size: Math.min(o.size ?? 50, 60), web: '', bg: o.layout === 'band' && o.img && !o.bg ? 'photo' : o.bg }; }
  for (const k in NUM) if (Number.isFinite(o[k])) s[k] = Math.max(NUM[k][0], Math.min(NUM[k][1], o[k]));
  for (const k in ONE) if (ONE[k].includes(o[k])) s[k] = o[k];
  for (const k of ['fh', 'fv', 'img']) if (typeof o[k] === 'boolean') s[k] = o[k];
  for (const k of ['head', 'hl', 'body', 'btn', 'web']) if (typeof o[k] === 'string') s[k] = o[k].slice(0, 600);
  if (/^p[a-z0-9]{1,24}$/.test(o.photoId || '')) s.photoId = o.photoId; return s;
}
const newId = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);

/* ---------- saving: choices in localStorage, photos in IndexedDB ---------- */
const STORE = 'vaagdevi-studio-2'; let lib = { cur: '', list: [] }, storeOK = true;
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(lib)); } catch (e) { if (storeOK) toast('This browser isn’t saving your work. Use Save a copy in My designs.'); storeOK = false; } };
const idb = new Promise(ok => { try { const r = indexedDB.open('vaagdevi-studio', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch (e) { ok(null); } });
const photoDB = async (mode, f) => { const db = await idb; if (!db) return null; return new Promise(ok => { try { const q = f(db.transaction('photos', mode).objectStore('photos')); q.onsuccess = () => ok(q.result || true); q.onerror = () => ok(null); } catch (e) { ok(null); } }); };
const photos = {};
async function addPhoto(id, blob, keep) { const url = URL.createObjectURL(blob), el = new Image(); el.src = url; await el.decode(); photos[id] = { el, url, blob, w: el.naturalWidth, h: el.naturalHeight }; if (keep && !await photoDB('readwrite', s => s.put(blob, id))) toast('This photo is too large to keep after a refresh. Use Save a copy to keep it.'); return photos[id]; }
async function loadPhoto(id) { if (!id || photos[id]) return; const b = await photoDB('readonly', s => s.get(id)); if (b instanceof Blob) { try { await addPhoto(id, b); } catch (e) {} } }
async function shrink(file) { const url = URL.createObjectURL(file), el = new Image(); try { el.src = url; await el.decode(); const k = Math.min(1, 3000 / Math.max(el.naturalWidth, el.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(el.naturalWidth * k); c.height = Math.round(el.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(el, 0, 0, c.width, c.height); return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('empty')), 'image/jpeg', .92)); } finally { URL.revokeObjectURL(url); } }

/* ---------- state ---------- */
let step = 'pattern', past = [], future = [], lastKey = '', lastAt = 0, P = null;
const doc = () => lib.list.find(d => d.id === lib.cur), S = () => doc().s, photo = s => s.img && photos[s.photoId] || null, plain = () => step === 'pattern';
const full = s => ({ ...E.DEF, ...s });
const autoName = s => s.head.trim().split('\n')[0].slice(0, 40) || 'Untitled design';
const named = d => d.name || autoName(d.s);
function put(p, how) {
  const k = Object.keys(p).join(), t = Date.now(), run = how === 'live' && k === lastKey && t - lastAt < 900; lastKey = k; lastAt = t;
  if (!run) { past.push({ ...S() }); if (past.length > 80) past.shift(); future = []; }
  Object.assign(S(), p); doc().at = t; save(); how === 'live' ? live() : render();
}
function go(from, to) { const p = from.pop(); if (!p) return; to.push({ ...S() }); doc().s = p; lastKey = ''; save(); render(); }
function openDesign(id) { lib.cur = id; past = []; future = []; lastKey = ''; save(); render(); loadPhoto(S().photoId).then(render); }
function addDesign(s, name) { const d = { id: newId('d'), name: name || '', s: clean(s), at: Date.now() }; lib.list.unshift(d); openDesign(d.id); return d; }

/* ---------- drawing ---------- */
const pic = (s, isPlain, o) => { const Q = D.plan(full(s), isPlain); return `<span class="pic">${D.toSVG(Q, s, photo(s), { flat: true, ...o })}</span>`; };
function drawArt() {
  const s = S(); P = D.plan(full(s), plain()); $('art').innerHTML = D.toSVG(P, s, photo(s)); grip(s); fit();
  $('undo').disabled = !past.length; $('redo').disabled = !future.length; if (document.activeElement !== $('name')) $('name').value = named(doc());
}
/* the round handle on a band or frame: pull it to resize */
const gripAt = s => { const p = P.a.panel; return s.hold === 'band' ? [s.fh ? p.x : p.x + p.w, p.y] : [p.x + p.w, p.y + p.h]; };
function grip(s) { if (plain() || !P.a.panel || !E.PANEL(s.hold)) return; const [x, y] = gripAt(s), g = document.createElement('span'); g.className = 'grip'; g.title = 'Drag to resize'; g.style.cssText = `left:${x / P.a.W * 100}%;top:${y / P.a.H * 100}%;cursor:${s.hold === 'band' && !s.fh ? 'nesw' : 'nwse'}-resize`; $('art').append(g); }
function fit() { if (!P) return; const f = $('fit'), c = getComputedStyle(f), w = f.clientWidth - parseFloat(c.paddingLeft) * 2, h = f.clientHeight - 4, k = Math.min(w / P.a.W, h / P.a.H); $('art').style.width = Math.floor(P.a.W * k) + 'px'; $('art').style.height = Math.floor(P.a.H * k) + 'px'; }
const btn = (act, val, on, inner, cls = 'tile', extra = '') => `<button class="${cls}" data-a="${act}" data-v="${esc(val)}" aria-pressed="${!!on}" ${extra}>${inner}</button>`;
const slider = (k, label, min, max, st, v, shown) => `<label class="row"><span>${label}</span><input type="range" id="r-${k}" data-r="${k}" min="${min}" max="${max}" step="${st}" value="${v}"><output>${shown}</output></label>`;
const shown = (k, v) => k === 'turn' ? v + '°' : k === 'pz' || k === 'psize' || k === 'hy' ? Math.round(v * 100) + '%' : v;
const sizeChips = s => Object.entries(E.RATIOS).map(([q, r]) => btn('ratio', q, s.ratio === q, r[2], '')).join('');
const holdGroup = s => { if (!E.PANEL(s.hold)) return ''; const f = full(s), [lo, hi] = E.sizeRange(f), z = E.compose(f).z, on = s.bg === 'photo' && s.img && s.hold === 'band' ? 'photo' : E.solidOf(f);
  return `<div>${slider('psize', 'Size', lo.toFixed(2), Math.max(hi, lo + .01).toFixed(2), .01, z.toFixed(2), shown('psize', z))}${s.hold === 'band' ? slider('hy', 'Position', 0, 1, .01, s.hy, shown('hy', s.hy)) : ''}</div>
    <p class="small">${s.hold === 'band' ? 'On the design: pull the round handle to resize, or drag the band up and down.' : 'Or pull the round handle on the design.'}</p>
    <div class="bgs" role="group" aria-label="Behind it"><span>Behind it</span><div>${btn('bg', '', !on, 'Your pattern', 'word')}${s.img && s.hold === 'band' ? btn('bg', 'photo', on === 'photo', 'Photo', 'word') : ''}${E.BGS(f).map(c => btn('bg', c, on === c, '', 'dot', `style="--c:${c}" aria-label="Plain ${NAMES[c] || c}" title="Plain ${NAMES[c] || c}"`)).join('')}</div></div>`; };
const NAMES = { '#F6F2FC': 'off white', '#E0C4FF': 'lilac', '#BC83FB': 'light purple', '#8246E4': 'bright purple', '#551BB5': 'purple', '#1C1351': 'deep navy', '#F6FCFD': 'off white', '#C7ECFB': 'pale blue', '#8ACFEB': 'light blue', '#50B7E1': 'bright blue', '#1B80A9': 'blue' };
function panel() {
  const s = S(), C = E.TONES[s.pal][s.tone];
  if (step === 'pattern') return `<h1>Make a pattern</h1><div class="group"><div class="grid" style="--n:4">${E.ARRS.map(a => btn('arr', a[0], s.arr === a[0], pic({ ...s, arr: a[0], ratio: 'post', size: 50, gap: 45, bands: 3, turn: 0, seed: 0, form: 'stacked' }, true) + a[1], 'tile', `title="${a[2]}"`)).join('')}</div></div>
    <button class="btn" data-a="shuffle" style="min-height:48px">Shuffle</button>
    <div>${slider('size', 'Scale', 0, 200, 1, s.size, s.size)}${slider('turn', 'Turn', 0, 345, 15, s.turn, s.turn + '°')}${s.form === 'core' ? '' : slider('bands', 'Bands', 2, 5, 1, s.bands, s.bands)}${slider('gap', 'Spacing', 0, 100, 1, s.gap, s.gap)}</div>
    <div class="group"><h3>Form</h3><div class="chips">${E.FORMS.map(([q, n, t]) => btn('form', q, s.form === q, n, '', `title="${t}"`)).join('')}</div></div>
    <div class="group"><h3>Canvas</h3><div class="chips">${sizeChips(s)}</div></div>`;
  if (step === 'format') { const f = full(s), a = E.compose(f), n = s.img && s.hold !== 'frame' && s.bg !== 'photo' ? E.areas(f).length : 0, tight = s.hold === 'on' && a.moved;
    return `<h1>Place the words</h1><div class="group"><div class="grid" style="--n:3">${E.HOLDS.map(h => btn('hold', h[0], s.hold === h[0], pic({ ...s, hold: h[0], scheme: 'auto', bg: '', psize: 1 }) + h[1], 'tile')).join('')}</div><p class="small">${E.HOLDS.find(h => h[0] === s.hold)[2]}. Your pattern stays as you made it.</p>
      ${tight ? `<div class="issue" id="tight"><span>This pattern has no plain area big enough for these words, so they’re on a band. Fewer words, a bigger scale or fewer bands will open it up.</span><button class="btn" data-a="hold" data-v="band">Resize the band</button></div>` : ''}${holdGroup(s)}</div>
    <div class="group">${FIELDS.map(([k, n, rows, max]) => `<label class="f" id="f-${k}"><span><span>${n}</span><b></b></span><textarea id="t-${k}" data-t="${k}" data-m="${max}" rows="${rows}" spellcheck="true" placeholder="${HINTS[k] || ''}">${esc(s[k])}</textarea></label>`).join('')}</div>
    <div class="group"><h3>Photo</h3><div class="seg">${btn('img', '', !s.img, 'None', '')}${btn('img', '1', s.img, s.hold === 'frame' ? 'In the frame' : 'In the pattern', '')}</div>
    ${s.img ? `${photo(s) ? `<div class="two"><button class="btn" data-a="pick">Replace photo</button><button class="btn" data-a="unphoto">Remove</button></div>${slider('pz', 'Zoom', 1, 3, .02, s.pz, shown('pz', s.pz))}<p class="small">Drag the photo on the design to position it.</p>` : '<button class="drop" data-a="pick">Upload photo</button><p class="small">Or drop a JPG, PNG or WebP on the design.</p>'}${n > 1 ? '<button class="btn" data-a="slot">Try another part of the pattern</button>' : ''}` : ''}</div>
    <div class="group"><h3>Canvas</h3><div class="chips">${sizeChips(s)}</div></div>`; }
  const ok = E.schemesFor(full(s)), sc = E.schemeOf(full(s)), V = E.VERSIONS[sc] || [], ver = E.versionOf(full(s), sc), L = E.LOGOS.find(l => l[0] === ver);
  return `<h1>Logo scheme</h1><div class="group">${ok.map((q, i) => btn('scheme', i ? q : 'auto', sc === q, pic({ ...s, logo: s.logo || 'lockup', scheme: q }) + `<span>${i ? '' : '<em>Recommended</em>'}<strong>${E.SCHEMES[q][0]}</strong><span class="small">${E.SCHEMES[q][1]}</span></span>`, 'scheme')).join('')}</div>
    ${V.length > 1 ? `<div class="group"><h3>Version</h3><div class="grid" style="--n:4">${V.map(q => { const g = LG[q]; return btn('logo', q, ver === q, `<svg viewBox="0 0 ${g.w} ${g.h}" aria-hidden="true"><path fill="${C[6]}" d="${g.d}"/></svg>`, 'ver', `style="background:${C[0]}" aria-label="${E.LOGOS.find(l => l[0] === q)[1]}"`); }).join('')}</div><p class="small">${L[1]}. ${L[4]}.</p></div>` : ''}
    <button class="btn" data-a="logo" data-v="${s.logo ? '' : 'lockup'}">${s.logo ? 'Remove logo' : 'Add the logo back'}</button>`;
}
function rail() {
  const s = S(), c = v => Math.max(8, Math.min(95, v)); $('railTitle').textContent = plain() ? 'More like this' : 'Other sizes';
  $('rail').innerHTML = plain() ? [1, 2, 3, 4, 5].map(i => { const v = { seed: (s.seed + i * 13) % 99999, size: Math.max(12, Math.min(200, s.size + [20, 45, 80, -18, 120][i - 1])), gap: c(s.gap + [-14, 12, 22, -20, 30][i - 1]), turn: (s.turn + [0, 0, 180, 0, 45][i - 1]) % 360 }; return btn('vary', JSON.stringify(v), false, pic({ ...s, ...v }, true), 'tile', `aria-label="Use variation ${i}"`); }).join('')
    : Object.entries(E.RATIOS).map(([q, r]) => btn('ratio', q, s.ratio === q, pic({ ...s, ratio: q }) + r[2], 'tile', `style="width:${Math.round(Math.min(118, 122 * r[0] / r[1]))}px"`)).join('');
}
function bar() {
  const s = S();
  $('bar').innerHTML = `<div>${btn('fh', '', s.fh, '<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M9 7v10H3zM15 7v10h6z"/></svg>Flip', '')}${btn('fv', '', s.fv, '<svg class="l" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18M7 9h10V3zM7 15h10v6z"/></svg>', '', 'aria-label="Flip upside down" title="Flip upside down"')}</div><i></i><div>${[['purple', 'Purple'], ['blue', 'Blue']].map(([q, n]) => btn('pal', q, s.pal === q, n, '')).join('')}</div><i></i><div>${[['light', 'Light'], ['soft', 'Soft'], ['mid', 'Bright'], ['dark', 'Deep']].map(([q, n]) => { const c = E.TONES[s.pal][q]; return btn('tone', q, s.tone === q, `<svg viewBox="0 0 30 30" aria-hidden="true"><path fill="${c[0]}" d="M0 0h30v30H0z"/>${[1, 2, 3].map(i => `<path fill="${c[i]}" d="M0 ${10 + i * 5}h30v5H0z"/>`).join('')}</svg>`, 'tone', `aria-label="${n} background" title="${n} background"`); }).join('')}</div>`;
}
const counts = () => FIELDS.forEach(([k, , , max]) => { const f = $('f-' + k); if (!f) return; const n = [...S()[k]].length; f.classList.toggle('over', n > max); f.querySelector('b').textContent = n > max ? (n - max) + ' over' : n + ' / ' + max; });
let shownStep = '';
function render() {
  const act = document.activeElement?.id, p = $('panel'), top = p.scrollTop; drawArt();
  $('steps').innerHTML = STEPS.map(([q, n], i) => `<button data-a="step" data-v="${q}" id="s-${q}" ${step === q ? 'aria-current="step"' : ''}>${i + 1}&nbsp; ${n}</button>`).join('');
  p.innerHTML = panel(); p.scrollTop = shownStep === step ? top : 0; shownStep = step; counts(); rail(); bar();
  $('next').textContent = plain() ? 'Use this pattern' : step === 'format' ? 'Next: logo scheme' : 'Export'; if (act && $(act) && document.activeElement !== $(act)) $(act).focus({ preventScroll: true });
}
/* while typing or sliding: redraw the design now and the small pictures when it settles */
let soon = 0; function live() { cancelAnimationFrame(live.f); live.f = requestAnimationFrame(() => { drawArt(); counts(); }); clearTimeout(soon); soon = setTimeout(() => { const a = document.activeElement; if (a?.dataset?.t) { rail(); thumbs(); } else rail(); }, 260); }
function thumbs() { const s = S(); document.querySelectorAll('#panel [data-a=hold].tile').forEach(b => { b.querySelector('.pic').outerHTML = pic({ ...s, hold: b.dataset.v, scheme: 'auto', bg: '', psize: 1 }); }); }

/* ---------- checks before export ---------- */
function issues(s, sizes) {
  if (plain()) return []; const out = [], add = (t, fix, how) => out.push({ t, fix, how });
  if (s.img && !photo(s) && !(s.hold === 'band' && s.bg && s.bg !== 'photo')) add('The picture is still the placeholder drawing.', 'Add image', 'photo');
  if (!s.head.trim()) add('There is no heading.', 'Add one', 'head');
  for (const [k, n, , max] of FIELDS) { const o = [...s[k]].length - max; if (o > 0) add(`${n} is ${o} ${o === 1 ? 'character' : 'characters'} over the suggested length.`, 'Shorten', k); }
  const bad = sizes.filter(q => { const a = E.compose(full({ ...s, ratio: q })); return a.over; }); if (bad.length) add(`There is no plain space for the words in: ${bad.map(q => E.RATIOS[q][2]).join(', ')}.`, 'Edit text', 'head');
  for (const [k, kind] of [['head', 'heading'], ['body', 'body'], ['btn', 'label']]) { const m = X.missing(kind, kind === 'label' ? s[k].toUpperCase() : s[k]); if (m.length) add(`The brand font can’t draw ${m.join(' ')}`, 'Edit text', k); }
  const all = [s.head, s.body, s.btn];
  if (all.some(t => /\bvistar\b/i.test(t.replace(/VISTAR/g, '').replace(/vistar\.edu\.in/gi, '')))) add('VISTAR should be in capitals.', 'Fix', 'caps');
  if (all.some(t => /₹\s+\d/.test(t))) add('₹ sits next to the number, with no space.', 'Fix', 'rupee');
  if (/[A-Z].*[A-Z]/.test(s.head.replace(/VISTAR/g, '')) && s.head.replace(/VISTAR/g, '') === s.head.replace(/VISTAR/g, '').toUpperCase()) add('Headings use sentence case, not all capitals.', 'Edit text', 'head');
  if (!s.logo) add('There is no logo on this design.', 'Add logo', 'logo'); return out;
}
const FIX = { photo() { step = 'format'; close(); render(); $('filePhoto').click(); }, caps() { const f = t => t.replace(/\bvistar\b(?!\.edu)/gi, 'VISTAR'), s = S(); put({ head: f(s.head), body: f(s.body), btn: f(s.btn) }); exportDialog(); }, rupee() { const f = t => t.replace(/₹\s+(?=\d)/g, '₹'), s = S(); put({ head: f(s.head), body: f(s.body), btn: f(s.btn) }); exportDialog(); }, logo() { put({ logo: 'lockup' }); exportDialog(); }, text(k) { step = 'format'; close(); render(); $('t-' + k)?.focus(); } };
const close = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());

/* ---------- export ---------- */
const ex = { type: 'png', k: 1, all: false }; let busy = false;
function exportDialog() {
  const s = S(), [W, H, n] = E.RATIOS[s.ratio], sizes = ex.all ? Object.keys(E.RATIOS) : [s.ratio], I = issues(s, sizes), chip = (a, v, on, t) => btn(a, v, on, t, '');
  $('dlgExport').innerHTML = `<div class="dlg"><header><h1 id="exTitle">Export ${plain() ? 'the pattern' : 'the design'}</h1><button class="ico" data-a="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
    <div class="group"><h3>Size</h3><div class="chips">${chip('exall', '', !ex.all, `${n}, ${W * ex.k} × ${H * ex.k}`)}${chip('exall', '1', ex.all, 'All six sizes, in a ZIP')}</div></div>
    <div class="group"><h3>File</h3><div class="chips" style="--n:3">${chip('extype', 'png', ex.type === 'png', 'PNG')}${chip('extype', 'jpg', ex.type === 'jpg', 'JPG')}${chip('extype', 'svg', ex.type === 'svg', 'SVG')}</div><p class="small">${{ png: 'Sharpest for posts and covers.', jpg: 'Smaller file, best with a photo.', svg: 'Opens in Figma and Illustrator with editable shapes. Text is outlined.' }[ex.type]}</p></div>
    ${ex.type === 'svg' ? '' : `<div class="group"><h3>Quality</h3><div class="chips">${chip('exk', '1', ex.k === 1, 'Standard')}${chip('exk', '2', ex.k === 2, 'Double size')}</div></div>`}
    ${plain() ? '' : I.length ? `<div class="issues">${I.map(i => `<div class="issue"><span>${esc(i.t)}</span><button class="btn" data-a="fix" data-v="${i.how}">${i.fix}</button></div>`).join('')}</div>` : '<div class="good">Checked and ready to go out</div>'}
    <button class="btn main" data-a="save">${I.length ? 'Export anyway' : 'Export'}</button></div>`;
  if (!$('dlgExport').open) $('dlgExport').showModal();
}
const slug = t => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'design';
const dataURL = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(b); });
async function file(s, type, k, isPlain) {
  const Q = D.plan(full(s), isPlain), ph = isPlain ? null : photo(s);
  if (type === 'svg') return new Blob([D.toSVG(Q, s, ph, { file: true, title: 'VISTAR', href: ph ? await dataURL(ph.blob) : '' })], { type: 'image/svg+xml' });
  const c = D.toCanvas(Q, s, ph, k); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('This size is too large for the browser. Try Standard.')), type === 'jpg' ? 'image/jpeg' : 'image/png', .94));
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return b => { let c = ~0; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; }; })();
async function zip(files) {
  const out = [], dir = []; let at = 0; const now = new Date(), tm = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, dt = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate();
  for (const [name, blob] of files) { const n = new TextEncoder().encode(name), b = new Uint8Array(await blob.arrayBuffer()), crc = CRC(b), head = (sig, extra) => { const h = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46)); let p = 0; const u = (v, z) => { z === 2 ? h.setUint16(p, v, true) : h.setUint32(p, v, true); p += z; }; u(sig, 4); if (extra) u(20, 2); u(20, 2); u(0x800, 2); u(0, 2); u(tm, 2); u(dt, 2); u(crc, 4); u(b.length, 4); u(b.length, 4); u(n.length, 2); u(0, 2); if (extra) { u(0, 2); u(0, 2); u(0, 2); u(0, 4); u(at, 4); } return h.buffer; }; dir.push(head(0x02014b50, true), n); const l = head(0x04034b50); out.push(l, n, b); at += 30 + n.length + b.length; }
  const size = dir.reduce((a, b) => a + b.byteLength, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true); return new Blob([...out, ...dir, e.buffer], { type: 'application/zip' });
}
/* inside Claude the page asks for a download; on a normal website it is a plain one */
const dl = window.claude?.use ? window.claude.use('downloads').catch(() => null) : null;
async function download(name, blob) {
  if (dl) { const d = await dl; if (!d) { toast('Downloads aren’t available in this view. Open the page on claude.ai.'); return false; } try { await d.save({ filename: name, data: blob }); return true; } catch (e) { toast(e.code === 'declined' ? 'Download cancelled' : e.code === 'rate_limited' ? 'One download at a time. Try again in a moment.' : 'The file couldn’t be saved. Try again.'); return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); return true;
}
async function runExport(b) {
  if (busy) return; busy = true; const say = b.textContent; b.disabled = true; b.textContent = 'Preparing…';
  try {
    const s = { ...S() }, isPlain = plain(), base = 'vaagdevi_' + (isPlain ? 'pattern' : slug(named(doc()))), nm = q => { const r = E.RATIOS[q], k = ex.type === 'svg' ? 1 : ex.k; return `${base}_${slug(r[2])}_${r[0] * k}x${r[1] * k}.${ex.type}`; };
    let name, blob; if (ex.all) { const F = []; for (const q of Object.keys(E.RATIOS)) { F.push([nm(q), await file({ ...s, ratio: q }, ex.type, ex.k, isPlain)]); await new Promise(r => setTimeout(r)); } name = base + '_all-sizes.zip'; blob = await zip(F); } else { name = nm(s.ratio); blob = await file(s, ex.type, ex.k, isPlain); }
    if (await download(name, blob)) { close(); toast('Exported ' + name); }
  } catch (e) { toast(e.message || 'The export didn’t work. Try again.'); } finally { busy = false; b.disabled = false; b.textContent = say; }
}

/* ---------- my designs ---------- */
function designsDialog() {
  $('dlgDesigns').innerHTML = `<div class="dlg"><header><h1 id="dsTitle">My designs</h1><button class="ico" data-a="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
    <div style="display:flex;flex-wrap:wrap;gap:8px"><button class="btn dark" data-a="new">New design</button><button class="btn" data-a="open">Open a file</button><button class="btn" data-a="copyfile">Save a copy</button></div>
    <p class="small">Designs are saved in this browser only. To share an editable one, use Save a copy and send the file.</p>
    <div class="cards">${lib.list.map(d => `<div class="dcard"><button class="open" data-a="load" data-v="${d.id}" aria-current="${d.id === lib.cur}"><span class="box">${D.toSVG(D.plan(full(d.s)), d.s, photo(d.s)).replace('<svg ', `<svg width="${E.RATIOS[d.s.ratio][0]}" height="${E.RATIOS[d.s.ratio][1]}" `)}</span>${esc(named(d))}</button><div class="acts"><button data-a="dup" data-v="${d.id}">Duplicate</button><button data-a="del" data-v="${d.id}">Delete</button></div></div>`).join('')}</div></div>`;
  if (!$('dlgDesigns').open) $('dlgDesigns').showModal();
}
async function openFile(f) {
  try { const o = JSON.parse(await f.text()); if (o.tool !== 'vaagdevi-studio') throw 0; const s = clean(o.design); if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(o.photo || '')) { const bin = atob(o.photo.split(',')[1]), u = Uint8Array.from(bin, c => c.charCodeAt(0)); s.photoId = newId('p'); await addPhoto(s.photoId, new Blob([u], { type: 'image/jpeg' }), true); } else s.photoId = ''; close(); step = 'format'; addDesign(s, typeof o.name === 'string' ? o.name.slice(0, 60) : ''); toast('Opened ' + named(doc())); }
  catch (e) { toast('That file isn’t a design from this tool.'); }
}
async function usePhoto(f) { if (!f) return; if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return toast('Use a JPG, PNG or WebP image.'); try { const id = newId('p'); await addPhoto(id, await shrink(f), true); step = step === 'pattern' ? 'format' : step; put({ img: true, photoId: id, pz: 1, px: 0, py: 0 }); } catch (e) { toast('That image couldn’t be opened. Try another one.'); } }
let undoDel = null;
function toast(m, act, fn) { const t = $('toast'); t.textContent = m; if (act) { const b = document.createElement('button'); b.textContent = act; b.onclick = () => { fn(); t.classList.remove('on'); }; t.append(b); } (document.querySelector('dialog[open]') || document.body).append(t); t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), act ? 7000 : 3600); }

/* ---------- actions ---------- */
const ACT = {
  step(v) { step = v; render(); }, form(v) { put({ form: v }); }, vary(v) { put(JSON.parse(v)); }, arr(v) { put({ arr: v, seed: 0, turn: 0, scheme: 'auto', slot: 0 }); }, hold(v) { put({ hold: v, scheme: 'auto', psize: 1, bg: '' }); }, slot() { put({ slot: (S().slot + 1) % Math.max(1, E.areas(full(S())).length) }); },
  shuffle() { const r = (a, b) => a + Math.floor(Math.random() * (b - a)), q = E.ARRS[r(0, E.ARRS.length)]; put({ arr: q[0], seed: r(1, 9999), size: Math.random() < .3 ? r(90, 170) : r(35, 80), gap: r(25, 80), bands: r(2, 5), turn: Math.random() < .7 ? 0 : 45 * r(1, 8), fh: Math.random() < .4, slot: 0, scheme: 'auto' }); },
  img(v) { put({ img: !!v }); }, ratio(v) { put({ ratio: v }); }, scheme(v) { put({ scheme: v, logo: S().logo || 'lockup' }); }, logo(v) { put({ logo: v }); },
  fh() { put({ fh: !S().fh }); }, fv() { put({ fv: !S().fv }); }, pal(v) { const s = S(), i = E.TONES[s.pal].light.indexOf(s.bg); put({ pal: v, bg: s.bg === 'photo' ? 'photo' : i < 0 ? '' : E.TONES[v].light[i] }); }, bg(v) { put({ bg: v }); }, tone(v) { put({ tone: v }); }, pick() { $('filePhoto').click(); }, unphoto() { put({ photoId: '', pz: 1, px: 0, py: 0 }); },
  close, exall(v) { ex.all = !!v; exportDialog(); }, extype(v) { ex.type = v; exportDialog(); }, exk(v) { ex.k = +v; exportDialog(); }, save(v, b) { runExport(b); }, fix(v) { (FIX[v] || (() => FIX.text(v)))(); },
  new() { close(); step = 'pattern'; addDesign({ seed: 1 + Math.floor(Math.random() * 9999) }); }, load(v) { close(); openDesign(v); }, open() { $('fileOpen').click(); },
  dup(v) { const d = lib.list.find(d => d.id === v); addDesign(d.s, (named(d) + ' copy').slice(0, 60)); designsDialog(); },
  del(v) { const i = lib.list.findIndex(d => d.id === v), [d] = lib.list.splice(i, 1); if (!lib.list.length) addDesign({}); else if (lib.cur === v) openDesign(lib.list[Math.min(i, lib.list.length - 1)].id); save(); designsDialog(); toast('Deleted ' + named(d), 'Undo', () => { lib.list.splice(i, 0, d); save(); if ($('dlgDesigns').open) designsDialog(); }); },
  async copyfile() { const d = doc(), p = photos[d.s.photoId]; await download(slug(named(d)) + '.json', new Blob([JSON.stringify({ tool: 'vaagdevi-studio', v: 1, name: named(d), design: d.s, ...(p ? { photo: await dataURL(p.blob) } : {}) })], { type: 'application/json' })); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a]?.(b.dataset.v, b); });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
$('undo').onclick = () => go(past, future); $('redo').onclick = () => go(future, past); $('export').onclick = exportDialog; $('designs').onclick = designsDialog;
$('next').onclick = () => step === 'logo' ? exportDialog() : ACT.step(plain() ? 'format' : 'logo');
$('name').oninput = e => { doc().name = e.target.value.trim(); save(); }; $('name').onblur = () => { $('name').value = named(doc()); };
$('filePhoto').onchange = e => { const f = e.target.files[0]; e.target.value = ''; usePhoto(f); }; $('fileOpen').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) openFile(f); };
$('panel').addEventListener('input', e => { const t = e.target; if (t.dataset.t) put({ [t.dataset.t]: t.value }, 'live'); else if (t.dataset.r) { t.nextElementSibling.textContent = shown(t.dataset.r, +t.value); put({ [t.dataset.r]: +t.value }, 'live'); } });
document.addEventListener('keydown', e => { if (!(e.metaKey || e.ctrlKey) || e.target.matches('textarea,#name') || document.querySelector('dialog[open]')) return; const k = e.key.toLowerCase(); if (k === 'z' || k === 'y') { e.preventDefault(); k === 'y' || e.shiftKey ? go(future, past) : go(past, future); } });
/* on the design: click text to edit it, drag the photo to position it */
{
  const art = $('art'), pt = e => { const r = art.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * P.a.W, (e.clientY - r.top) / r.height * P.a.H]; };
  const on = ([x, y]) => { if (plain()) return ''; const t = P.a.text; if (x > t.x - 10 && x < t.x + t.w && y > t.y - 10 && y < t.y + t.h + 10) return 'txt'; return photo(S()) && P.a.at(x, y) === 'photo' ? 'pan' : S().img && !photo(S()) && P.a.at(x, y) === 'photo' ? 'add' : ''; }; let drag = null, pull = null, move = null;
  const inBand = ([x, y]) => { const p = P.a.panel; return !plain() && S().hold === 'band' && p && x > p.x && x < p.x + p.w && y > p.y && y < p.y + p.h; };
  const anchor = s => { const p = P.a.panel; return s.hold === 'frame' ? [p.x + p.w / 2, p.y + p.h / 2] : [s.fh ? P.a.W : 0, p.y + p.h / 2]; };
  art.addEventListener('pointermove', e => { if (move) { const y = pt(e)[1]; if (!move.on && Math.abs(y - move.y) < P.a.S * .008) return; move.on = true; const v = Math.max(0, Math.min(1, move.hy + (y - move.y) / P.a.H)); put({ hy: +v.toFixed(3) }, 'live'); const r = $('r-hy'); if (r) { r.value = v; r.nextElementSibling.textContent = shown('hy', v); } return; } if (pull) { const [x, y] = pt(e), d = Math.hypot(x - pull.o[0], y - pull.o[1]) / pull.d, z = Math.max(pull.r[0], Math.min(pull.r[1], pull.frame ? pull.z + (d - 1) * 1.6 : pull.z * d)); put({ psize: +z.toFixed(3) }, 'live'); const r = $('r-psize'); if (r) { r.value = z; r.nextElementSibling.textContent = shown('psize', z); } return; } if (drag) { const [x, y] = pt(e), s = S(), p = photo(s), r = D.photoRect(P.photoBox, p.w, p.h, { pz: s.pz }), rx = (r.w - P.a.pw) / 2, ry = (r.h - P.a.ph) / 2, c = v => Math.max(-1, Math.min(1, v)); put({ px: rx > 1 ? c(drag.px + (x - drag.x) / rx) : 0, py: ry > 1 ? c(drag.py + (y - drag.y) / ry) : 0 }, 'live'); return; } const w = on(pt(e)); art.className = w; art.style.cursor = w === 'add' ? 'pointer' : inBand(pt(e)) ? 'grab' : ''; });
  art.addEventListener('pointerdown', e => { if (e.target.closest('.grip')) { e.preventDefault(); const s = S(), o = anchor(s), [x, y] = pt(e); pull = { o, d: Math.hypot(x - o[0], y - o[1]) || 1, z: P.a.z, r: E.sizeRange(full(s)), frame: s.hold === 'frame' }; lastKey = ''; art.setPointerCapture(e.pointerId); return; } if (inBand(pt(e))) { move = { y: pt(e)[1], hy: S().hy }; lastKey = ''; art.setPointerCapture(e.pointerId); return; } if (on(pt(e)) !== 'pan') return; const [x, y] = pt(e); drag = { x, y, px: S().px, py: S().py }; lastKey = ''; art.setPointerCapture(e.pointerId); art.classList.add('panning'); });
  let pulled = 0; const end = () => { if (move) { if (move.on) { pulled = Date.now(); rail(); } move = null; } if (pull) { pull = null; pulled = Date.now(); rail(); } if (drag) { drag = null; art.classList.remove('panning'); rail(); } }; art.addEventListener('pointerup', end); art.addEventListener('pointercancel', end);
  art.addEventListener('click', e => { if (Date.now() - pulled < 250) return; const p = pt(e), w = on(p); if (w === 'add') $('filePhoto').click(); if (w !== 'txt') return; const t = P.a.text, y = p[1] - t.y, hh = t.hl.length * t.hs * .92, k = y < hh + P.a.S * .011 ? 'head' : t.hasBtn && y > t.h - t.ls * 3.4 ? 'btn' : t.hasBody ? 'body' : 'head'; if (step !== 'format') { step = 'format'; render(); } $('t-' + k).focus(); $('t-' + k).scrollIntoView({ block: 'nearest' }); });
  const f = $('fit'); f.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); f.classList.add('over'); } }); f.addEventListener('dragleave', () => f.classList.remove('over')); f.addEventListener('drop', e => { e.preventDefault(); f.classList.remove('over'); usePhoto(e.dataTransfer.files[0]); });
}
const ro = new ResizeObserver(fit); ro.observe($('fit'));
$('mark').setAttribute('d', LG.mark.d);
try { const o = JSON.parse(localStorage.getItem(STORE)); if (o && Array.isArray(o.list)) lib = { cur: o.cur, list: o.list.filter(d => d && /^d[a-z0-9]+$/.test(d.id)).map(d => ({ id: d.id, name: typeof d.name === 'string' ? d.name.slice(0, 60) : '', at: +d.at || 0, s: clean(d.s) })) }; } catch (e) {}
if (!lib.list.length) lib.list.push({ id: newId('d'), name: '', s: clean({}), at: Date.now() }); if (!doc()) lib.cur = lib.list[0].id;
render(); Promise.all(lib.list.map(d => loadPhoto(d.s.photoId))).then(render);
}
