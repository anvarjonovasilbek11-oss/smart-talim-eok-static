/* ==========================================================
   Kurs mazmuni: «Smart ta’lim va o‘qitish tamoyillari»
   Barcha matnlar shu faylda — Admin test muharriri savollarni
   localStorage’da alohida saqlaydi, bu fayl esa asl nusxa.
   ========================================================== */
window.EOK_DATA = (function () {
  'use strict';

  const sections = [
    { id: 's1', num: 1, title: 'Smart ta’lim konsepsiyasi va pedagogik asoslari', short: 'Smart ta’lim konsepsiyasi', points: 2, icon: 'target', color: '#4338ca',
      lead: 'Smart ta’lim mohiyati va to‘rt tamoyili, maqsadli auditoriya va o‘quv traektoriyasi, kutiladigan natijalar hamda adaptiv o‘qitish modeli.' },
    { id: 's2', num: 2, title: 'Smart kurs loyihalash va o‘quv-metodik reja (O‘UR)', short: 'Smart kurs loyihalash', points: 2, icon: 'table', color: '#0e7490',
      lead: 'Smart EO‘K arxitekturasi va modullari, O‘UR va soatlar taqsimoti, talablar xaritasi hamda bosqichma-bosqich o‘zlashtirish mantiqi.' },
    { id: 's3', num: 3, title: 'Raqamli nazariy kontent va vizual taqdimot', short: 'Raqamli kontent va taqdimot', points: 3, icon: 'book', color: '#7c3aed',
      lead: 'Strukturalangan elektron ma’ruza, slayd dizayni, kalit tushunchalar va sxemalar hamda 12 slaydli interaktiv taqdimot.' },
    { id: 's4', num: 4, title: 'Smart baholash va interaktiv mashqlar', short: 'Smart baholash', points: 3, icon: 'checks', color: '#059669',
      lead: 'Interaktiv mashqlar, test banki va avtomatik tekshiruv, mezonli baholash hamda natijalar tahlili va qayta aloqa.' },
    { id: 's5', num: 5, title: 'Smart raqamli muhit va multimedia resurslar', short: 'Smart raqamli muhit', points: 2, icon: 'play', color: '#d97706',
      lead: 'O‘quv videolari, LMS va bulutli muhit, foydalanuvchi qulayligi va inklyuzivlik hamda xavfsiz va barqaror ishlash.' },
    { id: 's6', num: 6, title: 'Smart loyiha prototipi, hisobot va himoya', short: 'Smart loyiha va himoya', points: 3, icon: 'award', color: '#be123c',
      lead: 'Ishlaydigan prototipni yig‘ish va sinash, hisobot va titul, himoya nutqi hamda loyihani baholash va sertifikatlash.' }
  ];

  /* ---------- 1-bo‘lim ---------- */
  const s1 = {
    passport: [
      ['Kurs nomi', '«Smart ta’lim va o‘qitish tamoyillari»'],
      ['Fan', 'Ta’limiy resurslarni ishlab chiqish (TRICH)'],
      ['Hajmi', '100 soat: 30 ma’ruza, 30 amaliy, 40 mustaqil ta’lim'],
      ['Shakli', 'Aralash ta’lim (blended), 6 hafta'],
      ['Til', 'O‘zbek tili (lotin yozuvi)'],
      ['Baholash', 'Mezonlar asosida rubrika, o‘tish chegarasi 60%']
    ],
    blocks: [
      { title: 'Smart ta’lim konsepsiyasi va kurs maqsadi', icon: 'compass', html: `
        <p><b>Smart ta’lim</b> — ta’lim jarayonini raqamli muhitda, o‘quvchining ehtiyoji, sur’ati va kontekstiga moslashgan holda, istalgan vaqt va joyda davom ettiriladigan qilib tashkil etish modeli. Bu shunchaki «darsga kompyuter olib kirish» emas: texnologiya pedagogik maqsadga xizmat qilganda gina ta’lim «aqlli» bo‘ladi.</p>
        <p>Konsepsiya Janubiy Koreyaning 2011-yilgi <i>Smart Education</i> strategiyasida <b>SMART</b> akronimi orqali tizimlashtirilgan:</p>
        <div class="acro">
          <div><b>S</b><span>Self-directed — o‘zini o‘zi boshqaruvchi</span></div>
          <div><b>M</b><span>Motivated — motivatsiyalangan</span></div>
          <div><b>A</b><span>Adaptive — moslashuvchan</span></div>
          <div><b>R</b><span>Resource-enriched — resurslarga boy</span></div>
          <div><b>T</b><span>Technology-embedded — texnologiyaga singdirilgan</span></div>
        </div>
        <h4>Kurs maqsadi</h4>
        <p>Talabalarda Smart ta’limning asosiy tamoyillari — <b>adaptivlik, kontekstuallik, interaktivlik va uzluksizlik</b> — haqida tizimli bilim shakllantirish hamda ularni elektron o‘quv kursini loyihalashda qo‘llash ko‘nikmasini rivojlantirish.</p>
        <h4>Vazifalar</h4>
        <ul class="ticks">
          <li>Smart ta’limning nazariy asoslari va rivojlanish bosqichlarini ochib berish;</li>
          <li>o‘qitish tamoyillarini real ta’lim vaziyatlariga tatbiq etishni o‘rgatish;</li>
          <li>mikrota’lim, formativ baholash va multimedia tamoyillari asosida kontent yaratishni mashq qildirish;</li>
          <li>LMS platformasini pedagogik va texnik mezonlar bo‘yicha tanlashga o‘rgatish;</li>
          <li>EO‘K prototipini loyihalash, taqdim etish va himoya qilish ko‘nikmasini shakllantirish.</li>
        </ul>` },
      { title: 'Maqsadli auditoriya', icon: 'users', html: `
        <div class="aud">
          <div class="aud-card"><span class="aud-ic">${'1'}</span><h4>Pedagogik yo‘nalish talabalari</h4><p>3–4-kurs bakalavrlar (kasb ta’limi, axborot texnologiyalari ta’limi). Asosiy auditoriya: kursni to‘liq o‘tib, o‘z EO‘K prototipini yaratadi.</p></div>
          <div class="aud-card"><span class="aud-ic">2</span><h4>Amaldagi o‘qituvchilar</h4><p>Maktab, kollej va OTM o‘qituvchilari malaka oshirish doirasida. Ular uchun 2–4-bo‘limlar amaliy qo‘llanma vazifasini bajaradi.</p></div>
          <div class="aud-card"><span class="aud-ic">3</span><h4>Raqamli ta’lim metodistlari</h4><p>Ta’lim muassasalarida LMS va elektron kontentni boshqaruvchi mutaxassislar. 5–6-bo‘limlar platforma tanlash va sifat nazorati uchun.</p></div>
        </div>
        <h4>Boshlang‘ich talablar</h4>
        <ul class="ticks">
          <li>pedagogika va didaktika asoslari bo‘yicha bazaviy bilim;</li>
          <li>kompyuter va internetdan ishonchli foydalanish;</li>
          <li>haftasiga 8–10 soat mustaqil o‘qishga tayyorlik.</li>
        </ul>` },
      { title: 'Kutiladigan o‘quv natijalari', icon: 'grad', html: `
        <div class="outcomes">
          <div class="oc"><h4><span class="tag indigo">Bilim</span> Talaba biladi</h4><ul>
            <li>Smart ta’lim konsepsiyasi va SMART modelining tarkibiy qismlarini;</li>
            <li>adaptivlik, kontekstuallik, interaktivlik va uzluksizlik tamoyillarining mazmunini;</li>
            <li>kognitiv yuklama nazariyasi va Mayerning multimedia tamoyillarini;</li>
            <li>formativ va summativ baholash farqini.</li></ul></div>
          <div class="oc"><h4><span class="tag emerald">Ko‘nikma</span> Talaba bajara oladi</h4><ul>
            <li>o‘quv-metodik reja (O‘UR) va modul tuzilmasini loyihalash;</li>
            <li>mikrota’lim formatida nazariy material va taqdimot tayyorlash;</li>
            <li>izohli qayta aloqaga ega test banki tuzish;</li>
            <li>LMS platformalarini mezonlar asosida solishtirish.</li></ul></div>
          <div class="oc"><h4><span class="tag amber">Malaka</span> Talaba qo‘llay oladi</h4><ul>
            <li>Smart tamoyillarga asoslangan EO‘K prototipini mustaqil yaratish;</li>
            <li>kursni o‘quv analitikasi asosida takomillashtirish;</li>
            <li>loyihani 8–10 daqiqada asoslab himoya qilish.</li></ul></div>
        </div>` },
      { title: 'Tamoyillar va kurs dizayni matritsasi', icon: 'layers', html: `
        <p>Har bir tamoyil bu kursning interfeysi va mazmunida aniq mexanizm orqali amalga oshirilgan:</p>
        <div class="scroll"><table class="tbl">
          <thead><tr><th>Tamoyil</th><th>Kursdagi mexanizm</th><th>Qayerda</th></tr></thead>
          <tbody>
            <tr><td><b>Adaptivlik</b></td><td>Test natijasiga ko‘ra qayta urinish, izohlar orqali bo‘shliqni to‘ldirish</td><td>4-bo‘lim</td></tr>
            <tr><td><b>Kontekstuallik</b></td><td>Real dars vaziyatlari asosidagi moslashtirish mashqi</td><td>4-bo‘lim</td></tr>
            <tr><td><b>Interaktivlik</b></td><td>Slayd-pleyer, boblarga bo‘lingan video, filtrlanadigan O‘UR jadvali</td><td>2, 3, 5-bo‘limlar</td></tr>
            <tr><td><b>Uzluksizlik</b></td><td>Progress brauzerda saqlanadi, to‘xtagan joydan davom etiladi</td><td>Butun kurs</td></tr>
            <tr><td><b>Bosqichma-bosqichlik</b></td><td>Oldingi bo‘lim yakunlanmasa keyingisi qulflangan</td><td>Menyu, yo‘l xaritasi</td></tr>
            <tr><td><b>Mikrota’lim</b></td><td>Akkordeonlar, kartochkalar, 12 ta qisqa slayd, 6 bobli video</td><td>1, 3, 5-bo‘limlar</td></tr>
          </tbody></table></div>` }
    ]
  };

  /* ---------- 2-bo‘lim: O‘UR ---------- */
  /* 6 modul = kursning 6 qadami (TRICH mustaqil ta’lim topshirig‘i) */
  const modules = [
    { id: 'M1', sec: 's1', title: 'Smart ta’lim konsepsiyasi va pedagogik asoslari', tn: ['TN1', 'TN2'] },
    { id: 'M2', sec: 's2', title: 'Smart kurs loyihalash va O‘UR', tn: ['TN3'] },
    { id: 'M3', sec: 's3', title: 'Raqamli nazariy kontent va vizual taqdimot', tn: ['TN2', 'TN4'] },
    { id: 'M4', sec: 's4', title: 'Smart baholash va interaktiv mashqlar', tn: ['TN5', 'TN6'] },
    { id: 'M5', sec: 's5', title: 'Smart raqamli muhit va multimedia resurslar', tn: ['TN7'] },
    { id: 'M6', sec: 's6', title: 'Smart loyiha prototipi, hisobot va himoya', tn: ['TN8'] }
  ];
  /* Jami 100 soat: 30 ma’ruza + 30 amaliy + 40 mustaqil ta’lim */
  const plan = [
    { n: 1, m: 'M1', topic: 'Smart ta’lim mohiyati va tamoyillari', lec: 2, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Og‘zaki so‘rov' },
    { n: 2, m: 'M1', topic: 'Maqsadli auditoriya va o‘quv traektoriyasi', lec: 1, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Auditoriya tahlili' },
    { n: 3, m: 'M1', topic: 'Kutiladigan o‘quv natijalari', lec: 1, pr: 1, ind: 1, ctrl: 'Joriy', form: 'TN jadvali' },
    { n: 4, m: 'M1', topic: 'Adaptiv va moslashuvchan o‘qitish modeli', lec: 2, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Keys tahlili' },
    { n: 5, m: 'M2', topic: 'Smart EO‘K arxitekturasi va modullari', lec: 1, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Modullar sxemasi' },
    { n: 6, m: 'M2', topic: 'O‘quv-metodik reja va soatlar taqsimoti', lec: 2, pr: 2, ind: 1, ctrl: 'Joriy', form: 'O‘UR jadvali' },
    { n: 7, m: 'M2', topic: 'Ta’limiy standartlar va talablar xaritasi', lec: 1, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Talablar xaritasi' },
    { n: 8, m: 'M2', topic: 'Bosqichma-bosqich o‘zlashtirish mantiqi', lec: 1, pr: 1, ind: 1, ctrl: 'Joriy', form: 'Mini-tekshiruv' },
    { n: 9, m: 'M3', topic: 'Strukturalangan elektron ma’ruza yaratish', lec: 2, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Elektron ma’ruza' },
    { n: 10, m: 'M3', topic: 'Vizual taqdimot va slayd dizayni', lec: 1, pr: 2, ind: 2, ctrl: 'Joriy', form: '12 slaydli taqdimot' },
    { n: 11, m: 'M3', topic: 'Kalit tushunchalar va sxematik tahlil', lec: 1, pr: 1, ind: 1, ctrl: 'Joriy', form: 'Tushunchalar xaritasi' },
    { n: 12, m: 'M3', topic: 'Mustaqil o‘qish va o‘z-o‘zini tekshirish', lec: 1, pr: 1, ind: 2, ctrl: 'Oraliq', form: 'Mini-loyiha' },
    { n: 13, m: 'M4', topic: 'Interaktiv mashqlar va faol o‘rganish', lec: 1, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Interaktiv mashq' },
    { n: 14, m: 'M4', topic: 'Test banki va avtomatik tekshiruv', lec: 1, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Test banki tuzish' },
    { n: 15, m: 'M4', topic: 'Amaliy topshiriqlar va mezonli baholash', lec: 1, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Rubrika' },
    { n: 16, m: 'M4', topic: 'Natijalarni tahlil qilish va qayta aloqa', lec: 1, pr: 1, ind: 1, ctrl: 'Joriy', form: 'Mashq testi' },
    { n: 17, m: 'M5', topic: 'O‘quv videolari va media kontent', lec: 1, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Video-dars ssenariysi' },
    { n: 18, m: 'M5', topic: 'LMS platforma va bulutli muhit', lec: 2, pr: 1, ind: 1, ctrl: 'Oraliq', form: 'Platforma tahlili' },
    { n: 19, m: 'M5', topic: 'Foydalanuvchi qulayligi va inklyuzivlik', lec: 1, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Qulaylik tekshiruvi' },
    { n: 20, m: 'M5', topic: 'Xavfsizlik va barqaror ishlash', lec: 1, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Xavfsizlik ro‘yxati' },
    { n: 21, m: 'M6', topic: 'Ishlaydigan prototipni yig‘ish va sinash', lec: 1, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Ishlaydigan prototip' },
    { n: 22, m: 'M6', topic: 'Yakuniy hisobot va titul rasmiylashtiruvi', lec: 1, pr: 1, ind: 2, ctrl: 'Joriy', form: 'PDF hisobot' },
    { n: 23, m: 'M6', topic: 'Himoya taqdimoti va nutq tuzilmasi', lec: 1, pr: 1, ind: 1, ctrl: 'Joriy', form: 'Himoya taqdimoti' },
    { n: 24, m: 'M6', topic: 'Loyihani baholash va sertifikatlash', lec: 2, pr: 1, ind: 1, ctrl: 'Yakuniy', form: 'Yakuniy sinov' }
  ];
  const control = [
    { type: 'Joriy', weight: 40, color: '#4338ca', text: 'Har mavzu oxirida: so‘rov, keys, test va amaliy topshiriqlar. Formativ xarakterda — xatolar izoh bilan qaytariladi.' },
    { type: 'Oraliq', weight: 30, color: '#0e7490', text: '7- va 12-mavzulardan so‘ng: interaktiv mini-loyiha hamda LMS / web-platformalar tahlili.' },
    { type: 'Yakuniy', weight: 30, color: '#d97706', text: '14-mavzu: EO‘K prototipi taqdimoti (8–10 daqiqa) va PDF hisobot, rubrika mezonlari bo‘yicha.' }
  ];
  const s2check = [
    { q: 'Kursning umumiy hajmi necha soat?', opts: ['60 soat', '80 soat', '100 soat'], a: 2,
      ok: 'To‘g‘ri: 30 ma’ruza + 30 amaliy + 40 mustaqil = 100 soat.', no: 'Jadval pastidagi «Jami» qatoriga qarang: 30 + 30 + 40.' },
    { q: 'Oraliq nazorat qaysi mavzulardan keyin o‘tkaziladi?', opts: ['3 va 6', '7 va 12', '10 va 14'], a: 1,
      ok: 'To‘g‘ri: 7-mavzu (mini-loyiha) va 12-mavzu (platforma tahlili).', no: 'Jadvalni «Oraliq» nazorat turi bo‘yicha filtrlang.' },
    { q: 'Yakuniy nazorat shakli qanday?', opts: ['Yozma imtihon', 'Taqdimot + PDF hisobot', 'Og‘zaki so‘rov'], a: 1,
      ok: 'To‘g‘ri: prototip himoyasi va PDF hisobot.', no: '14-mavzu qatoridagi «Nazorat shakli» ustunini ko‘ring.' }
  ];

  /* ---------- 3-bo‘lim: ma’ruza ---------- */
  const lecture = {
    title: 'Smart ta’lim tamoyillari: adaptivlik, kontekstuallik, interaktivlik va uzluksizlik',
    parts: [
      { title: 'Kirish', time: 4, html: `
        <p>XXI asrda bilimning eskirish sur’ati tezlashdi: talaba oliygohda o‘rgangan texnologiyalarning bir qismi u bitirgunga qadar yangilanadi. Bunday sharoitda ta’limning vazifasi faqat bilim berish emas, balki <b>mustaqil o‘rganish qobiliyatini</b> shakllantirishdan iborat.</p>
        <p>An’anaviy auditoriya modeli barcha talabani bir xil sur’atda, bir xil materialda va bir xil vaqtda o‘qitadi. Natijada kuchli talaba zerikadi, qiynalayotgan talaba esa ortda qoladi. Smart ta’lim bu muammoga texnologiya va pedagogikani birlashtirgan holda javob beradi.</p>
        <div class="callout indigo"><b>Asosiy g‘oya.</b> Texnologiya o‘z-o‘zidan ta’limni yaxshilamaydi. U to‘rtta pedagogik tamoyil — adaptivlik, kontekstuallik, interaktivlik va uzluksizlik — ni amalga oshirish vositasi bo‘lgandagina samara beradi.</div>
        <p>Ushbu ma’ruzada har bir tamoyilning mohiyati, nazariy asosi, amaliy mexanizmlari va EO‘K loyihalashdagi o‘rni ko‘rib chiqiladi.</p>` },
      { title: 'Adaptivlik', time: 6, html: `
        <p><b>Adaptivlik</b> — o‘quv jarayonining mazmuni, sur’ati, murakkablik darajasi va yo‘nalishini o‘quvchining joriy bilim darajasi, ehtiyojlari va natijalariga moslashtirish.</p>
        <h4>Nazariy asos</h4>
        <p>B. Blumning <i>to‘liq o‘zlashtirish</i> (mastery learning) g‘oyasiga ko‘ra, yetarli vaqt va mos yordam berilsa, talabalarning aksariyati yuqori natijaga erisha oladi. L. Vigotskiyning <i>yaqin rivojlanish zonasi</i> esa topshiriq talaba mustaqil bajara oladigan darajadan biroz yuqori bo‘lishi va kerakli yordam (scaffolding) bilan qo‘llab-quvvatlanishi lozimligini ko‘rsatadi.</p>
        <h4>Mexanizmlar</h4>
        <ul class="ticks">
          <li><b>Diagnostika:</b> kirish testi boshlang‘ich darajani aniqlaydi;</li>
          <li><b>Tarmoqlanish:</b> natijaga ko‘ra qo‘shimcha yoki murakkabroq material tavsiya etiladi;</li>
          <li><b>Shartli kirish:</b> keyingi modul oldingi modul o‘zlashtirilgandan so‘ng ochiladi;</li>
          <li><b>Sur’at erkinligi:</b> talaba materialga o‘ziga qulay tezlikda qaytadi.</li>
        </ul>
        <div class="callout emerald"><b>Amaliyotda.</b> Bu kursda 4-bo‘lim testidan 60% dan kam natija olgan talaba izohlarni o‘qib qayta urinadi, 5-bo‘lim esa test o‘tilmaguncha ochilmaydi.</div>
        <h4>Kalit tushunchalar</h4>
        <dl class="kdl">
          <div><dt>Adaptiv trayektoriya</dt><dd>talaba natijasiga qarab tuziladigan individual o‘quv yo‘li.</dd></div>
          <div><dt>Mastery learning</dt><dd>keyingi mavzuga faqat oldingisi o‘zlashtirilgach o‘tish.</dd></div>
          <div><dt>Yaqin rivojlanish zonasi</dt><dd>talaba yordam bilan bajara oladigan, lekin hali mustaqil bajara olmaydigan vazifalar sohasi.</dd></div>
          <div><dt>Shartli kirish</dt><dd>LMS’da resursni shart bajarilgandan keyin ochish mexanizmi.</dd></div>
        </dl>
        <h4>Sxema: adaptiv sikl</h4>
        <div class="lscheme"><span>Diagnostika</span><i>→</i><span>Individual yo‘l</span><i>→</i><span>Mashq</span><i>→</i><span>Qayta aloqa</span><i>→</i><span>Keyingi daraja</span></div>
        <div class="callout indigo"><b>Xulosa.</b> Adaptivlik — «hammaga bir xil» emas, «har kimga o‘z vaqtida, o‘z darajasida» tamoyili; EO‘K’da u diagnostika, shartli kirish va qayta urinish orqali amalga oshadi.</div>
        <h4>Nazorat savollari</h4>
        <ol class="qlist"><li>Adaptivlik va differensial o‘qitish qanday farqlanadi?</li><li>Mastery learning g‘oyasini EO‘K’da qaysi mexanizm amalga oshiradi?</li><li>Adaptiv siklning qaysi bosqichi qayta aloqaga javob beradi?</li></ol>` },
      { title: 'Kontekstuallik', time: 5, html: `
        <p><b>Kontekstuallik</b> — o‘quv materialini o‘quvchining real hayoti, kasbiy faoliyati va madaniy muhiti bilan bog‘lash. Bilim aniq vaziyatda qo‘llanganda chuqurroq va uzoqroq saqlanadi.</p>
        <h4>Nazariy asos</h4>
        <p>J. Lave va E. Venger ilgari surgan <i>vaziyatli ta’lim</i> (situated learning) nazariyasiga ko‘ra, bilim u qo‘llaniladigan amaliy hamjamiyat ichida shakllanadi. Dj. Dyuining «tajriba orqali o‘rganish» g‘oyasi ham shu asosga tayanadi.</p>
        <h4>Mexanizmlar</h4>
        <ul class="ticks">
          <li>real vaziyatlarga asoslangan keys va stsenariylar;</li>
          <li>kasbiy vazifalarni simulyatsiya qiluvchi topshiriqlar;</li>
          <li>joylashuv, qurilma va vaqtni hisobga oluvchi kontent (masalan, mobil formatdagi qisqa mashqlar);</li>
          <li>mahalliy misollar: o‘zbek maktablari, OTM va korxonalari tajribasi.</li>
        </ul>
        <div class="callout emerald"><b>Amaliyotda.</b> Moslashtirish mashqida talaba abstrakt ta’rifni emas, balki real dars vaziyatini tahlil qilib, unda qaysi tamoyil ishlayotganini aniqlaydi.</div>
        <h4>Kalit tushunchalar</h4>
        <dl class="kdl">
          <div><dt>Vaziyatli ta’lim</dt><dd>bilim u qo‘llaniladigan real faoliyat ichida shakllanishi (Lave, Venger).</dd></div>
          <div><dt>Keys-stadi</dt><dd>real muammoli vaziyat tavsifi asosida tahlil va qaror qabul qilish.</dd></div>
          <div><dt>Kasbiy simulyatsiya</dt><dd>bo‘lajak kasbiy vazifani xavfsiz muhitda mashq qilish.</dd></div>
        </dl>
        <h4>Jadval: an’anaviy va kontekstual yondashuv</h4>
        <table class="tbl compact ltbl"><thead><tr><th>Mezon</th><th>An’anaviy</th><th>Kontekstual</th></tr></thead><tbody>
          <tr><td>Material</td><td>Abstrakt ta’riflar</td><td>Real vaziyat va keyslar</td></tr>
          <tr><td>Talaba roli</td><td>Tinglovchi</td><td>Muammoni hal qiluvchi</td></tr>
          <tr><td>Natija</td><td>Yodlash</td><td>Ko‘chirish (transfer) va qo‘llash</td></tr></tbody></table>
        <div class="callout indigo"><b>Xulosa.</b> Kontent talabaning kasbiy kelajagi bilan bog‘langanda motivatsiya va bilimni qo‘llash ko‘nikmasi oshadi.</div>
        <h4>Nazorat savollari</h4>
        <ol class="qlist"><li>Vaziyatli ta’lim nazariyasining asosiy g‘oyasi nima?</li><li>O‘z fanigizdan kontekstual keysga misol keltiring.</li><li>Kontekstuallikni EO‘K’da qaysi topshiriq turlari ta’minlaydi?</li></ol>` },
      { title: 'Interaktivlik', time: 6, html: `
        <p><b>Interaktivlik</b> — o‘quvchining material, o‘qituvchi va boshqa o‘quvchilar bilan faol o‘zaro ta’siri. Passiv tinglash o‘rnini harakat, qaror qabul qilish va hamkorlik egallaydi.</p>
        <h4>Nazariy asos: ICAP modeli</h4>
        <p>M. Chi va R. Uayli (2014) o‘quv faolligini to‘rt darajaga ajratgan va yuqori darajadagi faollik chuqurroq o‘rganishga olib kelishini ko‘rsatgan:</p>
        <div class="icap">
          <div><b>P</b>assive<span>Tinglaydi, o‘qiydi</span></div>
          <div><b>A</b>ctive<span>Belgilaydi, takrorlaydi</span></div>
          <div><b>C</b>onstructive<span>Tushuntiradi, yangi g‘oya yaratadi</span></div>
          <div><b>I</b>nteractive<span>Hamkorlikda bilim quradi</span></div>
        </div>
        <h4>Mexanizmlar</h4>
        <ul class="ticks">
          <li>darhol izohli qayta aloqa beruvchi testlar (formativ baholash);</li>
          <li>sudrab-tashlash, moslashtirish, stsenariy tanlash mashqlari;</li>
          <li>boblarga bo‘lingan, savollar bilan to‘xtaydigan video;</li>
          <li>forum, onlayn doska va o‘zaro baholash (peer review).</li>
        </ul>
        <h4>Kalit tushunchalar</h4>
        <dl class="kdl">
          <div><dt>ICAP</dt><dd>Passive → Active → Constructive → Interactive: faollik darajalari ierarxiyasi.</dd></div>
          <div><dt>Formativ qayta aloqa</dt><dd>javobdan so‘ng darhol beriladigan «nima uchun» izohi.</dd></div>
          <div><dt>Peer review</dt><dd>talabalarning bir-birining ishini mezon asosida baholashi.</dd></div>
        </dl>
        <div class="callout indigo"><b>Xulosa.</b> Interaktivlik — tugma bosish emas, balki talabaning fikrlashini faollashtiradigan topshiriq; har bir interaktiv element ICAP darajasini oshirishga xizmat qilishi kerak.</div>
        <h4>Nazorat savollari</h4>
        <ol class="qlist"><li>ICAP modelining to‘rt darajasini misollar bilan tushuntiring.</li><li>Izohli test ICAP’ning qaysi darajasini ta’minlaydi?</li><li>Video-darsni qanday qilib interaktiv qilish mumkin?</li></ol>` },
      { title: 'Uzluksizlik', time: 5, html: `
        <p><b>Uzluksizlik</b> — ta’lim jarayonining vaqt, joy va qurilmadan qat’i nazar davom etishi hamda inson hayoti davomida (lifelong learning) uzilmasligi.</p>
        <h4>Ikki o‘lchov</h4>
        <ul class="ticks">
          <li><b>Texnik uzluksizlik:</b> progress saqlanadi, talaba telefonda boshlagan darsni kompyuterda to‘xtagan joyidan davom ettiradi (anytime, anywhere, any device);</li>
          <li><b>Pedagogik uzluksizlik:</b> modullar o‘zaro bog‘langan, har yangi mavzu oldingisiga tayanadi; kurs tugagach ham resurslar va hamjamiyat mavjud bo‘ladi.</li>
        </ul>
        <h4>Vositalar</h4>
        <p>Bulutli LMS, mobil ilovalar, xAPI va LRS (o‘quv tajribasini yozib boruvchi standart va ombor), mikrosertifikatlar hamda raqamli portfoliolar uzluksizlikni ta’minlaydi.</p>
        <div class="callout emerald"><b>Amaliyotda.</b> Ushbu prototip progress, javoblar va sarflangan vaqtni brauzer xotirasida saqlaydi: sahifa yangilansa ham ish yo‘qolmaydi.</div>
        <h4>Kalit tushunchalar</h4>
        <dl class="kdl">
          <div><dt>Lifelong learning</dt><dd>inson hayoti davomida uzluksiz o‘qish.</dd></div>
          <div><dt>Mikrota’lim</dt><dd>5–10 daqiqalik, bitta maqsadga qaratilgan o‘quv bo‘lagi.</dd></div>
          <div><dt>xAPI / LRS</dt><dd>o‘quv tajribasini qayd etish standarti va uning ma’lumotlar ombori.</dd></div>
          <div><dt>Mikrosertifikat</dt><dd>kichik, aniq kompetensiyani tasdiqlovchi raqamli hujjat.</dd></div>
        </dl>
        <h4>Jadval: uzluksizlik vositalari</h4>
        <table class="tbl compact ltbl"><thead><tr><th>Vosita</th><th>Uzluksizlikka hissasi</th></tr></thead><tbody>
          <tr><td>Bulutli LMS</td><td>istalgan qurilmadan kirish, progress saqlanishi</td></tr>
          <tr><td>Mobil ilova</td><td>yo‘lda, oflayn rejimda o‘qish</td></tr>
          <tr><td>Mikrosertifikat va portfolio</td><td>kurs tugagach ham natijalarni namoyish etish</td></tr></tbody></table>
        <div class="callout indigo"><b>Xulosa.</b> Uzluksizlik texnik (qurilma, vaqt) va pedagogik (mavzular bog‘liqligi, umrbod ta’lim) o‘lchovlarda ta’minlanadi.</div>
        <h4>Nazorat savollari</h4>
        <ol class="qlist"><li>Texnik va pedagogik uzluksizlikka bittadan misol keltiring.</li><li>Mikrota’lim nima uchun uzluksizlikni qo‘llab-quvvatlaydi?</li><li>xAPI an’anaviy baholar jurnalidan nimasi bilan farq qiladi?</li></ol>` },
      { title: 'Xulosa va savollar', time: 4, html: `
        <p>To‘rt tamoyil alohida emas, tizim sifatida ishlaydi: <b>adaptivlik</b> «kimga, qancha» savoliga, <b>kontekstuallik</b> «nima uchun, qayerda» savoliga, <b>interaktivlik</b> «qanday» savoliga, <b>uzluksizlik</b> esa «qachon va qancha davom etadi» savoliga javob beradi.</p>
        <div class="sumgrid">
          <div><b>Adaptivlik</b><span>Kimga, qancha?</span></div>
          <div><b>Kontekstuallik</b><span>Nima uchun, qayerda?</span></div>
          <div><b>Interaktivlik</b><span>Qanday?</span></div>
          <div><b>Uzluksizlik</b><span>Qachon, qancha vaqt?</span></div>
        </div>
        <h4>Nazorat savollari</h4>
        <ol class="qlist">
          <li>Adaptivlik va differensial o‘qitishning farqi nimada?</li>
          <li>Vaziyatli ta’lim nazariyasi EO‘K kontentiga qanday talablar qo‘yadi?</li>
          <li>ICAP modelining qaysi darajasini onlayn testlar ta’minlaydi va nega?</li>
          <li>Texnik va pedagogik uzluksizlikka bittadan misol keltiring.</li>
          <li>O‘z EO‘K loyihangizda qaysi tamoyil eng kuchsiz ifodalangan va uni qanday kuchaytirasiz?</li>
        </ol>
        <h4>Asosiy adabiyotlar</h4>
        <ul class="refs">
          <li>Mayer R. E. <i>Multimedia Learning</i>. 3rd ed. Cambridge University Press, 2020.</li>
          <li>Chi M. T. H., Wylie R. The ICAP Framework. <i>Educational Psychologist</i>, 2014, 49(4).</li>
          <li>Sweller J. Cognitive Load Theory. <i>Psychology of Learning and Motivation</i>, 2011, 55.</li>
          <li>Lave J., Wenger E. <i>Situated Learning</i>. Cambridge University Press, 1991.</li>
          <li>Mishra P., Koehler M. TPACK. <i>Teachers College Record</i>, 2006, 108(6).</li>
        </ul>` }
    ]
  };

  /* ---------- 3-bo‘lim: 12 slayd ---------- */
  const slides = [
    { layout: 'cover', kicker: 'Ma’ruza taqdimoti', title: 'Smart ta’lim tamoyillari', sub: 'Adaptivlik · Kontekstuallik · Interaktivlik · Uzluksizlik', note: 'TRICH fani · Innovatsion EO‘K prototipi' },
    { layout: 'bullets', kicker: 'Muammo', title: 'Nega an’anaviy model yetarli emas?', bullets: ['Barcha uchun bir xil sur’at va mazmun', 'Talaba asosan passiv tinglovchi', 'Qayta aloqa kechikadi: xato imtihonda bilinadi', 'O‘qish auditoriya va dars jadvali bilan cheklangan'] },
    { layout: 'grid', kicker: 'Model', title: 'SMART: besh tarkibiy qism', items: [['S', 'O‘zini boshqarish'], ['M', 'Motivatsiya'], ['A', 'Adaptivlik'], ['R', 'Resurslarga boylik'], ['T', 'Texnologiya']] },
    { layout: 'grid', kicker: 'Umumiy ko‘rinish', title: 'To‘rt asosiy tamoyil', items: [['1', 'Adaptivlik — kimga, qancha'], ['2', 'Kontekstuallik — nima uchun'], ['3', 'Interaktivlik — qanday'], ['4', 'Uzluksizlik — qachon']] },
    { layout: 'flow', kicker: '1-tamoyil', title: 'Adaptivlik qanday ishlaydi', steps: ['Diagnostika', 'Shaxsiy trayektoriya', 'Mashq', 'Qayta aloqa', 'Keyingi daraja'] },
    { layout: 'bullets', kicker: '1-tamoyil', title: 'Adaptivlik amaliyotda', bullets: ['Kirish testi bo‘yicha boshlang‘ich modul tanlanadi', 'Shartli kirish: 60% dan keyin keyingi bo‘lim', 'Qiynalganga qo‘shimcha resurs, kuchliga murakkab topshiriq', 'Nazariy asos: Blum, Vigotskiy (scaffolding)'] },
    { layout: 'bullets', kicker: '2-tamoyil', title: 'Kontekstuallik', bullets: ['Bilim real vaziyatda qo‘llanganda mustahkamlanadi', 'Keyslar, simulyatsiyalar, kasbiy stsenariylar', 'Mahalliy misollar va madaniy kontekst', 'Nazariy asos: Lave va Venger, vaziyatli ta’lim'] },
    { layout: 'flow', kicker: '3-tamoyil', title: 'Interaktivlik: ICAP modeli', steps: ['Passive', 'Active', 'Constructive', 'Interactive'] },
    { layout: 'bullets', kicker: '4-tamoyil', title: 'Uzluksizlik', bullets: ['Istalgan vaqt, joy va qurilmada', 'Progress saqlanadi, to‘xtagan joydan davom', 'Umrbod ta’lim: mikrosertifikat, portfolio', 'Vositalar: bulutli LMS, mobil ilova, xAPI va LRS'] },
    { layout: 'grid', kicker: 'Texnologiyalar', title: 'Tamoyillarni ta’minlovchi vositalar', items: [['LMS', 'Shartli kirish, kurs tuzilmasi'], ['AI', 'Tavsiya va tutor tizimlari'], ['xAPI', 'O‘quv tajribasini qayd etish'], ['Mobil', 'Mikrota’lim, bildirishnomalar']] },
    { layout: 'bullets', kicker: 'Ushbu kursda', title: 'Prototipda tamoyillar qanday qo‘llangan', bullets: ['Qulflangan bo‘limlar: bosqichma-bosqich o‘zlashtirish', 'Izohli test va moslashtirish mashqi', 'Boblarga bo‘lingan video va konspekt', 'Progress, ball va vaqt real vaqtda ko‘rinadi'] },
    { layout: 'cover', kicker: 'Xulosa', title: 'Texnologiya — vosita, tamoyil — maqsad', sub: 'Savollar va muhokama', note: 'Keyingi qadam: 4-bo‘lim, test banki' }
  ];

  /* ---------- 4-bo‘lim: test banki (12 savol) ---------- */
  const questions = [
    { q: 'SMART modelidagi «A» harfi nimani anglatadi?', o: ['Active — faol', 'Adaptive — moslashuvchan', 'Assessment — baholash', 'Automated — avtomatlashtirilgan'], a: 1, p: 'SMART modeli',
      e: 'SMART: Self-directed, Motivated, Adaptive, Resource-enriched, Technology-embedded. «A» — Adaptive: ta’lim talabaning darajasi va ehtiyojiga moslashadi. Faollik muhim, lekin u interaktivlik tamoyiliga tegishli.' },
    { q: 'Adaptiv ta’limning asosiy mohiyati nimada?', o: ['Barcha talabalarga bir xil materialni bir vaqtda berish', 'Mazmun, sur’at va yo‘nalishni talabaning darajasi va natijalariga moslashtirish', 'Darslarni faqat onlayn o‘tkazish', 'Baholashni to‘liq avtomatlashtirish'], a: 1, p: 'Adaptivlik',
      e: 'Adaptivlik — individual moslashuv. Onlayn format yoki avtomatik baholash uning vositasi bo‘lishi mumkin, lekin mohiyati emas.' },
    { q: 'Kontekstuallik tamoyiliga qaysi misol eng to‘g‘ri keladi?', o: ['Talaba ta’riflarni yod oladi', 'Bo‘lajak o‘qituvchi real dars videosini tahlil qilib, o‘z sinfi uchun reja tuzadi', 'Talaba testni ikki marta ishlaydi', 'Ma’ruza PDF faylga aylantiriladi'], a: 1, p: 'Kontekstuallik',
      e: 'Vaziyatli ta’lim nazariyasiga ko‘ra bilim real kasbiy vaziyatda qo‘llanganda mustahkamlanadi. Yodlash va formatni o‘zgartirish kontekst yaratmaydi.' },
    { q: 'ICAP modelida o‘quv faolligining eng yuqori darajasi qaysi?', o: ['Passive', 'Active', 'Constructive', 'Interactive'], a: 3, p: 'Interaktivlik',
      e: 'Chi va Uayli modelida Interactive — hamkorlikda yangi bilim qurish — eng yuqori daraja. Constructive (mustaqil tushuntirish) undan bir pog‘ona past.' },
    { q: 'Formativ baholashning asosiy vazifasi nima?', o: ['Kurs oxirida yakuniy baho qo‘yish', 'Talabalarni reytingda saralash', 'O‘quv jarayonida tezkor qayta aloqa berib, o‘rganishni yaxshilash', 'Sertifikat berish uchun asos yaratish'], a: 2, p: 'Formativ qayta aloqa',
      e: 'Formativ baholash — «o‘rganish uchun baholash»: jarayon davomida xatoni ko‘rsatadi va tuzatishga yordam beradi. Yakuniy baho va reyting summativ baholashga xos.' },
    { q: 'Mikrota’lim moduliga xos xususiyat qaysi?', o: ['60–90 daqiqalik uzluksiz ma’ruza', 'Bir nechta mavzuni qamrab olgan katta bo‘lim', '3–10 daqiqalik, bitta aniq o‘quv maqsadiga qaratilgan qisqa birlik', 'Faqat matndan iborat qo‘llanma'], a: 2, p: 'Mikrota’lim',
      e: 'Mikrota’lim materialni kichik, maqsadli birliklarga bo‘ladi. Bu kognitiv yuklamani kamaytiradi va mobil, uzluksiz o‘qishga qulay.' },
    { q: 'Kognitiv yuklama nazariyasi (J. Svaller) bo‘yicha begona (extraneous) yuklamani qanday kamaytirish mumkin?', o: ['Ekranga iloji boricha ko‘p ma’lumot joylash', 'Mavzuga aloqasiz bezak, animatsiya va ortiqcha matnni olib tashlash', 'Barcha matnni bosh harflarda yozish', 'Har slaydga fon musiqasi qo‘shish'], a: 1, p: 'Kognitiv yuklama',
      e: 'Begona yuklama o‘rganishga xizmat qilmaydigan elementlardan kelib chiqadi. Ularni olib tashlash ishchi xotirani asosiy materialga bo‘shatadi.' },
    { q: 'R. Mayerning multimedia tamoyillaridan «signalizatsiya» (signaling) nimani talab qiladi?', o: ['Muhim ma’lumotni sarlavha, rang yoki ko‘rsatkich bilan ajratib ko‘rsatish', 'Videoni ovozsiz qilish', 'Matn va rasmni alohida sahifalarga ajratish', 'Har bir slaydda kamida 10 ta punkt berish'], a: 0, p: 'Multimedia tamoyillari',
      e: 'Signalizatsiya — o‘quvchi diqqatini asosiy elementga yo‘naltiruvchi vizual yoki ovozli belgi. Matn va rasmni ajratish esa «yaqinlik» (contiguity) tamoyiliga zid.' },
    { q: 'Uzluksizlik tamoyili nimani ta’minlaydi?', o: ['Darslar faqat dars jadvali bo‘yicha o‘tishini', 'O‘qishning istalgan vaqt, joy va qurilmada davom etishi va umrbod ta’limni', 'Kursning bir kunda tugashini', 'Talabaning tanaffussiz o‘qishini'], a: 1, p: 'Uzluksizlik',
      e: 'Uzluksizlik texnik (progress saqlanishi, ko‘p qurilma) va pedagogik (modullar bog‘liqligi, lifelong learning) o‘lchovga ega. Tanaffussiz o‘qish bilan aralashtirmang.' },
    { q: 'EO‘Kda oldingi bo‘lim o‘zlashtirilmaguncha keyingisi ochilmasligi qaysi yondashuvga asoslanadi?', o: ['Teskari sinf (flipped classroom)', 'To‘liq o‘zlashtirish (mastery learning)', 'Gamifikatsiya', 'Aqliy hujum'], a: 1, p: 'Bosqichma-bosqichlik',
      e: 'B. Blumning mastery learning yondashuvi talaba keyingi bosqichga oldingisini belgilangan darajada o‘zlashtirgandan keyin o‘tishini talab qiladi.' },
    { q: 'TPACK modeli qaysi bilimlar integratsiyasini ifodalaydi?', o: ['Texnologik, pedagogik va fan mazmuni bilimlari', 'Texnik, amaliy va kommunikativ bilimlar', 'Nazariy, psixologik va iqtisodiy bilimlar', 'Dasturlash, dizayn va marketing'], a: 0, p: 'Raqamli pedagogika',
      e: 'TPACK (Mishra va Koehler, 2006): Technological, Pedagogical And Content Knowledge — o‘qituvchi uchala sohani birgalikda qo‘llay olishi kerak.' },
    { q: 'O‘quv analitikasi (learning analytics) nima uchun qo‘llaniladi?', o: ['Talabalar haqida reklama ma’lumotini to‘plash uchun', 'O‘quvchi faoliyati ma’lumotlarini yig‘ib, tahlil qilib, ta’limni takomillashtirish uchun', 'Faqat davomatni nazorat qilish uchun', 'Kurs narxini belgilash uchun'], a: 1, p: 'Shaxsiylashtirish',
      e: 'O‘quv analitikasi progress, vaqt va natijalarni tahlil qilib, qiynalayotgan talabani erta aniqlash va kursni yaxshilashga xizmat qiladi.' }
  ];

  /* ---------- 4-bo‘lim: moslashtirish mashqi ---------- */
  const matchOptions = ['Adaptivlik', 'Kontekstuallik', 'Interaktivlik', 'Uzluksizlik', 'Mikrota’lim'];
  const matching = [
    { k: 'm1', s: 'Platforma diagnostik test natijasiga ko‘ra kuchli talabaga murakkabroq topshiriq, qiynalayotgan talabaga qo‘shimcha video tavsiya qiladi.', a: 'Adaptivlik',
      e: 'Mazmun va murakkablik talaba darajasiga moslashtirilmoqda.' },
    { k: 'm2', s: 'Bo‘lajak o‘qituvchilar real maktab darsining videosini tahlil qilib, o‘z sinfi uchun dars rejasini tuzadi.', a: 'Kontekstuallik',
      e: 'Bilim real kasbiy vaziyatga bog‘lanmoqda — vaziyatli ta’lim.' },
    { k: 'm3', s: 'Talabalar onlayn doskada guruh bo‘lib keys yechadi va bir-birining yechimiga izoh yozadi.', a: 'Interaktivlik',
      e: 'Hamkorlikda bilim qurish — ICAP modelidagi Interactive daraja.' },
    { k: 'm4', s: 'Talaba darsni avtobusda telefonda boshlab, uyda noutbukda to‘xtagan joyidan davom ettiradi.', a: 'Uzluksizlik',
      e: 'Joy va qurilmadan qat’i nazar o‘qish uzilmayapti.' },
    { k: 'm5', s: 'Murakkab mavzu 5 daqiqalik 6 ta qisqa videoga bo‘linib, har biri bitta aniq maqsadga qaratildi.', a: 'Mikrota’lim',
      e: 'Kichik, maqsadli birliklar kognitiv yuklamani kamaytiradi.' }
  ];

  /* ---------- 5-bo‘lim: video ---------- */
  const video = {
    title: 'Video-dars: Adaptiv o‘quv trayektoriyasini loyihalash',
    duration: 360,
    chapters: [
      { t: 0, title: 'Kirish va dars maqsadi', scene: 'intro',
        subs: ['Assalomu alaykum! Bugun adaptiv o‘quv trayektoriyasini loyihalaymiz.', 'Darsdan so‘ng siz diagnostikadan qayta aloqagacha bo‘lgan zanjirni tuza olasiz.', 'Dars 6 bobdan iborat, har biri bitta qadamga bag‘ishlangan.'],
        note: 'Maqsad: diagnostika → trayektoriya → qayta aloqa → analitika zanjirini tushunish.' },
      { t: 45, title: 'Diagnostik test', scene: 'diag',
        subs: ['Birinchi qadam — boshlang‘ich darajani aniqlash.', '5–8 savollik qisqa kirish testi yetarli.', 'Natija talabani uch guruhdan biriga yo‘naltiradi.'],
        note: 'Kirish testi 5–8 savol; natija bo‘yicha boshlang‘ich, o‘rta, ilg‘or guruh.' },
      { t: 110, title: 'Trayektoriyaning tarmoqlanishi', scene: 'branch',
        subs: ['Har guruh uchun mos boshlang‘ich modul tanlanadi.', 'Boshlang‘ich guruh qo‘shimcha misollar bilan boshlaydi.', 'Ilg‘or guruh nazariyani o‘tkazib, amaliy keysga o‘tadi.'],
        note: 'Tarmoqlanish: shartli kirish qoidalari bilan LMS’da sozlanadi.' },
      { t: 185, title: 'Qayta aloqa nuqtalari', scene: 'feedback',
        subs: ['Har mikromodul oxirida qisqa nazorat savoli bo‘lsin.', 'Javobdan so‘ng darhol izoh: nima uchun to‘g‘ri yoki noto‘g‘ri.', 'Xato bo‘lsa, talaba tegishli materialga qaytariladi.'],
        note: 'Formativ qayta aloqa: darhol, izohli, tamoyilga bog‘langan.' },
      { t: 260, title: 'Analitika paneli', scene: 'analytics',
        subs: ['O‘qituvchi panelida progress, vaqt va ball ko‘rinadi.', 'Qiynalayotgan talabani erta aniqlash mumkin.', 'Ma’lumotlar asosida kurs mazmuni yaxshilanadi.'],
        note: 'Ko‘rsatkichlar: progress %, test natijasi, sarflangan vaqt.' },
      { t: 320, title: 'Xulosa', scene: 'summary',
        subs: ['Adaptiv trayektoriya to‘rt qadamdan iborat.', 'Endi o‘z kursingiz uchun shunday zanjir chizing.', 'Rahmat! Keyingi qadam — platforma tanlash.'],
        note: 'Topshiriq: o‘z EO‘K mavzungiz uchun 4 qadamli zanjir chizing.' }
    ]
  };

  const platforms = {
    criteria: ['Litsenziya', 'SCORM / xAPI', 'Shartli kirish (qulflash)', 'O‘quv analitikasi', 'Joylashtirish'],
    rows: [
      { id: 'moodle', name: 'Moodle', vals: ['Ochiq kodli (GPL), bepul', 'SCORM, xAPI plaginlari', 'Ha: faoliyat va bo‘lim darajasida', 'Hisobotlar, plaginlar', 'O‘z serveri yoki MoodleCloud'] },
      { id: 'canvas', name: 'Canvas LMS', vals: ['Ochiq yadro + pullik bulut', 'SCORM (LTI orqali)', 'Ha: modul talablari', 'Kurs analitikasi', 'Asosan bulut'] },
      { id: 'classroom', name: 'Google Classroom', vals: ['Google Workspace for Education', 'Yo‘q (qo‘shimcha ilova orqali)', 'Cheklangan', 'Oddiy baholar jurnali', 'Faqat bulut'] },
      { id: 'spa', name: 'Ushbu SPA prototip', vals: ['Mualliflik, ochiq', 'Moodle’ga HTML/SCORM paket sifatida', 'Ha: qat’iy ketma-ketlik', 'Progress, vaqt, ball paneli', 'Statik hosting yoki LMS ichida'] }
    ],
    choice: {
      title: 'Tanlov: Moodle + mualliflik SPA moduli',
      tech: ['Ochiq kod va bepul litsenziya — OTM byudjeti uchun maqbul;', 'SCORM/xAPI orqali ushbu interaktiv prototipni kurs ichiga joylash mumkin;', 'Faoliyatni yakunlash va shartli kirish bosqichma-bosqich qulflashni qo‘llab-quvvatlaydi;', 'O‘zbek tili paketi va keng foydalanuvchilar hamjamiyati mavjud.'],
      ped: ['Adaptivlik: shartli kirish va guruhlarga ajratish;', 'Interaktivlik: H5P, forum, vikilar, o‘zaro baholash (Workshop);', 'Formativ qayta aloqa: savol banki va izohli testlar;', 'Uzluksizlik: rasmiy mobil ilova va oflayn rejim.']
    }
  };

  /* ---------- 6-bo‘lim ---------- */
  const defense = [
    { t: 30, title: 'Titul: mavzu, muallif, guruh', thesis: 'Kurs nomi, fan (TRICH), muallif F.I.Sh., guruh, ilmiy rahbar. Bir jumlada: kurs nimani hal qiladi.' },
    { t: 60, title: 'Muammo va dolzarblik', thesis: 'An’anaviy modelning kamchiliklari: bir xil sur’at, passiv talaba, kech qayta aloqa. Smart ta’lim bunga qanday javob beradi.' },
    { t: 60, title: 'Konseptual asos', thesis: 'Maqsad, vazifalar, maqsadli auditoriya va bilim/ko‘nikma/malaka darajasidagi natijalar.' },
    { t: 60, title: 'O‘quv-metodik reja', thesis: '6 modul, 24 mavzu, 100 soat (30 ma’ruza, 30 amaliy, 40 mustaqil); joriy, oraliq va yakuniy nazorat.' },
    { t: 60, title: 'Nazariy material va taqdimot', thesis: 'Ma’ruza tuzilmasi va 12 slaydli taqdimot; mikrota’lim va signalizatsiya tamoyillari qanday qo‘llangan.' },
    { t: 90, title: 'Interaktiv modul va test banki', thesis: '12 ta izohli savol, 60% o‘tish chegarasi, qayta urinish, moslashtirish mashqi. Bir savolni jonli ko‘rsatish.' },
    { t: 60, title: 'Multimedia va platforma', thesis: 'Boblarga bo‘lingan video-dars va Moodle tanlovining texnik-pedagogik asoslari.' },
    { t: 90, title: 'Prototip demonstratsiyasi', thesis: 'Login → qulflangan bo‘lim ogohlantirishi → test → progress paneli → Admin baholash. Jonli namoyish.' },
    { t: 30, title: 'O‘z-o‘zini baholash', thesis: 'Rubrika bo‘yicha o‘z bahoingiz va eng kuchli/kuchsiz jihat.' },
    { t: 30, title: 'Xulosa va savollar', thesis: 'Asosiy natija, keyingi rivojlanish rejasi (AI tavsiyalar, xAPI analitika). Savollarga tayyorlik.' }
  ];
  const report = {
    structure: ['Titul varaq', 'Mundarija', 'Kirish: dolzarblik va maqsad', '1. Konseptual asos', '2. O‘quv-metodik reja', '3. Nazariy material va taqdimot', '4. Interaktiv modul va test banki', '5. Multimedia va platforma tanlovi', '6. Prototip tavsifi va skrinshotlar', 'Xulosa', 'Foydalanilgan adabiyotlar', 'Ilovalar: prototip havolasi, QR-kod'],
    format: [['Format', 'A4, PDF'], ['Shrift', 'Times New Roman, 14 pt'], ['Interval', '1,5'], ['Hoshiyalar', 'chap 30 mm, o‘ng 15 mm, yuqori va past 20 mm'], ['Hajm', '15–25 bet (ilovalarsiz)'], ['Fayl nomi', 'TRICH_Mustaqil_Familiya_Guruh.pdf']]
  };
  const checklist = [
    'Prototip havolasi yoki fayli ishlaydi va tekshirildi',
    'Hisobot PDF formatda, to‘g‘ri nom bilan saqlandi',
    'Himoya taqdimoti 10 slayd, 8–10 daqiqaga mo‘ljallangan',
    'Test bankida kamida 10 ta izohli savol bor',
    'Adabiyotlar ro‘yxati va manbalarga havolalar tekshirildi'
  ];

  /* ---------- Baholash rubrikasi ---------- */
  const rubric = [
    { id: 'c1', sec: 's1', title: 'Konseptual asos', max: 2, levels: ['Maqsad, auditoriya va natijalar aniq, Smart tamoyillariga bog‘langan', 'Qisman yoritilgan yoki tamoyillarga bog‘lanmagan', 'Mavjud emas'] },
    { id: 'c2', sec: 's2', title: 'O‘quv-metodik reja', max: 2, levels: ['Modullar, soatlar va nazorat turlari to‘liq va mantiqiy', 'Jadval to‘liq emas yoki soatlar mos kelmaydi', 'Mavjud emas'] },
    { id: 'c3', sec: 's3', title: 'Nazariy material va taqdimot', max: 3, levels: ['Mualliflik matni va 10–15 slayd, mikrota’lim tamoyillari bilan', 'Material bor, lekin tuzilma yoki slaydlar yetarli emas', 'Ko‘chirma yoki mavjud emas'] },
    { id: 'c4', sec: 's4', title: 'Interaktiv modul va test banki', max: 3, levels: ['10+ izohli savol, qayta urinish, amaliy interaktiv mashq', 'Savollar bor, izoh yoki interaktivlik yetishmaydi', '10 tadan kam savol'] },
    { id: 'c5', sec: 's5', title: 'Multimedia va platforma', max: 2, levels: ['Multimedia namunasi va platforma tanlovi asoslangan', 'Biri yo‘q yoki asoslanmagan', 'Mavjud emas'] },
    { id: 'c6', sec: 's6', title: 'Prototip va himoya', max: 3, levels: ['Prototip ishlaydi, himoya 8–10 daqiqa, hisobot talabga mos', 'Prototip qisman ishlaydi yoki hisobot kamchilikli', 'Prototip yoki hisobot yo‘q'] }
  ];

  const principlesMap = [
    { name: 'Adaptivlik', icon: 'route', q: 'Kimga, qancha?', where: 's4', text: 'Test natijasiga ko‘ra qayta urinish va keyingi bosqichga ruxsat.' },
    { name: 'Kontekstuallik', icon: 'compass', q: 'Nima uchun, qayerda?', where: 's4', text: 'Real dars vaziyatlarini tamoyillarga moslashtirish.' },
    { name: 'Interaktivlik', icon: 'message', q: 'Qanday?', where: 's3', text: 'Slayd-pleyer, izohli test, boblarga bo‘lingan video.' },
    { name: 'Uzluksizlik', icon: 'infinity', q: 'Qachon?', where: 's5', text: 'Progress saqlanadi, istalgan qurilmada davom etish.' }
  ];
  const uxPrinciples = [
    { name: 'Bosqichma-bosqichlik', icon: 'lock', text: 'Oldingi bo‘lim yakunlanmasa keyingisi qulflangan.' },
    { name: 'Mikrota’lim', icon: 'layers', text: 'Akkordeon, kartochka, qisqa slayd va boblar.' },
    { name: 'Tezkor qayta aloqa', icon: 'zap', text: 'Har javobdan keyin «nima uchun» izohi.' },
    { name: 'Kuzatuvchanlik', icon: 'chart', text: 'Foiz, ball va vaqt real vaqtda ko‘rinadi.' }
  ];


  /* ---------- Yo‘nalishlar mavzulari (1-yo‘nalish: s1.blocks, 3-yo‘nalish: lecture.parts) ---------- */
  const topics = {
    s1: [
      { id: 'b1', title: 'Smart ta’lim mohiyati va tamoyillari', icon: 'compass', body: `
        <p><b>Smart ta’lim</b> — ta’lim jarayonini raqamli muhitda, o‘quvchining ehtiyoji, sur’ati va kontekstiga moslashgan holda, istalgan vaqt va joyda davom ettiriladigan qilib tashkil etish modeli. Bu shunchaki «darsga kompyuter olib kirish» emas: texnologiya pedagogik maqsadga xizmat qilganda gina ta’lim «aqlli» bo‘ladi.</p>
        <p>Konsepsiya Janubiy Koreyaning 2011-yilgi <i>Smart Education</i> strategiyasida <b>SMART</b> akronimi orqali tizimlashtirilgan:</p>
        <div class="acro">
          <div><b>S</b><span>Self-directed — o‘zini o‘zi boshqaruvchi</span></div>
          <div><b>M</b><span>Motivated — motivatsiyalangan</span></div>
          <div><b>A</b><span>Adaptive — moslashuvchan</span></div>
          <div><b>R</b><span>Resource-enriched — resurslarga boy</span></div>
          <div><b>T</b><span>Technology-embedded — texnologiyaga singdirilgan</span></div>
        </div>
        <h4>Kurs maqsadi</h4>
        <p>Talabalarda Smart ta’limning asosiy tamoyillari — <b>adaptivlik, kontekstuallik, interaktivlik va uzluksizlik</b> — haqida tizimli bilim shakllantirish hamda ularni elektron o‘quv kursini loyihalashda qo‘llash ko‘nikmasini rivojlantirish.</p>
        <h4>Vazifalar</h4>
        <ul class="ticks">
          <li>Smart ta’limning nazariy asoslari va rivojlanish bosqichlarini ochib berish;</li>
          <li>o‘qitish tamoyillarini real ta’lim vaziyatlariga tatbiq etishni o‘rgatish;</li>
          <li>mikrota’lim, formativ baholash va multimedia tamoyillari asosida kontent yaratishni mashq qildirish;</li>
          <li>LMS platformasini pedagogik va texnik mezonlar bo‘yicha tanlashga o‘rgatish;</li>
          <li>EO‘K prototipini loyihalash, taqdim etish va himoya qilish ko‘nikmasini shakllantirish.</li>
        </ul>
        <h4>To‘rt asosiy tamoyil</h4>
        <p><b>Adaptivlik</b> — o‘quv jarayonining mazmuni, sur’ati, murakkablik darajasi va yo‘nalishini o‘quvchining joriy bilim darajasi, ehtiyojlari va natijalariga moslashtirish.</p>
        <p><b>Kontekstuallik</b> — o‘quv materialini o‘quvchining real hayoti, kasbiy faoliyati va madaniy muhiti bilan bog‘lash. Bilim aniq vaziyatda qo‘llanganda chuqurroq va uzoqroq saqlanadi.</p>
        <p><b>Interaktivlik</b> — o‘quvchining material, o‘qituvchi va boshqa o‘quvchilar bilan faol o‘zaro ta’siri. Passiv tinglash o‘rnini harakat, qaror qabul qilish va hamkorlik egallaydi.</p>
        <p><b>Uzluksizlik</b> — ta’lim jarayonining vaqt, joy va qurilmadan qat’i nazar davom etishi hamda inson hayoti davomida (lifelong learning) uzilmasligi.</p>
        <div class="sumgrid">
          <div><b>Adaptivlik</b><span>Kimga, qancha?</span></div>
          <div><b>Kontekstuallik</b><span>Nima uchun, qayerda?</span></div>
          <div><b>Interaktivlik</b><span>Qanday?</span></div>
          <div><b>Uzluksizlik</b><span>Qachon, qancha vaqt?</span></div>
        </div>` },
      { id: 'b2', title: 'Maqsadli auditoriya va o‘quv traektoriyasi', icon: 'users', body: `
        <div class="aud">
          <div class="aud-card"><span class="aud-ic">1</span><h4>Pedagogik yo‘nalish talabalari</h4><p>3–4-kurs bakalavrlar (kasb ta’limi, axborot texnologiyalari ta’limi). Asosiy auditoriya: kursni to‘liq o‘tib, o‘z EO‘K prototipini yaratadi.</p></div>
          <div class="aud-card"><span class="aud-ic">2</span><h4>Amaldagi o‘qituvchilar</h4><p>Maktab, kollej va OTM o‘qituvchilari malaka oshirish doirasida. Ular uchun 2–4-bo‘limlar amaliy qo‘llanma vazifasini bajaradi.</p></div>
          <div class="aud-card"><span class="aud-ic">3</span><h4>Raqamli ta’lim metodistlari</h4><p>Ta’lim muassasalarida LMS va elektron kontentni boshqaruvchi mutaxassislar. 5–6-bo‘limlar platforma tanlash va sifat nazorati uchun.</p></div>
        </div>
        <h4>Boshlang‘ich talablar</h4>
        <ul class="ticks">
          <li>pedagogika va didaktika asoslari bo‘yicha bazaviy bilim;</li>
          <li>kompyuter va internetdan ishonchli foydalanish;</li>
          <li>haftasiga 8–10 soat mustaqil o‘qishga tayyorlik.</li>
        </ul>
        <h4>O‘quv traektoriyasi</h4>
        <p><b>O‘quv traektoriyasi</b> — talabaning kurs boshidan sertifikatgacha bosib o‘tadigan yo‘li. Smart EO‘K’da u yagona, lekin moslashuvchan: barcha talabalar bir xil 6 bo‘limdan o‘tadi, ammo har kim o‘z sur’atida o‘qiydi, mashq natijasiga qarab qayta urinadi va qiyin mavzuga qaytadi.</p>
        <div class="lscheme"><span>Kirish va diagnostika</span><i>→</i><span>Mavzular</span><i>→</i><span>Video va mashq</span><i>→</i><span>Amaliy topshiriq</span><i>→</i><span>Yakuniy sinov</span><i>→</i><span>Sertifikat</span></div>
        <div class="callout emerald"><b>Amaliyotda.</b> Yon menyudagi bo‘lim ostidagi mavzular ro‘yxati sizning traektoriyangizni ko‘rsatadi: o‘qilgan mavzu belgilanadi, keyingisi esa oldingisi o‘qilgach ochiladi.</div>` },
      { id: 'b3', title: 'Kutiladigan o‘quv natijalari', icon: 'target', body: `
        <div class="outcomes">
          <div class="oc"><h4><span class="tag indigo">Bilim</span> Talaba biladi</h4><ul>
            <li>Smart ta’lim konsepsiyasi va SMART modelining tarkibiy qismlarini;</li>
            <li>adaptivlik, kontekstuallik, interaktivlik va uzluksizlik tamoyillarining mazmunini;</li>
            <li>kognitiv yuklama nazariyasi va Mayerning multimedia tamoyillarini;</li>
            <li>formativ va summativ baholash farqini.</li></ul></div>
          <div class="oc"><h4><span class="tag emerald">Ko‘nikma</span> Talaba bajara oladi</h4><ul>
            <li>o‘quv-metodik reja (O‘UR) va modul tuzilmasini loyihalash;</li>
            <li>mikrota’lim formatida nazariy material va taqdimot tayyorlash;</li>
            <li>izohli qayta aloqaga ega test banki tuzish;</li>
            <li>LMS platformalarini mezonlar asosida solishtirish.</li></ul></div>
          <div class="oc"><h4><span class="tag amber">Malaka</span> Talaba qo‘llay oladi</h4><ul>
            <li>Smart tamoyillarga asoslangan EO‘K prototipini mustaqil yaratish;</li>
            <li>kursni o‘quv analitikasi asosida takomillashtirish;</li>
            <li>loyihani 8–10 daqiqada asoslab himoya qilish.</li></ul></div>
        </div>` },
      { id: 'b4', title: 'Adaptiv va moslashuvchan o‘qitish modeli', icon: 'route', body: `
        <p><b>Adaptivlik</b> — o‘quv jarayonining mazmuni, sur’ati, murakkablik darajasi va yo‘nalishini o‘quvchining joriy bilim darajasi, ehtiyojlari va natijalariga moslashtirish.</p>
        <h4>Nazariy asos</h4>
        <p>B. Blumning <i>to‘liq o‘zlashtirish</i> (mastery learning) g‘oyasiga ko‘ra, yetarli vaqt va mos yordam berilsa, talabalarning aksariyati yuqori natijaga erisha oladi. L. Vigotskiyning <i>yaqin rivojlanish zonasi</i> esa topshiriq talaba mustaqil bajara oladigan darajadan biroz yuqori bo‘lishi va kerakli yordam (scaffolding) bilan qo‘llab-quvvatlanishi lozimligini ko‘rsatadi.</p>
        <h4>Mexanizmlar</h4>
        <ul class="ticks">
          <li><b>Diagnostika:</b> kirish testi boshlang‘ich darajani aniqlaydi;</li>
          <li><b>Tarmoqlanish:</b> natijaga ko‘ra qo‘shimcha yoki murakkabroq material tavsiya etiladi;</li>
          <li><b>Shartli kirish:</b> keyingi modul oldingi modul o‘zlashtirilgandan so‘ng ochiladi;</li>
          <li><b>Sur’at erkinligi:</b> talaba materialga o‘ziga qulay tezlikda qaytadi.</li>
        </ul>
        <div class="callout emerald"><b>Amaliyotda.</b> Bu kursda 4-bo‘lim testidan 60% dan kam natija olgan talaba izohlarni o‘qib qayta urinadi, 5-bo‘lim esa test o‘tilmaguncha ochilmaydi.</div>
        <h4>Kalit tushunchalar</h4>
        <dl class="kdl">
          <div><dt>Adaptiv trayektoriya</dt><dd>talaba natijasiga qarab tuziladigan individual o‘quv yo‘li.</dd></div>
          <div><dt>Mastery learning</dt><dd>keyingi mavzuga faqat oldingisi o‘zlashtirilgach o‘tish.</dd></div>
          <div><dt>Yaqin rivojlanish zonasi</dt><dd>talaba yordam bilan bajara oladigan, lekin hali mustaqil bajara olmaydigan vazifalar sohasi.</dd></div>
          <div><dt>Shartli kirish</dt><dd>LMS’da resursni shart bajarilgandan keyin ochish mexanizmi.</dd></div>
        </dl>
        <h4>Sxema: adaptiv sikl</h4>
        <div class="lscheme"><span>Diagnostika</span><i>→</i><span>Individual yo‘l</span><i>→</i><span>Mashq</span><i>→</i><span>Qayta aloqa</span><i>→</i><span>Keyingi daraja</span></div>
        <div class="callout indigo"><b>Xulosa.</b> Adaptivlik — «hammaga bir xil» emas, «har kimga o‘z vaqtida, o‘z darajasida» tamoyili; EO‘K’da u diagnostika, shartli kirish va qayta urinish orqali amalga oshadi.</div>
        <h4>Nazorat savollari</h4>
        <ol class="qlist"><li>Adaptivlik va differensial o‘qitish qanday farqlanadi?</li><li>Mastery learning g‘oyasini EO‘K’da qaysi mexanizm amalga oshiradi?</li><li>Adaptiv siklning qaysi bosqichi qayta aloqaga javob beradi?</li></ol>` }
    ],
    s2: [
      { id: 'd1', title: 'Smart EO‘K arxitekturasi va modullari', icon: 'layers', body: `
        <p><b>Smart EO‘K arxitekturasi</b> — kursning tarkibiy qismlari va ular o‘rtasidagi bog‘lanishlar tizimi. Yaxshi arxitekturada har bir modul mantiqan yakunlangan bo‘ladi, lekin oldingi modul natijasiga tayanadi.</p>
        <h4>Kursning qatlamlari</h4>
        <ul class="ticks">
          <li><b>Mazmun qatlami:</b> 6 bo‘lim (modul), har birida 4 ta mavzu kartasi;</li>
          <li><b>Faoliyat qatlami:</b> video-dars, interaktiv mashq, amaliy topshiriq;</li>
          <li><b>Baholash qatlami:</b> mini-tekshiruv, mashq testi, rubrika va yakuniy sinov;</li>
          <li><b>Boshqaruv qatlami:</b> progress, qulflash qoidalari, admin paneli va sertifikat.</li>
        </ul>
        <h4>Bitta modulning tuzilishi</h4>
        <div class="lscheme"><span>Maqsad</span><i>→</i><span>4 mavzu</span><i>→</i><span>Video</span><i>→</i><span>Mashq</span><i>→</i><span>Topshiriq</span><i>→</i><span>Yakunlash</span></div>
        <h4>Kalit tushunchalar</h4>
        <dl class="kdl">
          <div><dt>Modul</dt><dd>bitta yaxlit o‘quv natijasiga yo‘naltirilgan mavzular, faoliyat va nazorat majmui.</dd></div>
          <div><dt>Mavzu kartasi</dt><dd>bir o‘tirishda o‘qiladigan, bitta g‘oyaga bag‘ishlangan qisqa material.</dd></div>
          <div><dt>Shartli kirish</dt><dd>keyingi modul oldingisi yakunlangach ochiladigan qoida.</dd></div>
        </dl>
        <p>Har bir tamoyil bu kursning interfeysi va mazmunida aniq mexanizm orqali amalga oshirilgan:</p>
        <div class="scroll"><table class="tbl">
          <thead><tr><th>Tamoyil</th><th>Kursdagi mexanizm</th><th>Qayerda</th></tr></thead>
          <tbody>
            <tr><td><b>Adaptivlik</b></td><td>Test natijasiga ko‘ra qayta urinish, izohlar orqali bo‘shliqni to‘ldirish</td><td>4-bo‘lim</td></tr>
            <tr><td><b>Kontekstuallik</b></td><td>Real dars vaziyatlari asosidagi moslashtirish mashqi</td><td>4-bo‘lim</td></tr>
            <tr><td><b>Interaktivlik</b></td><td>Slayd-pleyer, boblarga bo‘lingan video, filtrlanadigan O‘UR jadvali</td><td>2, 3, 5-bo‘limlar</td></tr>
            <tr><td><b>Uzluksizlik</b></td><td>Progress brauzerda saqlanadi, to‘xtagan joydan davom etiladi</td><td>Butun kurs</td></tr>
            <tr><td><b>Bosqichma-bosqichlik</b></td><td>Oldingi bo‘lim yakunlanmasa keyingisi qulflangan</td><td>Menyu, yo‘l xaritasi</td></tr>
            <tr><td><b>Mikrota’lim</b></td><td>Akkordeonlar, kartochkalar, 12 ta qisqa slayd, 6 bobli video</td><td>1, 3, 5-bo‘limlar</td></tr>
          </tbody></table></div>` },
      { id: 'd2', title: 'O‘quv-metodik reja va soatlar taqsimoti', icon: 'table', body: `
        <p>Kurs 6 ta modul (qadam) va 24 ta mavzuga bo‘lingan, jami 100 soat (30 ma’ruza, 30 amaliy, 40 mustaqil ta’lim). Har bir modul mantiqiy yakunlangan birlik: kirish nazorati, mazmun, amaliy mashq va modul nazoratidan iborat.</p>
        <ul>
          <li><b>Ma’ruza (16 soat)</b> — nazariy asos va namunalar;</li>
          <li><b>Amaliy mashg‘ulot (20 soat)</b> — EO‘K elementlarini yaratish;</li>
          <li><b>Mustaqil ish (24 soat)</b> — prototip ustida ishlash va hisobot.</li>
        </ul>
        <p>Mustaqil ish ulushining yuqoriligi (40%) smart ta’limning o‘zini o‘zi boshqarish (self-directed) g‘oyasiga mos keladi. Har bir mavzu uchun nazorat shakli oldindan belgilanadi — talaba nimaga va qachon baholanishini biladi.</p>
        <div class="callout emerald"><b>Amaliy maslahat.</b> Bitta mavzuga ajratilgan o‘qish vaqti 10–15 daqiqadan oshmasin — uzun matnni mikromodullarga bo‘ling.</div>` },
      { id: 'd3', title: 'Ta’limiy standartlar va talablar xaritasi', icon: 'map', body: `
        <p>EO‘K o‘zboshimchalik bilan emas, <b>ta’limiy standartlar va topshiriq talablari</b> asosida loyihalanadi. Davlat ta’lim standarti va fan dasturi kurs natijalarini belgilaydi, topshiriq talablari esa nima topshirilishini aniqlaydi.</p>
        <h4>Standartdan kursgacha</h4>
        <div class="lscheme"><span>Davlat ta’lim standarti</span><i>→</i><span>Fan dasturi</span><i>→</i><span>O‘quv natijalari (TN)</span><i>→</i><span>Modullar</span><i>→</i><span>Baholash</span></div>
        <h4>Talablar xaritasi</h4>
        <p>Talablar xaritasi — har bir talab kursning qaysi qismida bajarilganini ko‘rsatuvchi jadval. U himoyada ham, o‘z-o‘zini tekshirishda ham qo‘l keladi: «bu talab qayerda?» degan savolga bir qarashda javob beradi.</p>
        <ul class="ticks">
          <li>Konseptual asos → Boshqaruv paneli, «Kurs haqida»;</li>
          <li>O‘quv-metodik reja → 1-bo‘lim va «Kurs dasturi»;</li>
          <li>Nazariy material va taqdimot → 3-bo‘lim;</li>
          <li>Interaktiv modul va test banki → 4-bo‘lim;</li>
          <li>Multimedia va platforma → 5-bo‘lim;</li>
          <li>Hisobot va himoya → 6-bo‘lim.</li>
        </ul>
        <div class="callout indigo"><b>Maslahat.</b> Talablar xaritasini loyiha boshida tuzing: har bir yangi material qaysi talabni yopayotganini darhol ko‘rasiz va ortiqcha ishdan qochasiz.</div>` },
      { id: 'd4', title: 'Bosqichma-bosqich o‘zlashtirish mantiqi', icon: 'route', body: `
        <p>Kurs dizayni <b>natijadan boshlanadi</b>: avval talaba kurs oxirida nimani bilishi va bajara olishi aniqlanadi, so‘ng mazmun, faoliyat va baholash shu natijaga moslanadi. Bu yondashuv «teskari loyihalash» (backward design, Viggins va Makteg) deb ataladi.</p>
        <h4>Blum taksonomiyasi bo‘yicha fe’llar</h4>
        <ul>
          <li><b>Eslash va tushunish:</b> ta’riflaydi, izohlaydi, misol keltiradi;</li>
          <li><b>Qo‘llash va tahlil:</b> tatbiq etadi, taqqoslaydi, ajratadi;</li>
          <li><b>Baholash va yaratish:</b> asoslaydi, loyihalaydi, ishlab chiqadi.</li>
        </ul>
        <p>Yaxshi natija o‘lchanadigan bo‘ladi: «Smart ta’limni biladi» emas, balki «To‘rt tamoyilning har biriga EO‘K dan bittadan misol keltira oladi».</p>
        <div class="callout indigo"><b>Konstruktiv moslik (Biggs).</b> Natija, o‘quv faoliyati va baholash bir-biriga mos bo‘lishi shart: «loyihalay oladi» natijasini faqat test bilan tekshirib bo‘lmaydi — loyiha topshirig‘i kerak.</div>
        <h4>Bosqichma-bosqich o‘zlashtirish</h4>
        <p>Kurs <b>to‘liq o‘zlashtirish</b> (mastery learning) mantiqiga quriladi: har bir bosqich keyingisining poydevori. Shuning uchun bo‘lim ichida mavzular tartib bilan o‘qiladi, bo‘limlar esa oldingisi yakunlangach ochiladi.</p>
        <div class="lscheme"><span>Mavzuni o‘qish</span><i>→</i><span>Mashqda tekshirish</span><i>→</i><span>Topshiriqda qo‘llash</span><i>→</i><span>Keyingi bosqich</span></div><p><b>Aralash ta’lim (blended learning)</b> — auditoriya mashg‘ulotlari va onlayn faoliyatni maqsadli birlashtirish. Ushbu kurs «teskari sinf» (flipped classroom) modeliga tayanadi:</p>
        <ul>
          <li><b>Darsdan oldin (onlayn):</b> talaba mavzu matni va videoni o‘z sur’atida o‘rganadi, qisqa testdan o‘tadi;</li>
          <li><b>Darsda (auditoriya):</b> vaqt muhokama, keys tahlili va loyiha ustida ishlashga sarflanadi;</li>
          <li><b>Darsdan keyin (onlayn):</b> amaliy topshiriq, o‘zaro baholash va refleksiya.</li>
        </ul>
        <p>Model muvaffaqiyati uchun onlayn qism aniq tuzilgan bo‘lishi kerak: har bir bosqichda talaba nima qilishi, qancha vaqt ketishi va qanday natija topshirishi ko‘rsatiladi.</p>` }
    ],
    s3: [
      { id: 'l1', title: 'Strukturalangan elektron ma’ruza yaratish', icon: 'book', time: 5, body: `
        <p>Elektron ma’ruza qog‘ozdagi matnning nusxasi emas. Ekrandan o‘qish tezroq charchatadi, shuning uchun material <b>qismlarga bo‘lingan, aniq tuzilgan va ko‘zdan kechirish oson</b> bo‘lishi kerak.</p>
        <h4>Ma’ruza tuzilmasi</h4>
        <div class="lscheme"><span>Kirish va maqsad</span><i>→</i><span>Asosiy qism</span><i>→</i><span>Misol</span><i>→</i><span>Xulosa</span><i>→</i><span>Nazorat savollari</span></div>
        <ul class="ticks">
          <li><b>Bo‘laklash (chunking):</b> bitta mavzu — bitta g‘oya, 5–7 daqiqalik o‘qish;</li>
          <li><b>Sarlavhalar:</b> har bir qism mazmunini aytib beruvchi qisqa sarlavha;</li>
          <li><b>Ta’kidlash:</b> kalit atamalar qalin, ta’riflar alohida blokda;</li>
          <li><b>Vizual tayanch:</b> sxema, jadval yoki ro‘yxat matnni yengillashtiradi;</li>
          <li><b>Faollashtirish:</b> har bir qism oxirida savol yoki kichik vazifa.</li>
        </ul>
        <h4>Namuna: ma’ruzaga kirish</h4>
        <p>XXI asrda bilimning eskirish sur’ati tezlashdi: talaba oliygohda o‘rgangan texnologiyalarning bir qismi u bitirgunga qadar yangilanadi. Bunday sharoitda ta’limning vazifasi faqat bilim berish emas, balki <b>mustaqil o‘rganish qobiliyatini</b> shakllantirishdan iborat.</p>
        <p>An’anaviy auditoriya modeli barcha talabani bir xil sur’atda, bir xil materialda va bir xil vaqtda o‘qitadi. Natijada kuchli talaba zerikadi, qiynalayotgan talaba esa ortda qoladi. Smart ta’lim bu muammoga texnologiya va pedagogikani birlashtirgan holda javob beradi.</p>
        <div class="callout indigo"><b>Asosiy g‘oya.</b> Texnologiya o‘z-o‘zidan ta’limni yaxshilamaydi. U to‘rtta pedagogik tamoyil — adaptivlik, kontekstuallik, interaktivlik va uzluksizlik — ni amalga oshirish vositasi bo‘lgandagina samara beradi.</div>
        <p>Ushbu ma’ruzada har bir tamoyilning mohiyati, nazariy asosi, amaliy mexanizmlari va EO‘K loyihalashdagi o‘rni ko‘rib chiqiladi.</p>
        <div class="callout indigo"><b>Mikrota’lim.</b> Bu kursdagi har bir mavzu kartasi shu qoidalar asosida tuzilgan: kartani bir o‘tirishda o‘qib tugatish mumkin.</div>` },
      { id: 'l2', title: 'Vizual taqdimot va slayd dizayni', icon: 'monitor', time: 5, body: `
        <p>Taqdimot ma’ruzani takrorlamaydi — u <b>asosiy g‘oyani ko‘rinadigan qiladi</b>. Yaxshi slayd bir qarashda tushuniladi va so‘zlovchining nutqini to‘ldiradi.</p>
        <h4>Slayd dizayni qoidalari</h4>
        <ul class="ticks">
          <li><b>Bitta slayd — bitta g‘oya:</b> sarlavha slaydning asosiy fikrini aytadi;</li>
          <li><b>Kam matn:</b> 3–5 ta qisqa band, to‘liq gaplar nutqda aytiladi;</li>
          <li><b>Kontrast va o‘qilishi:</b> to‘q matn och fonda, kamida 24 pt shrift;</li>
          <li><b>Vizual ierarxiya:</b> muhim narsa katta va rangli, ikkinchi darajali — xira;</li>
          <li><b>Izchil uslub:</b> barcha slaydlarda bir xil ranglar, shriftlar va joylashuv.</li>
        </ul>
        <h4>Mayer tamoyillari slaydda</h4>
        <dl class="kdl">
          <div><dt>Ortiqchalikni kamaytirish</dt><dd>bezak va keraksiz rasmlar diqqatni chalg‘itadi.</dd></div>
          <div><dt>Signal berish</dt><dd>strelka, rang yoki ramka bilan asosiy joyni ko‘rsatish.</dd></div>
          <div><dt>Fazoviy yaqinlik</dt><dd>izoh tegishli rasmning yonida turadi.</dd></div>
        </dl>
        <div class="callout emerald"><b>Amaliyotda.</b> Shu bo‘limdagi 12 slaydli taqdimotni pleyerda ko‘ring: ← → tugmalari, to‘liq ekran va chop etish ishlaydi.</div>` },
      { id: 'l3', title: 'Kalit tushunchalar va sxematik tahlil', icon: 'map', time: 6, body: `
        <p>Murakkab nazariyani eslab qolishning eng ishonchli yo‘li — <b>kalit tushunchalarni ajratish va ular orasidagi bog‘lanishni sxemada ko‘rsatish</b>. Quyida Smart ta’limning uchta tamoyili bo‘yicha tushunchalar va sxemalar berilgan.</p>
        <h4>Kontekstuallik</h4>
        <p><b>Kontekstuallik</b> — o‘quv materialini o‘quvchining real hayoti, kasbiy faoliyati va madaniy muhiti bilan bog‘lash. Bilim aniq vaziyatda qo‘llanganda chuqurroq va uzoqroq saqlanadi.</p>
        <dl class="kdl">
          <div><dt>Vaziyatli ta’lim</dt><dd>bilim u qo‘llaniladigan real faoliyat ichida shakllanishi (Lave, Venger).</dd></div>
          <div><dt>Keys-stadi</dt><dd>real muammoli vaziyat tavsifi asosida tahlil va qaror qabul qilish.</dd></div>
          <div><dt>Kasbiy simulyatsiya</dt><dd>bo‘lajak kasbiy vazifani xavfsiz muhitda mashq qilish.</dd></div>
        </dl>
        <h4>Jadval: an’anaviy va kontekstual yondashuv</h4>
        <table class="tbl compact ltbl"><thead><tr><th>Mezon</th><th>An’anaviy</th><th>Kontekstual</th></tr></thead><tbody>
          <tr><td>Material</td><td>Abstrakt ta’riflar</td><td>Real vaziyat va keyslar</td></tr>
          <tr><td>Talaba roli</td><td>Tinglovchi</td><td>Muammoni hal qiluvchi</td></tr>
          <tr><td>Natija</td><td>Yodlash</td><td>Ko‘chirish (transfer) va qo‘llash</td></tr></tbody></table>
        <h4>Interaktivlik</h4>
        <p><b>Interaktivlik</b> — o‘quvchining material, o‘qituvchi va boshqa o‘quvchilar bilan faol o‘zaro ta’siri. Passiv tinglash o‘rnini harakat, qaror qabul qilish va hamkorlik egallaydi.</p>
        <dl class="kdl">
          <div><dt>ICAP</dt><dd>Passive → Active → Constructive → Interactive: faollik darajalari ierarxiyasi.</dd></div>
          <div><dt>Formativ qayta aloqa</dt><dd>javobdan so‘ng darhol beriladigan «nima uchun» izohi.</dd></div>
          <div><dt>Peer review</dt><dd>talabalarning bir-birining ishini mezon asosida baholashi.</dd></div>
        </dl>
        <div class="icap">
          <div><b>P</b>assive<span>Tinglaydi, o‘qiydi</span></div>
          <div><b>A</b>ctive<span>Belgilaydi, takrorlaydi</span></div>
          <div><b>C</b>onstructive<span>Tushuntiradi, yangi g‘oya yaratadi</span></div>
          <div><b>I</b>nteractive<span>Hamkorlikda bilim quradi</span></div>
        </div>
        <h4>Uzluksizlik</h4>
        <p><b>Uzluksizlik</b> — ta’lim jarayonining vaqt, joy va qurilmadan qat’i nazar davom etishi hamda inson hayoti davomida (lifelong learning) uzilmasligi.</p>
        <dl class="kdl">
          <div><dt>Lifelong learning</dt><dd>inson hayoti davomida uzluksiz o‘qish.</dd></div>
          <div><dt>Mikrota’lim</dt><dd>5–10 daqiqalik, bitta maqsadga qaratilgan o‘quv bo‘lagi.</dd></div>
          <div><dt>xAPI / LRS</dt><dd>o‘quv tajribasini qayd etish standarti va uning ma’lumotlar ombori.</dd></div>
          <div><dt>Mikrosertifikat</dt><dd>kichik, aniq kompetensiyani tasdiqlovchi raqamli hujjat.</dd></div>
        </dl>
        <h4>Jadval: uzluksizlik vositalari</h4>
        <table class="tbl compact ltbl"><thead><tr><th>Vosita</th><th>Uzluksizlikka hissasi</th></tr></thead><tbody>
          <tr><td>Bulutli LMS</td><td>istalgan qurilmadan kirish, progress saqlanishi</td></tr>
          <tr><td>Mobil ilova</td><td>yo‘lda, oflayn rejimda o‘qish</td></tr>
          <tr><td>Mikrosertifikat va portfolio</td><td>kurs tugagach ham natijalarni namoyish etish</td></tr></tbody></table>
        <div class="callout indigo"><b>Sxematik tahlil usuli.</b> Tushunchani markazga yozing, unga ta’sir qiluvchi omillarni chapga, natijalarni o‘ngga joylashtiring va strelkalar bilan bog‘lang.</div>` },
      { id: 'l4', title: 'Mustaqil o‘qish va o‘z-o‘zini tekshirish', icon: 'checks', time: 4, body: `
        <p>Mustaqil ta’lim kursning 40 soatini tashkil etadi. U samarali bo‘lishi uchun talaba <b>o‘z bilimini muntazam tekshirib borishi</b> kerak: o‘qish — eslash — tekshirish — qayta o‘qish.</p>
        <h4>O‘z-o‘zini tekshirish usullari</h4>
        <ul class="ticks">
          <li><b>Faol eslash:</b> matnga qaramay asosiy g‘oyalarni yozib chiqish;</li>
          <li><b>Nazorat savollari:</b> har mavzu oxiridagi savollarga og‘zaki javob berish;</li>
          <li><b>Mashq testi:</b> 4-bo‘limdagi izohli testda xatolarni tahlil qilish;</li>
          <li><b>Feynman usuli:</b> mavzuni boshqa odamga oddiy so‘zlar bilan tushuntirib berish.</li>
        </ul>
        <h4>Xulosa: to‘rt tamoyil tizim sifatida</h4>
        <p>To‘rt tamoyil alohida emas, tizim sifatida ishlaydi: <b>adaptivlik</b> «kimga, qancha» savoliga, <b>kontekstuallik</b> «nima uchun, qayerda» savoliga, <b>interaktivlik</b> «qanday» savoliga, <b>uzluksizlik</b> esa «qachon va qancha davom etadi» savoliga javob beradi.</p>
        <div class="sumgrid">
          <div><b>Adaptivlik</b><span>Kimga, qancha?</span></div>
          <div><b>Kontekstuallik</b><span>Nima uchun, qayerda?</span></div>
          <div><b>Interaktivlik</b><span>Qanday?</span></div>
          <div><b>Uzluksizlik</b><span>Qachon, qancha vaqt?</span></div>
        </div>
        <h4>Nazorat savollari</h4>
        <ol class="qlist">
          <li>Adaptivlik va differensial o‘qitishning farqi nimada?</li>
          <li>Vaziyatli ta’lim nazariyasi EO‘K kontentiga qanday talablar qo‘yadi?</li>
          <li>ICAP modelining qaysi darajasini onlayn testlar ta’minlaydi va nega?</li>
          <li>Texnik va pedagogik uzluksizlikka bittadan misol keltiring.</li>
          <li>O‘z EO‘K loyihangizda qaysi tamoyil eng kuchsiz ifodalangan va uni qanday kuchaytirasiz?</li>
        </ol>
        <h4>Asosiy adabiyotlar</h4>
        <ul class="refs">
          <li>Mayer R. E. <i>Multimedia Learning</i>. 3rd ed. Cambridge University Press, 2020.</li>
          <li>Chi M. T. H., Wylie R. The ICAP Framework. <i>Educational Psychologist</i>, 2014, 49(4).</li>
          <li>Sweller J. Cognitive Load Theory. <i>Psychology of Learning and Motivation</i>, 2011, 55.</li>
          <li>Lave J., Wenger E. <i>Situated Learning</i>. Cambridge University Press, 1991.</li>
          <li>Mishra P., Koehler M. TPACK. <i>Teachers College Record</i>, 2006, 108(6).</li>
        </ul>` }
    ],
    s4: [
      { id: 'a1', title: 'Interaktiv mashqlar va faol o‘rganish', icon: 'zap', body: `
        <p>Faol o‘rganishda talaba tinglovchi emas, <b>ishtirokchi</b>: u tanlaydi, taqqoslaydi, xatosini ko‘radi va tuzatadi. Interaktiv mashq aynan shu faollikni EO‘K ichida yuzaga chiqaradi.</p>
        <dl class="kdl">
          <div><dt>ICAP</dt><dd>Passive → Active → Constructive → Interactive: faollik darajalari ierarxiyasi.</dd></div>
          <div><dt>Formativ qayta aloqa</dt><dd>javobdan so‘ng darhol beriladigan «nima uchun» izohi.</dd></div>
          <div><dt>Peer review</dt><dd>talabalarning bir-birining ishini mezon asosida baholashi.</dd></div>
        </dl>
        <h4>Interaktiv mashq turlari</h4>
        <ul class="ticks">
          <li><b>Moslashtirish:</b> vaziyatni tegishli tamoyil bilan juftlash (shu bo‘limda);</li>
          <li><b>Izohli test:</b> har bir javobdan keyin nega to‘g‘ri yoki noto‘g‘ri ekanini ko‘rsatish;</li>
          <li><b>Keys tahlili:</b> real vaziyat bo‘yicha qaror qabul qilish;</li>
          <li><b>Sudrab tashlash va tartiblash:</b> jarayon bosqichlarini to‘g‘ri ketma-ketlikka qo‘yish.</li>
        </ul>
        <div class="icap">
          <div><b>P</b>assive<span>Tinglaydi, o‘qiydi</span></div>
          <div><b>A</b>ctive<span>Belgilaydi, takrorlaydi</span></div>
          <div><b>C</b>onstructive<span>Tushuntiradi, yangi g‘oya yaratadi</span></div>
          <div><b>I</b>nteractive<span>Hamkorlikda bilim quradi</span></div>
        </div>` },
      { id: 'a2', title: 'Test banki va avtomatik tekshiruv', icon: 'checks', body: `
        <p>Yaxshi test savoli tushunishni o‘lchaydi, taxminni emas. Asosiy qoidalar:</p>
        <ul>
          <li>savol bitta aniq fikrni tekshiradi va o‘quv natijasiga bog‘langan;</li>
          <li>noto‘g‘ri variantlar (distraktorlar) <b>tipik xatolarga</b> asoslanadi va ishonarli ko‘rinadi;</li>
          <li>«hammasi to‘g‘ri» va «hech biri» kabi variantlardan qochiladi;</li>
          <li>to‘g‘ri javob uzunligi yoki joylashuvi bilan ajralib turmaydi;</li>
          <li>har bir javobga <b>izoh</b> yoziladi — nima uchun to‘g‘ri yoki noto‘g‘ri.</li>
        </ul>
        <div class="callout indigo"><b>Esda tuting.</b> Izohsiz test faqat ball beradi; izohli test esa o‘rgatadi.</div>
        <h4>Test banki va avtomatik tekshiruv</h4>
        <p><b>Test banki</b> — mavzular bo‘yicha tuzilgan savollar to‘plami. Har urinishda bankdan tasodifiy savollar olinadi va variantlar aralashtiriladi, shuning uchun javobni yodlab olish emas, tushunish talab qilinadi.</p>
        <ul class="ticks">
          <li>tizim javobni darhol tekshiradi va izoh ko‘rsatadi;</li>
          <li>natija foizda chiqadi, o‘tish chegarasi — 60%;</li>
          <li>xatolar tahlili qaysi mavzuni qayta o‘qish kerakligini ko‘rsatadi.</li>
        </ul>` },
      { id: 'a3', title: 'Amaliy topshiriqlar va mezonli baholash', icon: 'rubric', body: `
        <p><b>Summativ baholash</b> — o‘rganish natijasini bosqich oxirida qayd etadi (yakuniy imtihon, reyting). <b>Formativ baholash</b> esa o‘rganish jarayonida qayta aloqa berib, talabaga va o‘qituvchiga keyingi qadamni ko‘rsatadi — «o‘rganish uchun baholash».</p>
        <h4>Dilan Viliamning 5 strategiyasi</h4>
        <ul>
          <li>o‘quv maqsadi va muvaffaqiyat mezonlarini aniqlashtirish;</li>
          <li>o‘rganilganini ko‘rsatadigan savol va topshiriqlar berish;</li>
          <li>oldinga yo‘naltiruvchi qayta aloqa berish;</li>
          <li>talabalarni bir-biri uchun resursga aylantirish (o‘zaro baholash);</li>
          <li>talabani o‘z o‘rganishining egasiga aylantirish (o‘z-o‘zini baholash).</li>
        </ul>
        <h4>Mezonli baholash (rubrika)</h4>
        <p><b>Rubrika</b> — ishni oldindan e’lon qilingan mezonlar va darajalar bo‘yicha baholash jadvali. U bahoni shaffof qiladi: talaba nimaga qancha ball olishini avvaldan biladi.</p>
        <dl class="kdl">
          <div><dt>Mezon</dt><dd>baholanadigan jihat (masalan, «maqsadga moslik»).</dd></div>
          <div><dt>Daraja</dt><dd>mezon qanchalik bajarilgani (a’lo, yaxshi, qoniqarli, qoniqarsiz).</dd></div>
          <div><dt>Deskriptor</dt><dd>har bir daraja nimani anglatishining aniq tavsifi.</dd></div>
        </dl>
        <div class="callout emerald"><b>Amaliyotda.</b> Bu kursdagi amaliy topshiriqlarni o‘qituvchi rubrika bo‘yicha baholaydi va natija foizda ko‘rsatiladi.</div>` },
      { id: 'a4', title: 'Natijalarni tahlil qilish va qayta aloqa', icon: 'chart', body: `
        <p><b>Samarali qayta aloqa</b> o‘z vaqtida, aniq va harakatga yo‘naltirilgan bo‘ladi: talabaga nima yaxshi chiqqani, nimani yaxshilash kerakligi va buni qanday qilishi aytiladi.</p>
        <p><b>O‘quv analitikasi</b> — progress, sarflangan vaqt va test natijalari kabi ma’lumotlarni yig‘ib tahlil qilish. Bu platformada admin paneli shuni ko‘rsatadi:</p>
        <ul>
          <li>qaysi talaba qaysi bosqichda va qancha vaqt sarflagan;</li>
          <li>kim progress yoki test bo‘yicha ortda qolmoqda (erta ogohlantirish);</li>
          <li>qaysi mavzu ko‘pchilik uchun qiyin — demak, uni qayta ishlash kerak.</li>
        </ul>` }
    ],
    s5: [
      { id: 'm1', title: 'O‘quv videolari va media kontent', icon: 'play', body: `
        <p>Ta’limiy video qisqa va aniq maqsadli bo‘lsa samarali: tadqiqotlarga ko‘ra, talabalar diqqati 6–9 daqiqalik videolarda eng yuqori bo‘ladi.</p>
        <ul>
          <li><b>Ssenariy:</b> bitta video — bitta o‘quv maqsadi; boshida nima o‘rganilishi aytiladi;</li>
          <li><b>Boblar:</b> uzun materialni boblarga bo‘ling va mundarija bering;</li>
          <li><b>Subtitrlar:</b> eshitish imkoniyati cheklanganlar va shovqinli muhit uchun;</li>
          <li><b>Faollashtirish:</b> video ichida yoki oxirida savol, kichik topshiriq qo‘ying.</li>
        </ul>
        <div class="callout emerald"><b>Ushbu yo‘nalishdagi</b> interaktiv video-dars aynan shu tamoyillar asosida boblarga bo‘lingan va subtitrlar bilan berilgan.</div>
        <h4>Multimedia tamoyillari</h4><p>Richard Mayerning multimedia o‘qitish nazariyasiga ko‘ra, inson so‘z va tasvirni ikki alohida kanal orqali qayta ishlaydi, har bir kanal sig‘imi esa cheklangan. Shuning uchun materialni to‘g‘ri tuzish muhim:</p>
        <ul>
          <li><b>Multimedia:</b> faqat matndan ko‘ra matn + tasvir yaxshiroq o‘zlashtiriladi;</li>
          <li><b>Yaqinlik:</b> izoh tegishli tasvir yonida joylashadi;</li>
          <li><b>Ortiqchalik:</b> ekrandagi matnni so‘zma-so‘z o‘qib berish yuklamani oshiradi;</li>
          <li><b>Signalizatsiya:</b> asosiy elementlar rang yoki ko‘rsatkich bilan ajratiladi;</li>
          <li><b>Segmentlash:</b> uzun video qisqa boblarga bo‘linadi.</li>
        </ul>` },
      { id: 'm2', title: 'LMS platforma va bulutli muhit', icon: 'monitor', body: `
        <p><b>LMS (o‘quv jarayonini boshqarish tizimi)</b> — kurs mazmunini joylash, talabalarni ro‘yxatga olish, topshiriq va baholarni yuritish platformasi (Moodle, Canvas, Google Classroom va boshqalar).</p>
        <h4>Tanlov mezonlari</h4>
        <ul>
          <li>litsenziya va narx; o‘zbek tilini qo‘llab-quvvatlash;</li>
          <li><b>SCORM / xAPI</b> — interaktiv modullarni platformalar o‘rtasida ko‘chirish standartlari;</li>
          <li>shartli kirish (bosqichma-bosqich qulflash) va guruhlash;</li>
          <li>o‘quv analitikasi va mobil ilova.</li>
        </ul>
        <p>Platforma pedagogik maqsadga xizmat qilishi kerak — avval qanday o‘qitish, keyin qaysi vosita tanlanadi.</p>
        <h4>Bulutli muhit</h4>
        <p><b>Bulutli (cloud) muhit</b> — kurs fayllari va xizmatlari internetdagi serverlarda joylashib, istalgan qurilmadan ochiladigan muhit. U uzluksizlik tamoyilini texnik jihatdan ta’minlaydi.</p>
        <ul class="ticks">
          <li><b>Hosting:</b> bu prototip statik sayt sifatida bulutli xizmatda joylashtirilgan va avtomatik yangilanadi;</li>
          <li><b>Moslashuvchanlik:</b> bir xil kurs kompyuter, planshet va telefonda ishlaydi;</li>
          <li><b>Kengaytirish:</b> keyingi bosqichda ma’lumotlarni server bazasiga ko‘chirish mumkin.</li>
        </ul>` },
      { id: 'm3', title: 'Foydalanuvchi qulayligi va inklyuzivlik', icon: 'a11y', body: `
        <p><b>Foydalanuvchi qulayligi</b> (usability) — kurs bilan ishlash qanchalik oson, tez va xatosiz ekanligi. <b>Inklyuzivlik</b> esa kursdan imkoniyati cheklangan foydalanuvchilar ham to‘liq foydalana olishini anglatadi.</p>
        <h4>Qulaylik tamoyillari</h4>
        <ul class="ticks">
          <li><b>Aniq navigatsiya:</b> foydalanuvchi qayerda ekanini va keyin qayerga borishini biladi;</li>
          <li><b>Izchillik:</b> bir xil amallar hamma joyda bir xil ko‘rinadi;</li>
          <li><b>Qayta aloqa:</b> har bir harakatdan keyin tizim javob beradi;</li>
          <li><b>Xatolarning oldini olish:</b> tushunarli ogohlantirish va tasdiqlash.</li>
        </ul>
        <h4>Inklyuzivlik (WCAG 2.1)</h4>
        <dl class="kdl">
          <div><dt>Idrok etiladigan</dt><dd>yetarli kontrast, katta shrift, tasvirga matnli izoh.</dd></div>
          <div><dt>Boshqariladigan</dt><dd>barcha funksiyalar klaviatura bilan ishlaydi.</dd></div>
          <div><dt>Tushunarli</dt><dd>oddiy til, bashorat qilinadigan xatti-harakat.</dd></div>
          <div><dt>Ishonchli</dt><dd>turli brauzer va ekran o‘quvchi dasturlar bilan mos.</dd></div>
        </dl>
        <div class="callout emerald"><b>Amaliyotda.</b> Bu platformada tungi rejim, yuqori kontrast, matn o‘lchami, ovozli o‘qish (click-to-read), klaviatura bilan boshqarish va uch tilli interfeys bor.</div>` },
      { id: 'm4', title: 'Xavfsizlik va barqaror ishlash', icon: 'shield', body: `
        <p>O‘quv platformasi talabalar ma’lumotlari bilan ishlaydi, shuning uchun <b>xavfsizlik va barqarorlik</b> — sifatning ajralmas qismi.</p>
        <h4>Xavfsizlik choralari</h4>
        <ul class="ticks">
          <li><b>Rollar va huquqlar:</b> talaba faqat o‘z o‘qishini va o‘z login/parolini boshqaradi, kurs va baholar admin qo‘lida;</li>
          <li><b>Sessiya:</b> oyna yoki tab yopilganda tizimdan avtomatik chiqiladi;</li>
          <li><b>Parol siyosati:</b> kamida 6 belgi, harf va raqam;</li>
          <li><b>Kirishni cheklash:</b> admin sahifalari talaba uchun yopiq.</li>
        </ul>
        <h4>Barqaror ishlash</h4>
        <dl class="kdl">
          <div><dt>Zaxira nusxa</dt><dd>ma’lumotlarni JSON faylga eksport qilib saqlash va kerak bo‘lsa tiklash.</dd></div>
          <div><dt>Xatoga chidamlilik</dt><dd>kutilmagan xatoda tushunarli xabar va progressni yo‘qotmaslik.</dd></div>
          <div><dt>Tez yuklanish</dt><dd>tashqi kutubxonalarsiz yengil sahifa.</dd></div>
        </dl>
        <div class="callout indigo"><b>Eslatma.</b> Bu prototip ma’lumotlarni brauzerda saqlaydi. Haqiqiy LMS’da server, shifrlangan parollar va muntazam zaxira talab qilinadi.</div>` }
    ],
    s6: [
      { id: 'h1', title: 'Ishlaydigan prototipni yig‘ish va sinash', icon: 'settings', body: `
        <p><b>Prototip</b> — kursning ishlaydigan, lekin hali yakuniy bo‘lmagan namunasi. U g‘oyani amalda tekshirish va foydalanuvchilardan fikr olish uchun yaratiladi.</p>
        <h4>Yig‘ish bosqichlari</h4>
        <div class="lscheme"><span>Tuzilma</span><i>→</i><span>Kontent</span><i>→</i><span>Interaktiv elementlar</span><i>→</i><span>Baholash</span><i>→</i><span>Sinov</span></div>
        <h4>Sinash turlari</h4>
        <ul class="ticks">
          <li><b>Funksional sinov:</b> har bir tugma, forma va o‘tish ishlaydimi;</li>
          <li><b>Foydalanuvchi sinovi:</b> 3–5 talaba vazifani yordamsiz bajara oladimi;</li>
          <li><b>Moslik sinovi:</b> turli brauzer va qurilmalarda tekshirish;</li>
          <li><b>Qulaylik sinovi:</b> kontrast, klaviatura va ekran o‘quvchi bilan ishlash.</li>
        </ul>
        <div class="callout emerald"><b>Maslahat.</b> Har bir sinov natijasini qisqa jadvalga yozing: muammo, sabab, tuzatish. Bu jadval hisobotda tayyor bo‘lim bo‘ladi.</div>` },
      { id: 'h2', title: 'Yakuniy hisobot va titul rasmiylashtiruvi', icon: 'file', body: `
        <p>Hisobot loyihangizning «pasporti»: u nima qilingani, nima uchun shunday qilingani va natija qanday ekanini isbotlaydi.</p>
        <ul>
          <li><b>Kirish:</b> dolzarblik, maqsad va vazifalar;</li>
          <li><b>Asosiy qism:</b> konseptual asos, O‘UR, nazariy material, test banki, multimedia va platforma tanlovi;</li>
          <li><b>Prototip tavsifi:</b> skrinshotlar va har bir ekranning vazifasi;</li>
          <li><b>Xulosa:</b> erishilgan natijalar va rivojlantirish yo‘llari.</li>
        </ul>
        <p>Har bir qarorni tamoyil bilan asoslang: masalan, «bo‘limlar ketma-ket ochiladi — bu to‘liq o‘zlashtirish (mastery learning) tamoyili».</p>
        <h4>Titul varag‘i</h4>
        <p>Hisobot TATU namunasidagi titul varag‘i bilan boshlanadi: vazirlik va universitet nomi, fan, mavzu, «Bajardi», «Guruh», «Tekshirdi» hamda «Toshkent – yil». Shu bo‘limdagi formada ma’lumotlarni kiritsangiz, titul va to‘liq hisobot avtomatik tayyorlanadi va PDF sifatida saqlanadi.</p>` },
      { id: 'h3', title: 'Himoya taqdimoti va nutq tuzilmasi', icon: 'message', body: `
        <p>8–10 daqiqalik himoyada eng muhim narsa — <b>bitta aniq g‘oya</b> va uni isbotlovchi dalillar. Tavsiya etiladigan tuzilma:</p>
        <ul>
          <li><b>1 daqiqa:</b> muammo va loyiha maqsadi;</li>
          <li><b>5–6 daqiqa:</b> prototip namoyishi — real ssenariy bo‘yicha jonli ko‘rsatish;</li>
          <li><b>1–2 daqiqa:</b> natijalar va tamoyillar qanday amalga oshgani;</li>
          <li><b>1 daqiqa:</b> xulosa va keyingi qadamlar.</li>
        </ul>
        <p>Slaydda kam matn, ko‘p vizual bo‘lsin; nutqni ovoz chiqarib kamida ikki marta mashq qiling va vaqtni o‘lchang.</p>` },
      { id: 'h4', title: 'Loyihani baholash va sertifikatlash', icon: 'award', body: `
        <p><b>Rubrika</b> — baholash mezonlari va har bir daraja tavsifi yozilgan jadval. U bahoni shaffof qiladi: talaba nimaga ball olishini oldindan biladi.</p>
        <p>Ushbu kurs rubrikasi 6 mezondan iborat: konseptual asos, O‘UR, nazariy material, test banki, multimedia va himoya.</p>
        <div class="callout indigo"><b>O‘z-o‘zini baholash</b> — metakognitiv ko‘nikma: ishingizni rubrika bo‘yicha xolis baholab, kuchli va zaif tomonlarni o‘zingiz aniqlaysiz. Bu bo‘limda siz ham shunday qilasiz.</div>
        <h4>Sertifikatlash</h4>
        <p>Barcha bo‘limlarni yakunlagan talaba yakuniy sinovni topshiradi. <b>60% va undan yuqori</b> natija bilan sertifikatga ariza avtomatik yuboriladi, o‘qituvchi tasdiqlagach sertifikat noyob ID bilan beriladi va uni chop etish yoki PNG sifatida yuklab olish mumkin.</p>
        <div class="lscheme"><span>Yakuniy sinov</span><i>→</i><span>Ariza</span><i>→</i><span>O‘qituvchi tasdig‘i</span><i>→</i><span>Sertifikat (ID)</span></div>` }
    ]
  };

  /* ---------- Har bir qadam uchun o‘quv maqsadlari (kutiladigan natijalar, Bloom taksonomiyasi fe’llari bilan) ---------- */
  const goals = {
    s1: ['Smart ta’lim tushunchasi va uning an’anaviy ta’limdan farqini izohlay oladi', 'Kursning maqsadli auditoriyasi va kutiladigan o‘quv natijalarini aniqlay oladi', 'Adaptivlik, kontekstuallik, interaktivlik va uzluksizlik tamoyillarini kurs dizayniga bog‘lay oladi'],
    s2: ['ADDIE va «orqaga loyihalash» modellarini qo‘llab kurs tuzilmasini rejalashtira oladi', 'O‘quv natijalari, mashg‘ulotlar va nazorat turlarini o‘zaro moslashtira oladi (O‘UR)', 'Modul va mavzular ketma-ketligini asoslay oladi'],
    s3: ['Nazariy materialni mikrota’lim tamoyiliga ko‘ra qisqa, maqsadli bo‘laklarga ajrata oladi', 'Multimedia tamoyillari asosida taqdimot slaydlarini tuza oladi', 'Ma’ruza va taqdimotda kognitiv yuklamani kamaytirish usullarini qo‘llay oladi'],
    s4: ['Formativ va summativ baholashni farqlay oladi va to‘g‘ri qo‘llay oladi', 'Sifatli test topshiriqlari va izohli qayta aloqa yoza oladi', 'Natijalar tahlili asosida o‘quv jarayonini tuzata oladi'],
    s5: ['LMS (Moodle va boshqalar) imkoniyatlarini kurs maqsadiga ko‘ra tanlay oladi', 'Video-dars va interaktiv media elementlarini loyihalay oladi', 'Adaptiv o‘quv trayektoriyasi va analitika ko‘rsatkichlarini rejalashtira oladi'],
    s6: ['Kurs loyihasini mezonlar (rubrika) asosida o‘z-o‘zini baholay oladi', 'Himoya nutqi va taqdimot ssenariysini tuza oladi', 'Yakuniy nazorat ro‘yxati bo‘yicha kurs sifatini tekshira oladi']
  };

  /* ---------- O‘quv videolari: faqat tekshirilgan, ochiladigan, o‘zbek tilidagi videolar ----------
     Mos o‘zbekcha video topilmagan yo‘nalishda (s1, s3) video bloki ko‘rsatilmaydi va «video ko‘rildi» sharti qo‘yilmaydi.
     Admin panel → Kurs mazmuni orqali video qo‘shish/almashtirish mumkin. */
  const videos = {
    s2: { url: 'https://www.youtube.com/watch?v=-Y6nCnUz204', title: 'Ta’lim jarayonida pedagogik texnologiyalar', author: 'Andijon davlat texnika instituti · Jo‘rabekova X.M.', dur: 461,
      note: 'Pedagogika fanidan ma’ruza: pedagogik texnologiya tushunchasi, o‘quv jarayonini loyihalash va maqsaddan natijaga yo‘naltirilgan dars.' },
    s4: { url: 'https://www.youtube.com/watch?v=80Jej03gpWA', title: 'Formativ va summativ baholash tizimi va uning mohiyati', author: 'A. Avloniy nomidagi PMMI', dur: 293,
      note: 'Formativ (jarayon davomidagi) va summativ (yakuniy) baholashning farqi, maqsadi va o‘quv jarayonidagi o‘rni.' },
    s5: { url: 'https://www.youtube.com/watch?v=hRG8HHYW6Aw', title: 'Moodle tizimida kurs yaratish', author: 'Odiljon Atabaev', dur: 285,
      note: 'Moodle elektron ta’lim platformasida o‘quv kursini yaratish va tuzish bo‘yicha amaliy ko‘rsatma — LMS bilan ishlashning birinchi qadami.' },
    s6: { url: 'https://www.youtube.com/watch?v=qyO_7nFKqRA', title: 'Zo‘r gapirish sirlari: ishonchli va aniq nutq', author: 'Bayoni Meros', dur: 553,
      note: 'Nutqda ishonch, aniqlik va ta’sirni oshirish bo‘yicha amaliy maslahatlar — himoya nutqiga tayyorgarlik uchun.' }
  };

  /* ---------- Har bir yo‘nalish uchun amaliy topshiriq ---------- */
  const tasks = {
    s1: { title: 'Smart tamoyillarni hayotiy misollarda ko‘rsating', min: 120,
      prompt: 'O‘zingiz o‘qigan yoki kuzatgan ta’lim jarayonidan (maktab, OTM, onlayn kurs) foydalanib, to‘rt tamoyilga misol keltiring.',
      steps: ['Adaptivlik, kontekstuallik, interaktivlik va uzluksizlik uchun bittadan real misol yozing.', 'Har bir misolda tamoyil qanday namoyon bo‘lganini 1–2 gapda izohlang.', 'Qaysi tamoyil eng kam qo‘llanganini va uni qanday kuchaytirish mumkinligini yozing.'] },
    s2: { title: 'Bitta mavzu uchun o‘quv natijalarini yozing', min: 120,
      prompt: 'O‘zingiz tanlagan EO‘K mavzusi uchun Blum taksonomiyasi asosida o‘lchanadigan o‘quv natijalarini tuzing.',
      steps: ['Mavzu nomini yozing.', 'Turli darajadagi 3 ta natija yozing (masalan: tushuntiradi, qo‘llaydi, loyihalaydi).', 'Har bir natija qanday nazorat shakli bilan tekshirilishini ko‘rsating.'] },
    s3: { title: 'Tamoyillarni taqqoslash jadvali', min: 120,
      prompt: 'Ma’ruza va taqdimot asosida to‘rt tamoyilni qisqacha taqqoslang.',
      steps: ['Har bir tamoyil uchun: ta’rifi (1 gap), nazariy asosi (muallif/model) va EO‘K dagi vositasini yozing.', 'Qaysi ikki tamoyil bir-birini eng ko‘p to‘ldirishini asoslang.'] },
    s4: { title: 'Izohli test savoli tuzing', min: 100,
      prompt: 'O‘z EO‘K mavzungiz bo‘yicha sifatli test topshirig‘ini yarating.',
      steps: ['Savol matnini va 4 ta variantni yozing (to‘g‘ri javobni belgilang).', 'Har bir noto‘g‘ri variant qaysi tipik xatoga asoslanganini ko‘rsating.', 'To‘g‘ri javob uchun talabaga ko‘rsatiladigan izohni yozing.'] },
    s5: { title: 'Mikro video-dars ssenariysi', min: 120,
      prompt: '5–7 daqiqalik o‘quv video-darsi uchun qisqa ssenariy tuzing.',
      steps: ['Video maqsadini bitta gapda yozing.', 'Videoni 3–4 bobga bo‘ling va har bir bob mazmunini yozing.', 'Qaysi multimedia tamoyillarini (yaqinlik, signalizatsiya, segmentlash…) qo‘llashingizni ko‘rsating.', 'Qaysi LMS da joylashingizni va nima uchun ekanini yozing.'] },
    s6: { title: 'Himoya nutqining rejasi', min: 120,
      prompt: 'Prototipingiz himoyasi uchun 8–10 daqiqalik nutq rejasini tuzing.',
      steps: ['Loyihangizning bitta asosiy g‘oyasini yozing.', 'Nutqni 4 qismga bo‘ling va har biriga vaqt ajrating.', 'Komissiya berishi mumkin bo‘lgan 2 ta savol va ularga qisqa javob tayyorlang.'] }
  };

  /* ---------- Umumiy yakuniy test: har bir yo‘nalishdan 3 ta savol ---------- */
  const finalQuestions = [
    { s: 's1', q: 'SMART akronimidagi «A» harfi qaysi xususiyatni bildiradi?', o: ['Adaptive — moslashuvchan', 'Active — faol', 'Automatic — avtomatik', 'Accessible — ochiq'], a: 0,
      e: 'SMART: Self-directed, Motivated, Adaptive, Resource-enriched, Technology-embedded. «A» — Adaptive.' },
    { s: 's1', q: 'Smart ta’limning asosiy g‘oyasi qaysi javobda to‘g‘ri ifodalangan?', o: ['Darsga ko‘proq kompyuter olib kirish', 'Texnologiyani pedagogik maqsadga xizmat qildirish', 'Barcha darslarni onlayn o‘tkazish', 'O‘qituvchini dasturga almashtirish'], a: 1,
      e: 'Texnologiya o‘z-o‘zidan ta’limni yaxshilamaydi — u pedagogik tamoyillarni amalga oshirish vositasi.' },
    { s: 's1', q: 'Smart ta’limning to‘rt asosiy tamoyili qaysi qatorda berilgan?', o: ['Tezlik, arzonlik, qulaylik, ommaviylik', 'Adaptivlik, kontekstuallik, interaktivlik, uzluksizlik', 'Nazorat, intizom, reyting, sertifikat', 'Video, audio, matn, rasm'], a: 1,
      e: 'Kurs aynan shu to‘rt tamoyil — adaptivlik, kontekstuallik, interaktivlik va uzluksizlik — atrofida qurilgan.' },
    { s: 's2', q: '«Teskari loyihalash» (backward design) qaysi qadamdan boshlanadi?', o: ['Darslik tanlashdan', 'Kutilayotgan o‘quv natijalarini aniqlashdan', 'Test savollarini yozishdan', 'Platforma tanlashdan'], a: 1,
      e: 'Avval talaba nimani bilishi va bajara olishi aniqlanadi, keyin baholash va faoliyat shunga moslanadi.' },
    { s: 's2', q: 'Qaysi o‘quv natijasi to‘g‘ri (o‘lchanadigan) tuzilgan?', o: ['Talaba smart ta’limni biladi', 'Talaba tamoyillarni tushunib yetadi', 'Talaba har bir tamoyilga EO‘K dan bittadan misol keltira oladi', 'Talaba kursni yoqtiradi'], a: 2,
      e: 'O‘lchanadigan natija kuzatiladigan harakat fe’li bilan yoziladi: «misol keltira oladi».' },
    { s: 's2', q: '«Teskari sinf» (flipped classroom) modelida auditoriya vaqti asosan nimaga sarflanadi?', o: ['Ma’ruza o‘qishga', 'Muhokama, keys va loyiha ustida ishlashga', 'Faqat test topshirishga', 'Videoni birga ko‘rishga'], a: 1,
      e: 'Nazariya darsdan oldin onlayn o‘rganiladi, auditoriya esa faol faoliyat uchun bo‘shatiladi.' },
    { s: 's3', q: 'Talabaga uning bilim darajasiga mos mazmun va sur’at taklif qilinishi qaysi tamoyil?', o: ['Kontekstuallik', 'Adaptivlik', 'Uzluksizlik', 'Interaktivlik'], a: 1,
      e: 'Adaptivlik — mazmun, sur’at va murakkablikni o‘quvchiga moslashtirish.' },
    { s: 's3', q: 'Chi va Uayli ICAP modelida eng yuqori faollik darajasi qaysi?', o: ['Passive', 'Active', 'Constructive', 'Interactive'], a: 3,
      e: 'Interactive — hamkorlikda yangi bilim qurish — ICAP modelining eng yuqori darajasi.' },
    { s: 's3', q: 'Uzluksizlik tamoyili qaysi javobda to‘g‘ri tavsiflangan?', o: ['Talaba tanaffussiz o‘qiydi', 'O‘qish istalgan joy va qurilmada uzilmasdan davom etadi, progress saqlanadi', 'Kurs hech qachon tugamaydi', 'Barcha mavzular bir kunda o‘tiladi'], a: 1,
      e: 'Uzluksizlik — texnik (progress saqlanishi, ko‘p qurilma) va pedagogik (lifelong learning) o‘lchovga ega.' },
    { s: 's4', q: 'Formativ baholashning asosiy maqsadi nima?', o: ['Yakuniy baho qo‘yish', 'Talabalarni reyting bo‘yicha saralash', 'O‘rganish jarayonida qayta aloqa berib, keyingi qadamni aniqlash', 'Diplom berish'], a: 2,
      e: 'Formativ baholash — «o‘rganish uchun baholash»: jarayon davomida xatoni ko‘rsatadi va tuzatishga yordam beradi.' },
    { s: 's4', q: 'Sifatli test topshirig‘idagi noto‘g‘ri variantlar (distraktorlar) nimaga asoslanishi kerak?', o: ['Tasodifiy so‘zlarga', 'Talabalarning tipik xatolariga', 'Hazil-mutoyibaga', 'To‘g‘ri javobning qisqartmasiga'], a: 1,
      e: 'Ishonarli distraktor tipik xatoga asoslanadi — shunda test tushunishni o‘lchaydi, taxminni emas.' },
    { s: 's4', q: 'O‘quv analitikasi o‘qituvchiga birinchi navbatda nima beradi?', o: ['Talabalarni jazolash imkonini', 'Qiynalayotgan talabani erta aniqlash va kursni yaxshilash imkonini', 'Darslarni bekor qilish imkonini', 'Faqat davomat ro‘yxatini'], a: 1,
      e: 'Progress, vaqt va natijalar tahlili qiynalayotgan talabaga o‘z vaqtida yordam berishga xizmat qiladi.' },
    { s: 's5', q: 'Mayerning «yaqinlik» (contiguity) tamoyili nimani talab qiladi?', o: ['Izoh tegishli tasvir yonida joylashishini', 'Videoning iloji boricha uzun bo‘lishini', 'Matnni ovoz bilan so‘zma-so‘z takrorlashni', 'Faqat rangli shriftdan foydalanishni'], a: 0,
      e: 'Matn va tasvir bir-biridan uzoqda bo‘lsa, ko‘z ular orasida qidiradi va kognitiv yuklama oshadi.' },
    { s: 's5', q: 'SCORM va xAPI nima uchun kerak?', o: ['Videoni siqish uchun', 'Interaktiv o‘quv modullarini turli LMS larda ishlatish va natijalarni kuzatish uchun', 'Parollarni saqlash uchun', 'Saytni tezlashtirish uchun'], a: 1,
      e: 'Bu standartlar o‘quv modullarini platformalar o‘rtasida ko‘chirish va o‘quv faoliyatini qayd etish imkonini beradi.' },
    { s: 's5', q: 'Ta’limiy video uchun qaysi tavsiya to‘g‘ri?', o: ['Bitta videoda butun kursni berish', 'Qisqa, bitta maqsadli va boblarga bo‘lingan video tayyorlash', 'Subtitrlardan voz kechish', 'Ekrandagi matnni to‘liq o‘qib berish'], a: 1,
      e: 'Segmentlash va aniq maqsad diqqatni saqlaydi; subtitrlar esa ochiqlikni oshiradi.' },
    { s: 's6', q: 'Himoya nutqida eng muhim narsa nima?', o: ['Iloji boricha ko‘p slayd ko‘rsatish', 'Bitta aniq asosiy g‘oya va uni isbotlovchi dalillar', 'Matnni slayddan o‘qib berish', 'Vaqt cheklovini e’tiborsiz qoldirish'], a: 1,
      e: 'Tinglovchi bitta aniq g‘oyani eslab qoladi; qolgan qism uni isbotlashga xizmat qiladi.' },
    { s: 's6', q: 'Rubrika nima uchun ishlatiladi?', o: ['Bahoni yashirin qilish uchun', 'Baholash mezonlari va darajalarini oldindan shaffof qilish uchun', 'Faqat o‘qituvchi uchun eslatma sifatida', 'Test savollarini tuzish uchun'], a: 1,
      e: 'Rubrika talabaga nimaga va qanday ball olishini oldindan ko‘rsatadi.' },
    { s: 's6', q: 'Prototip hisobotida har bir loyiha qarori qanday asoslanishi kerak?', o: ['Shaxsiy didga ko‘ra', 'Tegishli pedagogik tamoyil yoki nazariya bilan', 'Boshqa loyihadan nusxa olib', 'Asoslash shart emas'], a: 1,
      e: 'Masalan: «bo‘limlar ketma-ket ochiladi — bu to‘liq o‘zlashtirish (mastery learning) tamoyili».' }
  ];

  return { sections, s1, modules, plan, control, s2check, lecture, slides, questions, matchOptions, matching, video, platforms, defense, report, checklist, rubric, principlesMap, uxPrinciples, topics, videos, tasks, finalQuestions, goals };
})();
