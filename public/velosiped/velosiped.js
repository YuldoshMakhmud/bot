/* Velosiped modellari: hammasi kod bilan chiziladi, rasm yoki tashqi model yo'q.
   O'lchamlar metrda. x: oldinga, y: tepaga, z: o'ng tomonga (zanjir tomoni). */
import * as T from "./three.js";

const V = (x, y, z = 0) => new T.Vector3(x, y, z);
const UP = V(0, 1, 0);

/* ---------- Shakl yordamchilari ---------- */
function rod(a, b, r1, r2 = r1, seg = 14) {
  const d = b.clone().sub(a), g = new T.CylinderGeometry(r2, r1, d.length(), seg, 1);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize()));
  return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}
const bend = (pts, r, n = 40, seg = 10, closed = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts, closed, "centripetal"), n, r, seg, closed);
const ball = (p, r, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 16, 12).scale(sx, sy, sz).translate(p.x, p.y, p.z);
const box = (p, w, h, d, rz = 0) => new T.BoxGeometry(w, h, d).rotateZ(rz).translate(p.x, p.y, p.z);
const ring = (r, t, seg = 72, side = 10) => new T.TorusGeometry(r, t, side, seg);
/* z o'qi atrofidagi disk */
const disc = (p, r, w, seg = 32) => new T.CylinderGeometry(r, r, w, seg).rotateX(Math.PI / 2).translate(p.x, p.y, p.z);
/* (u,v) sirt */
function loft(fn, nu, nv) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = fn(i / nu, j / nv); pos.push(p.x, p.y, p.z); uv.push(i / nu, j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals(); return g;
}

/* ---------- Materiallar ---------- */
const std = o => new T.MeshStandardMaterial(o);
const M = {
  rubber: std({color: "#191a1b", roughness: .82}),
  tan: std({color: "#b98652", roughness: .75}),
  black: std({color: "#1c1d1f", roughness: .42, metalness: .35}),
  steel: std({color: "#d9dcdd", roughness: .2, metalness: 1}),
  dark: std({color: "#5b5f62", roughness: .34, metalness: 1}),
  leather: std({color: "#7a4323", roughness: .52, side: T.DoubleSide}),
  seat: std({color: "#202123", roughness: .6, side: T.DoubleSide}),
  wicker: std({color: "#c99a5f", roughness: .8}),
  lamp: std({color: "#fff7e0", emissive: "#ffe9b0", emissiveIntensity: .55, roughness: .2}),
  red: std({color: "#b3140f", emissive: "#7a0805", emissiveIntensity: .5, roughness: .3}),
};

/* ---------- Modellar geometriyasi ----------
   r: g'ildirak radiusi, w: shina yarim eni, wb: baza, cs: zanjir ayri uzunligi, bb: karetka balandligi,
   st: egar trubasi, post: egar ustuni, hta: rul burchagi, fork: vilka, head: rul stakani */
