// Xona rejasi: tepadan ko'rinish, hamma o'lcham santimetrda.
// xona = { w, l, e: [devor 0..3, joyi 0..1], q: [{ id, r, x, y, a }] }  (x, y = markaz, a = 0..3 chorak burilish)
const ESHIK = 85, YOL = 30, KAT = 10   // eshik kengligi, odam o'tishi uchun yarim yo'l (60 sm), hisob katagi
export const qut = (q, LIST) => { const t = LIST[q.id], b = q.a % 2, w = b ? t.d : t.w, h = b ? t.w : t.d; return { x: q.x - w / 2, y: q.y - h / 2, w, h, r: q.x + w / 2, b: q.y + h / 2 } }
const teg = (a, b, e = 1) => a.x < b.r - e && b.x < a.r - e && a.y < b.b - e && b.y < a.b - e
const juft = (a, b) => (a === 'stul' && b === 'stol') || (a === 'stol' && b === 'stul')   // stul stol tagiga kiradi
export const eshik = X => { const [d, p] = X.e, u = d % 2 ? X.l : X.w, s = p * (u - ESHIK); return d === 0 ? { x: s, y: 0, w: ESHIK, h: ESHIK } : d === 2 ? { x: s, y: X.l - ESHIK, w: ESHIK, h: ESHIK } : d === 1 ? { x: X.w - ESHIK, y: s, w: ESHIK, h: ESHIK } : { x: 0, y: s, w: ESHIK, h: ESHIK } }
export const qis = (X, q, LIST) => { const b = qut(q, LIST); q.x = b.w >= X.w ? X.w / 2 : Math.max(b.w / 2, Math.min(X.w - b.w / 2, q.x)); q.y = b.h >= X.l ? X.l / 2 : Math.max(b.h / 2, Math.min(X.l - b.h / 2, q.y)) }

// Nima xato: { tur: 'katta' | 'teg' | 'eshik' | 'yol', i, j }
export function tekshir(X, LIST) {
  const B = X.q.map(q => qut(q, LIST)), e = eshik(X), E = { ...e, r: e.x + e.w, b: e.y + e.h }, xato = []
  B.forEach((b, i) => {
    if (b.w > X.w || b.h > X.l) return xato.push({ tur: 'katta', i })
    for (let j = i + 1; j < B.length; j++) if (teg(b, B[j]) && !juft(X.q[i].id, X.q[j].id)) xato.push({ tur: 'teg', i, j })
    if (teg(b, E, 3)) xato.push({ tur: 'eshik', i })
  })
  if (xato.length) return xato
  // eshikdan har bir mebelgacha 60 sm yo'l bormi
  const nx = Math.floor(X.w / KAT), ny = Math.floor(X.l / KAT), ok = new Uint8Array(nx * ny)
  const bosh = (x, y) => x >= YOL - 5 && y >= YOL - 5 && x <= X.w - YOL + 5 && y <= X.l - YOL + 5 && !B.some(b => Math.hypot(Math.max(b.x - x, 0, x - b.r), Math.max(b.y - y, 0, y - b.b)) < YOL - 3)
  const nav = []
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i + .5) * KAT, y = (j + .5) * KAT; if (x > E.x && x < E.r && y > E.y && y < E.b && bosh(x, y)) { ok[j * nx + i] = 1; nav.push(i, j) } }
  for (let k = 0; k < nav.length; k += 2) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = nav[k] + a, j = nav[k + 1] + b; if (i < 0 || j < 0 || i >= nx || j >= ny || ok[j * nx + i] || !bosh((i + .5) * KAT, (j + .5) * KAT)) continue; ok[j * nx + i] = 1; nav.push(i, j) }
  const kirdi = new Set()
  B.forEach((b, i) => { for (let k = 0; k < nav.length; k += 2) { const x = (nav[k] + .5) * KAT, y = (nav[k + 1] + .5) * KAT; if (Math.hypot(Math.max(b.x - x, 0, x - b.r), Math.max(b.y - y, 0, y - b.b)) < YOL + 18) return kirdi.add(i) } })
  B.forEach((_, i) => { if (!kirdi.has(i) && !(X.q[i].id === 'stul' && B.some((b, j) => X.q[j].id === 'stol' && kirdi.has(j) && teg(B[i], b, -30)))) xato.push({ tur: 'yol', i }) })
  return xato
}

