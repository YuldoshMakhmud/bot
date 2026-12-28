/* Mumtoza sahifasining admin varag'i: matn, narx, havola va rasmni o'zgartirish. Yozilayotgan narsa ortdagi sahifada darrov ko'rinadi. */
const X = `<svg viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13"/></svg>`;
const BOLIM = [
  ["Narx va aloqa", [["price", "Narx"], ["offer", "Narx yonidagi yozuv"], ["telegram", "Telegram username", "Yozilish va buyurtma xabarlari shu yerga boradi."], ["group", "Telegram guruh havolasi"], ["instagram", "Instagram username"]]],
  ["Bosh ekran", [["title", "Sarlavha", "", 1], ["lead", "Matn", "", 1], ["brand", "Nom"], ["brand2", "Nom yonidagi yozuv"]]],
  ["Konsultatsiyaga nimalar kiradi", "steps"],
  ["Boshqa sarlavhalar", [["ask", "Teri muammosi savoli", "", 1], ["closeTitle", "Oxirgi bo‘lim sarlavhasi", "", 1]]],
];
const XATO = {
  wrong_password: "Parol noto‘g‘ri.", too_many: "Juda ko‘p urinish bo‘ldi. 15 daqiqadan keyin qayta kiring.", unauthorized: "Kirish muddati tugagan. Qaytadan kiring.",
  bad_telegram: "Telegram username noto‘g‘ri. Namuna: Mumtoza_Kbeauty", bad_group: "Guruh havolasi https://t.me/ bilan boshlanishi kerak.", bad_instagram: "Instagram username noto‘g‘ri. Namuna: mumtoza_kbeauty",
  short_password: "Yangi parol kamida 8 ta belgi bo‘lsin.", invalid_image: "Bu fayl rasm emas. JPG yoki PNG tanlang.", too_large: "Rasm juda katta. Kichikroq rasm tanlang.",
};
const el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };

