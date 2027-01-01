import { dayOf, evening, isOpen, lastTouch, MAX, norm, run, spaced, stageName, stats, STAGES, sum } from './miya.js'

// CRM sahifasi. Ma'lumot: Telegram ichida (yoki WhatsApp'dan kelgan havolada) serverda, oddiy brauzerda shu qurilmaning o'zida.
// Boshlanishidagi mijozlar namunaviy (`seed`), ular `demo` belgisi bilan turadi va sozlamadan bir bosishda o'chadi.

const H = 3600e3, DAY = 24 * H, KEY = 'crm1', UI = 'crm1-ui'
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const Q = new URLSearchParams(location.search)
const OPEN = STAGES.slice(0, 4)
const ODDS = { new: 0.15, talk: 0.35, offer: 0.6, pay: 0.85 } // bosqichdan sotuvga yetish ehtimoli (namunaviy)
const SRC = { ig: ['Instagram', 'Instagram'], tg: ['Telegram', 'Telegram'], wa: ['WhatsApp', 'WhatsApp'], call: ["Qo'ng'iroq", 'Звонок'], ref: ['Tanishlardan', 'По совету'], site: ['Sayt', 'Сайт'] }

const IC = {
  home: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', pipe: 'M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v6h-4z', people: 'M9 11a3.5 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7M2.500 20c.4-3.600 3-5.500 6.500-5.500s6.100 1.900 6.500 5.500M16 4.300a3.500 3.500 0 0 1 0 6.400M18 14.800c2 .8 3.200 2.500 3.500 5.200',
  task: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1M8 12l3 3 5-6', grow: 'M4 17l5-6 4 3 7-9M15 5h5v5', bot: 'M4 5h16v11H9l-5 4zM8 10.500h.01M12 10.500h.01M16 10.500h.01',
  plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6 6 18', find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4', glass: 'M5 4v6M5 14v6M12 4v9M12 17v3M19 4v3M19 11v9M3 12h4M10 15h4M17 9h4',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M5.600 18.400l1.100-1.100M17.300 6.700l1.100-1.100', moon: 'M20 14A8.500 8.500 0 0 1 10 4a8.500 8.500 0 1 0 10 10',
  call: 'M6 4h3l1.500 4.500L8.500 10a11 11 0 0 0 5.500 5.500l1.500-2L20 15v3a2 2 0 0 1-2 2C10.800 20 4 13.200 4 6a2 2 0 0 1 2-2', tg: 'M21 4 3 11l5.500 2.200L18 7l-7 7.500V20l3-3.500L18 19z', wa: 'M4 20l1.300-4A8 8 0 1 1 8.300 19zM9 9c0 3.300 2.700 6 6 6l1-1.800-2-1-1 .8a5 5 0 0 1-2-2l.8-1-1-2z',
  next: 'M9 6l6 6-6 6', ok: 'M5 12.500l4.500 4.500L19 7.500', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M4 12h2M18 12h2M12 4v2M12 18v2M6.300 6.300l1.500 1.500M16.200 16.200l1.500 1.500M6.300 17.700l1.500-1.500M16.200 7.800l1.500-1.500', send: 'M4 12h15M13 6l6 6-6 6', arch: 'M6 20V12a6 6 0 0 1 12 0v8M6 14.500h12', note: 'M5 4h14v11l-5 5H5zM14 20v-5h5', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2', bin: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
}
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`

// ---------- Ma'lumot ----------

const wantTil = Q.get('til')
const shopQ = (Q.get('shop') ?? '').trim().slice(0, 40)
let ui = { vaqt: 'tun', sh: 0.5, ego: '' }
try { ui = { ...ui, ...JSON.parse(localStorage.getItem(UI)) } } catch { /* birinchi kirish */ }
const saveUi = () => { try { localStorage.setItem(UI, JSON.stringify(ui)) } catch { /* xotira yopiq */ } }

/** Namunaviy mebel ustaxonasi: bir yillik savdo. Raqamlar ataylab haqiqiy emas (+998 00 ...), hech kimga xabar ketmaydi. */
function seed(til) {
  let r = 7
  const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647)
  const of = (a) => a[Math.floor(rnd() * a.length)]
  const ru = til === 'ru', now = Date.now()
  const A = 'Aziza Bekzod Dilshod Gulnora Jasur Kamola Laziz Madina Nodir Oydin Rustam Sevara Temur Umida Zafar Shahnoza Farrux Malika Otabek Nigora'.split(' ')
  const B = 'Karimov Rahimov Tosheva Yusupov Saidov Ergashev Nazarova Qodirov Hamidov Olimov Sobirov Aliyeva'.split(' ')
  const W = ru
    ? [['Кухонный гарнитур', 38], ['Шкаф-купе', 14], ['Спальня', 27], ['Детская комната', 19], ['ТВ-стена', 11], ['Офисные столы', 22], ['Прихожая', 8], ['Библиотека', 24], ['Стойка для кафе', 31]]
    : [['Oshxona mebeli', 38], ['Shkaf-kupe', 14], ['Yotoqxona', 27], ['Bolalar xonasi', 19], ['TV devor', 11], ['Ofis stollari', 22], ['Dahliz', 8], ['Kitob javoni', 24], ['Kafe peshtaxtasi', 31]]
  const team = ['Dilnoza', 'Sardor', 'Kamron']
  const fem = /a$/
  const name = () => { const a = of(A), b = of(B); const f = fem.test(a) || a === 'Oydin'; return `${a} ${f ? (b.endsWith('a') ? b : b + 'a') : b.replace(/a$/, '')}` }
  const d = { shop: shopQ || 'Tokcha mebel', til, goal: 420e6, morning: true, evening: true, team, leads: [], tasks: [] }
  const used = new Set()
  const add = (stage, age, moved, touched, val, want) => {
    const [w, p] = want ?? of(W)
    const id = 'd' + d.leads.length
    let n = name(); while (used.has(n)) n = name(); used.add(n)
    if (used.size > 180) used.clear()
    const at = now - age * DAY, mv = now - moved * DAY
    const log = [{ t: at, k: 'new', x: '' }]
    const upto = stage === 'won' || stage === 'lost' ? [stage] : STAGES.slice(1, STAGES.indexOf(stage) + 1)
    upto.forEach((s, i) => log.push({ t: at + (mv - at) * ((i + 1) / upto.length), k: 'stage', x: s }))
    if (touched < moved) log.push({ t: now - touched * DAY, k: 'msg', x: of(['tg', 'wa']) })
    d.leads.push({ id, n, ph: '+99800' + String(1000000 + Math.floor(rnd() * 8999999)), tg: '', src: of(['ig', 'ig', 'ig', 'tg', 'tg', 'wa', 'call', 'ref', 'ref', 'site']), stage,
      val: val ?? Math.round(p * (0.7 + rnd() * 0.7)) * 1e6, want: w, own: of(team), at, mv, log, demo: true })
    return d.leads.at(-1)
  }
  for (let m = 1; m < 12; m++) { const c = Math.round(8 + m * 0.7 + rnd() * 3) - (m > 10 ? 4 : 0); for (let i = 0; i < c; i++) { const a = (12 - m) * 30.4 + rnd() * 29; add('won', a + 4 + rnd() * 18, Math.max(1.2, a)) } }
  for (let i = 0; i < 14; i++) { const a = 1.3 + i * 1.95 + rnd(); add('won', a + 4 + rnd() * 14, a) }
  for (let i = 0; i < 24; i++) { const a = 3 + rnd() * 330; add('lost', a + 9, a) }
  add('won', 9, 0.06, 0.06, 34e6, W[0]); add('won', 6, 0.01, 0.01, 12e6, W[1])
  const o = [['new', .03, .03, .03], ['new', .1, .1, .1], ['new', .6, .6, .6], ['new', 1.4, 1.4, 1.4], ['talk', 4, 2, .2], ['talk', 5, 3, 1], ['talk', 8, 5, 4.2], ['talk', 6, 1, 1], ['talk', 9, 4, .5], ['offer', 11, 3, .3], ['offer', 9, 6, 5.1], ['offer', 7, 2, 1.1], ['offer', 13, 1, 1], ['pay', 15, 2, .4], ['pay', 12, 1, .2], ['pay', 18, 4, 3.3]]
  o.forEach((x) => add(...x))
  const open = d.leads.filter(isOpen)
  const T = ru
    ? [['Замер на объекте', -1, '16:00', 5], ['Отправить 3D-эскиз', 0, '11:30', 9], ['Позвонить насчёт оплаты', 0, '15:00', 13], ['Показать образцы фасадов', 0, '17:30', 4], ['Замер кухни', 1, '10:00', 7], ['Подписать договор', 1, '14:00', 14], ['Доставка и сборка', 2, '09:00', 15], ['Заказать фурнитуру', 3, '', -1], ['Спросить, как служит мебель', 5, '', -1]]
    : [["Obyektda o'lchov olish", -1, '16:00', 5], ['3D eskizni yuborish', 0, '11:30', 9], ["To'lov bo'yicha qo'ng'iroq", 0, '15:00', 13], ["Fasad namunalarini ko'rsatish", 0, '17:30', 4], ["Oshxonani o'lchash", 1, '10:00', 7], ['Shartnoma imzolash', 1, '14:00', 14], ["Yetkazish va yig'ish", 2, '09:00', 15], ['Furnitura buyurtma qilish', 3, '', -1], ["Mijozdan mebel haqida so'rash", 5, '', -1]]
  T.forEach(([x, dd, h, l], i) => d.tasks.push({ id: 't' + i, x, d: dayOf(now + dd * DAY), h, lid: open[l]?.id ?? '', done: 0, demo: true }))
  d.tasks.push({ id: 't90', x: ru ? 'Закупить шпон' : 'Shpon sotib olish', d: dayOf(now), h: '09:30', lid: '', done: now - .05 * DAY, demo: true })
  return d
}

let D = null
try { D = JSON.parse(localStorage.getItem(KEY)) } catch { /* buzilgan */ }
const fresh = !D?.leads
if (fresh) D = seed(wantTil === 'ru' ? 'ru' : 'uz')
if (wantTil) D.til = wantTil === 'ru' ? 'ru' : 'uz'
if (shopQ) D.shop = shopQ
const T = (uz, ru) => (D.til === 'ru' ? ru : uz)
const srcName = (s) => T(...(SRC[s] ?? SRC.call))
const local = () => { try { localStorage.setItem(KEY, JSON.stringify(D)) } catch { /* xotira yopiq */ } }

// Server bilan aloqa: faqat o'zgargan yozuvlar ketadi
let auth = '', online = false, wa = { ready: false, phone: '' }, queue = null, timer = 0, busy = false
async function api(body) {
  const r = await fetch('/api/settings?shop=crm', { method: body ? 'POST' : 'GET', headers: { authorization: auth, 'content-type': 'application/json' }, body: body && JSON.stringify(body) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw Object.assign(new Error(j.error ?? 'net'), { status: r.status })
  return j
}
function mark({ leads = [], tasks = [], set } = {}) {
  local()
  if (!online) return
  queue ??= { leads: {}, tasks: {}, set: {} }
  for (const id of leads) queue.leads[id] = D.leads.find((x) => x.id === id) ?? null
  for (const id of tasks) queue.tasks[id] = D.tasks.find((x) => x.id === id) ?? null
  Object.assign(queue.set, set)
  clearTimeout(timer); timer = setTimeout(flush, 500)
}
async function flush() {
  if (!queue || busy) return
  const q = queue; queue = null; busy = true
  try { await api(q); busy = false; if (queue) flush() } catch (e) {
    busy = false
    // Yuborilmagani yo'qolmaydi, yangiroq o'zgarish ustun
    queue = { leads: { ...q.leads, ...queue?.leads }, tasks: { ...q.tasks, ...queue?.tasks }, set: { ...q.set, ...queue?.set } }
    clearTimeout(timer); timer = setTimeout(flush, 5000)
    say(e.status === 401 ? T("Havola eskirgan. CRM ni botdan qayta oching.", 'Ссылка устарела. Откройте CRM из бота заново.') : T("Internet yo'q, aloqa tiklansa saqlanadi.", 'Нет связи. Сохраним, когда она появится.'))
  }
}
async function pull() {
  if (!auth || queue || busy) return
  try {
    const j = await api()
    wa = j.wa
    if (j.data) { if (queue || busy) return; online = true; D = { ...D, ...j.data }; if (shopQ && !D.shop) D.shop = shopQ; local() } else {
      online = true
      if (!D.leads.length && !D.tasks.length) D = seed(D.til)
      mark({ leads: D.leads.map((l) => l.id), tasks: D.tasks.map((t) => t.id), set: { shop: D.shop, til: D.til, goal: D.goal, morning: D.morning, evening: D.evening, team: D.team } })
    }
    shell(); draw()
  } catch (e) { console.warn('crm', e.message); if (e.status === 401) say(T("Havola eskirgan. CRM ni botdan qayta oching.", 'Ссылка устарела. Откройте CRM из бота заново.')) }
}

// ---------- Yordamchilar ----------

const tz = (t) => new Date(t + 5 * H)
const MON = { uz: ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'], ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'] }
const WD = { uz: ['Ya', 'Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] }
const dm = (day) => T(`${+day.slice(8)}-${MON.uz[+day.slice(5, 7) - 1]}`, `${+day.slice(8)} ${MON.ru[+day.slice(5, 7) - 1]}`)
const short = (n) => {
  const f = (x) => (x >= 100 ? Math.round(x) : Math.round(x * 10) / 10).toString().replace('.', ',')
  return n >= 1e9 ? `${f(n / 1e9)} ${T('mlrd', 'млрд')}` : n >= 1e6 ? `${f(n / 1e6)} ${T('mln', 'млн')}` : n >= 1e3 ? `${f(n / 1e3)} ${T('ming', 'тыс')}` : String(Math.round(n))
}
const ago = (t) => {
  const m = (Date.now() - t) / 60e3
  return m < 1 ? T('hozir', 'сейчас') : m < 60 ? T(`${Math.floor(m)} daqiqa oldin`, `${Math.floor(m)} мин назад`) : m < 1440 ? T(`${Math.floor(m / 60)} soat oldin`, `${Math.floor(m / 60)} ч назад`) : m < 43200 ? T(`${Math.floor(m / 1440)} kun oldin`, `${Math.floor(m / 1440)} дн. назад`) : dm(dayOf(t))
}
const tot = (a) => a.reduce((s, l) => s + l.val, 0)
const AV = ['#e9cf9a', '#c5d9b4', '#e8b9a2', '#d9cfc0', '#b9d1cf', '#e3c3cd']
const ava = (n, m = '') => `<span class="ava ${m}" style="--av:${AV[[...n].reduce((s, c) => s + c.charCodeAt(0), 0) % AV.length]}" aria-hidden="true">${esc(n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase())}</span>`
const L = (id) => D.leads.find((l) => l.id === id)
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

let sayT
function say(text, undo) {
  const x = $('#xab')
  x.innerHTML = `<span>${esc(text)}</span>${undo ? `<button>${T('Qaytarish', 'Вернуть')}</button>` : ''}`
  if (undo) $('button', x).onclick = () => { x.classList.remove('on'); undo() }
  // Oyna ochiq bo'lsa, xabar uning ustida chiqishi kerak
  ;(dlg.open ? dlg : document.body).append(x)
  void x.offsetWidth; x.classList.add('on')
  clearTimeout(sayT); sayT = setTimeout(() => x.classList.remove('on'), undo ? 6000 : 3200)
}

/** Oq tugma: oldingi joyidan yangisiga suriladi, yetakchi cheti tezroq. */
const spot = {}
function pill(host, key) {
  const on = $('.on', host); let p = $('.pl', host)
  if (!p) { p = document.createElement('i'); p.className = 'pl'; host.prepend(p) }
  if (!on || !host.offsetWidth) { p.hidden = !on; return }
  p.hidden = false
  const to = [on.offsetLeft, host.clientWidth - on.offsetLeft - on.offsetWidth], was = spot[key]
  const put = ([l, r]) => { p.style.left = l + 'px'; p.style.right = r + 'px' }
  p.className = 'pl'
  if (was && Math.abs(was[0] + was[1] - to[0] - to[1]) < 400) { put(was); void p.offsetWidth; p.classList.add(to[0] > was[0] ? 'o' : 'c') }
  put(to); spot[key] = to
}
const seg = (key, opts, val, cls = 'seg') => `<div class="pills ${cls}" data-seg="${key}" role="group">${opts.map(([v, n]) => `<button data-v="${v}" class="${v === val ? 'on' : ''}" aria-pressed="${v === val}">${n}</button>`).join('')}</div>`

// ---------- Grafiklar ----------

const nice = (m) => { const p = 10 ** Math.floor(Math.log10(m || 1)); return [1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].map((k) => k * p).find((v) => v >= m) }
const charts = new Map()
/** series: [{name, v:[...]}], bitta o'q. bar=true ustunlar. */
function chart(el, c) {
  const W = el.clientWidth, HH = el.clientHeight, l = 46, b = 24, t = 8
  if (!W) return
  const n = c.labels.length, max = nice(Math.max(1, ...c.series.flatMap((s) => s.v)))
  const X = (i) => c.bar ? l + ((W - l) * (i + .5)) / n : l + 4 + ((W - l - 10) * i) / Math.max(1, n - 1), Y = (v) => t + (HH - b - t) * (1 - v / max)
  const fmt = c.fmt ?? short
  let s = ''
  for (const k of [0, .5, 1]) s += `<line class="gr" x1="${l}" x2="${W}" y1="${Y(max * k)}" y2="${Y(max * k)}"/><text x="0" y="${Y(max * k) + 4}">${fmt(max * k)}</text>`
  const step = Math.max(1, Math.ceil(n / Math.floor((W - l) / 52)))
  c.labels.forEach((x, i) => { if ((n - 1 - i) % step === 0) s += `<text x="${X(i)}" y="${HH - 3}" text-anchor="${!c.bar && i === n - 1 ? 'end' : 'middle'}">${x}</text>` })
  if (c.bar) {
    const w = Math.min(26, ((W - l) / n) * .56)
    c.series[0].v.forEach((v, i) => { const h = Y(0) - Y(v), r = Math.min(4, h); if (v) s += `<path class="br" data-i="${i}" style="--i:${i}" d="M${X(i) - w / 2} ${Y(0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>` })
  } else {
    [...c.series].reverse().forEach((q) => {
      const first = q === c.series[0], p = q.v.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('')
      if (first) s += `<path class="ar" d="${p}L${X(n - 1)} ${Y(0)}L${X(0)} ${Y(0)}z"/>`
      s += `<path class="ln ${first ? '' : 'l2'}" pathLength="1" d="${p}"/>`
    })
    s += `<line class="kr" y1="${t}" y2="${HH - b}" hidden/>`
  }
  el.innerHTML = `<svg viewBox="0 0 ${W} ${HH}" aria-hidden="true">${s}</svg><table class="sr"><caption>${esc(c.name)}</caption>${c.labels.map((x, i) => `<tr><th>${x}</th>${c.series.map((q) => `<td>${fmt(q.v[i])}</td>`).join('')}</tr>`).join('')}</table>`
  const tip = $('#tip'), kr = $('.kr', el)
  el.onpointermove = (e) => {
    const r = el.getBoundingClientRect(), x = e.clientX - r.left
    const i = Math.max(0, Math.min(n - 1, c.bar ? Math.floor((x - l) / ((W - l) / n)) : Math.round((x - l - 4) / ((W - l - 10) / Math.max(1, n - 1)))))
    tip.hidden = false
    tip.innerHTML = `${(c.tips ?? c.labels)[i]}${c.series.map((q) => `<b>${c.series.length > 1 ? esc(q.name) + ': ' : ''}${(c.tipFmt ?? ((v) => sum(v, D.til)))(q.v[i])}</b>`).join('')}`
    const px = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + X(i) - tip.offsetWidth / 2))
    tip.style.transform = `translate(${px}px,${Math.max(8, r.top - tip.offsetHeight - 2)}px)`
    if (kr) { kr.removeAttribute('hidden'); kr.setAttribute('x1', X(i)); kr.setAttribute('x2', X(i)) }
    $$('.br', el).forEach((q) => q.classList.toggle('on', +q.dataset.i === i))
  }
  el.onpointerleave = el.onpointercancel = () => { tip.hidden = true; kr?.setAttribute('hidden', ''); $$('.br.on', el).forEach((q) => q.classList.remove('on')) }
}
const days = (n) => Array.from({ length: n }, (_, i) => dayOf(Date.now() - (n - 1 - i) * DAY))
function months(n) { const a = []; let [y, m] = dayOf().split('-').map(Number); for (; a.length < n; m === 1 ? (m = 12, y--) : m--) a.unshift(`${y}-${String(m).padStart(2, '0')}`); return a }
const group = (list, keys, at, len, val) => { const m = Object.fromEntries(keys.map((k) => [k, 0])); for (const l of list) { const k = dayOf(at(l)).slice(0, len); if (k in m) m[k] += val(l) } return keys.map((k) => m[k]) }

