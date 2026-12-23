/* One list of drawing steps per design, used by the preview, SVG, PNG and JPG alike. */
(function () {
const E = window.VSTUDIO, X = window.VTEXT;
const PLAIN = 'scale(1)', near = d => d.replaceAll(String(E.FAR), '14000');
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
function plan(s, plain) {
  const a = E.compose(s, plain), lg = a.lg, T = a.text, ops = [...a.ops, ...lg.marks], text = [];
  if (!a.plain && !a.lost) {
    let y = T.y; const flat = T.hl.join(' ').toLowerCase(), want = (s.hl || '').trim().replace(/\s+/g, ' ').toLowerCase(), from = want ? flat.indexOf(want) : -1, to = from + want.length; let c = 0; const over = [];
    T.hl.forEach((l, i) => {
      const p0 = Math.max(0, Math.min(l.length, from - c)), p1 = from < 0 ? 0 : Math.max(0, Math.min(l.length, to - c)), by = y + T.hs * (X.TYPE.heading.base + i * .92), sp = X.TYPE.heading.ls * T.hs, put = (str, x, f) => str.trim() && over.push({ d: X.line('heading', str, T.hs, x, by), t: PLAIN, f });
      if (from < 0 || p1 <= p0) put(l, T.x, a.ink); else { const A = l.slice(0, p0), B = l.slice(p0, p1), Z = l.slice(p1), xb = T.x + (A ? X.width('heading', A, T.hs) + sp : 0), wb = X.width('heading', B.trimEnd(), T.hs), xz = xb + X.width('heading', B, T.hs) + sp, e = T.hs * .07; text.push({ d: box(xb - e, by - T.hs * .72, wb + e * 2, T.hs * .92), t: PLAIN, f: a.hi.f }); put(A, T.x, a.ink); put(B, xb, a.hi.ink); put(Z, xz, a.ink); }
      c += l.length + 1;
    });
    text.push(...over); y += T.hl.length * T.hs * .92;
    if (T.hasBody) { y += T.g1; T.bl.forEach((l, i) => text.push({ d: X.line('body', l, T.bs, T.x, y + T.bs * (X.TYPE.body.base + i * 1.22)), t: PLAIN, f: a.ink })); y += T.bl.length * T.bs * 1.22; }
    if (T.hasBtn) { y += T.g2; const b = s.btn.toUpperCase(), z = T.ls, w = X.width('label', b, z) + z * 3.4, h = z * 3.3, e = Math.max(1, a.S * .0012), u = a.S * .005; text.push({ d: `M${T.x} ${y}h${w}v${h}h${-w}ZM${T.x + e} ${y + e}v${h - e - u}h${w - 2 * e}v${-(h - e - u)}Z`, t: PLAIN, f: a.ink }, { d: X.line('label', b, z, T.x + z * 1.7, y + (h - u) / 2 + z * .354), t: PLAIN, f: a.ink }); }
    if (a.web) text.push({ d: X.line('label', a.web.t, a.web.z, a.web.x, a.web.y + a.web.z * .85), t: PLAIN, f: a.web.ink });
  }
  return { a, lg, ops: ops.concat(text), photoBox: [a.px, a.py, a.pw, a.ph] };
}
/* where the photo sits: cover its area, then the person's zoom and position */
function photoRect(b, iw, ih, s) { const k = Math.max(b[2] / iw, b[3] / ih) * (s.pz || 1), w = iw * k, h = ih * k; return { x: b[0] + (b[2] - w) / 2 + (s.px || 0) * (w - b[2]) / 2, y: b[1] + (b[3] - h) / 2 + (s.py || 0) * (h - b[3]) / 2, w, h }; }
let uid = 0;
function toSVG(P, s, photo, o = {}) {
  const { a } = P, id = 'v' + (++uid), f = v => +v.toFixed(2);
  const pic = () => { if (photo) { const r = photoRect(P.photoBox, photo.w, photo.h, s); return `<image href="${o.href || photo.url}" x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}" preserveAspectRatio="none"/>`; } const b = P.photoBox; if (o.flat) return `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" fill="${E.PHOTO}"/>`; return `<svg x="${f(b[0])}" y="${f(b[1])}" width="${f(b[2])}" height="${f(b[3])}" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${E.SCENE.map(q => `<path d="${q.d}" fill="${q.f}"/>`).join('')}</svg>`; };
  let n = 0; const body = P.ops.map(l => { if (!l.photo) return `<path d="${o.file ? near(l.d) : l.d}"${l.t === PLAIN ? '' : ` transform="${l.t}"`} fill="${l.f}"${l.o < 1 ? ` fill-opacity="${l.o}"` : ''}/>`; if (!l.d) return pic(); const c = id + '-' + (++n); return `<clipPath id="${c}"><path d="${o.file ? near(l.d) : l.d}"${l.t === PLAIN ? '' : ` transform="${l.t}"`}/></clipPath><g clip-path="url(#${c})">${pic()}</g>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.W} ${a.H}"${o.file ? ` width="${a.W}" height="${a.H}"` : ' aria-hidden="true"'}>${o.file ? `<title>${o.title}</title><defs><clipPath id="${id}-page"><path d="${box(0, 0, a.W, a.H)}"/></clipPath></defs><g clip-path="url(#${id}-page)">${body}</g>` : body}</svg>`;
}
function matrix(t) { let m = [1, 0, 0, 1, 0, 0]; const mul = (a, b) => [a[0]*b[0]+a[2]*b[1], a[1]*b[0]+a[3]*b[1], a[0]*b[2]+a[2]*b[3], a[1]*b[2]+a[3]*b[3], a[0]*b[4]+a[2]*b[5]+a[4], a[1]*b[4]+a[3]*b[5]+a[5]]; for (const [, n, v] of t.matchAll(/(\w+)\(([^)]*)\)/g)) { const q = v.trim().split(/[ ,]+/).map(Number); m = mul(m, n === 'matrix' ? q : n === 'translate' ? [1, 0, 0, 1, q[0], q[1] || 0] : [q[0], 0, 0, q[1] ?? q[0], 0, 0]); } return m; }
function toCanvas(P, s, photo, k) {
  const { a } = P, c = document.createElement('canvas'); c.width = Math.round(a.W * k); c.height = Math.round(a.H * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  const set = t => { const m = matrix(t); x.setTransform(k*m[0], k*m[1], k*m[2], k*m[3], k*m[4], k*m[5]); };
  const pic = () => { x.setTransform(k, 0, 0, k, 0, 0); const b = P.photoBox; if (photo) { const r = photoRect(b, photo.w, photo.h, s); x.drawImage(photo.el, r.x, r.y, r.w, r.h); return; } const z = Math.max(b[2], b[3]) / 1000, ox = b[0] + (b[2] - 1000 * z) / 2, oy = b[1] + (b[3] - 1000 * z) / 2; x.beginPath(); x.rect(...b); x.clip(); x.setTransform(k * z, 0, 0, k * z, k * ox, k * oy); E.SCENE.forEach(q => { x.fillStyle = q.f; x.fill(new Path2D(q.d)); }); };
  P.ops.forEach(l => { x.save(); if (l.photo) { if (l.d) { set(l.t); x.clip(new Path2D(near(l.d))); } pic(); } else { set(l.t); x.globalAlpha = l.o || 1; x.fillStyle = l.f; x.fill(new Path2D(near(l.d)), l.d.length < 200 && /ZM/.test(l.d) ? 'evenodd' : 'nonzero'); } x.restore(); });
  return c;
}
window.VDRAW = { plan, toSVG, toCanvas, photoRect };
})();
