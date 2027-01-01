// Ikki sahna, ikkalasi oddiy 2D canvas:
// halqa  - modellar aylana bo'ylab turadi, yaqini tiniq, uzoqdagisi xira va tumanli (tayyor o1x.webp nusxalar)
// spiral - poyabzallar pastdan chapdan yuqori o'ngga buralib o'tadi, sahifa aylantirilishi bilan boshqariladi
export const rasm = src => new Promise((ha, yoq) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ha(i)); i.onerror = yoq; i.src = src })
const PAD = .08, TAU = Math.PI * 2, qis = (v, a, b) => Math.max(a, Math.min(b, v)), yum = (a, b, v) => { v = qis((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) }

function tuval(cv, chiz) {   // o'lcham, ko'rinish va kadr sikli
  const c = cv.getContext('2d'), T = { c, w: 0, h: 0, kor: true }
  let band = 0, eski = 0
  const kadr = t => { band = 0; const dt = Math.min(.05, (t - eski) / 1000 || .016); eski = t; c.setTransform(T.d, 0, 0, T.d, 0, 0); c.clearRect(0, 0, T.w, T.h); if (chiz(T, dt, t) && T.kor) T.yur() }
  T.yur = () => { if (!band && T.kor && T.w) { band = requestAnimationFrame(kadr) } }
  const olch = () => { const r = cv.getBoundingClientRect(); if (!r.width) return; T.w = r.width; T.h = r.height; T.d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(T.w * T.d); cv.height = Math.round(T.h * T.d); eski = performance.now(); T.yur() }
  new ResizeObserver(olch).observe(cv); new IntersectionObserver(e => { T.kor = e[0].isIntersecting; eski = performance.now(); T.yur() }).observe(cv); olch()
  return T
}
function soya(c, x, y, rx, ry, a) { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(20,24,26,${a})`); g.addColorStop(.5, `rgba(20,24,26,${a * .38})`); g.addColorStop(1, 'rgba(20,24,26,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore() }
function nusxa(c, tiniq, xira, k, x, y, w, h, a) {   // x,y - chap yuqori burchak
  if (a <= .004) return; const p = h * PAD, kx = h / (xira.height / (1 + 2 * PAD))
  if (k < 1) { c.globalAlpha = a; c.drawImage(tiniq, x, y, w, h) }
  if (k > 0) { c.globalAlpha = a * k; c.drawImage(xira, x + w / 2 - xira.width * kx / 2, y - p, xira.width * kx, xira.height * kx) }
  c.globalAlpha = 1
}

export function halqa(cv, juft, { sekin, joy }) {
  // juft: [[tiniq, xira], ...]; joy(T) -> { H: bo'y, pol: oyoq chizig'i, R: halqa radiusi, tepa, past }
  const n = juft.length, q = TAU / n
  const S = { bur: sekin ? 0 : -q * 1.6, v: 0, nish: 0, ush: false, kirish: sekin ? 1 : 0, yaqin: 0, yn: 0, kam: { x: 0, y: 1, m: 1, sy: 0 }, kn: null, nuq: [] }
  const T = tuval(cv, (T, dt, t) => {
    const c = T.c, J = joy(T); let tirik = false
    S.kirish = Math.min(1, S.kirish + dt / 1.1)
    if (!S.ush) { const f = S.nish - S.bur; if (sekin) { S.bur = S.nish; S.v = 0 } else { S.v += (f * 46 - S.v * 12.4) * dt; S.bur += S.v * dt } if (Math.abs(f) > .0004 || Math.abs(S.v) > .002) tirik = true; else { S.bur = S.nish; S.v = 0 } }
    const e = sekin ? 1 : 1 - Math.exp(-dt * 7.5); S.yaqin += (S.yn - S.yaqin) * e; if (Math.abs(S.yn - S.yaqin) > .002) tirik = true; else S.yaqin = S.yn
    // kamera: figuraning (x,y) nuqtasi ekranning o'rtasiga, sy balandlikka tushadi
    const K = S.kam, N = S.kn ? S.kn(T, J) : { x: 0, y: 1, m: 1, sy: J.pol }; if (!K.sy || sekin) Object.assign(K, N)
    for (const k of ['x', 'y', 'm', 'sy']) { K[k] += (N[k] - K[k]) * e; if (Math.abs(N[k] - K[k]) > (k === 'sy' ? .3 : .0008)) tirik = true; else K[k] = N[k] }
    const H = J.H * K.m, W = T.w / 2, tez = Math.min(1, Math.abs(S.v) / 7), ks = 1 - Math.pow(1 - S.kirish, 3); if (S.kirish < 1) tirik = true
    const r = juft.map((p, i) => { const a = i * q + S.bur, z = (1 + Math.cos(a)) / 2; return { i, p, z, a } }).sort((a, b) => a.z - b.z)
    S.nuq = []
    for (const o of r) {
      const old = o.z > .9 && Math.cos(o.a) > Math.cos(q * .55), ch = .56 + .44 * o.z, h = H * ch, w = h * o.p[0].width / o.p[0].height
      const x = W - K.x * H + Math.sin(o.a) * J.R * (1 + S.yaqin * .5) * (1 + (1 - ks) * .5), y = K.sy + (1 - K.y) * H - (1 - o.z) * J.H * .1, a = ks * (old ? 1 : 1 - yum(0, .75, S.yaqin))
      soya(c, x + w * .1, y - h * .012, w * .95, h * .034, .34 * a * (.35 + .65 * o.z))
      nusxa(c, o.p[0], o.p[1], qis((1 - o.z) * 1.9 - .08 + tez * .7, 0, 1), x - w / 2, y - h, w, h, a)
      S.nuq.push({ i: o.i, x, y, w, h })
    }
    S.chizildi?.(); return tirik || S.ush
  })
  S.T = T; S.q = q; S.yur = T.yur
  S.oldi = () => ((Math.round(-S.bur / q) % n) + n) % n
  S.ot = i => { const u = S.nish, h = -i * q; S.nish = h + Math.round((u - h) / TAU) * TAU; T.yur() }          // eng yaqin yo'l bilan
  S.qada = k => { S.nish = Math.round(S.nish / q) * q - k * q; T.yur() }
  S.kamera = (f, yn) => { S.kn = f; S.yn = yn; T.yur() }
  S.nuqta = (fx, fy) => { const o = S.nuq[S.nuq.length - 1]; return o ? { x: o.x + fx * o.h, y: o.y - (1 - fy) * o.h } : { x: 0, y: 0 } }   // figuradagi joy -> ekran
  return S
}

export function spiral(cv, juft, { sekin, joy }) {
  const S = { p: 0, nish: 0, yashir: -1, nuq: [] }
  const T = tuval(cv, (T, dt) => {
    const c = T.c, J = joy(T), e = sekin ? 1 : 1 - Math.exp(-dt * 11), o0 = S.p; S.p += (S.nish - S.p) * e
    const tirik = Math.abs(S.nish - S.p) > .0008; if (!tirik) S.p = S.nish; const tez = qis(Math.abs(S.p - o0) / dt / 5, 0, .8)
    S.nuq = juft.map((p, i) => { const u = i - S.p, a = u * .98, z = Math.cos(a), b = Math.abs(u); return { i, p, u, z, x: J.x + Math.sin(a) * J.R, y: J.y - u * J.qad - (1 - z) * 8, s: qis((.30 + .70 * yum(.15, 1, z)) * (1 - .07 * b), .12, 1), a: 1 - yum(2.6, 3.6, b), tilt: -.13 + u * -.16 } }).filter(o => o.a > 0).sort((a, b) => a.z - b.z)
    for (const o of S.nuq) {
      const w = o.w = J.W * o.s, h = o.h = w * o.p[0].height / o.p[0].width; if (o.i === S.yashir) continue
      c.save(); c.translate(o.x, o.y); soya(c, w * .02, h * .5 + w * .13 * (.5 + o.s / 2), w * .46, w * .05, .3 * o.a * o.s); c.rotate(o.tilt)
      nusxa2(c, o, w, h, qis((1 - o.s) * 1.7 - .12 + tez, 0, 1)); c.restore()
    }
    return tirik
  })
  function nusxa2(c, o, w, h, k) { const [t, x] = o.p, s = w / 300 * (300 / (x.width - 2 * (x.height / (1 + 2 * PAD)) * PAD)); if (k < 1) { c.globalAlpha = o.a; c.drawImage(t, -w / 2, -h / 2, w, h) } if (k > 0) { c.globalAlpha = o.a * k; c.drawImage(x, -x.width * s / 2, -x.height * s / 2, x.width * s, x.height * s) } c.globalAlpha = 1 }
  S.T = T; S.yur = T.yur; S.qoy = p => { S.nish = p; T.yur() }
  S.ur = (x, y) => [...S.nuq].reverse().find(o => Math.abs(x - o.x) < o.w / 2 && Math.abs(y - o.y) < Math.max(28, o.h / 2 + 8))?.i ?? -1
  return S
}
