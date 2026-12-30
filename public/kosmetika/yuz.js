// Yuz rasmini telefonning o'zida o'lchash: rasm hech qayerga yuborilmaydi va saqlanmaydi.
// Yuz nuqtalarini MediaPipe Face Landmarker (Apache 2.0, yuz/ papkasi) topadi, qolgani oddiy rang o'lchovi:
// har joy odamning O'Z yuzi o'rtachasiga solishtiriladi, shuning uchun teri rangi ahamiyatsiz.
// O'lchanadi: yaltirash, qizarish, dog'lar, ko'z osti qorasi. Poralar, ajin va namlik rasmdan o'lchanmaydi.

export const ZONE = {
  peshona: [103, 67, 109, 10, 338, 297, 332, 333, 299, 337, 9, 108, 69, 104],
  burun: [168, 6, 197, 195, 5, 4, 1, 45, 275, 198, 420, 174, 399, 122, 351],
  yonoqO: [117, 118, 101, 36, 205, 187, 123, 50],
  yonoqC: [346, 347, 330, 266, 425, 411, 352, 280],
  iyak: [18, 200, 199, 175, 201, 421, 194, 418, 208, 428],
  kozO: [229, 230, 231, 232, 119, 120, 121],
  kozC: [449, 450, 451, 452, 348, 349, 350],
};

let model;
const engine = () => (model ??= (async () => {
  const v = await import("/kosmetika/yuz/vision.js");
  const mk = d => v.FaceLandmarker.createFromOptions(
    {wasmLoaderPath: "/kosmetika/yuz/vision_wasm_internal.js", wasmBinaryPath: "/kosmetika/yuz/vision_wasm_internal.wasm"},
    {baseOptions: {modelAssetPath: "/kosmetika/yuz/yuz.task", delegate: d}, runningMode: "IMAGE", numFaces: 2});
  return mk("CPU");
})().catch(e => { model = null; throw e; }));
export const warm = () => { engine().catch(() => {}); };

function hull(p) {
  p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = q => { const h = []; for (const c of q) { while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break; h.pop(); } h.push(c); } h.pop(); return h; };
  return [...half(p), ...half([...p].reverse())];
}
/** Zonaning ko'pburchagi, markazga ozgina siqilgan (soch va qoshga chiqib ketmasin). */
export function poly(pts, z) {
  const h = hull(ZONE[z].map(i => pts[i])), k = z === "peshona" ? .88 : z[0] === "k" ? 1 : .92;
  const cx = h.reduce((s, p) => s + p[0], 0) / h.length, cy = h.reduce((s, p) => s + p[1], 0) / h.length;
  return h.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
}

const lin = Float32Array.from({length: 256}, (_, i) => (i /= 255) <= .04045 ? i / 12.92 : ((i + .055) / 1.055) ** 2.4);
const f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
const at = (a, q) => a.length ? a.sort((x, y) => x - y)[Math.min(a.length - 1, a.length * q | 0)] : 0;

function blur(src, w, h, r) {
  // ikki o'tishli o'rtacha: mahalliy fon
  const pass = (s, n, m, sx, sy) => { const o = new Float32Array(s.length); for (let j = 0; j < m; j++) { let sum = 0, c = 0; for (let i = -r; i < n; i++) { if (i + r < n) { sum += s[j * sy + (i + r) * sx]; c++; } if (i - r - 1 >= 0) { sum -= s[j * sy + (i - r - 1) * sx]; c--; } if (i >= 0) o[j * sy + i * sx] = sum / c; } } return o; };
  return pass(pass(src, w, h, 1, w), h, w, w, 1);
}

