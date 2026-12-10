# Smart ta’lim EO‘K — «Smart ta’lim va o‘qitish tamoyillari»

«Smart ta’lim va o‘qitish tamoyillari» — TATU mustaqil ta’lim topshirig‘i uchun innovatsion elektron o‘quv kursi (EO‘K) prototipi.

Toza **HTML + CSS + JavaScript** — hech qanday o‘rnatish, `npm install` yoki build talab qilinmaydi.

## Ishga tushirish

**Eng oson yo‘l:** `index.html` faylini ikki marta bosing — brauzerda ochiladi.

**Muharrir ichida:** Live Server kengaytmasi bilan `index.html` → o‘ng tugma → *Open with Live Server*. O‘zgarishlar saqlanganda sahifa avtomatik yangilanadi.

## Kirish ma’lumotlari

Saytning birinchi sahifasi — kurs bosh sahifasi: yuqori panel (Kurs haqida, Modullar, Hujjatlar, O‘quv tartibi, Sertifikat; tungi rejim; UZ / EN / RU; o‘ng tomonda **Admin**, **Kirish**, **Ro‘yxatdan o‘tish**), kurs xaritasi va ko‘rsatkichlar, 6 modul kartasi (daraja, mavzu va soat soni), 7 ta o‘quv hujjati kartasi, «Qanday o‘qiladi» bosqichlari, sertifikat namunasi («Kattalashtirish», «Mening sertifikatim», o‘tish bali, o‘qituvchi tasdig‘i, amal qilish muddati, PDF va PNG), yangiliklarga obuna formasi va ustunli footer. Footerdagi «Aloqa» ustunida 3 ta band: TATU, Toshkent · Smart ta’lim va o‘qitish tamoyillari · Savollar bo‘yicha murojaat: [asilbek0921@gmail.com](mailto:asilbek0921@gmail.com).

Kirish, Ro‘yxatdan o‘tish va Admin tugmalari **katta oyna** ochadi: chapda kurs haqida (modullar, o‘quv tartibi, sertifikat shartlari, rollar) yoki admin imkoniyatlari, o‘ngda forma. Admin oynasida «Kirgach darhol ochish» tanlovi bor (Boshqaruv paneli, Sertifikat berish, Baholash, A’zolar, Statistika). Kirishni talab qiladigan har qanday karta (modul, hujjat, bosqich, sertifikat) bosilsa, kirish oynasi ochiladi va tanlangan joy eslab qolinadi — kirgandan (yoki ro‘yxatdan o‘tgandan) keyin foydalanuvchi aynan o‘sha joyga o‘tadi. Tizimga kirgan foydalanuvchi uchun Boshqaruv panelida «O‘quv hujjatlari: tezkor kirish» kartalari hujjatni darhol ochadi (qulflangan bo‘limda — nima qolganini ko‘rsatadi). Obunachilar ro‘yxati: Admin → Sozlamalar.

Kirish oynasida uchta yorliq: **Kirish**, **Ro‘yxatdan o‘tish** va **Admin**.

| Rejim | Qanday ishlaydi |
|---|---|
| **Kirish** | Talaba login va parol bilan kiradi. Login/parol bazada topilmasa kirish **rad etiladi**, tushunarli xabar va «Ro‘yxatdan o‘tish» taklifi chiqadi (kiritilgan login ro‘yxat formasiga o‘tkaziladi) |
| **Ro‘yxatdan o‘tish** | Faqat ism-familiya (F.I.Sh.) va parol (+ tasdiqlash). Login avtomatik yaratiladi (masalan, `aliyev.jasur`) va kirgach ko‘rsatiladi. Keyin login **yoki** F.I.Sh. bilan kirish mumkin |
| **Admin** | Faqat login, parol va «Kirish» tugmasi; aniq admin login va paroli bilan (ma’lumotlar o‘qituvchida; kodda parol ochiq yozilmagan) |

**Huquqlar.** Admin — to‘liq boshqaruv (alohida «talaba rejimi» yo‘q, admin doim o‘z muhitida ishlaydi): yo‘nalishlar va mavzular, videolar, testlar, amaliy topshiriqlar, a’zolar va natijalar, sertifikat shabloni, tizim sozlamalari. Talaba — faqat o‘z kursi: qadamlar va har bir qadam ichidagi mavzular **qat’iy tartib bilan** ochiladi (hash orqali ham sakrab bo‘lmaydi), admin sahifalari va admin amallari (hatto DevTools orqali qo‘shilgan tugma bilan ham) bloklanadi, boshqa foydalanuvchilar ma’lumotlari ko‘rinmaydi.

