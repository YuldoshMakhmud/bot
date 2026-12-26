/* Shokolad modellari: hammasi kod bilan chiziladi, rasm yoki tashqi model yo'q.
   Har bir shokolad x=0 tekisligida ikkiga bo'linadi, kesimida ichi ko'rinadi. y: tepaga, z: ko'z tomonga. */
import * as T from "./three.js";

const V = (x, y, z = 0) => new T.Vector3(x, y, z);
const lerpN = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const pw = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const lump = (p, k, a) => a * (Math.sin(p.x * k + 1.3) * Math.sin(p.y * k * 1.1 + .4) * Math.sin(p.z * k * .9 + 2.1) + .5 * Math.sin(p.x * k * 2.1 + p.y * k * 1.7) * Math.sin(p.z * k * 2.3 + .7));

/* (u,v) sirt */
function loft(fn, nu, nv) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = fn(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(i / nu, j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
/* choklarni yopishtirib, silliq normal */
function seal(g) { g.deleteAttribute("uv"); if (g.attributes.normal) g.deleteAttribute("normal"); g = T.mergeVertices(g, 1e-4); g.computeVertexNormals(); return g; }
/* x=0 ning bir tomonidagi uchburchaklar */
function half(g, side) {
  const p = g.attributes.position, old = g.index.array, idx = [];
  for (let i = 0; i < old.length; i += 3) if (Math.max(p.getX(old[i]) * side, p.getX(old[i + 1]) * side, p.getX(old[i + 2]) * side) >= -1e-6) idx.push(old[i], old[i + 1], old[i + 2]);
  const h = g.clone(); h.setIndex(idx); return h;
}
const tube = (pts, r, n = 60, seg = 7) => { const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, "centripetal"), n, r, seg); g.deleteAttribute("uv"); return g; };
const tint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute("color", new T.Float32BufferAttribute(a, 3)); g.deleteAttribute("uv"); return g; };
/* notekis bo'lakcha: yong'oq, pista, meva */
function bit(p, s, c, squash = [1, 1, 1], seg = 7) {
  const g = new T.SphereGeometry(s, seg, Math.max(4, seg - 2)), a = g.attributes.position, k = rnd() * 9;
  for (let i = 0; i < a.count; i++) { const v = V(a.getX(i), a.getY(i), a.getZ(i)), m = 1 + .28 * Math.sin(v.x / s * 2.1 + k) * Math.cos(v.y / s * 2.3 + k) + .12 * Math.sin(v.z / s * 3 + k); a.setXYZ(i, v.x * m * squash[0], v.y * m * squash[1], v.z * m * squash[2]); }
  g.rotateX(rnd() * 6); g.rotateY(rnd() * 6); g.computeVertexNormals(); g.translate(p.x, p.y, p.z); return tint(g, new T.Color(c).multiplyScalar(.82 + rnd() * .36));
}
/* butun funduk: uchli, pastki qismi och */
function hazel(p, s, rx = 0, rz = 0) {
  const g = loft((u, v) => { const a = u * Math.PI, r = Math.sin(a) * (1 - .1 * Math.cos(a)), y = Math.cos(a) * 1.02 + .16 * Math.pow(Math.max(0, Math.cos(a)), 7); return V(Math.cos(v * TAU) * r * s, y * s, Math.sin(v * TAU) * r * s); }, 18, 32);
  const a = g.attributes.position, c = new Float32Array(a.count * 3), lo = new T.Color("#d3a670"), hi = new T.Color("#8a4b1f"), k = new T.Color();
  for (let i = 0; i < a.count; i++) { const y = a.getY(i) / s, t = Math.atan2(a.getZ(i), a.getX(i)); k.copy(lo).lerp(hi, smooth(-.75, -.35, y + .06 * Math.sin(t * 9)) * (.7 + .3 * Math.sin(t * 8 + .4))); c.set([k.r, k.g, k.b], i * 3); }
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.deleteAttribute("uv"); g.computeVertexNormals(); return g.rotateX(rx).rotateZ(rz).translate(p.x, p.y, p.z);
}

