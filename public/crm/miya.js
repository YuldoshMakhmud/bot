// CRM ning umumiy hisob-kitobi: kunlik hisobot matni va chat buyruqlari.
// Sahifa (/crm) ham, server (api/_crm.ts: Telegram va WhatsApp) ham shu faylni ishlatadi, shuning uchun javoblar bir xil.

const H = 3600 * 1000
const DAY = 24 * H
export const MAX = { leads: 600, tasks: 800, log: 40 }
export const STAGES = ['new', 'talk', 'offer', 'pay', 'won', 'lost']
const NAMES = {
  uz: { new: 'Yangi', talk: 'Suhbat', offer: 'Taklif', pay: "To'lov kutilmoqda", won: 'Sotildi', lost: 'Rad etdi' },
  ru: { new: 'Новый', talk: 'Общение', offer: 'Предложение', pay: 'Ждём оплату', won: 'Продано', lost: 'Отказ' },
}
export const stageName = (s, til) => NAMES[til === 'ru' ? 'ru' : 'uz'][s]

/** Toshkent bo'yicha sana, YYYY-MM-DD. */
export const dayOf = (t = Date.now()) => new Date(t + 5 * H).toISOString().slice(0, 10)
export const spaced = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')
export const sum = (n, til) => `${spaced(n)}\u00a0${til === 'ru' ? 'сум' : "so'm"}`
export const isOpen = (l) => l.stage !== 'won' && l.stage !== 'lost'
export const lastTouch = (l) => Math.max(l.at, l.mv, ...l.log.map((x) => x.t))
const ddmm = (d) => `${d.slice(8)}.${d.slice(5, 7)}`
const total = (a) => a.reduce((s, l) => s + l.val, 0)

export function stats(d, now = Date.now()) {
  const day = dayOf(now)
  const won = d.leads.filter((l) => l.stage === 'won')
  const wonDay = won.filter((l) => dayOf(l.mv) === day)
  const open = d.leads.filter(isOpen)
  return {
    day, fresh: d.leads.filter((l) => dayOf(l.at) === day), wonDay, wonDaySum: total(wonDay),
    month: total(won.filter((l) => dayOf(l.mv).slice(0, 7) === day.slice(0, 7))),
    open, openSum: total(open),
    quiet: open.filter((l) => now - lastTouch(l) > 2 * DAY).sort((a, b) => b.val - a.val),
    doneDay: d.tasks.filter((t) => t.done && dayOf(t.done) === day),
    today: d.tasks.filter((t) => !t.done && t.d <= day).sort((a, b) => (a.d + a.h).localeCompare(b.d + b.h)),
    next: d.tasks.filter((t) => !t.done && t.d === dayOf(now + DAY)),
  }
}

const bullets = (a, max = 5) => a.slice(0, max).map((x) => `• ${x}`).join('\n') + (a.length > max ? `\n… +${a.length - max}` : '')
function taskLine(d, t, day) {
  const l = d.leads.find((x) => x.id === t.lid)
  return [t.d < day ? `(${ddmm(t.d)})` : '', t.h, t.x, l && !t.x.includes(l.n.split(' ')[0]) ? `· ${l.n}` : ''].filter(Boolean).join(' ')
}
const demoNote = (d) =>
  d.leads.some((l) => l.demo) ? (d.til === 'ru' ? '\n\nВ отчёте есть примерные данные.' : "\n\nHisobotda namunaviy ma'lumotlar bor.") : ''

/** Kechqurungi hisobot. */
export function evening(d, now = Date.now()) {
  const s = stats(d, now)
  const ru = d.til === 'ru'
  const m = (n) => sum(n, d.til)
  const p = d.goal ? Math.round((s.month / d.goal) * 100) : 0
  const at = `${ddmm(s.day)}${d.shop ? ` · ${d.shop}` : ''}`
  const out = ru
    ? [`📊 Итоги дня, ${at}`,
      `Продажи: ${m(s.wonDaySum)} (${s.wonDay.length})\nНовые клиенты: ${s.fresh.length}\nСделано задач: ${s.doneDay.length}, осталось: ${s.today.length}\nВ работе: ${s.open.length} на ${m(s.openSum)}`,
      `За месяц: ${m(s.month)}${d.goal ? ` · ${p}% от плана` : ''}`]
    : [`📊 Kun yakuni, ${at}`,
      `Savdo: ${m(s.wonDaySum)} (${s.wonDay.length} ta)\nYangi mijoz: ${s.fresh.length} ta\nBajarilgan vazifa: ${s.doneDay.length} ta, qoldi: ${s.today.length} ta\nIshdagi mijozlar: ${s.open.length} ta, ${m(s.openSum)}`,
      `Shu oy: ${m(s.month)}${d.goal ? ` · rejaning ${p}%` : ''}`]
  if (s.quiet.length) out.push((ru ? '⏳ Ждут ответа больше 2 дней:\n' : '⏳ 2 kundan beri javob kutyapti:\n') + bullets(s.quiet.map((l) => `${l.n}, ${m(l.val)}`), 3))
  if (s.next.length) out.push((ru ? 'Завтра:\n' : 'Ertaga:\n') + bullets(s.next.map((t) => taskLine(d, t, t.d))))
  return out.join('\n\n') + demoNote(d)
}

