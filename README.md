# Smart ta’lim EO‘K — «Smart ta’lim va o‘qitish tamoyillari»

TATU «Ta’limiy resurslarni ishlab chiqish» (TRICH) fani mustaqil topshirig‘i uchun innovatsion elektron o‘quv kursi (EO‘K) prototipi.

Toza **HTML + CSS + JavaScript** — hech qanday o‘rnatish, `npm install` yoki build talab qilinmaydi.

## Ishga tushirish

**Eng oson yo‘l:** `index.html` faylini ikki marta bosing — brauzerda ochiladi.

**Muharrir ichida:** Live Server kengaytmasi bilan `index.html` → o‘ng tugma → *Open with Live Server*. O‘zgarishlar saqlanganda sahifa avtomatik yangilanadi.

## Kirish ma’lumotlari

| Rol | Qanday kirish |
|---|---|
| Talaba | Ism-familiya, guruh va parol (birinchi kirishda profil yaratiladi) yoki **«Demo talaba»** tugmasi |
| Admin | Login `admin`, parol `admin123` yoki **«Tezkor Admin kirish»** |

## Arxitektura

```
smart-talim-eok/
├── index.html              Ilova qobig‘i, skriptlarni ulaydi
├── assets/
│   ├── css/style.css       Butun dizayn: light mode, sidebar, slayd/video pleyer, mobil moslashuv
│   └── js/
│       ├── icons.js        Ichki SVG ikonkalar (tashqi kutubxonasiz)
│       ├── data.js         KURS MAZMUNI: bo‘limlar, O‘UR, ma’ruza, 12 slayd, 12 test, video boblari, rubrika
│       ├── store.js        localStorage ombori: sessiya, foydalanuvchilar, progress, baholar
│       └── app.js          Marshrutlash, qulflash mantiqi, barcha sahifalar, admin paneli
└── README.md
```

**Ma’lumot oqimi:** `data.js` (statik mazmun) → `app.js` (holat + ko‘rinish) ↔ `store.js` (localStorage). Admin test muharriridagi o‘zgarishlar localStorage’da saqlanadi; `data.js` asl nusxa bo‘lib qoladi.

**Qulflash mantiqi:** har bo‘limning shartlari `app.js` dagi `reqs()` funksiyasida. N-bo‘lim faqat (N−1)-bo‘lim «Bo‘limni yakunlash» tugmasi bilan yakunlangach ochiladi. Admin uchun hammasi ochiq; «Talaba rejimida ko‘rish» qulflarni yoqadi.

| Bo‘lim | Ball | Yakunlash sharti |
|---|---|---|
| 1. Konseptual asos | 2 | 4 ta blok ochildi + tasdiq |
| 2. O‘UR | 2 | 3 savollik mini-tekshiruv + tasdiq |
| 3. Nazariy material | 3 | 6 qism ma’ruza + 12 slayd |
| 4. Test banki | 3 | Test ≥ 70% + moslashtirish mashqi |
| 5. Multimedia | 2 | Video ≥ 90% + platforma tasdig‘i |
| 6. Himoya | 3 | 10 slayd ssenariysi + o‘z-o‘zini baholash + 5 bandli ro‘yxat |

## Tez-tez o‘zgartiriladigan joylar

- **Matnlar, savollar, slaydlar:** `assets/js/data.js`
- **O‘tish chegarasi (70%):** `assets/js/app.js` → `PASS_PCT`
- **Admin paroli:** `assets/js/app.js` → `ADMIN_LOGIN`, `ADMIN_PASS`
- **Ranglar:** `assets/css/style.css` → `:root` o‘zgaruvchilari

## Eslatma

Ma’lumotlar faqat brauzerning localStorage’ida saqlanadi (prototip). Boshqa kompyuter yoki brauzerda progress ko‘rinmaydi. Barcha ma’lumotni tozalash: brauzer konsolida `localStorage.removeItem('smart-eok-trich:v1')`.

Hisobot fayli nomi formati: `TRICH_Mustaqil_Familiya_Guruh.pdf`