/** Oxirgi 90 kunlik savdoning yig'ilib borishi, faqat kompyuterda. */
function spark(won) {
  const v = group(won, days(90), (l) => l.mv, 10, (l) => l.val); let c = 0
  const a = v.map((x) => (c += x)), m = c || 1, p = a.map((y, i) => `${i ? 'L' : 'M'}${(i / 89) * 100} ${30 - (y / m) * 28}`).join('')
  return c ? `<svg class="uch" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="${p}V30H0z"/><path class="ln" d="${p}"/></svg>` : ''
}

// ---------- Ekranlar ----------

let view = 'home'
const F = { range: 'oy', pipe: 'doska', own: '', q: '', st: 'hamma', grow: 'pul', chat: 'tg', day: '' }
const NAV = () => [['home', 'home', T('Umumiy', 'Обзор')], ['pipe', 'pipe', T('Bosqichlar', 'Воронка')], ['people', 'people', T('Mijozlar', 'Клиенты')], ['task', 'task', T('Vazifalar', 'Задачи')], ['grow', 'grow', T("O'sish", 'Рост')], ['bot', 'bot', T('Bot', 'Бот')]]
const head = (h, p, right = '') => `<div class="bosh"><div><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div>${right}</div>`
const addBtn = () => `<button class="btn a" data-do="yangi">${ic('plus')}${T("Mijoz qo'shish", 'Новый клиент')}</button>`

