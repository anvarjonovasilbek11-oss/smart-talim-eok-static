# Smart ta’lim EO‘K — «Smart ta’lim va o‘qitish tamoyillari»

TATU «Ta’limiy resurslarni ishlab chiqish» (TRICH) fani mustaqil topshirig‘i uchun innovatsion elektron o‘quv kursi (EO‘K) prototipi.

Toza **HTML + CSS + JavaScript** — hech qanday o‘rnatish, `npm install` yoki build talab qilinmaydi.

## Ishga tushirish

**Eng oson yo‘l:** `index.html` faylini ikki marta bosing — brauzerda ochiladi.

**Muharrir ichida:** Live Server kengaytmasi bilan `index.html` → o‘ng tugma → *Open with Live Server*. O‘zgarishlar saqlanganda sahifa avtomatik yangilanadi.

## Kirish ma’lumotlari

Saytning birinchi sahifasi — kirish oynasi. Uch rejim:

| Rejim | Qanday ishlaydi |
|---|---|
| **Kirish** | Talaba login va parol bilan kiradi |
| **Ro‘yxatdan o‘tish** | F.I.Sh., login, guruh yoki email, boshlang‘ich parol (+ tasdiqlash). Parol: kamida 6 belgi, harf va raqam |
| **Admin** | Faqat aniq admin login va paroli bilan (ma’lumotlar o‘qituvchida; kodda parol ochiq yozilmagan) |

## Imkoniyatlar

**Kurs tuzilmasi — 6 qadam + yakuniy sinov**

Menyuda: *Kirish va tamoyillar · Kurs dizayni va reja · Nazariya va taqdimot · Interaktiv baholash · Raqamli muhit va media · Loyiha va himoya · Yakuniy sinov*. Har bir yo‘nalishda bir xil tartib:

1. **Mavzular** — kartochkalar; bosilganda to‘liq sahifa ochiladi (`#s3/l2` kabi havola, «Oldingi / Keyingi mavzu»).
2. **Mavzuga oid video** — chiroyli pleyer (muqova, sarlavha, muallif, davomiylik, tavsif), «Videoni ko‘rdim» belgisi. Standart videolar — ochiq ta’limiy materiallar (TED, RSA va boshqalar).
3. **Interaktiv mashqlar** — O‘UR jadvali, 12 slayd, test banki, video-dars simulyatori, rubrika va h.k.
4. **Amaliy topshiriq** — talaba javob yozib yuboradi yoki «Bajardim» deb tasdiqlaydi; holat (yuborildi / qabul qilindi / qayta ishlash) va o‘qituvchi izohi ko‘rinadi.
5. **Yakuniy sinov** — barcha 6 qadam yakunlangach ochiladi; 18 savol (har yo‘nalishdan 3 ta), aralashtirib beriladi. Natija o‘tish foizidan (standart 60%) yuqori bo‘lsa — **sertifikat**: F.I.Sh., kurs nomi, foiz, sana, noyob ID (`SE-2026-XXXX-XXXX`); ko‘rish, chop etish / PDF va PNG yuklab olish. Past natijada — «Qayta topshirish» va qaysi mavzularni qayta ko‘rish kerakligi ro‘yxati.

**Talaba:** Parametrlar — profil, natijalar (topshiriqlar holati, yakuniy sinov, sertifikat ID) va parolni o‘zgartirish. Yuqori panelda umumiy progress.

**Admin panel**
- **Statistika** — faollik, mavzu/video/topshiriq qamrovi, test va yakuniy sinov natijalari, sertifikatlar.
- **A’zolar** — qo‘shish, tahrirlash, o‘chirish; amaldagi parol; faoliyat oynasida topshiriqlar va yakuniy sinov.
- **Kurs mazmuni** — har bir yo‘nalishning nomi/tavsifi, mavzulari (qo‘shish, tahrirlash, tartiblash), **videosi** (YouTube, Vimeo yoki `assets/videos/…mp4` fayl) va **amaliy topshirig‘i**; qo‘shimcha yo‘nalish qo‘shish.
- **Amaliy topshiriqlar** — barcha javoblar, filtrlar, holat va izoh qo‘yish.
- **Test muharriri** — ikki bank: qadam testi va yakuniy sinov savollari.
- **Baholash va rubrika** — 15 ballik baholash.
- **Sozlamalar** — platforma nomi, kurs nomi (sertifikat), tashkilot, imzo egasi, o‘tish foizi; JSON eksport/import; kontentni yoki hammasini tiklash.