## Mustaqil ta’lim topshirig‘i: 6 talab → platformada

Mustaqil ta’lim topshirig‘i «Innovatsion elektron o‘quv kursini (EO‘K) loyihalash va prototipini yaratish». Yon menyu toza LMS ko‘rinishida: profil kartasidan keyin darhol Boshqaruv paneli, 1–6 bo‘limlar va Yakuniy sinov (alohida progress bloki yo‘q — progress yuqori paneldagi ko‘rsatkichda). Boshqaruv panelidagi «Qanday o‘qiladi: qadamma-qadam» 5 ta kartasi bosiladi va joriy qadamning mavzulari, videosi, interaktiv mashqi, amaliy topshirig‘i yoki yakuniy sinovga olib boradi; loyiha materiallari tegishli bo‘limlar ichida yig‘iladigan bloklar sifatida joylashgan:

| № | Talab | Joyi | Mazmuni |
|---|---|---|---|
| — | Talablar xaritasi | 2-bo‘lim (Smart kurs loyihalash) — «Talablar xaritasi» | 6 talab, har biri qayerda bajarilgani, har biridan tegishli bo‘limga o‘tish |
| 1 | Konseptual asos | Boshqaruv paneli — «Kurs haqida» | Fan va mavzu, konsepsiya, maqsad va vazifalar, maqsadli auditoriya, TN1–TN8 (Blum darajasi, EO‘K elementi, baholash mezoni), manbalar: Arshavskiy, Pozilova, Horton & Horton, Solnishkova va boshqalar |
| 2 | O‘UR | 1-bo‘lim + Boshqaruv paneli «Kurs dasturi» | 6 modul, 24 mavzu, 100 soat (30 ma’ruza / 30 amaliy / 40 mustaqil), nazorat turlari; chop etish / PDF |
| 3 | Nazariy material va taqdimot | 3-bo‘lim (Raqamli nazariy kontent va vizual taqdimot) | 4 mavzuli elektron ma’ruza (kalit tushunchalar, sxema / jadval, xulosa, nazorat savollari) + 12 slaydli pleyer (← →, to‘liq ekran, slaydlarni chop etish) |
| 4 | Interaktiv modul va test banki | 4-bo‘lim — «Mashq testi» | 12 + 18 = 30 izohli savol; mashq testi: tasodifiy 10 savol, o‘tish bali 60%, natija va xatolar tahlili; amaliy topshiriqlar admin tomonidan 0–5 ball + izoh bilan baholanadi |
| 5 | Multimedia va platforma | 5-bo‘lim — «Multimedia va platforma» | O‘zbek tilidagi o‘quv videolari, web-platforma (SPA) tanlovining asoslanishi, arxitektura, LMS taqqoslash |
| 6 | Hisobot va himoya | 6-bo‘lim — «Hisobot va himoya» | TATU titul varag‘i (Mavzu, Bajardi, Guruh, Tekshirdi, Toshkent – 2026), to‘liq hisobot «Print / PDF» — fayl nomi `Mustaqil_ish_Familiya_Guruh.pdf`, 8–10 daqiqalik himoya rejasi, baholash mezonlari |

Loyiha hujjatlari ma’lumotlari: `assets/js/trich.js`; O‘UR, ma’ruza va testlar: `assets/js/data.js`.

## Imkoniyatlar

