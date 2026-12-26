/* Orqa devordagi javonlar va ulardagi brend shokoladlar. Qadoqlar kod bilan chiziladi: brend nomi oddiy yozuvda,
   asl logotip va qadoq rasmi ishlatilmagan. Haqiqiy sotuvda ular o'rniga tovar surati qo'yiladi. */
import {T, V} from "./shokolad.js";

export const UNIT = {w: 1.08, h: 1.78, d: .21, x: 1.515, y: .72, z: -7.2, rows: 4, cols: 3, row: .38, col: .322, foot: .05};
const TAU = Math.PI * 2, W = UNIT.w, B = UNIT.foot, STR = B + UNIT.rows * UNIT.row;

const put = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute("color", new T.Float32BufferAttribute(a, 3)); g.deleteAttribute("uv"); return g; };
const box = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y + h / 2, z);
const ball = (r, x, y, z, sy = 1) => new T.SphereGeometry(r, 20, 14).scale(1, sy, 1).translate(x, y, z);
const rod = (r1, r2, h, x, y, z, n = 24) => new T.CylinderGeometry(r1, r2, h, n).translate(x, y + h / 2, z);

/* ---------- Yorliq rasmi ---------- */
function label(p, w, h) {
  const k = 400 / Math.max(w, h), c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
  const x = c.getContext("2d"), X = c.width, Y = c.height, wide = X > Y * 1.8; x.fillStyle = p.bg; x.fillRect(0, 0, X, Y); x.fillStyle = p.ac;
  if (!wide) ({
    wave() { x.beginPath(); x.moveTo(0, Y * .66); x.bezierCurveTo(X * .3, Y * .52, X * .6, Y * .84, X, Y * .64); x.lineTo(X, Y); x.lineTo(0, Y); x.fill(); },
    sun() { x.beginPath(); x.arc(X / 2, Y * 1.02, X * .47, 0, 7); x.fill(); },
    band() { x.fillRect(0, Y * .7, X, Y * .3); },
    squares() { const s = X / 5; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) x.fillRect(s * (i + 1) + 3, Y * .66 + j * s + 3, s - 6, s - 6); },
    dots() { for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(X * ((i * .37 + .07) % 1), Y * (.68 + (i * .23) % .28), X * .045, 0, 7); x.fill(); } },
    peak() { x.beginPath(); x.moveTo(0, Y); x.lineTo(X * .36, Y * .62); x.lineTo(X * .52, Y * .8); x.lineTo(X * .7, Y * .68); x.lineTo(X, Y); x.fill(); },
  })[p.art || "band"]();
  else { x.beginPath(); x.moveTo(X * .86, 0); x.lineTo(X, 0); x.lineTo(X, Y); x.lineTo(X * .8, Y); x.fill(); }
  const ls = (p.tag || p.brand).split("|"), top = wide ? Y / 2 : Y * (p.mid || .34), maxW = X * (wide ? .72 : .86); let f = wide ? Y * .56 : Y * .24;
  const font = s => `400 ${s}px "Dela Gothic One", sans-serif`; x.font = font(f); const m = Math.max(...ls.map(l => x.measureText(l).width)); f = Math.min(f, f * maxW / m); x.font = font(f);
  x.fillStyle = p.fg; x.textAlign = "center"; x.textBaseline = "middle"; ls.forEach((l, i) => x.fillText(l, wide ? X * .43 : X / 2, top + (i - (ls.length - 1) / 2) * f * 1.12));
  if (!wide) { if (Y > X) x.font = `600 ${Math.max(20, X * .085)}px Onest, sans-serif`; x.textAlign = "left"; if (Y > X) x.fillText(p.g + " g", X * .07, Y * .09); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- Qadoq shakllari: g (rangli bo'laklar), face [eni, bo'yi, x, y, z] yorliq joyi ---------- */
const FOIL = "#d9c9a0", WHITE = "#fbf4ea";
const SHAPE = {
  bar: p => ({g: [put(box(.176, .286, .018, 0, 0, 0), p.foil || FOIL), put(box(.184, .262, .024, 0, .012, 0), p.bg)], face: [.184, .262, 0, .143, .0125], d: .024, lean: 1}),
  slim: p => ({g: [put(box(.146, .3, .016), p.foil || FOIL), put(box(.154, .276, .021, 0, .012, 0), p.bg)], face: [.154, .276, 0, .15, .011], d: .021, lean: 1}),
  square: p => ({g: [put(box(.226, .204, .034, 0, 0, 0), p.bg), put(box(.25, .19, .006, 0, .007, 0), p.bg)], face: [.226, .204, 0, .102, .0175], d: .04, lean: 1}),
  prism: p => { const L = .3, H = .13, s = .075, q = [], tri = (...v) => v.forEach(k => q.push(...k)), A = -L / 2, Z = L / 2; for (const [z0, y0, z1, y1] of [[s, 0, 0, H], [0, H, -s, 0], [-s, 0, s, 0]]) tri([A, y0, z0], [Z, y0, z0], [Z, y1, z1], [A, y0, z0], [Z, y1, z1], [A, y1, z1]); tri([Z, 0, s], [Z, 0, -s], [Z, H, 0], [A, 0, -s], [A, 0, s], [A, H, 0]);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(q, 3)); g.setIndex(q.slice(0, q.length / 3).map((_, i) => i)); g.computeVertexNormals(); return {g: [put(g, p.bg)], prism: [L, H, s], d: .15}; },
  stick: p => ({g: [put(box(.27, .066, .05), p.bg), put(box(.292, .05, .004, 0, .008, 0), p.bg)], face: [.27, .066, 0, .033, .0255], d: .055, pile: 4}),
  carton: p => ({g: [put(box(.275, .235, .075), p.bg)], face: [.275, .235, 0, .1175, .038], d: .08}),
  tall: p => ({g: [put(box(.18, .27, .085), p.bg)], face: [.18, .27, 0, .135, .043], d: .09}),
  bag: p => { const g = new T.SphereGeometry(.5, 26, 20), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const q = v => Math.sign(v) * Math.pow(Math.abs(v) * 2, .42) / 2, x = q(a.getX(i)), y = q(a.getY(i)); a.setXYZ(i, x * .21 * (1 - .07 * Math.cos(y * 6)), y * .25 + .125, a.getZ(i) * .1); } g.computeVertexNormals(); return {g: [put(g, p.bg), put(box(.2, .02, .006, 0, .252, 0), p.bg)], face: [.21, .25, 0, .125, .001], puff: g, d: .1}; },
  egg: p => { const g = []; for (const [x, z] of [[-.075, 0], [.075, 0], [0, .045]]) { g.push(put(new T.SphereGeometry(.062, 24, 18, 0, TAU, 0, Math.PI / 2).scale(1, 1.45, 1).translate(x, .085, z), p.bg), put(new T.SphereGeometry(.062, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2).scale(1, 1.1, 1).translate(x, .085, z), p.ac), put(rod(.034, .045, .03, x, 0, z), WHITE)); } return {g, card: 1, d: .15}; },
  balls: p => { const g = [], r = .045; const at = (x, y, z) => { g.push(put(ball(r, x, y, z), p.ball), ...(p.cup ? [put(rod(r * 1.12, r * .74, r * .8, x, y - r * 1.02, z, 18), p.cup)] : [])); }; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) at((i - 1) * .097, r * 1.05, (j - .5) * .092); for (let i = 0; i < 2; i++) at((i - .5) * .097, r * 2.75, 0); g.push(put(box(.3, .006, .19, 0, -.004, 0), p.tray || WHITE)); return {g, card: 1, d: .17, z: .105}; },
  jar: p => ({g: [put(rod(.1, .1, .2, 0, 0, 0, 36), p.glass), put(rod(.086, .1, .02, 0, .2, 0, 36), p.glass), put(rod(.094, .094, .042, 0, .218, 0, 36), p.lid)], wrap: [.1014, .13, .035], d: .17}),
};
const paper = () => new T.MeshPhysicalMaterial({vertexColors: true, roughness: .42, clearcoat: .45, clearcoatRoughness: .3, side: T.DoubleSide});