/** @returns {ok:false, why} yoki {ok:true, warn, m, lv, pts, cut} */
export async function analyse(img) {
  const e = await engine();
  const W0 = img.naturalWidth || img.videoWidth || img.width, H0 = img.naturalHeight || img.videoHeight || img.height;
  const k0 = Math.min(1, 1280 / Math.max(W0, H0));
  const full = document.createElement("canvas"); full.width = W0 * k0 | 0; full.height = H0 * k0 | 0;
  full.getContext("2d").drawImage(img, 0, 0, full.width, full.height);
  const r = e.detect(full);
  if (!r.faceLandmarks.length) return {ok: false, why: "yoq"};
  if (r.faceLandmarks.length > 1) return {ok: false, why: "kop"};
  const P = r.faceLandmarks[0].map(p => [p.x * full.width, p.y * full.height]);
  const fw = Math.hypot(P[454][0] - P[234][0], P[454][1] - P[234][1]);
  if (fw < 150) return {ok: false, why: "uzoq"};
  const yaw = (P[1][0] - P[234][0]) / (P[454][0] - P[234][0]);
  if (yaw < .34 || yaw > .66) return {ok: false, why: "yon"};

  // yuzni bir xil kattalikka keltirib qirqamiz: eni 360 nuqta
  const s = 360 / fw, cx = (P[234][0] + P[454][0]) / 2, cy = (P[10][1] + P[152][1]) / 2, w = 560, h = 700;
  const cut = document.createElement("canvas"); cut.width = w; cut.height = h;
  const g = cut.getContext("2d", {willReadFrequently: true});
  g.fillStyle = "#fff4df"; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = "high";
  g.drawImage(full, w / 2 - cx * s, h * .52 - cy * s, full.width * s, full.height * s);
  const pts = P.map(([x, y]) => [(x - cx) * s + w / 2, (y - cy) * s + h * .52]);
  const d = g.getImageData(0, 0, w, h).data, n = w * h, L = new Float32Array(n), A = new Float32Array(n), C = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const R = lin[d[i * 4]], G = lin[d[i * 4 + 1]], B = lin[d[i * 4 + 2]];
    const x = f((.4124 * R + .3576 * G + .1805 * B) / .9505), y = f(.2126 * R + .7152 * G + .0722 * B), z = f((.0193 * R + .1192 * G + .9505 * B) / 1.089);
    L[i] = 116 * y - 16; A[i] = 500 * (x - y); C[i] = Math.hypot(A[i], 200 * (y - z));
  }
  const mask = document.createElement("canvas"); mask.width = w; mask.height = h; const mg = mask.getContext("2d", {willReadFrequently: true});
  const Z = {};
  for (const z in ZONE) {
    mg.clearRect(0, 0, w, h); mg.beginPath(); poly(pts, z).forEach(p => mg.lineTo(...p)); mg.fill();
    const md = mg.getImageData(0, 0, w, h).data; Z[z] = []; for (let i = 0; i < n; i++) if (md[i * 4 + 3] > 200) Z[z].push(i);
  }
  const med = (z, F, q = .5) => at(Z[z].map(i => F[i]), q);
  const skin = [...Z.peshona, ...Z.yonoqO, ...Z.yonoqC, ...Z.iyak];
  const rL = at(skin.map(i => L[i]), .5), rA = at(skin.map(i => A[i]), .3), rC = at(skin.map(i => C[i]), .5);
  if (rL < 26) return {ok: false, why: "qorongi"};
  if (rL > 93) return {ok: false, why: "yorug"};
  const bL = blur(L, w, h, 11), bA = blur(A, w, h, 11);
  const share = (z, t) => Z[z].reduce((c, i) => c + t(i), 0) / Math.max(1, Z[z].length);
  const m = {}, lv = {};
  const lev = (v, a, b) => v >= b ? 2 : v >= a ? 1 : 0;
  for (const z of ["peshona", "burun", "yonoqO", "yonoqC", "iyak"]) {
    const zL = med(z, L);
    m[z] = {
      yaltir: share(z, i => L[i] > Math.max(rL, zL - 4) + 4.5 && C[i] < rC * .93),
      qizil: med(z, A) - rA,
      dog: share(z, i => L[i] - bL[i] < -3.5 && A[i] - bA[i] > -1),
    };
    lv[z] = {yaltir: lev(m[z].yaltir, .07, .22), qizil: z === "burun" ? 0 : lev(m[z].qizil, 4, 7.5), dog: z === "burun" ? 0 : lev(m[z].dog, .025, .08)};
  }
  for (const [z, c] of [["kozO", "yonoqO"], ["kozC", "yonoqC"]]) { m[z] = {qora: med(c, L) - med(z, L)}; lv[z] = {qora: lev(m[z].qora, 4, 9)}; }
  // soch peshonani yopgan bo'lsa, u yerni o'lchamaymiz
  const hair = share("peshona", i => L[i] < rL - 17) > .1;
  if (hair) { delete m.peshona; delete lv.peshona; }
  const side = Math.abs(med("yonoqO", L) - med("yonoqC", L));
  return {ok: true, warn: side > 9 ? "yonboshdan" : rL < 42 ? "xira" : hair ? "soch" : "", m, lv, pts, cut, at: {s, cx, cy}};
}
