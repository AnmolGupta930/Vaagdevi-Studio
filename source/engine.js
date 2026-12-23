/* Vaagdevi pattern engine. The pattern made in step 1 is the design: words, photo, band or frame are placed on it and never change it. Forms and layout types follow the VISTAR brand guidelines, pages 49 to 58. */
(function () {
/* The core form's edge, from the Figma cards: right to left, tip in the middle. */
const WING = [[1564.61,5.48,1384.47,41.99,1220.16,138.14],[1060.11,231.25,951.79,366.35,892.76,541.62],[889.11,551.96,885.45,562.31,881.19,574.48],[861.11,527.01,844.68,480.76,822.77,436.95],[715.67,225.17,534.92,105.89,312.19,43.21],[209.95,14.61,105.89,1.83,0,0]];
const WW = 1752.65, TIP = 881.19, FAR = 60000;
const ONE = 'M' + FAR + ' 0L' + (WW - TIP).toFixed(1) + ' 0' + WING.map(c => 'C' + c.map((v, j) => (j % 2 ? v : v - TIP).toFixed(1)).join(' ')).join('') + 'L' + -FAR + ' 0L' + -FAR + ' ' + FAR + 'L' + FAR + ' ' + FAR + 'Z';
/* one arm of the wing on its own, for corners */
const ARM = 'M0 ' + FAR + 'L0 574.48' + WING.slice(3).map(c => 'C' + c.map((v, j) => (j % 2 ? v : v - TIP).toFixed(1)).join(' ')).join('') + 'L' + -FAR + ' 0L' + -FAR + ' ' + FAR + 'Z';
const DEPTH = (() => {
  const pts = []; let p = [WW, 0];
  WING.forEach(c => { for (let i = 0; i <= 20; i++) { const t = i / 20, u = 1 - t; pts.push([u*u*u*p[0] + 3*u*u*t*c[0] + 3*u*t*t*c[2] + t*t*t*c[4] - TIP, u*u*u*p[1] + 3*u*u*t*c[1] + 3*u*t*t*c[3] + t*t*t*c[5]]); } p = [c[4], c[5]]; });
  const T = []; for (let i = 0; i <= 400; i++) { const x = i / 400 * WW - TIP; let b = 0, bd = 1e9; for (const q of pts) { const e = Math.abs(q[0] - x); if (e < bd) { bd = e; b = q[1]; } } T.push(b); } return T;
})();
const depthAt = x => x > WW - TIP || x < -TIP ? 0 : DEPTH[Math.round((x + TIP) / WW * 400)];
/* ground, five bands, ink. Each palette stays inside the guideline's own progression (page 50). */
const TONES = {
  purple: { light: ['#F6F2FC','#E0C4FF','#BC83FB','#8246E4','#551BB5','#1C1351','#1C1351'], soft: ['#E0C4FF','#BC83FB','#8246E4','#551BB5','#1C1351','#551BB5','#1C1351'], mid: ['#551BB5','#8246E4','#BC83FB','#E0C4FF','#BC83FB','#1C1351','#F6FCFD'], dark: ['#1C1351','#551BB5','#8246E4','#BC83FB','#E0C4FF','#BC83FB','#F6FCFD'] },
  blue: { light: ['#F6FCFD','#C7ECFB','#8ACFEB','#50B7E1','#1B80A9','#50B7E1','#1C1351'], soft: ['#C7ECFB','#8ACFEB','#50B7E1','#1B80A9','#50B7E1','#1B80A9','#1C1351'], mid: ['#50B7E1','#8ACFEB','#C7ECFB','#F6FCFD','#C7ECFB','#1B80A9','#1C1351'], dark: ['#1B80A9','#50B7E1','#8ACFEB','#C7ECFB','#F6FCFD','#C7ECFB','#FFFFFF'] }
};
const FORMS = [['core','Core','One band of the original shape'],['stacked','Stacked','Even layers that build depth and rhythm'],['expanded','Expanded','Layers that open outwards'],['extended','Extended','A small tip with long, flat arms']];
/* Eight arrangements of the one curve, from the guideline's composition page. In each: x, y place the tip as a share of the canvas; k is the
   curve's width as a share of the canvas; deg is the way it grows (90 down); cup has its point down, peak has its point up;
   n is how many layers it takes (0: all of them); c gives its colours, 0 ground to 4 deepest; sp is the space between layers. */
const ARRS = [
  ['rhythm','Rhythm','Builds rhythm through repetition',{ bands: 3 },[{ x: .8, y: .36, k: 1.64, n: 0, c: [1, 4], sp: .115 }]],
  ['base','Base','A clear visual base for information',{ bands: 3 },[{ x: 1.42, y: .86, k: 2.5, n: 0, c: [2, 3], sp: .13, max: 2 }, { x: -.36, y: 1.12, k: 1.9, n: 1, c: [4, 4], sp: .1 }]],
  ['direction','Direction','Adds direction and keeps space open',{ bands: 3 },[{ x: 1.3, y: 1.1, k: 2.5, n: 0, c: [2, 4], sp: .1 }]],
  ['point','Point','Draws attention to key information',{ bands: 3 },[{ x: .68, y: .44, k: .95, n: 0, c: [2, 4], sp: .07, peak: 1 }]],
  ['overlap','Overlap','Adds depth through overlapping forms',{ bands: 3 },[{ x: 1, y: -.3, k: 2, deg: 270, n: 0, c: [3, 4], sp: .03, max: 2 }, { x: -.12, y: 1.2, k: 2.6, n: 0, c: [3, 4], sp: .03, max: 2 }, { x: .3, y: 1.12, k: 1.15, n: 1, c: [2, 2], sp: .1, half: 1 }]],
  ['layers','Layers','Creates interest through layering',{ bands: 3 },[{ x: -.3, y: -.12, k: 2.2, deg: 270, n: 0, c: [1, 2], sp: .14, max: 2, o: .85 }, { x: 1.3, y: .8, k: 2.3, n: 0, c: [3, 4], sp: .2, max: 2, o: .86 }]],
  ['corners','Corners','Creates depth through scale and cropping',{ bands: 3 },[{ x: .52, y: -.03, k: 1.5, deg: 270, n: 0, c: [3, 1], sp: .12, half: -1, inv: 1, side: .085 }, { x: .48, y: 1.03, k: 1.5, n: 0, c: [3, 1], sp: .12, half: -1, inv: 1, side: .085 }]],
  ['sweep','Sweep','Adds impact through sweeping forms',{ bands: 3 },[{ x: .5, y: -.12, k: 1.9, n: 0, c: [2, 4], sp: .16, peak: 1 }]]
];
const HOLDS = [['on','On the pattern','The words sit on its largest plain area'],['band','On a band','A ribbon for a name, date or short line'],['frame','In a frame','A panel for longer copy']];
const RATIOS = { post: [1080,1350,'Instagram post'], story: [1080,1920,'Story'], square: [1080,1080,'Square'], banner: [1920,1080,'Banner 16:9'], facebook: [1280,624,'Facebook cover'], linkedin: [2256,382,'LinkedIn banner'] };
const LOGOS = [['lockup','Horizontal',.088,240,'First choice for everyday use'],['stacked','Stacked',.17,170,'When the space is tall or centred'],['expanded','Expanded name',.1,260,'When people need to know what VISTAR stands for'],['mark','Monogram',.112,20,'Small spaces where VISTAR is already named'],['crest','Shield',.15,130,'Corners of social posts and small badges']];
/* Logo schemes, from the guideline's own creatives (pages 56 to 58) */
const SCHEMES = {
  corner: ['Plain corner', 'Alone in a corner where the pattern is one flat colour'],
  heading: ['Leads the heading', 'Directly above the heading, as one block'],
  wordmark: ['Edge to edge', 'VISTAR runs the full width along the bottom, slightly cropped'],
  shield: ['Hanging shield', 'Hangs from the top edge, over a photo'],
  strip: ['Side strip', 'A pale column with the monogram at the top and the full name at the foot']
};
const VERSIONS = { heading: ['lockup', 'stacked', 'expanded', 'mark'], corner: ['lockup', 'stacked', 'expanded', 'mark'], shield: [], strip: [], wordmark: [] };
function dims(q, S, W, H) { const g = (window.VLOGO || {})[q] || { w: 1, h: 1 }, sp = LOGOS.find(l => l[0] === q); let h = Math.min(S * sp[2], H * .3), w = h * g.w / g.h; if (w > W * .5) { h *= W * .5 / w; w = W * .5; } if (w < sp[3]) { h *= sp[3] / w; w = sp[3]; } return { g, w, h }; }
const DEF = { arr: 'rhythm', hold: 'on', slot: 0, form: 'stacked', seed: 0, size: 50, bands: 3, gap: 45, turn: 0, fh: false, fv: false, pal: 'purple', tone: 'light', img: false, ratio: 'post', psize: 1, hy: .74, bg: '', logo: 'lockup', scheme: 'auto', head: 'Let’s build your futures together', hl: '', body: '', btn: '', web: 'vistar.edu.in' };
const SCENE = [['M0 0H1000V1000H0Z','#CFE3EE'],['M760 150a85 85 0 1 0 .1 0Z','#F7E7C4'],['M0 560C200 470 420 520 600 480S880 430 1000 470V1000H0Z','#9DBFA8'],['M170 380H830V760H170Z','#EADCC8'],['M140 350H860V390H140Z','#D3BFA4'],['M400 350 500 260 600 350Z','#EADCC8'],['M220 760V520a50 50 0 0 1 100 0V760ZM360 760V520a50 50 0 0 1 100 0V760ZM540 760V520a50 50 0 0 1 100 0V760ZM680 760V520a50 50 0 0 1 100 0V760Z','#7C6A5C'],['M0 750H1000V1000H0Z','#C9B79C'],['M380 750H620L760 1000H240Z','#E4D6C0'],['M70 760V600h16V760ZM920 760V600h16V760Z','#5B4A3E'],['M78 420a75 110 0 1 0 .1 0ZM928 420a75 110 0 1 0 .1 0Z','#4E7F68']].map(([d, f]) => ({ d, f }));
const rgb = h => [1,3,5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = h => { const c = rgb(h).map(v => v / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126*c[0] + .7152*c[1] + .0722*c[2]; };
const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const mix = (a, b, o) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * o).toString(16).padStart(2, '0')).join('').toUpperCase(); };
const PHOTO = '#B9CBC9', PLAIN = 'scale(1)';
const rnd = s => { let a = s * 7919 + 17; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };
const HOUSE = 'M' + FAR + ' 0L' + (WW - TIP).toFixed(1) + ' 0' + WING.map(c => 'C' + c.map((v, j) => (j % 2 ? v : v - TIP).toFixed(1)).join(' ')).join('') + 'L' + -FAR + ' 0L' + -FAR + ' ' + -FAR + 'L' + FAR + ' ' + -FAR + 'Z';
const onGround = (s, bg) => { const pref = bg === '#551BB5' ? ['#C7ECFB'] : bg === '#1C1351' ? ['#F6FCFD'] : bg === '#1B80A9' ? ['#F6FCFD'] : s.pal === 'blue' ? ['#1B80A9', '#551BB5', '#F6FCFD'] : ['#551BB5', '#F6FCFD']; return pref.find(c => con(c, bg) >= 3.2) || (con('#1C1351', bg) > con('#F6FCFD', bg) ? '#1C1351' : '#F6FCFD'); };
const HOLD = q => q === 'band' || q === 'frame';
const memo = (max, key, fn) => { const M = new Map(); return (...a) => { const k = key(...a); if (M.has(k)) return M.get(k); const v = fn(...a); if (M.size > max) M.delete(M.keys().next().value); M.set(k, v); return v; }; };

/* ---------- the pattern ---------- */
const pattern = memo(60, s => [s.arr, s.form, s.seed, s.size, s.bands, s.gap, s.turn, s.fh, s.fv, s.pal, s.tone, s.ratio].join(), s => {
  const [W, H] = RATIOS[s.ratio], S = Math.sqrt(W * H), C = TONES[s.pal][s.tone], A = ARRS.find(a => a[0] === s.arr) || ARRS[0], r = rnd(s.seed || 1), j = () => s.seed ? r() * 2 - 1 : 0;
  const grow = s.size <= 100 ? .5 + s.size / 100 : 1.5 + (s.size - 100) / 50, gf = .3 + s.gap / 64, L = Math.min(W, H * 1.7), th = s.turn * Math.PI / 180, cx = W / 2, cy = H / 2, core = s.form === 'core', arm = s.form === 'extended' ? .5 : 1;
  const inv = A[4].some(q => q.inv), col = i => inv ? C[4 - Math.round(i)] : C[Math.round(i)], layers = [];
  A[4].forEach(q => {
    const n = core ? 1 : q.n || Math.min(q.max || 9, s.bands), k = q.k * grow * arm * L / WW, dg = (q.deg ?? 90) * Math.PI / 180, V = [Math.cos(dg), Math.sin(dg)], U = [V[1], -V[0]], drop = 574.48 * k;
    let tx = (q.x + j() * .13) * W, ty = (q.y + j() * .09) * H;
    /* growing about the canvas centre keeps far-off curves in view */
    if (q.x < -.1 || q.x > 1.1) tx = cx + (tx - cx) * (.55 + grow * .45);
    let o = 0; const total = n + (core ? 1 : 0);
    for (let i = 0; i < total; i++) {
      const t = n > 1 ? i / (n - 1) : 1, f = core && i ? col(0) : col(q.c[0] + (q.c[1] - q.c[0]) * t);
      if (i) o += q.sp * S * gf * (s.form === 'expanded' ? [1.7, .95, .6, .4][i - 1] : 1);
      let v = V, u = U, X = tx + V[0] * o, Y = ty + V[1] * o, d = ONE, base, sg = 1;
      if (q.peak) { v = [-V[0], -V[1]]; sg = -1; d = HOUSE; }
      base = [X - v[0] * drop, Y - v[1] * drop];
      if (q.half) { d = ARM; if (q.half > 0) u = [-U[0], -U[1]]; const e = i * (q.side || 0) * S * gf; base = [base[0] - u[0] * e, base[1] - u[1] * e]; }
      layers.push(turnFlip({ d, u, v, k, base, f, o: q.o || 1, sg, half: q.half }));
    }
  });
  function turnFlip(l) {
    const c = Math.cos(th), z = Math.sin(th), fx = s.fh ? -1 : 1, fy = s.fv ? -1 : 1, R = ([x, y]) => [(x * c - y * z) * fx, (x * z + y * c) * fy], P = ([x, y]) => { const p = R([x - cx, y - cy]); return [p[0] + cx, p[1] + cy]; };
    const u = R(l.u), v = R(l.v), b = P(l.base), k = l.k; return { d: l.d, t: `matrix(${[k * u[0], k * u[1], k * v[0], k * v[1], b[0], b[1]].map(q => +q.toFixed(4)).join(' ')})`, f: l.f, o: l.o, hit: (x, y) => { const dx = x - b[0], dy = y - b[1], la = dx * u[0] + dy * u[1], de = depthAt(la / k) * k, a = dx * v[0] + dy * v[1]; return l.half && la > 0 ? false : l.sg > 0 ? a > de : a < de; } };
  }
  return { W, H, S, C, ground: col(0), layers };
});
const colorAt = (P, ph, x, y) => { let c = ph === 0 ? 'photo' : P.ground, id = 0; P.layers.forEach((l, i) => { if (l.hit(x, y)) { id = i + 1; c = ph === i + 1 ? 'photo' : l.o < 1 ? mix(c === 'photo' ? PHOTO : c, l.f, l.o) : l.f; } }); return [c, id]; };

/* ---------- finding plain space ---------- */
/* one colour per cell, with running totals so any rectangle can be tested at once */
function grid(W, H, S, at) {
  const c = S / 56, nx = Math.ceil(W / c), ny = Math.ceil(H / c), cw = W / nx, ch = H / ny, names = [], idx = new Uint8Array(nx * ny);
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const f = at((x + .5) * cw, (y + .5) * ch); let i = names.indexOf(f); if (i < 0) i = names.push(f) - 1; idx[y * nx + x] = i; }
  const sums = names.map((_, i) => { const T = new Int32Array((nx + 1) * (ny + 1)); for (let y = 0; y < ny; y++) { let r = 0; for (let x = 0; x < nx; x++) { r += idx[y * nx + x] === i; T[(y + 1) * (nx + 1) + x + 1] = T[y * (nx + 1) + x + 1] + r; } } return T; });
  const count = (i, x0, y0, x1, y1) => { const T = sums[i], w = nx + 1; return T[y1 * w + x1] - T[y0 * w + x1] - T[y1 * w + x0] + T[y0 * w + x0]; };
  const cells = (x, y, w, h) => [Math.max(0, Math.floor(x / cw)), Math.max(0, Math.floor(y / ch)), Math.min(nx, Math.ceil((x + w) / cw)), Math.min(ny, Math.ceil((y + h) / ch))];
  return { names, cw, ch, nx, ny,
    /* the single colour under a rectangle, or '' */
    flat(x, y, w, h) { const b = cells(x, y, w, h), i = idx[b[1] * nx + b[0]]; return count(i, ...b) === (b[2] - b[0]) * (b[3] - b[1]) ? names[i] : ''; },
    list(x, y, w, h) { const b = cells(x, y, w, h); return names.filter((_, i) => count(i, ...b)); },
    share(i) { return count(i, 0, 0, nx, ny) / (nx * ny); } };
}
const inkOn = (s, bg) => { const o = s.pal === 'blue' ? ['#F6FCFD', '#1C1351', '#0F4F6B'] : ['#F6F2FC', '#1C1351']; return o.reduce((a, b) => con(b, bg) > con(a, bg) + .01 ? b : a); };
const hiOn = (s, bg) => { const f = lum(bg) > .4 ? (s.pal === 'blue' ? (bg === '#C7ECFB' ? '#F6FCFD' : '#8ACFEB') : bg === '#E0C4FF' ? '#F6F2FC' : bg === '#BC83FB' ? '#E0C4FF' : '#C7ECFB') : s.pal === 'blue' ? '#C7ECFB' : '#E0C4FF'; return { f, ink: '#1C1351' }; };