**Ko‘rinish va maxsus imkoniyatlar (admin va talaba uchun; panel faqat tizimga kirgandan keyin ko‘rinadi, chiqishda yashiriladi):**
- Tungi / kunduzgi rejim (tizim sozlamasiga qarab boshlanadi, tanlov saqlanadi). Tungi rejimda matn, kichik yozuvlar, ikonkalar, chegaralar va holat ko‘rsatkichlari yuqori kontrastli (WCAG AA ≥ 4.5:1 bo‘yicha tekshirilgan).
- Til: O‘zbekcha (asosiy), English, Русский — interfeys (menyu, tugmalar, sarlavhalar, xabarlar, admin panel) tarjima qilinadi; kurs mazmuni (mavzu matnlari, testlar, sertifikat) o‘zbek tilida qoladi.
- Ko‘zi ojiz va zaif ko‘ruvchilar uchun panel (Alt+A): matn o‘lchami (normal / katta / juda katta), yuqori kontrast, animatsiyalarni o‘chirish, ovozli o‘qish (Web Speech API), klaviatura bo‘yicha yo‘riqnoma.
- **Bosib o‘qish rejimi** (karnay tugmasi yoki Alt+S): rejim yoqilganda sarlavha, paragraf, ro‘yxat bandi, jadval katakchasi yoki kartochka ustiga bosilsa, aynan o‘sha qism ovozda o‘qiladi va vaqtincha ramka bilan ajratiladi; yangi element bosilsa avvalgisi to‘xtaydi. Tugmalar, havolalar, menyu va forma maydonlari odatdagidek ishlaydi. Pastki panelda holat, tezlik (sekin/oddiy/tez) va «To‘xtatish». Mavzu sahifasida «Tinglash» butun mavzuni o‘qiydi. Ovoz yoki brauzer qo‘llab-quvvatlamasa — tushunarli xabar.
- Klaviatura: «Asosiy mazmunga o‘tish» havolasi, ko‘rinadigan fokus ramkalari, modal oynalarda fokus tuzog‘i va fokusni qaytarish, Esc; ARIA: aria-current, aria-pressed/checked, role=progressbar, semantik main/nav/header/aside.
- Kutilmagan xatolikda tushunarli yo‘riqnoma; progress har o‘zgarishda va sahifadan chiqishda saqlanadi.

**Sessiya xavfsizligi:** sessiya faqat joriy tab uchun (`sessionStorage`) saqlanadi va localStorage’ga yozilmaydi. Tab yoki brauzer oynasi yopilsa, yopilgan tab tiklansa, manzil qayta kiritilsa yoki boshqa saytdan «Orqaga» bilan qaytilsa — sessiya darhol tugaydi va kirish oynasi ochiladi (talaba, admin va barcha rollar uchun bir xil). Faqat F5 (sahifani yangilash) sessiyani saqlaydi. O‘quv progressi va profillar localStorage’da saqlanib qoladi.

**EO‘K standartlari:** har bir qadamda o‘quv maqsadlari va kutiladigan natijalar (Bloom fe’llari bilan), o‘quv sikli (nazariya → video → amaliy topshiriq → nazorat → qayta aloqa) va qadam o‘zlashtirilishi progress-bari.


**Kurs tuzilmasi — 6 qadam + yakuniy sinov**

Menyuda har bir bo‘lim Smart ta’limga asoslangan nom bilan, ostida esa 4 tadan mavzu ichma-ich ro‘yxat bo‘lib turadi (✓ — o‘qilgan, raqam — ochiq, qulf — hali yopiq; joriy bo‘lim ochiq, qolganlari ▾ tugmasi bilan ochiladi). Mavzuni bosish o‘sha mavzu sahifasini ochadi; «Mavzular» kartalari va O‘UR (24 mavzu, 100 soat) aynan shu ro‘yxatga mos:

| Bo‘lim | Mavzular |
|---|---|
| 1. Smart ta’lim konsepsiyasi va pedagogik asoslari | Smart ta’lim mohiyati va tamoyillari · Maqsadli auditoriya va o‘quv traektoriyasi · Kutiladigan o‘quv natijalari · Adaptiv va moslashuvchan o‘qitish modeli |
| 2. Smart kurs loyihalash va o‘quv-metodik reja (O‘UR) | Smart EO‘K arxitekturasi va modullari · O‘quv-metodik reja va soatlar taqsimoti · Ta’limiy standartlar va talablar xaritasi · Bosqichma-bosqich o‘zlashtirish mantiqi |
| 3. Raqamli nazariy kontent va vizual taqdimot | Strukturalangan elektron ma’ruza yaratish · Vizual taqdimot va slayd dizayni · Kalit tushunchalar va sxematik tahlil · Mustaqil o‘qish va o‘z-o‘zini tekshirish |
| 4. Smart baholash va interaktiv mashqlar | Interaktiv mashqlar va faol o‘rganish · Test banki va avtomatik tekshiruv · Amaliy topshiriqlar va mezonli baholash · Natijalarni tahlil qilish va qayta aloqa |
| 5. Smart raqamli muhit va multimedia resurslar | O‘quv videolari va media kontent · LMS platforma va bulutli muhit · Foydalanuvchi qulayligi va inklyuzivlik · Xavfsizlik va barqaror ishlash |
| 6. Smart loyiha prototipi, hisobot va himoya | Ishlaydigan prototipni yig‘ish va sinash · Yakuniy hisobot va titul rasmiylashtiruvi · Himoya taqdimoti va nutq tuzilmasi · Loyihani baholash va sertifikatlash |