export function ochish(q) {
  const d = q.dialog, KALIT = "mumtoza-admin";
  let boshlangich = structuredClone(q.olish()), qoralama = structuredClone(boshlangich);
  const yop = () => { q.korsat(boshlangich); d.close(); };
  d.onclose = q.yopildi; d.oncancel = e => { e.preventDefault(); so_ra(); };
  const ozgardi = () => JSON.stringify(qoralama) !== JSON.stringify(boshlangich);
  const so_ra = () => { if (d.dataset.holat === "tahrir" && ozgardi() && !d.dataset.sorov) { d.dataset.sorov = 1; ayt("O‘zgarishlar saqlanmagan. Saqlamasdan yopish uchun yana bir marta yoping.", 1); } else { delete d.dataset.sorov; yop(); } };
  let natija = el("output"); const ayt = (t, xato) => { natija.textContent = t; natija.className = xato ? "xato" : ""; };
  const bosh = t => { const b = el("button", { type: "button", innerHTML: X, ariaLabel: "Yopish", onclick: so_ra }); return el("div", { className: "bosh" }, t, b); };

  async function sorov(method, body) {
    if (q.KORISH) return { ok: true, token: "sinov", site: body.site };
    let r, j = {};
    try { r = await fetch(q.API, { method, headers: { "content-type": "application/json", authorization: "Bearer " + (q.xotira.ol(KALIT) || "") }, body: JSON.stringify(body) }); j = await r.json().catch(() => ({})); }
    catch { throw Error("Internet yo‘q yoki server javob bermadi. Qayta urinib ko‘ring."); }
    if (!r.ok) { if (r.status === 401 && j.error === "unauthorized") { q.xotira.qoy(KALIT, null); } throw Object.assign(Error(XATO[j.error] || "Saqlanmadi: serverda xato. Birozdan keyin qayta urinib ko‘ring."), { kod: j.error }); }
    return j;
  }

  function kirish(izoh = "") {
    d.dataset.holat = "kirish"; natija = el("output", { textContent: izoh });
    const p = el("input", { type: "password", autocomplete: "current-password", required: true, name: "password" }), b = el("button", { className: "btn", textContent: "Kirish" });
    const f = el("form", {}, el("div", { className: "ich" }, el("label", {}, "Parol", p), q.KORISH ? el("small", { textContent: "Bu sinov nusxasi: istalgan parol bilan kiring." }) : ""), el("div", { className: "past" }, b, natija));
    f.onsubmit = async e => { e.preventDefault(); b.disabled = true; ayt("Tekshirilmoqda…"); try { const r = await sorov("POST", { action: "login", password: p.value }); q.xotira.qoy(KALIT, r.token); tahrir(); } catch (x) { ayt(x.message, 1); b.disabled = false; p.select(); } };
    d.replaceChildren(bosh("Admin"), f); p.focus();
  }

  function tahrir() {
    d.dataset.holat = "tahrir"; natija = el("output", { textContent: q.KORISH ? "Sinov nusxasi: o‘zgarish saqlanmaydi." : "" });
    const saqla = el("button", { className: "btn", textContent: "Saqlash", disabled: true });
    const yangi = () => { delete d.dataset.sorov; q.korsat(qoralama); saqla.disabled = !ozgardi(); if (ozgardi()) ayt("Saqlanmagan o‘zgarish bor."); else ayt(""); };
    const maydon = (nom, qiymat, yoz, izoh, kop) => { const i = el(kop ? "textarea" : "input", { value: qiymat, oninput: () => { yoz(i.value); yangi(); } }); if (kop) i.rows = 2; return el("label", {}, nom, i, izoh ? el("small", { textContent: izoh }) : ""); };
    const ich = el("div", { className: "ich" });
    for (const [t, m] of BOLIM) {
      ich.append(el("h4", { textContent: t }));
      if (m === "steps") { ich.append(el("small", { textContent: "Bosqichning ikkala qatorini bo‘sh qoldirsangiz, u sahifada ko‘rinmaydi." })); qoralama.steps.forEach((s, i) => ich.append(maydon(`${i + 1}-bosqich nomi`, s.t, v => s.t = v), maydon(`${i + 1}-bosqich matni`, s.d, v => s.d = v, "", 1))); }
      else for (const [k, n, izoh, kop] of m) ich.append(maydon(n, qoralama[k], v => qoralama[k] = v, izoh, kop));
    }
    /* Rasm */
    const kor = el("img", { src: qoralama.photo || "mumtoza/foto.webp", alt: "Hozirgi rasm" }), fayl = el("input", { type: "file", accept: "image/*", hidden: true });
    const asl = el("button", { type: "button", textContent: "Boshlang‘ich rasm", hidden: !qoralama.photo, onclick: () => { qoralama.photo = ""; kor.src = "mumtoza/foto.webp"; asl.hidden = true; yangi(); } });
    fayl.onchange = async () => {
      const f = fayl.files[0]; if (!f) return; ayt("Rasm yuklanmoqda…");
      try { const data = await kichrayt(f), r = q.KORISH ? { url: data } : await sorov("POST", { action: "photo", data }); qoralama.photo = kor.src = r.url; asl.hidden = false; yangi(); }
      catch (x) { ayt(x.message, 1); } fayl.value = "";
    };
    ich.append(el("h4", { textContent: "Rasm" }), el("div", { className: "ikki" }, kor, el("div", {}, el("label", { textContent: "Rasmni almashtirish" }, fayl), el("br"), asl)));
    /* Parol */
    const eski = el("input", { type: "password", autocomplete: "current-password" }), yangiP = el("input", { type: "password", autocomplete: "new-password", minLength: 8 });
    const pb = el("button", { type: "button", className: "btn light", textContent: "Parolni almashtirish", style: "margin-top:16px;background:#e6ebf1", onclick: async () => {
      pb.disabled = true; try { const r = await sorov("POST", { action: "password", password: eski.value, next: yangiP.value }); q.xotira.qoy(KALIT, r.token); eski.value = yangiP.value = ""; ayt("Parol almashtirildi."); } catch (x) { ayt(x.message, 1); } pb.disabled = false; } });
    ich.append(el("h4", { textContent: "Parol" }), el("label", {}, "Hozirgi parol", eski), el("label", {}, "Yangi parol", yangiP, el("small", { textContent: "Kamida 8 ta belgi." })), pb);

    const f = el("form", { noValidate: true }, ich, el("div", { className: "past" }, saqla, natija));
    f.onsubmit = async e => {
      e.preventDefault(); if (!ozgardi()) return; saqla.disabled = true; ayt("Saqlanmoqda…");
      try { const r = await sorov("PUT", { site: qoralama }); boshlangich = structuredClone(q.KORISH ? qoralama : { ...qoralama, ...r.site }); qoralama = structuredClone(boshlangich); q.korsat(boshlangich); if (!q.KORISH) q.saqlandi(r.site); tahrir(); ayt(q.KORISH ? "Sinov nusxasida saqlanmaydi, asl saytda saqlanadi." : "Saqlandi. Saytda ko‘rinib turibdi."); }
      catch (x) { if (x.kod === "unauthorized") kirish(x.message); else { ayt(x.message, 1); saqla.disabled = false; } }
    };
    const joy = d.querySelector(".ich")?.scrollTop || 0;
    d.replaceChildren(bosh("Sahifani tahrirlash"), f); ich.scrollTop = joy;
  }

  if (!d.open) d.show();
  q.xotira.ol(KALIT) ? tahrir() : kirish();
}

/* Rasmni 1400 px gacha kichraytirib, jpeg qiladi */
async function kichrayt(f) {
  let b; try { b = await createImageBitmap(f); } catch { throw Error(XATO.invalid_image); }
  const k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = el("canvas", { width: Math.round(b.width * k), height: Math.round(b.height * k) });
  c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .86);
}