/* ---------- the words ---------- */
function block(s, S, hs, tw, o = {}) {
  const X = window.VTEXT, hl = X.wrap('heading', s.head.trim() ? s.head : ' ', hs, tw), hw = Math.max(...hl.map(l => X.width('heading', l, hs))), bs = Math.max(S * .0185, Math.min(S * .031, hs * .36)) * (o.z || 1), bw = Math.min(tw, Math.max(hw * 1.15, S * .42)), bl = s.body.trim() ? X.wrap('body', s.body, bs, bw) : [], ls = Math.max(S * .0135, Math.min(S * .0175, hs * .24)) * (o.z || 1);
  const g1 = bl.length ? hs * .2 + S * .012 : 0, g2 = s.btn.trim() ? hs * .22 + S * .024 : 0, btnW = s.btn.trim() ? X.width('label', s.btn.toUpperCase(), ls) + ls * 3.4 : 0;
  return { hl, bl, hs, bs, ls, tw, bw, g1, g2, hw, w: Math.max(hw, btnW, ...bl.map(l => X.width('body', l, bs))), h: hl.length * hs * .92 + g1 + bl.length * bs * 1.22 + g2 + (btnW ? ls * 3.3 : 0), hasBtn: !!btnW, hasBody: !!bl.length };
}
const fitsWords = (b, max) => b.hl.length <= max && b.hw <= b.tw + 1;
/* the biggest heading that sits on one flat colour, aligned to the margin where it can be */
function findSpace(s, G, D, avoid, o = {}) {
  const { W, H, S, m } = D, clash = (x, y, w, h) => avoid.some(a => x < a[0] + a[2] && x + w > a[0] && y < a[1] + a[3] && y + h > a[1]);
  const top = o.top || .108, strip = W / H > 4;
  for (const loose of [0, 1]) for (let q = 0; q < 13; q++) {
    const hs = S * top * Math.pow(.91, q); if (hs < S * (loose ? .034 : .044)) break;
    let best = null;
    for (const f of [.86, .7, .56, .46, .36, .28]) {
      const tw = Math.min(W * f, S * 1.15), b = block(s, S, hs, tw); if (!fitsWords(b, strip ? 2 : hs > S * .066 ? 3 : 5) || best && b.hl.length > best.b.hl.length + 1) continue;
      const lead = o.lead ? o.lead(hs) : null, w = Math.max(b.w, lead ? lead.w : 0), h = b.h + (lead ? lead.h + lead.gap : 0), px = S * (loose ? .018 : .036), py = S * (loose ? .015 : .034); if (w > W - m * 1.6 || h > H - m * 1.4) continue;
      const xs = [m, W - m - w]; for (let x = m; x < W - m - w; x += S / 28) xs.push(x);
      for (const x of xs) { let run = []; const flush = () => { if (!run.length) return; const y = run[Math.floor(run.length * (o.up ? .25 : .5))], score = (Math.abs(x - m) > 1 ? .5 + (x - m) / W : 0) + Math.abs(y + h / 2 - H * .5) / H * .25 + b.hl.length * .12 - Math.min(run.length, 14) * .012; if (!best || score < best.score) best = { score, x, y, b, lead, w, h, bg: run.bg }; run = []; };
        for (let y = m; y <= H - m - h; y += G.ch) { let bg = G.flat(x - px, y - py, w + px * 2, h + py * 2); if (!bg && loose) { const L = G.list(x - px, y - py, w + px * 2, h + py * 2); if (!L.includes('photo')) { const ink = inkOn(s, L[0]); if (L.every(c => con(c, ink) >= 4.5)) bg = L[0]; } } if (bg && bg !== 'photo' && !clash(x - px, y - py, w + px * 2, h + py * 2)) { if (run.bg && inkOn(s, run.bg) !== inkOn(s, bg)) flush(); run.bg = run.bg || bg; run.push(y); } else flush(); } flush(); }
    }
    if (best) return best;
  }
  return null;
}

