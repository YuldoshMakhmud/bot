// Teri tahlili: 13 savol (Mumtoza Shop ilovasidagi savollar), xulosa va tartib. Hammasi qoida bilan, serversiz.
// Tibbiy tashxis emas. Mahsulot tarkibidagi belgilar (`has`) javoblar bilan solishtiriladi.

export const QS = [
  {id: "age", q: ["Yoshingiz nechada?", "Сколько вам лет?"], o: [["under18", "18 yoshgacha", "До 18"], ["18_24", "18–24", "18–24"], ["25_34", "25–34", "25–34"], ["35_44", "35–44", "35–44"], ["45plus", "45 va undan katta", "45 и старше"]]},
  {id: "after_wash", q: ["Yuzingizni yuvganingizdan 1 soat o'tib teringiz qanday his qilinadi?", "Как ощущается кожа через час после умывания?"], o: [["tight", "Tortishadi, quruq", "Стянутая, сухая"], ["comfortable", "Qulay, normal", "Комфортно, нормально"], ["tzone_shiny", "Faqat peshona, burun, iyak yaltiraydi", "Блестит только Т-зона"], ["all_shiny", "Butun yuz yaltiraydi", "Блестит всё лицо"]]},
  {id: "shine", q: ["Kun davomida yuzingiz qanchalik yog'lanadi?", "Насколько кожа жирнится в течение дня?"], o: [["never_flaky", "Yog'lanmaydi, ba'zan po'st tashlaydi", "Не жирнится, иногда шелушится"], ["rarely", "Kam yog'lanadi", "Редко"], ["tzone_midday", "Tushga kelib T-zona yog'lanadi", "К обеду жирнится Т-зона"], ["all_day", "Butun kun kuchli yog'lanadi", "Сильно жирнится весь день"]]},
  {id: "pores", q: ["Teri teshiklari (poralar) qanday?", "Как выглядят поры?"], o: [["invisible", "Deyarli ko'rinmaydi", "Почти не видны"], ["nose", "Faqat burunda ko'rinadi", "Видны только на носу"], ["enlarged", "Burun va yuzda kattalashgan", "Расширены на носу и щеках"]]},
  {id: "breakouts", q: ["Husnbuzar (prish) qanchalik tez-tez chiqadi?", "Как часто появляются высыпания?"], o: [["never", "Deyarli chiqmaydi", "Почти никогда"], ["sometimes", "Ba'zan, bir-ikkita", "Иногда, единичные"], ["often", "Tez-tez chiqadi", "Часто"], ["severe", "Doim, og'riqli va chuqur", "Постоянно, болезненные и глубокие"]]},
  {id: "sensitivity", q: ["Yangi vositadan keyin qizarish, achishish bo'ladimi?", "Бывает ли покраснение или жжение от новых средств?"], o: [["never", "Yo'q", "Нет"], ["sometimes", "Ba'zan", "Иногда"], ["often", "Tez-tez", "Часто"]]},
  {id: "concerns", many: true, q: ["Sizni nima ko'proq bezovta qiladi?", "Что беспокоит больше всего?"], o: [["acne", "Husnbuzar", "Акне"], ["pigmentation", "Dog'lar, pigmentatsiya", "Пятна, пигментация"], ["wrinkles", "Ajinlar", "Морщины"], ["dryness", "Quruqlik, po'st tashlash", "Сухость, шелушение"], ["redness", "Qizarish", "Покраснения"], ["pores", "Kattalashgan poralar", "Расширенные поры"], ["dullness", "Xira, charchagan teri", "Тусклая кожа"], ["dark_circles", "Ko'z osti qorayishi", "Тёмные круги"]]},
  {id: "sun", q: ["Kuniga quyoshda qancha vaqt bo'lasiz?", "Сколько времени в день вы на солнце?"], o: [["low", "30 daqiqagacha", "До 30 минут"], ["medium", "1–2 soat", "1–2 часа"], ["high", "2 soatdan ko'p", "Больше 2 часов"]]},
  {id: "spf", q: ["Quyoshdan himoya kremi (SPF) ishlatasizmi?", "Пользуетесь ли солнцезащитным кремом (SPF)?"], o: [["daily", "Har kuni", "Каждый день"], ["sometimes", "Ba'zan", "Иногда"], ["never", "Ishlatmayman", "Не пользуюсь"]]},
  {id: "routine", many: true, q: ["Hozir qaysi vositalarni ishlatasiz?", "Какие средства вы сейчас используете?"], o: [["cleanser", "Yuvish vositasi", "Очищающее средство"], ["toner", "Tonik", "Тоник"], ["serum", "Zardob (serum)", "Сыворотка"], ["moisturizer", "Namlovchi krem", "Увлажняющий крем"], ["sunscreen", "SPF krem", "SPF крем"], ["none", "Hech narsa", "Ничего"]]},
  {id: "reactions", many: true, q: ["Qaysi moddalardan reaksiya bo'lgan?", "На какие компоненты была реакция?"], o: [["fragrance", "Atir, xushbo'y moddalar", "Отдушки"], ["alcohol", "Spirt", "Спирт"], ["acids_retinol", "Kislotalar yoki retinol", "Кислоты или ретинол"], ["none", "Bo'lmagan", "Не было"], ["unknown", "Bilmayman", "Не знаю"]]},
  {id: "sleep", q: ["Odatda necha soat uxlaysiz?", "Сколько часов вы обычно спите?"], o: [["under6", "6 soatdan kam", "Меньше 6 часов"], ["6_8", "6–8 soat", "6–8 часов"], ["over8", "8 soatdan ko'p", "Больше 8 часов"]]},
  {id: "pregnancy", q: ["Homiladormisiz yoki emizasizmi?", "Вы беременны или кормите грудью?"], o: [["yes", "Ha", "Да"], ["no", "Yo'q", "Нет"], ["skip", "Aytmaslikni afzal ko'raman", "Предпочитаю не отвечать"]]},
];