**O‘z videongizni qo‘shish:** faylni `assets/videos/` papkasiga joylang, GitHub’ga yuklang va Admin → Kurs mazmuni → Video maydoniga `assets/videos/fayl.mp4` deb yozing.

## Arxitektura

```
smart-talim-eok/
├── index.html              Ilova qobig‘i, skriptlarni ulaydi
├── assets/
│   ├── css/style.css       Butun dizayn: light mode, sidebar, slayd/video pleyer, mobil moslashuv
│   └── js/
│       ├── icons.js        Ichki SVG ikonkalar (tashqi kutubxonasiz)
│       ├── data.js         KURS MAZMUNI: yo‘nalishlar, mavzular, videolar, amaliy topshiriqlar, O‘UR, ma’ruza, 12 slayd, 12 + 18 test, rubrika
│       ├── store.js        localStorage ombori (v2): sessiya, sozlamalar, a’zolar, progress (mavzu, video, topshiriq, yakuniy sinov), baholar, kontent; migratsiya, JSON import/eksport
│       └── app.js          Marshrutlash, qulflash mantiqi, barcha sahifalar, admin paneli
└── README.md
```

**Ma’lumot oqimi:** `data.js` (statik mazmun) → `app.js` (holat + ko‘rinish) ↔ `store.js` (localStorage). Admin test muharriridagi o‘zgarishlar localStorage’da saqlanadi; `data.js` asl nusxa bo‘lib qoladi.

**Qulflash mantiqi:** har bo‘limning shartlari `app.js` dagi `reqs()` funksiyasida. N-bo‘lim faqat (N−1)-bo‘lim «Bo‘limni yakunlash» tugmasi bilan yakunlangach ochiladi. Admin uchun hammasi ochiq; «Talaba rejimida ko‘rish» qulflarni yoqadi.

Har bir qadamda umumiy shartlar: **barcha mavzular o‘qildi + video ko‘rildi + amaliy topshiriq yuborildi** (admin videoni yoki topshiriqni olib tashlasa, shart ham olinadi). Qo‘shimcha shartlar:

| Qadam | Ball | Qo‘shimcha shart |
|---|---|---|
| 1. Kirish va tamoyillar | 2 | O‘zlashtirish tasdig‘i |
| 2. Kurs dizayni va reja | 2 | 3 savollik mini-tekshiruv + tasdiq |
| 3. Nazariya va taqdimot | 3 | 12 slayd ko‘rildi |
| 4. Interaktiv baholash | 3 | Test ≥ 70% + moslashtirish mashqi |
| 5. Raqamli muhit va media | 2 | Video-dars ≥ 90% + platforma tasdig‘i |
| 6. Loyiha va himoya | 3 | 10 slayd ssenariysi + o‘z-o‘zini baholash + 5 bandli ro‘yxat |
| Yakuniy sinov | — | 6 qadam yakunlangan; sertifikat ≥ o‘tish foizi (standart 60%) |

## Tez-tez o‘zgartiriladigan joylar

- **Matnlar, savollar, slaydlar:** `assets/js/data.js`
- **Qadam testi chegarasi (70%):** `assets/js/app.js` → `PASS_PCT`
- **Sertifikat chegarasi, platforma va kurs nomi:** Admin → Sozlamalar (kodsiz)
- **Admin login/paroli:** `assets/js/app.js` → `ADMIN_LOGIN` va `ADMIN_PASS_HASH` (yangi parol xeshini brauzer konsolida olish: `EOK_STORE.hash('yangiParol')`)
- **Parol talablari:** `assets/js/app.js` → `PASS_MIN`, `passProblems()`
- **Ranglar:** `assets/css/style.css` → `:root` o‘zgaruvchilari

## Eslatma

Ma’lumotlar faqat brauzerning localStorage’ida saqlanadi (prototip, serversiz). Boshqa kompyuter yoki brauzerda a’zolar va progress ko‘rinmaydi — ko‘chirish uchun: Admin → Sozlamalar → JSON eksport/import. Kirish tizimi ham brauzer ichida ishlaydi: bu o‘quv prototipi, haqiqiy himoyalangan tizim emas (parollar ochiq saqlanadi, chunki admin ularni ko‘rishi talab qilingan). Barcha ma’lumotni tozalash: brauzer konsolida `localStorage.removeItem('smart-eok-trich:v1')`.

Hisobot fayli nomi formati: `TRICH_Mustaqil_Familiya_Guruh.pdf`