Oxirida — Yakuniy sinov. Har bir yo‘nalishda bir xil tartib:

1. **Mavzular** — kartochkalar; bosilganda to‘liq sahifa ochiladi (`#s3/l2` kabi havola, «Oldingi / Keyingi mavzu»).
2. **Mavzuga oid video** — faqat tekshirilgan, ochiladigan **o‘zbek tilidagi** o‘quv videolari: Kurs dizayni — «Ta’lim jarayonida pedagogik texnologiyalar» (Andijon davlat texnika instituti), Interaktiv baholash — «Formativ va summativ baholash tizimi» (A. Avloniy nomidagi PMMI), Raqamli muhit — «Moodle tizimida kurs yaratish», Loyiha va himoya — «Zo‘r gapirish sirlari». Mos o‘zbekcha video topilmagan qadamlarda (Kirish va tamoyillar, Nazariya va taqdimot) video bloki ko‘rsatilmaydi va video sharti qo‘yilmaydi — o‘qish matn va amaliy mashqlar asosida. Admin istalgan vaqtda video qo‘shishi yoki almashtirishi mumkin.
3. **Interaktiv mashqlar** — O‘UR jadvali, 12 slayd, test banki, video-dars simulyatori, rubrika va h.k.
4. **Amaliy topshiriq** — talaba javob yozib yuboradi yoki «Bajardim» deb tasdiqlaydi; holat (yuborildi / qabul qilindi / qayta ishlash) va o‘qituvchi izohi ko‘rinadi.
5. **Yakuniy sinov** — barcha 6 qadam yakunlangach ochiladi; 18 savol (har yo‘nalishdan 3 ta), aralashtirib beriladi. Natija o‘tish foizidan (standart 60%) yuqori bo‘lsa — sertifikat uchun **ariza avtomatik adminga yuboriladi** (holat: «Admin tasdiqlashi kutilmoqda»). Admin tasdiqlagachgina **sertifikat** beriladi: F.I.Sh., kurs nomi, foiz, berilgan sana, amal qilish muddati, noyob ID (`SE-2026-XXXX-XXXX`); ko‘rish, chop etish / PDF va PNG yuklab olish. Past natijada — «Qayta topshirish» va qaysi mavzularni qayta ko‘rish kerakligi ro‘yxati.

**Talaba:** Parametrlar — profil, natijalar (topshiriqlar holati va bahosi, yakuniy sinov, sertifikat ID), **loginni o‘zgartirish** (joriy parol bilan tasdiqlanadi) va parolni o‘zgartirish. Yuqori panelda umumiy progress. Talaba progressni nolga tushira olmaydi va kurs mazmuni, sozlamalar, boshqa foydalanuvchilar yoki sayt tuzilmasini o‘zgartira olmaydi — bunday amal va formalar (hatto DevTools orqali qo‘shilgan bo‘lsa ham) bloklanadi.

**Sertifikat (admin):** arizalar va berilgan sertifikatlar bo‘yicha qidiruv, «Barchasini tasdiqlash», istalgan talaba sertifikatini ko‘rish, faqat shu sertifikatni chop etish / PDF va PNG yuklab olish.