/** Ertalabki reja. */
export function morning(d, now = Date.now()) {
  const s = stats(d, now)
  const ru = d.til === 'ru'
  const at = `${ddmm(s.day)}${d.shop ? ` · ${d.shop}` : ''}`
  const out = [ru ? `☀️ План на ${at}` : `☀️ Bugungi reja, ${at}`]
  out.push(s.today.length ? s.today.slice(0, 12).map((t, i) => `${i + 1}. ${taskLine(d, t, s.day)}`).join('\n') : ru ? 'Задач на сегодня нет.' : "Bugunga vazifa yo'q.")
  if (s.quiet.length) out.push((ru ? '⏳ Напишите им сегодня:\n' : '⏳ Bugun ularga yozing:\n') + bullets(s.quiet.map((l) => `${l.n}${l.ph ? `, ${l.ph}` : ''}`), 3))
  return out.join('\n\n') + demoNote(d)
}

export const HELP = {
  uz: `Shu yerga yozib boshqarasiz:

hisobot: kun yakuni
bugun: bugungi vazifalar
yangi Aziza 901234567 1200000: mijoz qo'shish
izla Aziza: mijozni topish
sotildi Aziza: sotildi deb belgilash
rad Aziza: rad etdi deb belgilash
vazifa ertaga 15:00 Azizaga qo'ng'iroq: vazifa qo'shish
bajarildi 1: «bugun» ro'yxatidagi 1-vazifa bajarildi
xabar yoq yoki xabar o'chir: kunlik xabarlar`,
  ru: `Управляйте прямо отсюда:

отчёт: итоги дня
сегодня: задачи на сегодня
новый Азиза 901234567 1200000: добавить клиента
найти Азиза: найти клиента
продано Азиза: отметить продажу
отказ Азиза: отметить отказ
задача завтра 15:00 позвонить Азизе: добавить задачу
готово 1: задача 1 из списка «сегодня» сделана
рассылка вкл или рассылка выкл: ежедневные сообщения`,
}

const WORDS = {
  hisobot: 'report', отчет: 'report', отчёт: 'report', '📊': 'report',
  bugun: 'today', сегодня: 'today', '☀️': 'today', '☀': 'today',
  yangi: 'add', новый: 'add', новая: 'add', izla: 'find', найти: 'find',
  sotildi: 'won', продано: 'won', rad: 'lost', отказ: 'lost',
  vazifa: 'task', задача: 'task', bajarildi: 'done', готово: 'done',
  xabar: 'notify', рассылка: 'notify', yordam: 'help', помощь: 'help', '/yordam': 'help', '/help': 'help', '❓': 'help',
}