export const SHAPES = {
  shahar: {r: .345, w: .019, wb: 1.1, cs: .455, bb: .285, st: .44, post: .15, hta: 69, fork: .40, head: .17, frame: "step", bar: "swept", stem: .11, seat: "wide", wall: "tan", fender: 1, basket: 1, rack: 1, lamp: 1, spokes: 32, ring: .085, guard: 1},
  shosse: {r: .338, w: .014, wb: 1.0, cs: .412, bb: .27, st: .50, post: .19, hta: 73, fork: .375, head: .135, frame: "diamond", bar: "drop", stem: .02, seat: "slim", wall: "tan", disc: 1, gears: 1, deep: 1, spokes: 24, ring: .1},
  tog: {r: .37, w: .029, wb: 1.17, cs: .438, bb: .325, st: .41, post: .22, hta: 66, fork: .53, head: .115, frame: "slope", bar: "flat", barW: .39, stem: .015, seat: "slim", knobs: 1, susp: 1, disc: 1, gears: 1, spokes: 32, ring: .068},
  bola: {r: .205, w: .023, wb: .72, cs: .28, bb: .2, st: .235, post: .1, hta: 69, fork: .235, head: .1, frame: "slope", bar: "flat", barW: .25, rise: .09, stem: .05, seat: "wide", seatK: .78, fender: 1, spokes: 20, ring: .055, crank: .11, guard: 1, tassel: 1, bell: 1},
  yigma: {r: .245, w: .02, wb: 1.0, cs: .4, bb: .285, st: .27, post: .4, hta: 72, fork: .28, head: .11, frame: "fold", bar: "flat", barW: .27, stem: .36, seat: "slim", wall: "tan", fender: 1, rack: 1, gears: 1, spokes: 24, ring: .092, lamp: 1},
  tok: {r: .352, w: .025, wb: 1.13, cs: .465, bb: .29, st: .46, post: .16, hta: 69, fork: .425, head: .165, frame: "slope", fat: 1, bar: "swept", stem: .07, seat: "wide", disc: 1, fender: 1, rack: 1, lamp: 1, motor: 1, gears: 1, spokes: 32, ring: .08},
};

function wheel(s, front) {
  const g = {rubber: [], tan: [], black: [], steel: [], dark: []}, R = s.r - s.w, rim = R - s.w * .75;
  g.rubber.push(ring(R, s.w, 96, 14));
  if (s.wall) for (const z of [-1, 1]) g.tan.push(new T.TorusGeometry(R - s.w * .42, s.w * .3, 8, 96).scale(1, 1, 1.15).translate(0, 0, z * s.w * .72));
  if (s.knobs) for (let i = 0; i < 68; i++) for (const [z, o] of [[0, 0], [.62, .5], [-.62, .5]]) {
    const a = (i + o) / 68 * Math.PI * 2, rr = R + s.w * (z ? .84 : 1.02);
    g.rubber.push(new T.BoxGeometry(.009, .015, .014).rotateX(z * .75).translate(0, rr, z * s.w).rotateZ(a));
  }
  const h = s.deep ? .034 : .014, w = s.w * .82;
  const prof = [[rim + .004, -w], [rim, -w * 1.02], [rim - h, -w * .35], [rim - h - .002, 0], [rim - h, w * .35], [rim, w * 1.02], [rim + .004, w]].map(p => new T.Vector2(...p));
  (s.deep || s.knobs || s.motor ? g.black : g.steel).push(new T.LatheGeometry(prof, 96).rotateX(Math.PI / 2));
  const big = s.motor && !front, hr = big ? .085 : .021, hz = big ? .035 : .03;
  g[big ? "black" : "steel"].push(disc(V(0, 0), hr * (big ? 1 : .62), hz * 2));
  if (big) g.dark.push(ring(.07, .003, 40, 6).translate(0, 0, .037));
  for (const z of [-1, 1]) g.steel.push(disc(V(0, 0, z * hz), hr, .004));
  const inner = rim - h;
  for (let i = 0; i < s.spokes; i++) {
    const a = i / s.spokes * Math.PI * 2, z = i % 2 ? 1 : -1, b = a + (i % 4 < 2 ? 1 : -1) * (big ? .5 : 1.1);
    g.steel.push(rod(V(Math.cos(b) * hr, Math.sin(b) * hr, z * hz), V(Math.cos(a) * inner, Math.sin(a) * inner, z * .003), .0011, .0011, 4));
  }
  g.steel.push(rod(V(0, -inner, 0), V(0, -inner + .035, 0), .003, .002, 6));
  if (s.disc) {
    const z = -hz - .012, rr = s.knobs ? .088 : .076;
    g.steel.push(new T.TorusGeometry(rr, .006, 4, 48).scale(1, 1, .16).translate(0, 0, z));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.dark.push(rod(V(Math.cos(a) * .02, Math.sin(a) * .02, z), V(Math.cos(a + .4) * rr, Math.sin(a + .4) * rr, z), .003, .003, 5)); }
  }
  if (!front) { const n = s.gears ? 7 : 1; for (let i = 0; i < n; i++) g.dark.push(disc(V(0, 0, hz + .008 + i * .0042), .048 - i * .0042 - (n === 1 ? .012 : 0), .0018, 26)); }
  return g;
}