// Tartibdagi o'rni: qaysi "hozir ishlatasiz" javobi shu bosqichni yopadi
const OWN = {yuv: "cleanser", toner: "toner", serum: "serum", krem: "moisturizer", spf: "sunscreen"};

/** ans: {savol: [javob id]}, ph: yuz.js dagi lv yoki null, L: mahsulotlar ({id, step, has}) */
export function conclude(ans, ph, L) {
  const one = k => (ans[k] || [])[0], any = (k, v) => (ans[k] || []).includes(v);
  const z = (n, k) => ph?.[n]?.[k] || 0, max = (k, ...n) => Math.max(...n.map(x => z(x, k)));

  // 1. Teri turi: asosiy vazn javoblarda, rasm faqat yordam beradi
  const s = {combination: 0, oily: 0, dry: 0, normal: 0};
  const add = (k, v) => { if (k) s[k] += v; };
  add({tight: "dry", comfortable: "normal", tzone_shiny: "combination", all_shiny: "oily"}[one("after_wash")], 2);
  add({never_flaky: "dry", rarely: "normal", tzone_midday: "combination", all_day: "oily"}[one("shine")], 2);
  add({invisible: "dry", nose: "combination", enlarged: "oily"}[one("pores")], .5);
  const tz = max("yaltir", "peshona", "burun"), ck = max("yaltir", "yonoqO", "yonoqC");
  if (tz && ck) add("oily", .75); else if (tz) add("combination", .75);
  const type = Object.keys(s).reduce((a, b) => s[b] > s[a] ? b : a);
  const oily = type === "oily" || type === "combination";

  const age = one("age"), teen = age === "under18", older = age === "35_44" || age === "45plus";
  const sens = one("sensitivity") === "often" || (one("sensitivity") === "sometimes" && any("concerns", "redness"));
  const preg = one("pregnancy") !== "no", noAcid = any("reactions", "acids_retinol");
  const acne = ["often", "severe"].includes(one("breakouts")) || any("concerns", "acne");
  const red = max("qizil", "peshona", "yonoqO", "yonoqC", "iyak"), dog = max("dog", "peshona", "yonoqO", "yonoqC", "iyak"), eye = max("qora", "kozO", "kozC");
  const need = {
    oil: type !== "dry" && (oily || any("concerns", "pores")),
    calm: sens || acne || any("concerns", "redness") || red > 0,
    water: type === "dry" || any("concerns", "dryness") || one("after_wash") === "tight",
    tone: any("concerns", "pigmentation") || any("concerns", "dullness") || dog > 0,
    age: any("concerns", "wrinkles") || older,
    eye: any("concerns", "dark_circles") || eye > 0,
  };

  // 2. Nimalar mumkin emas: [belgi, sabab]
  const no = {};
  if (any("reactions", "fragrance")) no.atir = "reak";
  if (any("reactions", "alcohol")) no.spirt = "reak";
  if (noAcid) no.kislota = no.retinol = "reak";
  if (sens) { no.retinol ??= "sezgir"; no.vitc ??= "sezgir"; no.kislota ??= "sezgir"; }
  if (teen) { no.retinol ??= "yosh"; no.vitc ??= "yosh"; }
  if (preg) { no.retinol = "homila"; no.kislota ??= "homila"; }
  const why = p => p.has.map(h => no[h]).find(Boolean) || "";
  const by = id => L.find(p => p.id === id), ok = id => { const p = by(id); return p && !why(p); };
  const pick = (...ids) => ids.find(ok);

  // 3. Tartib: [mahsulot, sabab kaliti]
  const am = [], pm = [], wk = [];
  const put = (l, id, r) => { if (id && !l.some(x => x[0] === id)) l.push([id, r]); };
  const base = teen ? "yosh" : "";
  put(am, "kopik", type === "dry" || sens ? "yumshoq" : "tong");
  if (!teen) put(am, need.oil ? "toner" : pick("mist"), need.oil ? "yog" : "nam");
  const s1 = teen ? (need.calm ? "sentella" : 0) : need.tone && ok("vitc") ? "vitc" : need.calm ? "sentella" : "gialuron";
  put(am, s1, {vitc: "rang", sentella: "tinch", gialuron: "suv"}[s1]);
  const cream = oily ? pick("gelkrem", "seramid") : "seramid";
  put(am, cream, cream === "gelkrem" ? "yengil" : "tosiq");
  put(am, "spf", one("spf") === "daily" ? "spfbor" : one("sun") === "high" ? "spfkop" : "spf");

  if (!teen && ok("yogh")) put(pm, "yogh", "spfyuv");
  put(pm, need.oil && ok("gel") ? "gel" : "kopik", need.oil && ok("gel") ? "pora" : "yumshoq");
  const s2 = teen ? s1 : need.age && ok("retinol") ? "retinol" : s1 === "vitc" ? (need.calm ? "sentella" : "gialuron") : s1;
  put(pm, s2, {retinol: "ajin", sentella: "tinch", gialuron: "suv"}[s2]);
  if (need.eye && !teen) put(pm, "koz", "koz");
  const night = need.age && !oily ? pick("peptid", "seramid") : cream;
  put(pm, night, night === "peptid" ? "ajin" : night === "gelkrem" ? "yengil" : "tosiq");
  if (!teen) put(wk, oily && !sens ? "loy" : "niqob", oily && !sens ? "yog" : "suv");

  // 4. Nimadan boshlash: yuvish, bitta zardob, krem, SPF. Uyda bori hisobga olinmaydi.
  const have = p => !any("routine", "none") && any("routine", OWN[p.step]);
  const all = [...new Set([...am, ...pm, ...wk].map(x => x[0]))];
  const main = new Set(["kopik", cream, "spf", need.age && s2 === "retinol" ? "retinol" : s1].filter(Boolean));
  const own = all.filter(id => have(by(id)));
  return {
    type, sens, teen, preg, need, no, am, pm, wk, all, own, base,
    start: all.filter(id => main.has(id) && !own.includes(id)),
    doctor: one("breakouts") === "severe" || (one("sensitivity") === "often" && acne),
    lowSleep: one("sleep") === "under6",
    // teridagi joylar: rasm bo'lsa o'lchangan, bo'lmasa javoblardan
    zones: ph ? null : {
      peshona: {yaltir: oily ? 1 : 0}, burun: {yaltir: oily ? 1 : 0},
      yonoqO: {yaltir: type === "oily" ? 1 : 0, quruq: need.water && type !== "oily" ? 1 : 0, qizil: sens || any("concerns", "redness") ? 1 : 0, dog: any("concerns", "pigmentation") ? 1 : 0},
      yonoqC: {yaltir: type === "oily" ? 1 : 0, quruq: need.water && type !== "oily" ? 1 : 0, qizil: sens || any("concerns", "redness") ? 1 : 0, dog: any("concerns", "pigmentation") ? 1 : 0},
      iyak: {yaltir: oily ? 1 : 0, qizil: acne ? 1 : 0},
      kozO: {qora: any("concerns", "dark_circles") ? 1 : 0}, kozC: {qora: any("concerns", "dark_circles") ? 1 : 0},
    },
  };
}