**Admin panel**
- **Statistika** — faollik, mavzu/video/topshiriq qamrovi, test va yakuniy sinov natijalari, sertifikatlar.
- **A’zolar** — qo‘shish, tahrirlash, o‘chirish; amaldagi parol; faoliyat oynasida topshiriqlar va yakuniy sinov.
- **Kurs mazmuni** — har bir yo‘nalishning nomi/tavsifi, mavzulari (qo‘shish, tahrirlash, tartiblash), **videosi** (YouTube, Vimeo yoki `assets/videos/…mp4` fayl) va **amaliy topshirig‘i**; qo‘shimcha yo‘nalish qo‘shish.
- **Amaliy topshiriqlar** — barcha javoblar; holat kartalari (jami / tekshirilmagan / qabul qilingan / qayta ishlashda) filtr sifatida ishlaydi, talaba, guruh yoki javob matni bo‘yicha qidiruv, yo‘nalish filtri. «Baho va izoh» oynasida 0–5 baho, izoh va holat qo‘yiladi («Qayta ishlashga» qaytarishda izoh majburiy); «Tezkor qabul» — bir bosishda. Talaba baho va izohni o‘z sahifasida ko‘radi.
- **Barcha ko‘rsatkich kartalari bosiladi** — Boshqaruv paneli, Statistika, A’zolar, Sertifikat, Amaliy topshiriqlar va Sozlamalardagi har bir karta tegishli ro‘yxat, filtr yoki bo‘limni ochadi (masalan, «O‘rtacha progress» — progress bo‘yicha saralangan ro‘yxat, «Tekshirilmagan topshiriq» — tekshirilmagan javoblar).
- **Test muharriri** — ikki bank: qadam testi va yakuniy sinov savollari.
- **Baholash va rubrika** — mezonlar bo‘yicha baholash (natija foizda).
- **Boshqaruv paneli → «Talabalar»** — ko‘rsatkich ustiga bosilsa barcha talabalar ro‘yxati ochiladi: qidiruv, holat filtrlari (faol, yordam kerak, topshiriq yuborganlar, yakuniy sinov topshirganlar, tasdiq kutayotganlar, sertifikat olganlar va h.k.) va saralash (progress, yakuniy natija, vaqt, oxirgi faollik…); talaba ustiga bosilsa uning kartasi: o‘qish holati, natijalar, yakuniy sinov ko‘rsatkichi, sertifikat holati va (kerak bo‘lsa) «Sertifikatni tasdiqlash».
- **Sertifikat** — eng tepada «Sertifikat berish» bloki (jonli namuna bilan): admin istalgan shaxsning ism-familiyasi va sanasini (kun / oy / yil), amal qilish muddatini, ixtiyoriy guruh, kurs va izohni kiritib sertifikatni darhol beradi — ro‘yxatdagi talaba tanlansa, sertifikat uning «Yakuniy sinov va sertifikat» bo‘limida ko‘rinadi, tashqi shaxslarniki «Berilgan sertifikatlar» ro‘yxatida saqlanadi (ko‘rish, chop etish, PNG, ID bo‘yicha tekshirish, o‘chirish). Shuningdek «Tasdiqlash kutilayotgan arizalar» ro‘yxati («Tasdiqlash» tugmasi), shablon muharriri va jonli namuna (talaba hali sertifikat olmagan bo‘lsa ham doim ko‘rinadi): sarlavha, ism oldi/ostidagi matn, kurs nomi, izoh, platforma, tashkilot, imzo egasi va lavozimi, o‘tish bali, amal qilish muddati (oy; 0 — muddatsiz), 4 ta rang mavzusi, foiz/sana/qadamlar/ID/muhr ko‘rinishi; namuna PNG; berilgan sertifikatlar ro‘yxati. Sertifikatning pastki qismida talabaning F.I.Sh., berilgan sana va amal qilish muddati avtomatik yoziladi. Talaba sertifikati aynan shu shablon asosida shakllanadi.
- **Sozlamalar** — platforma nomi, kurs nomi, tashkilot, imzo egasi, o‘tish foizi; JSON eksport/import; kontentni yoki hammasini tiklash.

**O‘z videongizni qo‘shish:** faylni `assets/videos/` papkasiga joylang, GitHub’ga yuklang va Admin → Kurs mazmuni → Video maydoniga `assets/videos/fayl.mp4` deb yozing.

## Arxitektura

```
smart-talim-eok/
├── index.html              Ilova qobig‘i, skriptlarni ulaydi
├── assets/
│   ├── css/style.css       Butun dizayn: light mode, sidebar, slayd/video pleyer, mobil moslashuv
│   └── js/
│       ├── icons.js        Ichki SVG ikonkalar (tashqi kutubxonasiz)
│       ├── data.js         KURS MAZMUNI: yo‘nalishlar, mavzular, videolar, amaliy topshiriqlar, O‘UR (6 modul, 100 soat), ma’ruza, 12 slayd, 12 + 18 test, rubrika
│       ├── trich.js        loyiha hujjatlari: pasport, TN1–TN8, manbalar, platforma asoslanishi, titul varaq
│       ├── secwork.js      Bo‘lim yakunidagi ishlar: har bo‘lim uchun 5 savollik bo‘lim testi va 10 ta amaliy topshiriq
│       ├── store.js        localStorage ombori (v2): sessiya, sozlamalar, a’zolar, progress (mavzu, video, topshiriq, bo‘lim testi, 10 ta amaliy topshiriq, yakuniy sinov), baholar, kontent; migratsiya, JSON import/eksport
│       └── app.js          Marshrutlash, qulflash mantiqi, barcha sahifalar, admin paneli
└── README.md
```