const reach = (l) => `<span class="qt ikm" style="gap:6px"><button class="ik" data-msg="tg" data-id="${l.id}" aria-label="${T('Telegramda yozish', 'Написать в Telegram')}: ${esc(l.n)}">${ic('tg')}</button><button class="ik" data-msg="wa" data-id="${l.id}" aria-label="${T('WhatsAppda yozish', 'Написать в WhatsApp')}: ${esc(l.n)}">${ic('wa')}</button></span>`
function taskRow(t) {
  const l = L(t.lid), late = !t.done && t.d < dayOf()
  return `<div class="vz ${t.done ? 'ok' : ''}"><button class="bl" data-done="${t.id}" role="checkbox" aria-checked="${!!t.done}" aria-label="${esc(t.x)}"><i>${ic('ok')}</i></button>
  <button class="o" data-task="${t.id}"><b>${esc(t.x)}</b>${l ? `<small>${esc(l.n)}</small>` : ''}</button><small class="num ${late ? 'kech' : ''}">${late ? dm(t.d) : t.h}</small></div>`
}
function logText(e, til = D.til) {
  const ru = til === 'ru'
  if (e.k === 'stage') return stageName(e.x, til)
  if (e.k === 'msg') return e.x === 'wa' ? T('WhatsAppda yozildi', 'Написали в WhatsApp') : T('Telegramda yozildi', 'Написали в Telegram')
  if (e.k === 'call') return T("Qo'ng'iroq qilindi", 'Позвонили')
  return e.x || (ru ? 'Новый клиент' : 'Yangi mijoz')
}