// Har mebelning tepadan chizmasi, markaz (0,0), old tomoni pastga qaragan
function shakl(id, t, c) {
  const { w, d } = t, x = -w / 2, y = -d / 2, W = '#7a4a30', W2 = '#5f3722', R = (a, b, e, f, r, k, s = '') => `<rect x="${a}" y="${b}" width="${e}" height="${f}" rx="${r}" fill="${k}" ${s}/>`, s = 'stroke="#0003" stroke-width="1.5"'
  switch (id) {
    case 'divan': return R(x, y, w, d, 16, c, s) + R(x + 22, y + 24, (w - 46) / 2, d - 28, 8, c, s) + R(x + 24 + (w - 46) / 2, y + 24, (w - 46) / 2, d - 28, 8, c, s) + R(x + 20, y + 5, (w - 42) / 2, 22, 9, c, s) + R(1, y + 5, (w - 42) / 2, 22, 9, c, s)
    case 'kreslo': return R(x, y + 6, 8, d - 10, 4, W) + R(-x - 8, y + 6, 8, d - 10, 4, W) + R(x + 10, y + 16, w - 20, d - 18, 9, c, s) + R(x + 9, y, w - 18, 22, 9, c, s)
    case 'puf': return `<circle r="${w / 2}" fill="#e6dbc8" ${s}/><circle r="${w / 3.2}" fill="none" ${s}/>`
    case 'stolcha': case 'tumba': return `<circle r="${w / 2}" fill="${W}" ${s}/><path d="M${x * .7} -${w * .12}H${-x * .7}M${x * .8} ${w * .1}H${-x * .8}" stroke="#fff2" stroke-width="1.5"/>`
    case 'torsher': return `<circle r="${w / 2}" fill="#b08d4c" ${s}/><circle cy="4" r="${w / 4}" fill="#f6e3ae"/>`
    case 'stol': return `<ellipse rx="${w / 2}" ry="${d / 2}" fill="${W}" ${s}/><path d="M${x * .7} ${y * .35}H${-x * .7}M${x * .8} 0H${-x * .8}M${x * .7} ${-y * .35}H${-x * .7}" stroke="#fff2" stroke-width="1.5"/>`
    case 'stul': return R(x + 2, y + 6, w - 4, d - 8, 8, '#d9c39b', s) + `<path d="M${x} ${y + 10}Q0 ${y - 6} ${-x} ${y + 10}" fill="none" stroke="${W2}" stroke-width="7" stroke-linecap="round"/>`
    case 'karavot': return R(x, y, w, d, 5, W2) + R(x, y, w, 12, 5, '#e9dfcf', s) + R(x + 6, y + 13, w - 12, d - 20, 8, '#d8c9b0', s) + R(x + 14, y + 18, w / 2 - 20, 40, 11, '#efe6d7', s) + R(6, y + 18, w / 2 - 20, 40, 11, '#efe6d7', s) + R(x + 6, y + d * .6, w - 12, 44, 4, '#a9512e')
    case 'javon': return R(x, y, w, d, 3, W2) + R(x + 4, y + 4, w - 8, d - 8, 2, W)
    case 'xontaxta': return R(x, y, w, d, 5, W, s) + R(x + 9, y + 9, w - 18, d - 18, 3, 'none', 'stroke="#ffffff38" stroke-width="2"')
    default: return R(x, y, w, d, 4, W, s) + `<path d="M0 ${y}V${-y}" stroke="#0004" stroke-width="2"/>`
  }
}
export const belgi = (id, LIST, c) => { const t = LIST[id], m = Math.max(t.w, t.d) + 12; return `<svg class="tb" viewBox="${-m / 2} ${-m / 2} ${m} ${m}" aria-hidden="true">${shakl(id, t, c)}</svg>` }