/* ---------- Shakllar: g (sirt), out (x=0 kesim chizig'i, [z,y]) ---------- */
/* aylanma jism: prof(t) -> [r, y], t: 0 tepa, 1 past */
function turned(prof, warp = p => p, nu = 54, nv = 80) {
  const at = (t, a) => { const [r, y] = prof(t); return warp(V(Math.sin(a) * r, y, Math.cos(a) * r)); };
  const out = []; for (let i = 0; i <= 60; i++) { const p = at(i / 60, 0); out.push([p.z, p.y]); } for (let i = 59; i > 0; i--) { const p = at(i / 60, Math.PI); out.push([p.z, p.y]); }
  return {g: seal(loft((u, v) => at(u, -v * TAU), nu, nv)), out};
}
/* tik turgan yostiqsimon jism: R(a) kontur, front(u,a), back(u,a) qalinlik, cy markaz */
function puff(R, front, back, cy, nu = 70, nv = 200) {
  const at = (u, a, f) => { const r = R(a) * u; return V(Math.cos(a) * r, cy + Math.sin(a) * r, f(u, a)); };
  const e = u => Math.sin(u * Math.PI / 2);
  const g = T.mergeGeometries([loft((u, v) => at(e(u), v * TAU, front), nu, nv), loft((u, v) => at(e(u), -v * TAU, (q, a) => -back(q, a)), Math.round(nu * .6), nv)]);
  const out = [], up = Math.PI / 2, dn = -Math.PI / 2, n = 40, add = (u, a, f, s) => { const p = at(e(u), a, f); out.push([s * p.z, p.y]); };
  for (let i = n; i >= 0; i--) add(i / n, up, front, 1); for (let i = 1; i <= n; i++) add(i / n, dn, front, 1); for (let i = n - 1; i >= 0; i--) add(i / n, dn, back, -1); for (let i = 1; i < n; i++) add(i / n, up, back, -1);
  return {g: seal(g), out};
}
/* to'rtburchak plitka: chetlari yumaloq, old tomoni bo'laklangan */
function slab(w, h, d, r, relief, nx, ny) {
  const ax = n => { const a = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; a.push(Math.sign(t) * (1 - Math.pow(1 - Math.abs(t), 1.35))); } return a; };
  const X = ax(nx), Y = ax(ny), hw = w / 2, hh = h / 2;
  const z = (x, y) => { const q = Math.min(hw - Math.abs(x), hh - Math.abs(y)), cx = Math.max(0, Math.abs(x) - hw + r), cy = Math.max(0, Math.abs(y) - hh + r), c = Math.min(1, Math.hypot(cx, cy) / r); return q <= 0 ? 0 : d * Math.sqrt(Math.max(0, 1 - c * c)); };
  const round = (x, y) => { const cx = Math.abs(x) - hw + r, cy = Math.abs(y) - hh + r; if (cx > 0 && cy > 0) { const l = Math.hypot(cx, cy); if (l > r) return [Math.sign(x) * (hw - r + cx / l * r), Math.sign(y) * (hh - r + cy / l * r)]; } return [x, y]; };
  const f = (x, y) => { const k = z(x, y); return k + (k > 0 ? relief(x, y) * Math.min(1, k / d * 1.2) : 0); };
  const pt = (i, j, s) => { const [x, y] = round(X[i] * hw, Y[j] * hh); return V(x, y + hh, s > 0 ? f(x, y) : -z(x, y)); };
  const g = T.mergeGeometries([1, -1].map(s => loft((u, v) => pt(Math.round((s > 0 ? u : 1 - u) * nx), Math.round(v * ny), s), nx, ny)));
  /* loft uchun yo'nalish: u -> x, v -> y, old tomonga qaragan */
  for (const q of [g]) { const a = q.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } }
  const out = []; for (let j = 0; j <= ny; j++) { const y = Y[j] * hh; out.push([f(0, y), y + hh]); } for (let j = ny - 1; j > 0; j--) { const y = Y[j] * hh; out.push([-z(0, y), y + hh]); }
  return {g: seal(g), out, f};
}