const VIEWS = {
  home() {
    const s = stats(D), now = Date.now(), won = D.leads.filter((l) => l.stage === 'won')
    const a = tot(won.filter((l) => now - l.mv < 30 * DAY)), b = tot(won.filter((l) => now - l.mv >= 30 * DAY && now - l.mv < 60 * DAY))
    const p = b ? Math.round((a / b - 1) * 100) : 0, g = D.goal ? Math.min(100, Math.round((s.month / D.goal) * 100)) : 0
    const h = tz(now).getUTCHours(), me = ui.ego ? `, ${esc(ui.ego)}` : ''
    const hi = h < 5 || h >= 18 ? T('Xayrli kech', 'Добрый вечер') : h < 11 ? T('Xayrli tong', 'Доброе утро') : T('Xayrli kun', 'Добрый день')
    const keys = F.range === 'yil' ? months(12) : days(F.range === 'oy' ? 30 : 7), len = F.range === 'yil' ? 7 : 10
    const sold = group(won, keys, (l) => l.mv, len, (l) => l.val), came = group(D.leads, keys, (l) => l.at, len, (l) => l.val)
    const lab = keys.map((k) => len === 7 ? MON[D.til][+k.slice(5) - 1] : F.range === 'oy' ? String(+k.slice(8)) : WD[D.til][new Date(k).getUTCDay()])
    charts.set('bosh', { name: T('Savdo', 'Продажи'), labels: lab, tips: len === 7 ? lab : keys.map(dm), series: [{ name: T('Sotildi', 'Продано'), v: sold }, { name: T("Yangi so'rovlar", 'Новые заявки'), v: came }] })
    const feed = D.leads.flatMap((l) => l.log.map((e) => ({ l, e }))).sort((x, y) => y.e.t - x.e.t).slice(0, 6)
    const sign = { new: 'plus', stage: 'pipe', msg: 'tg', call: 'call', note: 'note' }
    return `<div class="tor a">
    <section class="k" id="hero"><div><p class="s" style="margin-bottom:6px">${hi}${me}</p><h1 class="s" style="font-size:15px;letter-spacing:0;line-height:1.3">${T("So'nggi 30 kunlik savdo", 'Продажи за 30 дней')}</h1></div>
      <div><p class="pul">${a >= 1e6 ? short(a).replace(/ (\S+)$/, ` <small>$1 ${T("so'm", 'сум')}</small>`) : sum(a, D.til)}</p>
      ${b ? `<p style="margin-top:10px"><span class="chip ${p < 0 ? 'q' : 'y'}">${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)}%</span> <span class="s">${T('oldingi 30 kunga nisbatan', 'к прошлым 30 дням')}</span></p>` : ''}</div>${spark(won)}
      <div>${D.goal ? `<div class="qt orta s" style="margin-bottom:7px"><span>${T('Shu oy rejasi', 'План на месяц')}: ${g}%</span><span>${short(s.month)} / ${short(D.goal)}</span></div><div class="reja"><i style="--w:${g}%"></i></div>` : `<button class="btn keng" data-do="soz">${T("Oylik reja qo'yish", 'Задать план на месяц')}</button>`}</div></section>
    <section class="k w8"><div class="qt orta" style="flex-wrap:wrap;margin-bottom:12px"><h2>${T('Savdo oqimi', 'Поток продаж')}</h2>${seg('range', [['hafta', T('Hafta', 'Неделя')], ['oy', T('Oy', 'Месяц')], ['yil', T('Yil', 'Год')]], F.range)}</div>
      <div class="lg"><div><span class="s"><i class="nq" style="--c:var(--pl)"></i>${T('Sotildi', 'Продано')}</span><b>${short(tot(won.filter((l) => keys.includes(dayOf(l.mv).slice(0, len)))))}</b></div><div><span class="s"><i class="nq" style="--c:var(--amb)"></i>${T("Yangi so'rovlar", 'Новые заявки')}</span><b>${short(came.reduce((x, y) => x + y, 0))}</b></div></div>
      <div class="graf" data-chart="bosh"></div></section>
    <section class="k w7"><div class="qt orta"><h2>${T('Javob kutyapti', 'Ждут ответа')}</h2><small>${T('2 kundan oshdi', 'больше 2 дней')}</small></div>
      ${s.quiet.slice(0, 4).map((l) => `<div class="qator"><button class="qt o" data-lead="${l.id}">${ava(l.n)}<span><b class="kes">${esc(l.n)}</b><small>${esc(l.want || stageName(l.stage, D.til))}, ${short(l.val)}</small></span></button>${reach(l)}</div>`).join('') || `<p class="bosh0">${T("Hammaga javob berilgan. Yangi so'rovlar shu yerda ko'rinadi.", 'Всем ответили. Новые заявки появятся здесь.')}</p>`}</section>
    <section class="k w5"><div class="qt orta"><h2>${T('Bugungi vazifalar', 'Задачи на сегодня')}</h2><button class="ik" style="margin:-12px -10px -12px 0" data-do="vazifa" aria-label="${T("Vazifa qo'shish", 'Новая задача')}">${ic('plus')}</button></div>
      <div style="margin-top:6px">${[...s.today, ...s.doneDay].slice(0, 5).map(taskRow).join('') || `<p class="bosh0">${T("Bugunga vazifa yo'q.", 'На сегодня задач нет.')}</p>`}</div></section>
    <section class="k w12"><h2 style="margin-bottom:6px">${T("So'nggi harakatlar", 'Последние события')}</h2>
      ${feed.map(({ l, e }) => `<button class="qator" data-lead="${l.id}"><span class="bel">${ic(e.k === 'msg' && e.x === 'wa' ? 'wa' : e.k === 'stage' && e.x === 'won' ? 'ok' : sign[e.k] ?? 'note')}</span><span class="o"><b class="kes">${esc(l.n)}</b><small class="kes" style="display:block">${esc(logText(e))}, ${ago(e.t)}</small></span><span class="num">${e.k === 'stage' && e.x === 'won' ? '+' : ''}${short(l.val)}</span></button>`).join('') || `<p class="bosh0">${T("Birinchi mijozni qo'shing, harakatlar shu yerda yig'iladi.", 'Добавьте первого клиента, и события появятся здесь.')}</p>`}</section>
    </div>`
  },

  pipe() {
    const open = D.leads.filter(isOpen), w = open.reduce((s, l) => s + l.val * ODDS[l.stage], 0)
    return `${head(T('Bosqichlar', 'Воронка'), T(`${open.length} ta mijoz, jami ${short(tot(open))} so'm. Bosqichiga qarab kutilayotgani: ${short(w)}.`, `${open.length} клиентов на ${short(tot(open))} сум. С учётом этапа ожидаем ${short(w)}.`), addBtn())}
    ${filters()}
    <div class="doska">${OPEN.map((st) => { const a = open.filter((l) => l.stage === st && match(l)).sort((x, y) => y.mv - x.mv); return `<section class="ust" data-st="${st}" style="--c:var(--c-${st})"><div class="qt orta"><h2><i class="nq"></i>${stageName(st, D.til)}<span class="son">${a.length}</span></h2><b>${short(tot(a))}</b></div>
      ${a.map(card).join('') || `<p class="bosh0 s" style="padding-inline:6px">${T("Bu bosqichda hozircha mijoz yo'q.", 'На этом этапе пока никого.')}</p>`}</section>` }).join('')}</div>
    <div id="tash"><div data-st="won">${stageName('won', D.til)}</div><div data-st="lost">${stageName('lost', D.til)}</div></div>`
  },

  people() {
    const ok = { hamma: () => true, ish: isOpen, won: (l) => l.stage === 'won', lost: (l) => l.stage === 'lost' }[F.st]
    const a = D.leads.filter((l) => ok(l) && match(l)).sort((x, y) => lastTouch(y) - lastTouch(x))
    return `${head(T('Mijozlar', 'Клиенты'), T(`Jami ${D.leads.length} ta mijoz.`, `Всего клиентов: ${D.leads.length}.`), addBtn())}
    ${seg('st', [['hamma', T('Hammasi', 'Все')], ['ish', T('Ishda', 'В работе')], ['won', T('Sotildi', 'Продано')], ['lost', T('Rad etdi', 'Отказ')]], F.st, 'tabs')}
    ${filters()}
    <section class="k">${a.slice(0, F.more ? 600 : 30).map((l) => `<div class="qator"><button class="qt o" data-lead="${l.id}">${ava(l.n)}<span class="o"><b class="kes">${esc(l.n)}</b><small class="kes" style="display:block">${esc([l.want, stageName(l.stage, D.til)].filter(Boolean).join(', '))}</small></span><span class="num" style="text-align:right">${short(l.val)}<small style="display:block">${ago(lastTouch(l))}</small></span></button></div>`).join('') || `<p class="bosh0">${T("Hech kim topilmadi. Ismni yoki raqamning bir qismini yozib ko'ring.", 'Никого не нашли. Попробуйте имя или часть номера.')}</p>`}
    ${a.length > 30 && !F.more ? `<button class="btn keng" style="margin-top:12px" data-do="kop">${T(`Yana ${a.length - 30} ta`, `Ещё ${a.length - 30}`)}</button>` : ''}</section>`
  },

  task() {
    const td = dayOf(), tm = dayOf(Date.now() + DAY), week = Array.from({ length: 7 }, (_, i) => dayOf(Date.now() + i * DAY))
    const srt = (a) => a.sort((x, y) => (x.d + (x.h || '99')).localeCompare(y.d + (y.h || '99')))
    const un = D.tasks.filter((t) => !t.done), sets = F.day
      ? [[dm(F.day), srt(D.tasks.filter((t) => t.d === F.day))]]
      : [[T('Kechikkan', 'Просрочено'), srt(un.filter((t) => t.d < td))], [T('Bugun', 'Сегодня'), srt(D.tasks.filter((t) => t.d === td))], [T('Ertaga', 'Завтра'), srt(un.filter((t) => t.d === tm))], [T('Keyinroq', 'Позже'), srt(un.filter((t) => t.d > tm)), 1]]
    const any = sets.some(([, a]) => a.length)
    return `${head(T('Vazifalar', 'Задачи'), T(`${un.length} ta vazifa bajarilmagan.`, `Не сделано: ${un.length}.`), `<button class="btn a" data-do="vazifa">${ic('plus')}${T("Vazifa qo'shish", 'Новая задача')}</button>`)}
    <div class="hafta">${week.map((d) => `<button data-day="${d}" class="${F.day === d ? 'on' : ''}" aria-pressed="${F.day === d}" aria-label="${dm(d)}">${WD[D.til][new Date(d).getUTCDay()]}<b>${+d.slice(8)}</b><i>${'<u></u>'.repeat(Math.min(4, un.filter((t) => t.d === d).length))}</i></button>`).join('')}</div>
    <div class="tor a">${sets.filter(([, a]) => a.length).map(([n, a, l]) => `<section class="k"><h2 style="margin-bottom:6px">${n}</h2>${a.map((t) => l ? taskRow(t).replace(/<small class="num ">.*?<\/small>/, `<small class="num">${dm(t.d)} ${t.h}</small>`) : taskRow(t)).join('')}</section>`).join('')}
    ${any ? '' : `<section class="k w12"><p class="bosh0">${T("Vazifa yo'q. Botga «vazifa ertaga 15:00 Azizaga qo'ng'iroq» deb yozsangiz ham shu yerda chiqadi.", 'Задач нет. Можно написать боту «задача завтра 15:00 позвонить Азизе», она появится здесь.')}</p></section>`}</div>`
  },

  grow() {
    const keys = months(12), won = D.leads.filter((l) => l.stage === 'won'), yr = won.filter((l) => keys.includes(dayOf(l.mv).slice(0, 7))), lost = D.leads.filter((l) => l.stage === 'lost' && keys.includes(dayOf(l.mv).slice(0, 7)))
    const money = group(won, keys, (l) => l.mv, 7, (l) => l.val), cnt = group(won, keys, (l) => l.mv, 7, () => 1)
    const best = money.indexOf(Math.max(...money)), rate = yr.length + lost.length ? Math.round((yr.length / (yr.length + lost.length)) * 100) : 0
    const avg = yr.length ? tot(yr) / yr.length : 0, d = yr.length ? Math.round(yr.reduce((s, l) => s + (l.mv - l.at) / DAY, 0) / yr.length) : 0
    const mn = (k) => MON[D.til][+k.slice(5) - 1]
    const v = { pul: money, son: cnt, orta: money.map((m, i) => (cnt[i] ? m / cnt[i] : 0)) }[F.grow]
    const ta = (x) => T(`${Math.round(x)} ta`, `${Math.round(x)} шт.`)
    charts.set('osish', { bar: true, name: T('Oylar', 'Месяцы'), labels: keys.map(mn), tips: keys.map((k) => `${mn(k)} ${k.slice(0, 4)}`), series: [{ name: '', v }], ...(F.grow === 'son' ? { fmt: (x) => (Number.isInteger(x) ? x : ''), tipFmt: ta } : {}) })
    const rows = (a) => { const m = Math.max(1, ...a.map((x) => x[1])); return `<div class="ust2">${a.sort((x, y) => y[1] - x[1]).map(([n, x, k]) => `<div><div class="qt orta"><span>${n}</span><span class="num s">${short(x)}, ${ta(k)}</span></div><div class="reja"><i style="--w:${(x / m) * 100}%"></i></div></div>`).join('')}</div>` }
    const by = (f, names) => names.map((k) => [k, yr.filter((l) => f(l) === k)]).filter(([, a]) => a.length)
    return `${head(T("O'sish", 'Рост'), T("So'nggi 12 oy: qancha sotildi, mijoz qayerdan keldi, kim yaxshi sotyapti.", 'Последние 12 месяцев: сколько продали, откуда клиенты, кто лучше продаёт.'))}
    <div class="tor"><div class="ykt">${[[T('Yillik savdo', 'За год'), short(tot(yr)), ta(yr.length)], [T("O'rtacha chek", 'Средний чек'), short(avg), T('bitta sotuvga', 'на одну продажу')], [T('Sotuvgacha', 'До продажи'), T(`${d} kun`, `${d} дн.`), T("birinchi so'rovdan", 'от первой заявки')], [T('Eng yaxshi oy', 'Лучший месяц'), money[best] ? mn(keys[best]) : '—', short(money[best])]].map((x) => `<section class="k"><small>${x[0]}</small><b>${x[1]}</b><small>${x[2]}</small></section>`).join('')}</div>
    <div class="tor a"><section class="k w8"><div class="qt orta" style="flex-wrap:wrap"><h2>${T("Oylar bo'yicha", 'По месяцам')}</h2>${seg('grow', [['pul', T('Savdo', 'Сумма')], ['son', T('Soni', 'Кол-во')], ['orta', T('Chek', 'Чек')]], F.grow)}</div><div class="graf" data-chart="osish"></div></section>
    <section class="k w4"><h2>${T('Sotuvga yetgani', 'Дошли до продажи')}</h2><div class="halqa"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${rate} 100"/></svg><div><b>${rate}%</b></div></div>
      ${[['won', yr.length], ['lost', lost.length]].map(([k, n]) => `<div class="qt orta" style="min-height:30px"><span class="s">${stageName(k, D.til)}</span><b>${n}</b></div>`).join('')}<div class="qt orta" style="min-height:30px"><span class="s">${T('Hali ishda', 'Ещё в работе')}</span><b>${D.leads.filter(isOpen).length}</b></div></section>
    <section class="k"><h2>${T('Mijoz qayerdan keldi', 'Откуда клиенты')}</h2>${rows(by((l) => l.src, Object.keys(SRC)).map(([k, a]) => [srcName(k), tot(a), a.length]))}</section>
    <section class="k"><h2>${T('Jamoa', 'Команда')}</h2>${rows(by((l) => l.own, D.team).map(([k, a]) => [esc(k), tot(a), a.length])).replace('<div class="ust2"></div>', `<p class="bosh0">${T("Sozlamada xodimlarni qo'shing.", 'Добавьте сотрудников в настройках.')}</p>`)}</section></div></div>`
  },

  bot() {
    const sw = (k, n, p) => `<button class="qator" role="switch" aria-checked="${D[k]}" data-sw="${k}"><span class="o"><b>${n}</b><small>${p}</small></span><i class="kalit"></i></button>`
    if (!chat.length) chat.push({ x: evening(D) })
    return `${head(T('Bot', 'Бот'), T("CRM ni chatdan boshqaring. Pastdagi chat sinov uchun: yozganingiz shu CRM da darhol ko'rinadi.", 'Управляйте CRM из чата. Ниже пробный чат: всё, что вы напишете, сразу появится в этой CRM.'))}
    <div class="tor keng2"><section><div style="margin-bottom:10px">${seg('chat', [['tg', 'Telegram'], ['wa', 'WhatsApp']], F.chat)}</div>
      <div class="tel ${F.chat}"><div class="tb"><span>${ic('arch')}</span><div><b>${esc(D.shop || 'CRM')}</b><small style="display:block">${T('sinov chati', 'пробный чат')}</small></div></div>
      <div class="ch" id="ch" tabindex="0" aria-live="polite">${chat.map((m) => m.me ? `<p class="men">${esc(m.x)}</p>` : `<p>${esc(m.x)}</p><button class="ob" data-go="home">${T('CRM ni ochish', 'Открыть CRM')}</button>`).join('')}</div>
      <div class="tez">${[T('hisobot', 'отчёт'), T('bugun', 'сегодня'), T('yangi Aziza 1200000', 'новый Азиза 1200000'), T("vazifa ertaga 15:00 Azizaga qo'ng'iroq", 'задача завтра 15:00 позвонить Азизе'), T('sotildi Aziza', 'продано Азиза'), T('yordam', 'помощь')].map((x) => `<button type="button" data-cmd="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <form data-form="chat"><input name="x" autocomplete="off" enterkeyhint="send" aria-label="${T('Xabar', 'Сообщение')}" placeholder="${T('Masalan: hisobot', 'Например: отчёт')}"><button class="ik" aria-label="${T('Yuborish', 'Отправить')}">${ic('send')}</button></form></div></section>
    <div class="tor"><section class="k"><h2>${T('Har kuni keladigan xabarlar', 'Ежедневные сообщения')}</h2>
      ${sw('morning', T('Ertalabki reja', 'План на утро'), T('9:00 dan 10:00 gacha: bugungi vazifalar', 'с 9:00 до 10:00: задачи на день'))}${sw('evening', T('Kun yakuni', 'Итоги дня'), T("20:00 dan 21:00 gacha: savdo, yangi mijozlar, kim javob kutyapti", 'с 20:00 до 21:00: продажи, новые клиенты, кто ждёт ответа'))}
      <button class="btn a keng" style="margin-top:10px" data-do="yubor">${ic('tg')}${T("Hisobotni hozir ko'rish", 'Получить отчёт сейчас')}</button>
      <p class="s" style="margin-top:10px">${online ? T('Xabarlar sizning Telegram chatingizga keladi.', 'Сообщения приходят в ваш чат Telegram.') : T("Hozir brauzerdasiz: hisobot sinov chatida chiqadi. Telegram'ga kelishi uchun CRM ni botdan oching.", 'Вы в браузере: отчёт появится в пробном чате. Чтобы он приходил в Telegram, откройте CRM из бота.')}</p></section>
    <section class="k"><h2>WhatsApp</h2>${waBox()}</section></div></div>`
  },
}
function waBox() {
  if (wa.phone) return `<p class="bosh0">${T(`Ulangan raqam: ${wa.phone}. WhatsApp'dan yozilgan buyruqlar shu CRM ga tushadi.`, `Подключён номер ${wa.phone}. Команды из WhatsApp попадают в эту CRM.`)}</p><button class="btn keng" data-do="waoff">${T('Uzish', 'Отключить')}</button>`
  if (online && wa.ready) return `<p class="bosh0">${T("Tugmani bosing, WhatsApp ochiladi va tayyor xabarni yuborasiz. Shundan keyin CRM ni WhatsApp'dan ham boshqarasiz.", 'Нажмите кнопку: откроется WhatsApp с готовым сообщением. После отправки CRM можно управлять и оттуда.')}</p><button class="btn a keng" data-do="waon">${ic('wa')}${T("WhatsApp'ni ulash", 'Подключить WhatsApp')}</button>`
  return `<p class="bosh0">${T("Mijozga WhatsApp'da yozish hozir ham ishlaydi. Buyruqlarni WhatsApp'dan berish uchun do'konning WhatsApp Business raqami ulanadi.", 'Писать клиентам в WhatsApp можно уже сейчас. Чтобы отдавать команды из WhatsApp, подключается номер WhatsApp Business магазина.')}</p>`
}
const match = (l) => (!F.own || l.own === F.own) && (!F.q || norm(`${l.n} ${l.want} ${l.ph}`).includes(norm(F.q)))
const filters = () => `<div class="fil"><label class="izl">${ic('find')}<input type="search" data-q value="${esc(F.q)}" placeholder="${T("Ism, raqam yoki buyurtma", 'Имя, номер или заказ')}" aria-label="${T('Qidirish', 'Поиск')}"></label>${D.team.length ? `<div class="chips"><button data-own="" class="${F.own ? '' : 'on'}">${T('Hamma', 'Все')}</button>${D.team.map((x) => `<button data-own="${esc(x)}" class="${F.own === x ? 'on' : ''}">${esc(x)}</button>`).join('')}</div>` : ''}</div>`
function card(l) {
  const nx = STAGES[STAGES.indexOf(l.stage) + 1], q = Date.now() - lastTouch(l) > 2 * DAY
  return `<article class="kt" draggable="true" data-card="${l.id}"><button class="och" data-lead="${l.id}" aria-label="${esc(l.n)}"></button><div class="qt">${ava(l.n)}<div><h3 class="kes">${esc(l.want || l.n)}</h3><small class="kes" style="display:block">${l.want ? esc(l.n) : srcName(l.src)}</small></div></div>
  <div class="qt orta ost"><span class="num">${short(l.val)}</span><small class="qt kes ${q ? 'kut' : ''}" style="gap:4px;flex:1">${ic('clock').replace('class="i"', 'class="i" style="width:14px;height:14px"')}${ago(lastTouch(l))}</small><button class="key" data-next="${l.id}" aria-label="${T('Keyingi bosqichga', 'На следующий этап')}: ${stageName(nx, D.til)}" title="${stageName(nx, D.til)}">${ic('next')}</button></div></article>`
}

// ---------- Chizish ----------

const ko = $('#ko')
function draw(enter) {
  const ft = document.activeElement?.matches?.('[data-q]') && document.activeElement.selectionStart
  const bx = $('.doska')?.scrollLeft ?? 0
  ko.innerHTML = VIEWS[view]()
  ko.classList.toggle('kir', !!enter)
  if (enter) { $$('.tor>*', ko).forEach((x, i) => x.style.setProperty('--n', i)); setTimeout(() => ko.classList.remove('kir'), 1900) }
  $$('[data-seg]', ko).forEach((x) => { if (enter) delete spot[x.dataset.seg]; pill(x, x.dataset.seg) })
  $$('[data-chart]', ko).forEach((x) => chart(x, charts.get(x.dataset.chart)))
  if (bx && !enter) $('.doska')?.scrollTo({ left: bx, behavior: 'instant' })
  if (Number.isInteger(ft)) { const i = $('[data-q]', ko); i?.focus(); i?.setSelectionRange(ft, ft) }
  const c = $('#ch'); if (c) c.scrollTop = c.scrollHeight
  badge(); blur()
}
const badge = () => { const n = stats(D).today.length, x0 = $('#nav [data-son]')?.hidden; $$('[data-son]').forEach((x) => { x.textContent = n; x.hidden = !n }); if (x0 === !!n) { delete spot.nav; pill($('#nav'), 'nav') } }
function shell() {
  document.documentElement.lang = D.til
  const name = D.shop || 'CRM'
  document.title = `${name} · CRM`
  $('#nom').innerHTML = `<span>${ic('arch')}</span><div>${esc(name)}<small>CRM</small></div>`
  const on = (k) => `class="${k === view ? 'on' : ''}" ${k === view ? 'aria-current="page"' : ''} data-go="${k}"`
  const sn = (k) => (k === 'task' ? '<span class="son" data-son hidden></span>' : '')
  $('#nav').innerHTML = NAV().map(([k, i, n]) => `<button ${on(k)}>${ic(i)}${n}${sn(k)}</button>`).join('')
  $('#dok').innerHTML = NAV().slice(0, 4).map(([k, i, n], j) => (j === 2 ? `<button class="qo" data-do="qosh" aria-label="${T("Qo'shish", 'Добавить')}">${ic('plus')}</button>` : `<button ${on(k)}>${ic(i)}${n}${sn(k)}</button>`)).join('') + `<button ${on('grow')}>${ic('grow')}${T("O'sish", 'Рост')}</button>`
  $('#rail').innerHTML = [['qidir', 'find', T('Qidirish', 'Поиск')], ['yangi', 'plus', T("Mijoz qo'shish", 'Новый клиент'), 'a'], ['vazifa', 'task', T("Vazifa qo'shish", 'Новая задача')], ['yubor', 'tg', T('Hisobotni hozir olish', 'Получить отчёт сейчас')], 0, ['soz', 'gear', T('Sozlama', 'Настройки')]].map((x) => x ? `<button class="ik ${x[3] ?? ''}" data-do="${x[0]}" aria-label="${x[2]}" title="${x[2]}">${ic(x[1])}</button>` : '<hr>').join('')
  const lb = (s, h, n) => { const x = $(s); x.innerHTML = h; x.ariaLabel = x.title = n }
  lb('#bq', ic('glass'), T('Shisha qalinligi', 'Плотность стекла')); lb('#bv', ic(ui.vaqt === 'tun' ? 'sun' : 'moon'), ui.vaqt === 'tun' ? T('Kunduzgi koʻrinish', 'Дневной вид') : T('Tungi koʻrinish', 'Ночной вид'))
  lb('#bb', ic('bot'), T('Bot va kunlik hisobot', 'Бот и ежедневный отчёт')); lb('#bs', esc((ui.ego || name).slice(0, 2).toUpperCase()), T('Sozlama', 'Настройки'))
  $('#bb').classList.toggle('on', view === 'bot')
  document.documentElement.dataset.vaqt = ui.vaqt
  document.documentElement.style.setProperty('--sh', ui.sh)
  $('meta[name=theme-color]').content = ui.vaqt === 'tun' ? '#1a0f07' : '#efe3d0'
  try { TG?.setHeaderColor(ui.vaqt === 'tun' ? '#1a0f07' : '#efe3d0') } catch { /* eski Telegram */ }
  badge(); pill($('#nav'), 'nav')
}
// Telefonda: bosh ekranda xona tiniq, pastga surilganda xiralashadi. Shunda har bir panelga alohida blur kerak emas.
const blur = () => { const t = view === 'home' ? Math.min(1, scrollY / (innerHeight * .3)) : 1; $('#fon').style.setProperty('--bl', t * Math.min(1, .5 + ui.sh)) }
function go(v, push = true) {
  if (!VIEWS[v]) v = 'home'
  if (v !== view) { F.q = ''; F.more = 0; F.day = '' }
  view = v
  if (push && location.hash !== '#' + v) history.pushState(0, '', '#' + v)
  if (dlg.open) dlg.close()
  shell(); scrollTo({ top: 0, behavior: 'instant' }); draw(1); back()
}

// ---------- Amallar ----------

function move(id, st) {
  const l = L(id); if (!l || l.stage === st) return
  const old = structuredClone(l)
  l.stage = st; l.mv = Date.now(); l.log = [...l.log, { t: l.mv, k: 'stage', x: st }].slice(-MAX.log)
  mark({ leads: [id] }); draw(); $(`[data-card="${id}"]`)?.classList.add('yangi')
  if (st === 'won') { document.body.classList.remove('yor'); void document.body.offsetWidth; document.body.classList.add('yor'); try { TG?.HapticFeedback.notificationOccurred('success') } catch { /* yo'q */ } }
  say(st === 'won' ? `${T('Sotildi', 'Продано')}: ${short(l.val)}` : `${l.n}: ${stageName(st, D.til)}`, () => { const i = D.leads.findIndex((x) => x.id === id); if (i >= 0) { D.leads[i] = old; mark({ leads: [id] }); draw() } })
}
const note = (l, k, x) => { l.log = [...l.log, { t: Date.now(), k, x }].slice(-MAX.log); mark({ leads: [l.id] }) }
const link = (u) => { try { if (TG && u.startsWith('https://t.me/')) return TG.openTelegramLink(u); if (TG && u.startsWith('http')) return TG.openLink(u) } catch { /* oddiy yo'l */ } u.startsWith('http') ? window.open(u, '_blank', 'noopener') : (location.href = u) }

const chat = []
function talk(x) {
  x = x.trim().slice(0, 300); if (!x) return
  chat.push({ me: 1, x })
  const r = run(D, x)
  chat.push({ x: r?.text ?? T("Tushunmadim. «yordam» deb yozing, buyruqlar chiqadi.", 'Не понял. Напишите «помощь», покажу команды.') })
  if (r?.changed) mark(r.changed)
  draw()
}

// ---------- Oynalar ----------

const dlg = $('#oy')
function sheet(html) {
  dlg.innerHTML = `<div>${html}</div>`
  if (!dlg.open) dlg.showModal()
  const h = $('h1', dlg); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
  back()
}
const top = (h, sub = '') => `<div class="qt"><div><h1 style="outline:0">${h}</h1>${sub}</div><button class="ik yo" data-do="yop" aria-label="${T('Yopish', 'Закрыть')}">${ic('x')}</button></div>`
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() })
dlg.addEventListener('close', () => { document.body.append($('#xab')); back() })

