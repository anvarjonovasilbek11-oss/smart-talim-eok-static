/* ==========================================================
   Bo‘lim yakunidagi ishlar: har bir bo‘lim (1–6) uchun
   • bo‘lim testi — 5 ta izohli savol, o‘tish bali 60%;
   • 10 ta amaliy topshiriq — yozma javob (text), to‘g‘ri variantni
     tanlash (choice) yoki qadamlarni bosqichma-bosqich bajarib belgilash (steps).
   Keyingi bo‘lim faqat test topshirilib, 10/10 amaliy topshiriq bajarilgach ochiladi.
   ========================================================== */
window.EOK_SECWORK = (function () {
  'use strict';
  const T = (k, t, d, x) => Object.assign({ k, t, d }, x || {});

  const tasks = {
    s1: [
      T('text', 'Smart ta’limni o‘z so‘zingiz bilan ta’riflang', 'Smart ta’lim an’anaviy ta’limdan nimasi bilan farq qiladi? 2–3 gapda, o‘z so‘zingiz bilan yozing.', { min: 60, ph: 'Smart ta’lim — bu …' }),
      T('choice', 'SMART akronimi', 'SMART akronimidagi «A» harfi nimani anglatadi?', { o: ['Adaptive — moslashuvchan', 'Automated — avtomatlashtirilgan', 'Annual — yillik', 'Abstract — mavhum'], a: 0, e: 'S — Self-directed, M — Motivated, A — Adaptive, R — Resource-enriched, T — Technology-embedded.' }),
      T('steps', 'To‘rt tamoyilni misol bilan bog‘lang', 'Har bir tamoyil uchun kursdan bittadan misol toping va belgilang.', { s: ['Adaptivlik: qulflanadigan bo‘limlar va qayta urinish imkoniyati', 'Kontekstuallik: real vaziyatga asoslangan amaliy topshiriq', 'Interaktivlik: test, moslashtirish va slaydlar bilan ishlash', 'Uzluksizlik: progress istalgan vaqtda davom ettiriladi'] }),
      T('text', 'Maqsadli auditoriya portreti', 'Kursingiz kim uchun? Talabaning kursi, boshlang‘ich bilimi va o‘qish uchun ajrata oladigan vaqtini qisqacha yozing.', { min: 60, ph: 'Kurs … uchun mo‘ljallangan, ular …' }),
      T('choice', 'Smart ta’lim tamoyili emas', 'Quyidagilardan qaysi biri Smart ta’lim tamoyili hisoblanmaydi?', { o: ['Adaptivlik', 'Kontekstuallik', 'Interaktivlik', 'Barcha uchun bir xil, qat’iy sur’at'], a: 3, e: 'Smart ta’lim har bir talabaning sur’ati va ehtiyojiga moslashadi; qat’iy bir xil sur’at — an’anaviy yondashuv belgisi.' }),
      T('text', 'O‘quv natijasini Bloom fe’li bilan yozing', 'Kurs mavzularidan biri bo‘yicha o‘lchanadigan o‘quv natijasini yozing (masalan: «… ni tahlil qiladi», «… ni loyihalaydi»).', { min: 40, ph: 'Kurs yakunida talaba … ni …' }),
      T('steps', 'O‘quv traektoriyasini tuzing', 'Talabaning kurs boshidan sertifikatgacha bosib o‘tadigan yo‘lini tartib bilan ko‘rib chiqing.', { s: ['Kirish va diagnostika: talabaning boshlang‘ich darajasi aniqlanadi', 'Mavzular va video: nazariy asos o‘zlashtiriladi', 'Bo‘lim testi va 10 ta amaliy topshiriq bajariladi', 'Yakuniy sinov va sertifikat olinadi'] }),
      T('choice', 'Adaptiv model nimaga tayanadi?', 'Adaptiv o‘qitish modeli birinchi navbatda nimaga asoslanadi?', { o: ['Talaba natijalari va ehtiyojiga qarab mazmun va sur’atni moslashtirishga', 'Barcha talabalarga bir xil materialni berishga', 'Faqat videodarslarga', 'Faqat yakuniy imtihonga'], a: 0, e: 'Adaptiv model talabaning natijalarini kuzatib, keyingi qadamni (takrorlash, qo‘shimcha material yoki keyingi mavzu) moslashtiradi.' }),
      T('text', 'Adaptiv ssenariy', 'Bo‘lim testidan 40% olgan talaba uchun kurs qanday «javob» berishi kerak? Ikki-uch qadamni yozing.', { min: 60, ph: 'Avval …, so‘ng …' }),
      T('steps', 'O‘z-o‘zini tekshirish', 'Bo‘lim bo‘yicha o‘zingizni tekshiring va bajarilganini belgilang.', { s: ['Smart ta’lim ta’rifini yoddan ayta olaman', 'To‘rt tamoyilni misol bilan tushuntira olaman', 'Kursning maqsadli auditoriyasini bilaman', 'Adaptiv model qanday ishlashini tushuntira olaman'] })
    ],
    s2: [
      T('choice', 'Modul qanday yakunlanadi?', 'Smart EO‘Kda har bir modul (bo‘lim) nima bilan yakunlanadi?', { o: ['Nazorat: bo‘lim testi va amaliy topshiriqlar', 'Faqat video ko‘rish bilan', 'Hech qanday nazoratsiz', 'Faqat o‘qituvchi suhbati bilan'], a: 0, e: 'Har bir modul nazorat bilan yakunlanadi — natija keyingi modulni ochish sharti bo‘ladi.' }),
      T('text', 'Kurs maqsadini SMART formatida yozing', 'Kurs maqsadini aniq, o‘lchanadigan, erishiladigan, dolzarb va muddatli (SMART) qilib bir-ikki gapda yozing.', { min: 60, ph: '6 hafta davomida talaba …' }),
      T('steps', 'Modul kartasini tuzing', 'Bitta modul uchun karta tuzing va har bir bandni tayyorlaganingizni belgilang.', { s: ['Modul nomi va qisqa tavsifi', 'Modulning o‘quv maqsadi', '4 ta mavzu ro‘yxati', 'Nazorat turi: test va amaliy topshiriqlar'] }),
      T('choice', 'Mustaqil ta’lim ulushi', '100 soatlik kursda 30 soat ma’ruza, 30 soat amaliy va 40 soat mustaqil ta’lim bo‘lsa, mustaqil ta’lim ulushi qancha?', { o: ['30%', '40%', '50%', '60%'], a: 1, e: '40 / 100 = 40%. Smart kursda mustaqil ta’lim katta ulushga ega.' }),
      T('text', 'Soatlar taqsimotini asoslang', 'Bitta mavzu uchun ma’ruza, amaliy va mustaqil soatlarni qanday taqsimlaysiz va nega? Qisqacha asoslang.', { min: 60, ph: 'Mavzu uchun … soat ma’ruza, chunki …' }),
      T('choice', 'Talablar xaritasi', 'Talablar xaritasi nima uchun kerak?', { o: ['Har bir talab kursning qaysi qismida bajarilganini ko‘rsatish uchun', 'Talabalar ro‘yxatini saqlash uchun', 'Video ijro etish uchun', 'Parollarni boshqarish uchun'], a: 0, e: 'Xarita talab → bo‘lim → dalil bog‘lanishini ko‘rsatadi va hech bir talab e’tibordan chetda qolmaydi.' }),
      T('steps', 'Standartlar bilan moslashtirish', 'Kurs mazmunini ta’limiy standartlar bilan solishtiring.', { s: ['Malaka talablari va o‘quv natijalari solishtirildi', 'Har bir natija uchun baholash usuli tanlandi', 'Mavzular natijalarga bog‘landi', 'Asosiy va qo‘shimcha manbalar ko‘rsatildi'] }),
      T('text', 'Bosqichma-bosqich o‘zlashtirish', 'Nima uchun bo‘limlar ketma-ket (oldingisi yakunlangach) ochiladi? Fikringizni 2–3 gapda yozing.', { min: 60, ph: 'Bo‘limlar ketma-ket ochiladi, chunki …' }),
      T('choice', 'Keyingi bo‘lim qachon ochiladi?', 'Ushbu kursda keyingi bo‘lim qaysi shart bajarilganda ochiladi?', { o: ['Bo‘lim testi topshirilib, 10 ta amaliy topshiriqning barchasi bajarilganda', 'Bo‘limni ochishning o‘zi yetarli', 'Faqat video ko‘rilganda', 'Bir hafta o‘tgach avtomatik'], a: 0, e: 'Keyingi bo‘lim test topshirilib, amaliy topshiriqlar 10/10 bajarilgach ochiladi.' }),
      T('steps', 'O‘UR jadvalini tekshiring', 'O‘quv-metodik rejani ko‘rib chiqing va har bir bandni tekshiring.', { s: ['Jami 100 soat ekanini tekshirdim', 'Har bir mavzuda ma’ruza, amaliy va mustaqil soatlar bor', 'Oraliq va yakuniy nazorat belgilangan', '24 ta mavzu 6 ta bo‘limga taqsimlangan'] })
    ],
    s3: [
      T('text', 'Elektron ma’ruza rejasi', 'Bitta mavzu bo‘yicha elektron ma’ruza rejasini tuzing: kirish, asosiy qism, xulosa va nazorat savollari.', { min: 80, ph: '1. Kirish: … 2. Asosiy qism: … 3. Xulosa: … 4. Savollar: …' }),
      T('choice', 'Bitta slayd — nechta g‘oya?', 'Slayd dizaynida bitta slaydga nechta asosiy g‘oya joylashtirish tavsiya etiladi?', { o: ['Bitta', 'Uchta', 'Beshta', 'Qancha sig‘sa'], a: 0, e: '«Bir slayd — bir g‘oya» qoidasi idrokni yengillashtiradi va diqqatni jamlaydi.' }),
      T('steps', 'Slaydni tekshiring', 'Taqdimotdagi bitta slaydni quyidagi mezonlar bo‘yicha tekshiring.', { s: ['Matn va fon kontrasti yetarli', 'Sarlavha shrifti kamida 28 pt, matn kamida 20 pt', 'Matn qisqa: ko‘pi bilan 6 qator', 'Rasm yoki sxemaning manbasi ko‘rsatilgan'] }),
      T('choice', 'Mikroo‘quv bloki', 'Mikroo‘quv (microlearning) bloki odatda qancha davom etadi?', { o: ['5–10 daqiqa', '45 daqiqa', '2 soat', '1 kun'], a: 0, e: 'Qisqa bloklar diqqatni ushlab turadi va mobil qurilmada o‘qish uchun qulay.' }),
      T('text', 'Kalit tushuncha: ta’rif va misol', 'Bitta kalit tushunchani tanlang: ta’rifini, bitta misolini va bitta qarama-misolini yozing.', { min: 60, ph: 'Tushuncha: … Ta’rif: … Misol: … Qarama-misol: …' }),
      T('steps', 'Sxema tuzing', 'Mavzu bo‘yicha tushunchalar sxemasini (konsept-xarita) tuzing.', { s: ['Asosiy tushunchalar tanlandi (4–6 ta)', 'Tushunchalar orasidagi bog‘lanishlar chizildi', 'Har bir strelka ma’nosi yozildi', 'Sxemaga qisqa izoh qo‘shildi'] }),
      T('text', 'Nazorat savollari', 'Mustaqil o‘qish uchun mavzu bo‘yicha 3 ta nazorat savolini tuzing.', { min: 60, ph: '1. … ? 2. … ? 3. … ?' }),
      T('choice', 'ICAP modeli', 'ICAP modelida o‘quv faolligining eng yuqori darajasi qaysi?', { o: ['Interactive — hamkorlikda faol', 'Constructive — yaratuvchan', 'Active — faol', 'Passive — passiv'], a: 0, e: 'ICAP: Passive → Active → Constructive → Interactive; eng yuqorisi — Interactive.' }),
      T('text', 'Matnli qo‘llab-quvvatlash', 'Videodars yoki taqdimotga transkript va qisqa annotatsiya qo‘shish nima uchun foydali? Qisqacha yozing.', { min: 50, ph: 'Transkript …' }),
      T('steps', 'O‘z-o‘zini tekshirish', 'Bo‘lim bo‘yicha o‘zingizni tekshiring.', { s: ['Elektron ma’ruza tuzilmasini bilaman', 'Slayd dizayni qoidalarini qo‘llay olaman', 'Kalit tushunchalarni sxemada ko‘rsata olaman', 'Nazorat savollari tuza olaman'] })
    ],
    s4: [
      T('choice', 'Formativ baholash', 'Formativ baholashning asosiy maqsadi nima?', { o: ['O‘qish jarayonida qayta aloqa berib, o‘rganishni yaxshilash', 'Faqat yakuniy baho qo‘yish', 'Talabalarni saralash', 'Davomatni tekshirish'], a: 0, e: 'Formativ baholash jarayon davomida o‘tkaziladi va talabaga nima ustida ishlash kerakligini ko‘rsatadi.' }),
      T('text', 'Test savoli tuzing', 'Bitta mavzu bo‘yicha test savoli, 4 ta javob varianti va to‘g‘ri javobni yozing.', { min: 80, ph: 'Savol: … A) … B) … C) … D) … To‘g‘ri javob: …' }),
      T('steps', 'Test bankini tashkil eting', 'Test banki uchun quyidagilarni bajaring.', { s: ['Har bir savol mavzu bo‘yicha belgilandi', 'Qiyinlik darajasi ko‘rsatildi', 'Har bir savolga izoh yozildi', 'Variantlar tartibi aralashtiriladi'] }),
      T('choice', 'Distraktor', 'Test savolidagi «distraktor» nima?', { o: ['Noto‘g‘ri, lekin ishonarli javob varianti', 'To‘g‘ri javob', 'Savol matni', 'Savol uchun ajratilgan vaqt'], a: 0, e: 'Yaxshi distraktor tipik xatoga asoslanadi va bilimni aniqroq o‘lchaydi.' }),
      T('text', 'Rubrika tuzing', 'Amaliy topshiriq uchun 3 ta mezonli rubrika tuzing: har bir mezon va uning darajalari.', { min: 80, ph: '1-mezon: … (a’lo / yaxshi / qoniqarli) …' }),
      T('steps', 'Mezonli baholash', 'Topshiriqni mezonlar asosida baholash jarayonini bosqichma-bosqich bajaring.', { s: ['Mezonlar talabaga oldindan e’lon qilindi', 'Har bir mezon uchun darajalar tavsiflandi', 'Namunaviy javob tayyorlandi', 'Baho va izoh talabaga yetkazildi'] }),
      T('choice', 'O‘tish bali', '10 ta savollik testda o‘tish bali 60% bo‘lsa, kamida nechta to‘g‘ri javob kerak?', { o: ['5 ta', '6 ta', '7 ta', '8 ta'], a: 1, e: '10 × 60% = 6 ta to‘g‘ri javob.' }),
      T('text', 'Natijalarga qayta aloqa', 'Bo‘lim testidan past natija olgan talabaga qanday qayta aloqa berasiz? 2–3 gapda yozing.', { min: 60, ph: 'Avval natijani …, so‘ng …' }),
      T('steps', 'Interaktiv mashq turlari', 'Kursdagi interaktiv mashq turlarini sinab ko‘ring.', { s: ['Moslashtirish (juftlarni topish)', 'Bir nechta variantli test', 'Slaydlar bilan ishlash', 'Rubrika bo‘yicha o‘z-o‘zini baholash'] }),
      T('text', 'O‘z-o‘zini baholash', 'Bu bo‘limdagi bilimingizni qanday baholaysiz va nima uchun? Qaysi mavzuni yana takrorlash kerak?', { min: 50, ph: 'Men o‘zimni … deb baholayman, chunki …' })
    ],
    s5: [
      T('choice', 'O‘quv videosi davomiyligi', 'Onlayn o‘quv videosining tavsiya etiladigan davomiyligi qancha?', { o: ['6–10 daqiqa', '40–60 daqiqa', '2 soatdan ortiq', 'Davomiylik muhim emas'], a: 0, e: 'Qisqa videolarda diqqat yaxshi saqlanadi; uzun mavzu bir nechta qisqa videoga bo‘linadi.' }),
      T('text', 'Video ssenariy rejasi', 'Bitta mavzu bo‘yicha 6–8 daqiqalik o‘quv video ssenariysining rejasini yozing.', { min: 80, ph: '0:00 kirish … 1:00 … 5:00 xulosa …' }),
      T('steps', 'Video sifatini tekshiring', 'O‘quv videosini quyidagi mezonlar bo‘yicha tekshiring.', { s: ['Ovoz aniq, shovqin yo‘q', 'Subtitr yoki transkript mavjud', 'Video oxirida nazorat savoli bor', 'Video har qanday qurilmada ochiladi'] }),
      T('choice', 'LMS nima?', 'LMS qisqartmasi nimani anglatadi?', { o: ['Learning Management System — o‘quv jarayonini boshqarish tizimi', 'Local Media Server', 'Lesson Mark Sheet', 'Live Meeting Software'], a: 0, e: 'LMS (masalan, Moodle) kurs, foydalanuvchilar, baholash va hisobotlarni boshqaradi.' }),
      T('text', 'Platforma tanlovini asoslang', 'Kurs uchun qaysi platformani (Moodle, Google Classroom yoki web-sayt) tanlaysiz va nega? Ikki-uch dalil keltiring.', { min: 60, ph: 'Men … ni tanlayman, chunki …' }),
      T('steps', 'Bulutli muhitni sozlang', 'Kurs materiallarini bulutli muhitda joylashtirish bosqichlari.', { s: ['Materiallar papkalarga tartib bilan joylandi', 'Kirish huquqlari (ko‘rish / tahrirlash) belgilandi', 'Talabalar uchun havola tayyorlandi', 'Zaxira nusxa saqlandi'] }),
      T('choice', 'Kontrast talabi', 'WCAG AA standarti bo‘yicha oddiy matn va fon kontrasti kamida qancha bo‘lishi kerak?', { o: ['4.5 : 1', '1.5 : 1', '2 : 1', '10 : 1'], a: 0, e: 'Oddiy matn uchun 4.5:1, yirik matn uchun 3:1 kontrast tavsiya etiladi.' }),
      T('text', 'Inklyuziv moslashtirish', 'Ko‘rish yoki eshitish imkoniyati cheklangan talaba uchun kursda qanday ikki moslashtirish qilasiz?', { min: 60, ph: '1) … 2) …' }),
      T('steps', 'Xavfsizlik ro‘yxati', 'Kurs platformasi xavfsizligini tekshiring.', { s: ['Har bir foydalanuvchi kuchli parolga ega', 'Oyna yopilganda tizimdan avtomatik chiqiladi', 'Shaxsiy ma’lumotlar faqat kerakli joyda ko‘rinadi', 'Ma’lumotlarning zaxira nusxasi (eksport) olinadi'] }),
      T('choice', 'Barqaror ishlash', 'Kurs ma’lumotlarini yo‘qotmaslik uchun administrator nima qilishi kerak?', { o: ['Ma’lumotlarni muntazam eksport qilib, zaxira nusxa saqlashi', 'Brauzer tarixini o‘chirishi', 'Parollarni hammaga yuborishi', 'Hech narsa qilmasligi'], a: 0, e: 'Muntazam zaxira nusxa (JSON eksport) nosozlik bo‘lganda ma’lumotlarni tiklash imkonini beradi.' })
    ],
    s6: [
      T('steps', 'Prototipni yig‘ing', 'Ishlaydigan prototipning asosiy qismlarini tekshiring.', { s: ['6 ta bo‘lim va ularning mavzulari ochiladi', 'Bo‘lim testlari va amaliy topshiriqlar ishlaydi', 'Video va taqdimot ko‘rinadi', 'Yakuniy sinov va sertifikat ishlaydi'] }),
      T('text', 'Sinov natijalari', 'Prototipni sinab ko‘rganingizda topilgan 2 ta muammo va ularning yechimini yozing.', { min: 60, ph: '1-muammo: … Yechim: … 2-muammo: … Yechim: …' }),
      T('choice', 'Hisobot fayli nomi', 'Hisobot fayli qaysi formatda nomlanadi?', { o: ['Mustaqil_ish_Familiya_Guruh.pdf', 'hisobot.docx', 'yangi_fayl.txt', 'Familiya.jpg'], a: 0, e: 'Yagona format o‘qituvchiga ishlarni tez topish va tartiblash imkonini beradi.' }),
      T('steps', 'Titul varaqni rasmiylashtiring', 'Titul varaq tarkibini tekshiring.', { s: ['Vazirlik va universitet nomi', 'Fan / kurs va ish mavzusi', 'Bajardi va tekshirdi (F.I.Sh., guruh)', 'Shahar va yil: Toshkent – 2026'] }),
      T('text', 'Hisobot xulosasi', 'Loyihangiz bo‘yicha hisobot xulosasini 3–4 gapda yozing: nima qilindi va qanday natijaga erishildi.', { min: 80, ph: 'Loyiha davomida …' }),
      T('choice', 'Himoya nutqi davomiyligi', 'Loyiha himoyasi uchun nutq qancha davom etishi tavsiya etiladi?', { o: ['8–10 daqiqa', '1–2 daqiqa', '30 daqiqa', '1 soat'], a: 0, e: '8–10 daqiqa muammo, yechim, demo va natijani ko‘rsatish uchun yetarli.' }),
      T('text', 'Nutqning kirish qismi', 'Himoya nutqingizning kirish qismini yozing: muammo va kursning maqsadi.', { min: 60, ph: 'Hurmatli komissiya a’zolari! …' }),
      T('steps', 'Himoya taqdimoti tuzilmasi', 'Himoya taqdimotini quyidagi tartibda tayyorlang.', { s: ['Muammo va dolzarblik', 'Maqsad va vazifalar', 'Yechim: kurs tuzilmasi va platforma', 'Demo, natijalar va xulosa'] }),
      T('choice', 'Sertifikat sharti', 'Sertifikat olish uchun qaysi shart bajarilishi kerak?', { o: ['Yakuniy sinovda kamida 60% natija va o‘qituvchi tasdig‘i', 'Faqat ro‘yxatdan o‘tish', 'Faqat videolarni ko‘rish', 'Birinchi bo‘limni yakunlash'], a: 0, e: 'Sertifikat yakuniy sinovdan o‘tgach, o‘qituvchi tasdig‘idan keyin beriladi.' }),
      T('text', 'Loyihani baholash', 'Loyihangizning eng kuchli tomoni nima va uni qanday rivojlantirish mumkin?', { min: 60, ph: 'Kuchli tomoni — …, rivojlantirish uchun …' })
    ]
  };
  Object.keys(tasks).forEach(s => tasks[s].forEach((t, i) => { t.id = 't' + (i + 1); }));

  const Q = (q, o, a, e) => ({ q, o, a, e });
  const tests = {
    s1: [
      Q('Smart ta’limning asosiy g‘oyasi nima?', ['Ta’limni talabaning ehtiyoji, sur’ati va kontekstiga moslashtirish', 'Darsga kompyuter olib kirish', 'Darslarni faqat onlayn o‘tish', 'Imtihonlarni bekor qilish'], 0, 'Texnologiya maqsad emas, vosita: asosiysi — moslashuvchan, talabaga yo‘naltirilgan ta’lim.'),
      Q('Smart ta’limning to‘rt asosiy tamoyili qaysi qatorda to‘g‘ri berilgan?', ['Adaptivlik, kontekstuallik, interaktivlik, uzluksizlik', 'Tezlik, arzonlik, qat’iylik, bir xillik', 'Ma’ruza, seminar, imtihon, baho', 'Video, audio, matn, rasm'], 0, 'Kurs aynan shu to‘rt tamoyilga quriladi.'),
      Q('Maqsadli auditoriyani aniqlash nima uchun kerak?', ['Mazmun, qiyinlik va formatni talabaga moslashtirish uchun', 'Talabalar sonini kamaytirish uchun', 'Faqat hisobot uchun', 'Kerak emas'], 0, 'Auditoriya — kurs dizaynining boshlang‘ich nuqtasi.'),
      Q('O‘quv natijasi qanday yozilishi kerak?', ['O‘lchanadigan fe’l bilan: «tahlil qiladi», «loyihalaydi»', '«Biladi» va «tushunadi» kabi umumiy so‘zlar bilan', 'Faqat mavzu nomi bilan', 'Baholashsiz'], 0, 'O‘lchanadigan natijani tekshirish va baholash mumkin.'),
      Q('Adaptiv modelda testdan past natija olgan talabaga nima taklif qilinadi?', ['Takrorlash materiali va qayta urinish', 'Kursdan chiqarish', 'Keyingi bo‘limga o‘tkazib yuborish', 'Hech narsa'], 0, 'Adaptiv model bo‘shliqni to‘ldirishga yordam beradi.')
    ],
    s2: [
      Q('EO‘K arxitekturasining asosiy birligi nima?', ['Modul (bo‘lim): mavzular, mashqlar va nazorat', 'Faqat video', 'Foydalanuvchi paroli', 'Sertifikat'], 0, 'Kurs modullarga, modul esa mavzu va nazoratlarga bo‘linadi.'),
      Q('O‘UR (o‘quv-metodik reja) nimani ko‘rsatadi?', ['Mavzular, soatlar taqsimoti va nazorat turlarini', 'Talabalar parollarini', 'Faqat adabiyotlar ro‘yxatini', 'Dars jadvalidagi xonalarni'], 0, 'O‘UR — kursning soatlar va nazorat bo‘yicha «xaritasi».'),
      Q('Ushbu kursning umumiy hajmi qancha?', ['100 soat: 30 ma’ruza, 30 amaliy, 40 mustaqil', '36 soat', '200 soat', '10 soat'], 0, 'Jami 100 soat, 24 mavzu.'),
      Q('Talablar xaritasining vazifasi nima?', ['Har bir talab qayerda va qanday bajarilganini ko‘rsatish', 'Talabalarni guruhlarga bo‘lish', 'Videoni siqish', 'Dizayn ranglarini tanlash'], 0, 'Xarita talab bilan kurs qismlarini bog‘laydi.'),
      Q('Bosqichma-bosqich o‘zlashtirish mantiqi nimani ta’minlaydi?', ['Yangi bilim oldingi o‘zlashtirilgan bilimga tayanishini', 'Barcha bo‘limlarni bir vaqtda ochishni', 'Testlarsiz o‘tishni', 'Faqat oxirgi bo‘limni o‘qishni'], 0, 'Shuning uchun keyingi bo‘lim oldingisi yakunlangach ochiladi.')
    ],
    s3: [
      Q('Strukturalangan elektron ma’ruzaning to‘g‘ri tuzilmasi qaysi?', ['Kirish → asosiy qism → xulosa → nazorat savollari', 'Faqat matn', 'Faqat rasmlar', 'Savollar → kirish'], 0, 'Aniq tuzilma o‘qishni va qaytib ko‘rishni osonlashtiradi.'),
      Q('Slayd dizaynida qaysi qoida to‘g‘ri?', ['Bir slayd — bir asosiy g‘oya', 'Slaydga iloji boricha ko‘p matn joylash', 'Kichik shrift ishlatish', 'Kontrastsiz ranglar'], 0, 'Kam va aniq matn diqqatni jamlaydi.'),
      Q('Konsept-xarita (sxema) nimaga yordam beradi?', ['Tushunchalar orasidagi bog‘lanishlarni ko‘rsatishga', 'Parolni eslab qolishga', 'Videoni tezlashtirishga', 'Hech narsaga'], 0, 'Sxema tuzilmani vizual ko‘rsatadi.'),
      Q('ICAP modelida eng samarali faollik darajasi qaysi?', ['Interactive', 'Passive', 'Active', 'Constructive'], 0, 'Hamkorlikdagi faol ish eng chuqur o‘zlashtirishni beradi.'),
      Q('Mustaqil o‘qish uchun eng foydali vosita qaysi?', ['Nazorat savollari va o‘z-o‘zini tekshirish', 'Faqat sarlavhalarni o‘qish', 'Materialni yuklab qo‘yish', 'O‘qishni keyinga qoldirish'], 0, 'O‘z-o‘zini tekshirish bilimdagi bo‘shliqni ko‘rsatadi.')
    ],
    s4: [
      Q('Formativ va summativ baholashning farqi nimada?', ['Formativ — jarayon davomida qayta aloqa, summativ — yakuniy natija', 'Farqi yo‘q', 'Formativ — faqat yakunda', 'Summativ — faqat og‘zaki'], 0, 'Ikkalasi ham kerak, lekin maqsadi har xil.'),
      Q('Yaxshi test savolida nima bo‘lishi kerak?', ['Bitta aniq to‘g‘ri javob va ishonarli distraktorlar', 'Bir nechta to‘g‘ri javob', 'Noaniq savol matni', 'Faqat «ha / yo‘q»'], 0, 'Aniq savol bilimni to‘g‘ri o‘lchaydi.'),
      Q('Rubrika nima?', ['Mezonlar va darajalar asosidagi baholash jadvali', 'Test savoli', 'Video turi', 'Parol talabi'], 0, 'Rubrika baholashni shaffof va adolatli qiladi.'),
      Q('Avtomatik tekshiruvning afzalligi nima?', ['Talaba natijani darhol ko‘radi va izoh oladi', 'O‘qituvchi kerak bo‘lmaydi', 'Savollar soni kamayadi', 'Natija saqlanmaydi'], 0, 'Tezkor qayta aloqa o‘rganishni kuchaytiradi.'),
      Q('Natijalar tahlilidan keyin nima qilinadi?', ['Qiyin mavzular takrorlanadi va mashqlar moslashtiriladi', 'Natijalar o‘chiriladi', 'Hech narsa', 'Test bekor qilinadi'], 0, 'Tahlil kursni yaxshilash uchun asos bo‘ladi.')
    ],
    s5: [
      Q('O‘quv videosini samarali qiladigan omil qaysi?', ['Qisqa davomiylik va oxirida nazorat savoli', 'Uzunligi 2 soat', 'Ovozsiz tasvir', 'Subtitrsiz'], 0, 'Qisqa va interaktiv video yaxshi o‘zlashtiriladi.'),
      Q('LMS platformaning asosiy vazifasi nima?', ['Kurs, foydalanuvchi, baholash va hisobotlarni boshqarish', 'Faqat video saqlash', 'Faqat chat', 'O‘yin o‘ynash'], 0, 'LMS — o‘quv jarayonini boshqarish tizimi.'),
      Q('Inklyuzivlikni ta’minlash uchun nima qilinadi?', ['Kontrast, matnni ovozda o‘qish, shrift o‘lchami va subtitrlar', 'Faqat rangli rasmlar', 'Kichik shrift', 'Faqat sichqoncha bilan boshqarish'], 0, 'Maxsus imkoniyatlar paneli shunday sozlamalarni beradi.'),
      Q('Bulutli muhitning afzalligi nima?', ['Materiallarga istalgan joydan, istalgan qurilmadan kirish', 'Faqat bitta kompyuterda ishlash', 'Internetsiz ham ishlamaydi', 'Ma’lumotni yo‘qotish'], 0, 'Bulut uzluksiz ta’limni qo‘llab-quvvatlaydi.'),
      Q('Platforma xavfsizligi uchun qaysi chora to‘g‘ri?', ['Kuchli parol va oyna yopilganda tizimdan chiqish', 'Parolni hammaga aytish', 'Bitta umumiy login', 'Zaxira nusxasiz ishlash'], 0, 'Har bir foydalanuvchining o‘z hisobi va kuchli paroli bo‘lishi kerak.')
    ],
    s6: [
      Q('Prototipni sinashdan maqsad nima?', ['Xatolarni topib, foydalanuvchi uchun qulaylikni tekshirish', 'Hisobot hajmini oshirish', 'Dizaynni o‘zgartirmaslik', 'Vaqt o‘tkazish'], 0, 'Sinov ishlaydigan va qulay mahsulot berish uchun kerak.'),
      Q('Yakuniy hisobot tarkibida nima bo‘lishi shart?', ['Titul varaq, kirish, asosiy qism, xulosa va manbalar', 'Faqat rasmlar', 'Faqat xulosa', 'Faqat titul varaq'], 0, 'To‘liq tuzilma ishni baholashni osonlashtiradi.'),
      Q('Himoya taqdimoti qaysi tartibda tuziladi?', ['Muammo → maqsad → yechim → demo → natija', 'Natija → savollar → muammo', 'Faqat demo', 'Tartib muhim emas'], 0, 'Mantiqiy ketma-ketlik tinglovchiga tushunarli.'),
      Q('Loyiha qanday baholanadi?', ['Rubrikadagi mezonlar bo‘yicha', 'Faqat taqdimot dizayni bo‘yicha', 'Tasodifiy', 'Faqat hajmi bo‘yicha'], 0, 'Mezonlar oldindan ma’lum va shaffof bo‘ladi.'),
      Q('Sertifikat qachon beriladi?', ['Yakuniy sinovdan kamida 60% olib, o‘qituvchi tasdiqlagach', 'Ro‘yxatdan o‘tgan zahoti', 'Birinchi mavzudan keyin', 'Hech qachon'], 0, 'Sertifikatda noyob ID va amal qilish muddati ko‘rsatiladi.')
    ]
  };

  return { tasks, tests };
})();