/* ---------- one design ---------- */
const solidOf = s => BGS(s).includes(s.bg) && HOLD(s.hold) ? s.bg : '';
const BGS = s => [...new Set(TONES[s.pal].light)];
const schemesOf = s => W4(s) ? s.hold === 'frame' ? ['heading'] : ['corner', 'heading'] : s.hold === 'frame' ? ['strip', 'heading'] : s.hold === 'band' ? ['corner', 'shield', 'wordmark', 'heading'] : ['corner', 'heading', 'wordmark', 'shield'];
const W4 = s => { const [W, H] = RATIOS[s.ratio]; return W / H > 4; };
const versionOf = (s, sc) => { const v = VERSIONS[sc] || []; return v.includes(s.logo) ? s.logo : v[0]; };
const KEY = s => JSON.stringify([s.arr, s.hold, s.slot, s.form, s.seed, s.size, s.bands, s.gap, s.turn, s.fh, s.fv, s.pal, s.tone, s.img, s.ratio, s.psize, s.hy, s.bg, s.logo, s.scheme, s.head, s.hl, s.body, s.btn, s.web]);
const compose = memo(160, (s, plain) => (plain ? 'p' : '') + KEY(s), (s, plain) => {
  const P = pattern(s), base = { W: P.W, H: P.H, S: P.S, C: P.C, m: Math.min(P.W, P.H) * (W4(s) ? .16 : .075), P };
  if (plain) return finish(s, base, { ph: -1, plain: true });
  if (s.logo && s.scheme !== 'auto' && schemesOf(s).includes(s.scheme)) { const a = attempt(s, base, s.scheme); if (a && (s.hold !== 'on' || a.text.hs >= base.S * .046)) return a; }
  let best = null; for (const sc of s.logo ? schemesOf(s) : ['']) { const a = attempt(s, base, sc); if (a && (!best || a.rank > best.rank + .15)) best = a; if (best && best.rank >= .999) break; }
  /* no plain area worth using: the pattern still stays, and the words move onto a band */
  if (s.hold === 'on' && (!best || best.text.hs < base.S * .046)) { const b = compose({ ...s, hold: 'band', scheme: 'auto', bg: '', psize: 1 }); if (!b.lost) return { ...b, moved: true }; }
  if (!best && s.hold === 'band' && s.logo) best = attempt(s, base, 'heading');
  return best || finish(s, base, { ph: s.img ? 0 : -1, over: true, lost: true });
});
function attempt(s, D, sc) { return s.hold === 'band' ? onBand(s, D, sc) : s.hold === 'frame' ? inFrame(s, D, sc) : onPattern(s, D, sc); }
/* which areas of the pattern could take the photo, biggest first */
const areas = memo(60, s => KEY({ ...s, slot: 0, head: '', hl: '', body: '', btn: '', web: '', logo: '', scheme: '', img: 1, hold: '' }), s => { const P = pattern(s), n = {}; let all = 0; for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { const id = colorAt(P, -1, (x + .5) * P.W / 40, (y + .5) * P.H / 40)[1]; n[id] = (n[id] || 0) + 1; all++; } return Object.entries(n).map(([i, v]) => [+i, v / all]).filter(a => a[1] > .1).sort((a, b) => b[1] - a[1]); });
const logoBox = (s, D, q) => { const a = dims(q, D.S, D.W, D.H); return a; };
const corners = (s, D, w, h, low) => { const { W, H, m } = D, x0 = m, x1 = W - m - w, y0 = m * .9, y1 = H - m * .9 - h, c = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]; return low ? [c[2], c[3], c[1], c[0]] : c; };
function cornerLogo(s, D, G, avoid, i, soft) {
  for (const q of [...new Set([versionOf(s, 'corner'), 'mark'])]) { const { g, w, h } = logoBox(s, D, q), p = D.S * .022, spots = corners(s, D, w, h).map(([x, y]) => { const bg = G.flat(x - p, y - p, w + p * 2, h + p * 2) || soft && (L => !L.includes('photo') && L.every(c => con(c, inkOn(s, L[0])) >= 4) && L[0])(G.list(x - p, y - p, w + p * 2, h + p * 2)); return { g, x, y, w, h, bg, soft }; }).filter(b => b.bg && b.bg !== 'photo' && !avoid.some(a => b.x - p < a[0] + a[2] && b.x + w + p > a[0] && b.y - p < a[1] + a[3] && b.y + h + p > a[1])); if (spots[i]) return spots[i]; if (i) return null; }
  return null;
}
const mark = (g, x, y, h, f, sf) => { const k = h / g.h, t = `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${k.toFixed(5)}) translate(${-(g.ox || 0)} ${-(g.oy || 0)})`; return [...(g.shield ? [{ d: g.shield, t, f: sf }] : []), { d: g.d, t, f }]; };
const big = (s, D, G) => { const g = window.VLOGO.big, h = D.W * g.h / g.w, y = D.H - h * .93, L = G.list(0, y, D.W, h); if (L.includes('photo') || h > D.H * .5) return null; const pref = L.length === 1 ? L[0] : '', inks = s.pal === 'blue' ? ['#C7ECFB', '#1B80A9', '#F6FCFD', '#1C1351'] : ['#E0C4FF', '#551BB5', '#F6F2FC', '#1C1351'], f = inks.find(c => L.every(b => con(b, c) >= (pref ? 3 : 2.6))); return f ? { marks: mark(g, 0, y, h, f), box: [0, y - D.S * .03, D.W, h + D.S * .03], bg: L[0], f, flat: !!pref } : null; };
const crest = (s, D, G, avoid) => { const { g, w, h } = dims('crest', D.S, D.W, D.H); for (const x of [D.m, D.W - D.m - w]) { const L = G.list(x, 0, w, h); if (L.length === 1 && L[0] === 'photo' && !avoid.some(a => x < a[0] + a[2] && x + w > a[0] && h > a[1] && a[1] + a[3] > 0)) { const deep = s.pal === 'blue' ? '#1B80A9' : '#551BB5'; return { marks: mark(g, x, 0, h, '#F6FCFD', deep), box: [x, 0, w, h], bg: 'photo', f: deep }; } } return null; };
/* the web address: its own quiet spot, away from everything else */
function webSpot(s, D, G, avoid) {
  if (!s.web.trim()) return null; const X = window.VTEXT, z = D.S * .0185, t = s.web.toUpperCase(), w = X.width('label', t, z), h = z, p = D.S * .02;
  for (const loose of [0, 1]) for (const [x, y] of corners(s, D, w, h, true)) { const L = G.list(x - p, y - p, w + p * 2, h + p * 2), ink = inkOn(s, L[0] === 'photo' ? '#FFFFFF' : L[0]); if (L.includes('photo') || !loose && L.length > 1 || !L.every(c => con(c, ink) >= 4.5) || avoid.some(a => x - p < a[0] + a[2] && x + w + p > a[0] && y - p < a[1] + a[3] && y + h + p > a[1])) continue; return { t, x, y, w, h, z, ink }; }
  return null;
}
function onPattern(s, D, sc) {
  const P = D.P, H2 = D.H / 2, list = s.img ? areas(s) : [[-1, 0]], order = s.img ? list.map((_, i) => list[(i + s.slot) % list.length]) : list; let best = null;
  for (const [ph, share] of order) {
    const G = grid(D.W, D.H, D.S, (x, y) => colorAt(P, ph, x, y)[0]); let tries = [{}];
    if (sc === 'wordmark') { const b = big(s, D, G); if (!b) continue; tries = [{ lg: { show: true, scheme: sc, ...b }, avoid: [b.box] }]; }
    if (sc === 'shield') { const b = crest(s, D, G, []); if (!b) continue; tries = [{ lg: { show: true, scheme: sc, ...b }, avoid: [b.box] }]; }
    if (sc === 'corner') { tries = [0, 1, 2, 3].map(i => cornerLogo(s, D, G, [], i)).filter(Boolean).map(b => { const f = onGround(s, b.bg), e = D.S * .03; return { lg: { show: true, scheme: sc, marks: mark(b.g, b.x, b.y, b.h, f), box: [b.x, b.y, b.w, b.h], bg: b.bg, f }, avoid: [[b.x - e, b.y - e, b.w + e * 2, b.h + e * 2]] }; }); if (!tries.length) continue; }
    let lead; if (sc === 'heading') { const v = versionOf(s, sc); lead = hs => { const a = logoBox(s, D, v); return { ...a, gap: D.S * .05 }; }; }
    for (const [ti, t] of tries.entries()) {
      const f = findSpace(s, G, D, t.avoid || [], { lead, up: t.avoid && t.avoid[0][1] > H2 }); if (!f) continue;
      const rank = Math.min(1, f.b.hs / D.S / .085) ** (s.img ? 1.5 : 1) * (s.img ? .55 + Math.min(.45, share) : 1) - ti * .03 - (sc === 'wordmark' && !t.lg.flat ? .1 : 0);
      if (best && rank <= best.rank + .02) continue;
      let lg = t.lg, y = f.y; if (lead) { const l = f.lead, c = onGround(s, f.bg); lg = { show: true, scheme: sc, marks: mark(l.g, f.x, f.y, l.h, c), box: [f.x, f.y, l.w, l.h], bg: f.bg, f: c }; y += l.h + l.gap; }
      const av = [[f.x, f.y, f.w, f.h], ...(lg ? [lg.box] : [])];
      best = { rank, ph, G, lg, text: { ...f.b, x: f.x, y }, bg: f.bg, web: webSpot(s, D, G, av) };
    }
    if (s.img && best && s.slot) break;
  }
  return best && finish(s, D, best);
}
const seamless = (y, bh, end, fh, W) => { const k = bh / WW, X = x => (fh ? W - x : x).toFixed(1); return `M${X(-9)} ${y.toFixed(1)}L${X(end)} ${y.toFixed(1)}` + WING.map(c => 'C' + [0, 2, 4].map(q => X(end - c[q + 1] * k) + ' ' + (y + (WW - c[q]) * k).toFixed(1)).join(' ')).join('') + `L${X(-9)} ${(y + bh).toFixed(1)}Z`; };
/* the seamless band: a ribbon from the edge, ending in the curve */
function onBand(s, D, sc) {
  const { W, H, S, m, P, C } = D, solid = solidOf(s), whole = s.bg === 'photo' && s.img, list = s.img && !solid && !whole ? areas(s) : [], ph = whole ? 0 : list.length ? list[s.slot % list.length][0] : -1, PP = whole || solid ? { ...P, ground: solid || P.ground, layers: [] } : P;
  const G = grid(W, H, S, (x, y) => colorAt(PP, ph, x, y)[0]); let z = s.psize, b, pad, bh, x0, end, pet;
  const ins = sc === 'heading' ? logoBox(s, D, 'lockup') : null; let lh = 0;
  for (let i = 0; i < 40; i++, z = Math.max(.4, z - .04)) {
    const hs = S * .078 * z; for (const f of [.8, .62, .5, .4]) { b = block(s, S, hs, W * f, { z: Math.min(1.25, Math.max(.8, z)) }); if (b.hl.length > 1 || s.body) { if (b.w <= W * .66) break; } else break; }
    pad = hs * (b.hasBody || b.hasBtn ? .75 : .62); lh = ins ? ins.h * Math.min(1, z) + hs * .45 : 0; bh = b.h + lh + pad * 2; pet = bh * .09; x0 = m; end = x0 + Math.max(b.w, ins ? ins.w * Math.min(1, z) : 0) + hs * .55 + 574.48 * bh / WW; if (end + pet * 2 <= W * .97 && bh < H * .62 && b.hl.length < 4) break;
  }
  const y0 = Math.max(H * .03, Math.min(H * .97 - bh, H * s.hy - bh / 2)), under = G.list(0, y0, end, bh); let L = 0, n = 0; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const c = colorAt(PP, ph, (s.fh ? W : 0) + (s.fh ? -1 : 1) * end * (i + .5) / 9, y0 + bh * (j + .5) / 4)[0]; L += c === 'photo' ? .32 : lum(c); n++; } L /= n;
  const blue = s.pal === 'blue', sets = blue ? [['#1B80A9', '#50B7E1', '#C7ECFB'], ['#F6FCFD', '#50B7E1', '#8ACFEB']] : [['#551BB5', '#8246E4', '#BC83FB'], ['#F6F2FC', '#8246E4', '#BC83FB']], col = whole ? sets[1] : L > .3 ? sets[0] : sets[1];
  const panels = [2, 1, 0].map(i => ({ d: seamless(y0, bh, end + pet * i, s.fh, W), t: PLAIN, f: col[i], o: 1, hit: (x, y) => { const X = s.fh ? W - x : x; return y > y0 && y < y0 + bh && X < end + pet * i - depthAt((y - y0) / (bh / WW) - TIP) * bh / WW; } }));
  const T = { ...b, x: s.fh ? W - x0 - b.w : x0, y: y0 + pad + lh - b.hs * .02 }, box = [s.fh ? W - end - pet * 2 : 0, y0, end + pet * 2, bh], e = S * .02, av = [[box[0], y0 - e, box[2], bh + e * 2]];
  let lg, soft = 0;
  if (ins) { const k = Math.min(1, z), f = onGround(s, col[0]); lg = { show: true, scheme: sc, marks: mark(ins.g, T.x, y0 + pad, ins.h * k, f), box: [T.x, y0 + pad, ins.w * k, ins.h * k], bg: col[0], f }; }
  if (sc === 'wordmark') { const q = big(s, D, G); if (!q || q.box[1] < y0 + bh) return null; lg = { show: true, scheme: sc, ...q }; }
  if (sc === 'shield') { const q = crest(s, D, G, av); if (!q) return null; lg = { show: true, scheme: sc, ...q }; }
  if (sc === 'corner') { const q = cornerLogo(s, D, G, av, 0) || cornerLogo(s, D, G, av, 0, true); if (!q) return null; soft = q.soft ? .3 : 0; const f = q.soft ? inkOn(s, q.bg) : onGround(s, q.bg); lg = { show: true, scheme: sc, marks: mark(q.g, q.x, q.y, q.h, f), box: [q.x, q.y, q.w, q.h], bg: q.bg, f }; }
  return finish(s, D, { rank: (sc === 'corner' ? 1 : sc === 'heading' ? .3 : sc === 'shield' ? .8 : .6) - soft, PP, ph, G, lg, panels, panel: { x: box[0], y: y0, w: box[2], h: bh }, z, text: T, bg: col[0], web: webSpot(s, D, G, [...av, ...(lg ? [lg.box] : [])]) });
}
function inFrame(s, D, sc) {
  const { W, H, S, P } = D, solid = solidOf(s), wide = W / H > 1.5, PP = solid ? { ...P, ground: solid, layers: [] } : P, z = s.psize, e = Math.min(W, H) * (W4(s) ? .09 : .105) * Math.max(.45, 1 + (1 - z) * (z < 1 ? 3.4 : 1.2));
  const pan = { x: e, y: e, w: W - e * 2, h: H - e * 2 }, ps = sc === 'strip' ? Math.min(pan.w * .22, S * .19) : 0, kk = pan.w * (wide ? .15 : .28) / WW, dp = 574.48 * kk, up = !s.fv, nx = s.fh ? pan.x + pan.w * .2 : pan.x + (pan.w - ps) * .8, Q = x => (nx + (x - TIP) * kk).toFixed(1), Y = y => (up ? pan.y + y * kk : pan.y + pan.h - y * kk).toFixed(1), yb = up ? pan.y + pan.h : pan.y;
  const panels = [{ d: `M${pan.x + pan.w} ${Y(0)}L${Q(WW)} ${Y(0)}` + WING.map(c => 'C' + c.map((v, q) => q % 2 ? Y(v) : Q(v)).join(' ')).join('') + `L${pan.x} ${Y(0)}L${pan.x} ${yb}L${pan.x + pan.w} ${yb}Z`, t: PLAIN, f: '#F6FCFD', o: 1, hit: (x, y) => x > pan.x && x < pan.x + pan.w && y > pan.y && y < pan.y + pan.h && (up ? y - pan.y : pan.y + pan.h - y) > depthAt((x - nx) / kk) * kk }];
  const g = Math.min(pan.w, pan.h) * (W4(s) ? .16 : .075), ld = sc === 'heading' ? logoBox(s, D, versionOf(s, sc)) : null, top = up ? dp + g * .6 : g, bot = up ? g : dp + g * .6; let lx = pan.x + g, aw = pan.w - ps - g * 2, ay = pan.y + top, ah = pan.h - top - bot, photo = null, lead = null;
  if (W4(s) && ld) { lead = { ...ld, x: lx, y: pan.y + (pan.h - ld.h) / 2 }; lx += ld.w + S * .05; aw -= ld.w + S * .05; ay = pan.y + g; ah = pan.h - g * 2; }
  else if (ld) { const sc2 = Math.min(1, aw / ld.w); ld.w *= sc2; ld.h *= sc2; lead = { ...ld, x: lx, y: pan.y + (up ? g : g) }; const t = Math.max(ay, lead.y + ld.h + S * .04); ah -= t - ay; ay = t; }
  if (s.img) { if (wide) { const w = aw * .42; photo = [lx + aw - w, ay, w, ah]; aw -= w + g * .8; } else { const h = ah * .4; photo = [lx, ay + ah - h, aw, h]; ah -= h + g * .7; } }
  const webZ = S * .0165, hasWeb = !!s.web.trim() && !W4(s) && !s.img; if (hasWeb) ah -= webZ + g * .6;
  let b = null; for (let q = 0; q < 16; q++) { const hs = Math.min(S * .1, S * .092 * (.6 + z * .4)) * Math.pow(.92, q), t = block(s, S, hs, aw, { z: Math.min(1, .45 + z * .55) }); if (t.hl.length <= (hs > S * .062 ? 3 : 5) && t.hw <= aw + 1 && t.h <= ah) { b = t; break; } } if (!b) return null;
  const ty = s.img && !wide || !ld && !wide ? ay + (s.img ? 0 : Math.min(ah - b.h, ah * .12)) : ld && !W4(s) ? ay + (s.img ? 0 : (ah - b.h) * .3) : ay + (ah - b.h) / 2, T = { ...b, x: lx, y: ty }, G = null; let lg;
  if (sc === 'strip') { const bg = '#C7ECFB', f = s.pal === 'blue' ? '#1B80A9' : '#551BB5', x = pan.x + pan.w - ps, pad = ps * .16, LG = window.VLOGO, mk = LG.mark, nm = LG.nameStack, mw = ps * .5, mh = mw * mk.h / mk.w, nw = Math.min(ps - pad * 1.3, pan.h * .3 * nm.w / nm.h), nh = nw * nm.h / nm.w; lg = { show: true, scheme: sc, box: [x, pan.y, ps, pan.h], bg, f, marks: [{ d: `M${x} ${pan.y}h${ps}v${pan.h}h${-ps}Z`, t: PLAIN, f: bg }, ...mark(mk, x + (ps - mw) / 2, pan.y + pad * 1.3, mh, f), ...mark(nm, x + (ps - nw) / 2, pan.y + pan.h - pad * 1.2 - nh, nh, f)] }; }
  if (lead) { const f = onGround(s, '#F6FCFD'); lg = { show: true, scheme: sc, marks: mark(lead.g, lead.x, lead.y, lead.h, f), box: [lead.x, lead.y, lead.w, lead.h], bg: '#F6FCFD', f }; }
  const X = window.VTEXT, web = hasWeb ? { t: s.web.toUpperCase(), x: lx, y: pan.y + pan.h - (up ? g : dp + g * .4) - webZ, z: webZ, h: webZ, w: X.width('label', s.web.toUpperCase(), webZ), ink: '#1C1351' } : null;
  return finish(s, D, { rank: sc === 'strip' ? 1 : .8, PP, ph: -1, lg, panels, panel: pan, z, text: T, bg: '#F6FCFD', rectPhoto: photo, web });
}
function finish(s, D, q) {
  const { W, H, S, C, m } = D, P = q.PP || D.P, ph = q.ph ?? -1, panels = q.panels || [], inR = (b, x, y) => b && x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3];
  const at = (x, y) => { let c = colorAt(P, ph, x, y)[0]; panels.forEach(l => { if (l.hit(x, y)) c = l.f; }); return inR(q.rectPhoto, x, y) ? 'photo' : c; };
  let bb = q.rectPhoto || [0, 0, W, H]; if (ph >= 0 && P.layers.length) { let x0 = W, y0 = H, x1 = 0, y1 = 0; for (let i = 0; i <= 40; i++) for (let k = 0; k <= 40; k++) { const x = W * i / 40, y = H * k / 40; if (colorAt(P, ph, x, y)[0] === 'photo') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } const e = S * .03; bb = [Math.max(0, x0 - e), Math.max(0, y0 - e), Math.min(W, x1 + e) - Math.max(0, x0 - e), Math.min(H, y1 + e) - Math.max(0, y0 - e)]; }
  const ops = [{ d: `M0 0h${W}v${H}h${-W}Z`, t: PLAIN, f: ph === 0 ? PHOTO : P.ground }]; if (ph === 0) ops.push({ photo: true }); P.layers.forEach((l, i) => ops.push(ph === i + 1 ? { photo: true, d: l.d, t: l.t } : l)); ops.push(...panels); if (q.rectPhoto) { const r = q.rectPhoto; ops.push({ photo: true, d: `M${r[0]} ${r[1]}h${r[2]}v${r[3]}h${-r[2]}Z`, t: PLAIN }); }
  return { W, H, S, C, m, inW: W, ops, at, plain: !!q.plain, over: !!q.over, lost: !!q.lost, rank: q.rank || 0, photoOn: ph >= 0 || !!q.rectPhoto, px: bb[0], py: bb[1], pw: Math.max(1, bb[2]), ph: Math.max(1, bb[3]), panel: q.panel || null, z: q.z || 1, text: q.text || { x: 0, y: 0, w: 0, h: 0, hs: 1, tw: 1, hl: [], bl: [] }, ink: q.bg ? inkOn(s, q.bg) : '#1C1351', hi: q.bg ? hiOn(s, q.bg) : null, bg: q.bg, web: q.web || null, lg: q.lg || { show: false, scheme: '', marks: [], box: null } };
}
const schemesFor = s => { if (!s.logo) s = { ...s, logo: 'lockup' }; const D = compose(s), a = D.lg.scheme, ok = schemesOf(s).filter(q => { const r = compose({ ...s, scheme: q }); return !r.lost && !r.moved && r.lg.scheme === q; }), auto = compose({ ...s, scheme: 'auto' }).lg.scheme; return [auto, ...ok.filter(q => q !== auto)].filter(Boolean); };
const schemeOf = s => compose(s).lg.scheme;
const sizeRange = s => s.hold === 'frame' ? [.5, 1.6] : [.5, compose({ ...s, psize: 2 }).z];
window.VSTUDIO = { FAR, PANEL: HOLD, BGS, solidOf, sizeRange, compose, areas, inkOn, con, placeLogo: (s, a) => a.lg, TONES, FORMS, ARRS, HOLDS, RATIOS, LOGOS, SCHEMES, VERSIONS, schemesFor, schemeOf, versionOf, DEF, SCENE, PHOTO };
})();