/* ---------- Kesim rasmlari ---------- */
function paintTex(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; seed = 91; fn(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
const speck = (x, w, h, n, cols, a, b) => { for (let i = 0; i < n; i++) { x.fillStyle = cols[Math.floor(rnd() * cols.length)]; const r = a + rnd() * (b - a); x.beginPath(); x.ellipse(rnd() * w, rnd() * h, r, r * (.5 + rnd() * .5), rnd() * 6, 0, 7); x.fill(); } };
const FILL = {
  ganash: () => paintTex(256, 256, (x, w, h) => { x.fillStyle = "#5b2f1b"; x.fillRect(0, 0, w, h); speck(x, w, h, 900, ["#6a3a23", "#4d2514", "#74452c"], .6, 2.4); }),
  murabbo: () => paintTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w * .45, h * .4, 10, w / 2, h / 2, w * .62); g.addColorStop(0, "#e2304a"); g.addColorStop(1, "#9c0f26"); x.fillStyle = g; x.fillRect(0, 0, w, h); speck(x, w, h, 70, ["#f2697a", "#7e0a1c"], 2, 7); speck(x, w, h, 46, ["#f3c56e"], 1.4, 2.6); }),
  yongoq: () => paintTex(256, 256, (x, w, h) => { x.fillStyle = "#a8703f"; x.fillRect(0, 0, w, h); speck(x, w, h, 700, ["#c08a55", "#935c30", "#d6a873"], 1, 4); }),
  magiz: () => paintTex(128, 128, (x, w, h) => { x.fillStyle = "#ecd0a0"; x.fillRect(0, 0, w, h); speck(x, w, h, 160, ["#f5e0ba", "#dcb880"], 1, 5); x.strokeStyle = "#c79c62"; x.lineWidth = 3; x.beginPath(); x.moveTo(w * .5, h * .16); x.quadraticCurveTo(w * .56, h * .5, w * .5, h * .84); x.stroke(); }),
  pista: () => paintTex(384, 256, (x, w, h) => { x.fillStyle = "#8c9a35"; x.fillRect(0, 0, w, h); speck(x, w, h, 500, ["#9fae45", "#74832a", "#b4bf5c"], 1, 4); x.lineCap = "round"; for (let i = 0; i < 210; i++) { const a = rnd() * w, b = rnd() * h, l = 18 + rnd() * 46, t = (rnd() - .5) * 1.6; x.strokeStyle = ["#dfa24c", "#eebf6d", "#c5842f"][i % 3]; x.lineWidth = 1.6 + rnd() * 1.8; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + l * .5, b + l * t * .3 - 7, a + l, b + l * t * .6); x.stroke(); } speck(x, w, h, 40, ["#5f7a22", "#b9cc62"], 3, 7); }),
  qulupnay: () => paintTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * .52, 4, w / 2, h * .5, w * .54); g.addColorStop(0, "#fff0ea"); g.addColorStop(.3, "#ffd3cc"); g.addColorStop(.62, "#f4776f"); g.addColorStop(1, "#d3202a"); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = "#ffe4de88"; x.lineWidth = 2; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * w * .15, h / 2 + Math.sin(a) * h * .2); x.lineTo(w / 2 + Math.cos(a) * w * .43, h / 2 + Math.sin(a) * h * .45); x.stroke(); } }),
};
const texs = {}, fill = k => texs[k] ??= new T.MeshPhysicalMaterial({map: FILL[k](), roughness: k === "murabbo" ? .16 : .62, clearcoat: k === "murabbo" ? 1 : .15, side: T.DoubleSide});
/* kesim yuzasi: konturni t qalinlikka ichkariga qisqartirish */
function face(out, t, side, lift, dy = 0) {
  const zs = out.map(p => p[0]), ys = out.map(p => p[1]), z0 = Math.min(...zs), z1 = Math.max(...zs), y0 = Math.min(...ys), y1 = Math.max(...ys), cz = (z0 + z1) / 2, cy = (y0 + y1) / 2, sz = 1 - 2 * t / (z1 - z0), sy = 1 - 2 * t / (y1 - y0);
  const g = new T.ShapeGeometry(new T.Shape(out.map(([z, y]) => new T.Vector2(cz + (z - cz) * sz, cy + (y - cy) * sy + dy)))), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const z = p.getX(i), y = p.getY(i); uv.setXY(i, (z - z0) / (z1 - z0), (y - y0) / (y1 - y0)); p.setXYZ(i, -side * lift, y, z); n.setXYZ(i, -side, 0, 0); }
  if (side < 0) { const a = g.index.array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }
  return g;
}