function pack(p) {
  const s = SHAPE[p.kind](p), o = new T.Group(), add = (g, m) => { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; o.add(q); return q; }, ink = (w, h) => new T.MeshPhysicalMaterial({map: label(p, w, h), roughness: .42, clearcoat: .5, clearcoatRoughness: .25});
  const solid = T.mergeGeometries(s.g); add(solid, paper());
  if (s.puff) { const g = s.puff.clone(), a = g.attributes.position, n = [], uv = []; g.deleteAttribute("color"); for (let i = 0; i < a.count; i++) uv.push(a.getX(i) / .214 + .5, a.getY(i) / .25); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); add(g.translate(0, 0, .001), ink(.21, .25)); }
  else if (s.face) { const [w, h, x, y, z] = s.face; add(new T.PlaneGeometry(w, h).translate(x, y, z), ink(w, h)); }
  if (s.prism) { const [L, H, q] = s.prism, n = Math.atan2(q, H); add(new T.PlaneGeometry(L, Math.hypot(H, q)).rotateX(-n).translate(0, H / 2 + Math.sin(n) * .0012, q / 2 + Math.cos(n) * .0012), ink(L, Math.hypot(H, q))); }
  if (s.card) add(new T.PlaneGeometry(.2, .062).rotateX(-.22).translate(0, .031, s.d / 2 + .014), ink(.2, .062));
  if (s.wrap) { const [r, h, y] = s.wrap; add(new T.CylinderGeometry(r, r, h, 36, 1, true, -1.15, 2.3).translate(0, y + h / 2, 0), ink(r * 2.3, h)); }
  return {o, solid, s};
}

