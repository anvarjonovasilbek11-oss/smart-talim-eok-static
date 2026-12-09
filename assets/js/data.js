/* ==========================================================
   Kurs mazmuni: «Smart ta’lim va o‘qitish tamoyillari»
   Barcha matnlar shu faylda — Admin test muharriri savollarni
   localStorage’da alohida saqlaydi, bu fayl esa asl nusxa.
   ========================================================== */
window.EOK_DATA = (function () {
  'use strict';

  const sections = [
    { id: 's1', num: 1, title: 'Konseptual asos', short: 'Konseptual asos', points: 2, icon: 'target', color: '#4338ca',
      lead: 'Kurs nima uchun kerak, kimga mo‘ljallangan va yakunda talaba nimalarni bilishi, bajara olishi kerakligi.' },
    { id: 's2', num: 2, title: 'O‘quv-metodik reja (O‘UR)', short: 'O‘quv-metodik reja', points: 2, icon: 'table', color: '#0e7490',
      lead: 'Modullar, mavzular, auditoriya va mustaqil ish soatlari hamda nazorat turlari bir jadvalda.' },
    { id: 's3', num: 3, title: 'Nazariy material va Taqdimot', short: 'Nazariy material', points: 3, icon: 'book', color: '#7c3aed',
      lead: 'Mualliflik ma’ruza matni va 12 slayddan iborat interaktiv taqdimot.' },
    { id: 's4', num: 4, title: 'Interaktiv modul va Test banki', short: 'Test banki', points: 3, icon: 'checks', color: '#059669',
      lead: '12 ta izohli test savoli va tamoyillarni vaziyatlarga moslashtirish mashqi.' },
    { id: 's5', num: 5, title: 'Multimedia va Platforma', short: 'Multimedia', points: 2, icon: 'play', color: '#d97706',
      lead: 'Boblarga bo‘lingan interaktiv video-dars va LMS platformasini tanlash asoslari.' },
    { id: 's6', num: 6, title: 'Prototip hisoboti va Himoya', short: 'Himoya', points: 3, icon: 'award', color: '#be123c',
      lead: '8–10 daqiqalik himoya ssenariysi, hisobot shakli va 15 ballik rubrika bo‘yicha o‘zini baholash.' }
  ];

  /* ---------- 1-bo‘lim ---------- */
  const s1 = {
    passport: [
      ['Kurs nomi', '«Smart ta’lim va o‘qitish tamoyillari»'],
      ['Fan', 'Ta’limiy resurslarni ishlab chiqish (TRICH)'],
      ['Hajmi', '60 soat: 16 ma’ruza, 20 amaliy, 24 mustaqil'],
      ['Shakli', 'Aralash ta’lim (blended), 6 hafta'],
      ['Til', 'O‘zbek tili (lotin yozuvi)'],
      ['Baholash', '15 ballik rubrika, o‘tish chegarasi 70%']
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
  const modules = [
    { id: 'M1', title: 'Smart ta’lim asoslari' },
    { id: 'M2', title: 'O‘qitish tamoyillari' },
    { id: 'M3', title: 'Raqamli kontent va muhit' },
    { id: 'M4', title: 'Baholash va analitika' }
  ];
  const plan = [
    { n: 1, m: 'M1', topic: 'Smart ta’lim konsepsiyasi va rivojlanish tarixi', lec: 2, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Og‘zaki so‘rov' },
    { n: 2, m: 'M1', topic: 'SMART modeli: o‘zini boshqarish, motivatsiya, adaptivlik', lec: 2, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Keys tahlili' },
    { n: 3, m: 'M1', topic: 'Raqamli pedagogika va TPACK modeli', lec: 2, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Test (10 savol)' },
    { n: 4, m: 'M2', topic: 'Adaptivlik va shaxsiy o‘quv trayektoriyalari', lec: 2, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Amaliy topshiriq' },
    { n: 5, m: 'M2', topic: 'Kontekstuallik va vaziyatli ta’lim', lec: 1, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Keys tahlili' },
    { n: 6, m: 'M2', topic: 'Interaktivlik va faol o‘qitish metodlari (ICAP)', lec: 1, pr: 2, ind: 2, ctrl: 'Oraliq', form: 'Mini-loyiha' },
    { n: 7, m: 'M3', topic: 'Mikrota’lim va kognitiv yuklama nazariyasi', lec: 1, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Mikromodul yaratish' },
    { n: 8, m: 'M3', topic: 'Multimedia o‘qitish tamoyillari (R. Mayer)', lec: 1, pr: 2, ind: 2, ctrl: 'Joriy', form: 'Video-dars ssenariysi' },
    { n: 9, m: 'M3', topic: 'LMS platformalari va EO‘K arxitekturasi', lec: 1, pr: 2, ind: 2, ctrl: 'Oraliq', form: 'Platforma tahlili' },
    { n: 10, m: 'M4', topic: 'Formativ baholash va tezkor qayta aloqa', lec: 1, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Test banki tuzish' },
    { n: 11, m: 'M4', topic: 'O‘quv analitikasi va uzluksiz ta’lim', lec: 1, pr: 1, ind: 2, ctrl: 'Joriy', form: 'Analitika hisoboti' },
    { n: 12, m: 'M4', topic: 'EO‘K prototipini taqdim etish va himoya qilish', lec: 1, pr: 0, ind: 2, ctrl: 'Yakuniy', form: 'Taqdimot + hisobot' }
  ];
  const control = [
    { type: 'Joriy', weight: 40, color: '#4338ca', text: 'Har mavzu oxirida: so‘rov, keys, test va amaliy topshiriqlar. Formativ xarakterda — xatolar izoh bilan qaytariladi.' },
    { type: 'Oraliq', weight: 30, color: '#0e7490', text: '6- va 9-mavzulardan so‘ng: interaktiv mini-loyiha hamda LMS platformalari tahlili.' },
    { type: 'Yakuniy', weight: 30, color: '#d97706', text: '12-mavzu: EO‘K prototipi taqdimoti (8–10 daqiqa) va PDF hisobot, 15 ballik rubrika bo‘yicha.' }
  ];
  const s2check = [
    { q: 'Kursning umumiy hajmi necha soat?', opts: ['48 soat', '60 soat', '72 soat'], a: 1,
      ok: 'To‘g‘ri: 16 ma’ruza + 20 amaliy + 24 mustaqil = 60 soat.', no: 'Jadval pastidagi «Jami» qatoriga qarang: 16 + 20 + 24.' },
    { q: 'Oraliq nazorat qaysi mavzulardan keyin o‘tkaziladi?', opts: ['3 va 6', '6 va 9', '9 va 12'], a: 1,
      ok: 'To‘g‘ri: 6-mavzu (mini-loyiha) va 9-mavzu (platforma tahlili).', no: 'Jadvalni «Oraliq» nazorat turi bo‘yicha filtrlang.' },
    { q: 'Yakuniy nazorat shakli qanday?', opts: ['Yozma imtihon', 'Taqdimot + hisobot', 'Og‘zaki so‘rov'], a: 1,
      ok: 'To‘g‘ri: prototip himoyasi va PDF hisobot.', no: '12-mavzu qatoridagi «Nazorat shakli» ustunini ko‘ring.' }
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
        <div class="callout emerald"><b>Amaliyotda.</b> Bu kursda 4-bo‘lim testidan 70% dan kam natija olgan talaba izohlarni o‘qib qayta urinadi, 5-bo‘lim esa test o‘tilmaguncha ochilmaydi.</div>` },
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
        <div class="callout emerald"><b>Amaliyotda.</b> Moslashtirish mashqida talaba abstrakt ta’rifni emas, balki real dars vaziyatini tahlil qilib, unda qaysi tamoyil ishlayotganini aniqlaydi.</div>` },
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
        </ul>` },
      { title: 'Uzluksizlik', time: 5, html: `
        <p><b>Uzluksizlik</b> — ta’lim jarayonining vaqt, joy va qurilmadan qat’i nazar davom etishi hamda inson hayoti davomida (lifelong learning) uzilmasligi.</p>
        <h4>Ikki o‘lchov</h4>
        <ul class="ticks">
          <li><b>Texnik uzluksizlik:</b> progress saqlanadi, talaba telefonda boshlagan darsni kompyuterda to‘xtagan joyidan davom ettiradi (anytime, anywhere, any device);</li>
          <li><b>Pedagogik uzluksizlik:</b> modullar o‘zaro bog‘langan, har yangi mavzu oldingisiga tayanadi; kurs tugagach ham resurslar va hamjamiyat mavjud bo‘ladi.</li>
        </ul>
        <h4>Vositalar</h4>
        <p>Bulutli LMS, mobil ilovalar, xAPI va LRS (o‘quv tajribasini yozib boruvchi standart va ombor), mikrosertifikatlar hamda raqamli portfoliolar uzluksizlikni ta’minlaydi.</p>
        <div class="callout emerald"><b>Amaliyotda.</b> Ushbu prototip progress, javoblar va sarflangan vaqtni brauzer xotirasida saqlaydi: sahifa yangilansa ham ish yo‘qolmaydi.</div>` },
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
    { layout: 'bullets', kicker: '1-tamoyil', title: 'Adaptivlik amaliyotda', bullets: ['Kirish testi bo‘yicha boshlang‘ich modul tanlanadi', 'Shartli kirish: 70% dan keyin keyingi bo‘lim', 'Qiynalganga qo‘shimcha resurs, kuchliga murakkab topshiriq', 'Nazariy asos: Blum, Vigotskiy (scaffolding)'] },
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
    { t: 60, title: 'O‘quv-metodik reja', thesis: '4 modul, 12 mavzu, 60 soat; joriy, oraliq va yakuniy nazorat taqsimoti.' },
    { t: 60, title: 'Nazariy material va taqdimot', thesis: 'Ma’ruza tuzilmasi va 12 slaydli taqdimot; mikrota’lim va signalizatsiya tamoyillari qanday qo‘llangan.' },
    { t: 90, title: 'Interaktiv modul va test banki', thesis: '12 ta izohli savol, 70% o‘tish chegarasi, qayta urinish, moslashtirish mashqi. Bir savolni jonli ko‘rsatish.' },
    { t: 60, title: 'Multimedia va platforma', thesis: 'Boblarga bo‘lingan video-dars va Moodle tanlovining texnik-pedagogik asoslari.' },
    { t: 90, title: 'Prototip demonstratsiyasi', thesis: 'Login → qulflangan bo‘lim ogohlantirishi → test → progress paneli → Admin baholash. Jonli namoyish.' },
    { t: 30, title: 'O‘z-o‘zini baholash', thesis: '15 ballik rubrika bo‘yicha o‘z bahoingiz va eng kuchli/kuchsiz jihat.' },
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

  /* ---------- 15 ballik rubrika ---------- */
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

  return { sections, s1, modules, plan, control, s2check, lecture, slides, questions, matchOptions, matching, video, platforms, defense, report, checklist, rubric, principlesMap, uxPrinciples };
})();