/* ---------- Yettita shokolad ---------- */
const heartR = (() => { const pts = []; for (let i = 0; i <= 720; i++) { const t = i / 720 * TAU, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 1.5; pts.push([Math.atan2(y, x), Math.hypot(x, y)]); } pts.sort((a, b) => a[0] - b[0]);
  const f = pts[0], l = pts[pts.length - 1]; pts.unshift([l[0] - TAU, l[1]]); pts.push([f[0] + TAU, f[1]]);
  const raw = a => { a = Math.atan2(Math.sin(a), Math.cos(a)); let lo = 0, hi = pts.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; pts[m][0] < a ? lo = m : hi = m; } const [a0, r0] = pts[lo], [a1, r1] = pts[hi]; return (a1 > a0 ? r0 + (r1 - r0) * clamp((a - a0) / (a1 - a0), 0, 1) : r0) * .0335; };
  /* uchi va o'yig'i biroz yumaloqlanadi */
  const tab = Array.from({length: 721}, (_, i) => { let v = 0, w = 0; for (let k = -10; k <= 10; k++) { const q = 11 - Math.abs(k); v += raw(i / 720 * TAU + k * .013) * q; w += q; } return v / w; });
  return a => { const x = ((a / TAU) % 1 + 1) % 1 * 720, i = Math.floor(x); return lerpN(tab[i], tab[Math.min(720, i + 1)], x - i); }; })();