export function chiz(X, LIST, RANG, { tan = -1, xato = [], jonli = true, nom = id => id } = {}) {
  const m = jonli ? 46 : 14, f = Math.max(X.w, X.l) / 24, yom = new Set(xato.flatMap(x => x.j == null ? [x.i] : [x.i, x.j])), e = eshik(X), [d] = X.e
  // eshik: yoy va tirqish
  const P = d === 0 ? [[e.x, 0], [e.x + ESHIK, 0], [e.x, ESHIK]] : d === 2 ? [[e.x, X.l], [e.x + ESHIK, X.l], [e.x, X.l - ESHIK]] : d === 1 ? [[X.w, e.y], [X.w, e.y + ESHIK], [X.w - ESHIK, e.y]] : [[0, e.y], [0, e.y + ESHIK], [ESHIK, e.y]]
  const sw = d === 0 || d === 3 ? (d === 0 ? 1 : 0) : (d === 2 ? 0 : 1)
  let o = `<svg class="reja" viewBox="${-m} ${-m} ${X.w + 2 * m} ${X.l + 2 * m}" ${jonli ? '' : 'aria-hidden="true"'}><defs><pattern id="pl${+jonli}" width="120" height="24" patternUnits="userSpaceOnUse"><path d="M0 0H120M0 12H120M34 0V12M92 12V24" stroke="var(--pol2)" stroke-width="1" fill="none"/></pattern></defs>
<rect x="-7" y="-7" width="${X.w + 14}" height="${X.l + 14}" rx="3" fill="var(--devor)"/><rect width="${X.w}" height="${X.l}" fill="var(--pol)"/><rect width="${X.w}" height="${X.l}" fill="url(#pl${+jonli})"/>
<g class="esh" data-e="1"><path d="M${P[0]}L${P[1]}" stroke="var(--pol)" stroke-width="16"/><path d="M${P[0]}L${P[2]}A${ESHIK} ${ESHIK} 0 0 ${sw ^ (d === 0 || d === 1 ? 1 : 1)} ${P[1]}Z" fill="var(--zang)" fill-opacity=".13" stroke="var(--zang)" stroke-width="2.5"/></g>`
  if (jonli) o += `<text class="ol" x="${X.w / 2}" y="${-m + f * 1.05}" font-size="${f}" text-anchor="middle">${(X.w / 100).toFixed(1)} m</text><text class="ol" font-size="${f}" text-anchor="middle" transform="translate(${-m + f * 1.05} ${X.l / 2}) rotate(-90)">${(X.l / 100).toFixed(1)} m</text>`
  const T = X.q.map((q, i) => i).sort((a, b) => (X.q[a].id === 'stol') - (X.q[b].id === 'stol'))   // stol stullar ustida
  for (const i of T) { const q = X.q[i], b = qut(q, LIST); o += `<g class="mb${i === tan ? ' tan' : ''}${yom.has(i) ? ' yom' : ''}" data-i="${i}"${jonli ? ` tabindex="0" role="button" aria-label="${nom(q.id)}"` : ''} transform="translate(${q.x} ${q.y})"><g transform="rotate(${q.a * 90})" style="filter:drop-shadow(0 3px 4px #0004)">${shakl(q.id, LIST[q.id], RANG[q.r]?.c || '#b9ab94')}</g><rect class="ram" x="${-b.w / 2 - 4}" y="${-b.h / 2 - 4}" width="${b.w + 8}" height="${b.h + 8}" rx="6"/></g>` }
  if (jonli && X.q[tan] && !xato.some(x => x.tur === 'teg' && (x.i === tan || x.j === tan))) {   // tanlangan mebeldan devor yoki qo'shni mebelgacha masofa
    const B = X.q.map(q => qut(q, LIST)), b = B[tan], { x, y } = X.q[tan], N = B.filter((_, i) => i !== tan)
    const ch = Math.max(0, ...N.filter(n => n.y < y && n.b > y && n.r <= b.x + 2).map(n => n.r)), on = Math.min(X.w, ...N.filter(n => n.y < y && n.b > y && n.x >= b.r - 2).map(n => n.x))
    const te = Math.max(0, ...N.filter(n => n.x < x && n.r > x && n.b <= b.y + 2).map(n => n.b)), pa = Math.min(X.l, ...N.filter(n => n.x < x && n.r > x && n.y >= b.b - 2).map(n => n.y))
    const ch1 = (x1, y1, x2, y2) => { const s = Math.round(Math.hypot(x2 - x1, y2 - y1)); if (s < 12) return ''; const w = f * (String(s).length * .62 + .7), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2; return `<path d="M${x1} ${y1}L${x2} ${y2}" class="ma"/><rect x="${cx - w / 2}" y="${cy - f * .68}" width="${w}" height="${f * 1.36}" rx="${f * .3}" class="mf"/><text class="mt" x="${cx}" y="${cy + f * .34}" font-size="${f * .95}" text-anchor="middle">${s}</text>` }
    o += `<g class="mas">${ch1(ch, y, b.x, y)}${ch1(b.r, y, on, y)}${ch1(x, te, x, b.y)}${ch1(x, b.b, x, pa)}</g>`
  }
  return o + '</svg>'
}
