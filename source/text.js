/* Text set from the fonts' own outlines, so the preview and every export are identical. */
(function () {
const F = window.VFONTS, TYPE = { heading: { ls: -.04, lh: .92, base: .807 }, body: { ls: -.02, lh: 1.22, base: .9425 }, label: { ls: .11, lh: 1, base: .85 } };
for (const f of Object.values(F)) { f.kern = new Map(); for (const [v, s] of Object.entries(f.k)) { const c = [...s]; for (let i = 0; i < c.length; i += 2) f.kern.set(c[i] + c[i + 1], +v); } }
const glyph = (f, ch) => f.g[ch] || f.g[' '];
function width(kind, str, size) { const f = F[kind], c = [...str]; let w = 0; c.forEach((ch, i) => { w += glyph(f, ch)[0] + (i ? f.kern.get(c[i - 1] + ch) || 0 : 0); }); return w * size / f.upm + Math.max(0, c.length - 1) * TYPE[kind].ls * size; }
function flow(kind, text, size, w) { const out = []; for (const para of text.split('\n')) { let cur = ''; for (const word of para.split(' ')) { const next = cur ? cur + ' ' + word : word; if (cur && width(kind, next, size) > w) { out.push(cur); cur = word; } else cur = next; } out.push(cur); } return out; }
/* headings get even lines; body copy avoids a single word on the last line */
function wrap(kind, text, size, w) {
  const L = flow(kind, text, size, w); if (L.length < 2 || L.length > 8 || text.includes('\n')) return L;
  if (kind === 'body' && L[L.length - 1].includes(' ')) return L;
  let lo = w * .5, hi = w; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (flow(kind, text, size, m).length > L.length) lo = m; else hi = m; } const B = flow(kind, text, size, hi); return B.every(l => width(kind, l, size) <= w + 1) ? B : L;
}
function line(kind, str, size, x, base) {
  const f = F[kind], k = size / f.upm, n = v => +v.toFixed(2); let d = '', prev = '';
  for (const ch of [...str]) { if (prev) x += (f.kern.get(prev + ch) || 0) * k + TYPE[kind].ls * size; let cmd = '', j = 0; const g = glyph(f, ch); for (const t of g[1].match(/[A-Z]|-?\d+/g) || []) { if (/[A-Z]/.test(t)) { cmd = t; j = 0; d += t; continue; } const isX = cmd === 'H' || (cmd !== 'V' && j % 2 === 0); d += (j ? ' ' : '') + n(isX ? x + t * k : base + t * k); j++; } x += g[0] * k; prev = ch; }
  return d;
}
const block = (kind, text, size, x, y, w) => wrap(kind, text, size, w).map((l, i) => line(kind, l, size, x, y + size * (TYPE[kind].base + i * TYPE[kind].lh))).join('');
const missing = (kind, text) => [...new Set([...text].filter(c => c !== '\n' && !F[kind].g[c]))];
window.VTEXT = { width, wrap, line, block, missing, TYPE };
})();