const MAKE = {
  yurak() {
    const d = .27, z = (u, a) => d * Math.pow(Math.max(0, 1 - Math.pow(u, 2.6)), .52), cy = .53, s = puff(heartR, z, (u, a) => z(u, a) * .8, cy, 42, 128), dz = [];
    const on = (x, y) => { const r = Math.hypot(x, y), R = heartR(Math.atan2(y, x)); return r > R * .985 ? null : V(x, cy + y, z(r / R) + .006); };
    for (let i = 0; i < 9; i++) { const c = -.56 + i * .135, pts = []; for (let k = 0; k <= 44; k++) { const t = k / 44, p = on(c + t * .34 + .012 * Math.sin(k * .9 + i), .5 - t * 1.02); if (p) pts.push(p); } if (pts.length > 6) dz.push(tube(pts, .0125, 50)); }
    return {...s, drizzle: dz, layers: [[.05, "murabbo"]], lean: -.13, top: .92, open: 1.12, gap: .33};
  },
  plitka() {
    const w = .84, h = 1.12, cx = 4, ry = 5, s = slab(w, h, .075, .05, (x, y) => { const m = .035, q = (v, L, n) => { const c = (L - 2 * m) / n, t = ((v + L / 2 - m) % c + c) % c, e = Math.min(t, c - t); return v < -L / 2 + m || v > L / 2 - m ? 0 : smooth(.004, .036, e); }; const a = q(x, w, cx), b = q(y, h, ry); return .062 * Math.min(a, b); }, 88, 110);
    const nuts = []; for (const [x, y, k] of [[-.3, .98, 1], [.12, .76, 1], [.3, .34, 1], [-.1, .33, 1], [-.32, .55, 1]]) nuts.push(hazel(V(x, y, s.f(x, y - h / 2) + .012), .062, rnd() * 2, rnd() * 2));
    return {...s, nuts, layers: [], specks: 1, lean: -.2, top: 1.08, open: .5, gap: .16, tilt: .1};
  },
  tryufel() {
    const w = p => p.clone().add(V(p.x, p.y - .46, p.z).normalize().multiplyScalar(lump(p, 9, .022) + lump(p, 23, .006))), s = turned(t => { const a = t * Math.PI; return [Math.sin(a) * .47, .45 + Math.cos(a) * .45]; }, w), nuts = [];
    for (let i = 0; i < 250; i++) { const y = 1 - (i + .5) / 250 * 1.72, a = i * 2.39996, r = Math.sqrt(1 - y * y), p = w(V(Math.cos(a) * r * .47, .45 + y * .45, Math.sin(a) * r * .47)); nuts.push(bit(p, .014 + rnd() * .017, rnd() > .3 ? "#d9a662" : "#a4632d", [1.3, .8, 1], 6)); }
    return {...s, nuts, layers: [[.045, "ganash"]], top: .9, open: 1.12, gap: .5, shrink: .28};
  },
  funduk() {
    const prof = t => { if (t < .62) { const a = t / .62 * Math.PI / 2; return [Math.pow(Math.sin(a), .92) * .46, .16 + Math.cos(a) * .5]; } const q = (t - .62) / .38; if (q < .5) return [.46 + .035 * Math.sin(q * TAU), .16 - q * .26]; return [.46 * (1 - Math.pow((q - .5) * 2, 3)), .03 - .03 * smooth(.5, .7, q)]; };
    const s = turned(prof), sp = []; for (let i = 0; i <= 230; i++) { const t = .12 + i / 230 * .46, a = i / 230 * TAU * 5.5, [r, y] = prof(t); sp.push(V(Math.sin(a) * (r + .004), y + .006, Math.cos(a) * (r + .004))); }
    const crumbs = []; for (let i = 0; i < 90; i++) { const a = rnd() * TAU, q = rnd(), [r, y] = prof(.63 + q * .16); crumbs.push(bit(V(Math.sin(a) * r, y, Math.cos(a) * r), .016 + rnd() * .014, "#cf9a58", [1.2, .8, 1], 6)); }
    return {...s, drizzle: [tube(sp, .0125, 460)], nuts: [hazel(V(0, .775, 0), .15), ...crumbs], whole: 1, layers: [[.05, "yongoq"]], core: [.17, .33, "magiz"], top: .92, open: 1.12, gap: .5, shrink: .28};
  },
  pista() {
    const W = .56, H = .21, D = .36, sq = (a, b) => V(W * pw(Math.cos(b), .22) * pw(Math.cos(a), .24), H + H * pw(Math.sin(a), .24), D * pw(Math.cos(b), .24) * 1 * pw(Math.sin(a), 0) || 0);
    const at = (u, v) => { const a = (.5 - u) * Math.PI, b = v * TAU, c = pw(Math.cos(a), .3); return V(W * c * pw(Math.sin(b), .3), H + H * pw(Math.sin(a), .3) + .012 * Math.sin(b * 3 + 1) * (a > 0 ? 1 : 0), D * c * pw(Math.cos(b), .3)); };
    const s = {g: seal(loft((u, v) => at(u, -v), 48, 112)), out: []}; for (let i = 0; i <= 50; i++) { const p = at(i / 50, 0); s.out.push([p.z, p.y]); } for (let i = 49; i > 0; i--) { const p = at(i / 50, .5); s.out.push([p.z, p.y]); }
    const dz = [], nuts = []; for (let i = 0; i < 11; i++) { const x = -.45 + i * .088, p = []; p.push(V(x - .05, .16, D + .004), V(x - .03, .34, D - .002), V(x - .015, .413, D - .05)); for (let k = 1; k < 7; k++) p.push(V(x + k * .013, .428, D - .05 - k * (2 * D - .1) / 7)); dz.push(tube(p, .011, 60)); }
    for (let i = 0; i < 260; i++) { const x = (rnd() + rnd() - 1) * .5, z = (rnd() * 2 - 1) * .31; nuts.push(bit(V(x, .425 + rnd() * .02, z), .012 + rnd() * .024, ["#8fa83a", "#a9bf4e", "#6d8a2a", "#c3cf78"][i % 4], [1.2, .75, 1], 6)); }
    return {...s, drizzle: dz, nuts, layers: [[.045, "pista"]], top: .46, open: 1, gap: .42, raise: 1.12, pitch: .16, shrink: .38};
  },
  qulupnay() {
    const prof = (t, o = 0) => { const y = 1 - t, r = .43 * Math.pow(Math.sin(Math.PI * Math.pow(t * .935 + .002, 1.5)), .54); return [t <= 0 ? 0 : r + o, .1 + y * .9 + o * .8]; };
    const berry = turned(t => t > .985 ? [prof(.985)[0] * (1 - t) / .015, prof(.985)[1]] : prof(t)), edge = a => .56 + .05 * Math.sin(a * 3 + 1) + .1 * Math.pow(Math.max(0, Math.sin(a * 4 + .6)), 5) + .07 * Math.pow(Math.max(0, Math.sin(a * 5 + 2.4)), 7);
    const at = (u, a) => { const o = .024 * Math.sqrt(Math.max(0, 1 - Math.pow(u, 14))) + .012 * smooth(.8, .95, u) * (1 - smooth(.97, 1, u)), [r, y] = prof(u * edge(a), o); return V(Math.sin(a) * r, y, Math.cos(a) * r); };
    const g = seal(loft((u, v) => at(u, -v * TAU), 46, 112)), out = []; for (let i = 60; i >= 0; i--) { const p = at(i / 60, 0); out.push([p.z, p.y]); } for (let i = 1; i <= 60; i++) { const p = at(i / 60, Math.PI); out.push([p.z, p.y]); }
    const seeds = [], leaf = []; for (let i = 0; i < 150; i++) { const t = .3 + (i + .5) / 150 * .64, a = i * 2.39996, [r, y] = prof(t); if (t < edge(a) + .02) continue; const q = new T.SphereGeometry(.013, 7, 5).scale(.7, 1.35, .5).rotateY(a).translate(Math.sin(a) * (r + .001), y, Math.cos(a) * (r + .001)); seeds.push(tint(q, "#f0c25a")); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, L = .4 + rnd() * .1; const l = loft((u, v) => { const w = .1 * Math.sin(Math.PI * Math.pow(u, .7)) * (v - .5) * 2, r = .06 + u * L, y = .1 - .06 * Math.sin(u * Math.PI) + .1 * u * u + Math.abs(v - .5) * .05; return V(Math.sin(a) * r + Math.cos(a) * w, y, Math.cos(a) * r - Math.sin(a) * w); }, 16, 6); l.computeVertexNormals(); leaf.push(tint(l, i % 2 ? "#4f8a2c" : "#3c7424")); }
    const dz = []; for (let i = 0; i < 7; i++) { const p = [], y0 = .5 + i * .068; for (let k = 0; k <= 60; k++) { const a = -1.75 + k / 60 * 3.5, t = 1 - (y0 + .045 * Math.sin(a * 2.2) - .1) / .9; if (t < edge(a) * .96) { const [r, y] = prof(t, .03); p.push(V(Math.sin(a) * r, y, Math.cos(a) * r)); } else if (p.length) break; } if (p.length > 12) dz.push(tube(p, .0115, 60)); }
    return {g, out, body: berry, nuts: seeds, leaf, drizzle: dz, layers: [], top: 1, open: 1.12, gap: .46, shrink: .28};
  },
  mendiant() {
    const R = a => .49 + .012 * Math.sin(a * 3 + .5) + .008 * Math.sin(a * 5 + 2), d = .085, z = u => d * Math.pow(Math.max(0, 1 - Math.pow(u, 7)), .5), s = puff(R, u => z(u) + .004 * Math.sin(u * 9), u => z(u) * .7, .5, 32, 112), n = [], leaf = [], P = (x, y, k = 0) => V(x, .5 + y, d + k);
    n.push(hazel(P(-.2, .2, .035), .085, 1.2, .3), hazel(P(.25, -.02, .035), .08, .8, -.5), hazel(P(-.1, -.28, .035), .082, 1.4, 1));
    for (const [x, y] of [[.06, .3], [-.33, -.04], [.18, -.27], [.02, .02]]) n.push(bit(P(x, y, .02), .075, "#b3202c", [1.1, .8, .6], 14));
    for (const [x, y] of [[-.06, .13], [.3, .2], [-.24, -.2], [.1, -.13], [.33, -.2], [-.3, .33], [.2, .36], [-.02, -.42]]) n.push(bit(P(x, y, .012), .04, "#93b03c", [1.7, .8, .7], 10));
    for (const [x, y] of [[-.13, -.08], [.16, .14], [-.02, .42], [.02, -.24]]) n.push(bit(P(x, y, .014), .05, "#e39a2d", [1.3, .9, .6], 10));
    return {...s, nuts: n, layers: [], specks: 1, lean: -.16, top: .97, open: .55, gap: .14, tilt: .12};
  },
};