**Ma’lumot oqimi:** `data.js` (statik mazmun) → `app.js` (holat + ko‘rinish) ↔ `store.js` (localStorage). Admin test muharriridagi o‘zgarishlar localStorage’da saqlanadi; `data.js` asl nusxa bo‘lib qoladi.

**Qulflash mantiqi:** shartlar `app.js` dagi `reqs()` funksiyasida. Har bir bo‘lim (1–6) quyidagilar bajarilgach **avtomatik yakunlanadi** va keyingi bo‘lim ochiladi:

1. bo‘limning barcha mavzulari (tartib bilan) o‘qilgan;
2. **bo‘lim testi** topshirilgan — 5 ta izohli savol, kamida 60% to‘g‘ri javob (test mavzular o‘qilgach ochiladi, natija saqlanadi, qayta ishlash mumkin);
3. **10 ta amaliy topshiriq** bajarilgan (10/10) — yozma javob, to‘g‘ri variantni tanlash yoki qadamlarni bosqichma-bosqich belgilash; javoblar saqlanadi, kartada `0 / 10` → `10 / 10` hisoblagich.

Shartlar bajarilmaguncha keyingi bo‘lim qulflangan va «Keyingi bosqichga o‘tish uchun bo‘lim testini yakunlang va 10 ta amaliy topshiriqni to‘liq bajaring — hozir X/10 bajarilgan» xabari ko‘rsatiladi. Admin uchun hammasi ochiq; «Talaba rejimida ko‘rish» qulflarni yoqadi.

Qo‘shimcha (tavsiya etiladi, qulflamaydi): video, o‘qituvchiga yuboriladigan amaliy topshiriq va bo‘limga xos mashqlar:

| Qadam | Qo‘shimcha (tavsiya) |
|---|---|
| 1. Smart ta’lim konsepsiyasi | O‘zlashtirish tasdig‘i |
| 2. Smart kurs loyihalash | 3 savollik mini-tekshiruv + tasdiq |
| 3. Raqamli kontent va taqdimot | 12 slayd ko‘rildi |
| 4. Smart baholash | Test ≥ 60% + moslashtirish mashqi |
| 5. Smart raqamli muhit | Video-dars ≥ 90% + platforma tasdig‘i |
| 6. Smart loyiha va himoya | 10 slayd ssenariysi + o‘z-o‘zini baholash + 5 bandli ro‘yxat |
| Yakuniy sinov | 6 bo‘lim yakunlangan; sertifikat ≥ o‘tish foizi (standart 60%) |

## Tez-tez o‘zgartiriladigan joylar

- **Matnlar, savollar, slaydlar:** `assets/js/data.js`
- **Qadam testi chegarasi (60%):** `assets/js/app.js` → `PASS_PCT`
- **Sertifikat shabloni, o‘tish bali, platforma va kurs nomi:** Admin → Sertifikat / Sozlamalar (kodsiz)
- **Admin login/paroli:** `assets/js/app.js` → `ADMIN_LOGIN` va `ADMIN_PASS_HASH` (yangi parol xeshini brauzer konsolida olish: `EOK_STORE.hash('yangiParol')`)
- **Parol talablari:** `assets/js/app.js` → `PASS_MIN`, `passProblems()`
- **Ranglar:** `assets/css/style.css` → `:root` o‘zgaruvchilari

## Eslatma

Ma’lumotlar faqat brauzerning localStorage’ida saqlanadi (prototip, serversiz). Boshqa kompyuter yoki brauzerda a’zolar va progress ko‘rinmaydi — ko‘chirish uchun: Admin → Sozlamalar → JSON eksport/import. Kirish tizimi ham brauzer ichida ishlaydi: bu o‘quv prototipi, haqiqiy himoyalangan tizim emas (parollar ochiq saqlanadi, chunki admin ularni ko‘rishi talab qilingan). Barcha ma’lumotni tozalash: brauzer konsolida `localStorage.removeItem('smart-eok-trich:v1')`.

Hisobot fayli nomi formati: `Mustaqil_ish_Familiya_Guruh.pdf`