// O'zbekcha yozuvda ’ ‘ ` ' aralash ishlatiladi
export const norm = (s) => s.toLowerCase().replace(/[’‘`ʻʼ]/g, "'").trim()
export const isCommand = (raw) => Object.hasOwn(WORDS, norm(raw.trim().split(/\s+/)[0] ?? '').replace(/:$/, ''))

const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

/**
 * Bitta buyruqni bajaradi: `d` ni o'zi o'zgartiradi. Tanish buyruq bo'lmasa null.
 * `changed`: o'zgargan yozuvlar (sahifa serverga shuni yuboradi), o'qish buyruqlarida yo'q.
 */
export function run(d, raw, now = Date.now()) {
  if (!isCommand(raw)) return null
  const [first, ...rest] = raw.trim().split(/\s+/)
  const cmd = WORDS[norm(first).replace(/:$/, '')]
  const arg = rest.join(' ').slice(0, 300)
  const til = d.til === 'ru' ? 'ru' : 'uz'
  const ru = til === 'ru'
  const say = (text, changed) => ({ text, changed })
  if (cmd === 'help') return say(HELP[til])
  if (cmd === 'report') return say(evening(d, now))
  if (cmd === 'today') return say(morning(d, now))

  if (cmd === 'notify') {
    const off = /o'ch|выкл/.test(norm(arg))
    if (!off && !/yoq|вкл/.test(norm(arg))) return say(HELP[til])
    d.morning = d.evening = !off
    return say(off ? (ru ? 'Ежедневные сообщения выключены.' : "Kunlik xabarlar o'chirildi.")
      : ru ? 'Ежедневные сообщения включены: утром план, вечером итоги.' : 'Kunlik xabarlar yoqildi: ertalab reja, kechqurun hisobot.', { set: { morning: !off, evening: !off } })
  }

  if (cmd === 'add') {
    // Oxiridagi raqamlar: 9 xonadan boshlab telefon, keyingisi summa. "90 123 45 67" kabi bo'laklar ham yig'iladi.
    const at = arg.search(/(?:^|\s)\+?\d[\d\s()-]*$/)
    const name = (at < 0 ? arg : arg.slice(0, at)).trim().slice(0, 60)
    const parts = at < 0 ? [] : arg.slice(at).trim().split(/\s+/)
    let ph = ''
    let val = 0
    let take = 0
    let digits = ''
    while (take < parts.length && digits.length < 9) digits += parts[take++].replace(/\D/g, '')
    // "90 123 45 67" telefon, "1 200 000" esa summa
    const phone = digits.length >= 9 && digits.length <= 15 && !/0{6}$/.test(digits) &&
      (parts[0].length >= 9 || digits.length === 9 && parts[0].length === 2 || digits.length === 12 && /^\+?998/.test(parts[0]))
    if (phone) {
      ph = digits.length === 9 ? `+998${digits}` : `+${digits}`
      val = Number(parts.slice(take).join('').replace(/\D/g, '')) || 0
    } else val = Number(parts.join('').replace(/\D/g, '')) || 0
    val = Math.min(val, 1e12)
    if (!name) return say(ru ? 'Напишите так: новый Азиза 901234567 1200000' : 'Shunday yozing: yangi Aziza 901234567 1200000')
    if (d.leads.length >= MAX.leads) return say(ru ? 'Список клиентов заполнен.' : "Mijozlar ro'yxati to'lgan.")
    const l = { id: newId(), n: name, ph, tg: '', src: 'call', stage: 'new', val, want: '', own: '', at: now, mv: now, log: [{ t: now, k: 'new', x: '' }] }
    d.leads.push(l)
    return say(`✅ ${ru ? 'Клиент добавлен' : "Mijoz qo'shildi"}: ${[name, ph, val ? sum(val, til) : ''].filter(Boolean).join(', ')}`, { leads: [l.id] })
  }

  if (cmd === 'task') {
    let t = arg
    let day = dayOf(now)
    const w = /^(bugun|ertaga|сегодня|завтра)\s+/i.exec(t)
    if (w) { if (/ertaga|завтра/i.test(w[1])) day = dayOf(now + DAY); t = t.slice(w[0].length) }
    const h = /^(?:в\s+)?([01]?\d|2[0-3])[:.]([0-5]\d)(?:\s+(?:da\s+)?|$)/.exec(t)
    if (h) t = t.slice(h[0].length)
    t = t.trim().slice(0, 160)
    if (!t) return say(ru ? 'Напишите так: задача завтра 15:00 позвонить Азизе' : "Shunday yozing: vazifa ertaga 15:00 Azizaga qo'ng'iroq")
    if (d.tasks.length >= MAX.tasks) return say(ru ? 'Список задач заполнен.' : "Vazifalar ro'yxati to'lgan.")
    const lead = d.leads.find((l) => isOpen(l) && norm(t).includes(norm(l.n).split(' ')[0]))
    const task = { id: newId(), x: t, d: day, h: h ? `${h[1].padStart(2, '0')}:${h[2]}` : '', lid: lead?.id ?? '', done: 0 }
    d.tasks.push(task)
    return say(`✅ ${ru ? 'Задача' : 'Vazifa'}: ${[ddmm(day), task.h, t].filter(Boolean).join(' ')}`, { tasks: [task.id] })
  }

  if (cmd === 'done') {
    const t = stats(d, now).today[Number(arg) - 1]
    if (!t) return say(morning(d, now))
    t.done = now
    return say(`✅ ${ru ? 'Сделано' : 'Bajarildi'}: ${t.x}`, { tasks: [t.id] })
  }

  // find, won, lost: mijozni ism yoki raqam bo'yicha topamiz
  const q = norm(arg)
  if (!q) return say(HELP[til])
  const qd = q.replace(/\D/g, '')
  const found = d.leads.filter((l) => norm(l.n).includes(q) || (qd.length >= 4 && l.ph.includes(qd)))
  if (!found.length) return say(ru ? `«${arg}» не найден.` : `«${arg}» topilmadi.`)
  const card = (l) => [l.n, stageName(l.stage, til), l.val ? sum(l.val, til) : '', l.ph, l.tg ? `@${l.tg}` : ''].filter(Boolean).join(', ')
  if (cmd === 'find') return say(bullets(found.map(card), 8))
  const pick = found.filter(isOpen)
  if (!pick.length) return say(bullets(found.map(card), 8))
  if (pick.length > 1) return say(`${ru ? 'Нашлось несколько, напишите точнее:' : "Bir nechtasi topildi, to'liqroq yozing:"}\n${bullets(pick.map(card), 8)}`)
  const l = pick[0]
  l.stage = cmd
  l.mv = now
  l.log = [...l.log, { t: now, k: 'stage', x: cmd }].slice(-MAX.log)
  return say(`${cmd === 'won' ? '🎉' : '✅'} ${l.n}: ${stageName(cmd, til)}${cmd === 'won' && l.val ? `, ${sum(l.val, til)}` : ''}`, { leads: [l.id] })
}