/* ---------- Shokolad materiali: yuqoridan quyilganda rang y bo'ylab almashadi ---------- */
function coatMat(o = {}) {
  const u = {uOld: {value: new T.Color("#6b3a1e")}, uNew: {value: new T.Color("#6b3a1e")}, uLine: {value: -9}, uSide: {value: 0}, uDraw: {value: 9}};
  const m = new T.MeshPhysicalMaterial({roughness: .3, clearcoat: .55, clearcoatRoughness: .16, specularIntensity: .8, ...o}); m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP; uniform float uLine;").replace("#include <begin_vertex>", `#include <begin_vertex>
      vP = position; { float w = .045*sin(atan(position.x, position.z)*5.+1.) + .03*sin(position.x*23.); float d = (position.y + w - uLine)/.055; transformed += normal * .024 * exp(-d*d); }`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP; uniform vec3 uOld, uNew; uniform float uLine, uSide, uDraw;")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n if (uSide*vP.x < -.0006 || vP.x > uDraw) discard;")
      .replace("#include <color_fragment>", "#include <color_fragment>\n float wv = .045*sin(atan(vP.x, vP.z)*5.+1.) + .03*sin(vP.x*23.); float wet = smoothstep(-.006, .006, vP.y + wv - uLine); diffuseColor.rgb = mix(uOld, uNew, wet);")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .12, wet * step(-5., uLine));");
  }; return m;
}
const plain = o => coatSplit(new T.MeshPhysicalMaterial(o));
/* oddiy materialni ham x=0 da kesish */
function coatSplit(m) { m.onBeforeCompile = s => { s.uniforms.uSide = m.userData.side; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vX;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvX = position.x;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vX; uniform float uSide;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n if (uSide*vX < -.0006) discard;"); }; return m; }

const dishGeo = (() => { let g; return () => { if (g) return g; const R = .7, n = 14; g = loft((u, v) => { const a = -v * TAU, f = 1 + .045 * smooth(.55, 1, u) * Math.abs(Math.sin(a * n / 2)) , over = u > .94 ? (u - .94) / .06 : 0, q = Math.min(u, .94) / .94, r = q * R * f, y = .028 + .095 * smooth(.52, 1, q) - .012 * smooth(.4, .52, q) + .012 * smooth(.6, 1, q) * Math.abs(Math.sin(a * n / 2)); return V(Math.sin(a) * r * (1 - over * .12), y - over * .07, Math.cos(a) * r * (1 - over * .12)); }, 34, 126); g.deleteAttribute("uv"); g.computeVertexNormals(); return g; }; })();
const porcelain = new T.MeshPhysicalMaterial({color: "#fff6ec", roughness: .28, clearcoat: 1, clearcoatRoughness: .08, side: T.DoubleSide});

export function build(kind) {
  seed = 7 + kind.length * 13; const s = MAKE[kind](), root = new T.Group(), piece = new T.Group(), halves = [], coats = [], draws = [];
  const add = (p, g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const cent = g => { g.computeBoundingBox(); return (g.boundingBox.min.x + g.boundingBox.max.x) / 2; };
  add(root, dishGeo(), porcelain);
  for (const side of [-1, 1]) {
    const h = new T.Group(), cap = new T.Group(), coat = coatMat(); coat.userData.u.uSide.value = side; coats.push(coat); add(h, half(s.g, side), coat);
    const flat = coatMat({side: T.DoubleSide, roughness: .5, clearcoat: .1}); coats.push(flat);
    const mine = l => (l || []).filter(g => cent(g) * side > 0 || (cent(g) === 0 && side > 0));
    if (s.body) { const m = plain({color: "#cf1322", roughness: .3, clearcoat: .7, clearcoatRoughness: .2}); m.userData.side = {value: side}; add(h, half(s.body.g, side), m); }
    if (s.drizzle) { const m = coatMat({roughness: .3}); m.userData.u.uSide.value = side; draws.push(m); add(h, half(T.mergeGeometries(s.drizzle), side), m); }
    const nuts = s.whole ? s.nuts : mine(s.nuts);
    if (nuts?.length) { const m = plain({vertexColors: true, roughness: .55, clearcoat: .25}); m.userData.side = {value: s.whole ? side : 0}; add(h, T.mergeGeometries(nuts), m); }
    if (s.leaf) add(h, T.mergeGeometries(mine(s.leaf)), new T.MeshStandardMaterial({vertexColors: true, roughness: .6, side: T.DoubleSide}));
    /* kesim */
    add(cap, face(s.out, .001, side, 0), flat); let k = 1;
    if (s.body) { add(cap, face(s.body.out, .004, side, .001), fill("qulupnay")); }
    for (const [t, f] of s.layers) add(cap, face(s.out, t, side, .002 * k++), fill(f));
    if (s.core) { const c = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; c.push([Math.cos(a) * s.core[0], s.core[1] + Math.sin(a) * s.core[0]]); } add(cap, face(c, 0, side, .006), new T.MeshStandardMaterial({color: "#8a4b1f", roughness: .6, side: T.DoubleSide})); add(cap, face(c, .014, side, .008), fill(s.core[2])); }
    if (s.whole) { const c = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; c.push([Math.cos(a) * .144, .775 + Math.sin(a) * .15]); } add(cap, face(c, .006, side, .003), fill("magiz")); }
    if (s.specks) { seed = 33; const ys = s.out.map(p => p[1]), zs = s.out.map(p => p[0]), y1 = Math.max(...ys), z1 = Math.max(...zs), z0 = Math.min(...zs), l = []; for (let i = 0; i < 16; i++) l.push(bit(V(0, .08 + rnd() * (y1 - .16), z0 * .55 + rnd() * (z1 * .5 - z0 * .55)), .018 + rnd() * .016, "#e3bd84", [.5, 1, 1], 8)); add(cap, T.mergeGeometries(l), new T.MeshStandardMaterial({vertexColors: true, roughness: .7})); }
    cap.visible = false; h.add(cap); h.userData = {side, cap}; piece.add(h); halves.push(h);
  }
  /* likopchaga oqib tushgan shokolad */
  const pr = s.lean ? .4 : .5, pud = loft((u, v) => { const a = -v * TAU, r = pr * (1 + .09 * Math.sin(a * 3 + 1) + .06 * Math.sin(a * 5 + 2.2) + .035 * Math.sin(a * 8)) * u * (s.lean ? 1.15 : 1); return V(Math.sin(a) * r * 1.08, .03 + .034 * Math.sqrt(Math.max(0, 1 - Math.pow(u, 5))), Math.cos(a) * r * .92); }, 14, 64), pm = coatMat(); coats.push(pm);
  const puddle = add(root, seal(pud), pm);
  piece.rotation.x = (s.lean || 0) + (s.pitch || 0); piece.position.y = .045 + (s.pitch ? .06 : 0); piece.scale.setScalar(s.raise || 1); root.add(piece);
  return {root, piece, halves, coats, draws, puddle, top: s.top * (s.raise || 1) + .05, open: s.open, gap: s.gap, tilt: s.tilt || 0, shrink: s.shrink ?? .12};
}
export {T, V, coatMat, clamp, smooth};