function saddle(s, p) {
  const wide = s.seat === "wide", L = (wide ? .25 : .275) * (s.seatK || 1), W = (wide ? .1 : .07) * (s.seatK || 1), k = wide ? .05 : .034;
  const top = loft((u, v) => {
    const x = u * L, half = Math.max(.001, (W * (1 - T_smooth(.18, .72, u)) + .019) * Math.sqrt(Math.min(1, u * 14 + .02)) * Math.sqrt(Math.min(1, (1 - u) * 12)));
    const a = v * Math.PI * 2, c = Math.cos(a), n = Math.sin(a);
    const curve = (wide ? .02 : .013) * (1 - T_smooth(0, .42, u)) - .007 * T_smooth(.72, 1, u);
    const y = n > 0 ? Math.pow(n, .7) * k * .45 : -Math.pow(-n, .6) * k * .55 * (1 - .35 * Math.abs(c));
    return V(p.x - L * .46 + x, p.y + curve + y, c * half);
  }, 34, 24);
  const rails = [-1, 1].map(z => bend([V(p.x - .085, p.y - .012, z * .032), V(p.x - .05, p.y - .04, z * .022), V(p.x + .04, p.y - .04, z * .02), V(p.x + .12, p.y - .012, z * .012)], .0035, 20, 6));
  return {top, rails};
}
const T_smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function mudguard(c, R, w, a0, a1) {
  return loft((u, v) => { const a = a0 + (a1 - a0) * u, t = (v - .5) * Math.PI * .92, rr = R + Math.cos(t) * w * .62; return V(c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr, Math.sin(t) * w); }, 44, 8);
}

