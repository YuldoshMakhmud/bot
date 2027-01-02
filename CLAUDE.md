# Telegram Mini App

Sayt (Vercel, production): https://bot-orpin-nine.vercel.app (Vercel GitHub repo orqali `main` dan deploy qiladi)

Telegram'dagi onlayn do'kon: katalog, qidiruv, savat, buyurtma (adminga bot orqali xabar),
profil (buyurtmalar tarixi), o'zbek/rus tili. Tepada davlat tanlash (O'zbekiston `price` so'm / Koreya `price_kr` won):
narx null bo'lsa mahsulot o'sha davlatda ko'rinmaydi; to'lov kartalari `shop_settings` da `payment_uz` / `payment_kr`. Checkout'da tanlangan davlat to'lov kartasi (admin paneldagi "To'lov" bo'limidan
o'zgaradi) va to'lov cheki yuklash (yopiq `shop-receipts` bucket, adminga botda rasm bo'lib keladi). Mahsulot belgilari: `is_top`, `is_new`, chegirma `old_price` / `old_price_kr` (hozirgi narxdan katta bo'lsa -% ko'rinadi); bosh sahifada Top/Yangi/Chegirma javonlari, filtr va saralash. Bosh sahifa bannerlari `shop_banners` (admin "Bannerlar" bo'limi, davlat va kategoriya bo'yicha). Admin panel do'kondan alohida: `/admin` sahifasi,
botdagi `/admin` buyrug'i orqali faqat `ADMIN_IDS` ga ochiladi. Bot webhook: `api/bot.ts`, bir martalik sozlash: `/api/setup`.

Mijozlarga ko'rsatiladigan landing page: `/sohalar` (`public/sohalar.html`, rasmlar `public/sohalar/`), do'kondan mustaqil, bitta HTML fayl.
5 soha x 3 dizayn uslubi, namunaviy ma'lumotlar bilan. To'g'ri havola: `/sohalar#telefon-toza`. Aloqa uchun fayldagi `TELEGRAM` ga username yoziladi.

Mijoz uchun namuna do'kon: `/halal-market` (`public/halal-market.html`, rasmlar `public/halal-market/`), Halal Market Люблино (Moskva), rus tilida,
asosiy do'kon va bazadan mustaqil. Tovarlar fayl boshidagi `ITEMS` da, buyurtmalar faqat brauzerda saqlanadi.

Mijoz uchun namuna do'kon: `/infini-beauty` (`public/infini-beauty.html`, rasmlar `public/infini-beauty/`), Infini Beauty (Koreya kosmetikasi), rus tilida,
mustaqil. Tovar, rasm va chakana narxlar mijozning Telegram kanalidan, ulgurji narx namunaviy (`OPT`, `OPT_MIN`), 7 valyuta kursi `CUR` da.

Mijoz uchun namuna menyu: `/mazza` (`public/mazza.html`, rasmlar `public/mazza/`), MAZZA Fresh Halal Kitchen (Ontario, Kaliforniya), o'zbek/rus tili (`?til=ru`),
mustaqil, buyurtmalar faqat brauzerda. Menyu, narx (dollar) va trak stoplar namunaviy: fayldagi `LIST`, `STOPS`, `HOURS`. Rasmlar doira qilib qirqilgan webp (bosh sahifada dumalaydi).

Mijoz uchun namuna do'kon: `/vietkorea` (`public/vietkorea.html`, rasmlar `public/vietkorea/`), VietKorea Mart (Koreyadagi Vyetnam mahsulotlari do'koni), koreys/vyetnam tili (`?til=vi`),
mustaqil, buyurtmalar faqat brauzerda. Taom tanlansa, masalliqlari atrofida chiqadi va bittada savatga tushadi. Tovar, narx (von) va yetkazish namunaviy: fayldagi `ITEMS`, `DISHES`, `FREE`, `SHIP`.

Mijoz uchun namuna do'kon: `/print-on` (`public/print-on.html`, fayllari `public/print-on/`), PRINT•ON KOREA (Koreyada buyurtma print), rus tilida,
mustaqil, buyurtmalar faqat brauzerda. Kiyim kulrang rasmdan canvas'da bo'yaladi, mijoz rasm yuklab (IndexedDB) yoki yozuv qo'shib joyini suradi, maketni do'kon yuboradi, mijoz tasdiqlaydi.
Narx, aksiya, o'lcham jadvali va rasmlar namunaviy: fayl boshidagi `TYPES`, `IDEAS`, `FREE`, `SHIP`, `PAIR_OFF`, `MANY_OFF`.

Mijoz uchun namuna do'kon: `/registan` (`public/registan.html`, rasmlar `public/registan/`), Registan Fresh Market (Naperville, Illinoys), ingliz/o'zbek/rus tili (`?til=uz`, `?til=ru`),
mustaqil, buyurtmalar faqat brauzerda. Tuzilishi asosiy mini app'dagidek, bosh sahifada kesilgan mevalar (`r-*.webp`) arkdan dumalaydi. Egasi narxni o'zgartiradi va tugagan tovarni o'chiradi.
Tovar va narx (dollar) namunaviy: fayldagi `LIST`; ish vaqti `OPEN`, `CLOSE`. `ph` belgili rasmlar do'konning Instagram postlaridan.

Amerika halol do'konlari uchun umumiy namuna: `/usa-market` (`public/usa-market.html`, rasmlar `public/usa-market/`), `/registan` ning nomsiz nusxasi, aniq do'kon nomi va rasmlari yo'q.
Havolada nom berilsa, sahifada o'sha nom chiqadi: `/usa-market?shop=Azizon+Market`. Nomsiz "Your Halal Market" ko'rinadi. Tovar va narxlar namunaviy (`LIST`).

Kargo kompaniyalari uchun umumiy namuna: `/kargo` (`public/kargo.html`, fayllari `public/kargo/`), Koreyadan MDHga aviakargo, pochta, aviabilet, rus/o'zbek tili (`?til=uz`),
mustaqil, arizalar faqat brauzerda. Aniq kompaniya nomi yo'q, havolada berilsa chiqadi: `/kargo?shop=Silk+Cargo&tel=01012345678`. Mijoz yuklarni aeroport tarozisiga qo'yadi (`pack` taxlaydi),
tabloda vazn va narx chiqadi; jo'natma kuzatuvi, reyslar, aviabilet so'rovi va xodim ko'rinishi bor.
Tarif, reys kunlari, muddat va buyum vaznlari namunaviy: fayl boshidagi `CITIES`, `BREAKS`, `MAIL_BASE`, `PICKUP`, `ITEMS`. Xarita Natural Earth ma'lumotidan (`MAP`).

Kiyim do'koni: `/ilgak` (`public/ilgak.html`, rasmlar `public/ilgak/`), ILGAK/06, dizayni Instagram reeldagi g'oya bo'yicha (ilgichdagi ranglarni surib tanlash).
Funksiyalari asosiy mini app bilan bir xil, lekin ma'lumotlari alohida: `ilgak_*` jadvallari (`supabase/ilgak.sql`), admin paneli `/ilgak/admin`
(o'sha React admin, `src/api.ts` dagi `isIlgak`), botda `/kiyim` buyrug'i. API umumiy, `?shop=ilgak` bilan ajratiladi (`api/_lib.ts` dagi `shopOf`),
chunki Vercel Hobby'da 12 ta funksiya chegarasi to'lgan: yangi `api/` fayli qo'shmang. Tovar = kategoriya + rang, o'lchamlar `sizes` da.

Velosiped do'koni namunasi (faqat UI): `/velosiped` (`public/velosiped.html`, fayllari `public/velosiped/`), o'zbek/rus tili, bazadan mustaqil, buyurtma yuborilmaydi.
Xona rasm (`xona.webp`), 6 ta velosiped esa kod bilan chizilgan 3D (`velosiped.js` modellar, `sahna.js` xona va surish). Model, rang, narxlar html dagi `LIST` da (namunaviy).
`three.js` three 0.188 ning kerakli qismi, qo'lda tahrirlanmaydi.

Motosikl do'konlari uchun umumiy namuna (faqat UI): `/motosikl` (`public/motosikl.html`, fayllari `public/motosikl/`), o'zbek/rus tili (`?til=ru`), bazadan mustaqil, arizalar faqat brauzerda.
Do'kon nomi havoladan keladi va zal devorida yonadi: `/motosikl?shop=Delta+Box&tel=998900771188`. 8 ta motosikl, rang va disk rangi, gaz ovozi (`ovoz.js`, kod bilan yaratiladi), chiroqni o'chirish,
bo'yga moslik, solishtirish, bo'lib to'lash, ko'rishga va servisga yozilish. Narx, xususiyat, foiz, servis narxlari namunaviy: html dagi `LIST`, `RATE`, `JOBS`. Zal `sahna.js` da.
Modellar Sketchfab'dan (CC BY 4.0): mualliflar ro'yxati (`CREDITS`, "Arizalarim" oynasida) olib tashlanmaydi. Har biri ikki nusxa: `nom.glb` va yengil `nom-uzoq.glb`. `three.js` boshqa sahifalarnikidan alohida to'plam.

Shokolad do'koni namunasi (faqat UI): `/shokolad` (`public/shokolad.html`, fayllari `public/shokolad/`), Kakaoxona, o'zbek/rus tili, bazadan mustaqil, buyurtma yuborilmaydi.
Xona rasm (`xona.webp`), 7 xil shokolad kod bilan chizilgan 3D (`shokolad.js` modellar va kesimlar, `sahna.js` xona, shokolad hovuzi, quyish). Nom, narx, shokolad turlari html dagi `LIST` va `C` da (namunaviy).
Orqa devorda 2 ta javon, 24 ta brend (`BRAND` ro'yxati html da, qadoqlar `javon.js` da kod bilan chizilgan, asl logotiplar ishlatilmagan).
Bu yerdagi `three.js` ham 0.188, lekin velosipednikidan boshqa to'plam, almashtirmang.

Burger va fastfud namunasi (faqat UI): `/qars` (`public/qars.html`, rasmlar `public/qars/`), Qars Burger, faqat o'zbekcha, dizayni Instagram reel muqovasi bo'yicha (qizil sahna, katta so'z).
Bazadan mustaqil, buyurtma yuborilmaydi. Burgerlar tayyor rasm emas, qatlam rasmlaridan taxlanadi: narxi va vazni ham qatlamlardan yig'iladi (`LAY`). Mijoz qatlam qo'shib o'z burgerini yig'adi,
savat patnisda ko'rinadi, asosiy taom + gazak + ichimlik bo'lsa `OFF` chegirmasi. Taom va narxlar namunaviy: `LAY`, `LIST`, `SCENE`, `SETS`.
Yetkazish `/pastoria` dagidek: mijoz turgan joyini belgilaydi, kuryer bo'limi (`/qars?kuryer`, sahifa oxirida ham havola) Yandex'da yo'l ochadi. Buyurtmalar faqat brauzerda.

Sushi restoranlari uchun umumiy namuna (faqat UI): `/sushi` (`public/sushi.html`, fayllari `public/sushi/`), o'zbek/rus tili (`?til=ru`), bazadan mustaqil, buyurtma yuborilmaydi. G'oyasi Instagram reeldan, o'rniga do'ppili, qiyiqli o'zbek yigit.
Nom havoladan: `/sushi?shop=Restoran+nomi`, berilmasa "Do'ppi Sushi". Bosh sahna `sahna.js` da: sahifa aylantirilganda yigit sakrab masalliqlarni va sarlavhani kesadi, qiyiq ekranni supuradi, keyin sushi o'rab uzatadi. Hammasi bitta `t` (0..10) dan chiziladi (`SEG`, `ING`, `CAPS`).
Rasm nomlari: `p1`..`p8` yigit holatlari, `k1`..`k4` taxta ortida, `i-` masalliq va ikki bo'lagi, qolgani menyu. Yigit AI rasmi, haqiqiy odam emas. "Necha kishisiz?" 1 dan 8 kishigacha taxta yig'adi (`ROLL`, `NIG`, chegirma `OFF`).
Taom va narxlar namunaviy: `LIST`. Yetkazish va kuryer bo'limi (`/sushi?kuryer`, sahifa oxirida ham havola) `/qars` dagidek.

Italyan (pasta) restoranlari uchun umumiy namuna (faqat UI): `/pasta` (`public/pasta.html`, fayllari `public/pasta/`), faqat o'zbekcha, dizayni Instagram reeldagi ROSSO sayti bo'yicha. Bazadan mustaqil, buyurtma yuborilmaydi.
Nom havoladan: `/pasta?shop=Restoran+nomi`, berilmasa "Sanchqi". Bosh sahna `sahna.js` da: sahifa aylantirilganda sanchqidagi spagetti cho'ziladi, buralib aylanadi, likopchaga tushadi; hammasi bitta `s` (0..4) dan.
`b-00`..`b-47.webp` buralgan spagettining to'liq bir aylanishi, Blender'da chizilgan (kodi loyiha fayllarida, `pasta-namuna/kod/`). `t-` taomlar, `q-` quruq pasta turlari, qolgani masalliqlar.
Mijoz pasta turi va qo'shimcha tanlaydi, zaldan stol band qiladi (`TAB`, `VAQT`, band stollar o'ylab topilgan), savatni o'sha stolga, uyga yoki olib ketishga buyuradi. Restoran tomoni `?v=ega`. Taom va narxlar namunaviy: `LIST`, `EXT`.

Kofexonalar uchun umumiy namuna (faqat UI): `/qahva` (`public/qahva.html`, fayllari `public/qahva/`), faqat o'zbekcha, dizayni Instagram reeldagi muzli qahva sayti bo'yicha. Bazadan mustaqil, buyurtma yuborilmaydi.
Nom havoladan: `/qahva?shop=Kafe+nomi`, berilmasa "Salqin"; `?tam=mango` kerakli ta'mdan ochadi. Bosh ekran bitta WebGL2 canvas (`sahna.js`): barmoq bilan surilganda yangi ta'mning sharbati ekranni bosadi, pastga aylantirganda stakan menyudagi kartasiga tushadi.
Ranglar, katta so'z va uchadigan narsalar `sahna.js` dagi `SAHNA` da; nom, narx, hajm html dagi `LIST`, `HAJM`, `YET` da (namunaviy). Rasmlar: `g-` stakan (hammasi bir o'lchamda, 330x770), `x-` sachragan halqa, qolgani mevalar, AI rasmlar.
Kafe egasi tomoni `?v=ega`: buyurtma holati, narx, "sotuvda bor". Hammasi brauzerda.

Kiyim va poyabzal do'konlari uchun umumiy namuna (faqat UI): `/qomat` (`public/qomat.html`, fayllari `public/qomat/`), faqat o'zbekcha, dizayni Instagram reeldagi "Try the Look" sayti bo'yicha. Bazadan mustaqil, buyurtma yuborilmaydi.
Nom havoladan: `/qomat?shop=Do'kon+nomi`, berilmasa "Qomat". `sahna.js` da ikki 2D canvas: `halqa` (5 ta model aylana bo'ylab, suriladi, kiyimga yaqinlashadi) va `spiral` (poyabzallar, sahifa aylantirilishi bilan).
Kiyimlar `LIST` da (`joy` = modeldagi o'rni, kamera shu yerga boradi), obrazlar `OBRAZ` da, to'liq obraz chegirmasi `OFF`, poyabzal `POY`. Nom, narx, manzil namunaviy. Do'kon egasi tomoni `?v=ega`.
Rasmlar: `o1`..`o5` modellar (1700px bo'y, AI rasmi, haqiqiy odamlar emas), `i-` modeldan qirqilgan kiyim, `k-` poyabzal (logotipsiz), oxiri `x` bo'lgani xira va tumanli nusxa (chetida bo'yining 8% i bo'sh joy), `iz` tezlik izi.

Mebel do'konlari uchun umumiy namuna (faqat UI): `/mebel` (`public/mebel.html`, fayllari `public/mebel/`), o'zbek/rus tili (`?til=ru`), dizayni Instagram reeldagi mebel sayti bo'yicha (egri chetli xona rasmi, yashil menyu, tungi ko'rinish).
Telefonda mini app (pastda menyu), kompyuterda to'liq sayt. Bazadan mustaqil, buyurtma yuborilmaydi. Nom havoladan: `/mebel?shop=Do'kon+nomi`, berilmasa "Yong'oq". Sahifalar `#/katalog`, `#/t/divan`, `#/xona`, `#/rasmiy`, `#/buyurtma`; egasi tomoni `?v=ega`.
Xona rejasi `reja.js` da: o'lchamlar sm da, mebel va eshik suriladi, `tekshir` ustma-ust tushish, eshik va 60 sm o'tish yo'lini tekshiradi. Yangi tovar qo'shilsa `w`, `d` to'g'ri yozilsin, tepadan chizmasi `shakl` da.
Divan va kreslo 4 xil matoda (`divan-gisht.webp` kabi, `RANG`), tayyor xonalar va rasmdagi joylari `TOP` da (to'plam chegirmasi `OFF`). Nom, narx, o'lcham, muddat namunaviy: `LIST`, `FREE`, `SHIP`, `QAVAT`, `OY`. Rasmlar AI, odamsiz.

Mijoz uchun namuna do'kon: `/pastoria` (`public/pastoria.html`, rasmlar `public/pastoria/`), Pastoria, The Cheesecake Lab (Farg'ona), o'zbek/rus tili (`?til=ru`), mustaqil, buyurtma yuborilmaydi.
Menyu (45 tur) va narxlar haqiqiy, mijoz yuborgan menyudan: fayldagi `CATS`. Bosh ekran mijozning YOU posterlari (`YOU`): O harfi o'rnidagi tort aylanadi, `id` siz ta'mlarning (Berry Mix, Lotus) narxi yo'q.
Limonaddagi ikki narx "kichik/katta" deb olingan, qopqoqqa yozuv yozish bizning g'oyamiz: ikkalasi mijoz bilan tasdiqlanmagan.
Rasmlar: `you-` poster, `o-` tepadan ko'rinish, qolgani menyudan qirqilgan.
Yetkazish: mijoz joyini belgilaydi, kuryer bo'limi (`/pastoria?kuryer`, sahifa oxirida ham havola) Yandex Xaritada yo'lni ochadi (`route`), holatni bosadi. Buyurtmalar faqat brauzerda.
Fayldagi `YKEY` ga Yandex JS API kaliti yozilsa, mijoz xaritani surib joy tanlaydi; bo'sh bo'lsa faqat turgan joyi. Mashinani jonli kuzatish yo'q: Yandex bepul API'da taqiqlagan.

Sotuv katalogi: `/katalog` (`public/katalog.html`, rasm va videolar `public/katalog/`), businessUp uslubida, o'zbek/rus tili. Pastdagi uchta namunani sotadi,
narx ataylab yozilmagan. Aloqa uchun username fayldagi `TELEGRAM` da. Katalogdagi videolar namunalarning ekran yozuvi: namuna o'zgarsa, qayta yoziladi.
Uchta namuna (faqat UI, bazadan mustaqil, buyurtma yuborilmaydi, nom va narxlar namunaviy, `?til=ru` ruscha ochadi):
- `/pitsa` (`public/pitsa.html`, rasmlar `public/pitsa/`), O'choq: mijoz pitsani o'zi yig'adi, pechda pishadi, oshxonaga raqamli buyurtma.
- `/bolalar` (`public/bolalar.html`, rasmlar `public/bolalar/`), Do'mboq: kiyimlar halqada aylanadi, rang (rasmlar kulrang, kodda bo'yaladi), lupa, bo'ydan razmer.
- `/butik` (`public/butik.html`, rasmlar `public/butik/`), Zarhal: ilgichdagi liboslar, matoni yaqindan ko'rish, kiyib ko'rishga yozilish. Xona kod bilan chizilgan.

Atlas-adras abaya va hijob do'koni namunasi (faqat UI): `/abrbonu` (`public/abrbonu.html`, rasmlar `public/abrbonu/`), dizayni Instagram reeldagi hind sari sayti bo'yicha, o'zbek tilida,
bazadan mustaqil, buyurtma yuborilmaydi. Bosh ekran va pastki parda WebGL2 (matn matoga singgan), derazalar, lenta va dastgoh canvas'da. Mato, narx va nomlar namunaviy: fayldagi `F`, `LOOK`, `WED`, `EX`.
Rasm nomlari: `t-` mato (takrorlanadigan naqsh), `k-` ilgichdagi abaya, `h-` naqshli hijob, `p-` bir rangli hijob, `m-` model, `b-` bezak, `s` manzara. Modellar AI rasmi, haqiqiy odamlar emas.

Bog'chalar uchun umumiy namuna: `/bogcha` (`public/bogcha.html`, rasmlar `public/bogcha/`), kunlik hisobot (g'oyasi Koreyadagi Kidsnote'dan, dizayni o'zimizniki, uning nomi ishlatilmaydi), o'zbek/rus tili (`?til=ru`),
bazadan mustaqil, hammasi brauzerda. Nom havoladan: `/bogcha?shop=Bog'cha+nomi`. Ikki tomon: Ota-ona (Bugun, Albom, E'lonlar, To'lov) va Ustoz (Guruh, Hisobot, E'lon, To'lov). Likopchadagi ovqat qancha yeyilganini ko'rsatadi (`plate`, `eat`).
Bolalar yuzi yo'q: har bolaning kigiz belgisi bor (`b-*.webp`), `f-` taomlar, `a-` belgilar, `d-` darslar, `r-` dars rasmlari (AI, odamsiz). Bolalar, darslar, menyu, narx, karta namunaviy: `KIDS`, `LES`, `MENU`, `FEE`, `CARD`, `TPL`.
Botda `/bogcha` buyrug'i yoki `t.me/Miniappuchun_bot?start=bogcha`: shu yo'l bilan ochilsa, ustoz yuborgan hisobot, e'lon va eslatma sinayotgan odamning o'z chatiga ham keladi (`/api/settings?shop=bogcha`, `api/_bogcha.ts`).

O'zbekiston do'konlari uchun umumiy namuna: `/uz` (`public/uz.html`, rasmlar `public/uz/`), kundalik tovarlar, so'm, 14 viloyat, dona va optom narx, o'zbek/rus tili (`?til=ru`), Koreya yo'q.
Botning `/start` dagi asosiy tugmasi va menyu tugmasi shuni ochadi (eski do'kon ikkinchi tugmada). Nom havoladan: `/uz?shop=Do'kon+nomi`, berilmasa "Dasturxon"; nom mashina bortida va hamma qadoqda chiqadi (`pack`).
Savatdagi tovar yuk mashinasi kuzoviga taxlanadi (`truck`). Do'kon egasi tomoni: buyurtmalar, yuklash, narx va qoldiq (`?v=ega`). Hammasi brauzerda saqlanadi, bazaga yozilmaydi.
Botda ochilsa, buyurtma va holat xabari sinayotgan odamning o'z chatiga keladi (`/api/settings?shop=uz`, `api/_uz.ts`). Tovar, narx, yetkazish namunaviy: `LIST`, `REG`, `FREE`, `PERKG`.

Klinikalar uchun umumiy namuna: `/klinika` (`public/klinika.html`, rasmlar `public/klinika/`), o'zbek/rus tili (`?til=ru`), bazadan mustaqil, hammasi brauzerda. Nom havoladan: `/klinika?shop=Klinika+nomi`, berilmasa "Oq Eshik klinikasi".
Har shifokor eshik, har qabul vaqti stul: qizil bo'sh stul bo'sh vaqt, ustida narsa bo'lsa band (`seat`). Tahlillar (uyga hamshira bilan), palatadan karavot, natijalar. Klinika tomoni (`?v=ega`): jadval, so'rovlar, narxlar. Vaqt har doim Toshkent bo'yicha.
Botda `/klinika` yoki `t.me/Miniappuchun_bot?start=klinika`: xabarlar sinayotgan odamning o'z chatiga keladi (`/api/settings?shop=klinika`, `api/_klinika.ts`). Natija xabarida qiymatlar yozilmaydi, ular faqat ilova ichida.
Shifokor, narx, tahlil, palata namunaviy: `DOC`, `LAB`, `ROOM`, `HOMEFEE`, `RES`.

Kosmetika do'konlari uchun umumiy namuna: `/kosmetika` (`public/kosmetika.html`, fayllari `public/kosmetika/`), Mumtoza Shop ilovasiga o'xshatilgan (ranglar, 13 savol), o'zbek/rus tili (`?til=ru`), bazadan mustaqil.
Nom havoladan: `/kosmetika?shop=Do'kon+nomi`, berilmasa "Shabnam"; nom hamma idishda chiqadi (`pack`). Teri tahlili: yuz rasmi (ixtiyoriy) telefonning o'zida o'lchanadi, hech qayerga yuborilmaydi (`yuz.js`,
`yuz/` = MediaPipe Face Landmarker 0.10.21, Apache 2.0, qo'lda tahrirlanmaydi), keyin 13 savol va qoidalar (`tahlil.js`, AI chaqirilmaydi). Reaksiya, homiladorlik, 18 yoshgacha uchun taqiqlar `no` da: yangi tovar qo'shilsa `has` to'g'ri yozilsin.
Rasmdan faqat yaltirash, qizarish, dog' va ko'z osti o'lchanadi; "tashxis emas" yozuvi olib tashlanmaydi. Egasi tomoni `?v=ega`: buyurtmada mijoz terisi ko'rinadi. Botda `/kosmetika` yoki `?start=kosmetika`, xabarlar sinayotgan odamning o'ziga (`api/_kosmetika.ts`).
Tovar, tarkib, narx, yetkazish namunaviy: `tovar.js` dagi `LIST`, `REG`, `FREE`. Sahifada odam rasmi yo'q (makhmud shunday so'ragan): yuz chizmasi ham yo'q, joylar faqat mijozning o'z rasmi ustida bo'yaladi.

Mijoz uchun namuna: Sadaf Sut (Qo'qon, sut mahsulotlari), o'zbek/rus tili (`?til=ru`), ikki sahifa, rasmlar `public/sadaf/`, bazadan mustaqil, hammasi brauzerda.
`/sadaf` (`public/sadaf.html`) landing: logotipidagi kashta uslubi, surilganda tong otadi (`--p`), oq ip rasmdan rasmga tikiladi (`route`, `scroll`). Undagi faktlar ularning Instagram profilidan, o'ylab qo'shilmasin.
`/sadaf-dokon` (`public/sadaf-dokon.html`) mini app: muzlatkich javonlari, yashik (savat), bir martalik yoki hafta kunlari bo'yicha doimiy buyurtma. Do'kon (`?v=dokon`: buyurtmalar, kunlik yuklash hisobi, narxlar) va kuryer (`?v=kuryer`, Yandex yo'li).
Sana Toshkent bo'yicha (`day`), holat har kun uchun alohida (`o.st[sana]`). Botda `/sadaf` yoki `?start=sadaf`, xabarlar sinayotgan odamning o'ziga (`api/_sadaf.ts`).
Tovar, narx, yetkazish namunaviy: `LIST`, `SHIP`, `FREE`, `SLOT`. Haqiqiy qadoq faqat kefir, ayran, tvorog, qolgani maket. `k-` kashta rasmlar.

Teri konsultatsiyasi landing sahifasi (haqiqiy mijoz): `/mumtoza` (`public/mumtoza.html`, fayllari `public/mumtoza/`), Mumtoza K-Beauty, o'zbek tilida, ayollar uchun.
Yozilish va buyurtma tugmalari tayyor matn bilan Telegram'ni ochadi, buyurtma bazaga yozilmaydi. 3D sahna `sahna.js` da: marvarid = teri, ipak ro'mol, 6 bosqichning har biri uchun joylashuv `POSE` da.
Kirish animatsiyasi Instagram reeldagi qush uchishi bo'yicha: ro'mol ekranni aylanib uchib, marvaridni o'raydi (`ROUTE`, `FLY`), yozuvlar yon va pastdan kiradi (`.kut`), orqada katta so'z chiqadi (`#soz`).
Boshlang'ich matnlar html dagi `ASL` da, admin o'zgartirgani `mumtoza_settings` jadvalida (`supabase/mumtoza.sql`) turadi va ustidan yoziladi. Admin: sahifa oxiridagi "Admin" yoki `/mumtoza#admin`, parol bilan (`admin.js`).
API: `/api/settings?shop=mumtoza` (`api/_mumtoza.ts`), parol xeshi jadvaldagi `auth` qatorida. `three.js` alohida to'plam, almashtirmang.

CRM (haqiqiy ishlaydi va namuna ham): `/crm` (`public/crm.html`, fayllari `public/crm/`), o'zbek/rus tili (`?til=ru`), nom havoladan: `/crm?shop=Biznes+nomi`. Dizayni YouTube shorts'dagi shisha panelli CRM bo'yicha (iliq xona surati ustida).
Oddiy brauzerda hammasi shu brauzerda saqlanadi. Telegram ichida (`/crm` yoki `?start=crm`) har kimning o'z CRM'i `crm_spaces` jadvalida (`supabase/crm.sql`), API `/api/settings?shop=crm` (`api/_crm.ts`). Jadval bo'lmasa, sahifa brauzer rejimida ishlayveradi.
Hisobot matni va chat buyruqlari (`hisobot`, `yangi Aziza 901234567 1200000`, `sotildi Aziza`...) bitta faylda: `public/crm/miya.js`, uni sahifa ham, server ham ishlatadi. Kunlik xabar: Vercel Cron (`vercel.json`), Toshkent vaqti bilan 9:00 reja, 20:00 hisobot (Hobby'da bir soatgacha kechikadi).
WhatsApp: rasmiy Cloud API, webhook `/api/bot?wa=1`. Ishlashi uchun Vercel'da `WA_TOKEN`, `WA_PHONE_ID`, `WA_APP_SECRET`, `WA_VERIFY`, `WA_NUMBER`; 24 soatdan keyin xabar faqat tasdiqlangan shablon bilan (`WA_TEMPLATE`). U yerda mini app yo'q, sahifa imzoli havola bilan ochiladi (24 soat).
Boshlanishidagi mijozlar namunaviy (`seed`, `demo` belgisi), sozlamadan tozalanadi. Xona suratlari `tun`/`kun` (AI), `-x` xira nusxasi.

## Stack
- React + TypeScript + Vite (frontend, `src/`)
- Vercel serverless funksiyalari (`api/`), Supabase (service role kaliti faqat serverda)
- Baza sxemasi: `supabase/schema.sql` (Supabase loyihasi `telegram-shop`, ref `lfddyyoterhpzbgzboaf`, eu-central-1)
- Har bir API so'rovi Telegram `initData` imzosi bilan tekshiriladi (`api/_lib.ts`), adminlar `ADMIN_IDS` orqali
- Telegram WebApp SDK (`index.html` dagi `<script>`), yordamchi: `src/telegram.ts`
- Ranglar Telegram mavzusidan olinadi (`--tg-theme-*` CSS o'zgaruvchilari)

## Ishga tushirish
```
npm install
npm run dev     # lokal
npm run build   # tekshirish
npx tsc -p api/tsconfig.json   # API turlarini tekshirish
```

## Environment o'zgaruvchilari (Vercel)
`TELEGRAM_BOT_TOKEN`, `ADMIN_IDS`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (namuna: `.env.example`).
Foydalanuvchi uchun to'liq qo'llanma: `QOLLANMA.md`.

## Deploy tartibi
Asosiy yo'l: Vercel GitHub repo'ga ulangan, `main` ga push bo'lsa o'zi deploy qiladi.
Qo'lda (CLI orqali):
Vercel'ga production deploy:
```
npx vercel deploy --prod --yes --token "$VERCEL_TOKEN"
```
`VERCEL_TOKEN` hech qachon repoga yozilmaydi. Deploy'dan keyin chiqqan manzil BotFather'da
bot menyu tugmasiga (Menu Button) yoki Mini App sozlamasiga ulanadi.

## Qoidalar
- Foydalanuvchi dasturchi emas: javoblar o'zbek tilida, oddiy va qadamma-qadam.
- Maxfiy kalitlar (bot token, Vercel token, Supabase service key) faqat environment o'zgaruvchilarida.