/* ---------- Javonning o'zi ---------- */
function arch(i) { const w = W / 2 - i, b = i ? B : 0, top = STR, rise = .21 - i, pts = [[-w, b], [w, b]]; for (let k = 0; k <= 32; k++) { const a = k / 32 * Math.PI; pts.push([Math.cos(a) * w, top + Math.pow(Math.sin(a), .8) * rise]); } pts.push([-w, b]); return pts; }
function strip(a, b, za, zb) { const pos = [], idx = []; a.forEach(([x, y], i) => pos.push(x, y, za, b[i][0], b[i][1], zb)); for (let i = 0; i < a.length - 1; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } let g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); return g; }
/* orqa devor: har bir tokcha ostida yumshoq soya */
let wallTex; function panel() { if (wallTex) return wallTex; const c = document.createElement("canvas"), k = 256; c.width = W * k; c.height = UNIT.h * k; const x = c.getContext("2d"), Y = y => c.height - y * k; x.fillStyle = "#fbe3d6"; x.fillRect(0, 0, c.width, c.height);
  const shade = (y0, y1, a) => { const g = x.createLinearGradient(0, Y(y0), 0, Y(y1)); g.addColorStop(0, `rgba(96,38,24,${a})`); g.addColorStop(1, "rgba(96,38,24,0)"); x.fillStyle = g; x.fillRect(0, Math.min(Y(y0), Y(y1)), c.width, Math.abs(Y(y0) - Y(y1))); };
  for (let r = 0; r < UNIT.rows; r++) { const y = B + r * UNIT.row; shade(y, y + .2, .5); if (r) shade(y - .02, y - .15, .62); } shade(UNIT.h - .04, UNIT.h - .26, .5);
  for (const d of [0, 1]) { const g = x.createLinearGradient(d ? c.width : 0, 0, d ? c.width * .8 : c.width * .2, 0); g.addColorStop(0, "rgba(96,38,24,.5)"); g.addColorStop(1, "rgba(96,38,24,0)"); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); }
  wallTex = new T.CanvasTexture(c); wallTex.colorSpace = T.SRGBColorSpace; return wallTex; }
function cabinet() {
  const o = new T.Group(), out = arch(0), inn = arch(.05), mid = arch(.012), D = UNIT.d, choc = new T.MeshPhysicalMaterial({color: "#5d2d17", roughness: .3, clearcoat: .6, clearcoatRoughness: .2, side: T.DoubleSide});
  const add = (g, m) => { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; o.add(q); };
  add(T.mergeGeometries([strip(out, out, 0, D - .012), strip(out, mid, D - .012, D), strip(mid, inn, D, D), strip(inn, inn, D, .004)]), choc);
  add(new T.ShapeGeometry(new T.Shape(inn.map(p => new T.Vector2(...p)))).translate(0, 0, .005), new T.MeshStandardMaterial({map: panel(), roughness: .9}));
  { const a = o.children[1].geometry.attributes; for (let i = 0; i < a.uv.count; i++) a.uv.setXY(i, a.position.getX(i) / W + .5, a.position.getY(i) / UNIT.h); }
  const sh = []; for (let r = 1; r < UNIT.rows; r++) sh.push(new T.BoxGeometry(W - .1, .022, D - .03).translate(0, B + r * UNIT.row - .011, D / 2 - .01)); add(T.mergeGeometries(sh), new T.MeshPhysicalMaterial({color: "#fff1e2", roughness: .4, clearcoat: .4}));
  return o;
}
/* joy: j -> javondagi o'rni */
export const slot = j => ({u: Math.floor(j / 12), r: Math.floor(j % 12 / 3), c: j % 3, x: (j % 3 - 1) * UNIT.col, y: B + (UNIT.rows - 1 - Math.floor(j % 12 / 3)) * UNIT.row});

export function shelves(list) {
  const root = new T.Group(), packs = [];
  [-1, 1].forEach((s, u) => {
    const g = cabinet(), back = []; g.position.set(s * UNIT.x, UNIT.y, UNIT.z + .01); root.add(g);
    list.slice(u * 12, u * 12 + 12).forEach((p, k) => {
      const j = u * 12 + k, a = slot(j), {o, solid, s: f} = pack(p), z = f.lean ? .125 : f.pile ? .13 : .1; o.position.set(a.x, a.y, z); if (f.lean) o.rotation.x = -.1; if (f.z) o.position.z = f.z; g.add(o);
      /* orqadagi zaxira donalar */
      const spare = (x, y, q, rx = 0) => back.push(solid.clone().rotateX(rx).translate(a.x + x, a.y + y, q));
      if (f.lean) { spare(.012, 0, z - .034, -.1); spare(-.01, 0, z - .066, -.1); }
      else if (f.pile) { const h = .067; o.position.y += h * 3; for (let q = 0; q < 4; q++) { if (q < 3) spare(q % 2 * .008, h * q, z); spare(0, h * q, z - .058); } }
      else if (f.prism) { o.position.z = .125; spare(0, .001, .078 - .02); }
      packs[j] = {o, home: o.position.clone(), rx: o.rotation.x, pop: 0, to: 0, u};
    });
    const m = new T.Mesh(T.mergeGeometries(back), paper()); m.castShadow = m.receiveShadow = true; g.add(m);
  });
  return {root, packs};
}
