/* ==========================================================
   TRICH loyiha hujjatlari: «Ta’limiy resurslarni ishlab chiqish» fani bo‘yicha
   15 ballik mustaqil ta’lim topshirig‘i — «Innovatsion elektron o‘quv kursini (EO‘K)
   loyihalash va prototipini yaratish».
   Bu faylda kurs pasporti, konseptual asos, TN 1–8, manbalar, platforma asoslanishi,
   hisobot tuzilmasi va titul varaq ma’lumotlari saqlanadi (app.js ularni ko‘rsatadi).
   ========================================================== */
window.EOK_TRICH = (function () {
  'use strict';

  /* 6 ta talab → platformadagi joyi (himoyada «talablar xaritasi» sifatida ko‘rsatiladi) */
  const reqs = [
    { n: 1, ball: 2, title: 'Konseptual asos', route: 'about', icon: 'compass',
      what: 'Fan va mavzu, konsepsiya, maqsad va vazifalar, maqsadli auditoriya, TN 1–8, ilmiy-metodik manbalar.',
      also: [['s1', '1-qadam: Kirish va tamoyillar']] },
    { n: 2, ball: 2, title: 'O‘quv-metodik reja (O‘UR)', route: 'our', icon: 'table',
      what: '6 modul, 14 mavzu, 100 soat (ma’ruza / amaliy / mustaqil), nazorat turlari va 15 ballik taqsimot.',
      also: [['s2', '2-qadam: interaktiv O‘UR va mini-tekshiruv']] },
    { n: 3, ball: 3, title: 'Nazariy material va taqdimot', route: 'present', icon: 'monitor',
      what: 'Mualliflik ma’ruzasi (kalit tushunchalar, sxema/jadval, xulosa, nazorat savollari) va 12 slaydli interaktiv taqdimot.',
      also: [['s3', '3-qadam: ma’ruza mavzulari']] },
    { n: 4, ball: 3, title: 'Interaktiv modul va test banki', route: 'practice', icon: 'checks',
      what: '12 + 18 = 30 ta izohli test savoli, 60% o‘tish bali, natijani hisoblash va xatolar tahlili, moslashtirish mashqi, amaliy topshiriqlar admin tekshiruvi bilan.',
      also: [['s4', '4-qadam: izohli test va moslashtirish'], ['final', 'Yakuniy sinov (18 savol)']] },
    { n: 5, ball: 2, title: 'Multimedia va platforma', route: 'media', icon: 'play',
      what: 'O‘zbek tilidagi o‘quv video namunalari, web-platforma texnologiyasi tanlovining asoslanishi va arxitekturasi.',
      also: [['s5', '5-qadam: video-pleyer va LMS taqqoslash']] },
    { n: 6, ball: 3, title: 'Prototip, hisobot va himoya', route: 'report', icon: 'award',
      what: 'TATU titul varag‘i, «TRICH_Mustaqil_Familiya_Guruh.pdf» hisobot generatori, 8–10 daqiqalik himoya rejasi va 15 ballik mezonlar.',
      also: [['s6', '6-qadam: himoya ssenariysi va o‘zini baholash']] }
  ];

  const passport = {
    rows: [
      ['Fan', '«Ta’limiy resurslarni ishlab chiqish» (TRICH)'],
      ['Mavzu (kurs nomi)', '«Smart ta’lim va o‘qitish tamoyillari»'],
      ['Loyiha turi', 'Mustaqil ta’lim topshirig‘i: innovatsion elektron o‘quv kursini (EO‘K) loyihalash va prototipini yaratish'],
      ['Oliy ta’lim muassasasi', 'Muhammad al-Xorazmiy nomidagi Toshkent axborot texnologiyalari universiteti (TATU)'],
      ['Hajmi', '100 soat: 30 ma’ruza, 30 amaliy, 40 mustaqil ta’lim'],
      ['Tuzilmasi', '6 modul (qadam), 14 mavzu, yakuniy sinov va sertifikat'],
      ['Ta’lim shakli', 'Aralash (blended) ta’lim: onlayn EO‘K + auditoriya mashg‘ulotlari'],
      ['Til', 'O‘zbek tili (lotin yozuvi); interfeys — UZ / EN / RU'],
      ['Baholash', '15 ballik rubrika; testlarda o‘tish bali 60%; sertifikat admin tasdig‘i bilan'],
      ['Platforma', 'Web-platforma (HTML5 + CSS3 + JavaScript SPA), Moodle’ga SCORM/HTML paket sifatida joylash mumkin']
    ],
    concept: 'Kurs «Smart ta’lim» konsepsiyasiga tayanadi: ta’lim jarayoni o‘quvchining darajasi, ehtiyoji va sur’atiga moslashadi (adaptivlik), real kasbiy vaziyatlar bilan bog‘lanadi (kontekstuallik), faol harakat va tezkor qayta aloqa orqali kechadi (interaktivlik) hamda istalgan vaqt, joy va qurilmada davom etadi (uzluksizlik). Kursning o‘zi ham shu to‘rt tamoyil asosida qurilgan: talaba o‘rganayotgan tamoyillarni bevosita EO‘K interfeysida his qiladi («o‘qitayotgan narsasini o‘zi namoyish etuvchi kurs»).',
    goal: 'Pedagogika va ta’lim yo‘nalishi talabalarida Smart ta’lim tamoyillari asosida innovatsion elektron o‘quv resurslarini loyihalash, yaratish, baholash va joriy etish kompetensiyasini shakllantirish.',
    tasks: [
      'Smart ta’lim konsepsiyasi, SMART modeli va to‘rt o‘qitish tamoyilining nazariy asoslarini ochib berish;',
      'o‘quv natijalarini Blum taksonomiyasi asosida loyihalash va o‘quv-metodik reja (O‘UR) tuzishni o‘rgatish;',
      'mikrota’lim va multimedia tamoyillariga mos nazariy material hamda taqdimot tayyorlash ko‘nikmasini shakllantirish;',
      'formativ baholash, izohli test banki va interaktiv mashqlar yaratishni o‘rgatish;',
      'o‘quv video va LMS / web-platformani asosli tanlash malakasini rivojlantirish;',
      'EO‘K prototipini ishlab chiqish, hisobotni rasmiylashtirish va himoya qilishga tayyorlash.'
    ],
    audience: [
      ['Asosiy auditoriya', 'Pedagogika va ta’lim yo‘nalishlari bakalavriat talabalari (2–4-kurs), bo‘lajak o‘qituvchilar.'],
      ['Qo‘shimcha auditoriya', 'Malaka oshirayotgan o‘qituvchilar, OTM metodistlari va elektron kurs mualliflari.'],
      ['Boshlang‘ich talablar', 'Kompyuter savodxonligi (B1), brauzer va ofis dasturlari bilan ishlash, pedagogika asoslari.'],
      ['Ehtiyojlar', 'Qisqa, amaliy, mobil qurilmada ham ishlaydigan kontent; tezkor qayta aloqa; o‘z sur’atida o‘qish.'],
      ['Motivatsiya', 'Sertifikat, ko‘rinadigan progress, real kasbiy vaziyatlarga asoslangan topshiriqlar.']
    ],
    outcomes: [
      { code: 'TN1', bloom: 'Tushunish', text: 'Smart ta’lim konsepsiyasi va SMART modelining tarkibiy qismlarini izohlaydi.', el: 'Kirish mavzulari, akkordeon-kartalar, SMART akronimi', assess: 'Og‘zaki so‘rov, 1-qadam topshirig‘i' },
      { code: 'TN2', bloom: 'Tahlil', text: 'Adaptivlik, kontekstuallik, interaktivlik va uzluksizlik tamoyillarini taqqoslaydi va real vaziyatda ajratadi.', el: 'Ma’ruza (6 mavzu), moslashtirish mashqi', assess: 'Keys tahlili, moslashtirish mashqi (5/5)' },
      { code: 'TN3', bloom: 'Yaratish', text: 'Blum taksonomiyasi asosida o‘quv natijalarini va modulli O‘UR jadvalini loyihalaydi.', el: 'Interaktiv O‘UR jadvali, filtrlar, mini-tekshiruv', assess: 'O‘UR jadvali, mini-tekshiruv (3 savol)' },
      { code: 'TN4', bloom: 'Qo‘llash', text: 'Mikrota’lim va multimedia tamoyillariga mos ma’ruza matni hamda 10–15 slaydli taqdimot tayyorlaydi.', el: '12 slaydli taqdimot pleyeri, ma’ruza sxema va jadvallari', assess: 'Taqdimot slaydlari (12/12), amaliy topshiriq' },
      { code: 'TN5', bloom: 'Yaratish', text: 'Izohli test topshiriqlari va formativ qayta aloqa beruvchi test banki tuzadi.', el: '12 + 18 savolli izohli test banki, mashq testi', assess: 'Test (o‘tish bali 60%), xatolar tahlili' },
      { code: 'TN6', bloom: 'Baholash', text: 'Talaba ishini mezonlar (rubrika) asosida baholaydi va asosli izoh beradi.', el: 'Amaliy topshiriqlar, admin baho va izoh oqimi, rubrika', assess: 'Amaliy topshiriqlar (0–5 baho + izoh)' },
      { code: 'TN7', bloom: 'Baholash', text: 'O‘quv video va LMS / web-platformani texnik-pedagogik mezonlar bo‘yicha tanlaydi va asoslaydi.', el: 'O‘zbekcha video-darslar, platformalar taqqoslash jadvali', assess: 'Platforma tahlili (oraliq nazorat)' },
      { code: 'TN8', bloom: 'Yaratish', text: 'EO‘K prototipini ishlab chiqadi, hisobotni rasmiylashtiradi va 8–10 daqiqada himoya qiladi.', el: 'Ishlaydigan prototip, hisobot generatori, himoya rejasi', assess: 'Yakuniy nazorat: taqdimot + PDF hisobot (15 ball)' }
    ],
    sources: [
      'Arshavskiy M. Instructional Design for ELearning: Essential Guide to Creating Successful eLearning Courses. — CreateSpace, 2013. — 296 p.',
      'Pozilova Sh. Elektron ta’lim resurslarini yaratish texnologiyalari: o‘quv qo‘llanma. — Toshkent, 2021.',
      'Horton W., Horton K. E-learning Tools and Technologies: A Consumer’s Guide for Trainers, Teachers, Educators, and Instructional Designers. — Wiley, 2003. — 640 p.',
      'Solnishkova O. V. Razrabotka elektronnyx obrazovatelnyx resursov: ucheb. posobie. — Novosibirsk: NGTU, 2016.',
      'Mayer R. E. Multimedia Learning. — 3rd ed. — Cambridge University Press, 2020.',
      'Chi M. T. H., Wylie R. The ICAP Framework: Linking Cognitive Engagement to Active Learning Outcomes // Educational Psychologist. — 2014. — Vol. 49, № 4.',
      'Sweller J. Cognitive Load Theory // Psychology of Learning and Motivation. — 2011. — Vol. 55.',
      'Anderson L. W., Krathwohl D. R. A Taxonomy for Learning, Teaching, and Assessing (Revision of Bloom’s Taxonomy). — Longman, 2001.',
      'O‘zbekiston Respublikasi Prezidentining «Raqamli O‘zbekiston — 2030» strategiyasini tasdiqlash to‘g‘risidagi PF-6079-son Farmoni, 2020-yil 5-oktabr.'
    ]
  };

  /* Multimedia va platforma asoslanishi */
  const platform = {
    why: [
      ['Kross-platformalik', 'Brauzer bo‘lgan istalgan qurilmada (kompyuter, planshet, telefon) o‘rnatishsiz ishlaydi — uzluksizlik tamoyili.'],
      ['Mustaqillik va narx', 'Server, ma’lumotlar bazasi va litsenziya talab qilmaydi; GitHub + Vercel bepul statik hostingda joylashadi.'],
      ['Tezlik', 'Bitta sahifali ilova (SPA): bo‘limlar orasida sahifa qayta yuklanmaydi, javob 100 ms dan tez.'],
      ['Moslashuvchanlik', 'Har bir interaktiv element (slayd-pleyer, izohli test, video boblari) aynan pedagogik maqsadga qarab yozilgan.'],
      ['Integratsiya', 'Tayyor paketni Moodle’ga «Fayl / HTML paket» yoki SCORM sifatida joylash mumkin; Moodle — rasmiy LMS, prototip — interaktiv modul.'],
      ['Qulaylik (a11y)', 'Tungi rejim, 3 til, matn o‘lchami, yuqori kontrast, ovozli o‘qish, klaviatura bilan boshqarish — WCAG 2.1 tavsiyalariga mos.'],
      ['Xavfsizlik', 'Rollar (talaba / admin), sessiya faqat joriy tabda, tab yopilganda avtomatik chiqish, admin amallari himoyalangan.']
    ],
    arch: [
      ['Ko‘rinish qatlami', 'index.html + style.css — semantik HTML5, CSS o‘zgaruvchilari (yorug‘ / tungi mavzu), moslashuvchan (responsive) maket.'],
      ['Mantiq qatlami', 'app.js — marshrutlash (#hash), qulflash mantiqi, sahifalar, admin panel, sertifikat oqimi.'],
      ['Kontent qatlami', 'data.js va trich.js — kurs mazmuni, test banklari, O‘UR, pasport; admin tahrirlari alohida saqlanadi.'],
      ['Ma’lumot qatlami', 'store.js — localStorage (profil, progress, baholar) va sessionStorage (sessiya); JSON eksport / import.'],
      ['Joylashtirish', 'GitHub repozitoriysi → Vercel (avtomatik deploy) yoki Moodle ichida HTML paket.']
    ]
  };

  /* Hisobot: titul varaq va tuzilma */
  const report = {
    university: 'MUHAMMAD AL-XORAZMIY NOMIDAGI TOSHKENT AXBOROT TEXNOLOGIYALARI UNIVERSITETI',
    ministry: 'O‘ZBEKISTON RESPUBLIKASI RAQAMLI TEXNOLOGIYALAR VAZIRLIGI',
    subject: '«Ta’limiy resurslarni ishlab chiqish» fanidan',
    workType: 'MUSTAQIL ISH',
    theme: 'Innovatsion elektron o‘quv kursini (EO‘K) loyihalash va prototipini yaratish: «Smart ta’lim va o‘qitish tamoyillari»',
    city: 'Toshkent – 2026'
  };

  return { reqs, passport, platform, report };
})();