const MSG = (l) => {
  const a = l.n.split(' ')[0], w = l.want ? l.want.toLowerCase() : ''
  return [
    [T('Salomlashish', 'Приветствие'), T(`Assalomu alaykum, ${a}! ${D.shop} dan yozyapman.${w ? ` Siz ${w} bo'yicha so'ragan edingiz.` : ''} Qaysi vaqtda gaplashsak qulay?`, `Здравствуйте, ${a}! Это ${D.shop}.${w ? ` Вы спрашивали: ${w}.` : ''} Когда вам удобно поговорить?`)],
    [T('Eslatma', 'Напоминание'), T(`Assalomu alaykum, ${a}! Taklifimizni ko'rishga ulgurdingizmi? Savolingiz bo'lsa, shu yerga yozing.`, `Здравствуйте, ${a}! Успели посмотреть наше предложение? Если есть вопросы, напишите здесь.`)],
    [T("To'lov", 'Оплата'), T(`Assalomu alaykum, ${a}! Buyurtmangiz tayyorlashga navbatda. Summa: ${sum(l.val, D.til)}. To'lovni qachon qilsangiz qulay?`, `Здравствуйте, ${a}! Ваш заказ ждёт запуска. Сумма: ${sum(l.val, D.til)}. Когда вам удобно оплатить?`)],
  ]
}
function write(id, ch) {
  const l = L(id), m = MSG(l), i = l.stage === 'pay' ? 2 : l.stage === 'offer' ? 1 : 0
  sheet(`${top(ch === 'wa' ? 'WhatsApp' : 'Telegram', `<p class="s">${esc(l.n)}</p>`)}<form data-form="msg" data-id="${id}" data-ch="${ch}"><div class="chips" style="margin-top:14px">${m.map((x, j) => `<button type="button" data-tpl="${j}" class="${i === j ? 'on' : ''}">${x[0]}</button>`).join('')}</div>
  <div class="maydon"><textarea name="x" rows="6" aria-label="${T('Xabar', 'Сообщение')}">${esc(m[i][1])}</textarea><button class="btn a keng">${ic(ch)}${ch === 'wa' ? T("WhatsApp'da ochish", 'Открыть в WhatsApp') : T("Telegram'da ochish", 'Открыть в Telegram')}</button></div></form>`)
}
function lead(id) {
  const l = L(id); if (!l) return
  const i = OPEN.indexOf(l.stage), ts = D.tasks.filter((t) => t.lid === id && !t.done)
  sheet(`${top(esc(l.n), `<p class="s">${esc([l.want, srcName(l.src), l.own].filter(Boolean).join(', '))}</p>`)}
  <p class="pul" style="font-size:32px;margin-top:14px">${spaced(l.val)} <small>${T("so'm", 'сум')}</small></p>
  ${isOpen(l) ? `<div class="bosq">${OPEN.map((s, j) => `<button data-to="${s}" data-id="${id}" class="${j <= i ? 'ot' : ''} ${j === i ? 'on' : ''}" aria-pressed="${j === i}">${stageName(s, D.til)}</button>`).join('')}</div>
  <div class="ikki"><button class="btn a" data-to="won" data-id="${id}">${ic('ok')}${stageName('won', D.til)}</button><button class="btn" data-to="lost" data-id="${id}">${stageName('lost', D.til)}</button></div>`
  : `<div class="qt" style="margin:14px 0"><span class="chip ${l.stage === 'won' ? 'y' : 'q'}">${stageName(l.stage, D.til)}, ${dm(dayOf(l.mv))}</span><button class="btn" data-to="talk" data-id="${id}">${T('Ishga qaytarish', 'Вернуть в работу')}</button></div>`}
  <div class="alo"><button class="btn" data-msg="call" data-id="${id}">${ic('call')}${T("Qo'ng'iroq", 'Позвонить')}</button><button class="btn" data-msg="tg" data-id="${id}">${ic('tg')}Telegram</button><button class="btn" data-msg="wa" data-id="${id}">${ic('wa')}WhatsApp</button></div>
  <div class="bolim"><div class="qt orta"><h2>${T('Vazifalar', 'Задачи')}</h2><button class="ik" style="margin:-10px -10px -10px 0" data-do="vazifa" data-lid="${id}" aria-label="${T("Vazifa qo'shish", 'Новая задача')}">${ic('plus')}</button></div>${ts.map((t) => `<div class="qt orta" style="min-height:40px"><span>${esc(t.x)}</span><small class="num">${dm(t.d)} ${t.h}</small></div>`).join('') || `<p class="bosh0">${T("Bu mijozga vazifa qo'yilmagan.", 'Задач по этому клиенту нет.')}</p>`}</div>
  <div class="bolim"><h2>${T('Tarix', 'История')}</h2><form data-form="note" data-id="${id}" class="qt" style="margin:10px 0 14px"><input name="x" maxlength="300" placeholder="${T('Izoh yozing', 'Добавьте заметку')}" aria-label="${T('Izoh', 'Заметка')}"><button class="ik btn" style="padding:0;height:46px;width:46px" aria-label="${T('Saqlash', 'Сохранить')}">${ic('send')}</button></form>
  <ul class="tar">${[...l.log].reverse().map((e) => `<li>${esc(logText(e))}<small style="display:block">${ago(e.t)}</small></li>`).join('')}</ul></div>
  <div class="ikki bolim"><button class="btn" data-do="tahrir" data-id="${id}">${T("O'zgartirish", 'Изменить')}</button><button class="btn" data-do="ochir" data-id="${id}">${ic('bin')}${T("O'chirish", 'Удалить')}</button></div>`)
}
const opt = (a, v) => a.map(([k, n]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('')
function form(id) {
  const l = id ? L(id) : { n: '', ph: '', tg: '', src: 'ig', val: 0, want: '', own: F.own || D.team[0] || '' }
  sheet(`${top(id ? T("Mijozni o'zgartirish", 'Изменить клиента') : T('Yangi mijoz', 'Новый клиент'))}<form class="maydon" data-form="lead" data-id="${id ?? ''}">
  <label>${T('Ismi', 'Имя')}<input name="n" required maxlength="60" value="${esc(l.n)}" autocomplete="off"></label>
  <label>${T('Nima kerak', 'Что нужно')}<input name="want" maxlength="160" value="${esc(l.want)}"></label>
  <div class="ikki"><label>${T('Telefon', 'Телефон')}<input name="ph" type="tel" inputmode="tel" value="${esc(l.ph)}" placeholder="+998"></label><label>Telegram<input name="tg" value="${esc(l.tg)}" placeholder="@" autocapitalize="off"></label></div>
  <label>${T("Summa, so'm", 'Сумма, сум')}<input name="val" inputmode="numeric" data-pul value="${l.val ? spaced(l.val) : ''}"></label>
  <div class="ikki"><label>${T('Qayerdan', 'Откуда')}<select name="src">${opt(Object.keys(SRC).map((k) => [k, srcName(k)]), l.src)}</select></label><label>${T("Mas'ul", 'Ответственный')}<select name="own">${opt([['', '—'], ...D.team.map((x) => [x, x])], l.own)}</select></label></div>
  <button class="btn a keng">${id ? T('Saqlash', 'Сохранить') : T("Qo'shish", 'Добавить')}</button></form>`)
}
function taskForm(t, lid = '') {
  t = t ?? { x: '', d: F.day || dayOf(), h: '', lid }
  sheet(`${top(t.id ? T('Vazifa', 'Задача') : T('Yangi vazifa', 'Новая задача'))}<form class="maydon" data-form="task" data-id="${t.id ?? ''}">
  <label>${T('Nima qilish kerak', 'Что сделать')}<input name="x" required maxlength="160" value="${esc(t.x)}" autocomplete="off"></label>
  <div class="ikki"><label>${T('Kun', 'День')}<input name="d" type="date" required value="${t.d}"></label><label>${T('Soat', 'Время')}<input name="h" type="time" value="${t.h}"></label></div>
  <label>${T('Mijoz', 'Клиент')}<select name="lid">${opt([['', '—'], ...D.leads.filter((l) => isOpen(l) || l.id === t.lid).map((l) => [l.id, l.n])], t.lid)}</select></label>
  <button class="btn a keng">${T('Saqlash', 'Сохранить')}</button>${t.id ? `<button type="button" class="btn keng" data-do="vochir" data-id="${t.id}">${T("O'chirish", 'Удалить')}</button>` : ''}</form>`)
}
const range = () => `<label>${T('Shisha qalinligi', 'Плотность стекла')}<input type="range" data-sh min="0" max="1" step="0.02" value="${ui.sh}"></label>`
function settings() {
  const demo = D.leads.some((l) => l.demo) || D.tasks.some((t) => t.demo)
  sheet(`${top(T('Sozlama', 'Настройки'))}<form class="maydon" data-form="set">
  <label>${T('Biznes nomi', 'Название бизнеса')}<input name="shop" maxlength="40" value="${esc(D.shop)}"></label>
  <label>${T("Oylik reja, so'm", 'План на месяц, сум')}<input name="goal" inputmode="numeric" data-pul value="${D.goal ? spaced(D.goal) : ''}"></label>
  <label>${T('Xodimlar, vergul bilan', 'Сотрудники, через запятую')}<input name="team" value="${esc(D.team.join(', '))}"></label>
  <label>${T('Til', 'Язык')}<select name="til">${opt([['uz', "O'zbekcha"], ['ru', 'Русский']], D.til)}</select></label>${range()}
  <button class="btn a keng">${T('Saqlash', 'Сохранить')}</button></form>
  ${demo ? `<div class="bolim"><h2>${T("Namunaviy ma'lumotlar", 'Примерные данные')}</h2><p class="bosh0">${T("Hozirgi mijoz va savdolar namuna. Tozalasangiz, faqat o'zingiz qo'shganlar qoladi.", 'Сейчас здесь есть примеры. После очистки останется только то, что добавили вы.')}</p><button class="btn keng" data-do="toza">${T("Tozalab, o'zimnikini boshlash", 'Очистить и начать свою')}</button></div>` : ''}`)
}

const DO = {
  yop: () => dlg.close(), yangi: () => form(), vazifa: (b) => taskForm(null, b.dataset.lid), soz: settings,
  qosh: () => sheet(`${top(T("Qo'shish", 'Добавить'))}<div class="maydon"><button class="btn a keng" data-do="yangi">${ic('people')}${T('Yangi mijoz', 'Новый клиент')}</button><button class="btn keng" data-do="vazifa">${ic('task')}${T('Yangi vazifa', 'Новая задача')}</button><button class="btn keng" data-go="people">${ic('find')}${T("Mijozlar ro'yxati", 'Список клиентов')}</button></div>`),
  glass: () => sheet(`${top(T('Shisha', 'Стекло'))}<div class="maydon">${range()}</div>`),
  vaqt: () => { ui.vaqt = ui.vaqt === 'tun' ? 'kun' : 'tun'; saveUi(); shell() },
  qidir: () => { if (view !== 'people') go('people'); $('[data-q]')?.focus() }, kop: () => { F.more = 1; draw() }, tahrir: (b) => form(b.dataset.id),
  ochir: (b) => { const i = D.leads.findIndex((l) => l.id === b.dataset.id), l = D.leads[i]; D.leads.splice(i, 1); mark({ leads: [l.id] }); dlg.close(); draw(); say(`${l.n}: ${T("o'chirildi", 'удалён')}`, () => { D.leads.splice(i, 0, l); mark({ leads: [l.id] }); draw() }) },
  vochir: (b) => { const i = D.tasks.findIndex((t) => t.id === b.dataset.id), t = D.tasks[i]; D.tasks.splice(i, 1); mark({ tasks: [t.id] }); dlg.close(); draw(); say(T("Vazifa o'chirildi", 'Задача удалена'), () => { D.tasks.splice(i, 0, t); mark({ tasks: [t.id] }); draw() }) },
  toza: () => { const o = structuredClone(D), a = D.leads.filter((l) => l.demo).map((l) => l.id), b = D.tasks.filter((t) => t.demo).map((t) => t.id); D.leads = D.leads.filter((l) => !l.demo); D.tasks = D.tasks.filter((t) => !t.demo); D.goal = 0; D.team = []; mark({ leads: a, tasks: b, set: { goal: 0, team: [] } }); go('home'); say(T('Tozalandi', 'Очищено'), () => { D = o; mark({ leads: a, tasks: b, set: { goal: D.goal, team: D.team } }); draw() }) },
  async yubor() {
    if (online) {
      try { await flush(); await api({ do: 'send', kind: 'evening' }); return say(T('Hisobot Telegram chatingizga yuborildi', 'Отчёт отправлен в ваш Telegram')) } catch (e) { if (e.message === 'start_bot') return say(T("Avval botda Start tugmasini bosing", 'Сначала нажмите Start в боте')); return say(T("Yuborilmadi, yana bir bor urinib ko'ring", 'Не отправилось, попробуйте ещё раз')) }
    }
    if (view !== 'bot') go('bot'); chat.push({ x: evening(D) }); draw(); $('.tel').scrollIntoView({ block: 'center' })
  },
  async waon() { try { const r = await api({ do: 'wa_code' }); link(`https://wa.me/${r.number}?text=${encodeURIComponent(`${T('ulash', 'подключить')} ${r.code}`)}`) } catch { say(T("Hozir ulab bo'lmadi, birozdan keyin urinib ko'ring", 'Сейчас не получилось, попробуйте позже')) } },
  async waoff() { try { wa = (await api({ do: 'wa_off' })).wa; draw() } catch { say(T("Uzilmadi, yana bir bor urinib ko'ring", 'Не получилось, попробуйте ещё раз')) } },
}

const SUBMIT = {
  lead(f, v) {
    const id = f.dataset.id, now = Date.now(), ph = v.ph.replace(/[^\d+]/g, '')
    const o = { n: v.n.trim(), want: v.want.trim(), ph: /^\d{9}$/.test(ph) ? '+998' + ph : ph, tg: v.tg.replace(/^.*t\.me\//, '').replace(/\W/g, ''), val: Math.min(1e12, +v.val.replace(/\D/g, '') || 0), src: v.src, own: v.own }
    if (!o.n) return
    if (id) { const l = L(id); Object.assign(l, o); delete l.demo; mark({ leads: [id] }); draw(); return lead(id) }
    if (D.leads.length >= MAX.leads) return say(T("Mijozlar ro'yxati to'lgan", 'Список клиентов заполнен'))
    const l = { id: uid(), ...o, stage: 'new', at: now, mv: now, log: [{ t: now, k: 'new', x: '' }] }
    D.leads.push(l); mark({ leads: [l.id] }); dlg.close(); draw(); $(`[data-card="${l.id}"]`)?.classList.add('yangi'); say(T(`${l.n} qo'shildi`, `${l.n}: добавлен`))
  },
  task(f, v) {
    const o = { x: v.x.trim(), d: v.d, h: v.h.slice(0, 5), lid: v.lid }; if (!o.x) return
    let t = D.tasks.find((x) => x.id === f.dataset.id)
    if (t) { Object.assign(t, o); delete t.demo } else D.tasks.push((t = { id: uid(), ...o, done: 0 }))
    mark({ tasks: [t.id] }); dlg.close(); draw(); say(T('Vazifa saqlandi', 'Задача сохранена'))
  },
  note(f, v) { if (!v.x.trim()) return; note(L(f.dataset.id), 'note', v.x.trim()); draw(); lead(f.dataset.id) },
  msg(f, v) {
    const l = L(f.dataset.id), ch = f.dataset.ch, x = encodeURIComponent(v.x)
    if (l.demo) return say(T('Bu namunaviy mijoz, raqami haqiqiy emas', 'Это пример, номер ненастоящий'))
    const p = l.ph.replace(/\D/g, '')
    if (ch === 'wa' ? !p : !(l.tg || p)) return say(T('Avval mijoz raqamini yozing', 'Сначала укажите номер клиента'))
    note(l, 'msg', ch); dlg.close(); draw(); link(ch === 'wa' ? `https://wa.me/${p}?text=${x}` : `https://t.me/${l.tg || '+' + p}?text=${x}`)
  },
  set(f, v) { const s = { shop: v.shop.trim(), goal: +v.goal.replace(/\D/g, '') || 0, team: v.team.split(',').map((x) => x.trim().slice(0, 30)).filter(Boolean).slice(0, 20), til: v.til }; Object.assign(D, s); mark({ set: s }); dlg.close(); shell(); draw(); say(T('Saqlandi', 'Сохранено')) },
  chat(f, v) { talk(v.x); $('[name=x]', $('.tel')).focus() },
}

document.addEventListener('submit', (e) => { e.preventDefault(); const f = e.target; SUBMIT[f.dataset.form]?.(f, Object.fromEntries(new FormData(f))) })
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || b.disabled) return
  const s = b.dataset, host = b.closest('[data-seg]')
  if (host) { F[host.dataset.seg] = s.v; F.more = 0; const g = $(`[data-chart]`); draw(); if (g && (host.dataset.seg === 'range' || host.dataset.seg === 'grow')) { ko.classList.add('kir'); $$('.tor>*,.bosh', ko).forEach((x) => (x.style.animation = 'none')); setTimeout(() => ko.classList.remove('kir'), 1500) } return }
  if (s.do) return DO[s.do](b)
  if (s.go) return go(s.go)
  if (s.next) { const l = L(s.next); return move(l.id, STAGES[STAGES.indexOf(l.stage) + 1]) }
  if (s.to) { move(s.id, s.to); return s.to === 'won' || s.to === 'lost' ? dlg.close() : lead(s.id) }
  if (s.msg === 'call') { const l = L(s.id); if (l.demo) return say(T('Bu namunaviy mijoz, raqami haqiqiy emas', 'Это пример, номер ненастоящий')); if (!l.ph) return say(T('Avval mijoz raqamini yozing', 'Сначала укажите номер клиента')); note(l, 'call', ''); return link('tel:' + l.ph) }
  if (s.msg) return write(s.id, s.msg)
  if (s.tpl) { const f = b.closest('form'); $$('[data-tpl]', f).forEach((x) => x.classList.toggle('on', x === b)); $('textarea', f).value = MSG(L(f.dataset.id))[s.tpl][1]; return }
  if (s.lead) return lead(s.lead)
  if (s.task) return taskForm(D.tasks.find((t) => t.id === s.task))
  if (s.done) { const t = D.tasks.find((x) => x.id === s.done); t.done = t.done ? 0 : Date.now(); mark({ tasks: [t.id] }); b.closest('.vz').classList.toggle('ok', !!t.done); return void setTimeout(draw, 350) }
  if (s.sw) { D[s.sw] = !D[s.sw]; b.setAttribute('aria-checked', D[s.sw]); return mark({ set: { [s.sw]: D[s.sw] } }) }
  if (s.cmd) return talk(s.cmd)
  if ('own' in s) { F.own = s.own; return draw() }
  if (s.day) { F.day = F.day === s.day ? '' : s.day; return draw() }
})
document.addEventListener('input', (e) => {
  const x = e.target
  if (x.matches('[data-q]')) { F.q = x.value; return draw() }
  if (x.matches('[data-sh]')) { ui.sh = +x.value; saveUi(); document.documentElement.style.setProperty('--sh', ui.sh); return blur() }
  if (x.matches('[data-pul]')) { const n = x.value.replace(/\D/g, '').slice(0, 12); x.value = n ? spaced(+n) : '' }
})

// Sichqoncha bilan kartani boshqa ustunga surish (telefonda: kartadagi strelka yoki mijoz oynasi)
let drag = ''
document.addEventListener('dragstart', (e) => { const c = e.target.closest?.('[data-card]'); if (!c) return; drag = c.dataset.card; e.dataTransfer.effectAllowed = 'move'; setTimeout(() => { c.classList.add('sur'); document.body.classList.add('surish') }) })
document.addEventListener('dragover', (e) => { if (!drag) return; const z = e.target.closest('[data-st]'); $$('.ol').forEach((x) => x !== z && x.classList.remove('ol')); if (z) { e.preventDefault(); z.classList.add('ol') } })
document.addEventListener('drop', (e) => { const z = e.target.closest('[data-st]'); if (drag && z) { e.preventDefault(); move(drag, z.dataset.st) } })
document.addEventListener('dragend', () => { drag = ''; document.body.classList.remove('surish'); $$('.ol,.sur').forEach((x) => x.classList.remove('ol', 'sur')) })

addEventListener('scroll', () => { $('#tip').hidden = true; blur() }, { passive: true })
let rw = innerWidth
addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; delete spot.nav; pill($('#nav'), 'nav'); draw() } })
addEventListener('popstate', () => go(location.hash.slice(1), false))
document.addEventListener('visibilitychange', () => (document.hidden ? flush() : pull()))
document.fonts?.ready.then(() => { delete spot.nav; pill($('#nav'), 'nav') })