/* Yozuv: ramadagi nom */
function label(text) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 64;
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.font = "700 46px Unbounded, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, 35, 500);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* ---------- Velosipedni yig'ish ---------- */
export function build(kind, brand) {
  const s = SHAPES[kind], root = new T.Group();
  const paint = new T.MeshPhysicalMaterial({color: "#fff", roughness: .34, metalness: .1, clearcoat: 1, clearcoatRoughness: .06, side: T.DoubleSide});
  const g = {paint: [], rubber: [], tan: [], black: [], steel: [], dark: [], leather: [], seat: [], wicker: [], lamp: [], red: []};
  const rad = Math.PI / 180, ha = s.hta * rad, sa = 73 * rad, brown = s.wall ? "leather" : "seat";
  const rear = V(0, s.r), front = V(s.wb, s.r);
  const bb = V(Math.sqrt(s.cs ** 2 - (s.r - s.bb) ** 2), s.bb);
  const sd = V(-Math.cos(sa), Math.sin(sa)), hd = V(-Math.cos(ha), Math.sin(ha));
  const along = (p, d, l) => p.clone().addScaledVector(d, l);
  const seatTop = along(bb, sd, s.st), rake = s.r * .13;
  const crown = along(front.clone().sub(V(Math.sin(ha) * rake, Math.cos(ha) * rake)), hd, s.fork), headTop = along(crown, hd, s.head);
  const saddleP = along(seatTop, sd, s.post).add(V(.005, .045));
  const tb = s.fat ? .026 : .0165, sw = s.w + .014;

  /* Rama */
  const P = g.paint, hLow = along(crown, hd, s.head * .24), hHigh = along(crown, hd, s.head * .78);
  P.push(rod(along(crown, hd, .004), headTop, .0225, .0225, 20), rod(V(bb.x, bb.y, -.036), V(bb.x, bb.y, .036), .024, .024, 20), rod(bb, along(seatTop, sd, .01), .0165, .0165));
  let down = [bb, hLow];
  if (s.frame === "step") {
    const mid = V(lerp(bb.x, hLow.x, .42), lerp(bb.y, hLow.y, .26));
    P.push(bend([bb, mid, V(lerp(bb.x, hLow.x, .74), lerp(bb.y, hLow.y, .6)), hLow], .0185, 40, 14));
    P.push(bend([along(bb, sd, .17), V(mid.x + .0, mid.y + .115), V(lerp(bb.x, hLow.x, .72), lerp(bb.y, hHigh.y, .68)), hHigh], .0145, 40, 14));
    down = [V(lerp(bb.x, hLow.x, .46), lerp(bb.y, hLow.y, .3)), V(lerp(bb.x, hLow.x, .72), lerp(bb.y, hLow.y, .575))];
  } else if (s.frame === "fold") {
    const a = V(bb.x - .02, bb.y + .13), b = hLow.clone();
    P.push(rod(a, b, .031, .027, 20), rod(bb, V(lerp(a.x, b.x, .3), lerp(a.y, b.y, .3)), .016));
    const m = a.clone().lerp(b, .52), an = Math.atan2(b.y - a.y, b.x - a.x);
    g.steel.push(box(m, .014, .072, .066, an)); g.black.push(box(V(m.x, m.y, .042), .07, .014, .012, an));
    down = [a, b];
  } else {
    P.push(rod(bb, hLow, tb * 1.18, tb * 1.1, 20));
    const drop = s.frame === "slope" ? .05 : .025;
    P.push(rod(along(seatTop, sd, -drop), hHigh, tb * .92, tb * .98, 20));
  }
  if (s.fat) { const a = bb.clone().lerp(hLow, .2), b = bb.clone().lerp(hLow, .76), n = V(-(b.y - a.y), b.x - a.x).normalize().multiplyScalar(.026); g.black.push(rod(a.add(n), b.add(n), .024, .024, 16)); }
  for (const z of [-1, 1]) {
    const e = V(rear.x, rear.y, z * .062);
    P.push(bend([V(bb.x - .012, bb.y, z * .02), V(bb.x - .07, lerp(bb.y, rear.y, .16), z * sw), V(lerp(bb.x, 0, .6), lerp(bb.y, rear.y, .6), z * (sw + .014)), e], .0092, 24, 10));
    const t = along(seatTop, sd, s.frame === "fold" ? -.02 : -.035);
    P.push(bend([V(t.x, t.y, z * .012), V(lerp(t.x, 0, .2), lerp(t.y, rear.y, .2), z * sw), V(lerp(t.x, 0, .6), lerp(t.y, rear.y, .6), z * (sw + .014)), e], .0078, 24, 10));
    P.push(disc(e, .016, .006)); g.steel.push(disc(V(rear.x, rear.y, z * .069), .009, .012, 6), disc(V(front.x, front.y, z * .058), .009, .014, 6));
  }
  /* Egar */
  g.steel.push(rod(along(seatTop, sd, -.02), along(saddleP, sd, -.035), .0135, .0135, 16)); g.black.push(rod(along(seatTop, sd, -.004), along(seatTop, sd, .014), .0195, .0195, 18));
  const sa1 = saddle(s, saddleP); g[brown].push(sa1.top); g.steel.push(...sa1.rails);

  /* Vilka */
  const base = along(crown, hd, -.012);
  if (s.susp) {
    P.push(bend([V(base.x, base.y - .02, -.066), V(base.x, base.y + .008, -.04), V(base.x, base.y + .012, 0), V(base.x, base.y + .008, .04), V(base.x, base.y - .02, .066)], .02, 24, 12));
    for (const z of [-.066, .066]) { const a = V(base.x, base.y - .01, z), q = along(a, hd, -.22), e = V(front.x - .012, front.y, z); g.steel.push(rod(a, q, .016, .016, 18)); g.black.push(rod(along(q, hd, .02), e, .0225, .019, 18), disc(V(front.x, front.y, z), .02, .02)); }
    const q = along(base, hd, -.225), f = V(Math.sin(ha), Math.cos(ha)), m = h => along(q, hd, h).addScaledVector(f, .012); g.black.push(bend([along(q, hd, .01).setZ(-.066), m(.055).setZ(-.052), m(.078).setZ(-.02), m(.078).setZ(.02), m(.055).setZ(.052), along(q, hd, .01).setZ(.066)], .0105, 30, 10));
  } else {
    P.push(bend([V(base.x, base.y - .012, -sw - .006), V(base.x, base.y + .004, 0), V(base.x, base.y - .012, sw + .006)], .0165, 20, 12));
    for (const z of [-1, 1]) { const c = V(base.x, base.y - .008, z * (sw + .006)), k = along(c, hd, -s.fork * .62); P.push(bend([c, k, V(lerp(k.x, front.x, .55) - .004, lerp(k.y, front.y, .55), z * .05), V(front.x, front.y, z * .05)], .0112, 30, 12)); }
  }
  /* Rul */
  g.black.push(rod(headTop, along(headTop, hd, .012), .024, .021, 18)); g.black.push(rod(along(crown, hd, -.004), along(crown, hd, .006), .025, .025, 18));
  const stemTop = along(headTop, hd, s.stem + .025), drop = s.bar === "drop", ext = drop ? .1 : s.frame === "fold" ? .02 : s.bar === "swept" ? .055 : .05;
  const clamp = stemTop.clone().add(V(ext, drop ? .006 : .012)), stemMat = s.stem > .06 ? g.steel : g.black;
  stemMat.push(rod(headTop, stemTop, .0145, .0145, 16), rod(stemTop, clamp, .015, .016, 14)); g.black.push(rod(V(clamp.x, clamp.y, -.024), V(clamp.x, clamp.y, .024), .021, .021, 18));
  const c = clamp, grips = g[s.wall && !drop ? "leather" : "rubber"], barW = s.barW || .3, rise = s.rise || .02;
  if (drop) {
    for (const z of [-1, 1]) {
      const pts = [V(c.x, c.y, 0), V(c.x, c.y, z * .13), V(c.x + .012, c.y, z * .19), V(c.x + .07, c.y - .004, z * .208), V(c.x + .102, c.y - .035, z * .21), V(c.x + .098, c.y - .085, z * .214), V(c.x + .055, c.y - .122, z * .22), V(c.x - .02, c.y - .128, z * .222)];
      g.black.push(bend([pts[0], pts[1]], .0135, 6, 12)); g.leather.push(bend(pts.slice(1), .0158, 50, 12));
      const h = V(c.x + .095, c.y + .012, z * .209); g.black.push(bend([V(c.x + .06, c.y + .004, z * .208), h, V(c.x + .125, c.y + .045, z * .209)], .0165, 16, 10)); g.steel.push(bend([V(c.x + .125, c.y + .03, z * .209), V(c.x + .14, c.y - .03, z * .211), V(c.x + .118, c.y - .09, z * .214)], .006, 16, 8));
    }
  } else {
    const swept = s.bar === "swept";
    for (const z of [-1, 1]) {
      const pts = swept ? [V(c.x, c.y, 0), V(c.x + .012, c.y + .008, z * .07), V(c.x + .035, c.y + .045, z * .17), V(c.x - .02, c.y + .062, z * .255), V(c.x - .1, c.y + .058, z * .285), V(c.x - .2, c.y + .05, z * .3)]
        : [V(c.x, c.y, 0), V(c.x, c.y + rise * .1, z * barW * .16), V(c.x - .004, c.y + rise, z * barW * .42), V(c.x - .018, c.y + rise * 1.1, z * barW * .75), V(c.x - .03, c.y + rise * 1.1, z * barW)];
      const end = pts.at(-1), pre = pts.at(-2), gs = swept ? pre : end.clone().lerp(pre, .1 / (barW * .25) > 1 ? 1 : .1 / (barW * .25));
      (swept || kind === "bola" ? g.steel : g.black).push(bend(pts, .0112, 40, 12)); grips.push(rod(gs, along(end, end.clone().sub(gs).normalize(), .006), .0158, .0168, 14));
      const lv = swept ? [V(c.x - .06, c.y + .05, z * .27), V(c.x - .06, c.y + .015, z * .262), V(c.x - .17, c.y + .002, z * .285)] : [V(gs.x, gs.y - .004, gs.z - z * .025), V(gs.x + .045, gs.y - .018, gs.z), V(end.x + .05, end.y - .03, end.z - z * .02)];
      g.steel.push(bend(lv, .0045, 16, 8)); g.black.push(ball(lv[0], .014, 1.2, .9, 1.2));
      if (s.tassel) for (let i = 0; i < 6; i++) { const a = i - 2.5; g[i % 2 ? "red" : "lamp"].push(bend([end, V(end.x + a * .006, end.y - .02, end.z + z * .03), V(end.x + a * .011, end.y - .13, end.z + z * (.03 + i * .003))], .0016, 10, 4)); }
    }
  }
  const cab = z => g.black.push(bend([V(c.x + (drop ? .06 : .02), c.y - .005, z * .1), V(c.x + .075, c.y - .055, z * .06), V(hLow.x + .055, hLow.y + .05, z * .035), V(hLow.x - .05, hLow.y - .04, z * .024)], .0024, 30, 5)); cab(1); cab(-1);

  /* Tormoz */
  if (s.disc) { g.black.push(box(V(rear.x + .06, rear.y + .058, -.046), .05, .032, .026, .8), box(V(front.x - .066, front.y + .05, -.046), .032, .055, .026, .3)); }
  else for (const [w, p] of [[front, V(base.x + .012, base.y - .012)], [rear, V(rear.x + s.r * .5, rear.y + s.r * .9)]]) for (const z of [-1, 1]) g.dark.push(bend([V(p.x, p.y + .018, 0), V(p.x + .008, p.y, z * .032), V(p.x, p.y - .035, z * (s.w + .012))], .0048, 14, 7));

  /* Qanot, bagaj, savat, chiroq */
  if (s.fender) {
    const R = s.r + .014, w = s.w + .012; P.push(mudguard(front, R, w, .55, 2.45), mudguard(rear, R, w, .5, 3.35));
    for (const z of [-1, 1]) { g.steel.push(rod(V(0, s.r, z * .06), V(-R * Math.cos(.35), s.r + R * Math.sin(.35), z * w * .9), .002, .002, 5), rod(V(s.wb, s.r, z * .055), V(s.wb + R * Math.cos(.62), s.r + R * Math.sin(.62), z * w * .9), .002, .002, 5)); }
  }
  if (s.rack) {
    const y = s.r * 2 + .055, x0 = -.2, x1 = .14, m = kind === "yigma" || s.motor ? g.black : g.steel;
    for (const z of [-.055, 0, .055]) m.push(rod(V(x0, y, z), V(x1, y, z), .0048, .0048, 8));
    for (const x of [x0, -.03, x1]) m.push(rod(V(x, y, -.058), V(x, y, .058), .0048, .0048, 8));
    for (const z of [-1, 1]) { m.push(rod(V(0, s.r + .02, z * .064), V(-.12, y, z * .056), .0042, .0042, 7), rod(V(0, s.r + .02, z * .064), V(.06, y, z * .056), .0042, .0042, 7)); m.push(rod(V(x1, y, z * .03), V(along(seatTop, sd, -.05).x - .01, seatTop.y - .05, z * .02), .0038, .0038, 7)); }
    g.red.push(box(V(x0 - .008, y - .016, 0), .012, .026, .06));
  }
  if (s.basket) {
    const y0 = headTop.y - .075, H = .215, bx = front.x + .055, by = Math.max(y0, s.r * 2 + .05), n = 9;
    const loop = (t, e = 0) => { const a = .125 + t * .035 + e, b = .16 + t * .04 + e, y = by + H * t; return bend([V(bx - a, y, -b * .8), V(bx - a * .8, y, -b), V(bx + a * .8, y, -b), V(bx + a, y, -b * .8), V(bx + a, y, b * .8), V(bx + a * .8, y, b), V(bx - a * .8, y, b), V(bx - a, y, b * .8)], t === 1 ? .0095 : .0052, 64, 6, true); };
    for (let i = 0; i <= n; i++) g.wicker.push(loop(i / n));
    for (let i = 0; i < 44; i++) { const f = i / 44 * 4, k = Math.floor(f), q = (f - k) * 2 - 1, at = t => { const a = .125 + t * .035, b = .16 + t * .04, y = by + H * t; return k === 0 ? V(bx + q * a * .9, y, b) : k === 1 ? V(bx + a, y, -q * b * .9) : k === 2 ? V(bx - q * a * .9, y, -b) : V(bx - a, y, q * b * .9); }; g.wicker.push(rod(at(0), at(1), .0045, .0045, 5)); }
    g.wicker.push(new T.BoxGeometry(.24, .006, .31).translate(bx, by, 0));
    for (const z of [-1, 1]) g.steel.push(rod(V(bx - .02, by - .003, z * .1), V(front.x, front.y, z * .056), .0032, .0032, 7)); g.steel.push(rod(V(bx - .12, by + .12, 0), V(hHigh.x, hHigh.y, 0), .006, .006, 8));
  }
  if (s.lamp) {
    const p = s.basket ? V(front.x + .03, s.r * 2 + .008, 0) : V(crown.x + .07, crown.y + .035, 0);
    g.steel.push(rod(V(crown.x + .01, crown.y - .005, 0), p, .005, .005, 8), new T.CylinderGeometry(.031, .017, .05, 24).rotateZ(-Math.PI / 2).translate(p.x + .01, p.y + .012, 0)); g.lamp.push(ball(V(p.x + .035, p.y + .012), .028, .4, 1, 1));
  }
  if (s.bell || s.basket) g.steel.push(ball(V(c.x + .015, c.y + (s.bell ? rise + .03 : .055), .12), .021, 1, .75, 1));

  /* Uzatma */
  const cz = .047, cog = s.gears ? .04 : .036, cr = s.crank || .168, crank = new T.Group(), k = {steel: [], dark: [], black: []};
  k.dark.push(ring(s.ring, .0036, 60, 6), ring(s.ring - .012, .0028, 60, 6)); for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; k.dark.push(new T.BoxGeometry(.004, .006, .002).translate(0, s.ring + .004, 0).rotateZ(a)); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + .3; k.steel.push(rod(V(0, 0), V(Math.cos(a) * (s.ring - .008), Math.sin(a) * (s.ring - .008)), .0085, .005, 8).scale(1, 1, .5)); }
  if (s.guard) k.steel.push(ring(s.ring + .013, .004, 60, 6).translate(0, 0, .006));
  const km = s.deep || s.knobs || s.motor ? k.black : k.steel;
  for (const z of [1, -1]) {
    const zz = z > 0 ? .018 : -.018 - cz * 2, e = V(z * cr, 0, zz + z * .012);
    km.push(rod(V(0, 0, zz), e, .0125, .009, 12), disc(V(0, 0, zz), .017, .016), disc(e, .0115, .015));
    k.steel.push(rod(e, V(e.x, 0, e.z + z * .085), .0048, .0048, 8));
    for (const x of [-.028, .028]) k.black.push(new T.BoxGeometry(.014, .013, .082).translate(e.x + x, 0, e.z + z * .054)); for (const q of [.014, .054, .094]) k.black.push(new T.BoxGeometry(.066, .011, .007).translate(e.x, 0, e.z + z * q));
  }
  crank.position.set(bb.x, bb.y, cz); crank.userData.spin = true; put(crank, k); crank.rotation.z = -.42;
  const cd = V(bb.x - rear.x, bb.y - rear.y).normalize(), cn = V(-cd.y, cd.x);
  const chain = (a, b) => { const q = rod(a, b, .0042, .0042, 6); g.dark.push(q); };
  chain(along(rear, cn, cog).setZ(cz), along(bb, cn, s.ring).setZ(cz));
  if (s.gears) {
    const p1 = V(rear.x + .016, rear.y - .06, cz), p2 = V(rear.x + .036, rear.y - .122 * Math.min(1, s.r / .3), cz);
    chain(V(p2.x, p2.y - .016, cz), along(bb, cn, -s.ring).setZ(cz)); chain(V(p1.x + .015, p1.y, cz), V(p2.x - .015, p2.y, cz));
    for (const p of [p1, p2]) g.black.push(disc(p, .016, .006)); g.black.push(rod(V(p1.x, p1.y, cz + .012), V(p2.x, p2.y, cz + .012), .007, .006, 8), rod(V(rear.x + .004, rear.y - .014, cz + .016), V(p1.x, p1.y, cz + .014), .011, .009, 10));
    g.black.push(bend([V(rear.x + .01, rear.y - .04, cz + .02), V(rear.x - .045, rear.y - .02, cz + .02), V(rear.x + .04, rear.y + .006, .066)], .0024, 16, 5));
  } else chain(along(rear, cn, -cog).setZ(cz), along(bb, cn, -s.ring).setZ(cz));

  put(root, g, paint);
  const wheels = [[rear, false], [front, true]].map(([p, f]) => { const w = new T.Group(); w.position.copy(p); put(w, wheel(s, f)); root.add(w); return w; });
  root.add(crank);

  /* Nom yozuvi: pastki trubaning ikki tomonida */
  const decal = new T.MeshBasicMaterial({map: label(brand), transparent: true, depthWrite: false, toneMapped: false});
  const len = down[0].distanceTo(down[1]), fold = s.frame === "fold", ln = fold ? .15 : Math.min(.3, len * .62), m = down[0].clone().lerp(down[1], fold ? .77 : .5), an = Math.atan2(down[1].y - down[0].y, down[1].x - down[0].x), rr = (fold ? .0287 : s.frame === "step" ? .0188 : tb * 1.17) + .0012;
  for (const z of [1, -1]) { const q = loft((u, v) => { const a = (v - .5) * 1.7; return V((u - .5) * ln, Math.sin(a) * rr, Math.cos(a) * rr); }, 1, 10); if (z < 0) q.rotateX(Math.PI).rotateZ(Math.PI); q.rotateZ(an).translate(m.x, m.y, 0); const d = new T.Mesh(q, decal); d.renderOrder = 2; root.add(d); }

  root.traverse(o => { if (o.isMesh && o.material !== decal) o.castShadow = true; });
  /* Ilgich ulanadigan nuqtalar */
  const hang = [V(saddleP.x + .055, saddleP.y - .035), V(c.x - (drop ? 0 : .01), c.y - .005)];
  return {root, wheels, crank, paint, decal, hang, wb: s.wb, r: s.r, top: Math.max(saddleP.y, c.y + .06), mid: s.wb / 2};
}
function lerp(a, b, t) { return a + (b - a) * t; }
function put(group, sets, paint) {
  for (const [name, list] of Object.entries(sets)) if (list.length) group.add(new T.Mesh(T.mergeGeometries(list), name === "paint" ? paint : M[name]));
}
export {T, V, rod, bend, M};