// ---------- Boshlash ----------

let TG = null
const back = () => { try { dlg.open || view !== 'home' ? TG.BackButton.show() : TG.BackButton.hide() } catch { /* brauzer */ } }
const h0 = location.hash, key = /^#k=([\w.]+)$/.exec(h0)?.[1]
try { if (key) sessionStorage.setItem('crm-k', key) } catch { /* yopiq */ }
if (key) history.replaceState(0, '', location.pathname + location.search)
const inTg = h0.includes('tgWebApp')
if (fresh || wantTil || shopQ) local()
if (!inTg && VIEWS[h0.slice(1)]) view = h0.slice(1)
shell(); draw(1)
if (inTg) {
  const s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js'
  s.onload = () => {
    TG = window.Telegram.WebApp; TG.ready(); TG.expand()
    try { TG.BackButton.onClick(() => (dlg.open ? dlg.close() : go('home'))); TG.disableVerticalSwipes?.() } catch { /* eski */ }
    ui.ego = TG.initDataUnsafe?.user?.first_name ?? ui.ego; saveUi()
    if (TG.initData) { auth = 'tma ' + TG.initData; pull() }
    shell(); draw(); back()
  }
  document.head.append(s)
} else {
  let k = key; try { k ??= sessionStorage.getItem('crm-k') } catch { /* yopiq */ }
  if (k) { auth = 'crm ' + k; pull() }
}
