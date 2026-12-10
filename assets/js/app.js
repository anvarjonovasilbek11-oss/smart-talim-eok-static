/* ==========================================================
   Smart ta’lim EO‘K — asosiy ilova (marshrutlash, ko‘rinishlar,
   qulflash mantiqi, admin paneli)
   ========================================================== */
(function () {
  'use strict';

  const D = window.EOK_DATA;
  const ST = window.EOK_STORE;
  const S = ST.state;
  /* Asosiy 6 bo‘lim: admin sarlavha/tavsifni tahrirlashi mumkin (S.content.sections) */
  const SECS = D.sections.map(s => Object.assign({}, s));
  const ADMIN_ID = '__admin__';
  const PREVIEW_ID = '__preview__';
  /* Admin: login «Asilbek». Parol kodda ochiq yozilmaydi — faqat xeshi solishtiriladi. */
  const ADMIN_LOGIN = 'Asilbek';
  const ADMIN_PASS_HASH = 'hbo58bl';
  const PASS_PCT = 60;   // o‘tish bali 60%
  const PASS_MIN = 6;
  const SEC_COLORS = ['#4338ca', '#0e7490', '#7c3aed', '#059669', '#d97706', '#be123c', '#0f766e', '#9333ea'];
  const TOPIC_ICONS = ['book', 'compass', 'target', 'layers', 'route', 'message', 'infinity', 'zap', 'chart', 'monitor', 'file', 'star'];

  /* ---------------- yordamchilar ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, cls) => `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${window.EOK_ICONS[n] || ''}</svg>`;
  const pad = n => String(n).padStart(2, '0');
  const mmss = s => { s = Math.max(0, Math.floor(s)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
  function fmtDur(sec) {
    sec = Math.floor(sec || 0);
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return `${h} soat ${pad(m)} daq`;
    if (m) return `${m} daq ${pad(s)} s`;
    return `${s} s`;
  }
  function fmtDate(ts) {
    if (!ts) return '—';
    const d = new Date(ts);
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  }
  const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
  const fmtPts = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  /* ---------------- UI holati (sessiyada) ---------------- */
  const ui = {
    route: 'dashboard', drawer: false, navExp: {}, loginTab: 'student', loginErr: '',
    s3tab: 0, slide: 0, wide: false,
    quiz: null, matchChecked: false, s2checked: false,
    s2f: { q: '', mod: 'all', ctrl: 'all' },
    vid: { t: 0, playing: false, speed: 1, timer: null, lastSave: 0 },
    edSel: 0, gradeSel: null, stGroup: 'all',
    topic: null, stQ: '', showPass: {}, showAllPass: false, secSel: 's1',
    vidOpen: null, taskEdit: null, fin: null, finRes: null, edBank: 's4', taskF: { sec: 'all', st: 'all' }
  };

  /* ---------------- kontent: bo‘limlar va mavzular ---------------- */
  const C = () => S.content;
  function applySectionEdits() {
    D.sections.forEach((base, i) => Object.assign(SECS[i], base, C().sections[base.id] || {}));
  }
  const customSecs = () => C().custom;
  const customSec = id => customSecs().find(c => c.id === id) || null;
  const isCustom = id => !!customSec(id);
  const isCore = id => D.sections.some(s => s.id === id);
  /* Har bir yo‘nalishning standart mavzulari:
     har bir bo‘limda 4 ta Smart ta’lim mavzusi — data.js topics */
  function defaultTopics(secId) {
    return (D.topics[secId] || []).map(t => Object.assign({}, t));
  }
  function topicsOf(secId) {
    if (isCore(secId)) return Array.isArray(C().topics[secId]) ? C().topics[secId] : defaultTopics(secId);
    const c = customSec(secId);
    return c ? c.topics : [];
  }
  const hasTopics = secId => isCore(secId) || isCustom(secId);
  function setTopics(secId, arr) {
    if (isCore(secId)) C().topics[secId] = arr;
    else { const c = customSec(secId); if (c) c.topics = arr; }
  }
  function customProg(p, id) {
    p.custom = p.custom || {};
    if (!p.custom[id]) p.custom[id] = { read: [], done: false, doneAt: null };
    return p.custom[id];
  }
  /* Talaba o‘qigan mavzular ro‘yxati (yo‘nalish bo‘yicha) */
  function readList(p, secId) { p.topics = p.topics || {}; return (p.topics[secId] = p.topics[secId] || []); }
  function topicsRead(p, secId) { const ids = topicsOf(secId).map(t => t.id); return readList(p, secId).filter(x => ids.includes(x)).length; }
  const allTopicSecs = () => SECS.map(s => s.id).concat(customSecs().map(c => c.id));
  function totalTopics() { return allTopicSecs().reduce((a, id) => a + topicsOf(id).length, 0); }
  function userTopicsRead(p) { return allTopicSecs().reduce((a, id) => a + topicsRead(p, id), 0); }

  /* Video va amaliy topshiriq: standart (data.js) + admin tahriri (S.content.videos / tasks) */
  function videoOf(secId) {
    const o = C().videos[secId];
    if (o === null) return null;                       // admin videoni olib tashlagan
    if (o) return o;
    const c = customSec(secId);
    return c ? (c.video || null) : (D.videos[secId] || null);
  }
  function taskOf(secId) {
    const o = C().tasks[secId];
    if (o === null) return null;
    if (o) return o;
    const c = customSec(secId);
    return c ? (c.task || null) : (D.tasks[secId] || null);
  }
  /* Video havolasini tahlil qilish: YouTube, Vimeo yoki to‘g‘ridan-to‘g‘ri fayl (.mp4/.webm/.ogg, jumladan assets/videos/…) */
  function parseVideo(url) {
    url = String(url || '').trim();
    if (!url) return null;
    let m = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
    if (m) return { type: 'yt', id: m[1] };
    m = url.match(/vimeo\.com\/(?:video\/)?(\d{6,})/i);
    if (m) return { type: 'vimeo', id: m[1] };
    if (/\.(mp4|webm|ogg|ogv|m4v)(\?.*)?$/i.test(url) && (/^https:\/\//i.test(url) || /^[\w./-]+$/.test(url))) return { type: 'file', src: url };
    return null;
  }
  const SET = () => S.settings;
  const certPass = () => Math.min(100, Math.max(1, Number(SET().certPass) || 60));

  /* ================= Ko‘rinish sozlamalari: mavzu, til, maxsus imkoniyatlar =================
     Admin va talaba uchun birdek ishlaydi; kirishdan oldin ham. Alohida kalitda saqlanadi (sessiyaga bog‘liq emas). */
  const PREF_KEY = 'smart-eok-prefs';
  const LANGS = [['uz', 'O‘zbekcha'], ['en', 'English'], ['ru', 'Русский']];
  const PREF = (() => {
    let p = {};
    try { p = JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch (e) { p = {}; }
    let dark = false;
    try { dark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { dark = false; }
    return {
      theme: p.theme === 'dark' || p.theme === 'light' ? p.theme : (dark ? 'dark' : 'light'),
      lang: LANGS.some(l => l[0] === p.lang) ? p.lang : 'uz',
      fs: [0, 1, 2].includes(p.fs) ? p.fs : 0,
      hc: !!p.hc, calm: !!p.calm,
      rate: [0.8, 1, 1.2].includes(p.rate) ? p.rate : 1
    };
  })();
  function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify(PREF)); } catch (e) { /* xususiy rejim */ } }
  function applyPrefs() {
    const h = document.documentElement;
    h.dataset.theme = PREF.theme;
    h.dataset.fs = String(PREF.fs);
    h.classList.toggle('hc', PREF.hc);
    h.classList.toggle('calm', PREF.calm);
    h.lang = PREF.lang;
    let m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    m.content = PREF.hc ? '#000000' : PREF.theme === 'dark' ? '#0f1424' : '#f4f5fa';
  }
  applyPrefs();

  function prefTools(extra) {
    const dark = PREF.theme === 'dark';
    return `<div class="prefs ${extra || ''}" role="group" aria-label="Ko‘rinish sozlamalari">
      <button class="pref-btn" data-action="speak-toggle" aria-pressed="${CTR.on}" aria-label="${CTR.on ? 'Bosib o‘qish rejimini o‘chirish' : 'Bosilgan matnni ovozda o‘qish rejimini yoqish'}" title="${CTR.on ? 'Bosib o‘qish rejimini o‘chirish' : 'Bosilgan matnni ovozda o‘qish rejimini yoqish'}">${ic('volume')}</button>
      <button class="pref-btn" data-action="theme-toggle" aria-pressed="${dark}" aria-label="${dark ? 'Kunduzgi rejimga o‘tish' : 'Tungi rejimga o‘tish'}" title="${dark ? 'Kunduzgi rejim' : 'Tungi rejim'}">${ic(dark ? 'sun' : 'moon')}</button>
      <label class="lang-pick no-tr" title="Interfeys tili">${ic('globe')}<span class="sr-only">Interfeys tili</span>
        <select data-change="lang" aria-label="Interfeys tili / Language / Язык">${LANGS.map(([k, l]) => `<option value="${k}" ${PREF.lang === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <button class="pref-btn" data-action="a11y-open" aria-haspopup="dialog" aria-label="Ko‘zi ojizlar uchun maxsus imkoniyatlar" title="Maxsus imkoniyatlar">${ic('a11y')}</button>
    </div>`;
  }
  function refreshPrefUI() { $$('.prefs').forEach(el => { if (el.classList.contains('lp-prefs')) { el.outerHTML = lpPrefs(); return; } const k = el.className.replace('prefs', '').trim(); el.outerHTML = prefTools(k); }); }

  /* ---------- maxsus imkoniyatlar paneli ---------- */
  function a11yBody() {
    const tg = (act, on, icn, l, d) => `<button class="a11y-tgl ${on ? 'on' : ''}" data-action="${act}" role="switch" aria-checked="${on}">${ic(icn)}<span><b>${l}</b><em>${d}</em></span><i class="tgl-ui" aria-hidden="true"></i></button>`;
    return `<div class="a11y-panel">
      <div class="a11y-row" role="radiogroup" aria-label="Matn o‘lchami">
        <p class="a11y-h">${ic('type')}Matn o‘lchami</p>
        <div class="seg three">${['Normal', 'Katta', 'Juda katta'].map((l, i) => `<button role="radio" aria-checked="${PREF.fs === i}" class="${PREF.fs === i ? 'on' : ''}" data-action="a11y-fs" data-v="${i}"><span class="fs-a" style="font-size:${14 + i * 4}px">A</span>${l}</button>`).join('')}</div>
      </div>
      <div class="a11y-row">
        ${tg('a11y-hc', PREF.hc, 'contrast', 'Yuqori kontrast', 'qora fon, oq matn, sariq havolalar va ramkalar')}
        ${tg('theme-toggle', PREF.theme === 'dark', 'moon', 'Tungi rejim', 'ko‘zni charchatmaydigan to‘q ranglar')}
        ${tg('a11y-calm', PREF.calm, 'pause', 'Animatsiyalarni o‘chirish', 'harakatga sezgir foydalanuvchilar uchun')}
      </div>
      <div class="a11y-row">
        <p class="a11y-h">${ic('volume')}Ovozli o‘qish</p>
        ${canSpeak() ? `${tg('speak-toggle', CTR.on, 'volume', 'Bosib o‘qish rejimi', 'matn yoki kartochka ustiga bosilganda o‘sha qism ovozda o‘qiladi (Alt+S)')}
        <div class="row">
          <button class="btn primary" data-action="speak-page">${ic('volume')}Sahifani o‘qish</button>
          <button class="btn ghost" data-action="speak-stop">${ic('stop')}To‘xtatish</button>
          <label class="fld inline"><span>Tezlik</span><select data-change="speech-rate">${[[0.8, 'Sekin'], [1, 'Oddiy'], [1.2, 'Tez']].map(([v, l]) => `<option value="${v}" ${PREF.rate === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        </div>
        <p class="hint">${ic('info')}Matnning bir qismini belgilab «Sahifani o‘qish»ni bossangiz, faqat belgilangan qism o‘qiladi. Mavzu sahifasida esa mavzu matni o‘qiladi.</p>`
        : `<p class="hint">${ic('alert')}Brauzeringiz ovozli o‘qishni (Web Speech API) qo‘llab-quvvatlamaydi. Chrome, Edge yoki Safari’ning yangi versiyasidan foydalaning.</p>`}
      </div>
      <div class="a11y-row">
        <p class="a11y-h">${ic('key')}Klaviatura bilan boshqarish</p>
        <ul class="kbd-list">
          <li><kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd><span>keyingi / oldingi element</span></li>
          <li><kbd>Enter</kbd> yoki <kbd>Probel</kbd><span>tugmani bosish, belgilash</span></li>
          <li><kbd>Esc</kbd><span>oynani yopish, ovozli o‘qishni to‘xtatish</span></li>
          <li><kbd>Alt</kbd>+<kbd>A</kbd><span>shu panelni ochish</span></li>
          <li><kbd>Alt</kbd>+<kbd>S</kbd><span>bosib o‘qish rejimini yoqish / o‘chirish</span></li>
        </ul>
      </div>
    </div>`;
  }
  function openA11y() {
    modal({ icon: 'a11y', title: 'Maxsus imkoniyatlar', body: a11yBody(), cancelText: 'Yopish', wide: true });
    const m = $('.modal'); if (m) m.classList.add('a11y-modal');
    setTimeout(() => { const b = $('.a11y-modal [data-action="a11y-fs"].on'); if (b) { b.focus({ preventScroll: true }); const mb = $('.a11y-modal'); if (mb) mb.scrollTop = 0; } }, 60);
  }
  function refreshA11y() { const b = $('.a11y-modal .modal-body'); if (b) { b.innerHTML = a11yBody(); translateTree(b); } }

  /* ---------- ovozli o‘qish (Web Speech API) ---------- */
  const canSpeak = () => { try { return 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function'; } catch (e) { return false; } };
  /* ---------- «Bosilgan elementni ovozda o‘qish» rejimi (click-to-read) ----------
     Karnay tugmasi rejimni yoqadi/o‘chiradi. Rejim faol bo‘lsa, matn bloki (sarlavha, paragraf, ro‘yxat bandi,
     jadval katakchasi, topshiriq sharti…) bosilganda aynan o‘sha blok o‘qiladi. Tugmalar, havolalar, forma
     maydonlari va menyu odatdagidek ishlaydi — ular o‘qish uchun ushlab qolinmaydi. */
  const CTR = { on: false, el: null, seq: 0, warnedVoice: false };
  const READ_SEL = 'h1, h2, h3, h4, h5, p, li, td, th, dt, dd, blockquote, figcaption, summary, .lead, .hint, .callout, .task-brief, .task-text, .stat, .sec-prog, .pill, .muted, .nav-s, .topic-n, .vid-meta, .q-text, .fq legend, .cert2-in';
  const NO_READ_SEL = 'button, a, input, select, textarea, label, [data-action], [data-change], [data-input], [contenteditable], .ctr-bar, .modal-actions, .prefs, .sb-foot, video, iframe';
  function setSpeaking(on) {
    document.documentElement.classList.toggle('speaking', on);
    if (!on && CTR.el) { CTR.el.classList.remove('ctr-reading'); CTR.el = null; }
    updateCtrBar();
  }
  function ctrButtons() {
    $$('[data-action="speak-toggle"]').forEach(b => {
      b.setAttribute('aria-pressed', String(CTR.on));
      b.innerHTML = ic('volume');
      b.title = CTR.on ? 'Bosib o‘qish rejimini o‘chirish' : 'Bosilgan matnni ovozda o‘qish rejimini yoqish';
      b.setAttribute('aria-label', b.title);
    });
  }
  function voiceFor(lang) {
    const voices = canSpeak() && window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const v = voices.find(x => x.lang && x.lang.toLowerCase().startsWith(lang));
    return { voice: v || (lang === 'uz' ? voices.find(x => /^tr/i.test(x.lang)) : null), exact: !!v, any: voices.length > 0 };
  }
  /* opts: { quiet, el, onEnd } */
  function speak(text, contentLang, opts) {
    opts = opts || {};
    if (!canSpeak()) { toast('Brauzeringiz ovozli o‘qishni qo‘llab-quvvatlamaydi. Chrome, Edge yoki Safari’ning yangi versiyasidan foydalaning.', 'warn', 'Ovozli o‘qish mavjud emas'); return false; }
    if (!text) { toast('O‘qish uchun matn topilmadi.', 'info'); return false; }
    const ss = window.speechSynthesis;
    ss.cancel();
    if (CTR.el) { CTR.el.classList.remove('ctr-reading'); CTR.el = null; }
    const seq = ++CTR.seq;
    const lang = contentLang || PREF.lang;
    const code = { uz: 'uz-UZ', en: 'en-US', ru: 'ru-RU' }[lang];
    const vf = voiceFor(lang);
    const parts = text.match(/[^.!?;:]{1,200}[.!?;:]?/g) || [text];
    const done = () => { if (seq !== CTR.seq) return; setSpeaking(false); if (opts.onEnd) opts.onEnd(); };
    try {
    parts.forEach((t, i) => {
      const u = new window.SpeechSynthesisUtterance(t.trim());
      u.lang = vf.voice ? vf.voice.lang : code; if (vf.voice) u.voice = vf.voice; u.rate = PREF.rate;
      if (i === parts.length - 1) u.onend = done;
      u.onerror = e => { if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; done(); toast('Ovozni ijro etib bo‘lmadi. Qurilmada nutq sintezi ovozi o‘rnatilganini tekshiring.', 'warn', 'Ovozli o‘qish'); };
      ss.speak(u);
    });
    } catch (e) { setSpeaking(false); toast('Ovozni ijro etib bo‘lmadi. Qurilmada nutq sintezi ovozi o‘rnatilganini tekshiring.', 'warn', 'Ovozli o‘qish'); return false; }
    if (opts.el) { CTR.el = opts.el; opts.el.classList.add('ctr-reading'); }
    CTR.text = text; CTR.lang = lang;
    setSpeaking(true);
    if (!vf.exact && !CTR.warnedVoice) {
      CTR.warnedVoice = true;
      toast(lang === 'uz'
        ? 'Qurilmada o‘zbekcha ovoz topilmadi — yaqin ovoz ishlatiladi. Windows’da: Sozlamalar → Vaqt va til → Nutq → o‘zbek tilini qo‘shing (Edge brauzerida o‘zbekcha ovoz mavjud).'
        : 'Tanlangan til uchun ovoz topilmadi — standart ovoz ishlatiladi.', 'info', 'Ovozli o‘qish');
    } else if (!opts.quiet) toast('Ovozli o‘qish boshlandi. To‘xtatish: Esc yoki «To‘xtatish» tugmasi.', 'info');
    return true;
  }
  function stopSpeak() { CTR.seq++; if (canSpeak()) window.speechSynthesis.cancel(); setSpeaking(false); }
  function setCtr(on) {
    if (on && !canSpeak()) { toast('Brauzeringiz ovozli o‘qishni qo‘llab-quvvatlamaydi. Chrome, Edge yoki Safari’ning yangi versiyasidan foydalaning.', 'warn', 'Ovozli o‘qish mavjud emas'); return; }
    CTR.on = !!on;
    document.documentElement.classList.toggle('ctr', CTR.on);
    if (!CTR.on) stopSpeak();
    ctrButtons(); updateCtrBar(); refreshA11y();
    if (CTR.on) toast('Bosib o‘qish rejimi yoqildi: o‘qimoqchi bo‘lgan matn, sarlavha yoki kartochka ustiga bosing. Tugmalar odatdagidek ishlaydi.', 'success', 'Ovozli o‘qish');
  }
  function speakToggle() { setCtr(!CTR.on); }
  function updateCtrBar() {
    let bar = $('#ctr-bar');
    if (!CTR.on || !S.session) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'ctr-bar'; bar.className = 'ctr-bar no-speak'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Ovozli o‘qish boshqaruvi');
      document.body.appendChild(bar);
    }
    const reading = document.documentElement.classList.contains('speaking');
    const snippet = reading && CTR.text ? CTR.text.slice(0, 60) + (CTR.text.length > 60 ? '…' : '') : '';
    bar.innerHTML = `<span class="ctr-ic ${reading ? 'on' : ''}" aria-hidden="true">${ic('volume')}<i></i><i></i><i></i></span>
      <span class="ctr-st" role="status" aria-live="polite"><b>${reading ? 'O‘qilmoqda' : 'Bosib o‘qish rejimi'}</b><em>${reading ? `<span class="no-tr">${esc(snippet)}</span>` : 'Matn ustiga bosing'}</em></span>
      <label class="ctr-rate"><span class="sr-only">Tezlik</span><select data-change="speech-rate" aria-label="Tezlik">${[[0.8, 'Sekin'], [1, 'Oddiy'], [1.2, 'Tez']].map(([v, l]) => `<option value="${v}" ${PREF.rate === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <button class="btn sm ghost" data-action="speak-stop" ${reading ? '' : 'disabled'}>${ic('stop')}<span>To‘xtatish</span></button>
      <button class="icon-btn sm" data-action="speak-toggle" aria-label="Bosib o‘qish rejimini o‘chirish" title="Rejimni o‘chirish">${ic('x')}</button>`;
    translateTree(bar);
  }
  function readableText() {
    const sel = String(window.getSelection ? window.getSelection() : '').trim();
    if (sel.length > 2) return { text: sel, content: true };
    const topic = $('.topic-read');
    const root = topic || $('.modal .modal-body') || $('#view') || $('.login-card');
    if (!root) return { text: '', content: false };
    return { text: blockText(root), content: !!topic };
  }
  function blockText(el) {
    const c = el.cloneNode(true);
    c.querySelectorAll('svg, script, style, .sr-only, .no-speak, select, .topic-dots').forEach(n => n.remove());
    c.querySelectorAll('h1, h2, h3, h4, p, li, td, th, button, label, summary').forEach(n => n.append('. '));
    return c.textContent.replace(/\s+/g, ' ').replace(/(\.\s*){2,}/g, '. ').replace(/^[.\s]+/, '').trim();
  }
  /* bosilgan joydan o‘qiladigan blokni topish; boshqaruv elementlari — null (ular odatdagidek ishlaydi) */
  function readTarget(t) {
    if (!t || !t.closest || !S.session) return null;
    if (t.closest(NO_READ_SEL)) return null;
    if (!t.closest('#view, .modal-body, .sidebar .sb-profile, .topbar .tb-title')) return null;
    const el = t.closest(READ_SEL) || t.closest('.card, .sec-hero, section');
    if (!el || !blockText(el)) return null;
    return el;
  }
  document.addEventListener('click', ev => {
    if (!CTR.on || ev.defaultPrevented) return;
    const el = readTarget(ev.target);
    if (!el) return;
    if (String(window.getSelection ? window.getSelection() : '').trim().length > 2) return;   // matn belgilanayotgan bo‘lsa — xalaqit bermaymiz
    if (CTR.el === el && document.documentElement.classList.contains('speaking')) { stopSpeak(); return; }   // o‘sha blokni qayta bosish — to‘xtatish
    const content = !!el.closest('.prose, .topic-read, .no-tr, .task-text, .cert2') || PREF.lang === 'uz';
    speak(blockText(el), content ? 'uz' : null, { quiet: true, el });
  });

  /* ---------- interfeys tarjimasi (UZ asosiy; EN, RU) ----------
     Ilova matnlari o‘zbekcha yoziladi; tanlangan tilda DOM’ga qo‘shilgan har bir interfeys matni lug‘at bo‘yicha almashtiriladi.
     Kurs mazmuni (mavzu matnlari, sertifikat, foydalanuvchi kiritgan matnlar) asl tilida qoladi. */
  const I18N = window.EOK_I18N || { en: {}, ru: {}, rx: [] };
  const NO_TR = '.prose, .topic-x, .cert2, code, textarea, kbd, .no-tr, .tbl .u-name';
  const TR_ATTR = ['placeholder', 'title', 'aria-label'];
  function trStr(s) {
    if (PREF.lang === 'uz' || s == null) return null;
    const k = String(s).replace(/\s+/g, ' ').trim();
    if (!k || !/[A-Za-z‘’]/.test(k)) return null;
    const d = I18N[PREF.lang] || {};
    const keepWs = v => String(s).replace(/\S[\s\S]*\S|\S/, () => v);
    if (Object.prototype.hasOwnProperty.call(d, k)) return keepWs(d[k]);
    for (const r of I18N.rx) {
      if (r[0].test(k)) {
        const out = k.replace(r[0], PREF.lang === 'en' ? r[1] : r[2]).replace(/\{(.+?)\}/g, (m, w) => { const t = d[w]; return t != null ? t : w; });
        return keepWs(out);
      }
    }
    return null;
  }
  function trEl(el) { TR_ATTR.forEach(a => { const v = el.getAttribute(a); if (v) { const t = trStr(v); if (t != null) el.setAttribute(a, t); } }); }
  function translateTree(root) {
    if (PREF.lang === 'uz' || !root) return;
    if (root.nodeType === 3) { if (root.parentElement && root.parentElement.closest(NO_TR)) return; const t = trStr(root.nodeValue); if (t != null) root.nodeValue = t; return; }
    if (root.nodeType !== 1 || root.closest(NO_TR)) return;
    trEl(root);
    const w = document.createTreeWalker(root, 5 /* ELEMENT | TEXT */, { acceptNode: n => (n.nodeType === 1 && n.matches(NO_TR)) ? 2 /* REJECT */ : 1 });
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 1) trEl(n);
      else { const t = trStr(n.nodeValue); if (t != null) n.nodeValue = t; }
    }
  }
  function translateAll() { if (PREF.lang === 'uz') return; translateTree(document.body); const t = trStr(document.title); if (t != null) document.title = t; }
  if (window.MutationObserver) {
    new MutationObserver(ms => {
      if (PREF.lang === 'uz') return;
      for (const m of ms) m.addedNodes.forEach(translateTree);
    }).observe(document.body, { childList: true, subtree: true });
  }
  function setLang(v) {
    if (!LANGS.some(l => l[0] === v) || v === PREF.lang) return;
    PREF.lang = v; savePrefs(); applyPrefs();
    document.title = 'Smart ta’lim EO‘K';
    const keepModal = !!$('.a11y-modal');
    render();
    if (keepModal) openA11y();
    translateAll();
    const f = $('[data-change="lang"]'); if (f) f.focus();
    toast({ uz: 'Interfeys tili: o‘zbekcha.', en: 'Interface language: English. Course content stays in Uzbek.', ru: 'Язык интерфейса: русский. Содержание курса остаётся на узбекском.' }[v], 'success');
  }

  /* ---------- kutilmagan xatolar: tushunarli yo‘riqnoma ---------- */
  let lastErrAt = 0;
  function reportError(msg) {
    if (Date.now() - lastErrAt < 5000) return;
    lastErrAt = Date.now();
    try { console.error('[Smart EO‘K]', msg); } catch (e) { /* */ }
    try { ST.save(); } catch (e) { /* */ }
    toast('Sahifani yangilang (F5). O‘quv progressingiz brauzerda saqlangan va yo‘qolmaydi. Muammo takrorlansa, o‘qituvchiga (admin) murojaat qiling.', 'error', 'Kutilmagan xatolik yuz berdi');
  }
  window.addEventListener('error', e => { if (e && e.message && !/ResizeObserver/.test(e.message)) reportError(e.message); });
  window.addEventListener('unhandledrejection', e => reportError(e && e.reason && (e.reason.message || String(e.reason))));
  window.addEventListener('pagehide', () => { try { ST.save(); } catch (e) { /* */ } });


  /* Mavzu matni: HTML (xavfsizlantirilgan) yoki oddiy matn (bo‘sh qator — xatboshi, «- » — ro‘yxat, «## » — sarlavha, **qalin**) */
  function sanitize(html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input,button,textarea,select,base').forEach(n => n.remove());
    t.content.querySelectorAll('*').forEach(n => Array.from(n.attributes).forEach(a => {
      const v = a.value.replace(/\s+/g, '').toLowerCase();
      if (/^on/i.test(a.name) || (/^(href|src|xlink:href|action|formaction)$/i.test(a.name) && /^(javascript|data|vbscript):/.test(v))) n.removeAttribute(a.name);
    }));
    return t.innerHTML;
  }
  function richText(src) {
    src = String(src || '').trim();
    if (!src) return '<p class="muted">Mavzu matni hali kiritilmagan.</p>';
    if (/<\/?(p|ul|ol|li|b|i|h\d|div|span|br|strong|em|table)\b/i.test(src)) return sanitize(src);
    const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    /* qatorma-qator: sarlavha, ketma-ket ro‘yxat bandlari va oddiy qatorlar (xatboshi) guruhlanadi */
    let out = '', para = [], list = [];
    const flushP = () => { if (para.length) out += `<p>${para.map(inline).join('<br>')}</p>`; para = []; };
    const flushL = () => { if (list.length) out += `<ul>${list.map(l => `<li>${inline(l)}</li>`).join('')}</ul>`; list = []; };
    src.split('\n').forEach(raw => {
      const l = raw.trim();
      if (!l) { flushP(); flushL(); return; }
      if (/^#{2,4}\s+/.test(l)) { flushP(); flushL(); out += `<h4>${inline(l.replace(/^#+\s+/, ''))}</h4>`; return; }
      if (/^[-•*]\s+/.test(l)) { flushP(); list.push(l.replace(/^[-•*]\s+/, '')); return; }
      flushL(); para.push(l);
    });
    flushP(); flushL();
    return out;
  }

  /* Parol kuchliligi: 0–4 */
  function passScore(pw) {
    let s = 0;
    if (pw.length >= PASS_MIN) s++;
    if (pw.length >= 10) s++;
    if (/[a-zA-Z]/.test(pw) && /\d/.test(pw)) s++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw) || /[^a-zA-Z0-9]/.test(pw)) s++;
    return Math.min(4, s);
  }
  const PASS_LBL = ['Juda zaif', 'Zaif', 'O‘rtacha', 'Yaxshi', 'Kuchli'];
  function passProblems(pw) {
    const e = [];
    if (pw.length < PASS_MIN) e.push(`Parol kamida ${PASS_MIN} belgidan iborat bo‘lsin.`);
    if (!/[a-zA-Z]/.test(pw) || !/\d/.test(pw)) e.push('Parolda kamida bitta harf va bitta raqam bo‘lsin.');
    if (/\s/.test(pw)) e.push('Parolda bo‘sh joy bo‘lmasin.');
    return e;
  }
  function pwField(name, label, opts) {
    opts = opts || {};
    return `<label class="fld"><span>${esc(label)}</span><span class="pw-wrap"><input name="${name}" type="password" autocomplete="${opts.ac || 'current-password'}" placeholder="${esc(opts.ph || '')}" ${opts.meter ? `data-input="pw-meter" data-meter="${opts.meter}"` : ''} required><button type="button" class="pw-eye" data-action="pw-eye" aria-label="Parolni ko‘rsatish" title="Ko‘rsatish / yashirish">${ic('eye')}</button></span></label>
      ${opts.meter ? `<div class="pw-meter" id="${opts.meter}" data-s="-1"><i></i><i></i><i></i><i></i><span>Parol kuchliligi</span></div>` : ''}`;
  }
  const loginOk = l => /^[a-zA-Z0-9_.-]{3,24}$/.test(l);
  const passChanged = u => !!u.passChangedAt;

  /* ---------------- rol va foydalanuvchi ---------------- */
  const isAdmin = () => !!(S.session && S.session.role === 'admin');
  /* «Talaba rejimida ko‘rish» olib tashlangan: admin doim to‘liq boshqaruv muhitida ishlaydi */
  const isPreview = () => false;
  const locksOn = () => !isAdmin() || isPreview();
  const effId = () => isAdmin() ? (isPreview() ? PREVIEW_ID : ADMIN_ID) : S.session.id;
  function cur() {
    const id = effId();
    if (!S.users[id]) {
      if (id === ADMIN_ID) ST.createUser(ADMIN_ID, { name: 'O‘qituvchi', group: 'Admin', kind: 'system' });
      else if (id === PREVIEW_ID) ST.createUser(PREVIEW_ID, { name: 'Talaba (ko‘rinish)', group: 'Preview', kind: 'system' });
    }
    return S.users[id];
  }
  const prog = () => cur().progress;
  const questions = () => (Array.isArray(S.questions) && S.questions.length ? S.questions : D.questions);
  const students = () => Object.values(S.users).filter(u => u.kind !== 'system').sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
  const passCount = n => Math.ceil(n * PASS_PCT / 100);

  /* ---------------- bo‘lim shartlari ---------------- */
  function watchPct(p) { return Math.min(100, Math.round(p.s5.watched.length / D.video.duration * 100)); }

  /* Har bir yo‘nalish uchun umumiy shartlar: mavzular, video, amaliy topshiriq */
  function baseReqs(id, p) {
    const out = [], n = topicsOf(id).length, r = topicsRead(p, id);
    out.push({ k: 'topics', l: n ? `Barcha ${n} ta mavzu o‘qildi (${r}/${n})` : 'Yo‘nalishda hali mavzu yo‘q', ok: n > 0 && r >= n });
    if (videoOf(id)) out.push({ k: 'video', l: 'O‘quv videosi ko‘rildi', ok: !!(p.videos || {})[id] });
    if (taskOf(id)) { const t = (p.tasks || {})[id]; out.push({ k: 'task', l: t && t.status === 'returned' ? 'Amaliy topshiriq qayta ishlashga qaytarilgan' : 'Amaliy topshiriq yuborildi', ok: !!t && t.status !== 'returned' }); }
    return out;
  }
  /* ---------------- bo‘lim testi va 10 ta amaliy topshiriq ---------------- */
  const SW = window.EOK_SECWORK || { tasks: {}, tests: {} };
  const ptList = id => SW.tasks[id] || [];
  const stQs = id => SW.tests[id] || [];
  const ptSt = (p, id) => { p.prac = p.prac || {}; return p.prac[id] || (p.prac[id] = {}); };
  const stSt = (p, id) => { p.stest = p.stest || {}; return p.stest[id] || (p.stest[id] = { best: 0, attempts: 0, last: null, at: null }); };
  const ptDone = (p, id) => ptList(id).filter(t => ((p.prac || {})[id] || {})[t.id] && p.prac[id][t.id].done).length;
  const stBest = (p, id) => (((p.stest || {})[id]) || {}).best || 0;
  /* barqaror (har safar bir xil) aralashtirish — variantlar tartibi qayta chizilganda o‘zgarmaydi */
  function seeded(arr, seed) {
    let h = 2166136261; for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const b = arr.slice();
    for (let i = b.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; const j = h % (i + 1); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }
  function workReqs(id, p) {
    const out = [], n = ptList(id).length, q = stQs(id).length;
    if (q) out.push({ k: 'stest', l: `Bo‘lim testi: kamida ${PASS_PCT}% to‘g‘ri javob (eng yaxshi natija: ${stBest(p, id)}%)`, ok: stBest(p, id) >= PASS_PCT });
    if (n) out.push({ k: 'prac', l: `${n} ta amaliy topshiriq bajarildi (${ptDone(p, id)}/${n})`, ok: ptDone(p, id) >= n });
    return out;
  }
  /* Keyingi bosqich qulfi haqida tushunarli xabar */
  function gateMsg(id, p) {
    const n = ptList(id).length, d = ptDone(p, id), tOk = stBest(p, id) >= PASS_PCT;
    if (!n && !stQs(id).length) return '';
    if (tOk && d >= n) return '';
    return `Keyingi bosqichga o‘tish uchun bo‘lim testini yakunlang va ${n} ta amaliy topshiriqni to‘liq bajaring — hozir ${d}/${n} bajarilgan.`;
  }
  /* Asosiy 6 bo‘limda keyingi bosqichni ochadigan shartlar: mavzular o‘qilgan, bo‘lim testi topshirilgan, 10/10 amaliy topshiriq.
     Qolgan bandlar (video, o‘qituvchiga yuboriladigan topshiriq, tasdiqlar, slaydlar…) — tavsiya etiladi, qulflamaydi. */
  function reqs(id, p) {
    if (SECS.some(s => s.id === id)) return reqsCore(id, p).filter(r => r.k === 'topics').concat(workReqs(id, p));
    return reqsCore(id, p);
  }
  const extraReqs = (id, p) => SECS.some(s => s.id === id) ? reqsCore(id, p).filter(r => r.k !== 'topics') : [];
  function reqsCore(id, p) {
    const base = baseReqs(id, p);
    switch (id) {
      case 's1': return base.concat([
        { l: '«Smart ta’lim konsepsiyasini o‘zlashtirdim» tasdig‘i belgilandi', ok: p.s1.ack }]);
      case 's2': return base.concat([
        { l: 'O‘UR bo‘yicha mini-tekshiruv to‘g‘ri bajarildi (3/3)', ok: p.s2.checked },
        { l: '«O‘UR bilan tanishdim» tasdig‘i belgilandi', ok: p.s2.ack }]);
      case 's3': return base.concat([
        { l: `Taqdimot slaydlari ko‘rildi (${p.s3.slides.length}/${D.slides.length})`, ok: p.s3.slides.length >= D.slides.length }]);
      case 's4': return base.concat([
        { l: `Test: kamida ${PASS_PCT}% to‘g‘ri javob (eng yaxshi natija: ${p.s4.best}%)`, ok: p.s4.best >= PASS_PCT },
        { l: 'Amaliy moslashtirish mashqi to‘liq bajarildi', ok: p.s4.matchDone }]);
      case 's5': return base.concat([
        { l: `Interaktiv video-dars kamida 90% ko‘rildi (${watchPct(p)}%)`, ok: watchPct(p) >= 90 },
        { l: 'Platforma tanlovi asoslanishi bilan tanishildi', ok: p.s5.ack }]);
      case 's6': return base.concat([
        { l: `Himoya ssenariysi slaydlari ko‘rib chiqildi (${p.s6.plan.length}/${D.defense.length})`, ok: p.s6.plan.length >= D.defense.length },
        { l: 'Rubrika bo‘yicha o‘z-o‘zini baholash saqlandi', ok: !!p.s6.selfSavedAt },
        { l: `Yakuniy nazorat ro‘yxati bajarildi (${p.s6.checklist.length}/${D.checklist.length})`, ok: p.s6.checklist.length >= D.checklist.length }]);
    }
    return isCustom(id) ? base : [];
  }
  /* Bo‘lim progress obyekti: asosiy bo‘limlar uchun p.sN, qo‘shimchalar uchun p.custom[id] */
  const secState = (p, id) => isCustom(id) ? customProg(p, id) : p[id];
  const allOk = (id, p) => reqs(id, p).every(r => r.ok);
  function secById(id) {
    const s = SECS.find(x => x.id === id);
    if (s) return s;
    const i = customSecs().findIndex(c => c.id === id);
    if (i < 0) return null;
    const c = customSecs()[i];
    return { id: c.id, num: SECS.length + i + 1, title: c.title, short: c.short || c.title, lead: c.lead || '', icon: c.icon || 'layers', color: c.color || SEC_COLORS[0], points: 0, custom: true };
  }
  const allSecs = () => SECS.concat(customSecs().map(c => secById(c.id)));
  function secProg(id, p) {
    if (secState(p, id).done) return 1;
    const r = reqs(id, p);
    return r.length ? r.filter(x => x.ok).length / r.length * 0.9 : 0;
  }
  const overall = p => Math.round(SECS.reduce((a, s) => a + s.points * secProg(s.id, p), 0) / (SECS.reduce((a, s) => a + s.points, 0) || 1) * 100);
  const earned = p => SECS.reduce((a, s) => a + (p[s.id].done ? s.points : 0), 0);
  /* Rubrika bahosi foizda ko‘rsatiladi (mustaqil ish ballari interfeysda ko‘rsatilmaydi) */
  const rubMax = () => D.rubric.reduce((a, c) => a + c.max, 0) || 1;
  const gradePct = v => Math.round((Number(v) || 0) / rubMax() * 100) + '%';
  const doneCount = p => SECS.filter(s => p[s.id].done).length;
  function gradeTotal(uid) {
    const g = S.grades[uid];
    if (!g) return null;
    return D.rubric.reduce((a, c) => a + (Number(g.scores[c.id]) || 0), 0);
  }
  function unlocked(idx, p) {
    if (!locksOn()) return true;
    if (idx <= 0) return true;
    return !!(p || prog())[SECS[idx - 1].id].done;
  }
  function blockerFor(idx, p) {
    for (let i = 0; i < idx; i++) if (!p[SECS[i].id].done) return SECS[i];
    return null;
  }

  /* ---------------- toast va modal ---------------- */
  function toast(msg, type, title) {
    const box = $('#toasts');
    const el = document.createElement('div');
    const t = type || 'info';
    const icn = t === 'success' ? 'checkCircle' : t === 'error' ? 'xCircle' : t === 'warn' ? 'alert' : 'info';
    el.className = 'toast ' + t;
    el.innerHTML = `${ic(icn)}<div>${title ? `<b>${esc(title)}</b>` : ''}<span>${esc(msg)}</span></div><button class="toast-x" aria-label="Yopish">${ic('x')}</button>`;
    box.appendChild(el);
    const kill = () => { el.classList.add('out'); setTimeout(() => el.remove(), 220); };
    el.querySelector('.toast-x').addEventListener('click', kill);
    setTimeout(kill, t === 'error' || t === 'warn' ? 5200 : 3600);
  }

  let modalCb = null, modalSeq = 0;
  let modalReturn = null;
  function modal(o) {
    if (!$('#modal-root').innerHTML) modalReturn = document.activeElement;
    modalCb = o.onConfirm || null;
    modalSeq++;
    $('#modal-root').innerHTML = `
      <div class="modal-scrim" data-action="modal-close"></div>
      <div class="modal ${o.tone || ''} ${o.wide ? 'wide' : ''} ${o.cls || ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-ic">${ic(o.icon || 'info')}</div>
        <h3 id="modal-title">${esc(o.title)}</h3>
        <div class="modal-body">${o.body || ''}</div>
        <div class="modal-actions">
          ${o.cancel === false ? '' : `<button class="btn ghost" data-action="modal-close">${esc(o.cancelText || 'Bekor qilish')}</button>`}
          ${o.confirmText ? `<button class="btn ${o.tone === 'danger' ? 'danger' : 'primary'}" data-action="modal-ok">${esc(o.confirmText)}</button>` : ''}
        </div>
      </div>`;
    document.body.classList.add('modal-open');
    setTimeout(() => { const b = $('#modal-root form input:not([type=radio]), #modal-root form textarea') || $('#modal-root [data-action="modal-ok"]') || $('#modal-root [data-action="modal-close"].btn'); if (b) b.focus(); }, 30);
  }
  function closeModal() {
    $('#modal-root').innerHTML = ''; document.body.classList.remove('modal-open'); modalCb = null;
    const r = modalReturn; modalReturn = null;
    if (r && r.isConnected && r.focus) setTimeout(() => r.focus(), 0);
  }

  /* ---------------- marshrutlash ---------------- */
  const ADMIN_ROUTES = ['stats', 'members', 'sections', 'tasks', 'editor', 'grading', 'certificate', 'config'];
  const STUDENT_ROUTES = ['settings'];
  const isRoute = r => r === 'dashboard' || r === 'final' || SECS.some(s => s.id === r) || isCustom(r) || ADMIN_ROUTES.includes(r) || STUDENT_ROUTES.includes(r);
  const curPath = () => ui.route + (ui.topic ? '/' + ui.topic : '');
  /* Marshrutni ajratish: «s1/b2» → bo‘lim s1, mavzu b2 */
  function parseRoute(r) {
    let [base, topic] = String(r || '').replace(/^#/, '').split('/');
    if (base === 'students') base = 'members';
    if (base === 'data') base = 'config';
    if (!isRoute(base)) return { base: 'dashboard', topic: null };
    if (topic && !(hasTopics(base) && topicsOf(base).some(t => t.id === topic))) topic = null;
    return { base, topic: topic || null };
  }
  function routeAllowed(base) {
    if (ADMIN_ROUTES.includes(base) && (!isAdmin() || isPreview())) return false;
    if (STUDENT_ROUTES.includes(base) && isAdmin()) return false;
    const idx = SECS.findIndex(s => s.id === base);
    return idx < 0 || unlocked(idx);
  }
  /* Talaba mavzularni tartib bilan o‘qiydi: keyingi mavzu oldingisi o‘qilgandan keyin ochiladi (Admin uchun cheklov yo‘q) */
  function topicOpen(secId, tid) {
    if (isAdmin() && !isPreview()) return true;
    const list = topicsOf(secId), i = list.findIndex(t => t.id === tid);
    if (i <= 0) return true;
    const read = readList(prog(), secId);
    return list.slice(0, i).every(t => read.includes(t.id));
  }
  function firstUnread(secId) { const read = readList(prog(), secId); return topicsOf(secId).find(t => !read.includes(t.id)); }
  function markTopicRead(secId, tid) {
    const list = readList(prog(), secId);
    if (!list.includes(tid)) { list.push(tid); ST.save(); }
  }

  function lockModal(idx) {
    const p = prog();
    const b = blockerFor(idx, p);
    if (!b) return;
    const miss = reqs(b.id, p).filter(r => !r.ok);
    const list = miss.length
      ? `<p class="m-sub">Bajarilmagan shartlar:</p><ul class="req-list">${miss.map(r => `<li class="no">${ic('xCircle')}<span>${esc(r.l)}</span></li>`).join('')}</ul>`
      : `<p class="m-sub">Barcha shartlar bajarilgan — sahifa oxiridagi «Qadamni yakunlash» tugmasini bosing.</p>`;
    const gate = gateMsg(b.id, p);
    modal({
      icon: 'lock', tone: 'warn',
      title: `«${SECS[idx].short}» hozircha qulflangan`,
      body: `<p>Bu qadamga o‘tish uchun avval <b>${b.num}-qadam: «${esc(b.title)}»</b>ni to‘liq yakunlang!</p>${gate ? `<div class="gate-note">${ic('lock')}<span>${esc(gate)}</span></div>` : ''}${list}`,
      confirmText: `«${b.short}»ga o‘tish`, cancelText: 'Yopish',
      onConfirm: () => navigate(b.id)
    });
  }

  function navigate(path, opts) {
    opts = opts || {};
    let { base: r, topic } = parseRoute(path);
    if (ADMIN_ROUTES.includes(r) && (!isAdmin() || isPreview())) {
      toast('Bu sahifa faqat Admin (o‘qituvchi) uchun.', 'warn');
      r = 'dashboard'; topic = null;
    }
    if (STUDENT_ROUTES.includes(r) && isAdmin()) {
      toast('Parametrlar bo‘limi talaba hisobi uchun.', 'info');
      r = 'dashboard'; topic = null;
    }
    const idx = SECS.findIndex(s => s.id === r);
    if (idx >= 0 && !unlocked(idx)) {
      lockModal(idx);
      if (location.hash !== '#' + curPath()) history.replaceState(null, '', '#' + curPath());
      return;
    }
    if (topic && !topicOpen(r, topic)) {
      const fu = firstUnread(r), list = topicsOf(r);
      toast(`Mavzular tartib bilan o‘rganiladi. Avval ${list.findIndex(t => t.id === fu.id) + 1}-mavzu: «${fu.title}»ni o‘qing.`, 'warn', 'Mavzu hali yopiq');
      topic = fu.id;
    }
    stopVideo(true);
    if (document.documentElement.classList.contains('speaking')) stopSpeak();
    exitWide();
    if (r !== ui.route || topic !== ui.topic) { ui.vidOpen = null; ui.taskEdit = null; }
    if (r !== 'final') { ui.fin = null; ui.finRes = null; }
    ui.route = r;
    ui.topic = topic;
    if (topic) markTopicRead(r, topic);
    if (location.hash !== '#' + curPath()) history.replaceState(null, '', '#' + curPath());
    ui.drawer = false;
    const shell = $('.shell');
    if (shell) shell.classList.remove('drawer-open');
    updateSidebar(); updateTopbar(); renderView();
    if (!opts.noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    const main = $('#view');
    if (main) main.focus({ preventScroll: true });
  }

  /* Barcha shartlar (test + 10/10 amaliy topshiriq va boshqalar) bajarilsa — bo‘lim avtomatik yakunlanadi va keyingisi ochiladi */
  function autoFinish(id) {
    if (!S.session || (isAdmin() && !isPreview()) || !SECS.some(s => s.id === id)) return false;
    const p = prog();
    if (p[id].done || !allOk(id, p)) return false;
    finalize(id);
    return true;
  }
  function commit(opts) {
    if (opts && (opts.view || opts.reqs) && !(opts && opts.noAuto) && autoFinish(opts.reqs || ui.route)) return;
    ST.save();
    if (!ST.isSaveOK()) toast('Brauzer xotirasiga saqlab bo‘lmadi (xususiy rejim yoki xotira to‘lgan).', 'error');
    updateSidebar();
    const tp = $('.tb-prog');
    if (tp) { const pc = overall(prog()); tp.querySelector('i').style.width = pc + '%'; tp.querySelector('b').textContent = pc + '%'; }
    if (opts && opts.view) renderView();
    if (opts && opts.reqs) refreshReqs(opts.reqs);
  }

  /* ---------------- render: umumiy ---------------- */
  function render() {
    stopVideo(false);
    if (!S.session || (S.session.role === 'student' && !S.users[S.session.id])) {
      S.session = null;
      renderLogin();
      return;
    }
    renderShell();
  }

  /* ---------------- MEHMON SAHIFASI va KIRISH OYNASI ----------------
     Tizimga kirmagan foydalanuvchi: yuqori panel (bo‘limlar, tema, til, Admin / Kirish / Ro‘yxatdan o‘tish),
     qahramon blok, modullar, o‘quv hujjatlari, o‘quv tartibi, sertifikat, obuna va footer.
     Kirish talab qiladigan karta bosilganda katta kirish oynasi ochiladi; maqsad (ui.intent) eslab qolinadi
     va kirgandan keyin foydalanuvchi aynan o‘sha modul / hujjat / sertifikatga o‘tadi. */
  const LEVELS = ['Boshlang‘ich', 'Boshlang‘ich', 'O‘rta', 'O‘rta', 'Ilg‘or', 'Ilg‘or'];
  const modRows = i => D.plan.filter(r => r.m === 'M' + (i + 1));
  const modHours = i => modRows(i).reduce((a, r) => a + r.lec + r.pr + r.ind, 0);
  const DOCS = () => [
    { icon: 'compass', t: 'Konseptual asos', d: 'Kurs pasporti, konsepsiya, maqsad va vazifalar, maqsadli auditoriya, o‘quv natijalari va manbalar.', m: 'TN 1–8', route: 'dashboard', sel: '#course-about' },
    { icon: 'table', t: 'O‘quv-uslubiy reja (O‘UR)', d: '6 modul va 24 mavzu bo‘yicha ma’ruza, amaliy va mustaqil soatlar hamda nazorat turlari.', m: planAll() + ' soat', route: 's1', sel: '#s1-our' },
    { icon: 'book', t: 'Ma’ruza matni', d: 'Strukturalangan elektron ma’ruza: kalit tushunchalar, sxema va jadvallar, mustaqil o‘qish va nazorat savollari.', m: '4 mavzu', route: 's3', sel: '#topics-s3' },
    { icon: 'monitor', t: 'Taqdimot', d: '12 slaydli taqdimot: slayd-pleyer, to‘liq ekran rejimi, chop etish va PDF.', m: '12 slayd', route: 's3', sel: '#slides-card' },
    { icon: 'checks', t: 'Mashq testi', d: 'Savollar bankidan tasodifiy 10 savol, izohli natija va xatolar tahlili.', m: '10 savol · 60%', route: 's4', sel: '#prac-card' },
    { icon: 'play', t: 'Multimedia va platforma', d: 'O‘zbek tilidagi o‘quv videolari, web-platforma tanlovi va tizim arxitekturasi.', m: 'video · LMS', route: 's5', sel: '#media-card' },
    { icon: 'file', t: 'Hisobot va himoya', d: 'TATU titul varag‘i, PDF hisobot va himoya baholash rubrikasi.', m: 'titul · PDF', route: 's6', sel: '#report-card' }
  ];
  const docWhere = r => r === 'dashboard' ? 'Boshqaruv paneli' : (SECS.find(s => s.id === r) || {}).short || '';
  /* Hujjat kartalari: mehmon sahifasida ham, Boshqaruv panelida ham (live — qulf holati ko‘rsatiladi) */
  function docCards(live) {
    return DOCS().map(d => {
      const idx = SECS.findIndex(s => s.id === d.route), lock = live && idx >= 0 && !unlocked(idx);
      return `<button class="doc-card${lock ? ' locked' : ''}" data-action="open-doc" data-route="${d.route}" data-sel="${d.sel}" data-label="${esc(d.t)}">
        <span class="doc-top"><span class="doc-ic">${ic(d.icon)}</span><span class="doc-tag">${esc(d.m)}</span></span>
        <b class="doc-t">${esc(d.t)}</b>
        <span class="doc-d">${esc(d.d)}</span>
        <span class="doc-foot"><span class="doc-where">${ic(lock ? 'lock' : 'map')}<span>${esc(docWhere(d.route))}</span></span><span class="doc-go"><span>${lock ? 'qulflangan' : 'Ochish'}</span>${ic('arrowR')}</span></span>
      </button>`;
    }).join('');
  }
  function modCards() {
    return SECS.map((s, i) => `<button class="mod-card" style="--c:${s.color}" data-action="open-doc" data-route="${s.id}" data-label="${esc(s.title)}">
        <span class="mod-top"><span class="mod-ic">${ic(s.icon || 'layers')}</span><span class="mod-lv lv${Math.floor(i / 2)}">${LEVELS[i] || ''}</span></span>
        <span class="mod-n">M${s.num}</span>
        <b class="mod-t">${esc(s.title)}</b>
        <span class="mod-d">${esc(s.lead || '')}</span>
        <span class="mod-meta"><span>${ic('layers')}<b>${modRows(i).length}</b><span>mavzu</span></span><span>${ic('clock')}<b>${modHours(i)}</b><span>soat</span></span></span>
        <span class="mod-foot"><span>${ic(i ? 'lock' : 'checkCircle')}<span>${i ? 'Oldingi modul yakunlangach ochiladi' : 'Kursni shu moduldan boshlang'}</span></span>${ic('arrowR')}</span>
      </button>`).join('');
  }
  /* «Qanday o‘qiladi» bosqichlari — Boshqaruv paneli va mehmon sahifasi uchun umumiy */
  const GUIDE = [['topics', 'layers', 'Mavzularni o‘qing', 'Har bir karta to‘liq sahifa bo‘lib ochiladi'], ['video', 'play', 'Videoni ko‘ring', 'So‘ng «Videoni ko‘rdim» deb belgilang'],
    ['practice', 'checks', 'Interaktiv mashqlar', 'Test, jadval, slaydlar, rubrika'], ['task', 'edit', 'Amaliy topshiriq', 'Javob yozing yoki bajarganingizni tasdiqlang'], ['final', 'award', 'Yakuniy sinov', '']];
  const guideItems = () => GUIDE.map(([k, icn, t, d]) => `<li><button class="g-btn" data-action="guide-go" data-k="${k}"><span class="g-ic">${ic(icn)}</span><b>${t}</b><em>${d || certPass() + '%+ natija — sertifikat'}</em></button></li>`).join('');

  function lpPrefs() {
    const dark = PREF.theme === 'dark';
    return `<div class="prefs lp-prefs" role="group" aria-label="Ko‘rinish sozlamalari">
      <button class="pref-btn" data-action="theme-toggle" aria-pressed="${dark}" aria-label="${dark ? 'Kunduzgi rejimga o‘tish' : 'Tungi rejimga o‘tish'}" title="${dark ? 'Kunduzgi rejim' : 'Tungi rejim'}">${ic(dark ? 'sun' : 'moon')}</button>
      <label class="lang-pick no-tr" title="Interfeys tili">${ic('globe')}<span class="sr-only">Interfeys tili</span>
        <select data-change="lang" aria-label="Interfeys tili / Language / Язык">${LANGS.map(([k]) => `<option value="${k}" ${PREF.lang === k ? 'selected' : ''}>${k.toUpperCase()}</option>`).join('')}</select></label>
    </div>`;
  }
  const lpHead = (icn, kick, title, sub) => `<div class="lp-sh"><span class="lp-kick">${ic(icn)}<span>${kick}</span></span><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>`;
  const PRINC = () => `<ul class="chips lp-chips"><li>${ic('route')}Adaptivlik</li><li>${ic('compass')}Kontekstuallik</li><li>${ic('message')}Interaktivlik</li><li>${ic('infinity')}Uzluksizlik</li></ul>`;

  function renderLogin() {
    document.body.className = 'is-landing';
    const sample = CERT_SAMPLE(), m = certMonths();
    const metric = (icn, v, l, t) => `<button class="lp-metric" data-action="lp-scroll" data-t="${t}"><span class="lpm-ic">${ic(icn)}</span><b>${v}</b><span>${l}</span></button>`;
    const rule = (icn, title, val, d, attrs) => `<button class="lp-rule" ${attrs}><span class="lr-ic">${ic(icn)}</span><span class="lr-t"><b>${title}${val ? ` <em>${val}</em>` : ''}</b><span>${d}</span></span>${ic('arrowR')}</button>`;
    const navs = [['#lp-about', 'Kurs haqida'], ['#lp-mods', 'Modullar'], ['#lp-docs', 'Hujjatlar'], ['#lp-steps', 'O‘quv tartibi'], ['#lp-cert', 'Sertifikat']];
    $('#app').innerHTML = `
    <div class="lp" id="lp-top">
      <a class="skip-link" href="#lp-main">Asosiy mazmunga o‘tish</a>
      <header class="lp-head"><div class="lp-wrap lp-head-in">
        <button class="lp-brand" data-action="lp-scroll" data-t="#lp-top" aria-label="Smart EO‘K — sahifa boshiga">${ic('grad')}<span>Smart EO‘K</span></button>
        <nav class="lp-nav" aria-label="Asosiy bo‘limlar">${navs.map(([t, l]) => `<button data-action="lp-scroll" data-t="${t}">${l}</button>`).join('')}</nav>
        <div class="lp-tools">${lpPrefs()}<span class="lp-sep" aria-hidden="true"></span>
          <button class="btn ghost sm lp-admin" data-action="auth" data-tab="admin">${ic('shield')}<span>Admin</span></button>
          <button class="btn ghost sm" data-action="auth" data-tab="student">${ic('user')}<span>Kirish</span></button>
          <button class="btn primary sm" data-action="auth" data-tab="register">${ic('userPlus')}<span>Ro‘yxatdan o‘tish</span></button>
        </div>
      </div></header>

      <main id="lp-main" tabindex="-1">
        <section class="lp-hero" id="lp-about">
          <div class="lp-glow" aria-hidden="true"></div>
          <div class="lp-wrap lp-hero-in">
            <div class="lp-hero-txt">
              <span class="lp-eyebrow">${ic('sparkles')}<span>TATU · Smart ta’lim · Innovatsion elektron o‘quv kursi</span></span>
              <h1>Smart ta’lim va o‘qitish tamoyillari</h1>
              <p class="lp-lead">Adaptiv, kontekstual, interaktiv va uzluksiz ta’lim tamoyillarini amalda o‘rgatuvchi kurs: 6 modul, ketma-ket o‘zlashtirish, izohli testlar, amaliy topshiriqlar va yakuniy sinovdan keyin sertifikat.</p>
              <div class="lp-cta">
                <button class="btn primary lg" data-action="auth" data-tab="register">${ic('userPlus')}Kursni boshlash</button>
                <button class="btn ghost lg" data-action="auth" data-tab="student">${ic('arrowR')}Kirish</button>
              </div>
              ${PRINC()}
            </div>
            <div class="lp-board">
              <div class="lp-board-h"><span>${ic('route')}<b>Kurs xaritasi</b></span><em>6 modul · yakuniy sinov</em></div>
              <ol>${SECS.map((s, i) => `<li><button data-action="open-doc" data-route="${s.id}" data-label="${esc(s.title)}" style="--c:${s.color}"><span class="lb-n">${s.num}</span><span class="lb-t">${esc(s.short)}</span><span class="lb-h"><b>${modHours(i)}</b> <span>soat</span></span></button></li>`).join('')}
                <li class="fin"><button data-action="open-doc" data-route="final" data-label="Yakuniy sinov va sertifikat"><span class="lb-n">${ic('award')}</span><span class="lb-t">Yakuniy sinov va sertifikat</span><span class="lb-h"><b>${certPass()}%+</b></span></button></li></ol>
              <span class="lp-float f1">${ic('checkCircle')}<span>Izohli qayta aloqa</span></span>
              <span class="lp-float f2">${ic('award')}<span>Sertifikat · ID bilan</span></span>
            </div>
          </div>
          <div class="lp-wrap"><div class="lp-metrics">
            ${metric('layers', SECS.length, 'modul', '#lp-mods')}
            ${metric('book', D.plan.length, 'mavzu', '#lp-docs')}
            ${metric('clock', planAll(), 'soat o‘quv yuklamasi', '#lp-docs')}
            ${metric('target', certPass() + '%', 'sertifikat uchun o‘tish bali', '#lp-cert')}
          </div></div>
        </section>

        <section class="lp-sec" id="lp-mods"><div class="lp-wrap">
          ${lpHead('layers', 'Kurs modullari', '6 modul — bir maqsad sari', 'Har bir modulda mavzular, video, interaktiv mashq va amaliy topshiriq bor. Modullar ketma-ket ochiladi: kartani bosing — kirgandan keyin aynan o‘sha modul ochiladi.')}
          <div class="mod-grid">${modCards()}</div>
        </div></section>

        <section class="lp-sec alt" id="lp-docs"><div class="lp-wrap">
          ${lpHead('file', 'O‘quv hujjatlari', 'Loyiha hujjatlari va materiallar', 'Barcha materiallar tegishli bo‘lim ichida joylashgan. Kartani bosing — hujjat o‘z joyida darhol ochiladi.')}
          <div class="doc-grid">${docCards(false)}</div>
        </div></section>

        <section class="lp-sec" id="lp-steps"><div class="lp-wrap">
          ${lpHead('route', 'O‘quv tartibi', 'Qanday o‘qiladi: qadamma-qadam', 'Har bir yo‘nalishda bir xil tartib. Bosqichni bosing — kirgandan keyin joriy qadamdagi o‘sha qism ochiladi.')}
          <ol class="guide-steps lp-steps">${guideItems()}</ol>
        </div></section>

        <section class="lp-sec alt" id="lp-cert"><div class="lp-wrap">
          ${lpHead('award', 'Sertifikat', 'Kursni yakunlang — sertifikat oling', 'Yakuniy sinovdan muvaffaqiyatli o‘tgan talabaga o‘qituvchi tasdig‘idan keyin noyob ID raqamli sertifikat beriladi.')}
          <div class="lp-cert">
            <div class="lp-cert-demo" id="lp-cert-demo">
              <div class="lp-zoom-hit" data-action="cert-zoom" data-t="#lp-cert-demo" title="Sertifikat namunasini kattalashtirish">${certHTML(sample.u, sample.c, { preview: true })}<span class="lp-zoom-badge">${ic('maximize')}<span>Kattalashtirish</span></span></div>
              <div class="row">
                <button class="btn primary" data-action="cert-zoom" data-t="#lp-cert-demo">${ic('maximize')}Kattalashtirish</button>
                <button class="btn ghost" data-action="open-doc" data-route="final" data-label="Yakuniy sinov va sertifikat">${ic('award')}Mening sertifikatim</button>
              </div>
            </div>
            <div class="lp-rules">
              ${rule('target', 'O‘tish bali', certPass() + '%', 'Yakuniy sinovda shu natijaga erishgan talaba sertifikatga ariza yuboradi.', 'data-action="open-doc" data-route="final" data-label="Yakuniy sinov va sertifikat"')}
              ${rule('shield', 'O‘qituvchi tasdig‘i', '', 'Ariza admin panelida ko‘rib chiqiladi va tasdiqlangach sertifikat darhol ochiladi.', 'data-action="open-doc" data-route="final" data-label="Yakuniy sinov va sertifikat"')}
              ${rule('clock', 'Amal qilish muddati', m ? `${m} oy` : 'Muddatsiz', 'Muddat sertifikatning o‘zida ko‘rsatiladi.', 'data-action="cert-zoom" data-t="#lp-cert-demo"')}
              ${rule('download', 'PDF va PNG', '', 'Sertifikatni chop etish, PDF sifatida saqlash yoki rasm qilib yuklab olish mumkin.', 'data-action="cert-zoom" data-t="#lp-cert-demo"')}
            </div>
          </div>
        </div></section>

        <section class="lp-sec" id="lp-sub"><div class="lp-wrap"><div class="lp-sub">
          <div class="lp-sub-txt"><span class="lp-kick light">${ic('send')}<span>Yangiliklar</span></span><h2>Yangi darslar va yangiliklardan xabardor bo‘ling</h2><p>Yangi mavzu, video yoki topshiriq qo‘shilganda birinchilardan bo‘lib bilib oling.</p></div>
          <form class="lp-sub-f" data-form="subscribe" novalidate>
            <label class="sr-only" for="lp-email">Email manzil</label>
            <div class="lp-sub-row"><input id="lp-email" name="email" type="email" autocomplete="email" placeholder="email@manzil.uz" required><button class="btn lp-sub-btn" type="submit">${ic('send')}Obuna bo‘lish</button></div>
            <p class="lp-sub-msg" id="lp-sub-msg" aria-live="polite">Manzil kurs ma’lumotlari bilan birga shu brauzerda saqlanadi.</p>
          </form>
        </div></div></section>
      </main>

      <footer class="lp-foot"><div class="lp-wrap">
        <div class="lp-foot-grid">
          <div class="lf-brand"><span class="lp-brand static">${ic('grad')}<span>Smart EO‘K</span></span>
            <p>«Smart ta’lim va o‘qitish tamoyillari» — innovatsion elektron o‘quv kursi prototipi.</p>${PRINC()}</div>
          <div><h3>Bo‘limlar</h3><ul>${SECS.map(s => `<li><button data-action="open-doc" data-route="${s.id}" data-label="${esc(s.title)}">${esc(s.short)}</button></li>`).join('')}<li><button data-action="open-doc" data-route="final" data-label="Yakuniy sinov">Yakuniy sinov</button></li></ul></div>
          <div><h3>Materiallar</h3><ul>${DOCS().map(d => `<li><button data-action="open-doc" data-route="${d.route}" data-sel="${d.sel}" data-label="${esc(d.t)}">${esc(d.t)}</button></li>`).join('')}</ul></div>
          <div><h3>Sertifikat</h3><ul>
            <li><button data-action="lp-scroll" data-t="#lp-cert">Sertifikat shartlari</button></li>
            <li><button data-action="cert-zoom" data-t="#lp-cert-demo">Namunani kattalashtirish</button></li>
            <li><button data-action="open-doc" data-route="final" data-label="Yakuniy sinov va sertifikat">Mening sertifikatim</button></li></ul></div>
          <div><h3>Aloqa</h3><ul class="lf-contact">
            <li>${ic('map')}<span>TATU, Toshkent</span></li>
            <li>${ic('book')}<span>Smart ta’lim va o‘qitish tamoyillari</span></li>
            <li>${ic('message')}<span>Savollar bo‘yicha murojaat: <a class="lf-mail" href="mailto:asilbek0921@gmail.com">asilbek0921@gmail.com</a></span></li></ul></div>
        </div>
        <div class="lp-foot-bot"><span>© 2026 Smart EO‘K · TATU · Smart ta’lim va o‘qitish tamoyillari</span><span>Ma’lumotlar shu brauzerda saqlanadi · oyna yopilganda tizimdan avtomatik chiqasiz</span></div>
      </div></footer>
    </div>`;
  }

  /* Katta kirish oynasi: chapda kurs / rol haqida ma’lumot, o‘ngda Kirish · Ro‘yxatdan o‘tish · Admin */
  function authInfo(t) {
    if (t === 'admin') return `<div class="ai-h"><span class="ai-ic">${ic('shield')}</span><div><b>Admin paneli</b><em>O‘qituvchi (administrator) uchun boshqaruv</em></div></div>
      <ul class="ai-list">
        <li>${ic('users')}<span><b>A’zolar</b>talabalarni qo‘shish, login va parollarni boshqarish</span></li>
        <li>${ic('rubric')}<span><b>Baholash</b>amaliy topshiriqlarni rubrika bo‘yicha baholash</span></li>
        <li>${ic('award')}<span><b>Sertifikatlar</b>arizalarni tasdiqlash va ism-familiya bilan darhol berish</span></li>
        <li>${ic('edit')}<span><b>Kurs mazmuni</b>bo‘limlar, mavzular, topshiriqlar va savollarni tahrirlash</span></li>
        <li>${ic('chart')}<span><b>Statistika</b>faollik, natijalar va ma’lumotlar zaxirasi</span></li>
      </ul>
      <p class="ai-note">${ic('lock')}<span>Admin login va paroli faqat o‘qituvchida bo‘ladi.</span></p>`;
    return `<div class="ai-h"><span class="ai-ic">${ic('grad')}</span><div><b>Smart ta’lim va o‘qitish tamoyillari</b><em>Innovatsion elektron o‘quv kursi</em></div></div>
      <div class="ai-blk"><p class="ai-k">${ic('layers')}Modullar</p><ol class="ai-mods">${SECS.map(s => `<li style="--c:${s.color}"><span>${s.num}</span>${esc(s.short)}</li>`).join('')}</ol></div>
      <div class="ai-blk"><p class="ai-k">${ic('route')}O‘quv tartibi</p><p class="ai-p">Mavzular → video → interaktiv mashq → amaliy topshiriq. Modullar ketma-ket ochiladi.</p></div>
      <div class="ai-blk"><p class="ai-k">${ic('award')}Sertifikat shartlari</p><p class="ai-p">Yakuniy sinovda <b>${certPass()}%</b> va undan yuqori natija hamda o‘qituvchi tasdig‘i.</p></div>
      <div class="ai-blk"><p class="ai-k">${ic('users')}Rollar</p><div class="ai-roles"><span><b>Talaba</b>o‘qiydi, topshiradi, sertifikat oladi</span><span><b>Admin</b>baholaydi, boshqaradi, sertifikat beradi</span></div></div>`;
  }
  const ADMIN_DEST = [['dashboard', 'dashboard', 'Boshqaruv paneli'], ['certificate', 'award', 'Sertifikat berish'], ['grading', 'rubric', 'Baholash'], ['members', 'users', 'A’zolar'], ['stats', 'chart', 'Statistika']];
  function authForm(t) {
    const it = ui.intent;
    const tabs = [['student', 'user', 'Kirish'], ['register', 'userPlus', 'Ro‘yxatdan o‘tish'], ['admin', 'shield', 'Admin']];
    return `<h2 id="auth-title">${t === 'register' ? 'Ro‘yxatdan o‘tish' : t === 'admin' ? 'Admin kirishi' : 'Tizimga kirish'}</h2>
      <p class="muted">${t === 'register' ? 'Kursni boshlash uchun talaba profilini yarating' : t === 'admin' ? 'Faqat o‘qituvchi (administrator) uchun' : 'Kursga kirish uchun login va parolingizni kiriting'}</p>
      <div class="seg three auth-tabs" role="tablist" aria-label="Kirish turi">${tabs.map(([k, icn, l]) => `<button role="tab" aria-selected="${t === k}" class="${t === k ? 'on' : ''}" data-action="login-tab" data-tab="${k}">${ic(icn)}${l}</button>`).join('')}</div>
      ${it && it.label && t !== 'admin' ? `<div class="auth-intent" role="status">${ic('lock')}<span>Kirgandan keyin <b>${esc(it.label)}</b> darhol ochiladi.</span></div>` : ''}
      ${ui.loginErr ? `<div class="form-err" role="alert">${ic('alert')}<span>${ui.loginErr.split('\n').map(esc).join('<br>')}</span></div>` : ''}
      ${ui.loginNoUser && t === 'student' ? `<div class="no-user" role="status">${ic('userPlus')}<div><b>Hisobingiz yo‘qmi?</b><span>Kursdan foydalanish uchun avval ro‘yxatdan o‘ting — bu bir daqiqa oladi.</span></div><button class="btn primary sm" data-action="login-tab" data-tab="register" data-keep="1">Ro‘yxatdan o‘tish</button></div>` : ''}
      ${t === 'student' ? `
      <form data-form="student-login" novalidate>
        <label class="fld"><span>Login yoki F.I.Sh.</span><input name="login" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="masalan, aliyev.jasur" value="${esc(ui.loginPrefill || '')}" required></label>
        ${pwField('pass', 'Parol', { ph: '••••••••' })}
        <button class="btn primary block lg" type="submit">${ic('arrowR')}Kirish</button>
      </form>
      <p class="auth-switch ${ui.loginNoUser ? 'hl' : ''}"><span>Tizimda hali hisobingiz yo‘qmi? Iltimos,</span> <button type="button" class="link-btn" data-action="login-tab" data-tab="register" data-keep="1">ro‘yxatdan o‘ting</button></p>
      ` : t === 'register' ? `
      <form data-form="register" novalidate>
        <label class="fld"><span>Ism-familiya (F.I.Sh.)</span><input name="name" autocomplete="name" placeholder="masalan, Aliyev Jasur Karimovich" value="${esc(ui.regName || '')}" required aria-describedby="reg-note"></label>
        ${pwField('pass', 'Parol', { ac: 'new-password', ph: `kamida ${PASS_MIN} belgi, harf va raqam`, meter: 'reg-meter' })}
        ${pwField('pass2', 'Parolni tasdiqlang', { ac: 'new-password', ph: 'parolni qayta kiriting' })}
        <p class="hint" id="reg-note">${ic('info')}Login avtomatik yaratiladi va kirgach ko‘rsatiladi. Keyingi safar login yoki F.I.Sh. hamda parolingiz bilan kirasiz.</p>
        <button class="btn primary block lg" type="submit">${ic('userPlus')}Ro‘yxatdan o‘tish va kirish</button>
      </form>
      <button class="btn ghost block" data-action="login-tab" data-tab="student">${ic('arrowL')}Kirish oynasiga qaytish</button>
      ` : `
      <form data-form="admin-login" novalidate>
        <label class="fld"><span>Login</span><input name="login" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
        ${pwField('pass', 'Parol', { ph: '••••••••' })}
        <fieldset class="auth-dest"><legend>Kirgach darhol ochish</legend>
          ${ADMIN_DEST.map(([r, icn, l]) => `<label class="dest"><input type="radio" name="dest" value="${r}" ${(ui.adminDest || 'dashboard') === r ? 'checked' : ''}><span>${ic(icn)}${l}</span></label>`).join('')}
        </fieldset>
        <button class="btn primary block lg" type="submit">${ic('shield')}Admin paneliga kirish</button>
      </form>
      `}
      <p class="fine">Ma’lumotlar shu brauzerda (localStorage) saqlanadi.</p>
      <p class="fine">Xavfsizlik uchun: oyna yoki tab yopilganda tizimdan avtomatik chiqasiz.</p>`;
  }
  function openAuth(tab, intent) {
    if (S.session) return;
    if (intent !== undefined) ui.intent = intent;
    ui.loginTab = tab || ui.loginTab || 'student';
    const root = $('#modal-root'), had = !!root.innerHTML && !!$('#modal-root .auth-m');
    if (!root.innerHTML) modalReturn = document.activeElement;
    modalCb = null; modalSeq++;
    const t = ui.loginTab;
    const html = `<button class="auth-x" data-action="modal-close" aria-label="Yopish">${ic('x')}</button>
        <aside class="auth-info ${t === 'admin' ? 'is-admin' : ''}">${authInfo(t)}</aside>
        <div class="auth-main login-card">${authForm(t)}</div>`;
    if (had) { const m = $('#modal-root .auth-m'); m.className = `modal auth-m ${t === 'admin' ? 'is-admin' : ''}`; m.innerHTML = html; }
    else root.innerHTML = `<div class="modal-scrim" data-action="modal-close"></div>
      <div class="modal auth-m ${t === 'admin' ? 'is-admin' : ''}" role="dialog" aria-modal="true" aria-labelledby="auth-title">${html}</div>`;
    document.body.classList.add('modal-open');
    setTimeout(() => { const i = $('#modal-root .auth-main form input:not([type=radio])'); if (i) i.focus(); }, 30);
  }
  /* Kirgandan keyin eslab qolingan joyga o‘tish (modul, hujjat, sertifikat yoki «Qanday o‘qiladi» bosqichi) */
  function goIntent(it) {
    if (!it) return;
    if (it.guide) { guideGo(it.guide); return; }
    if (!it.route) return;
    if (it.route !== ui.route) navigate(it.route);
    if (ui.route !== it.route || !it.sel) return;
    setTimeout(() => {
      const t = $(it.sel); if (!t) return;
      const d = t.matches('details') ? t : t.querySelector('details'); if (d) d.open = true;
      t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1400);
      if (it.focus) { const f = t.querySelector(it.focus); if (f) f.focus({ preventScroll: true }); }
    }, 120);
  }

  function startSession(sess, opts) {
    S.session = sess;
    ui.loginErr = '';
    ui.route = 'dashboard'; ui.topic = null;
    /* oldingi foydalanuvchining vaqtinchalik holati (test natijasi, topshiriq xabarlari) yangi sessiyaga o‘tmasin */
    ui.stest = null; ui.stestDraft = null; ui.ptMsg = null; ui.ptOpen = null; ui.prac = null; ui.navExp = {};
    ST.save();
    if ($('#modal-root').innerHTML) { $('#modal-root').innerHTML = ''; document.body.classList.remove('modal-open'); modalCb = null; modalReturn = null; }
    history.replaceState(null, '', '#dashboard');
    render();
    window.scrollTo(0, 0);
    const it = ui.intent; ui.intent = null;
    if (it && !(opts && opts.holdIntent)) goIntent(it);
    return it;
  }

  const firstName = n => { const w = String(n || '').split(' '); return w[1] || w[0]; };
  function loginFail(msg, prefill) { ui.loginErr = msg; ui.loginPrefill = prefill || ''; openAuth(ui.loginTab); }

  function studentLogin(form) {
    const login = fv(form, 'login').trim(), pass = fv(form, 'pass');
    if (!login || !pass) return loginFail('Login va parolni kiriting.', login);
    const fs0 = findStudent(login), u = fs0.u;
    if (!u && fs0.many) { ui.loginNoUser = false; return loginFail('Bu F.I.Sh. bilan bir nechta talaba bor — iltimos, loginingiz bilan kiring.', login); }
    if (!u) { ui.loginNoUser = true; return loginFail('Kirish rad etildi: bunday login va parol bazada topilmadi.', login); }
    if (!ST.checkPass(u, pass)) { ui.loginNoUser = false; return loginFail('Kirish rad etildi: parol noto‘g‘ri. Parolni unutgan bo‘lsangiz, o‘qituvchiga (admin) murojaat qiling.', login); }
    ui.loginNoUser = false;
    u.lastSeen = Date.now();
    ui.loginPrefill = '';
    toast(`Qaytganingizdan xursandmiz, ${firstName(u.name)}! Progress tiklandi.`, 'success');
    startSession({ role: 'student', id: u.id });
  }

  /* A’zo ma’lumotlarini tekshirish (ro‘yxatdan o‘tish va admin formasi uchun umumiy) */
  function memberProblems(f, selfId) {
    const e = [];
    if (f.name.length < 5 || !/\s/.test(f.name)) e.push('F.I.Sh.ni to‘liq kiriting (kamida ism va familiya).');
    if (!loginOk(f.login)) e.push('Login 3–24 belgi bo‘lsin: lotin harflari, raqamlar va . _ - belgilari.');
    else if (f.login.toLowerCase() === ADMIN_LOGIN.toLowerCase()) e.push('Bu login band. Boshqa login tanlang.');
    else { const o = ST.findByLogin(f.login); if (o && o.id !== selfId) e.push('Bu login band. Boshqa login tanlang.'); }
    if (f.group && f.group.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.group)) e.push('Email manzili noto‘g‘ri ko‘rinishda.');
    return e;
  }
  /* Forma maydonini nomi bo‘yicha o‘qish (form.name kabi o‘rnatilgan xossalar bilan to‘qnashmaydi) */
  const fv = (form, n) => { const el = form.elements.namedItem(n); return el ? el.value : ''; };
  const clean = v => String(v || '').trim().replace(/\s+/g, ' ');

  /* F.I.Sh.dan avtomatik login: «Aliyev Jasur Karimovich» → aliyev.jasur (band bo‘lsa aliyev.jasur2, …) */
  const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', о: 'o', ў: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ҳ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  function autoLogin(name) {
    const words = String(name).toLowerCase().split(/\s+/).map(w => w.split('').map(ch => CYR[ch] != null ? CYR[ch] : ch).join('').normalize('NFD').replace(/[^a-z0-9]/g, '')).filter(Boolean);
    let base = (words.slice(0, 2).join('.') || 'talaba').slice(0, 20).replace(/\.$/, '');
    if (base.length < 3) base = (base + 'user').slice(0, 6);
    let l = base, i = 2;
    while (ST.findByLogin(l) || l.toLowerCase() === ADMIN_LOGIN.toLowerCase()) l = base + i++;
    return l;
  }
  const normName = v => clean(v).toLowerCase().replace(/[‘’ʻʼ`']/g, '');
  function findStudent(q) {
    const u = ST.findByLogin(q);
    if (u) return { u };
    const n = normName(q);
    if (!/\s/.test(n)) return { u: null };
    const list = students().filter(x => normName(x.name) === n);
    return list.length === 1 ? { u: list[0] } : { u: null, many: list.length > 1 };
  }
  function register(form) {
    const name = clean(fv(form, 'name'));
    const pass = fv(form, 'pass'), pass2 = fv(form, 'pass2');
    const e = [];
    if (name.length < 5 || !/\s/.test(name)) e.push('Ism va familiyangizni to‘liq kiriting (masalan, Aliyev Jasur).');
    e.push(...passProblems(pass));
    if (pass && pass !== pass2) e.push('Parol va tasdiqlash bir xil emas.');
    if (e.length) { ui.loginErr = e.join('\n'); ui.regName = name; openAuth('register'); return; }
    const login = autoLogin(name);
    const u = ST.createUser(ST.newId(), { name, login, group: '', pass, kind: 'student', lastSeen: Date.now() });
    ui.regName = '';
    const it = startSession({ role: 'student', id: u.id }, { holdIntent: true });
    modal({ icon: 'checkCircle', title: `Xush kelibsiz, ${firstName(u.name)}!`,
      body: `<p>Profilingiz yaratildi. Keyingi safar kirish uchun:</p><div class="login-card-info"><span>Login</span><b class="no-tr">${esc(u.login)}</b><span>yoki F.I.Sh.</span><b class="no-tr">${esc(u.name)}</b></div><p class="hint">${ic('info')}Loginingizni istalgan vaqtda «Parametrlar» bo‘limida ko‘rishingiz mumkin. Kursni 1-qadamdan boshlang.</p>`,
      confirmText: it ? 'Davom etish' : '1-qadamdan boshlash', cancel: false, onConfirm: () => (it ? goIntent(it) : navigate('s1')) });
  }
  function restoreForm(name, vals) {
    const f = $(`form[data-form="${name}"]`);
    if (!f) return;
    Object.keys(vals).forEach(k => { const el = f.elements.namedItem(k); if (el) el.value = vals[k]; });
  }

  function adminLogin(form) {
    const l = fv(form, 'login').trim(), p = fv(form, 'pass');
    const dest = fv(form, 'dest');
    if (ADMIN_DEST.some(d => d[0] === dest)) ui.adminDest = dest;
    if (l !== ADMIN_LOGIN || ST.hash(p) !== ADMIN_PASS_HASH) return loginFail('Kirish rad etildi: admin login yoki paroli noto‘g‘ri.');
    if (dest && dest !== 'dashboard') ui.intent = dest === 'certificate' ? { route: 'certificate', sel: '#cert-quick', focus: 'input[name="name"]' } : { route: dest };
    ui.adminDest = '';
    toast('Admin paneliga xush kelibsiz.', 'success');
    startSession({ role: 'admin', id: ADMIN_ID, preview: false });
  }

  /* ---------------- SHELL ---------------- */
  function renderShell() {
    document.body.className = '';
    $('#app').innerHTML = `
    <button class="skip-link" data-action="skip-main">Asosiy mazmunga o‘tish</button>
    <div class="shell ${S.ui.collapsed ? 'collapsed' : ''}">
      <aside class="sidebar" id="sidebar" aria-label="Kurs menyusi"></aside>
      <div class="scrim" data-action="close-drawer"></div>
      <div class="main">
        <header class="topbar" id="topbar"></header>
        <main class="view" id="view" tabindex="-1"></main>
      </div>
    </div>`;
    updateSidebar(); updateTopbar(); renderView();
  }

  function updateSidebar() {
    const el = $('#sidebar');
    if (!el) return;
    const p = prog(), u = cur();
    const roleName = isAdmin() ? (isPreview() ? 'Talaba rejimi' : 'Admin · O‘qituvchi') : 'Talaba';
    const displayName = isAdmin() && !isPreview() ? 'O‘qituvchi' : u.name;
    const sub = isAdmin() && !isPreview() ? 'Baholovchi' : u.group;

    /* Bo‘lim nomi va uning ostida 4 ta mavzu (yig‘iladigan ro‘yxat): o‘qilgan — ✓, faol — ajratilgan, hali yopiq — qulf */
    const curSec = SECS.find(s => s.id === ui.route) || (ui.route === 'dashboard' ? SECS.find((s, i) => unlocked(i, p) && !p[s.id].done) : null);
    const secItems = SECS.map((s, i) => {
      const done = p[s.id].done, open = unlocked(i, p);
      const st = done ? 'done' : open ? 'open' : 'locked';
      const badge = done ? ic('check') : open ? s.num : ic('lock');
      const list = topicsOf(s.id), n = list.length, r = topicsRead(p, s.id), rl = readList(p, s.id);
      const exp = ui.navExp[s.id] !== undefined ? ui.navExp[s.id] : !!(curSec && curSec.id === s.id);
      const topics = list.map((t, j) => {
        const read = rl.includes(t.id), act = ui.route === s.id && ui.topic === t.id, tOpen = open && topicOpen(s.id, t.id);
        return `<li><button class="nav-topic ${read ? 'read' : ''} ${act ? 'active' : ''} ${tOpen ? '' : 'locked'}" data-action="go" data-to="${s.id}/${t.id}" title="${esc(t.title)}${read ? ' — o‘qilgan' : tOpen ? '' : ' — hali yopiq'}" ${act ? 'aria-current="page"' : ''}>
          <span class="nt-dot">${read ? ic('check') : tOpen ? j + 1 : ic('lock')}</span><span class="nt-t">${esc(t.title)}</span></button></li>`;
      }).join('');
      return `<li class="nav-sec ${exp ? 'exp' : ''}" style="--c:${s.color}"><div class="nav-row"><button class="nav-item ${st} ${ui.route === s.id && !ui.topic ? 'active' : ui.route === s.id ? 'active in-topic' : ''}" data-action="go" data-to="${s.id}" title="${esc(s.title)}${open ? '' : ' (qulflangan)'}" ${open ? '' : 'aria-disabled="true"'} style="--c:${s.color}">
        <span class="nav-badge">${badge}</span><span class="nav-txt"><span class="nav-t">${esc(s.title)}</span><span class="nav-s">${done ? 'yakunlangan' : open ? `${r}/${n} mavzu` : 'qulflangan'}</span>${open && !done && n ? `<span class="nav-mini" aria-hidden="true"><i style="width:${Math.round(r / n * 100)}%"></i></span>` : ''}</span></button>
        ${n ? `<button class="nav-tog" data-action="nav-tog" data-s="${s.id}" aria-expanded="${exp}" aria-controls="nt-${s.id}" title="Mavzularni ko‘rsatish / yashirish" aria-label="${esc(s.short)}: mavzularni ko‘rsatish yoki yashirish">${ic('chevD')}</button>` : ''}</div>
        ${n ? `<ul class="nav-topics" id="nt-${s.id}" ${exp ? '' : 'hidden'}>${topics}</ul>` : ''}</li>`;
    }).join('');
    const fOpen = finalUnlocked(p), fDone = !!p.final.cert, fWait = certPending(p);
    const finalItem = `<li><button class="nav-item ${fDone ? 'done' : fOpen ? 'open' : 'locked'} ${ui.route === 'final' ? 'active' : ''}" data-action="go" data-to="final" title="Yakuniy sinov va sertifikat" style="--c:#b45309">
        <span class="nav-badge">${fDone ? ic('award') : fOpen ? ic('flag') : ic('lock')}</span><span class="nav-txt"><span class="nav-t">Yakuniy sinov</span><span class="nav-s">${fDone ? 'sertifikat olingan' : fWait ? 'tasdiq kutilmoqda' : fOpen ? (p.final.attempts ? `eng yaxshi: ${p.final.best}%` : 'ochiq · sertifikat') : 'barcha qadamlardan so‘ng'}</span></span></button></li>`;

    const navLink = (to, icn, t, s) => `<li><button class="nav-item ${ui.route === to ? 'active' : ''}" data-action="go" data-to="${to}" title="${esc(t)}"><span class="nav-badge plain">${ic(icn)}</span><span class="nav-txt"><span class="nav-t">${esc(t)}</span><span class="nav-s">${esc(s)}</span></span></button></li>`;
    const extra = customSecs().map(c => {
      const s = secById(c.id), cp = customProg(p, c.id), n = topicsOf(c.id).length, r = topicsRead(p, c.id);
      return `<li><button class="nav-item ${cp.done ? 'done' : 'open'} ${ui.route === c.id ? 'active' : ''}" data-action="go" data-to="${c.id}" title="${esc(s.title)}">
        <span class="nav-badge">${cp.done ? ic('check') : s.num}</span><span class="nav-txt"><span class="nav-t">${esc(s.short)}</span><span class="nav-s">${r}/${n} mavzu · qo‘shimcha</span></span></button></li>`;
    }).join('');
    const extraItems = extra ? `<li class="nav-label">Qo‘shimcha materiallar</li>${extra}` : '';
    const adminItems = isAdmin() && !isPreview() ? `
      <li class="nav-label">Admin panel</li>
      ${navLink('stats', 'pie', 'Statistika', 'ko‘rsatkichlar')}
      ${navLink('members', 'users', 'A’zolar', students().length + ' ta talaba')}
      ${navLink('sections', 'layers', 'Kurs mazmuni', 'mavzu · video · topshiriq')}
      ${navLink('tasks', 'send', 'Amaliy topshiriqlar', pendingTasks() ? pendingTasks() + ' ta tekshirilmagan' : 'javoblar')}
      ${navLink('editor', 'edit', 'Test muharriri', questions().length + ' + ' + finalQs().length + ' savol')}
      ${navLink('grading', 'rubric', 'Baholash va rubrika', 'mezonlar · baho')}
      ${navLink('certificate', 'award', 'Sertifikat', certRequests().length ? certRequests().length + ' ta ariza kutilmoqda' : 'shablon · arizalar · ro‘yxat')}
      ${navLink('config', 'settings', 'Sozlamalar', 'platforma · JSON · tiklash')}` : '';
    const settingsBtn = !isAdmin() ? `<button class="nav-item small ${ui.route === 'settings' ? 'active' : ''}" data-action="go" data-to="settings" title="Parametrlar: profil va parolni o‘zgartirish"><span class="nav-badge plain">${ic('settings')}</span><span class="nav-txt"><span class="nav-t">Parametrlar</span></span></button>` : '';

    el.innerHTML = `
      <div class="sb-head">
        <div class="brand">${ic('grad')}<span>${esc(SET().platform)}</span></div>
        <button class="icon-btn sb-collapse" data-action="toggle-collapse" title="${S.ui.collapsed ? 'Menyuni kengaytirish' : 'Menyuni yig‘ish'}" aria-label="Menyuni yig‘ish yoki kengaytirish">${ic(S.ui.collapsed ? 'chevR' : 'chevL')}</button>
        <button class="icon-btn sb-close" data-action="close-drawer" aria-label="Menyuni yopish">${ic('x')}</button>
      </div>
      <div class="sb-profile">
        <div class="avatar ${isAdmin() && !isPreview() ? 'admin' : ''}">${esc(initials(displayName))}</div>
        <div class="sb-who"><b>${esc(displayName)}</b><span><i class="role-dot ${isAdmin() ? (isPreview() ? 'pv' : 'ad') : 'st'}"></i>${esc(roleName)} · ${esc(sub)}</span></div>
      </div>
      <nav class="sb-nav">
        <ul>
          <li><button class="nav-item ${ui.route === 'dashboard' ? 'active' : ''}" data-action="go" data-to="dashboard" title="Boshqaruv paneli"><span class="nav-badge plain">${ic('map')}</span><span class="nav-txt"><span class="nav-t">Boshqaruv paneli</span><span class="nav-s">Kurs xaritasi</span></span></button></li>
          <li class="nav-label">O‘quv kursi</li>
          ${secItems}
          ${finalItem}
          ${extraItems}
          ${adminItems}
        </ul>
      </nav>
      <div class="sb-foot">
        ${settingsBtn}
        <button class="nav-item small" data-action="logout" title="Chiqish"><span class="nav-badge plain">${ic('logout')}</span><span class="nav-txt"><span class="nav-t">Chiqish</span></span></button>
      </div>`;
    $$('.nav-item', el).forEach(b => { if (b.classList.contains('active')) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    const nv = $('.sb-nav', el); if (nv) nv.setAttribute('aria-label', 'Asosiy menyu');
  }

  function routeTitle() {
    const s = secById(ui.route);
    if (s) {
      const t = ui.topic && topicsOf(s.id).find(x => x.id === ui.topic);
      return t ? `${s.short} · ${t.title}` : s.title;
    }
    return { dashboard: 'Boshqaruv paneli', final: 'Yakuniy sinov va sertifikat', stats: 'Statistika', members: 'A’zolar', sections: 'Kurs mazmuni', tasks: 'Amaliy topshiriqlar', editor: 'Test muharriri', grading: 'Baholash va rubrika', certificate: 'Sertifikat shabloni', config: 'Sozlamalar', settings: 'Parametrlar' }[ui.route] || '';
  }

  function updateTopbar() {
    const el = $('#topbar');
    if (!el) return;
    const u = cur();
    const tracking = !isAdmin() || isPreview();
    el.innerHTML = `
      <button class="icon-btn tb-menu" data-action="open-drawer" aria-label="Menyuni ochish">${ic('menu')}</button>
      <div class="tb-title"><span class="tb-crumb">${esc(SET().platform)} · ${esc(SET().course)}</span><b>${esc(routeTitle())}</b></div>
      ${tracking ? (() => { const pc = overall(prog()); return `<div class="tb-prog" title="Umumiy progress ${pc}%"><span>Progress</span><span class="bar"><i style="width:${pc}%"></i></span><b>${pc}%</b></div>`; })() : ''}
      <div class="tb-right">
        ${tracking ? `<span class="chip" title="Kursda sarflangan vaqt">${ic('clock')}<span id="timer-val">${fmtDur(u.time.total)}</span></span>` : ''}
        ${prefTools('tb-prefs')}
      </div>`;
    const sh = $('.shell');
    if (sh) sh.classList.toggle('previewing', isPreview());
  }

  function renderView() {
    const v = $('#view');
    if (!v) return;
    const fn = ui.topic && hasTopics(ui.route) ? () => topicReader(ui.route)
      : isCustom(ui.route) ? () => viewCustom(ui.route)
      : { dashboard: viewDashboard, final: viewFinal, s1: viewS1, s2: viewS2, s3: viewS3, s4: viewS4, s5: viewS5, s6: viewS6, grading: viewGrading, editor: viewEditor, members: viewMembers, stats: viewStats, sections: viewSections, tasks: viewTasks, certificate: viewCertAdmin, config: viewConfig, settings: viewSettings }[ui.route] || viewDashboard;
    const banner = false ? `<div class="pv-banner">${ic('eye')}<span><b>Talaba rejimida ko‘rish.</b> Qulflar va shartlar talabadagidek ishlaydi; bu sinov progressi hisobga olinmaydi.</span><button class="btn sm ghost" data-action="pv-reset">${ic('reset')}Sinovni tozalash</button><button class="btn sm amber" data-action="toggle-preview">Chiqish</button></div>` : '';
    v.innerHTML = banner + fn();
    afterRender();
  }

  function afterRender() {
    const p = prog();
    if (ui.topic) return;
    if (ui.route === 's5') updatePlayer();
    if (ui.route === 's3') markSlideSeen(ui.slide, false);
    $$('video[data-vid]').forEach(v => v.addEventListener('ended', () => markVideo(v.dataset.vid, true)));
    if (ui.route === 's6') {
      const i = ui.defSel == null ? 0 : ui.defSel;
      if (!p.s6.plan.includes(i)) { p.s6.plan.push(i); ST.save(); updateSidebar(); renderView(); }
    }
  }

  /* ---------------- umumiy bloklar ---------------- */
  function ring(pct, size, label) {
    size = size || 148;
    const r = (size - 16) / 2, c = 2 * Math.PI * r;
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${pct}%">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
      <text x="50%" y="48%" text-anchor="middle" class="ring-num">${pct}%</text>
      <text x="50%" y="64%" text-anchor="middle" class="ring-lbl">${label || 'o‘zlashtirildi'}</text></svg>`;
  }

  function reqChips(id) {
    const p = prog();
    const tgt = { topics: 'topics-', video: 'video-', task: 'task-' };
    return `<ol class="steps" id="req-mini-${id}" aria-label="Qadam shartlari">${reqs(id, p).map((r, k) => `<li class="${r.ok ? 'ok' : ''}"><button data-action="scroll-to" data-t="${(tgt[r.k] || 'complete-') + id}"><span class="st-n">${r.ok ? ic('check') : k + 1}</span><span class="st-l">${esc(r.l)}</span></button></li>`).join('')}</ol>`;
  }

  function secHero(id) {
    const s = secById(id), p = prog();
    const done = secState(p, id).done;
    return `<section class="sec-hero" style="--c:${s.color}">
      <div class="sec-hero-ic">${ic(s.icon)}</div>
      <div class="sec-hero-txt">
        <div class="sec-meta"><span class="sec-num">${s.num}-qadam</span>${s.custom ? '<span class="pill">Qo‘shimcha</span>' : ''}${done ? `<span class="pill ok">${ic('check')}Yakunlangan</span>` : `<span class="pill soft">Jarayonda</span>`}</div>
        <h1>${esc(s.title)}</h1>
        <p class="lead">${esc(s.lead)}</p>
        ${secProgBar(id)}
        ${goalsBox(id)}
        ${reqChips(id)}
      </div>
    </section>`;
  }
  function secProgBar(id) {
    const rq = reqs(id, prog()), ok = rq.filter(r => r.ok).length, pc = rq.length ? Math.round(ok / rq.length * 100) : 0;
    return `<div class="sec-prog" id="sec-prog-${id}"><span>Qadam o‘zlashtirilishi</span><span class="bar" role="progressbar" aria-label="Qadam o‘zlashtirilishi" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><i style="width:${pc}%"></i></span><b>${pc}%</b><em>${ok} / ${rq.length} shart</em></div>`;
  }
  function goalsBox(id) {
    const g = (D.goals || {})[id];
    const cyc = [['book', 'Nazariya'], videoOf(id) ? ['play', 'Video'] : null, ['send', 'Amaliy topshiriq'], ['checks', 'Nazorat'], ['message', 'Qayta aloqa']].filter(Boolean);
    return `<details class="goals" ${S.ui['goals-' + id] === false ? '' : 'open'} data-goals="${id}">
      <summary>${ic('target')}O‘quv maqsadlari va kutiladigan natijalar</summary>
      ${g ? `<p class="goals-k">Ushbu qadamdan so‘ng tinglovchi:</p><ol>${g.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '<p class="muted">Qo‘shimcha material: mavzularni o‘qing va topshiriqni bajaring.</p>'}
      <ol class="cycle" aria-label="O‘quv sikli">${cyc.map(([i, l]) => `<li>${ic(i)}<span>${l}</span></li>`).join('')}</ol>
    </details>`;
  }

  function completeCard(id) {
    const s = secById(id), p = prog();
    const list0 = allSecs(), idx = list0.findIndex(x => x.id === id);
    const next = list0[idx + 1];
    const st = secState(p, id);
    const done = st.done, ok = allOk(id, p);
    const list = reqs(id, p).map(r => `<li class="${r.ok ? 'yes' : 'no'}">${ic(r.ok ? 'checkCircle' : 'xCircle')}<span>${esc(r.l)}</span></li>`).join('');
    const gate = !done && !s.custom ? gateMsg(id, p) : '';
    const extra = extraReqs(id, p).map(r => `<li class="${r.ok ? 'yes' : 'opt'}">${ic(r.ok ? 'checkCircle' : 'info')}<span>${esc(r.l)}</span></li>`).join('');
    const actions = done
      ? (s.custom ? (next ? `<button class="btn primary lg" data-action="go" data-to="${next.id}">Keyingi bo‘lim: ${next.num}-bo‘lim ${ic('arrowR')}</button>` : `<button class="btn primary lg" data-action="go" data-to="dashboard">${ic('map')}Boshqaruv paneliga</button>`)
        : next && !next.custom && id !== 's6' ? `<button class="btn primary lg" data-action="go" data-to="${next.id}">Keyingi qadam: ${esc(next.short)} ${ic('arrowR')}</button>`
        : `<button class="btn primary lg" data-action="go" data-to="final">${ic('flag')}Yakuniy sinovga o‘tish</button>`)
      : `<button class="btn primary lg" data-action="finalize" data-sec="${id}" ${ok ? '' : 'disabled'}>${ic('check')}${id === 's6' ? 'Oxirgi qadamni yakunlash' : 'Qadamni yakunlash'}</button>
         ${ok ? '' : `<p class="hint">Tugma barcha shartlar bajarilgach faollashadi.</p>`}`;
    return `<section class="complete ${done ? 'is-done' : ok ? 'is-ready' : ''}" id="complete-${id}">
      <div class="complete-l">
        <h3>${done ? `${ic('checkCircle')} Yakunlangan` : 'Yakunlash shartlari'}</h3>
        ${gate ? `<div class="gate-note" role="status">${ic('lock')}<span>${esc(gate)}</span></div>` : ''}
        <ul class="req-list">${list}</ul>
        ${extra ? `<p class="req-sub">Qo‘shimcha (tavsiya etiladi, keyingi bosqichni qulflamaydi):</p><ul class="req-list opt">${extra}</ul>` : ''}
        ${done && st.doneAt ? `<p class="hint">Yakunlangan sana: ${fmtDate(st.doneAt)}</p>` : ''}
      </div>
      <div class="complete-r">${actions}</div>
    </section>`;
  }

  function refreshReqs(id) {
    const a = $('#req-mini-' + id);
    if (a) a.outerHTML = reqChips(id);
    const sp = $('#sec-prog-' + id);
    if (sp) sp.outerHTML = secProgBar(id);
    const b = $('#complete-' + id);
    if (b) b.outerHTML = completeCard(id);
  }

  function finalize(id) {
    const p = prog(), st = secState(p, id);
    if (st.done) return;
    if (!allOk(id, p)) {
      const miss = reqs(id, p).filter(r => !r.ok).map(r => r.l).join('; ');
      toast(miss, 'warn', 'Hali barcha shartlar bajarilmagan');
      return;
    }
    st.done = true;
    st.doneAt = Date.now();
    const s = secById(id);
    if (s.custom) { commit({ view: true }); toast(`«${s.title}» yakunlandi.`, 'success', 'Ajoyib!'); return; }
    const next = SECS[SECS.indexOf(s) + 1];
    if (id === 's6') {
      commit({ view: true });
      toast(`Barcha 6 qadam yakunlandi! Endi yakuniy sinov ochildi — ${certPass()}% va undan yuqori natija sertifikat beradi.`, 'success', 'Tabriklaymiz');
      return;
    }
    commit({ view: true });
    toast(next ? `Keyingi qadam ochildi: «${next.title}».` : 'Qadam yakunlandi.', 'success', 'Qadam yakunlandi');
  }

  /* ---------------- DASHBOARD ---------------- */
  function viewDashboard() {
    const p = prog(), u = cur();
    const pct = overall(p);
    const g = locksOn() ? gradeTotal(u.id) : null;
    const pts = g != null ? g : earned(p);
    const next = SECS.find((s, i) => !p[s.id].done && unlocked(i, p));
    const first = (u.name || '').split(' ');
    const greetName = isAdmin() && !isPreview() ? 'Hurmatli o‘qituvchi' : (first[1] || first[0]);
    const adminMode = isAdmin() && !isPreview();

    const hero = `<section class="dash-hero">
      <div class="dash-hero-txt">
        <p class="eyebrow-plain">Xush kelibsiz, ${esc(greetName)}</p>
        <h1>${esc(SET().course)}</h1>
        <p class="lead">Innovatsion elektron o‘quv kursi: 6 qadam, har birida mavzular, amaliy topshiriq va (mavjud bo‘lsa) o‘zbek tilidagi o‘quv videosi. Har bir qadam oldingisi yakunlangach ochiladi (mastery learning), oxirida — yakuniy sinov va sertifikat.</p>
        <div class="row">
          ${adminMode
            ? `<button class="btn primary lg" data-action="go" data-to="stats">${ic('pie')}Statistika</button><button class="btn ghost lg" data-action="go" data-to="members">${ic('users')}A’zolar</button><button class="btn ghost lg" data-action="go" data-to="certificate">${ic('award')}Sertifikat</button>`
            : next ? `<button class="btn primary lg" data-action="go" data-to="${next.id}">${pct > 0 ? 'Davom ettirish' : 'Kursni boshlash'}: ${esc(next.short)} ${ic('arrowR')}</button>`
              : `<button class="btn primary lg" data-action="go" data-to="final">${ic(p.final.cert ? 'award' : certPending(p) ? 'clock' : 'flag')}${p.final.cert ? 'Sertifikatni ko‘rish' : certPending(p) ? 'Sertifikat holati' : 'Yakuniy sinovga o‘tish'}</button>`}
        </div>
      </div>
      <div class="dash-ring">${adminMode ? ring(adminAvg(), 156, 'o‘rtacha progress') : ring(pct, 156)}</div>
    </section>`;

    const st = students();
    const stats = adminMode ? `
      <section class="stats">
        ${stat('users', 'Talabalar', st.length, 'ro‘yxatni ochish', { action: 'st-list', f: 'all', sort: 'name' })}
        ${stat('chart', 'O‘rtacha progress', adminAvg() + '%', 'progress bo‘yicha saralash', { action: 'st-list', f: 'all', sort: 'progress' })}
        ${stat('award', 'Sertifikat olgan', st.filter(x => x.progress.final.cert).length, certRequests().length ? `${certRequests().length} ta ariza kutilmoqda` : `${st.length} tadan`, certRequests().length ? { action: 'st-list', f: 'pending', sort: 'final' } : { action: 'st-list', f: 'cert', sort: 'final' })}
        ${stat('send', 'Tekshirilmagan topshiriq', pendingTasks(), 'javoblarni tekshirish', { action: 'tasks-f', st: 'sent' })}
      </section>` : `
      <section class="stats">
        ${stat('chart', 'Umumiy progress', pct + '%', `${doneCount(p)} / 6 qadam yakunlangan`, next ? { action: 'go', to: next.id } : { action: 'go', to: 'final' })}
        ${stat('star', g != null ? 'O‘qituvchi bahosi' : 'Yakunlangan qadamlar', g != null ? gradePct(pts) : `${doneCount(p)} / ${SECS.length}`, g != null ? 'rubrika bo‘yicha' : 'kurs qadamlari', { action: 'go', to: 'settings' })}
        ${stat('award', 'Yakuniy sinov', p.final.attempts ? p.final.best + '%' : '—', p.final.cert ? 'sertifikat olingan' : certPending(p) ? 'tasdiq kutilmoqda' : p.final.attempts ? `${p.final.attempts} ta urinish` : 'barcha qadamlardan so‘ng', { action: 'go', to: 'final' })}
        ${stat('clock', 'Sarflangan vaqt', fmtDur(u.time.total), 'faol o‘qish vaqti', { action: 'go', to: 'settings' })}
      </section>`;

    const road = `<section class="card">
      <div class="card-h"><h2>${ic('route')}Yo‘l xaritasi</h2><span class="muted">${adminMode ? 'Admin rejimida barcha qadamlar ochiq' : 'Qulflangan qadamni bossangiz, nima qolganini ko‘rsatamiz'}</span></div>
      <ol class="road">${SECS.map((s, i) => {
        const done = p[s.id].done, open = unlocked(i, p), sp = Math.round(secProg(s.id, p) * 100);
        const stt = done ? 'done' : open ? 'open' : 'locked';
        return `<li class="road-step ${stt}" style="--c:${s.color}">
          <button data-action="go" data-to="${s.id}">
            <span class="road-dot">${done ? ic('check') : open ? s.num : ic('lock')}</span>
            <span class="road-t">${esc(s.title)}</span>
            <span class="road-s">${done ? 'yakunlangan' : open ? sp + '%' : 'qulflangan'}</span>
            <span class="bar thin"><i style="width:${sp}%"></i></span>
          </button></li>`;
      }).join('')}${(() => { const fo = finalUnlocked(p), fd = !!p.final.cert; return `<li class="road-step final ${fd ? 'done' : fo ? 'open' : 'locked'}" style="--c:#b45309"><button data-action="go" data-to="final">
            <span class="road-dot">${fd ? ic('award') : fo ? ic('flag') : ic('lock')}</span>
            <span class="road-t">Yakuniy sinov</span>
            <span class="road-s">${fd ? 'sertifikat olingan' : certPending(p) ? 'tasdiq kutilmoqda' : fo ? (p.final.attempts ? 'eng yaxshi: ' + p.final.best + '%' : 'ochiq') : 'sertifikat'}</span>
            <span class="bar thin"><i style="width:${fd ? 100 : p.final.best}%"></i></span></button></li>`; })()}</ol>
    </section>`;

    const extra = customSecs().length ? `<section class="card">
      <div class="card-h"><h2>${ic('layers')}Qo‘shimcha materiallar</h2><span class="muted">Ixtiyoriy — istalgan vaqtda ochiq</span></div>
      <div class="topic-grid">${customSecs().map(c => {
        const s = secById(c.id), n = topicsOf(c.id).length, r = topicsRead(p, c.id), d = customProg(p, c.id).done;
        return `<button class="topic-card" style="--c:${s.color}" data-action="go" data-to="${c.id}">
          <span class="topic-ic">${ic(s.icon)}</span><span class="topic-n">${n} ta mavzu</span>
          <b class="topic-t">${esc(s.title)}</b><span class="topic-x">${esc(s.lead)}</span>
          <span class="topic-f">${d ? `<span class="pill ok sm">${ic('check')}yakunlangan</span>` : `<span class="pill soft sm">${r}/${n} o‘qildi</span>`}<span class="topic-go">Ochish ${ic('arrowR')}</span></span></button>`;
      }).join('')}</div>
    </section>` : '';

    const map =`<section class="card">
      <div class="card-h"><h2>${ic('compass')}Smart ta’lim tamoyillari xaritasi</h2><span class="muted">Har tamoyil kursning qaysi qismida ishlaydi</span></div>
      <div class="pmap">
        <div class="pmap-hub"><b>Smart ta’lim</b><span>SMART modeli</span></div>
        ${D.principlesMap.map((x, i) => `<button class="pmap-node n${i + 1}" data-action="go" data-to="${x.where}">
          <span class="pmap-ic">${ic(x.icon)}</span><b>${esc(x.name)}</b><em>${esc(x.q)}</em><span>${esc(x.text)}</span></button>`).join('')}
      </div>
      <h3 class="sub-h">Interfeysda qo‘llangan o‘qitish tamoyillari</h3>
      <div class="ux4">${D.uxPrinciples.map(x => `<div class="ux"><span>${ic(x.icon)}</span><b>${esc(x.name)}</b><p>${esc(x.text)}</p></div>`).join('')}</div>
    </section>`;

    const cert = adminMode ? (certRequests().length ? `<section class="card cert-teaser wait">${ic('clock')}<div><b>Sertifikat arizalari: ${certRequests().length} ta</b><p>Yakuniy sinovdan o‘tgan talabalar admin tasdiqlashini kutmoqda.</p></div><button class="btn primary" data-action="go" data-to="certificate">Ko‘rib chiqish</button></section>` : '')
      : p.final.cert ? `<section class="card cert-teaser">${ic('award')}<div><b>Sertifikat olingan${certPctTxt(p.final.cert)}</b><p>ID: ${esc(p.final.cert.id)} · ${fmtDate(p.final.cert.at)}</p></div><button class="btn primary" data-action="go" data-to="final">Ko‘rish</button></section>`
      : certPending(p) ? `<section class="card cert-teaser wait">${ic('clock')}<div><b>Admin tasdiqlashi kutilmoqda</b><p>Sertifikat arizangiz yuborilgan · natija ${p.final.request.pct}%.</p></div><button class="btn ghost" data-action="go" data-to="final">Batafsil</button></section>`
      : finalUnlocked(p) ? `<section class="card cert-teaser">${ic('flag')}<div><b>Yakuniy sinov ochildi</b><p>${certPass()}% va undan yuqori natija — sertifikat.</p></div><button class="btn primary" data-action="go" data-to="final">Boshlash</button></section>` : '';
    const docsQuick = `<section class="card" id="docs-quick">
      <div class="card-h"><h2>${ic('file')}O‘quv hujjatlari: tezkor kirish</h2><span class="muted">Kartani bosing — hujjat o‘z bo‘limida darhol ochiladi</span></div>
      <div class="doc-grid">${docCards(true)}</div></section>`;
    const guide = adminMode ? '' : `<section class="card guide">
      <div class="card-h"><h2>${ic('route')}Qanday o‘qiladi: qadamma-qadam</h2><span class="muted">Har bir yo‘nalishda bir xil tartib</span></div>
      <ol class="guide-steps">${guideItems()}</ol>
    </section>`;

    const gr = !adminMode ? S.grades[u.id] : null;
    const gradeCard = gr ? `<section class="card">
      <div class="card-h"><h2>${ic('rubric')}O‘qituvchi bahosi: ${gradePct(gradeTotal(u.id))}</h2><span class="muted">${fmtDate(gr.at)}</span></div>
      <div class="mini-stats">${D.rubric.map(c => `<span>${esc(c.title)} <b>${fmtPts(Number(gr.scores[c.id]) || 0)}/${c.max}</b></span>`).join('')}</div>
      ${gr.comment ? `<div class="callout indigo"><b>Izoh.</b> ${esc(gr.comment)}</div>` : ''}
    </section>` : '';

    return `<div class="page">${hero}${stats}${cert}${gradeCard}${aboutEmbed()}${road}${ourEmbed(false)}${guide}${docsQuick}${extra}${map}</div>`;
  }
  function adminAvg() {
    const st = students();
    if (!st.length) return 0;
    return Math.round(st.reduce((a, u) => a + overall(u.progress), 0) / st.length);
  }
  /* Ko‘rsatkich kartasi. act — bosilganda bajariladigan amal: 'st-list' kabi nom yoki { action, ...data } obyekt */
  function stat(icn, label, val, sub, act, on) {
    const inner = `<span class="stat-ic">${ic(icn)}</span><div><span class="stat-l">${esc(label)}</span><b class="stat-v">${esc(val)}</b><span class="stat-s">${esc(sub)}</span></div>`;
    if (!act) return `<div class="stat">${inner}</div>`;
    const o = typeof act === 'string' ? { action: act } : act;
    const attrs = Object.keys(o).map(k => `data-${k}="${esc(o[k])}"`).join(' ');
    const dlg = o.action === 'st-list' ? ' aria-haspopup="dialog"' : '';
    return `<button type="button" class="stat stat-btn${on ? ' on' : ''}" ${attrs}${dlg} ${on ? 'aria-pressed="true"' : ''} title="${esc(label)} — batafsil">${inner}${ic('chevR')}</button>`;
  }
  /* ---------- Talabalar ro‘yxati va talaba kartasi (Boshqaruv paneli → «Talabalar») ---------- */
  function studyStatus(u) {
    const p = u.progress, d = doneCount(p), o = overall(p);
    if (p.final.cert) return { t: 'Kursni tamomlagan', c: 'ok' };
    if (certPending(p)) return { t: 'Sinovdan o‘tgan · tasdiq kutilmoqda', c: 'warn' };
    if (d >= SECS.length) return { t: 'Yakuniy sinov bosqichida', c: 'soft' };
    if (o > 0) return { t: `O‘qimoqda · ${d}/${SECS.length} qadam`, c: 'soft' };
    return { t: 'Hali boshlamagan', c: 'soft' };
  }
  function certStatusHTML(u) {
    const fin = u.progress.final;
    if (fin.cert) return `<span class="pill ok sm">${ic('award')}Berilgan</span>`;
    if (certPending(u.progress)) return `<span class="pill warn sm">${ic('clock')}Admin tasdiqlashi kutilmoqda</span>`;
    return '<span class="pill soft sm">Berilmagan</span>';
  }
  /* Talabalar ro‘yxati: holat filtrlari, saralash va qidiruv */
  const STL_F = {
    all: ['Barchasi', () => true],
    active: ['Faol (7 kun)', u => u.lastSeen && Date.now() - u.lastSeen < 7 * 864e5],
    help: ['Yordam kerak (<35%)', u => overall(u.progress) < 35],
    tasks: ['Topshiriq yuborganlar', u => Object.keys(u.progress.tasks || {}).length > 0],
    tested: ['Qadam testini ishlaganlar', u => u.progress.s4.attempts > 0],
    final: ['Yakuniy sinov topshirganlar', u => u.progress.final.attempts > 0],
    pending: ['Tasdiq kutayotganlar', u => certPending(u.progress)],
    cert: ['Sertifikat olganlar', u => !!u.progress.final.cert],
    pw: ['Parolini almashtirganlar', u => u.passBy === 'student' && !!u.passChangedAt]
  };
  const STL_SORT = {
    name: ['F.I.Sh. (A–Z)', (a, b) => String(a.name).localeCompare(String(b.name))],
    progress: ['Progress (yuqoridan)', (a, b) => overall(b.progress) - overall(a.progress)],
    final: ['Yakuniy sinov natijasi', (a, b) => b.progress.final.best - a.progress.final.best],
    test: ['Qadam testi natijasi', (a, b) => b.progress.s4.best - a.progress.s4.best],
    steps: ['Yakunlangan qadamlar', (a, b) => doneCount(b.progress) - doneCount(a.progress)],
    topics: ['O‘qilgan mavzular', (a, b) => userTopicsRead(b.progress) - userTopicsRead(a.progress)],
    videos: ['Ko‘rilgan videolar', (a, b) => Object.keys(b.progress.videos || {}).length - Object.keys(a.progress.videos || {}).length],
    time: ['O‘qish vaqti', (a, b) => b.time.total - a.time.total],
    last: ['Oxirgi faollik', (a, b) => (b.lastSeen || 0) - (a.lastSeen || 0)]
  };
  function stlState() { ui.stl = ui.stl || { f: 'all', sort: 'name', q: '' }; return ui.stl; }
  function stlRows() {
    const L = stlState(), nq = String(L.q || '').trim().toLowerCase();
    const fil = (STL_F[L.f] || STL_F.all)[1], srt = (STL_SORT[L.sort] || STL_SORT.name)[1];
    return students().filter(fil).filter(u => !nq || [u.name, u.login, u.group].some(x => String(x || '').toLowerCase().includes(nq))).sort(srt);
  }
  function stListItems() {
    const L = stlState(), list = stlRows();
    if (!list.length) return `<li class="empty sm">${ic('search')}<b>Talaba topilmadi</b><span>Filtr yoki qidiruvni o‘zgartiring.</span></li>`;
    const extra = u => {
      const p = u.progress;
      if (L.sort === 'time') return 'vaqt ' + fmtDur(u.time.total);
      if (L.sort === 'test') return 'test ' + (p.s4.attempts ? p.s4.best + '%' : '—');
      if (L.sort === 'topics') return `mavzular ${userTopicsRead(p)}/${totalTopics()}`;
      if (L.sort === 'videos') return 'videolar ' + Object.keys(p.videos || {}).length;
      if (L.sort === 'last') return ago(u.lastSeen);
      return `${doneCount(p)}/${SECS.length} qadam`;
    };
    return list.map(u => {
      const p = u.progress, ss = studyStatus(u);
      return `<li><button type="button" class="stl-item" data-action="st-open" data-id="${esc(u.id)}">
        <span class="avatar sm">${esc(initials(u.name))}</span>
        <span class="stl-who"><b class="u-name">${esc(u.name)}</b><em>@${esc(u.login)}${u.group ? ' · ' + esc(u.group) : ''}</em></span>
        <span class="stl-meta"><span class="pill ${ss.c} sm">${esc(ss.t)}</span><span class="muted small">${overall(p)}% · yakuniy ${p.final.attempts ? p.final.best + '%' : '—'} · ${esc(extra(u))}</span></span>
        ${ic('chevR')}</button></li>`;
    }).join('');
  }
  function stlChips() {
    const L = stlState(), all = students();
    return Object.keys(STL_F).map(k => { const n = all.filter(STL_F[k][1]).length; return `<button type="button" class="chip-btn ${L.f === k ? 'on' : ''}" data-action="stl-f" data-f="${k}" aria-pressed="${L.f === k}">${esc(STL_F[k][0])} <b>${n}</b></button>`; }).join('');
  }
  function stlRefresh() {
    const l = $('#stl-list'), c = $('#stl-chips'), n = $('#stl-count');
    if (l) l.innerHTML = stListItems(); if (c) c.innerHTML = stlChips(); if (n) n.textContent = stlRows().length + ' ta';
  }
  function openStudentList(opts) {
    const st = students();
    if (!st.length) { modal({ icon: 'users', title: 'Talabalar', body: emptyStudents(), cancelText: 'Yopish' }); return; }
    opts = opts || {};
    const L = stlState();
    if (opts.f || opts.sort) { L.f = STL_F[opts.f] ? opts.f : 'all'; L.sort = STL_SORT[opts.sort] ? opts.sort : 'name'; L.q = ''; }
    modal({ icon: 'users', wide: true, title: `Talabalar · ${st.length} ta`, cancelText: 'Yopish',
      body: `<div class="stl-tools">
          <label class="fld stl-search"><span>Qidirish (F.I.Sh., login yoki guruh)</span><input type="search" data-input="stl-q" autocomplete="off" placeholder="masalan, Aliyev" value="${esc(L.q || '')}"></label>
          <label class="fld"><span>Saralash</span><select data-change="stl-sort">${Object.keys(STL_SORT).map(k => `<option value="${k}" ${L.sort === k ? 'selected' : ''}>${esc(STL_SORT[k][0])}</option>`).join('')}</select></label>
        </div>
        <div class="chips-row" id="stl-chips" role="group" aria-label="Holat bo‘yicha filtr">${stlChips()}</div>
        <p class="hint">${ic('info')}<span>Talaba ustiga bosing — natijalari, yakuniy sinov, o‘qish holati va sertifikat holati ochiladi. Topildi: <b id="stl-count">${stlRows().length} ta</b></span></p>
        <ul class="stl" id="stl-list">${stListItems()}</ul>` });
  }
  function openStudentCard(id) {
    const u = S.users[id];
    if (!u || u.kind === 'system') return;
    const p = u.progress, fin = p.final, ss = studyStatus(u);
    const summary = `<div class="stc-head">
        <span class="avatar">${esc(initials(u.name))}</span>
        <div><b class="u-name">${esc(u.name)}</b><span class="muted">@${esc(u.login)}${u.group ? ' · ' + esc(u.group) : ''}</span></div>
      </div>
      <div class="stc-grid">
        <div class="stc"><span>O‘qish holati</span><b>${esc(ss.t)}</b><span class="bar thin"><i style="width:${overall(p)}%"></i></span><em>${overall(p)}% · ${doneCount(p)}/${SECS.length} qadam</em></div>
        <div class="stc"><span>Yakuniy sinov</span><b>${fin.attempts ? fin.best + '%' : '—'}</b><em>${fin.attempts ? `${fin.attempts} ta urinish · o‘tish ${certPass()}%` : 'hali topshirilmagan'}</em></div>
        <div class="stc"><span>Sertifikat holati</span><b>${certStatusHTML(u)}</b><em>${fin.cert ? esc(fin.cert.id) + ' · ' + esc(certValidTxt(fin.cert)) : certPending(p) ? 'ariza: ' + fmtDateTime(fin.request.at) : 'sinovdan o‘tgach ariza yuboriladi'}</em></div>
      </div>
      <div class="row">
        ${certPending(p) ? `<button class="btn primary sm" data-action="cert-approve" data-id="${esc(u.id)}">${ic('checkCircle')}Sertifikatni tasdiqlash</button>` : ''}
        ${fin.cert ? `<button class="btn ghost sm" data-action="cert-view" data-id="${esc(u.id)}">${ic('eye')}Sertifikatni ko‘rish</button>` : ''}
      </div>`;
    modal({ icon: 'user', wide: true, title: u.name, body: summary + activityHTML(u), cancelText: 'Yopish', confirmText: 'Talabalar ro‘yxatiga qaytish', onConfirm: () => { openStudentList(); } });
    setTimeout(() => { const m = $('#modal-root .modal'); if (m) m.scrollTop = 0; }, 60);
  }

  /* ---------------- 1-BO‘LIM ---------------- */
  /* ---------------- MAVZULAR (1-bo‘lim va qo‘shimcha bo‘limlar) ---------------- */
  function topicGrid(secId) {
    const p = prog(), list = topicsOf(secId), read = readList(p, secId), s = secById(secId);
    if (!list.length) return `<div class="empty sm">${ic('layers')}<b>Hali mavzu qo‘shilmagan</b><span>O‘qituvchi mavzu qo‘shgach shu yerda ko‘rinadi.</span></div>`;
    return `<div class="topic-grid">${list.map((t, i) => {
      const seen = read.includes(t.id), open = topicOpen(secId, t.id);
      return `<button class="topic-card ${seen ? 'seen' : ''} ${open ? '' : 'locked'}" style="--c:${s.color}" data-action="go" data-to="${secId}/${t.id}" aria-label="${i + 1}-mavzu: ${esc(t.title)}">
        <span class="topic-ic">${ic(t.icon || 'book')}</span>
        <span class="topic-n">${i + 1}-mavzu</span>
        <b class="topic-t">${esc(t.title)}</b>
        <span class="topic-x">${esc(excerpt(t.body))}</span>
        <span class="topic-f">${seen ? `<span class="pill ok sm">${ic('check')}o‘qildi</span>` : open ? `<span class="pill soft sm">yangi</span>` : `<span class="pill sm lockp">${ic('lock')}yopiq</span>`}<span class="topic-go">${open ? 'O‘qish' : 'Avval oldingisini o‘qing'} ${ic(open ? 'arrowR' : 'lock')}</span></span>
      </button>`;
    }).join('')}</div>`;
  }
  function excerpt(src) {
    const d = document.createElement('div');
    /* blok elementlar orasiga bo‘sh joy qo‘yamiz, aks holda so‘zlar yopishib qoladi */
    d.innerHTML = richText(src).replace(/<(?=\/?(p|li|div|h[1-6]|br|td|th|tr|dt|dd|ul|ol|span|b|strong)\b)/gi, ' <');
    const t = d.textContent.replace(/\s+/g, ' ').replace(/\s+([.,;:!?)])/g, '$1').trim();
    return t.length > 150 ? t.slice(0, 147).replace(/\s\S*$/, '') + '…' : t;
  }
  function topicReader(secId) {
    const list = topicsOf(secId), i = list.findIndex(t => t.id === ui.topic), t = list[i], s = secById(secId);
    const prev = list[i - 1], next = list[i + 1];
    const read = readList(prog(), secId);
    return `<div class="page">
      <nav class="crumbs" aria-label="Yo‘l">
        <button class="link" data-action="go" data-to="${secId}">${ic('arrowL')}«${esc(s.short)}»ga qaytish</button>
        <span class="muted">${i + 1} / ${list.length}-mavzu</span>
      </nav>
      <article class="card topic-read" style="--c:${s.color}">
        <header class="topic-head">
          <span class="topic-ic lg">${ic(t.icon || 'book')}</span>
          <div><span class="topic-n">${esc(s.title)} · ${i + 1}-mavzu${t.time ? ` · ~${t.time} daqiqa` : ''}</span><h1>${esc(t.title)}</h1></div>
          <button class="btn ghost sm listen-btn no-speak" data-action="speak-topic" aria-label="Mavzuni ovoz chiqarib o‘qish">${ic('volume')}<span>Tinglash</span></button>
        </header>
        <div class="prose">${richText(t.body)}</div>
        <div class="topic-dots" aria-hidden="true">${list.map(x => `<i class="${x.id === t.id ? 'on' : ''} ${read.includes(x.id) ? 'seen' : ''}"></i>`).join('')}</div>
      </article>
      <div class="topic-nav">
        ${prev ? `<button class="btn ghost" data-action="go" data-to="${secId}/${prev.id}">${ic('chevL')}<span><em>Oldingi mavzu</em>${esc(prev.title)}</span></button>` : '<span></span>'}
        <button class="btn ghost" data-action="go" data-to="${secId}">${ic('layers')}Barcha mavzular</button>
        ${next ? `<button class="btn primary" data-action="go" data-to="${secId}/${next.id}"><span><em>Keyingi mavzu</em>${esc(next.title)}</span>${ic('chevR')}</button>`
          : `<button class="btn primary" data-action="go" data-to="${secId}" data-after="complete">${ic('checkCircle')}<span><em>Oxirgi mavzu</em>Yakunlashga o‘tish</span></button>`}
      </div>
    </div>`;
  }
  /* ---------------- yo‘nalish bloklari: mavzular, video, amaliy topshiriq ---------------- */
  function topicsCard(id, title) {
    const n = topicsOf(id).length, r = topicsRead(prog(), id);
    return `<section class="card" id="topics-${id}">
      <div class="card-h"><h2>${ic('layers')}${esc(title || 'Mavzular')}</h2><span class="muted">Kartani bosib to‘liq o‘qing · <b>${r}/${n}</b> o‘qildi</span></div>
      ${n ? `<div class="bar thin topics-bar"><i style="width:${n ? Math.round(r / n * 100) : 0}%"></i></div>` : ''}
      ${topicGrid(id)}
    </section>`;
  }

  const ytThumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  function embedUrl(pv) {
    if (pv.type === 'yt') return `https://www.youtube-nocookie.com/embed/${pv.id}?autoplay=1&rel=0&modestbranding=1&cc_load_policy=1`;
    if (pv.type === 'vimeo') return `https://player.vimeo.com/video/${pv.id}?autoplay=1&title=0&byline=0`;
    return '';
  }
  function watchUrl(pv, url) {
    if (pv && pv.type === 'yt') return `https://www.youtube.com/watch?v=${pv.id}`;
    if (pv && pv.type === 'vimeo') return `https://vimeo.com/${pv.id}`;
    return url;
  }
  const fmtLen = sec => { sec = Math.round(Number(sec) || 0); if (!sec) return ''; const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? `${h}:${pad(m)}:${pad(sec % 60)}` : `${m}:${pad(sec % 60)}`; };
  function videoMark(id) {
    const seen = (prog().videos || {})[id];
    return `<div class="vid-mark" id="vid-mark-${id}">${seen
      ? `<span class="pill ok">${ic('checkCircle')}Ko‘rildi · ${fmtDate(seen)}</span><button class="btn ghost sm" data-action="vid-unmark" data-sec="${id}">Belgini olib tashlash</button>`
      : `<button class="btn primary" data-action="vid-mark" data-sec="${id}">${ic('check')}Videoni ko‘rdim</button><span class="hint">Videoni oxirigacha ko‘ring va belgilang — bu qadam shartlaridan biri.</span>`}</div>`;
  }
  function videoCard(id) {
    const v = videoOf(id);
    if (!v) return '';
    const pv = parseVideo(v.url), s = secById(id);
    let player;
    if (!pv) player = `<div class="vp-empty">${ic('alert')}<b>Video havolasi noto‘g‘ri</b><span>Administrator «Kurs mazmuni» bo‘limida havolani yangilashi kerak.</span></div>`;
    else if (pv.type === 'file') player = `<video class="vp-media" controls preload="metadata" playsinline src="${esc(pv.src)}" data-vid="${id}"></video>`;
    else if (ui.vidOpen === id) player = `<iframe class="vp-media" src="${esc(embedUrl(pv))}" title="${esc(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    else player = `<button class="vp-poster" data-action="vid-open" data-sec="${id}" aria-label="Videoni ijro etish: ${esc(v.title)}">
        ${pv.type === 'yt' ? `<img src="${ytThumb(pv.id)}" alt="" loading="lazy">` : ''}
        <span class="vp-shade"></span>
        <span class="vp-play">${ic('playSolid')}</span>
        <span class="vp-cap"><b>${esc(v.title)}</b>${v.dur ? `<em>${ic('clock')}${fmtLen(v.dur)}</em>` : ''}</span>
      </button>`;
    return `<section class="card video-card" style="--c:${s.color}" id="video-${id}">
      <div class="card-h"><h2>${ic('play')}Mavzuga oid video</h2>${(prog().videos || {})[id] ? `<span class="pill ok">${ic('check')}ko‘rildi</span>` : `<span class="pill soft">ko‘rilmagan</span>`}</div>
      <div class="vp">${player}</div>
      <div class="vid-info">
        <div class="vid-txt">
          <h3>${esc(v.title)}</h3>
          <p class="vid-meta">${v.author ? `<span>${ic('user')}${esc(v.author)}</span>` : ''}${v.dur ? `<span>${ic('clock')}${fmtLen(v.dur)}</span>` : ''}${pv && pv.type !== 'file' ? `<a href="${esc(watchUrl(pv, v.url))}" target="_blank" rel="noopener noreferrer">${ic('external')}Manbada ochish</a>` : ''}</p>
          ${v.note ? `<p class="muted">${esc(v.note)}</p>` : ''}
        </div>
        ${videoMark(id)}
      </div>
    </section>`;
  }
  function markVideo(id, auto) {
    const p = prog();
    p.videos = p.videos || {};
    if (p.videos[id]) return;
    p.videos[id] = Date.now();
    commit();
    const m = $('#vid-mark-' + id); if (m) m.outerHTML = videoMark(id);
    refreshReqs(id);
    toast(auto ? 'Video oxirigacha ko‘rildi va belgilandi.' : 'Video ko‘rilgan deb belgilandi.', 'success');
  }

  const TASK_ST = { sent: ['Yuborildi · tekshirilmoqda', 'soft'], accepted: ['Qabul qilindi', 'ok'], returned: ['Qayta ishlash kerak', 'warn'] };
  function taskStatus(t) { const x = TASK_ST[t.status] || TASK_ST.sent; return `<span class="pill ${x[1]} sm">${esc(x[0])}</span>`; }
  function taskCard(id) {
    const t = taskOf(id);
    if (!t) return '';
    const p = prog(), sub = (p.tasks || {})[id], s = secById(id);
    const editing = !sub || ui.taskEdit === id;
    const min = Number(t.min) || 80;
    const head = `<div class="card-h"><h2>${ic('edit')}Amaliy topshiriq</h2>${sub ? taskStatus(sub) : '<span class="pill soft">bajarilmagan</span>'}</div>
      <div class="task-brief" style="--c:${s.color}">
        <h3>${esc(t.title)}</h3>
        ${t.prompt ? `<p>${esc(t.prompt)}</p>` : ''}
        ${(t.steps || []).length ? `<ol class="task-steps">${t.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
      </div>`;
    if (!editing) {
      return `<section class="card task-card" id="task-${id}">${head}
        <div class="task-ans">
          <div class="task-ans-h"><b>${sub.confirmed ? 'Bajarilganligi tasdiqlandi' : 'Sizning javobingiz'}</b><span class="muted">${fmtDateTime(sub.at)}</span></div>
          ${sub.text ? `<div class="task-text">${esc(sub.text)}</div>` : `<p class="muted">${ic('checkCircle')}Topshiriq mustaqil bajarilgani tasdiqlangan (matnli javobsiz).</p>`}
          ${sub.score != null ? `<p class="task-score">${ic('star')}O‘qituvchi bahosi: <b>${esc(sub.score)} / 5</b></p>` : ''}
          ${sub.comment ? `<div class="callout ${sub.status === 'returned' ? 'amber' : 'emerald'}"><b>O‘qituvchi izohi${sub.reviewedAt ? ` (${fmtDate(sub.reviewedAt)})` : ''}:</b> ${esc(sub.comment)}</div>` : ''}
        </div>
        <div class="row"><button class="btn ${sub.status === 'returned' ? 'primary' : 'ghost'}" data-action="task-edit" data-sec="${id}">${ic('edit')}${sub.status === 'returned' ? 'Javobni qayta ishlash' : 'Javobni tahrirlash'}</button></div>
      </section>`;
    }
    return `<section class="card task-card" id="task-${id}">${head}
      <form data-form="task" data-sec="${id}" novalidate>
        <label class="fld"><span>Javobingiz</span><textarea name="answer" rows="7" data-input="task-len" data-min="${min}" placeholder="Topshiriq bo‘yicha javobingizni shu yerga yozing…">${esc(sub && sub.text ? sub.text : '')}</textarea></label>
        <div class="task-meter"><span id="task-len-${id}">${(sub && sub.text ? sub.text.length : 0)} / ${min} belgi (minimum)</span></div>
        <div id="task-err-${id}"></div>
        <div class="row between">
          <button type="button" class="btn ghost" data-action="task-confirm" data-sec="${id}" title="Topshiriqni daftarda yoki boshqa joyda bajargan bo‘lsangiz">${ic('checkCircle')}Bajardim deb tasdiqlash</button>
          <div class="row">${sub ? `<button type="button" class="btn ghost" data-action="task-cancel">Bekor qilish</button>` : ''}<button type="submit" class="btn primary">${ic('send')}Javobni yuborish</button></div>
        </div>
      </form>
    </section>`;
  }
  function saveTask(id, text, confirmed) {
    const p = prog();
    p.tasks = p.tasks || {};
    p.tasks[id] = { text: text || '', confirmed: !!confirmed, at: Date.now(), status: 'sent' };
    ui.taskEdit = null;
    commit({ view: true });
    const c = $('#task-' + id); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast(confirmed ? 'Topshiriq bajarilgan deb tasdiqlandi.' : 'Javobingiz yuborildi. U profilingizda va o‘qituvchi panelida ko‘rinadi.', 'success', 'Amaliy topshiriq');
  }
  const pendingTasks = () => students().reduce((a, u) => a + Object.values(u.progress.tasks || {}).filter(t => t.status === 'sent').length, 0);
  /* Talabaning barcha topshiriqlari — profil va admin uchun */
  function taskList(u) {
    const p = u.progress;
    return allSecs().filter(s => taskOf(s.id)).map(s => ({ s, t: taskOf(s.id), sub: (p.tasks || {})[s.id] || null }));
  }

  function viewCustom(id) {
    if (ui.topic) return topicReader(id);
    const n = topicsOf(id).length;
    return `<div class="page">${secHero(id)}
      ${topicsCard(id)}${videoCard(id)}${taskCard(id)}
      ${n ? completeCard(id) : ''}</div>`;
  }

  function viewS1() {
    if (ui.topic) return topicReader('s1');
    const p = prog();
    const n = topicsOf('s1').length, r = topicsRead(p, 's1');
    const allOpen = r >= n;
    return `<div class="page">${secHero('s1')}
      <section class="card">
        <div class="card-h"><h2>${ic('file')}Kurs pasporti</h2></div>
        <dl class="passport">${D.s1.passport.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      </section>
      ${topicsCard('s1')}
      ${videoCard('s1')}
      <section class="card">
        <div class="card-h"><h2>${ic('checkCircle')}O‘zlashtirish tasdig‘i</h2></div>
        <label class="ack ${allOpen ? '' : 'disabled'}">
          <input type="checkbox" data-action="s1-ack" ${p.s1.ack ? 'checked' : ''} ${allOpen ? '' : 'disabled'}>
          <span><b>Smart ta’lim konsepsiyasini o‘zlashtirdim</b><em>${allOpen ? 'Smart ta’lim mohiyati, auditoriya va traektoriya, o‘quv natijalari va adaptiv model bilan tanishdim.' : 'Avval barcha mavzularni ochib o‘qing.'}</em></span>
        </label>
      </section>
      ${ourEmbed(true)}
      ${taskCard('s1')}
      ${secWork('s1')}${completeCard('s1')}</div>`;
  }

  /* «Qanday o‘qiladi» kartalari: talabaning joriy (ochiq, hali yakunlanmagan) qadamidagi tegishli qismga olib boradi */
  const GUIDE_PRACTICE = { s1: '.ack', s2: '.mcheck', s3: '#slides-card', s4: '#quiz-box', s5: '#media-card', s6: '#report-card' };
  function guideGo(kind, label) {
    if (!S.session) { ui.loginErr = ''; openAuth('student', { guide: kind, label: label || '' }); return; }
    const p = prog();
    if (kind === 'final') { navigate('final'); window.scrollTo({ top: 0 }); return; }
    const open = SECS.filter((s, i) => unlocked(i, p));
    const cur0 = open.find(s => !p[s.id].done) || open[open.length - 1] || SECS[0];
    let sec = cur0, sel;
    if (kind === 'topics') sel = '#topics-' + sec.id;
    else if (kind === 'task') sel = '#pt-' + sec.id;
    else if (kind === 'practice') sel = GUIDE_PRACTICE[sec.id] || '.complete';
    else if (kind === 'video') {
      if (!videoOf(sec.id)) {
        const i = open.indexOf(sec);
        sec = open.slice(i).find(s => videoOf(s.id)) || open.slice(0, i).reverse().find(s => videoOf(s.id));
        if (!sec) {
          /* ochiq qadamlarda video yo‘q — kursdagi eng yaqin videoni oynada ko‘rsatamiz */
          const nx = SECS.find(s => videoOf(s.id)), v = nx && videoOf(nx.id), pv = v && parseVideo(v.url);
          if (!v) { toast('Hozircha ochiq qadamlarda video yo‘q.', 'info'); return; }
          const player = pv && pv.type === 'yt' && pv.id ? `<div class="media-embed"><iframe src="https://www.youtube-nocookie.com/embed/${esc(pv.id)}" title="${esc(v.title)}" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : `<p><a class="btn ghost" href="${esc(v.url)}" target="_blank" rel="noopener">${ic('external')}Videoni ochish</a></p>`;
          modal({ icon: 'play', wide: true, title: v.title, body: `${player}<p class="muted">${esc(v.author || '')}${v.dur ? ' · ' + fmtLen(v.dur) : ''}</p><p class="hint">${ic('info')}<span>Bu video «${esc(nx.short || nx.title)}» qadamida. Qadam ochilganda uni o‘sha yerda ko‘rib, «Videoni ko‘rdim» deb belgilaysiz.</span></p>`, cancelText: 'Yopish' });
          return;
        }
      }
      sel = '#video-' + sec.id;
    }
    navigate(sec.id);
    setTimeout(() => {
      const t = $(sel); if (!t) return;
      t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1400);
    }, 80);
  }

  /* ---------------- 2-BO‘LIM ---------------- */
  function filteredPlan() {
    const f = ui.s2f, q = f.q.trim().toLowerCase();
    return D.plan.filter(r => (f.mod === 'all' || r.m === f.mod) && (f.ctrl === 'all' || r.ctrl === f.ctrl) &&
      (!q || (r.topic + ' ' + r.form + ' ' + r.m).toLowerCase().includes(q)));
  }
  function planRows() {
    const rows = filteredPlan();
    if (!rows.length) return `<tr><td colspan="8"><div class="empty sm">${ic('search')}<b>Hech narsa topilmadi</b><span>Qidiruv so‘zini yoki filtrlarni o‘zgartiring.</span><button class="btn ghost sm" data-action="s2-clear">Filtrlarni tozalash</button></div></td></tr>`;
    let cm = '';
    const body = rows.map(r => {
      const mod = D.modules.find(m => m.id === r.m);
      const head = r.m !== cm ? `<tr class="mod-row"><td colspan="8">${r.m}. ${esc(mod.title)}</td></tr>` : '';
      cm = r.m;
      return head + `<tr><td class="c">${r.n}</td><td>${esc(r.topic)}</td><td class="c num">${r.lec}</td><td class="c num">${r.pr}</td><td class="c num">${r.ind}</td><td class="c num b">${r.lec + r.pr + r.ind}</td><td><span class="ctl ${r.ctrl.toLowerCase()}">${r.ctrl}</span></td><td>${esc(r.form)}</td></tr>`;
    }).join('');
    const t = rows.reduce((a, r) => ({ l: a.l + r.lec, p: a.p + r.pr, i: a.i + r.ind }), { l: 0, p: 0, i: 0 });
    return body + `<tr class="tot"><td></td><td>Jami${rows.length < D.plan.length ? ` (${rows.length} ta mavzu)` : ''}</td><td class="c num">${t.l}</td><td class="c num">${t.p}</td><td class="c num">${t.i}</td><td class="c num b">${t.l + t.p + t.i}</td><td colspan="2"></td></tr>`;
  }
  function viewS2() {
    const p = prog(), f = ui.s2f;
    const tot = D.plan.reduce((a, r) => ({ l: a.l + r.lec, p: a.p + r.pr, i: a.i + r.ind }), { l: 0, p: 0, i: 0 });
    const all = tot.l + tot.p + tot.i;
    const checked = ui.s2checked || p.s2.checked;
    return `<div class="page">${secHero('s2')}
      ${topicsCard('s2')}
      ${videoCard('s2')}
      <section class="stats three">
        ${stat('layers', 'Modullar / mavzular', D.modules.length + ' / ' + D.plan.length, 'mantiqiy ketma-ketlikda', { action: 'go', to: 'our' })}
        ${stat('clock', 'Umumiy hajm', all + ' soat', '6 haftalik aralash ta’lim', { action: 'scroll-to', target: '#plan-body' })}
        ${stat('rubric', 'Nazorat', '3 tur', 'joriy · oraliq · yakuniy', { action: 'scroll-to', target: '.ctrl3' })}
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('chart')}Soatlar taqsimoti</h2></div>
        <div class="hbar">
          <i style="flex:${tot.l};background:#4338ca"><span>Ma’ruza ${tot.l}</span></i>
          <i style="flex:${tot.p};background:#0e7490"><span>Amaliy ${tot.p}</span></i>
          <i style="flex:${tot.i};background:#b45309"><span>Mustaqil ${tot.i}</span></i>
        </div>
        <div class="legend"><span><i style="background:#4338ca"></i>Ma’ruza ${Math.round(tot.l / all * 100)}%</span><span><i style="background:#0e7490"></i>Amaliy ${Math.round(tot.p / all * 100)}%</span><span><i style="background:#b45309"></i>Mustaqil ${Math.round(tot.i / all * 100)}%</span></div>
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('table')}Modul va mavzular jadvali</h2></div>
        <div class="filters">
          <label class="search">${ic('search')}<input id="s2-q" type="search" placeholder="Mavzu yoki nazorat shakli bo‘yicha qidirish" value="${esc(f.q)}" data-input="s2-q" aria-label="Qidirish"></label>
          <select id="s2-mod" data-change="s2-mod" aria-label="Modul"><option value="all">Barcha modullar</option>${D.modules.map(m => `<option value="${m.id}" ${f.mod === m.id ? 'selected' : ''}>${m.id}. ${esc(m.title)}</option>`).join('')}</select>
          <select id="s2-ctrl" data-change="s2-ctrl" aria-label="Nazorat turi"><option value="all">Barcha nazorat turlari</option>${['Joriy', 'Oraliq', 'Yakuniy'].map(c => `<option ${f.ctrl === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
        </div>
        <div class="scroll"><table class="tbl plan">
          <thead><tr><th class="c">№</th><th>Mavzu</th><th class="c">Ma’r.</th><th class="c">Amal.</th><th class="c">Must.</th><th class="c">Jami</th><th>Nazorat</th><th>Shakli</th></tr></thead>
          <tbody id="plan-body">${planRows()}</tbody>
        </table></div>
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('rubric')}Nazorat turlari va ulushi</h2></div>
        <div class="ctrl3">${D.control.map(c => `<div class="ctrl-card" style="--c:${c.color}"><div class="ctrl-top"><b>${c.type} nazorat</b><span>${c.weight}%</span></div><div class="bar thin"><i style="width:${c.weight}%"></i></div><p>${esc(c.text)}</p></div>`).join('')}</div>
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('checks')}Mini-tekshiruv</h2><span class="muted">Jadval asosida javob bering</span></div>
        <div class="mcheck">${D.s2check.map((c, i) => {
          const ans = p.s2.answers[i];
          const fb = checked && ans != null ? (ans === c.a ? `<p class="fb ok">${ic('checkCircle')}${esc(c.ok)}</p>` : `<p class="fb no">${ic('xCircle')}${esc(c.no)}</p>`) : '';
          return `<fieldset class="mq"><legend>${i + 1}. ${esc(c.q)}</legend><div class="mq-opts">${c.opts.map((o, j) => `<label class="opt-pill ${ans === j ? 'sel' : ''}"><input type="radio" name="s2q${i}" data-change="s2-ans" data-i="${i}" value="${j}" ${ans === j ? 'checked' : ''}>${esc(o)}</label>`).join('')}</div>${fb}</fieldset>`;
        }).join('')}</div>
        <div class="row"><button class="btn primary" data-action="s2-check">${ic('check')}Tekshirish</button>${p.s2.checked ? `<span class="pill ok">${ic('check')}Hammasi to‘g‘ri</span>` : ''}</div>
        <label class="ack ${p.s2.checked ? '' : 'disabled'}">
          <input type="checkbox" data-action="s2-ack" ${p.s2.ack ? 'checked' : ''} ${p.s2.checked ? '' : 'disabled'}>
          <span><b>O‘UR bilan tanishdim</b><em>${p.s2.checked ? 'Modullar, soatlar va nazorat turlarini tushundim.' : 'Avval mini-tekshiruvdan o‘ting.'}</em></span>
        </label>
      </section>
      ${reqEmbed()}
      ${taskCard('s2')}
      ${secWork('s2')}${completeCard('s2')}</div>`;
  }

  /* ---------------- 3-BO‘LIM ---------------- */
  function viewS3() {
    const p = prog();
    return `<div class="page">${secHero('s3')}
      ${topicsCard('s3', 'Ma’ruza mavzulari')}
      ${videoCard('s3')}
      <section class="card" id="slides-card">
        <div class="card-h"><h2>${ic('monitor')}Interaktiv taqdimot</h2><span class="muted" id="slides-seen">${p.s3.slides.length}/${D.slides.length} slayd ko‘rildi · ← → tugmalari ishlaydi</span></div>
        <div class="player ${ui.wide ? 'wide' : ''}" id="slide-player">
          <div class="slide-wrap"><div class="slide-stage" id="slide-stage">${slideHTML(ui.slide)}</div></div>
          <div class="pl-bar">
            <button class="icon-btn" data-action="slide-prev" aria-label="Oldingi slayd" ${ui.slide === 0 ? 'disabled' : ''} id="sl-prev">${ic('chevL')}</button>
            <span class="pl-count" id="sl-count">${ui.slide + 1} / ${D.slides.length}</span>
            <div class="pl-dots" id="sl-dots">${dotsHTML()}</div>
            <button class="icon-btn" data-action="slide-next" aria-label="Keyingi slayd" ${ui.slide === D.slides.length - 1 ? 'disabled' : ''} id="sl-next">${ic('chevR')}</button>
            <button class="icon-btn" data-action="slide-full" aria-label="To‘liq ekran" title="To‘liq ekran (Esc — chiqish)">${ic('maximize')}</button>
          </div>
        </div>
        <div class="thumbs" id="sl-thumbs">${thumbsHTML()}</div>
        <div class="row"><button class="btn ghost sm" data-action="print-doc" data-doc="slides">${ic('printer')}Slaydlarni chop etish / PDF</button><span class="muted small">${D.slides.length} slayd · ma’ruza matni yuqoridagi mavzularda (kalit tushunchalar, sxema, xulosa, nazorat savollari)</span></div>
      </section>
      ${taskCard('s3')}
      ${secWork('s3')}${completeCard('s3')}</div>`;
  }
  function slideHTML(i) {
    const s = D.slides[i];
    let body = '';
    if (s.layout === 'cover') body = `<div class="sl-cover"><p class="sl-k">${esc(s.kicker)}</p><h2>${esc(s.title)}</h2><p class="sl-sub">${esc(s.sub)}</p><p class="sl-note">${esc(s.note)}</p></div>`;
    else if (s.layout === 'bullets') body = `<p class="sl-k">${esc(s.kicker)}</p><h2>${esc(s.title)}</h2><ul class="sl-list">${s.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`;
    else if (s.layout === 'grid') body = `<p class="sl-k">${esc(s.kicker)}</p><h2>${esc(s.title)}</h2><div class="sl-grid n${s.items.length}">${s.items.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>`;
    else if (s.layout === 'flow') body = `<p class="sl-k">${esc(s.kicker)}</p><h2>${esc(s.title)}</h2><div class="sl-flow">${s.steps.map((x, j) => `<div class="fl"><span>${j + 1}</span><b>${esc(x)}</b></div>`).join('<i class="fl-ar">→</i>')}</div>`;
    return `<div class="slide l-${s.layout}"><div class="slide-in">${body}</div><span class="sl-pg">${i + 1}</span><span class="sl-brand">Smart ta’lim EO‘K</span></div>`;
  }
  function dotsHTML() { return D.slides.map((_, i) => `<i class="${i === ui.slide ? 'on' : ''} ${prog().s3.slides.includes(i) ? 'seen' : ''}"></i>`).join(''); }
  function thumbsHTML() {
    const seen = prog().s3.slides;
    return D.slides.map((s, i) => `<button class="thumb ${i === ui.slide ? 'on' : ''} ${seen.includes(i) ? 'seen' : ''}" data-action="slide-go" data-i="${i}" title="${esc(s.title)}"><span>${i + 1}</span><b>${esc(s.title)}</b>${seen.includes(i) ? ic('check') : ''}</button>`).join('');
  }
  function markSlideSeen(i, save) {
    const p = prog();
    if (!p.s3.slides.includes(i)) {
      p.s3.slides.push(i);
      if (save !== false) commit({ reqs: 's3' });
      else { ST.save(); updateSidebar(); refreshReqs('s3'); }
      if (p.s3.slides.length === D.slides.length) toast('Barcha 12 slayd ko‘rib chiqildi.', 'success');
    }
  }
  function goSlide(i) {
    i = Math.max(0, Math.min(D.slides.length - 1, i));
    ui.slide = i;
    const st = $('#slide-stage');
    if (!st) return;
    st.innerHTML = slideHTML(i);
    st.classList.remove('anim'); void st.offsetWidth; st.classList.add('anim');
    markSlideSeen(i);
    $('#sl-count').textContent = `${i + 1} / ${D.slides.length}`;
    $('#sl-dots').innerHTML = dotsHTML();
    $('#sl-thumbs').innerHTML = thumbsHTML();
    $('#sl-prev').disabled = i === 0;
    $('#sl-next').disabled = i === D.slides.length - 1;
    const seenEl = $('#slides-seen');
    if (seenEl) seenEl.textContent = `${prog().s3.slides.length}/${D.slides.length} slayd ko‘rildi · ← → tugmalari ishlaydi`;
    const th = $(`#sl-thumbs .thumb.on`);
    if (th && th.scrollIntoView) th.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }
  function exitWide() {
    ui.wide = false;
    document.body.classList.remove('wide-lock');
  }
  function toggleFull() {
    const el = $('#slide-player');
    if (!el) return;
    if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => toggleWide());
    } else toggleWide();
  }
  function toggleWide() {
    ui.wide = !ui.wide;
    const el = $('#slide-player');
    if (el) el.classList.toggle('wide', ui.wide);
    document.body.classList.toggle('wide-lock', ui.wide);
  }

  /* ---------------- 4-BO‘LIM ---------------- */
  function newQuiz() {
    const qs = questions().map((q, i) => ({ ...q, idx: i }));
    const order = shuffle(qs).map(q => {
      const opts = shuffle(q.o.map((t, j) => ({ t, ok: j === q.a })));
      return { q: q.q, p: q.p, e: q.e, opts };
    });
    return { stage: 'run', i: 0, items: order, picks: [], started: Date.now() };
  }
  function quizBox() {
    const p = prog(), Q = ui.quiz;
    const n = questions().length, need = passCount(n);
    if (!Q || Q.stage === 'intro') {
      const last = p.s4.history[p.s4.history.length - 1];
      return `<div class="quiz-intro">
        <div class="qi-art">${ic('checks')}</div>
        <div>
          <h3>Test banki: ${n} ta savol</h3>
          <p>Har savolda 4 variant. Javobdan so‘ng darhol izoh va tegishli tamoyil ko‘rsatiladi. O‘tish uchun kamida <b>${need} ta</b> to‘g‘ri javob (${PASS_PCT}%). Savollar va variantlar har urinishda aralashtiriladi.</p>
          <div class="qi-stats"><span>Urinishlar: <b>${p.s4.attempts}</b></span><span>Eng yaxshi: <b>${p.s4.attempts ? p.s4.best + '%' : '—'}</b></span>${last ? `<span>Oxirgi: <b>${last.score}/${last.total}</b></span>` : ''}</div>
          <button class="btn primary lg" data-action="quiz-start">${ic('playSolid')}${p.s4.attempts ? 'Qayta ishlash' : 'Testni boshlash'}</button>
        </div></div>`;
    }
    if (Q.stage === 'run') {
      const it = Q.items[Q.i], pick = Q.picks[Q.i];
      const answered = pick != null;
      const correct = answered && it.opts[pick].ok;
      const score = Q.picks.filter((pk, k) => pk != null && Q.items[k].opts[pk].ok).length;
      return `<div class="quiz-run">
        <div class="q-top"><span>Savol <b>${Q.i + 1}</b> / ${Q.items.length}</span><span class="pill soft">${esc(it.p)}</span><span>To‘g‘ri: <b>${score}</b></span></div>
        <div class="bar thin"><i style="width:${(Q.i + (answered ? 1 : 0)) / Q.items.length * 100}%"></i></div>
        <h3 class="q-text">${esc(it.q)}</h3>
        <div class="q-opts">${it.opts.map((o, j) => {
          let cls = '';
          if (answered) cls = o.ok ? 'right' : (j === pick ? 'wrong' : 'dim');
          return `<button class="q-opt ${cls}" data-action="quiz-pick" data-j="${j}" ${answered ? 'disabled' : ''}><span class="q-letter">${'ABCD'[j]}</span><span>${esc(o.t)}</span>${answered && o.ok ? ic('checkCircle') : answered && j === pick ? ic('xCircle') : ''}</button>`;
        }).join('')}</div>
        ${answered ? `<div class="q-fb ${correct ? 'ok' : 'no'}">
          <b>${ic(correct ? 'checkCircle' : 'xCircle')}${correct ? 'To‘g‘ri!' : 'Noto‘g‘ri.'}</b>
          <p>${esc(it.e)}</p>
          <p class="q-pr">Tayanch tamoyil: <b>${esc(it.p)}</b></p>
        </div>
        <div class="row end"><button class="btn primary" data-action="quiz-next">${Q.i === Q.items.length - 1 ? 'Natijani ko‘rish' : 'Keyingi savol'} ${ic('arrowR')}</button></div>` : `<p class="hint">Variantni tanlang — izoh darhol chiqadi.</p>`}
      </div>`;
    }
    // natija
    const total = Q.items.length, score = Q.score, pct = Math.round(score / total * 100), pass = pct >= PASS_PCT;
    return `<div class="quiz-res">
      <div class="res-top ${pass ? 'ok' : 'no'}">
        ${ring(pct, 132, `${score} / ${total}`)}
        <div>
          <h3>${pass ? 'Test muvaffaqiyatli topshirildi' : 'O‘tish bali hali yetmadi'}</h3>
          <p>${pass ? `Siz ${score} ta savolga to‘g‘ri javob berdingiz. Endi moslashtirish mashqini bajaring.` : `Kamida ${passCount(total)} ta to‘g‘ri javob kerak. Quyidagi izohlarni ko‘rib chiqing va qayta urining.`}</p>
          <div class="row"><button class="btn ${pass ? 'ghost' : 'primary'}" data-action="quiz-start">${ic('reset')}Qayta urinish</button>${pass ? '<button class="btn primary" data-action="scroll-match">Moslashtirish mashqiga ' + ic('chevD') + '</button>' : ''}</div>
        </div>
      </div>
      <details class="review" ${pass ? '' : 'open'}><summary>Javoblar tahlili (${total - score} ta xato)</summary>
        <ol>${Q.items.map((it, k) => {
          const pk = Q.picks[k], ok = it.opts[pk] && it.opts[pk].ok;
          return `<li class="${ok ? 'ok' : 'no'}"><b>${esc(it.q)}</b><span>Sizning javob: ${esc(it.opts[pk] ? it.opts[pk].t : '—')}</span>${ok ? '' : `<span>To‘g‘ri javob: ${esc(it.opts.find(o => o.ok).t)}</span><em>${esc(it.e)}</em>`}</li>`;
        }).join('')}</ol></details>
    </div>`;
  }
  function matchBox() {
    const p = prog(), m = p.s4.match, chk = ui.matchChecked || p.s4.matchDone;
    return D.matching.map(x => {
      const v = m[x.k] || '';
      const st = chk && v ? (v === x.a ? 'ok' : 'no') : '';
      return `<div class="mt ${st}">
        <p>${esc(x.s)}</p>
        <div class="mt-r">
          <select data-change="match" data-k="${x.k}" aria-label="Tamoyilni tanlang" ${p.s4.matchDone ? 'disabled' : ''}>
            <option value="">Tamoyilni tanlang…</option>${D.matchOptions.map(o => `<option ${v === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          </select>
          ${st === 'ok' ? `<span class="fb ok">${ic('checkCircle')}${esc(x.e)}</span>` : st === 'no' ? `<span class="fb no">${ic('xCircle')}Qayta o‘ylang: vaziyatda asosiy e’tibor nimaga qaratilgan?</span>` : ''}
        </div></div>`;
    }).join('');
  }
  function viewS4() {
    const p = prog();
    return `<div class="page">${secHero('s4')}
      ${topicsCard('s4')}
      ${videoCard('s4')}
      <section class="card"><div class="card-h"><h2>${ic('checks')}Test banki</h2><span class="muted">Formativ baholash · darhol izohli qayta aloqa</span></div>
        <div id="quiz-box">${quizBox()}</div></section>
      <section class="card" id="match-card"><div class="card-h"><h2>${ic('compass')}Mashq: tamoyilni vaziyatga moslang</h2><span class="muted">Kontekstual mashq · 5 vaziyat</span></div>
        <p class="muted">Har bir real ta’lim vaziyatida qaysi tamoyil yetakchi ekanini tanlang, so‘ng «Tekshirish»ni bosing.</p>
        <div class="match" id="match-box">${matchBox()}</div>
        <div class="row">${p.s4.matchDone ? `<span class="pill ok">${ic('check')}Mashq bajarildi: 5/5</span>` : `<button class="btn primary" data-action="match-check">${ic('check')}Tekshirish</button><button class="btn ghost" data-action="match-reset">${ic('reset')}Tozalash</button>`}</div>
      </section>
      ${practiceEmbed()}
      ${taskCard('s4')}
      ${secWork('s4')}${completeCard('s4')}</div>`;
  }
  function rerenderQuiz() {
    const b = $('#quiz-box');
    if (b) b.innerHTML = quizBox();
    refreshReqs('s4');
  }

  /* ---------------- 5-BO‘LIM: video simulyatori ---------------- */
  const V = D.video;
  function chapterAt(t) { let c = 0; V.chapters.forEach((ch, i) => { if (t >= ch.t) c = i; }); return c; }
  function chapterEnd(i) { return i < V.chapters.length - 1 ? V.chapters[i + 1].t : V.duration; }
  function sceneHTML(scene) {
    switch (scene) {
      case 'intro': return `<div class="sc sc-intro"><div class="sc-big">${ic('route')}</div><b>Adaptiv o‘quv trayektoriyasi</b><span>4 qadam: diagnostika · tarmoqlanish · qayta aloqa · analitika</span></div>`;
      case 'diag': return `<div class="sc sc-diag"><div class="sc-q"><i></i><i></i><i></i><i></i><i></i></div><div class="sc-arrow">→</div><div class="sc-lv"><span>Boshlang‘ich</span><span>O‘rta</span><span>Ilg‘or</span></div></div>`;
      case 'branch': return `<div class="sc sc-branch"><span class="node">Test</span><div class="br"><span class="node a">Qo‘shimcha misollar</span><span class="node b">Asosiy modul</span><span class="node c">Amaliy keys</span></div><span class="node end">Modul nazorati</span></div>`;
      case 'feedback': return `<div class="sc sc-fb"><div class="bub q">Javob: B</div><div class="bub ok">To‘g‘ri! Sabab: signalizatsiya muhim ma’lumotni ajratadi.</div><div class="bub no">Xato bo‘lsa → 3-mikromodulga qaytish</div></div>`;
      case 'analytics': return `<div class="sc sc-an"><div class="cols">${[82, 64, 45, 91, 70, 38].map(v => `<i style="height:${v}%"><span>${v}</span></i>`).join('')}</div><span>Talabalar progressi, % · 38% — erta yordam signali</span></div>`;
      default: return `<div class="sc sc-sum"><div class="chain"><span>Diagnostika</span>→<span>Tarmoqlanish</span>→<span>Qayta aloqa</span>→<span>Analitika</span></div><b>Endi o‘z kursingiz uchun zanjir chizing</b></div>`;
    }
  }
  function viewS5() {
    const p = prog();
    ui.vid.t = Math.min(p.s5.pos || 0, V.duration);
    const ch = chapterAt(ui.vid.t);
    const P = D.platforms;
    return `<div class="page">${secHero('s5')}
      ${topicsCard('s5')}
      ${videoCard('s5')}
      <section class="card">
        <div class="card-h"><h2>${ic('play')}Interaktiv video-dars: ${esc(V.title)}</h2><span class="muted">Simulyatsiya pleyeri · ${mmss(V.duration)}</span></div>
        <div class="vid-grid">
          <div class="vplayer" id="vplayer">
            <div class="v-screen">
              <div class="v-scene" id="v-scene">${sceneHTML(V.chapters[ch].scene)}</div>
              <div class="v-chap" id="v-chap">${ch + 1}-bob · ${esc(V.chapters[ch].title)}</div>
              <div class="v-sub" id="v-sub"></div>
              <button class="v-big" data-action="vid-play" id="v-big" aria-label="Ijro etish">${ic('playSolid')}</button>
            </div>
            <div class="v-track" data-action="vid-bar" id="v-track" title="Vaqtga o‘tish">
              <div class="v-watched" id="v-watched"></div>
              <div class="v-fill" id="v-fill"></div>
              ${V.chapters.map(c => `<span class="v-mark" style="left:${c.t / V.duration * 100}%"></span>`).join('')}
            </div>
            <div class="v-ctrl">
              <button class="icon-btn" data-action="vid-back" aria-label="10 soniya orqaga">${ic('rewind')}</button>
              <button class="icon-btn pri" data-action="vid-play" id="v-play" aria-label="Ijro / pauza">${ic('playSolid')}</button>
              <button class="icon-btn" data-action="vid-fwd" aria-label="10 soniya oldinga">${ic('forward')}</button>
              <span class="v-time" id="v-time">00:00 / ${mmss(V.duration)}</span>
              <span class="v-sp">${[1, 2, 4].map(s => `<button class="${ui.vid.speed === s ? 'on' : ''}" data-action="vid-speed" data-s="${s}">${s}×</button>`).join('')}</span>
              <span class="v-pct" id="v-pct"></span>
            </div>
          </div>
          <aside class="v-notes">
            <h3>Boblar va konspekt</h3>
            <ol id="v-chapters">${V.chapters.map((c, i) => `<li><button class="v-ch ${i === ch ? 'on' : ''}" data-action="vid-chapter" data-i="${i}"><span class="v-ch-t">${mmss(c.t)}</span><span><b>${esc(c.title)}</b><em>${esc(c.note)}</em></span><i class="v-ch-st" data-ch="${i}"></i></button></li>`).join('')}</ol>
          </aside>
        </div>
        <p class="hint">${ic('info')}Ko‘rilgan vaqt faqat ijro paytida hisoblanadi; oldinga o‘tkazib yuborilgan qismlar hisobga olinmaydi. Ko‘rgazma uchun 2× va 4× tezlik bor.</p>
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('monitor')}LMS / EO‘K platformasini tanlash</h2></div>
        <div class="scroll"><table class="tbl plat">
          <thead><tr><th>Mezon</th>${P.rows.map(r => `<th class="${r.id === 'moodle' ? 'pick' : ''}">${esc(r.name)}${r.id === 'moodle' ? ' <span class="pill ok sm">tanlov</span>' : ''}</th>`).join('')}</tr></thead>
          <tbody>${P.criteria.map((c, i) => `<tr><td><b>${esc(c)}</b></td>${P.rows.map(r => `<td class="${r.id === 'moodle' ? 'pick' : ''}">${esc(r.vals[i])}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>
        <h3 class="sub-h">${esc(P.choice.title)}</h3>
        <div class="two">
          <div class="just"><h4>${ic('monitor')}Texnik asoslash</h4><ul class="ticks">${P.choice.tech.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
          <div class="just"><h4>${ic('grad')}Pedagogik asoslash</h4><ul class="ticks">${P.choice.ped.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
        </div>
        <div class="callout indigo"><b>Joylashtirish sxemasi.</b> Kurs tuzilmasi, guruhlar va jurnal Moodle’da; ushbu interaktiv prototip esa kurs ichiga HTML/SCORM paket sifatida joylanadi va natijalarni LMS’ga uzatadi.</div>
        <label class="ack"><input type="checkbox" data-action="s5-ack" ${p.s5.ack ? 'checked' : ''}><span><b>Platforma tanlovi va asoslanishi bilan tanishdim</b><em>Texnik va pedagogik mezonlarni tushundim.</em></span></label>
      </section>
      ${mediaEmbed()}
      ${taskCard('s5')}
      ${secWork('s5')}${completeCard('s5')}</div>`;
  }
  function updatePlayer() {
    const p = prog(), t = ui.vid.t;
    const fill = $('#v-fill');
    if (!fill) return;
    fill.style.width = (t / V.duration * 100) + '%';
    $('#v-time').textContent = `${mmss(t)} / ${mmss(V.duration)}`;
    const wp = watchPct(p);
    $('#v-pct').innerHTML = `${ic('eye')}${wp}% ko‘rildi`;
    $('#v-watched').style.background = watchedGradient(p.s5.watched);
    const ch = chapterAt(t), c = V.chapters[ch];
    const chEl = $('#v-chap');
    if (chEl.dataset.ch !== String(ch)) {
      chEl.dataset.ch = String(ch);
      chEl.textContent = `${ch + 1}-bob · ${c.title}`;
      $('#v-scene').innerHTML = sceneHTML(c.scene);
      $$('#v-chapters .v-ch').forEach((b, i) => b.classList.toggle('on', i === ch));
    }
    const span = chapterEnd(ch) - c.t;
    const si = Math.min(c.subs.length - 1, Math.floor((t - c.t) / (span / c.subs.length)));
    $('#v-sub').textContent = ui.vid.playing || t > 0 ? c.subs[Math.max(0, si)] : '';
    const playIc = ui.vid.playing ? ic('pause') : ic('playSolid');
    $('#v-play').innerHTML = playIc;
    $('#v-big').classList.toggle('hide', ui.vid.playing);
    // bob statuslari
    const set = new Set(p.s5.watched);
    $$('#v-chapters .v-ch-st').forEach(el => {
      const i = Number(el.dataset.ch), a = V.chapters[i].t, b = chapterEnd(i);
      let n = 0; for (let s = a; s < b; s++) if (set.has(s)) n++;
      const pc = Math.round(n / (b - a) * 100);
      el.textContent = pc >= 90 ? '✓' : pc ? pc + '%' : '';
      el.classList.toggle('ok', pc >= 90);
    });
  }
  function watchedGradient(arr) {
    const set = new Set(arr), segs = [];
    let start = null;
    for (let s = 0; s <= V.duration; s++) {
      const on = set.has(s);
      if (on && start === null) start = s;
      if (!on && start !== null) { segs.push([start, s]); start = null; }
    }
    if (!segs.length) return 'transparent';
    const parts = [];
    segs.forEach(([a, b]) => {
      const pa = a / V.duration * 100, pb = b / V.duration * 100;
      parts.push(`transparent ${pa}%`, `var(--amber-soft) ${pa}%`, `var(--amber-soft) ${pb}%`, `transparent ${pb}%`);
    });
    return `linear-gradient(90deg, ${parts.join(',')})`;
  }
  function playVideo() {
    if (ui.vid.playing) return stopVideo(true);
    if (ui.vid.t >= V.duration) ui.vid.t = 0;
    ui.vid.playing = true;
    const p = prog();
    let lastWp = watchPct(p);
    ui.vid.timer = setInterval(() => {
      const prev = ui.vid.t;
      ui.vid.t = Math.min(V.duration, ui.vid.t + 0.25 * ui.vid.speed);
      const upto = Math.min(V.duration, Math.floor(ui.vid.t));
      for (let s = Math.floor(prev); s < upto; s++) {
        if (!p.s5.watched.includes(s)) p.s5.watched.push(s);
      }
      p.s5.pos = ui.vid.t;
      updatePlayer();
      const wp = watchPct(p);
      if (wp !== lastWp) {
        lastWp = wp;
        if (wp % 5 === 0 || wp >= 90) { ST.save(); updateSidebar(); refreshReqs('s5'); }
        if (wp === 90) toast('Video-darsning 90% qismi ko‘rildi.', 'success');
      }
      if (ui.vid.t >= V.duration) stopVideo(true);
    }, 250);
    updatePlayer();
  }
  function stopVideo(save) {
    if (ui.vid.timer) clearInterval(ui.vid.timer);
    ui.vid.timer = null;
    const was = ui.vid.playing;
    ui.vid.playing = false;
    if (was && save && S.session) { ST.save(); updateSidebar(); refreshReqs('s5'); updatePlayer(); }
  }
  function seekVideo(t) {
    ui.vid.t = Math.max(0, Math.min(V.duration, t));
    prog().s5.pos = ui.vid.t;
    updatePlayer();
  }

  /* ---------------- 6-BO‘LIM ---------------- */
  function fileName(u) {
    const clean = s => String(s || '').normalize('NFKD').replace(/[‘’ʻʼ'`]/g, '').replace(/[^A-Za-z0-9\-]+/g, '_').replace(/^_+|_+$/g, '');
    const parts = (u.name || '').trim().split(/\s+/);
    return `Mustaqil_ish_${clean(parts[0]) || 'Familiya'}_${clean(u.group) || 'Guruh'}.pdf`;
  }
  function viewS6() {
    const p = prog(), u = cur();
    const total = D.defense.reduce((a, x) => a + x.t, 0);
    const sel = ui.defSel == null ? 0 : ui.defSel;
    const self = p.s6.self || {};
    const selfTotal = D.rubric.reduce((a, c) => a + (Number(self[c.id]) || 0), 0);
    let acc = 0;
    return `<div class="page">${secHero('s6')}
      ${topicsCard('s6')}
      ${videoCard('s6')}
      <section class="card">
        <div class="card-h"><h2>${ic('monitor')}Himoya ssenariysi: 10 slayd</h2><span class="muted">Jami ${mmss(total)} · ${p.s6.plan.length}/${D.defense.length} ko‘rildi</span></div>
        <div class="tl">${D.defense.map((d, i) => `<button class="tl-seg ${i === sel ? 'on' : ''} ${p.s6.plan.includes(i) ? 'seen' : ''}" style="flex:${d.t}" data-action="def-sel" data-i="${i}" title="${esc(d.title)}"><span>${i + 1}</span></button>`).join('')}</div>
        <div class="tl-scale"><span>0:00</span><span>${mmss(total / 2)}</span><span>${mmss(total)}</span></div>
        <div class="def-grid">
          <ol class="def-list">${D.defense.map((d, i) => { const from = acc; acc += d.t; return `<li><button class="def-it ${i === sel ? 'on' : ''}" data-action="def-sel" data-i="${i}"><span class="def-n">${p.s6.plan.includes(i) ? ic('check') : i + 1}</span><span class="def-t">${esc(d.title)}</span><span class="def-time">${mmss(from)}–${mmss(acc)}</span></button></li>`; }).join('')}</ol>
          <div class="def-detail"><span class="pill soft">${sel + 1}-slayd · ${d0(D.defense[sel].t)}</span><h3>${esc(D.defense[sel].title)}</h3><p>${esc(D.defense[sel].thesis)}</p>
            <div class="row"><button class="btn ghost sm" data-action="def-sel" data-i="${Math.max(0, sel - 1)}" ${sel === 0 ? 'disabled' : ''}>${ic('chevL')}Oldingi</button><button class="btn primary sm" data-action="def-sel" data-i="${Math.min(D.defense.length - 1, sel + 1)}" ${sel === D.defense.length - 1 ? 'disabled' : ''}>Keyingi ${ic('chevR')}</button></div></div>
        </div>
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('file')}Hisobot hujjati shakli</h2></div>
        <div class="two">
          <div><h4 class="h4">Tuzilma</h4><ol class="rep">${D.report.structure.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
          <div><h4 class="h4">Rasmiylashtirish</h4><dl class="passport one">${D.report.format.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
            <div class="fname"><span>Sizning fayl nomingiz</span><code id="fname">${esc(fileName(u))}</code><button class="btn ghost sm" data-action="copy-fname">${ic('copy')}Nusxalash</button></div>
            <p class="hint">Fayl nomi ism-familiyangizning birinchi so‘zi (familiya) va guruhingizdan avtomatik tuzildi.</p></div>
        </div>
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('rubric')}O‘z-o‘zini baholash: rubrika</h2><span class="muted">Joriy natija: <b id="self-total">${gradePct(selfTotal)}</b></span></div>
        <div class="rub">${D.rubric.map(c => `<div class="rub-row">
          <div class="rub-l"><b>${esc(c.title)}</b><span>${esc(c.levels[0])}</span></div>
          <div class="rub-r"><input type="range" min="0" max="${c.max}" step="0.5" value="${Number(self[c.id]) || 0}" data-input="self" data-c="${c.id}" aria-label="${esc(c.title)}"><output id="out-${c.id}">${fmtPts(Number(self[c.id]) || 0)} / ${c.max}</output></div></div>`).join('')}</div>
        <div class="row"><button class="btn primary" data-action="self-save">${ic('save')}Baholashni saqlash</button>${p.s6.selfSavedAt ? `<span class="pill ok">${ic('check')}Saqlangan · ${fmtDate(p.s6.selfSavedAt)}</span>` : ''}</div>
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('checks')}Yakuniy topshiriq kartochkasi</h2><span class="muted">Topshirishdan oldingi tekshiruv</span></div>
        <div class="checklist">${D.checklist.map((x, i) => `<label class="ck ${p.s6.checklist.includes(i) ? 'on' : ''}"><input type="checkbox" data-action="s6-check" data-i="${i}" ${p.s6.checklist.includes(i) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>
      </section>
      ${reportEmbed()}
      ${taskCard('s6')}
      ${secWork('s6')}${completeCard('s6')}</div>`;
  }
  function d0(t) { return t >= 60 ? `${Math.floor(t / 60)} daq${t % 60 ? ' ' + (t % 60) + ' s' : ''}` : `${t} s`; }
  /* ==========================================================
     LOYIHA HUJJATLARI — alohida menyu bandlari emas, kurs bo‘limlari ichida:
       Boshqaruv paneli — kurs pasporti (konseptual asos, TN 1–8) va kurs dasturi (O‘UR);
       1-bo‘lim — O‘UR (100 soat); 2-bo‘lim — talablar xaritasi; 3-bo‘lim — ma’ruza va 12 slayd;
       4-bo‘lim — mashq testi; 5-bo‘lim — multimedia va platforma; 6-bo‘lim — hisobot va himoya.
     ========================================================== */
  const TR = window.EOK_DOCS || { reqs: [], passport: { rows: [], tasks: [], audience: [], outcomes: [], sources: [] }, platform: { why: [], arch: [] }, report: {} };
  const planTot = rows => rows.reduce((a, r) => ({ l: a.l + r.lec, p: a.p + r.pr, i: a.i + r.ind }), { l: 0, p: 0, i: 0 });
  const planAll = () => { const t = planTot(D.plan); return t.l + t.p + t.i; };
  /* Yig‘iladigan blok: sarlavha doim ko‘rinadi, mazmun bosilganda ochiladi */
  const foldCard = (id, icn, title, sub, body, open) => `<section class="card fold-card" id="${id}"><details ${open ? 'open' : ''}>
      <summary><span class="fold-ic">${ic(icn)}</span><span class="fold-t"><b>${title}</b><em>${sub}</em></span><span class="fold-chev">${ic('chevD')}</span></summary>
      <div class="fold-body">${body}</div></details></section>`;

  /* Kurs pasporti: konseptual asos, maqsad, vazifalar, auditoriya, TN 1–8, manbalar (Boshqaruv paneli) */
  function aboutEmbed() {
    const P = TR.passport;
    return foldCard('course-about', 'compass', 'Kurs haqida: pasport va konseptual asos', 'fan va mavzu · maqsad · auditoriya · TN 1–8 · manbalar', `
      <div class="two">
        <div><h4 class="h4">Kurs pasporti</h4><dl class="tr-dl">${P.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
        <div><h4 class="h4">Konsepsiya</h4><p>${esc(P.concept)}</p>
          <div class="callout indigo"><b>Maqsad.</b> ${esc(P.goal)}</div>
          <h4 class="h4">Vazifalar</h4><ol class="tr-ol">${P.tasks.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>
      </div>
      <h4 class="h4">Maqsadli auditoriya</h4>
      <dl class="tr-dl cols">${P.audience.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <h4 class="h4">Kutiladigan o‘quv natijalari (TN 1–8)</h4>
      <div class="scroll"><table class="tbl tn-tbl"><thead><tr><th>Kod</th><th>O‘quv natijasi (talaba …)</th><th>Blum darajasi</th><th>EO‘K elementi</th><th>Baholash mezoni</th></tr></thead>
        <tbody>${P.outcomes.map(o => `<tr><td><b>${esc(o.code)}</b></td><td>${esc(o.text)}</td><td><span class="pill soft">${esc(o.bloom)}</span></td><td>${esc(o.el)}</td><td>${esc(o.assess)}</td></tr>`).join('')}</tbody></table></div>
      <h4 class="h4">Asosiy ilmiy-metodik manbalar</h4>
      <ol class="tr-refs">${P.sources.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`);
  }

  function ourModulesTable() {
    const T0 = planTot(D.plan);
    return `<table class="tbl our-tbl"><thead><tr><th>Modul (qadam)</th><th class="c">Mavzu</th><th class="c">Ma’ruza</th><th class="c">Amaliy</th><th class="c">Mustaqil</th><th class="c">Jami soat</th><th>TN</th></tr></thead><tbody>
      ${D.modules.map(m => { const rows = D.plan.filter(r => r.m === m.id), t = planTot(rows); return `<tr><td><b>${m.id}.</b> ${esc(m.title)}</td><td class="c num">${rows.length}</td><td class="c num">${t.l}</td><td class="c num">${t.p}</td><td class="c num">${t.i}</td><td class="c num b">${t.l + t.p + t.i}</td><td>${esc((m.tn || []).join(', '))}</td></tr>`; }).join('')}
      <tr class="tot"><td>Jami</td><td class="c num">${D.plan.length}</td><td class="c num">${T0.l}</td><td class="c num">${T0.p}</td><td class="c num">${T0.i}</td><td class="c num b">${T0.l + T0.p + T0.i}</td><td></td></tr></tbody></table>`;
  }
  function ourTopicsTable() {
    let cm = '';
    const T0 = planTot(D.plan);
    return `<table class="tbl plan"><thead><tr><th class="c">№</th><th>Mavzu</th><th class="c">Ma’r.</th><th class="c">Amal.</th><th class="c">Must.</th><th class="c">Jami</th><th>Nazorat</th><th>Shakli</th></tr></thead><tbody>
      ${D.plan.map(r => { const mod = D.modules.find(m => m.id === r.m) || { title: '' }; const head = r.m !== cm ? `<tr class="mod-row"><td colspan="8">${r.m}. ${esc(mod.title)}</td></tr>` : ''; cm = r.m;
        return head + `<tr><td class="c">${r.n}</td><td>${esc(r.topic)}</td><td class="c num">${r.lec}</td><td class="c num">${r.pr}</td><td class="c num">${r.ind}</td><td class="c num b">${r.lec + r.pr + r.ind}</td><td><span class="ctl ${r.ctrl.toLowerCase()}">${esc(r.ctrl)}</span></td><td>${esc(r.form)}</td></tr>`; }).join('')}
      <tr class="tot"><td></td><td>Jami</td><td class="c num">${T0.l}</td><td class="c num">${T0.p}</td><td class="c num">${T0.i}</td><td class="c num b">${T0.l + T0.p + T0.i}</td><td colspan="2"></td></tr></tbody></table>`;
  }
  /* O‘quv-metodik reja. full=false — Boshqaruv panelidagi qisqa «kurs dasturi» ko‘rinishi */
  function ourEmbed(full) {
    const T0 = planTot(D.plan), all = planAll();
    const bar = `<div class="hbar"><i style="flex:${T0.l};background:#4338ca"><span>Ma’ruza ${T0.l}</span></i><i style="flex:${T0.p};background:#0e7490"><span>Amaliy ${T0.p}</span></i><i style="flex:${T0.i};background:#b45309"><span>Mustaqil ${T0.i}</span></i></div>`;
    const actions = `<div class="row"><button class="btn ghost sm" data-action="print-doc" data-doc="our">${ic('printer')}Chop etish / PDF</button>${full ? '' : `<button class="btn ghost sm" data-action="go" data-to="s1">${ic('arrowR')}To‘liq reja — 1-bo‘limda</button>`}</div>`;
    if (!full) return foldCard('course-plan', 'table', `Kurs dasturi: O‘quv-metodik reja (O‘UR · ${all} soat)`, `${D.modules.length} modul · ${D.plan.length} mavzu · ${T0.l} ma’ruza · ${T0.p} amaliy · ${T0.i} mustaqil`,
      `${bar}<div class="scroll">${ourModulesTable()}</div>${actions}`);
    return foldCard('s1-our', 'table', `O‘quv-metodik reja (O‘UR · ${all} soat)`, `${D.modules.length} modul · ${D.plan.length} mavzu · nazorat turlari`, `
      ${bar}
      <h4 class="h4">Modullar kesimida</h4><div class="scroll">${ourModulesTable()}</div>
      <h4 class="h4">Mavzular kesimida (tematik reja)</h4><div class="scroll">${ourTopicsTable()}</div>
      <h4 class="h4">Nazorat turlari va ulushi</h4>
      <div class="ctrl3">${D.control.map(c => `<div class="ctrl-card" style="--c:${c.color}"><div class="ctrl-top"><b>${c.type} nazorat</b><span>${c.weight}%</span></div><div class="bar thin"><i style="width:${c.weight}%"></i></div><p>${esc(c.text)}</p></div>`).join('')}</div>
      ${actions}`, true);
  }

  /* Talablar xaritasi (2-bo‘lim): 6 talab va ularning kursdagi joyi */
  function reqEmbed() {
    const secName = to => to === 'dashboard' ? 'Boshqaruv paneli' : to === 'final' ? 'Yakuniy sinov' : ((secById(to) || {}).short || to);
    return foldCard('req-map', 'flag', 'Talablar xaritasi: innovatsion EO‘K uchun 6 talab', 'har bir talab kursning qaysi bo‘limida bajarilgani', `
      <div class="req-grid">${TR.reqs.map(r => `<article class="req-card">
        <div class="req-top"><span class="req-n">${r.n}</span><span class="pill soft">${esc(secName(r.route))}</span></div>
        <h3>${ic(r.icon)}${esc(r.title)}</h3>
        <p>${esc(r.what)}</p>
        <div class="row"><button class="btn ghost sm" data-action="go" data-to="${r.route}">${ic('arrowR')}${esc(secName(r.route))}</button></div>
      </article>`).join('')}</div>`, true);
  }

  /* Bo‘lim testi: mavzular o‘qilgach ochiladi; natija saqlanadi, o‘tish bali PASS_PCT */
  function stestCard(id) {
    const qs = stQs(id);
    if (!qs.length) return '';
    const p = prog(), st = stSt(p, id), n = topicsOf(id).length, r = topicsRead(p, id), ready = r >= n || st.attempts > 0;
    const pass = st.best >= PASS_PCT, need = passCount(qs.length);
    const R = ui.stest && ui.stest.sec === id ? ui.stest : null;
    const badge = st.attempts ? `<span class="st-badge ${pass ? 'ok' : 'no'}">${ic(pass ? 'checkCircle' : 'alert')}${pass ? 'Topshirildi' : 'Hali o‘tilmagan'} · ${st.best}%</span>` : `<span class="st-badge">${ic('clock')}Hali ishlanmagan</span>`;
    let body;
    if (!ready) body = `<div class="gate-note">${ic('lock')}<span>Bo‘lim testi barcha mavzular o‘qilgach ochiladi — hozir ${r}/${n} mavzu o‘qilgan.</span></div>`;
    else if (R && R.done) {
      const score = R.items.filter((it, k) => it.opts[R.picks[k]] && it.opts[R.picks[k]].ok).length, pct = Math.round(score / R.items.length * 100), ok = pct >= PASS_PCT;
      body = `<div class="prac-res ${ok ? 'pass' : 'fail'}">
          <div>${ring(pct, 120, `${score} / ${R.items.length}`)}</div>
          <div><h3>${ok ? 'Bo‘lim testi topshirildi!' : 'O‘tish bali yetmadi'}</h3>
            <p>${score} / ${R.items.length} to‘g‘ri javob (${pct}%). O‘tish bali — <b>${PASS_PCT}%</b> (kamida ${need} ta to‘g‘ri javob).</p>
            <div class="row"><button class="btn ${ok ? 'ghost' : 'primary'}" data-action="stest-new" data-s="${id}">${ic('reset')}Testni qayta ishlash</button></div></div>
        </div>
        <ol class="prac-review no-tr">${R.items.map((it, k) => { const pk = R.picks[k], good = it.opts[pk] && it.opts[pk].ok, right = it.opts.find(o => o.ok); return `<li class="${good ? 'ok' : 'no'}"><b>${esc(it.q)}</b>
          <span>${ic(good ? 'checkCircle' : 'xCircle')}${esc(it.opts[pk] ? it.opts[pk].t : '—')}</span>${good ? '' : `<span class="ra">${ic('check')}${esc(right.t)}</span>`}${it.e ? `<em>${esc(it.e)}</em>` : ''}</li>`; }).join('')}</ol>`;
    } else {
      const items = qs.map((q, k) => ({ q: q.q, e: q.e || '', opts: seeded(q.o.map((t, j) => ({ t, ok: j === q.a })), id + k + ':' + st.attempts) }));
      body = `<p class="muted">${qs.length} ta savol · o‘tish bali <b>${PASS_PCT}%</b> (kamida ${need} ta to‘g‘ri javob). Natija saqlanadi, testni qayta ishlash mumkin.</p>
        <form data-form="stest" data-s="${id}" class="prac-list" novalidate>
          ${items.map((it, k) => `<fieldset class="prac-q"><legend><span class="prac-n">${k + 1}</span><span class="no-tr">${esc(it.q)}</span></legend>
            <div class="prac-opts">${it.opts.map((o, j) => `<label class="prac-opt"><input type="radio" name="q${k}" value="${j}" data-change="opt-sel"><span class="no-tr">${esc(o.t)}</span></label>`).join('')}</div></fieldset>`).join('')}
          <div class="row end"><button type="submit" class="btn primary">${ic('flag')}Testni topshirish</button></div>
        </form>`;
      ui.stestDraft = ui.stestDraft || {}; ui.stestDraft[id] = items;
    }
    return `<section class="card st-card" id="stest-${id}">
      <div class="card-h"><h2>${ic('checks')}Bo‘lim testi</h2>${badge}</div>
      ${body}
    </section>`;
  }

  /* 10 ta amaliy topshiriq: yozma javob, to‘g‘ri variantni tanlash yoki qadamlarni belgilash; javoblar saqlanadi */
  function ptCard(id) {
    const list = ptList(id);
    if (!list.length) return '';
    const p = prog(), st = (p.prac || {})[id] || {}, n = list.length, d = ptDone(p, id);
    const firstOpen = (list.find(t => !(st[t.id] && st[t.id].done)) || {}).id;
    const openId = ui.ptOpen && ui.ptOpen.sec === id ? ui.ptOpen.t : firstOpen;
    const KIND = { text: ['edit', 'Yozma javob'], choice: ['checks', 'Tanlash'], steps: ['route', 'Bosqichma-bosqich'] };
    const items = list.map((t, k) => {
      const s = st[t.id] || {}, ok = !!s.done, msg = ui.ptMsg && ui.ptMsg.sec === id && ui.ptMsg.t === t.id ? ui.ptMsg : null;
      let form;
      if (t.k === 'text') form = `<textarea name="ans" rows="4" maxlength="2000" placeholder="${esc(t.ph || 'Javobingizni yozing…')}" aria-label="${esc(t.t)}: javob">${esc(s.ans || '')}</textarea>
          <div class="row between"><span class="hint">Kamida ${t.min || 40} belgi · javob saqlanadi</span><button type="submit" class="btn primary sm">${ic('check')}${ok ? 'Javobni yangilash' : 'Saqlash va bajarildi'}</button></div>`;
      else if (t.k === 'choice') { const opts = seeded(t.o.map((x, j) => ({ x, j })), id + t.id); form = `<div class="prac-opts">${opts.map(o => `<label class="prac-opt ${s.ans === o.j ? 'sel' : ''} ${ok && o.j === t.a ? 'right' : ''}"><input type="radio" name="ans" value="${o.j}" data-change="opt-sel" ${s.ans === o.j ? 'checked' : ''}><span class="no-tr">${esc(o.x)}</span></label>`).join('')}</div>
          ${ok && t.e ? `<p class="pt-exp no-tr">${ic('info')}<span>${esc(t.e)}</span></p>` : ''}
          <div class="row end"><button type="submit" class="btn primary sm">${ic('check')}Tekshirish</button></div>`; }
      else { const ch = Array.isArray(s.ans) ? s.ans : []; form = `<div class="pt-steps">${t.s.map((x, j) => `<label class="pt-step ${ch.includes(j) ? 'on' : ''}"><input type="checkbox" name="st" value="${j}" data-change="pt-step" ${ch.includes(j) ? 'checked' : ''}><span class="pt-sn">${j + 1}</span><span class="no-tr">${esc(x)}</span></label>`).join('')}</div>
          <div class="row between"><span class="hint">Barcha ${t.s.length} ta qadamni bajarib belgilang</span><button type="submit" class="btn primary sm">${ic('check')}Saqlash</button></div>`; }
      return `<li class="pt-item ${ok ? 'done' : ''}"><details ${t.id === openId ? 'open' : ''}>
        <summary><span class="pt-n">${ok ? ic('check') : k + 1}</span><span class="pt-t no-tr">${esc(t.t)}</span><span class="pt-kind">${ic(KIND[t.k][0])}${KIND[t.k][1]}</span><span class="pt-st">${ok ? 'Bajarildi' : 'Bajarilmagan'}</span></summary>
        <form class="pt-body" data-form="ptask" data-s="${id}" data-t="${t.id}" novalidate>
          <p class="pt-d no-tr">${esc(t.d)}</p>
          ${form}
          ${msg ? `<div class="pt-msg ${msg.type}" role="status">${ic(msg.type === 'ok' ? 'checkCircle' : 'alert')}<span>${esc(msg.text)}</span></div>` : ''}
        </form></details></li>`;
    }).join('');
    return `<section class="card pt-card" id="pt-${id}">
      <div class="card-h"><h2>${ic('edit')}Amaliy topshiriqlar</h2><span class="pt-count ${d >= n ? 'full' : ''}"><b>${d} / ${n}</b> bajarildi</span></div>
      <div class="pt-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${d}" aria-label="Amaliy topshiriqlar"><i style="width:${Math.round(d / n * 100)}%"></i></div>
      <p class="muted">${d >= n ? `Barcha ${n} ta amaliy topshiriq bajarildi.` : `Har bir topshiriqni bajaring: javob yozing, to‘g‘ri variantni tanlang yoki qadamlarni belgilang. Qolgan: ${n - d} ta.`}</p>
      <ol class="pt-list">${items}</ol>
    </section>`;
  }
  const secWork = id => ptCard(id) + stestCard(id);

  /* Mashq testi (4-bo‘lim): 10 ta savol, 60% o‘tish bali, xatolar tahlili (progressga ta’sir qilmaydi) */
  function practiceNew() {
    const pool = questions().concat(finalQs()).filter(q => q && Array.isArray(q.o) && q.o.length > 1);
    const pick = shuffle(pool).slice(0, Math.min(10, pool.length));
    ui.prac = { items: pick.map(q => ({ q: q.q, opts: shuffle(q.o.map((t, j) => ({ t, ok: j === q.a }))), e: q.e || '', p: q.p || '' })), picks: {}, done: false };
  }
  function practiceEmbed() {
    if (!ui.prac) practiceNew();
    const P = ui.prac, n = P.items.length, answered = Object.keys(P.picks).length;
    const lead = `<p class="muted">Test bankidan (${questions().length} + ${finalQs().length} = ${questions().length + finalQs().length} ta izohli savol) har safar tasodifiy <b>${n} ta</b> savol tanlanadi. O‘tish bali — <b>${PASS_PCT}%</b>. Natija hisoblanadi va har bir xato izoh bilan tahlil qilinadi. Mashq testi progressga ta’sir qilmaydi.</p>`;
    let body;
    if (!P.done) body = `${lead}<p class="muted" id="prac-count">${answered} / ${n} javob berildi</p>
        <form data-form="practice" class="prac-list" novalidate>
          ${P.items.map((it, k) => `<fieldset class="prac-q"><legend><span class="prac-n">${k + 1}</span><span>${esc(it.q)}</span></legend>
            <div class="prac-opts">${it.opts.map((o, j) => `<label class="prac-opt ${P.picks[k] === j ? 'sel' : ''}"><input type="radio" name="pq${k}" value="${j}" data-change="prac-pick" data-k="${k}" ${P.picks[k] === j ? 'checked' : ''}><span class="q-letter">${'ABCDEF'[j]}</span><span>${esc(o.t)}</span></label>`).join('')}</div></fieldset>`).join('')}
          <div class="row between"><button type="button" class="btn ghost" data-action="prac-new">${ic('reset')}Boshqa savollar</button><button type="submit" class="btn primary">${ic('flag')}Natijani hisoblash</button></div>
        </form>`;
    else {
      const score = P.items.filter((it, k) => it.opts[P.picks[k]] && it.opts[P.picks[k]].ok).length, pct = Math.round(score / n * 100), pass = pct >= PASS_PCT;
      body = `<div class="prac-res ${pass ? 'pass' : 'fail'}">
          <div>${ring(pct, 132, `${score} / ${n}`)}</div>
          <div><h3>${pass ? 'O‘tdingiz!' : 'O‘tish bali yetmadi'}</h3>
            <p>${score} / ${n} to‘g‘ri javob (${pct}%). O‘tish bali — <b>${PASS_PCT}%</b> (kamida ${passCount(n)} ta to‘g‘ri javob). Xatolar soni: <b>${n - score}</b>.</p>
            <div class="row"><button class="btn primary" data-action="prac-new">${ic('reset')}Yangi savollar bilan qayta</button></div></div>
        </div>
        <h4 class="h4">Xatolar tahlili · ${n - score} ta xato</h4>
        <ol class="prac-review">${P.items.map((it, k) => { const pk = P.picks[k], ok = it.opts[pk] && it.opts[pk].ok, right = it.opts.find(o => o.ok); return `<li class="${ok ? 'ok' : 'no'}"><b>${esc(it.q)}</b>
          <span>${ic(ok ? 'checkCircle' : 'xCircle')}Sizning javobingiz: ${esc(it.opts[pk] ? it.opts[pk].t : '—')}</span>${ok || !right ? '' : `<span class="ra">${ic('check')}To‘g‘ri javob: ${esc(right.t)}</span>`}
          ${it.e ? `<em>${esc(it.e)}</em>` : ''}${it.p ? `<em class="q-pr">Tayanch mavzu: ${esc(it.p)}</em>` : ''}</li>`; }).join('')}</ol>`;
    }
    return foldCard('prac-card', 'checks', `Mashq testi (${n} savol · ${PASS_PCT}%)`, 'tasodifiy savollar · natija va xatolar tahlili', body, true);
  }

  /* Multimedia va platforma (5-bo‘lim): o‘zbekcha videolar, web-platforma tanlovi, arxitektura */
  function mediaEmbed() {
    const vids = allSecs().map(s => ({ s, v: videoOf(s.id) })).filter(x => x.v && x.v.url);
    return foldCard('media-card', 'globe', 'Multimedia va platforma: nega aynan web-platforma?', 'o‘zbekcha videolar · afzalliklar · arxitektura', `
      <h4 class="h4">Kursdagi o‘zbek tilidagi o‘quv videolari</h4>
      ${vids.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Video</th><th>Muallif / manba</th><th class="c">Davomiyligi</th><th>Bo‘lim</th></tr></thead><tbody>
        ${vids.map(x => `<tr><td><b>${esc(x.v.title)}</b></td><td>${esc(x.v.author || '—')}</td><td class="c nowrap">${x.v.dur ? fmtLen(x.v.dur) : '—'}</td><td><button class="btn ghost sm" data-action="go" data-to="${x.s.id}">${esc(x.s.short || x.s.title)}</button></td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">Video qo‘shilmagan.</p>`}
      <p class="hint">${ic('info')}<span>Multimedia tamoyillari (R. Mayer): segmentlash, signalizatsiya, ortiqchalikni kamaytirish — videolar boblarga bo‘lingan holda ko‘rsatiladi.</span></p>
      <h4 class="h4">Web-platforma (SPA) tanlovining asoslanishi</h4>
      <div class="why-grid">${TR.platform.why.map(([k, v]) => `<div class="why"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>
      <h4 class="h4">Arxitektura</h4>
      <div class="arch">${TR.platform.arch.map(([k, v]) => `<div class="arch-l"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>`, true);
  }

  /* ---------- Hisobot va himoya ---------- */
  function repInfo() {
    const u = cur() || {}, d = u.reportInfo || {};
    return {
      name: d.name != null ? d.name : (isAdmin() ? '' : u.name || ''),
      group: d.group != null ? d.group : (isAdmin() ? '' : u.group || ''),
      teacher: d.teacher || '', theme: d.theme || TR.report.theme, year: d.year || '2026'
    };
  }
  const repFile = r => {
    const fam = (String(r.name || '').trim().split(/\s+/)[0] || 'Familiya').replace(/[\\/:*?"<>|\s]+/g, '');
    const g = String(r.group || '').trim().replace(/[\\/:*?"<>|\s]+/g, '-') || 'Guruh';
    return `Mustaqil_ish_${fam || 'Familiya'}_${g}`;
  };
  function titulHTML(r) {
    return `<div class="titul">
      <p class="t-min">${esc(TR.report.ministry)}</p>
      <p class="t-uni">${esc(TR.report.university)}</p>
      <div class="t-mid"><p class="t-sub">${esc(TR.report.subject)}</p><p class="t-type">${esc(TR.report.workType)}</p>
        <p class="t-theme"><b>Mavzu:</b> ${esc(r.theme)}</p></div>
      <div class="t-who"><p><b>Bajardi:</b> ${esc(r.name || '____________________')}</p><p><b>Guruh:</b> ${esc(r.group || '__________')}</p><p><b>Tekshirdi:</b> ${esc(r.teacher || '____________________')}</p></div>
      <p class="t-city">Toshkent – ${esc(r.year)}</p></div>`;
  }
  const defTotal = () => D.defense.reduce((a, x) => a + x.t, 0);
  function defenseTable() {
    let acc = 0;
    return `<table class="tbl"><thead><tr><th class="c">№</th><th>Slayd / bosqich</th><th>Asosiy fikr</th><th class="c">Vaqt</th></tr></thead><tbody>
      ${D.defense.map((d, i) => { const from = acc; acc += d.t; return `<tr><td class="c">${i + 1}</td><td><b>${esc(d.title)}</b></td><td>${esc(d.thesis)}</td><td class="c nowrap">${mmss(from)}–${mmss(acc)}</td></tr>`; }).join('')}
      <tr class="tot"><td></td><td>Jami</td><td></td><td class="c nowrap">${mmss(defTotal())}</td></tr></tbody></table>`;
  }
  function rubricTable() {
    return `<table class="tbl"><thead><tr><th>Mezon</th><th>A’lo</th><th>Qisman</th><th>Bajarilmagan</th></tr></thead><tbody>
      ${D.rubric.map((c, i) => `<tr><td><b>${i + 1}. ${esc(c.title)}</b></td>${(c.levels || []).map(l => `<td>${esc(l)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function reportDoc(r) {
    const P = TR.passport, T0 = planTot(D.plan);
    const sec = (n, t, body) => `<section class="rd-sec"><h2>${n}. ${esc(t)}</h2>${body}</section>`;
    return `<div class="rep-doc">
      ${titulHTML(r)}
      <div class="rd-page">
        <h2 class="rd-c">MUNDARIJA</h2>
        <ol class="rd-toc">${['Kirish', 'Konseptual asos', 'O‘quv-metodik reja', 'Nazariy material va taqdimot', 'Interaktiv modul va test banki', 'Multimedia va platforma tanlovi', 'Prototip tavsifi, himoya rejasi va baholash', 'Xulosa', 'Foydalanilgan adabiyotlar'].map(x => `<li>${x}</li>`).join('')}</ol>
        ${sec(1, 'Kirish', `<p>${esc(P.concept)}</p><p><b>Maqsad:</b> ${esc(P.goal)}</p>`)}
        ${sec(2, 'Konseptual asos', `<dl class="rd-dl">${P.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          <h3>Vazifalar</h3><ol>${P.tasks.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
          <h3>Maqsadli auditoriya</h3><ul>${P.audience.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join('')}</ul>
          <h3>Kutiladigan o‘quv natijalari</h3><table class="tbl"><thead><tr><th>Kod</th><th>Natija</th><th>EO‘K elementi</th><th>Baholash</th></tr></thead><tbody>${P.outcomes.map(o => `<tr><td>${esc(o.code)}</td><td>${esc(o.text)}</td><td>${esc(o.el)}</td><td>${esc(o.assess)}</td></tr>`).join('')}</tbody></table>`)}
        ${sec(3, 'O‘quv-metodik reja', `<p>Jami ${T0.l + T0.p + T0.i} soat: ${T0.l} soat ma’ruza, ${T0.p} soat amaliy, ${T0.i} soat mustaqil ta’lim; ${D.modules.length} modul, ${D.plan.length} mavzu.</p>${ourModulesTable()}<h3>Tematik reja</h3>${ourTopicsTable()}
          <h3>Nazorat turlari</h3><ul>${D.control.map(c => `<li><b>${esc(c.type)} (${c.weight}%):</b> ${esc(c.text)}</li>`).join('')}</ul>`)}
        ${sec(4, 'Nazariy material va taqdimot', `<p>Mualliflik ma’ruzasi: «${esc(D.lecture.title)}». Mavzular: ${topicsOf('s3').map(t => esc(t.title)).join('; ')}. Har bir mavzuda kalit tushunchalar, sxema yoki jadval, xulosa va nazorat savollari mavjud.</p>
          <h3>Taqdimot (${D.slides.length} slayd)</h3><ol>${D.slides.map(s => `<li>${esc(s.title)}</li>`).join('')}</ol>`)}
        ${sec(5, 'Interaktiv modul va test banki', `<p>Test banki: ${questions().length} ta qadam testi va ${finalQs().length} ta yakuniy sinov savoli (jami ${questions().length + finalQs().length} ta). Har bir savolda variantlar va izoh; o‘tish bali ${PASS_PCT}%; natija avtomatik hisoblanadi, xatolar izoh bilan tahlil qilinadi, qayta urinish mumkin. Moslashtirish mashqi (${D.matching.length} vaziyat) va har qadamdagi amaliy topshiriqlar admin tomonidan 0–5 ball va izoh bilan baholanadi.</p>
          <h3>Test bankidan namunalar</h3><ol>${questions().slice(0, 5).map(q => `<li>${esc(q.q)} <i>(to‘g‘ri javob: ${esc(q.o[q.a])})</i></li>`).join('')}</ol>`)}
        ${sec(6, 'Multimedia va platforma tanlovi', `<ul>${allSecs().map(s => videoOf(s.id)).filter(v => v && v.url).map(v => `<li>${esc(v.title)}${v.author ? ' — ' + esc(v.author) : ''} (${esc(v.url)})</li>`).join('')}</ul>
          <h3>Web-platforma tanlovining asoslanishi</h3><ul>${TR.platform.why.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join('')}</ul>
          <h3>Arxitektura</h3><ul>${TR.platform.arch.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join('')}</ul>`)}
        ${sec(7, 'Prototip tavsifi, himoya rejasi va baholash', `<p>Prototip — rollar (talaba / admin), bosqichma-bosqich ochiladigan 6 qadam, izohli testlar, amaliy topshiriqlar, yakuniy sinov va admin tasdiqlaydigan sertifikat, tungi rejim, 3 til va maxsus imkoniyatlarga ega web-ilova.</p>
          <h3>Himoya rejasi (${mmss(defTotal())})</h3>${defenseTable()}<h3>Baholash mezonlari</h3>${rubricTable()}`)}
        ${sec(8, 'Xulosa', `<p>Loyihalangan EO‘K Smart ta’limning to‘rt tamoyilini amalda namoyish etadi: adaptiv qulflash va qayta urinish, real vaziyatlarga asoslangan topshiriqlar, izohli interaktiv mashqlar hamda istalgan qurilmada saqlanadigan progress. Prototip mustaqil ta’lim topshirig‘ining 6 ta talabini to‘liq qamrab oladi va Moodle muhitiga integratsiya qilishga tayyor.</p>`)}
        ${sec(9, 'Foydalanilgan adabiyotlar', `<ol>${P.sources.map(s => `<li>${esc(s)}</li>`).join('')}</ol>`)}
      </div></div>`;
  }
  /* Hisobot va himoya (6-bo‘lim): TATU titul varag‘i, to‘liq hisobot (Print / PDF), baholash mezonlari */
  function reportEmbed() {
    const r = repInfo();
    return foldCard('report-card', 'file', 'Hisobot va himoya: titul varaq va PDF hisobot', 'TATU titul · Mustaqil_ish_Familiya_Guruh.pdf · baholash mezonlari', `
      <div class="two rep-two">
        <form data-form="report-info" class="rep-form" novalidate>
          <label class="fld"><span>Bajardi (F.I.Sh.)</span><input name="name" value="${esc(r.name)}" maxlength="80" placeholder="Familiya Ism Sharif" data-input="rep-live"></label>
          <div class="two tight"><label class="fld"><span>Guruh</span><input name="group" value="${esc(r.group)}" maxlength="30" placeholder="masalan, 710-22" data-input="rep-live"></label>
            <label class="fld"><span>Yil</span><input name="year" value="${esc(r.year)}" maxlength="4" inputmode="numeric" data-input="rep-live"></label></div>
          <label class="fld"><span>Tekshirdi (o‘qituvchi F.I.Sh.)</span><input name="teacher" value="${esc(r.teacher)}" maxlength="80" placeholder="masalan, dots. Karimov A." data-input="rep-live"></label>
          <label class="fld"><span>Mavzu</span><textarea name="theme" rows="3" maxlength="240" data-input="rep-live">${esc(r.theme)}</textarea></label>
          <p class="hint">${ic('info')}<span>Fayl nomi: <b id="rep-file">${esc(repFile(r))}.pdf</b> — chop etish oynasida «PDF sifatida saqlash»ni tanlang.</span></p>
          <div class="row"><button type="submit" class="btn ghost">${ic('save')}Saqlash</button>
            <button type="button" class="btn ghost" data-action="print-doc" data-doc="titul">${ic('printer')}Titul varaq</button>
            <button type="button" class="btn primary" data-action="print-doc" data-doc="report">${ic('download')}To‘liq hisobot (Print / PDF)</button></div>
        </form>
        <div><p class="muted small">Titul varaq namunasi (A4)</p><div class="titul-wrap" id="titul-prev">${titulHTML(r)}</div></div>
      </div>
      <h4 class="h4">Baholash mezonlari</h4>
      <div class="scroll">${rubricTable()}</div>`, true);
  }
  /* Hujjatni chop etish: #print-root ga joylanadi; PDF fayl nomi uchun sahifa sarlavhasi vaqtincha o‘zgartiriladi */
  let printCleanup = null;
  function printDoc(kind) {
    if (printCleanup) printCleanup();
    /* sahifadagi forma qiymatlari (hali saqlanmagan bo‘lsa ham) hisobotga darhol tushadi */
    const fm = $('form[data-form="report-info"]'), r = repInfo();
    if (fm) ['name', 'group', 'teacher', 'theme', 'year'].forEach(k => { const v = clean(fv(fm, k)); if (v || k === 'name' || k === 'group' || k === 'teacher') r[k] = v || (k === 'theme' ? r.theme : k === 'year' ? r.year : ''); });
    let html = '', title = document.title;
    if (kind === 'titul') { html = `<div class="rep-doc">${titulHTML(r)}</div>`; title = repFile(r) + '_titul'; }
    else if (kind === 'report') { html = reportDoc(r); title = repFile(r); }
    else if (kind === 'our') { html = `<div class="rep-doc"><div class="rd-page"><h2 class="rd-c">O‘QUV-METODIK REJA</h2><p class="rd-c">«${esc(SET().course || 'Smart ta’lim va o‘qitish tamoyillari')}» · ${planAll()} soat</p>${ourModulesTable()}<h3>Tematik reja</h3>${ourTopicsTable()}</div></div>`; title = 'Smart_EOK_OUR'; }
    else if (kind === 'slides') { html = `<div class="slides-doc">${D.slides.map((_, i) => `<div class="slide-print"><div class="slide-stage">${slideHTML(i)}</div></div>`).join('')}</div>`; title = 'Smart_EOK_Taqdimot'; }
    let root = $('#print-root');
    if (!root) { root = document.createElement('div'); root.id = 'print-root'; document.body.appendChild(root); }
    root.innerHTML = html;
    if (PREF.lang !== 'uz') translateTree(root);
    const old = document.title;
    document.title = title;
    document.documentElement.classList.add('printing', 'printing-doc');
    let cleaned = false;
    const done = () => { if (cleaned) return; cleaned = true; printCleanup = null; document.documentElement.classList.remove('printing', 'printing-doc'); root.innerHTML = ''; document.title = old; window.removeEventListener('afterprint', done); };
    printCleanup = done;
    window.addEventListener('afterprint', done);
    try { window.print(); } catch (e) { done(); toast('Chop etish bu muhitda mavjud emas.', 'warn'); }
  }

  /* ---------------- YAKUNIY SINOV va SERTIFIKAT ---------------- */
  const finalQs = () => (Array.isArray(S.finalQuestions) && S.finalQuestions.length ? S.finalQuestions : D.finalQuestions);
  const finalUnlocked = p => !locksOn() || SECS.every(s => p[s.id].done);
  /* Sertifikat oqimi: talaba o‘tish balidan yuqori natija olsa → ariza (request: pending) adminga yuboriladi.
     Sertifikat (final.cert) faqat admin «Tasdiqlash» tugmasini bosgandan keyin yaratiladi. */
  const certPending = p => !!(p && p.final && !p.final.cert && p.final.request && p.final.request.status === 'pending');
  const certRequests = () => students().filter(u => certPending(u.progress)).sort((a, b) => a.progress.final.request.at - b.progress.final.request.at);
  const certMonths = () => Math.max(0, Math.min(120, Math.round(Number(SET().certValidMonths) || 0)));
  function addMonths(ts, m) { const d = new Date(ts); const day = d.getDate(); d.setMonth(d.getMonth() + m); if (d.getDate() < day) d.setDate(0); return d.getTime(); }
  /* Amal qilish muddati: sertifikatda saqlangan sana; eski sertifikatlarda — joriy sozlama bo‘yicha hisoblanadi */
  function certValidUntil(c) {
    if (!c) return null;
    if (c.validUntil !== undefined) return c.validUntil;
    const m = certMonths();
    return m ? addMonths(c.at, m) : null;
  }
  const certValidTxt = c => { const v = certValidUntil(c); return v ? fmtDate(v) + ' gacha' : 'Muddatsiz'; };
  const certExpired = c => { const v = certValidUntil(c); return !!(v && v < Date.now()); };
  /* ID bo‘yicha sertifikatni topish (admin tekshiruvi uchun) */
  function findCert(id) {
    const k = String(id || '').trim().toUpperCase();
    if (!k) return null;
    const u = Object.values(S.users).find(x => x.progress && x.progress.final && x.progress.final.cert && String(x.progress.final.cert.id).toUpperCase() === k);
    if (u) return { u, c: u.progress.final.cert };
    const m = manualCerts().find(c => String(c.id).toUpperCase() === k);
    return m ? { u: manualOwner(m), c: m, manual: true } : null;
  }
  /* Tezkor sertifikat: admin istalgan shaxsga (ro‘yxatdagi talaba yoki tashqi shaxs) ism-familiya va sana bilan darhol beradi */
  const manualCerts = () => (Array.isArray(S.manualCerts) ? S.manualCerts : (S.manualCerts = []));
  const manualOwner = c => ({ id: '', name: c.name, group: c.group || '', login: '' });
  const certPctTxt = c => (c && c.pct != null && c.pct !== '' ? ` · ${c.pct}%` : '');
  function quickIssue(o) {
    const m = certMonths(), now = Date.now();
    const base = { at: o.at, name: o.name, course: o.course || SET().course, note: o.note || '', validUntil: o.validUntil !== undefined ? o.validUntil : (m ? addMonths(o.at, m) : null), approvedAt: now, approvedBy: 'admin', direct: true };
    if (o.uid && S.users[o.uid]) {
      const u = S.users[o.uid], fin = u.progress.final;
      const pct = Math.max(fin.request ? fin.request.pct : 0, fin.best || 0) || null;
      fin.cert = Object.assign({ id: newCertId(u), pct }, base);
      fin.request = Object.assign({ at: now, pct }, fin.request || {}, { status: 'approved', decidedAt: now });
      return { u, c: fin.cert };
    }
    const mid = 'm' + now.toString(36) + Math.random().toString(36).slice(2, 6);
    const c = Object.assign({ id: newCertId({ id: mid }), mid, pct: null, group: o.group || '', manual: true }, base);
    manualCerts().unshift(c);
    return { u: manualOwner(c), c };
  }
  /* Sertifikatdagi ism, kurs, izoh va ko‘rsatkichlar: tezkor berilganlarda admin kiritgan qiymatlar */
  function certCtx(u, c, st) {
    const name = (c && c.name) || u.name;
    const s = Object.assign({}, st);
    if (c && c.direct) { if (c.course) s.course = c.course; s.showSteps = false; }
    if (c && c.note) s.certNote = c.note;
    if (!c || c.pct == null || c.pct === '') s.showPct = false;
    return { u: Object.assign({}, u, { name }), st: s, who: c && c.manual ? 'F.I.Sh.' : 'Talaba (F.I.Sh.)' };
  }
  function issueCert(u, by) {
    const fin = u.progress.final, now = Date.now(), m = certMonths();
    const pct = Math.max(fin.request ? fin.request.pct : 0, fin.best || 0);
    fin.cert = { id: newCertId(u), at: now, pct, name: u.name, course: SET().course, validUntil: m ? addMonths(now, m) : null, approvedAt: now, approvedBy: by || 'admin' };
    fin.request = Object.assign({ at: now, pct }, fin.request || {}, { status: 'approved', decidedAt: now });
    return fin.cert;
  }
  function approveCert(id) {
    const u = S.users[id];
    if (!u || !certPending(u.progress)) return;
    const c = issueCert(u, 'admin');
    commit({ view: true });
    toast(`${u.name} uchun sertifikat tasdiqlandi va berildi. ID: ${c.id}`, 'success', 'Sertifikat berildi');
  }
  function newCertId(u) {
    const y = new Date().getFullYear();
    const r = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X');
    const h = ST.hash(u.id + ':' + Date.now()).slice(-4).toUpperCase().padStart(4, '0');
    return `SE-${y}-${r}-${h}`;
  }
  function startFinal() {
    const qs = finalQs();
    ui.fin = { order: shuffle(qs.map((_, i) => i)), opts: qs.map(q => shuffle(q.o.map((_, j) => j))), picks: {} };
    ui.finRes = null;
    renderView();
    const c = $('#final-run'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function submitFinal() {
    const F = ui.fin, qs = finalQs();
    if (!F) return;
    const miss = F.order.filter(i => F.picks[i] == null);
    if (miss.length) {
      toast(`${miss.length} ta savol javobsiz qoldi. Barcha savollarga javob bering.`, 'warn');
      const el = $(`#fq-${miss[0]}`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const wrong = F.order.filter(i => F.picks[i] !== qs[i].a);
    const score = qs.length - wrong.length, pct = Math.round(score / qs.length * 100);
    const p = prog(), u = cur(), fin = p.final, now = Date.now();
    const wrongSecs = {};
    wrong.forEach(i => { const k = qs[i].s || 's1'; wrongSecs[k] = (wrongSecs[k] || 0) + 1; });
    fin.attempts++;
    fin.history.push({ at: now, score, total: qs.length, pct, wrong: wrongSecs });
    if (fin.history.length > 20) fin.history.shift();
    if (pct > fin.best) fin.best = pct;
    const passed = pct >= certPass();
    let fresh = false;
    if (passed) {
      if (fin.cert) { if (pct > fin.cert.pct) fin.cert.pct = pct; }
      else if (u.kind === 'system') { issueCert(u, 'auto'); fresh = true; }        // admin o‘zi tasdiqlovchi
      else if (certPending(p)) { if (pct > fin.request.pct) fin.request.pct = pct; }
      else { fin.request = { at: now, pct, status: 'pending' }; fresh = true; }  // adminga ariza
    }
    const waiting = passed && !fin.cert;
    ui.finRes = { score, total: qs.length, pct, passed, wrongSecs, fresh, waiting, review: F.order.map(i => ({ i, pick: F.picks[i] })) };
    ui.fin = null;
    commit({ view: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast(!passed ? `Natija: ${pct}%. Sertifikat uchun kamida ${certPass()}% kerak — qayta urinib ko‘ring.`
      : waiting ? `Natija: ${pct}%. Sertifikat olish uchun ariza adminga yuborildi. Admin tasdiqlagach sertifikat shu sahifada ochiladi.`
        : `Natija: ${pct}%. ${fresh ? 'Sertifikatingiz tayyor!' : 'Sertifikat yangilandi.'}`, passed ? 'success' : 'warn', passed ? 'Tabriklaymiz!' : 'Yakuniy sinov');
  }
  function finalLocked(p) {
    const rows = SECS.map((s, i) => {
      const done = p[s.id].done, miss = reqs(s.id, p).filter(r => !r.ok).length;
      return `<li class="${done ? 'ok' : ''}"><button data-action="go" data-to="${s.id}" ${unlocked(i, p) ? '' : 'aria-disabled="true"'}>
        <span class="st-n" style="--c:${s.color}">${done ? ic('check') : s.num}</span>
        <span class="fl-t"><b>${esc(s.title)}</b><em>${done ? 'yakunlangan' : unlocked(i, p) ? `${miss} ta shart qolgan` : 'qulflangan'}</em></span>${ic('chevR')}</button></li>`;
    }).join('');
    const next = SECS.find(s => !p[s.id].done);
    return `<section class="card final-lock">
      <div class="empty">${ic('lock')}<b>Yakuniy sinov hali yopiq</b><span>Sinov barcha 6 qadam — mavzular, videolar va amaliy topshiriqlar — yakunlangach ochiladi. Hozir ${doneCount(p)}/6 qadam yakunlangan.</span>
      ${next ? `<button class="btn primary" data-action="go" data-to="${next.id}">${ic('arrowR')}Davom ettirish: ${esc(next.short)}</button>` : ''}</div>
      <ol class="final-steps">${rows}</ol>
    </section>`;
  }
  function finalRun() {
    const F = ui.fin, qs = finalQs(), answered = Object.keys(F.picks).length;
    return `<section class="card final-run" id="final-run">
      <div class="card-h"><h2>${ic('checks')}Yakuniy sinov</h2><span class="muted" id="fin-count">${answered} / ${qs.length} javob berildi</span></div>
      <div class="bar thin"><i id="fin-bar" style="width:${Math.round(answered / qs.length * 100)}%"></i></div>
      <form data-form="final" class="fq-list" novalidate>
        ${F.order.map((qi, n) => {
          const q = qs[qi], s = secById(q.s) || SECS[0];
          return `<fieldset class="fq" id="fq-${qi}"><legend><span class="fq-n">${n + 1}</span><span>${esc(q.q)}<em style="--c:${s.color}">${esc(s.short)}</em></span></legend>
            <div class="fq-opts">${F.opts[qi].map((j, k) => `<label class="fq-opt ${F.picks[qi] === j ? 'sel' : ''}"><input type="radio" name="fq${qi}" value="${j}" data-change="fin-pick" data-q="${qi}" ${F.picks[qi] === j ? 'checked' : ''}><span class="q-letter">${'ABCD'[k]}</span><span>${esc(q.o[j])}</span></label>`).join('')}</div>
          </fieldset>`;
        }).join('')}
        <div class="row between fq-foot"><button type="button" class="btn ghost" data-action="fin-cancel">${ic('x')}Bekor qilish</button><button type="submit" class="btn primary lg">${ic('flag')}Sinovni yakunlash</button></div>
      </form>
    </section>`;
  }
  function finalResult() {
    const R = ui.finRes, qs = finalQs();
    const wrongList = Object.keys(R.wrongSecs).map(id => ({ s: secById(id), n: R.wrongSecs[id] })).filter(x => x.s);
    const review = R.passed ? '' : `<section class="card">
      <div class="card-h"><h2>${ic('book')}Qayta ko‘rib chiqish tavsiya etiladi</h2><span class="muted">Xato javoblar qaysi yo‘nalishlarga tegishli</span></div>
      <div class="review-list">${wrongList.map(x => `<div class="rv" style="--c:${x.s.color}">
        <div class="rv-h"><span class="topic-ic sm">${ic(x.s.icon)}</span><b>${esc(x.s.title)}</b><span class="pill warn sm">${x.n} ta xato</span></div>
        <div class="rv-topics">${topicsOf(x.s.id).map(t => `<button class="chip-btn" data-action="go" data-to="${x.s.id}/${t.id}">${ic('book')}${esc(t.title)}</button>`).join('')}</div>
      </div>`).join('')}</div>
    </section>`;
    const answers = `<details class="card fin-review"><summary>${ic('checks')}Javoblarni ko‘rish (${R.score}/${R.total} to‘g‘ri)</summary>
      <ol class="fr-list">${R.review.map(({ i, pick }) => { const q = qs[i]; if (!q) return ''; const ok = pick === q.a; return `<li class="${ok ? 'ok' : 'no'}"><b>${esc(q.q)}</b>
        <span>${ic(ok ? 'checkCircle' : 'xCircle')}Sizning javobingiz: ${esc(q.o[pick] || '—')}</span>${ok ? '' : `<span class="ra">${ic('check')}To‘g‘ri javob: ${esc(q.o[q.a])}</span>`}
        ${q.e ? `<em>${esc(q.e)}</em>` : ''}</li>`; }).join('')}</ol></details>`;
    return `<section class="card fin-res ${R.passed ? 'pass' : 'fail'}">
      <div class="fin-res-ring">${ring(R.pct, 140, 'natija')}</div>
      <div class="fin-res-t">
        <h2>${R.passed ? `${ic('award')}Tabriklaymiz, sinovdan o‘tdingiz!` : 'Bu safar yetarli bo‘lmadi'}</h2>
        <p>${R.score} / ${R.total} to‘g‘ri javob. O‘tish chegarasi — <b>${certPass()}%</b>. ${R.passed ? (R.waiting ? 'Sertifikat olish uchun ariza adminga yuborildi. Holat: «Admin tasdiqlashi kutilmoqda».' : R.fresh ? 'Sertifikatingiz quyida tayyor.' : 'Sertifikatingiz quyida.') : `Yana ${Math.max(1, Math.ceil(certPass() / 100 * R.total) - R.score)} ta to‘g‘ri javob yetmadi.`}</p>
        <div class="row">${R.passed ? `${R.waiting ? `<span class="pill warn">${ic('clock')}Admin tasdiqlashi kutilmoqda</span>` : `<button class="btn primary" data-action="scroll-cert">${ic('award')}Sertifikatni ko‘rish</button>`}<button class="btn ghost" data-action="fin-start">${ic('reset')}Yana bir bor ishlash</button>` : `<button class="btn primary lg" data-action="fin-start">${ic('reset')}Qayta topshirish</button><button class="btn ghost" data-action="go" data-to="dashboard">${ic('map')}Boshqaruv paneli</button>`}</div>
      </div>
    </section>${review}${answers}`;
  }
  function viewFinal() {
    const p = prog(), u = cur(), qs = finalQs(), fin = p.final;
    const open = finalUnlocked(p);
    const head = `<section class="sec-hero final-hero" style="--c:#b45309">
      <div class="sec-hero-ic">${ic('award')}</div>
      <div class="sec-hero-txt">
        <div class="sec-meta"><span class="sec-num">Yakuniy bosqich</span><span class="pill">${qs.length} savol</span><span class="pill">o‘tish: ${certPass()}%</span>${fin.cert ? `<span class="pill ok">${ic('check')}Sertifikat olingan</span>` : certPending(p) ? `<span class="pill warn">${ic('clock')}Admin tasdiqlashi kutilmoqda</span>` : ''}</div>
        <h1>Yakuniy sinov va sertifikat</h1>
        <p class="lead">Umumiy test barcha 6 yo‘nalishni qamrab oladi. ${certPass()}% va undan yuqori natija olinsa, sertifikat uchun ariza avtomatik ravishda adminga yuboriladi. Admin tasdiqlagach sertifikat (F.I.Sh., kurs nomi, natija, berilgan sana, amal qilish muddati va noyob ID bilan) shu sahifada ochiladi.</p>
      </div>
    </section>`;
    if (!open && fin.cert) return `<div class="page">${head}<div class="callout emerald">${ic('award')} Admin sizga sertifikat berdi. Uni quyida ko‘rish, chop etish va yuklab olish mumkin.</div>${certHTML(u, fin.cert)}</div>`;
    if (!open) return `<div class="page">${head}${finalLocked(p)}</div>`;
    const statsRow = `<section class="stats">
      ${stat('checks', 'Savollar', qs.length, 'har yo‘nalishdan', { action: 'scroll-to', target: '.fin-intro, #fin-run, .fin-res' })}
      ${stat('target', 'O‘tish chegarasi', certPass() + '%', 'sertifikat uchun', { action: 'scroll-to', target: '.fin-intro, #fin-run, .fin-res' })}
      ${stat('star', 'Eng yaxshi natija', fin.attempts ? fin.best + '%' : '—', fin.attempts ? `${fin.attempts} ta urinish` : 'hali topshirilmagan', { action: 'scroll-to', target: fin.attempts && !ui.fin ? '#fin-hist' : '.fin-intro, #fin-run, .fin-res' })}
      ${stat('award', 'Sertifikat', fin.cert ? 'Berilgan' : certPending(p) ? 'Kutilmoqda' : 'Yo‘q', fin.cert ? fin.cert.id : certPending(p) ? 'admin tasdiqlashi kutilmoqda' : 'sinovdan o‘ting', { action: 'scroll-to', target: '#cert, .fin-intro, .fin-res' })}
    </section>`;
    let body;
    if (ui.fin) body = finalRun();
    else if (ui.finRes) body = finalResult();
    else body = `<section class="card fin-intro">
      <div class="card-h"><h2>${ic('info')}Sinov qoidalari</h2></div>
      <ul class="rules">
        <li>${ic('checks')}<span><b>${qs.length} ta savol</b> — har bir yo‘nalishdan; savollar va variantlar har safar aralashtiriladi.</span></li>
        <li>${ic('target')}<span>Sertifikat uchun kamida <b>${certPass()}%</b> to‘g‘ri javob kerak.</span></li>
        <li>${ic('shield')}<span>Sertifikat admin tasdiqlagandan keyin beriladi — ariza avtomatik yuboriladi.</span></li>
        <li>${ic('reset')}<span>Urinishlar soni cheklanmagan; eng yaxshi natija saqlanadi.</span></li>
        <li>${ic('book')}<span>Natija past bo‘lsa, qaysi mavzularni qayta ko‘rish kerakligini ko‘rsatamiz.</span></li>
      </ul>
      <div class="row"><button class="btn primary lg" data-action="fin-start">${ic('flag')}${fin.attempts ? 'Sinovni qayta boshlash' : 'Sinovni boshlash'}</button></div>
      ${fin.history.length ? `<h4 class="h4" id="fin-hist">Oldingi urinishlar</h4><ul class="hist">${fin.history.slice(-5).reverse().map(h => `<li><span>${fmtDateTime(h.at)}</span><b class="${h.pct >= certPass() ? 'ok' : 'no'}">${h.score}/${h.total} · ${h.pct}%</b></li>`).join('')}</ul>` : ''}
    </section>`;
    const wait = certPending(p) && !ui.fin ? `<section class="card cert-teaser wait" id="cert">${ic('clock')}<div><b>Admin tasdiqlashi kutilmoqda</b><p>Ariza ${fmtDateTime(fin.request.at)} da yuborilgan · natija ${fin.request.pct}%. Admin tasdiqlagach sertifikatni shu yerda ko‘rish va yuklab olish mumkin bo‘ladi.</p></div></section>` : '';
    return `<div class="page">${head}${statsRow}${wait}${body}${fin.cert && !ui.fin ? certHTML(u, fin.cert) : ''}</div>`;
  }

  /* ---------------- Sertifikat shabloni (Admin → Sertifikat orqali tahrirlanadi) ---------------- */
  const CERT_THEMES = {
    indigo:  { l: 'Indigo',     g: ['#312e81', '#4f46e5', '#059669'], acc: '#4338ca', head: '#b45309', gold: '#d6b25e' },
    emerald: { l: 'Zumrad',     g: ['#064e3b', '#059669', '#0891b2'], acc: '#047857', head: '#b45309', gold: '#d6b25e' },
    classic: { l: 'Klassik',    g: ['#78350f', '#b45309', '#d97706'], acc: '#92400e', head: '#7c2d12', gold: '#c99a3c' },
    navy:    { l: 'To‘q ko‘k',  g: ['#0f172a', '#1e3a8a', '#475569'], acc: '#1e3a8a', head: '#9a6b12', gold: '#c9a24e' }
  };
  const certTheme = st => CERT_THEMES[st.certTheme] || CERT_THEMES.indigo;
  const CERT_SAMPLE = () => ({ u: { name: 'Aliyev Jasur Karimovich' }, c: { id: 'SE-' + new Date().getFullYear() + '-NAMU-NA01', pct: 87, at: Date.now() } });

  function certHTML(u0, c, opts) {
    opts = opts || {};
    const cx = certCtx(u0, c, Object.assign({}, ST.defaultSettings(), opts.st || SET())), u = cx.u, st = cx.st, th = certTheme(st);
    const stats = [];
    if (st.showPct) stats.push(`<div><b>${c.pct}%</b><span>yakuniy sinov natijasi</span></div>`);
    if (st.showDate) stats.push(`<div><b>${fmtDate(c.at)}</b><span>berilgan sana</span></div>`);
    if (st.showSteps) stats.push(`<div><b>${SECS.length} / ${SECS.length}</b><span>o‘quv qadami</span></div>`);
    const vu = c.validUntil !== undefined ? c.validUntil : (Number(st.certValidMonths) > 0 ? addMonths(c.at, Math.round(Number(st.certValidMonths))) : null);
    const vars = `--cg1:${th.g[0]};--cg2:${th.g[1]};--cg3:${th.g[2]};--cacc:${th.acc};--chead:${th.head};--cgold:${th.gold}`;
    return `<section class="cert2-wrap${opts.preview ? ' is-preview' : ''}" ${opts.preview || opts.noActions || opts.uid || opts.mid ? '' : 'id="cert"'}>
      <div class="cert2" style="${vars}">
        ${opts.preview ? '<span class="cert2-wm" aria-hidden="true">NAMUNA</span>' : ''}
        <div class="cert2-in">
          <div class="cert2-top">
            <div class="cert2-brand">${ic('grad')}<span>${esc(st.platform)}</span></div>
            ${st.showId ? `<div class="cert2-id">ID: <b>${esc(c.id)}</b></div>` : '<span></span>'}
          </div>
          <p class="cert2-k">${esc(st.certTitle || 'SERTIFIKAT')}</p>
          ${st.certIntro ? `<p class="cert2-s">${esc(st.certIntro)}</p>` : ''}
          <h2 class="cert2-name">${esc(u.name)}</h2>
          ${st.certBody ? `<p class="cert2-s">${esc(st.certBody)}</p>` : ''}
          <h3 class="cert2-course">«${esc(st.course)}»</h3>
          ${st.certNote ? `<p class="cert2-note">${esc(st.certNote)}</p>` : ''}
          ${stats.length ? `<div class="cert2-stats" style="--n:${stats.length}">${stats.join('')}</div>` : '<div></div>'}
          <div class="cert2-foot">
            <div class="cert2-meta">
              <div><span>${cx.who}</span><b>${esc(u.name)}</b></div>
              <div><span>Berilgan sana</span><b>${fmtDate(c.at)}</b></div>
              <div><span>Amal qilish muddati</span><b>${vu ? fmtDate(vu) + ' gacha' : 'Muddatsiz'}</b></div>
            </div>
            <div class="cert2-sign"><i></i><span>${esc(st.signer)}</span>${st.signerRole ? `<em>${esc(st.signerRole)}</em>` : ''}</div>
            ${st.showSeal ? `<div class="cert2-seal">${ic('award')}<span>${esc(st.platform)}</span></div>` : '<span></span>'}
            <div class="cert2-sign"><b>${esc(st.org)}</b>${st.showId ? `<span>Sertifikat ID: ${esc(c.id)}</span>` : ''}</div>
          </div>
        </div>
      </div>
      ${opts.preview || opts.noActions ? '' : `<div class="row cert2-actions no-print">
        <button class="btn primary" data-action="print">${ic('printer')}Chop etish / PDF saqlash</button>
        <button class="btn ghost" data-action="cert-png"${opts.uid ? ` data-uid="${esc(opts.uid)}"` : ''}${opts.mid ? ` data-mid="${esc(opts.mid)}"` : ''}>${ic('download')}PNG yuklab olish</button>
        <button class="btn ghost" data-action="copy-cert" data-cid="${esc(c.id)}">${ic('copy')}ID ni nusxalash</button>
        <button class="btn ghost cz-btn" data-action="cert-zoom">${ic('maximize')}Kattalashtirish</button>
      </div>`}
    </section>`;
  }

  /* Sertifikatni rasm (PNG) sifatida chizish — tashqi kutubxonasiz, canvas orqali. sample=true — admin namunasi */
  function certPNG(sample, uid, mid) {
    let u, c;
    if (sample) { const s0 = CERT_SAMPLE(); u = s0.u; c = s0.c; }
    else if (mid && isAdmin()) { c = manualCerts().find(x => x.mid === mid); u = c && manualOwner(c); }
    else if (uid && isAdmin()) { u = S.users[uid]; c = u && u.progress.final.cert; }
    else { u = cur(); c = prog().final.cert; }
    if (!c) return;
    const cx = certCtx(u, c, Object.assign({}, ST.defaultSettings(), SET())), st = cx.st, th = certTheme(st);
    u = cx.u;
    const W = 2000, H = 1414;
    let cv, x;
    try { cv = document.createElement('canvas'); cv.width = W; cv.height = H; x = cv.getContext('2d'); } catch (e) { x = null; }
    if (!x) { toast('Brauzer rasm yaratishni qo‘llab-quvvatlamaydi. «Chop etish / PDF» dan foydalaning.', 'warn'); return; }
    const F = (w, sz, fam) => `${w} ${sz}px ${fam === 'd' ? 'Manrope, "Segoe UI", sans-serif' : 'Inter, "Segoe UI", sans-serif'}`;
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, th.g[0]); g.addColorStop(.55, th.g[1]); g.addColorStop(1, th.g[2]);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#fffdf7'; x.fillRect(40, 40, W - 80, H - 80);
    x.strokeStyle = th.gold; x.lineWidth = 3; x.strokeRect(70, 70, W - 140, H - 140);
    x.lineWidth = 1; x.strokeRect(84, 84, W - 168, H - 168);
    const center = (t, y, font, col) => { x.font = font; x.fillStyle = col; x.textAlign = 'center'; x.fillText(t, W / 2, y); };
    const fit = (t, max, w, sz, fam) => { let s = sz; x.font = F(w, s, fam); while (x.measureText(t).width > max && s > 20) { s -= 2; x.font = F(w, s, fam); } return F(w, s, fam); };
    x.textAlign = 'left'; x.font = F(800, 34, 'd'); x.fillStyle = th.g[0]; x.fillText(st.platform, 140, 170);
    if (st.showId) { x.textAlign = 'right'; x.font = F(600, 26, 't'); x.fillStyle = '#6b7489'; x.fillText('ID: ' + c.id, W - 140, 170); }
    const title = st.certTitle || 'SERTIFIKAT';
    center(title, 320, fit(title, W - 400, 800, 96, 'd'), th.head);
    if (st.certIntro) center(st.certIntro, 400, fit(st.certIntro, W - 400, 500, 32, 't'), '#3b4560');
    center(u.name, 510, fit(u.name, W - 400, 800, 84, 'd'), '#141a2e');
    x.fillStyle = th.gold; x.fillRect(W / 2 - 300, 550, 600, 3);
    if (st.certBody) center(st.certBody, 620, fit(st.certBody, W - 360, 500, 32, 't'), '#3b4560');
    const course = '«' + st.course + '»';
    center(course, 705, fit(course, W - 360, 800, 54, 'd'), th.acc);
    if (st.certNote) center(st.certNote, 765, fit(st.certNote, W - 400, 500, 28, 't'), '#6b7489');
    const cols = [];
    if (st.showPct) cols.push([c.pct + '%', 'yakuniy sinov natijasi']);
    if (st.showDate) cols.push([fmtDate(c.at), 'berilgan sana']);
    if (st.showSteps) cols.push([SECS.length + ' / ' + SECS.length, 'o‘quv qadami']);
    cols.forEach((k, i) => {
      const cx = W / 2 + (i - (cols.length - 1) / 2) * 420;
      x.fillStyle = '#ffffff'; x.strokeStyle = '#e3e6ef'; x.lineWidth = 2;
      x.beginPath(); if (x.roundRect) x.roundRect(cx - 180, 810, 360, 150, 18); else x.rect(cx - 180, 810, 360, 150); x.fill(); x.stroke();
      x.textAlign = 'center'; x.fillStyle = '#141a2e'; x.font = F(800, 52, 'd'); x.fillText(k[0], cx, 892);
      x.fillStyle = '#6b7489'; x.font = F(500, 26, 't'); x.fillText(k[1], cx, 936);
    });
    /* pastki qator: F.I.Sh., berilgan sana, amal qilish muddati */
    const vu = certValidUntil(c);
    [[cx.who, u.name], ['Berilgan sana', fmtDate(c.at)], ['Amal qilish muddati', vu ? fmtDate(vu) + ' gacha' : 'Muddatsiz']].forEach((k, i) => {
      const cx = W / 2 + (i - 1) * 560;
      x.textAlign = 'center'; x.fillStyle = '#6b7489'; x.font = F(500, 22, 't'); x.fillText(k[0], cx, 1000);
      x.fillStyle = '#141a2e'; x.font = fit(k[1], 500, 700, 30, 't'); x.fillText(k[1], cx, 1040);
      x.strokeStyle = th.gold; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 240, 1056); x.lineTo(cx + 240, 1056); x.stroke();
    });
    x.strokeStyle = '#3b4560'; x.lineWidth = 2; x.beginPath(); x.moveTo(220, 1170); x.lineTo(700, 1170); x.stroke();
    x.textAlign = 'center'; x.fillStyle = '#3b4560'; x.font = fit(st.signer, 520, 600, 28, 't'); x.fillText(st.signer, 460, 1212);
    if (st.signerRole) { x.fillStyle = '#6b7489'; x.font = F(500, 22, 't'); x.fillText(st.signerRole, 460, 1246); }
    if (st.showSeal) {
      x.beginPath(); x.arc(W / 2, 1170, 80, 0, Math.PI * 2); x.fillStyle = '#d97706'; x.fill();
      x.beginPath(); x.arc(W / 2, 1170, 66, 0, Math.PI * 2); x.strokeStyle = '#fde68a'; x.lineWidth = 3; x.stroke();
      x.fillStyle = '#fff'; x.font = F(800, 28, 'd'); x.fillText('SMART', W / 2, 1164); x.font = F(700, 20, 't'); x.fillText(String(new Date(c.at).getFullYear()), W / 2, 1194);
    }
    x.textAlign = 'center'; x.fillStyle = '#141a2e'; x.font = fit(st.org, 640, 700, 26, 't'); x.fillText(st.org, W - 460, 1170);
    if (st.showId) { x.fillStyle = '#6b7489'; x.font = F(500, 24, 't'); x.fillText('Sertifikat ID: ' + c.id, W - 460, 1212); }
    if (sample) { x.save(); x.translate(W / 2, H / 2); x.rotate(-Math.PI / 9); x.font = F(800, 220, 'd'); x.fillStyle = 'rgba(220,38,38,.10)'; x.textAlign = 'center'; x.fillText('NAMUNA', 0, 60); x.restore(); }
    try {
      cv.toBlob(b => {
        if (!b) { toast('Rasmni yaratib bo‘lmadi.', 'error'); return; }
        const url = URL.createObjectURL(b), a = document.createElement('a');
        a.href = url; a.download = sample ? 'Sertifikat_namuna.png' : `Sertifikat_${c.id}.png`; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        toast(sample ? 'Sertifikat namunasi PNG ko‘rinishida yuklab olindi.' : 'Sertifikat PNG ko‘rinishida yuklab olindi.', 'success');
      }, 'image/png');
    } catch (e) { toast('Rasmni yaratib bo‘lmadi. «Chop etish / PDF» dan foydalaning.', 'error'); }
  }

  /* ---------------- ADMIN: sertifikat shabloni ---------------- */
  const CERT_TEXT = ['platform', 'course', 'org', 'signer', 'signerRole', 'certTitle', 'certIntro', 'certBody', 'certNote'];
  const CERT_FLAGS = ['showPct', 'showDate', 'showSteps', 'showId', 'showSeal'];
  function readCertForm(f) {
    const v = {};
    CERT_TEXT.forEach(k => { v[k] = clean(fv(f, k)); });
    CERT_FLAGS.forEach(k => { const i = f.querySelector(`[name="${k}"]`); v[k] = !!(i && i.checked); });
    const th = f.querySelector('[name="certTheme"]:checked'); v.certTheme = th ? th.value : 'indigo';
    v.certPass = Number(fv(f, 'certPass'));
    v.certValidMonths = Number(fv(f, 'certValidMonths'));
    return v;
  }
  function certPreview(st) {
    const s0 = CERT_SAMPLE();
    return certHTML(s0.u, Object.assign(s0.c, { pct: Math.max(certPass(), 87) }), { preview: true, st });
  }
  /* Sertifikatni ko‘rish oynasi (talaba yoki tashqi shaxs) */
  function openCertView(uid, mid) {
    let u, c, opts;
    if (mid) { c = manualCerts().find(x => x.mid === mid); if (!c) return; u = manualOwner(c); opts = { mid }; }
    else { u = S.users[uid]; c = u && u.progress.final.cert; if (!c) return; opts = { uid: u.id }; }
    modal({ icon: 'award', wide: true, title: `${c.name || u.name} — sertifikat`, body: `<p class="muted">ID: <b>${esc(c.id)}</b> · berilgan: ${fmtDate(c.at)} · amal qiladi: ${esc(certValidTxt(c))}${certExpired(c) ? ' · <b>muddati o‘tgan</b>' : ''}${c.direct ? ' · Admin tomonidan berilgan' : ''}</p>` + certHTML(u, c, opts), cancelText: 'Yopish' });
  }
  const dateInput = ts => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  /* «Sertifikat berish» kartasi: ism-familiya, sana (kun / oy / yil), amal qilish muddati + jonli namuna */
  const parseDay = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12).getTime() : NaN; };
  function cqData(fm) {
    const vs = fv(fm, 'valid');
    return { uid: fv(fm, 'uid'), name: clean(fv(fm, 'name')), at: parseDay(fv(fm, 'date')), valid: vs ? parseDay(vs) : null, validRaw: vs,
      group: clean(fv(fm, 'group')), course: clean(fv(fm, 'course')), note: clean(fv(fm, 'note')) };
  }
  function cqPreviewHTML(d) {
    if (!d && ui.cqLast) {
      const L = ui.cqLast;
      if (L.mid) { const c = manualCerts().find(x => x.mid === L.mid); if (c) return `<p class="cq-cap ok">${ic('checkCircle')}Berildi: <b>${esc(c.name)}</b> · ID ${esc(c.id)}</p>` + certHTML(manualOwner(c), c, { mid: c.mid }); }
      else { const u = S.users[L.uid], c = u && u.progress.final.cert; if (c) return `<p class="cq-cap ok">${ic('checkCircle')}Berildi: <b>${esc(c.name || u.name)}</b> · ID ${esc(c.id)}</p>` + certHTML(u, c, { uid: u.id }); }
    }
    d = d || { name: '', at: Date.now(), valid: certMonths() ? addMonths(Date.now(), certMonths()) : null };
    const c = { id: 'SE-' + new Date().getFullYear() + '-YANGI-0000', at: isNaN(d.at) ? Date.now() : d.at, validUntil: d.valid && !isNaN(d.valid) ? d.valid : null, pct: null,
      name: d.name || 'Ism Familiya', course: d.course || '', note: d.note || '', direct: true, manual: !d.uid };
    return `<p class="cq-cap">${ic('eye')}<span>Oldindan ko‘rish — kiritilgan ma’lumotlar darhol shu yerda ko‘rinadi</span><button type="button" class="btn ghost sm cq-zoom" data-action="cert-zoom" data-t="#cq-prev">${ic('maximize')}Kattalashtirish</button></p>` + certHTML({ name: c.name }, c, { noActions: true });
  }
  function quickCertCard(users) {
    const now = Date.now(), m = certMonths();
    return `<section class="card cert-quick" id="cert-quick">
        <div class="card-h"><h2>${ic('award')}Sertifikat berish</h2><span class="muted">istalgan shaxs uchun · darhol</span></div>
        <div class="cq-layout">
        <form data-form="cert-quick" class="cq-form" novalidate>
          <label class="fld"><span>Ism-familiya</span><input name="name" maxlength="80" required placeholder="masalan, Karimova Dilnoza" autocomplete="off" data-input="cq-live"></label>
          <label class="fld"><span>Ro‘yxatdagi talaba (ixtiyoriy)</span><select name="uid" data-change="cq-user" aria-label="Talaba">
            <option value="">— Boshqa shaxs (ro‘yxatda yo‘q) —</option>${users.slice().sort((a, b) => a.name.localeCompare(b.name)).map(u => `<option value="${esc(u.id)}">${esc(u.name)}${u.group ? ' · ' + esc(u.group) : ''}${u.progress.final.cert ? ' ✓' : ''}</option>`).join('')}</select></label>
          <div class="two tight">
            <label class="fld"><span>Berilgan sana (kun / oy / yil)</span><input name="date" type="date" required value="${dateInput(now)}" data-input="cq-live"></label>
            <label class="fld"><span>Amal qilish muddati (gacha; bo‘sh — muddatsiz)</span><input name="valid" type="date" value="${m ? dateInput(addMonths(now, m)) : ''}" data-input="cq-live"></label>
          </div>
          <div class="two tight">
            <label class="fld"><span>Guruh (ixtiyoriy)</span><input name="group" maxlength="40" placeholder="masalan, 710-22" autocomplete="off" data-input="cq-live"></label>
            <label class="fld"><span>Kurs nomi (ixtiyoriy)</span><input name="course" maxlength="120" placeholder="${esc(SET().course)}" autocomplete="off" data-input="cq-live"></label>
          </div>
          <label class="fld"><span>Izoh (ixtiyoriy)</span><input name="note" maxlength="160" placeholder="masalan, 36 akademik soat hajmida" autocomplete="off" data-input="cq-live"></label>
          <div id="cq-err"></div>
          <button type="submit" class="btn primary lg">${ic('award')}Sertifikat berish</button>
          <p class="hint">${ic('info')}<span>Ism-familiya ro‘yxatdagi talabaga mos kelsa (yoki talaba tanlansa), sertifikat uning «Yakuniy sinov va sertifikat» bo‘limida va profilida darhol ochiladi. Boshqa shaxslar uchun sertifikat «Berilgan sertifikatlar» ro‘yxatiga qo‘shiladi va ID orqali tekshiriladi.</span></p>
        </form>
        <div class="cq-prev" id="cq-prev" aria-live="polite">${cqPreviewHTML()}</div>
        </div>
      </section>`;
  }
  function viewCertAdmin() {
    const st = Object.assign({}, ST.defaultSettings(), SET()), users = students();
    const issued = users.filter(u => u.progress.final.cert).sort((a, b) => b.progress.final.cert.at - a.progress.final.cert.at);
    const mcs = manualCerts().slice().sort((a, b) => b.at - a.at);
    const issuedN = issued.length + mcs.length;
    const reqs = certRequests();
    const reqCard = `<section class="card cert-req" id="cert-requests">
        <div class="card-h"><h2>${ic('clock')}Tasdiqlash kutilayotgan arizalar</h2><span class="muted">${reqs.length} ta</span></div>
        ${reqs.length ? `<div class="filters"><input type="search" data-input="cert-q" data-tbl="req" placeholder="Talaba, login yoki guruh bo‘yicha qidirish" aria-label="Arizalarni qidirish" autocomplete="off">${reqs.length > 1 ? `<button class="btn primary sm" data-action="cert-approve-all">${ic('checks')}Barchasini tasdiqlash (${reqs.length})</button>` : ''}</div>
        <div class="scroll"><table class="tbl" id="tbl-req"><thead><tr><th>Talaba</th><th>Guruh</th><th>Natija</th><th>Ariza sanasi</th><th>Qadamlar</th><th></th></tr></thead><tbody>
          ${reqs.map(u => { const r = u.progress.final.request; return `<tr data-s="${esc([u.name, u.login, u.group].join(' ').toLowerCase())}"><td><b>${esc(u.name)}</b><br><span class="muted small">@${esc(u.login)}</span></td><td>${esc(u.group || '—')}</td><td><span class="pill ok">${r.pct}%</span></td><td>${fmtDateTime(r.at)}</td><td class="num">${doneCount(u.progress)}/6</td><td class="nowrap"><button class="btn ghost sm" data-action="st-open" data-id="${esc(u.id)}">${ic('eye')}Batafsil</button> <button class="btn primary sm" data-action="cert-approve" data-id="${esc(u.id)}">${ic('checkCircle')}Tasdiqlash</button></td></tr>`; }).join('')}
        </tbody></table></div>` : `<div class="empty sm">${ic('checkCircle')}<b>Kutilayotgan ariza yo‘q</b><span>Talaba yakuniy sinovdan ${certPass()}% va undan yuqori natija olganda ariza shu yerda paydo bo‘ladi.</span></div>`}
      </section>`;
    const txt = (k, l, o) => `<label class="fld"><span>${l}</span><input name="${k}" value="${esc(st[k] || '')}" maxlength="${o.max || 120}" ${o.req ? 'required' : ''} placeholder="${esc(o.ph || '')}" data-input="cert-live"></label>`;
    const flag = (k, l) => `<label class="tgl"><input type="checkbox" name="${k}" ${st[k] ? 'checked' : ''} data-input="cert-live"><span class="tgl-ui"></span><span>${l}</span></label>`;
    return `<div class="page">
      ${quickCertCard(users)}
      <section class="page-h"><h1>Sertifikat shabloni</h1><p class="lead">Sertifikat matni, sarlavhasi, imzo, amal qilish muddati va ko‘rinishini shu yerda tahrirlang. O‘ng tomonda natija darhol ko‘rinadi. Talaba yakuniy sinovdan <b>${certPass()}%</b> va undan yuqori natija olganda sertifikat uchun ariza shu sahifaga keladi — siz <b>tasdiqlaganingizdan keyingina</b> talabaga sertifikat beriladi.</p></section>
      <section class="stats">
        ${stat('clock', 'Tasdiq kutilmoqda', reqs.length, 'ta ariza', { action: 'scroll-to', target: '#cert-requests', focus: '[data-input="cert-q"][data-tbl="req"]' })}
        ${stat('award', 'Berilgan', issuedN, 'ta sertifikat', { action: 'scroll-to', target: '#cert-issued', focus: '[data-input="cert-q"][data-tbl="iss"]' })}
        ${stat('target', 'O‘tish bali', certPass() + '%', 'yakuniy sinov', { action: 'scroll-to', target: '#cert-pass-fld', focus: 'input[name="certPass"]' })}
        ${stat('users', 'Talabalar', users.length, 'ro‘yxatni ochish', { action: 'st-list', f: 'all', sort: 'name' })}
      </section>
      ${reqCard}
      <div class="cert-admin">
        <section class="card cert-form-card">
          <div class="card-h"><h2>${ic('edit')}Tahrirlash</h2><span class="muted">o‘zgarishlar namunada darhol ko‘rinadi</span></div>
          <form data-form="cert-tpl" novalidate>
            <p class="h4">Matn</p>
            ${txt('certTitle', 'Sarlavha', { max: 40, req: true, ph: 'SERTIFIKAT' })}
            <div class="two tight">
              ${txt('certIntro', 'Ism oldidagi matn', { max: 80, ph: 'ushbu sertifikat' })}
              ${txt('course', 'Kurs nomi', { req: true })}
            </div>
            ${txt('certBody', 'Ism ostidagi matn', { max: 160, ph: 'ga quyidagi kursni muvaffaqiyatli tamomlagani uchun berildi:' })}
            ${txt('certNote', 'Qo‘shimcha izoh (ixtiyoriy)', { max: 160, ph: 'masalan, 36 akademik soat hajmida' })}
            <p class="h4">Tashkilot va imzo</p>
            <div class="two tight">
              ${txt('platform', 'Platforma nomi', { max: 40, req: true })}
              ${txt('org', 'Tashkilot / fan', {})}
            </div>
            <div class="two tight">
              ${txt('signer', 'Imzo egasi (F.I.Sh.)', { max: 60, ph: 'masalan, Kurs o‘qituvchisi' })}
              ${txt('signerRole', 'Lavozimi', { max: 60, ph: 'Mas’ul shaxs' })}
            </div>
            <p class="h4">Baholash</p>
            <div class="two tight">
              <label class="fld" id="cert-pass-fld"><span>O‘tish bali (%) — shu natijadan boshlab ariza yuboriladi</span><input name="certPass" type="number" min="1" max="100" value="${certPass()}" required data-input="cert-live"></label>
              <label class="fld"><span>Amal qilish muddati (oy; 0 — muddatsiz)</span><input name="certValidMonths" type="number" min="0" max="120" value="${certMonths()}" required data-input="cert-live"></label>
            </div>
            <p class="hint">${ic('info')}Talabaning ism-familiyasi, berilgan sana va amal qilish muddati sertifikatning pastki qismida avtomatik yoziladi.</p>
            <p class="h4">Ko‘rinish</p>
            <div class="theme-pick" role="radiogroup" aria-label="Rang mavzusi">
              ${Object.entries(CERT_THEMES).map(([k, t]) => `<label class="theme-opt"><input type="radio" name="certTheme" value="${k}" ${st.certTheme === k || (!CERT_THEMES[st.certTheme] && k === 'indigo') ? 'checked' : ''} data-input="cert-live"><span class="sw" style="background:linear-gradient(135deg,${t.g.join(',')})"></span><span>${t.l}</span></label>`).join('')}
            </div>
            <div class="tgl-grid">
              ${flag('showPct', 'Natija foizi')}${flag('showDate', 'Berilgan sana')}${flag('showSteps', 'O‘quv qadamlari')}${flag('showId', 'Sertifikat ID')}${flag('showSeal', 'Muhr')}
            </div>
            <div id="cert-err"></div>
            <div class="row between sticky-actions">
              <button type="button" class="btn ghost" data-action="cert-tpl-reset">${ic('reset')}Standart shablon</button>
              <button type="submit" class="btn primary">${ic('save')}Shablonni saqlash</button>
            </div>
          </form>
        </section>
        <section class="card cert-prev-card">
          <div class="card-h"><h2>${ic('eye')}Oldindan ko‘rish</h2><button class="btn ghost sm" data-action="cert-png" data-sample="1">${ic('download')}Namuna PNG</button></div>
          <div id="cert-preview">${certPreview(st)}</div>
          <p class="hint">${ic('info')}Namunadagi ism va ID shartli. Saqlanmagan o‘zgarishlar faqat namunada ko‘rinadi — talabalarga qo‘llash uchun «Shablonni saqlash»ni bosing.</p>
        </section>
      </div>
      <section class="card" id="cert-issued">
        <div class="card-h"><h2>${ic('award')}Berilgan sertifikatlar</h2><span class="muted">${issuedN} ta</span></div>
        ${issuedN ? `<div class="filters"><input type="search" data-input="cert-q" data-tbl="iss" placeholder="Talaba, guruh yoki sertifikat ID bo‘yicha qidirish" aria-label="Sertifikatlarni qidirish" autocomplete="off"></div>
        <div class="scroll"><table class="tbl" id="tbl-iss"><thead><tr><th>Talaba</th><th>Guruh</th><th>Natija</th><th>Berilgan</th><th>Amal qiladi</th><th>ID</th><th></th></tr></thead><tbody>
          ${issued.map(u => { const c = u.progress.final.cert, exp = certExpired(c); return `<tr data-s="${esc([u.name, u.login, u.group, c.id].join(' ').toLowerCase())}"><td><b>${esc(c.name || u.name)}</b></td><td>${esc(u.group || '—')}</td><td>${c.pct != null && c.pct !== '' ? `<span class="pill ok">${c.pct}%</span>` : '—'}</td><td>${fmtDate(c.at)}</td><td>${exp ? `<span class="pill warn sm">muddati o‘tgan</span> ` : ''}${esc(certValidTxt(c))}</td><td><code>${esc(c.id)}</code></td><td class="nowrap"><button class="btn ghost sm" data-action="cert-view" data-id="${esc(u.id)}">${ic('eye')}Ko‘rish / chop etish</button></td></tr>`; }).join('')}
          ${mcs.map(c => { const exp = certExpired(c); return `<tr data-s="${esc([c.name, c.group, c.id].join(' ').toLowerCase())}"><td><b>${esc(c.name)}</b> <span class="pill soft sm">tashqi</span></td><td>${esc(c.group || '—')}</td><td>—</td><td>${fmtDate(c.at)}</td><td>${exp ? `<span class="pill warn sm">muddati o‘tgan</span> ` : ''}${esc(certValidTxt(c))}</td><td><code>${esc(c.id)}</code></td><td class="nowrap"><button class="btn ghost sm" data-action="cert-view" data-mid="${esc(c.mid)}">${ic('eye')}Ko‘rish / chop etish</button> <button class="icon-btn sm" data-action="cert-mdel" data-mid="${esc(c.mid)}" aria-label="Sertifikatni o‘chirish" title="Sertifikatni o‘chirish">${ic('trash')}</button></td></tr>`; }).join('')}
        </tbody></table></div>` : `<div class="empty">${ic('award')}<b>Hali sertifikat berilmagan</b><span>Arizani tasdiqlaganingizdan keyin sertifikat shu ro‘yxatda paydo bo‘ladi.</span></div>`}
      </section>
    </div>`;
  }

  /* ---------------- ADMIN: baholash ---------------- */
  function emptyStudents() {
    return `<div class="empty">${ic('users')}<b>Hali talabalar yo‘q</b><span>Talaba login sahifasidan kirgach shu yerda paydo bo‘ladi. Panelni sinab ko‘rish uchun namunaviy ma’lumot qo‘shishingiz mumkin.</span><button class="btn primary" data-action="seed">${ic('plus')}3 ta namunaviy talaba qo‘shish</button></div>`;
  }
  function suggest(u) {
    const p = u.progress, out = {};
    D.rubric.forEach(c => {
      if (!p[c.sec].done) { out[c.id] = 0; return; }
      out[c.id] = c.sec === 's4' ? Math.round(c.max * Math.min(1, p.s4.best / 100) * 2) / 2 : c.max;
    });
    return out;
  }
  function viewGrading() {
    const st = students();
    if (!st.length) return `<div class="page"><section class="page-h"><h1>Baholash va rubrika</h1><p class="lead">Mustaqil topshiriq: 6 ta baholash mezoni.</p></section><section class="card">${emptyStudents()}</section></div>`;
    if (!ui.gradeSel || !S.users[ui.gradeSel]) ui.gradeSel = st[0].id;
    const u = S.users[ui.gradeSel], p = u.progress;
    const g = S.grades[u.id] || { scores: suggest(u), comment: '' };
    const sum = D.rubric.reduce((a, c) => a + (Number(g.scores[c.id]) || 0), 0);
    const self = p.s6.self;
    return `<div class="page">
      <section class="page-h"><h1>Baholash va rubrika</h1><p class="lead">Talabani tanlang, har mezon bo‘yicha ball qo‘ying. «Taklif» tugmasi progress va test natijasidan avtomatik hisoblaydi.</p></section>
      <div class="grade-grid">
        <aside class="card st-list"><h3>Talabalar</h3><ul>${st.map(x => {
          const gt = gradeTotal(x.id);
          return `<li><button class="st-it ${x.id === u.id ? 'on' : ''}" data-action="grade-sel" data-id="${esc(x.id)}"><span class="avatar sm">${esc(initials(x.name))}</span><span class="st-who"><b>${esc(x.name)}</b><em>${esc(x.group)} · ${overall(x.progress)}%</em></span><span class="pill ${gt != null ? 'ok' : 'soft'} sm">${gt != null ? gradePct(gt) : '—'}</span></button></li>`;
        }).join('')}</ul></aside>
        <section class="card">
          <div class="card-h"><h2>${esc(u.name)}</h2><span class="muted">${esc(u.group)}${u.kind === 'sample' ? ' · namunaviy' : ''}</span></div>
          <div class="mini-stats"><span>Progress <b>${overall(p)}%</b></span><span>Bo‘limlar <b>${doneCount(p)}/6</b></span><span>Test <b>${p.s4.attempts ? p.s4.best + '%' : '—'}</b></span><span>Vaqt <b>${fmtDur(u.time.total)}</b></span><span>O‘zini baholash <b>${self ? gradePct(D.rubric.reduce((a, c) => a + (Number(self[c.id]) || 0), 0)) : '—'}</b></span></div>
          <form data-form="grade" class="rub admin">
            ${D.rubric.map(c => {
              const sec = SECS.find(s => s.id === c.sec);
              const done = p[c.sec].done;
              return `<div class="rub-row">
                <div class="rub-l"><b>${esc(c.title)} <span class="muted">· maks. ${c.max}</span></b>
                  <span class="lv">${c.levels.map((l, k) => `<i>${k === 0 ? c.max : k === 1 ? '≈' + (c.max / 2) : 0}: ${esc(l)}</i>`).join('')}</span>
                  <span class="st ${done ? 'ok' : ''}">${ic(done ? 'checkCircle' : 'clock')}${sec.num}-bo‘lim ${done ? 'yakunlangan' : 'yakunlanmagan'}${self ? ` · o‘zi: ${fmtPts(Number(self[c.id]) || 0)}` : ''}</span></div>
                <div class="rub-r"><input type="number" name="${c.id}" min="0" max="${c.max}" step="0.5" value="${Number(g.scores[c.id]) || 0}" data-input="grade-num" aria-label="${esc(c.title)} bali"><span>/ ${c.max}</span></div></div>`;
            }).join('')}
            <label class="fld"><span>Izoh (talabaga)</span><textarea name="comment" rows="3" placeholder="Kuchli tomonlar va takomillashtirish bo‘yicha tavsiya">${esc(g.comment || '')}</textarea></label>
            <div class="grade-foot">
              <div class="grade-sum"><span>Jami</span><b id="grade-sum">${gradePct(sum)}</b></div>
              <div class="row">
                <button type="button" class="btn ghost" data-action="grade-suggest">${ic('sparkles')}Taklif</button>
                ${S.grades[u.id] ? `<button type="button" class="btn ghost" data-action="grade-clear">${ic('trash')}Bahoni o‘chirish</button>` : ''}
                <button type="submit" class="btn primary">${ic('save')}Bahoni saqlash</button>
              </div>
            </div>
            ${S.grades[u.id] ? `<p class="hint">Oxirgi saqlangan: ${fmtDate(S.grades[u.id].at)}</p>` : `<p class="hint">Hali saqlanmagan — qiymatlar avtomatik taklif.</p>`}
          </form>
        </section>
      </div></div>`;
  }

  /* ---------------- ADMIN: test muharriri ---------------- */
  /* Test muharriri ikki bank bilan ishlaydi: 4-qadam testi (S.questions) va yakuniy sinov (S.finalQuestions) */
  const isFinBank = () => ui.edBank === 'final';
  const bankQs = () => isFinBank() ? finalQs() : questions();
  const bankEdited = () => isFinBank() ? !!S.finalQuestions : !!S.questions;
  const bankMin = () => isFinBank() ? 6 : 10;
  function setBank(arr) { if (isFinBank()) S.finalQuestions = arr; else S.questions = arr; ui.quiz = null; ui.fin = null; }
  function viewEditor() {
    const qs = bankQs(), fin = isFinBank();
    if (ui.edSel >= qs.length) ui.edSel = qs.length - 1;
    const isNew = ui.edSel === -1;
    const q = isNew ? { q: '', o: ['', '', '', ''], a: 0, e: '', p: '', s: 's1' } : qs[ui.edSel];
    return `<div class="page">
      <section class="page-h"><h1>Test muharriri</h1><p class="lead">${fin ? 'Yakuniy sinov savollari: har biri qaysi yo‘nalishga tegishli ekanini belgilang — natija past bo‘lsa, talabaga shu yo‘nalish mavzulari tavsiya qilinadi.' : '«Interaktiv baholash» qadamidagi test banki.'} O‘zgarishlar keyingi urinishda qo‘llanadi. Minimal talab — ${bankMin()} ta savol.</p>
        <div class="seg two-b" role="tablist"><button role="tab" class="${fin ? '' : 'on'}" data-action="ed-bank" data-b="s4">${ic('checks')}Qadam testi · ${questions().length}</button><button role="tab" class="${fin ? 'on' : ''}" data-action="ed-bank" data-b="final">${ic('flag')}Yakuniy sinov · ${finalQs().length}</button></div>
        <div class="row"><span class="pill ${qs.length >= bankMin() ? 'ok' : 'warn'}">${qs.length} ta savol</span>${bankEdited() ? '<span class="pill soft">tahrirlangan</span>' : '<span class="pill soft">asl nusxa</span>'}</div></section>
      <div class="grade-grid">
        <aside class="card st-list"><div class="row between"><h3>Savollar</h3><button class="btn primary sm" data-action="ed-add">${ic('plus')}Yangi</button></div>
          <ol class="ed-list">${qs.map((x, i) => `<li><button class="ed-it ${i === ui.edSel ? 'on' : ''}" data-action="ed-sel" data-i="${i}"><span>${i + 1}</span><b>${esc(x.q)}</b></button></li>`).join('')}
          ${isNew ? `<li><button class="ed-it on"><span>+</span><b>Yangi savol</b></button></li>` : ''}</ol>
          <button class="btn ghost sm block" data-action="ed-reset" ${bankEdited() ? '' : 'disabled'}>${ic('reset')}Asl savollarni tiklash</button>
        </aside>
        <section class="card">
          <div class="card-h"><h2>${isNew ? 'Yangi savol' : `${ui.edSel + 1}-savol`}</h2></div>
          <form data-form="editor" class="ed-form" novalidate>
            <label class="fld"><span>Savol matni</span><textarea name="q" rows="2" required>${esc(q.q)}</textarea></label>
            <div class="ed-opts">${q.o.map((o, j) => `<label class="ed-opt"><input type="radio" name="a" value="${j}" ${q.a === j ? 'checked' : ''} aria-label="To‘g‘ri javob ${'ABCD'[j]}"><span class="q-letter">${'ABCD'[j]}</span><input type="text" name="o${j}" value="${esc(o)}" placeholder="${'ABCD'[j]} variant" required></label>`).join('')}</div>
            <p class="hint">Doiracha bilan to‘g‘ri javobni belgilang.</p>
            ${fin ? `<label class="fld"><span>Yo‘nalish (qayta ko‘rish tavsiyasi uchun)</span><select name="s">${allSecs().map(x => `<option value="${x.id}" ${q.s === x.id ? 'selected' : ''}>${x.num}. ${esc(x.title)}</option>`).join('')}</select></label>` : `<label class="fld"><span>Tayanch tamoyil</span><input name="p" value="${esc(q.p)}" placeholder="masalan, Adaptivlik" required></label>`}
            <label class="fld"><span>Izoh (javobdan keyin ko‘rsatiladi)</span><textarea name="e" rows="3" required>${esc(q.e)}</textarea></label>
            <div id="ed-err"></div>
            <div class="row between">
              ${isNew ? '<span></span>' : `<button type="button" class="btn danger-ghost" data-action="ed-del">${ic('trash')}O‘chirish</button>`}
              <div class="row">${isNew ? `<button type="button" class="btn ghost" data-action="ed-sel" data-i="0">Bekor qilish</button>` : ''}<button type="submit" class="btn primary">${ic('save')}Saqlash</button></div>
            </div>
          </form>
        </section>
      </div></div>`;
  }

  /* ---------------- ADMIN: a’zolar ---------------- */
  function passCell(u) {
    if (u.pass == null) return `<span class="muted small">${u.passHash ? 'eski (shifrlangan) — talaba qayta kirganda ko‘rinadi' : 'o‘rnatilmagan'}</span>`;
    const shown = ui.showAllPass || ui.showPass[u.id];
    const badge = u.passChangedAt ? `<span class="pill ${u.passBy === 'admin' ? 'soft' : 'warn'} sm" title="${fmtDateTime(u.passChangedAt)}">${u.passBy === 'admin' ? 'admin o‘rnatgan' : 'talaba almashtirgan'}</span>` : '';
    return `<span class="pw-cell"><code class="${shown ? '' : 'masked'}">${shown ? esc(u.pass) : '••••••••'}</code>
      <button class="icon-btn xs" data-action="pass-toggle" data-id="${esc(u.id)}" title="${shown ? 'Yashirish' : 'Ko‘rsatish'}" aria-label="${shown ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}">${ic(shown ? 'eyeOff' : 'eye')}</button>
      <button class="icon-btn xs" data-action="pass-copy" data-id="${esc(u.id)}" title="Nusxalash" aria-label="Parolni nusxalash">${ic('copy')}</button>${badge}</span>`;
  }
  function fmtDateTime(ts) { if (!ts) return '—'; const d = new Date(ts); return `${fmtDate(ts)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
  function ago(ts) {
    if (!ts) return 'hali kirmagan';
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 2) return 'hozirgina';
    if (m < 60) return `${m} daqiqa oldin`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} soat oldin`;
    const d = Math.floor(h / 24);
    return d < 30 ? `${d} kun oldin` : fmtDate(ts);
  }
  function filteredMembers() {
    const q = ui.stQ.trim().toLowerCase();
    return students().filter(u => (ui.stGroup === 'all' || u.group === ui.stGroup) && (!q || `${u.name} ${u.login} ${u.group}`.toLowerCase().includes(q)));
  }
  function memberRows() {
    const st = filteredMembers();
    if (!st.length) return `<tr><td colspan="7"><div class="empty sm">${ic("search")}<b>Hech kim topilmadi</b><span>Qidiruv so‘zini yoki guruh filtrini o‘zgartiring.</span></div></td></tr>`;
    return st.map(u => {
      const p = u.progress, pc = overall(p);
      return `<tr>
        <td data-l="A’zo"><span class="who"><span class="avatar sm">${esc(initials(u.name))}</span><span class="who-t"><b>${esc(u.name)}</b><em>@${esc(u.login)}${u.kind === 'sample' ? ' · namuna' : ''}</em></span></span></td>
        <td data-l="Guruh / email" class="nowrap">${esc(u.group)}</td>
        <td data-l="Parol">${passCell(u)}</td>
        <td data-l="Progress"><span class="pbar"><span class="bar thin ${pc < 35 ? 'low' : ''}"><i style="width:${pc}%"></i></span><b>${pc}%</b></span></td>
        <td data-l="Natija" class="c nowrap"><b class="num">${doneCount(p)}/6</b> <span class="muted">qadam</span><br><span class="muted">yakuniy</span> <b class="num">${p.final.attempts ? p.final.best + "%" : "—"}</b>${p.final.cert ? ` <span title="Sertifikat ${esc(p.final.cert.id)}">${ic('award', 'cert-ic')}</span>` : ''}</td>
        <td data-l="Faollik" class="nowrap" title="${fmtDateTime(u.lastSeen)}">${ago(u.lastSeen)}</td>
        <td data-l="Amallar" class="acts">
          <button class="icon-btn sm" data-action="m-view" data-id="${esc(u.id)}" title="Faoliyatni ko‘rish">${ic('activity')}</button>
          <button class="icon-btn sm" data-action="m-edit" data-id="${esc(u.id)}" title="Tahrirlash">${ic('edit')}</button>
          <button class="icon-btn sm danger" data-action="st-delete" data-id="${esc(u.id)}" title="O‘chirish">${ic('trash')}</button></td>
      </tr>`;
    }).join('');
  }
  function viewMembers() {
    const all = students();
    const groups = Array.from(new Set(all.map(u => u.group))).filter(Boolean);
    if (ui.stGroup !== 'all' && !groups.includes(ui.stGroup)) ui.stGroup = 'all';
    const changed = all.filter(u => u.passChangedAt && u.passBy !== 'admin').length;
    return `<div class="page">
      <section class="page-h"><h1>A’zolar</h1><p class="lead">Talabalarni qo‘shing, tahrirlang, faoliyatini kuzating. «Parol» ustunida har bir talabaning <b>amaldagi</b> paroli ko‘rinadi — talaba uni «Parametrlar»da o‘zgartirsa, shu yerda darhol yangilanadi.</p>
        <div class="row"><button class="btn primary" data-action="m-add">${ic('userPlus')}A’zo qo‘shish</button><button class="btn ghost" data-action="st-export" ${all.length ? '' : 'disabled'}>${ic('download')}CSV eksport</button></div></section>
      <section class="stats">
        ${stat('users', 'Jami a’zolar', all.length, groups.length + ' ta guruh / email', { action: 'st-list', f: 'all', sort: 'name' })}
        ${stat('activity', 'Faol (7 kun)', all.filter(u => u.lastSeen && Date.now() - u.lastSeen < 7 * 864e5).length, 'oxirgi bir haftada kirgan', { action: 'st-list', f: 'active', sort: 'last' })}
        ${stat('key', 'Parolini almashtirgan', changed, 'talabaning o‘zi tomonidan', { action: 'st-list', f: 'pw', sort: 'name' })}
        ${stat('alert', 'Yordam kerak', all.filter(u => overall(u.progress) < 35).length, 'progress 35% dan past', { action: 'st-list', f: 'help', sort: 'progress' })}
      </section>
      <section class="card">
        ${!all.length ? emptyStudents() : `
        <div class="filters">
          <label class="search">${ic('search')}<input type="search" placeholder="Ism, login yoki guruh bo‘yicha qidirish" value="${esc(ui.stQ)}" data-input="st-q" aria-label="A’zolarni qidirish"></label>
          <select data-change="st-group" aria-label="Guruh"><option value="all">Barcha guruhlar</option>${groups.map(g => `<option ${ui.stGroup === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>
          <button class="btn ghost" data-action="pass-toggle-all">${ic(ui.showAllPass ? 'eyeOff' : 'eye')}${ui.showAllPass ? 'Parollarni yashirish' : 'Barcha parollarni ko‘rsatish'}</button>
        </div>
        <div class="scroll"><table class="tbl st-tbl stack members-tbl">
          <thead><tr><th>A’zo</th><th>Guruh / email</th><th>Parol</th><th>Progress</th><th class="c">Natija</th><th>Oxirgi faollik</th><th></th></tr></thead>
          <tbody id="members-body">${memberRows()}</tbody></table></div>`}
      </section></div>`;
  }

  function memberForm(u) {
    return `<form data-form="modal" class="m-form" novalidate>
      <label class="fld"><span>F.I.Sh.</span><input name="name" value="${esc(u ? u.name : '')}" placeholder="masalan, Aliyev Jasur Karimovich" required></label>
      <div class="two tight">
        <label class="fld"><span>Login</span><input name="login" value="${esc(u ? u.login : '')}" autocapitalize="none" spellcheck="false" placeholder="jasur.aliyev" required></label>
        <label class="fld"><span>Guruh yoki email</span><input name="group" value="${esc(u ? u.group : '')}" placeholder="4-kurs 640-21" required></label>
      </div>
      <label class="fld"><span>${u ? 'Amaldagi parol' : 'Boshlang‘ich parol'}</span><span class="pw-wrap"><input name="pass" type="text" value="${esc(u && u.pass ? u.pass : '')}" autocomplete="off" spellcheck="false" placeholder="${u && u.pass == null ? 'o‘zgartirmaslik uchun bo‘sh qoldiring' : `kamida ${PASS_MIN} belgi, harf va raqam`}"><button type="button" class="pw-eye" data-action="pw-gen" title="Tasodifiy parol yaratish" aria-label="Tasodifiy parol yaratish">${ic('sparkles')}</button></span></label>
      <p class="hint">${u ? 'Parolni o‘zgartirsangiz, talaba keyingi kirishda yangi paroldan foydalanadi.' : 'Login va parolni talabaga bering — u «Parametrlar»da parolini o‘zgartira oladi.'}</p>
      <div id="m-err"></div>
    </form>`;
  }
  function saveMember(u) {
    const f = $('#modal-root form');
    const vals = { name: clean(fv(f, 'name')), login: fv(f, 'login').trim(), group: clean(fv(f, 'group')) };
    const pass = fv(f, 'pass').trim();
    const keepOld = u && u.pass == null && !pass;
    const e = memberProblems(vals, u ? u.id : null).concat(keepOld ? [] : passProblems(pass));
    if (e.length) { $('#m-err').innerHTML = `<div class="form-err">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return false; }
    if (!u) {
      ST.createUser(ST.newId(), Object.assign(vals, { pass, kind: 'student' }));
      toast(`${vals.name} qo‘shildi. Login: ${vals.login}`, 'success');
    } else {
      Object.assign(u, vals);
      if (!keepOld && pass !== u.pass) { u.pass = pass; u.passChangedAt = Date.now(); u.passBy = 'admin'; delete u.passHash; }
      toast('A’zo ma’lumotlari saqlandi.', 'success');
    }
    commit({ view: true });
  }
  function genPass() {
    const a = 'abcdefghijkmnpqrstuvwxyz', A = 'ABCDEFGHJKLMNPQRSTUVWXYZ', n = '23456789';
    const pick = s => s[Math.floor(Math.random() * s.length)];
    return shuffle([pick(A), pick(a), pick(a), pick(a), pick(a), pick(n), pick(n), pick(n)]).join('');
  }
  /* Talaba natijalari: amaliy topshiriqlar va yakuniy sinov (profil va admin uchun umumiy) */
  function resultsHTML(u, forAdmin) {
    const p = u.progress, fin = p.final, list = taskList(u);
    const sent = list.filter(x => x.sub).length;
    return `<h4 class="h4">Amaliy topshiriqlar · ${sent}/${list.length}</h4>
      <ul class="res-list">${list.map(({ s, t, sub }) => `<li style="--c:${s.color}">
        <span class="res-dot"></span>
        <span class="res-t"><b>${esc(s.title)}</b><em>${esc(t.title)}</em>${sub && sub.score != null ? `<em class="res-c">${ic('star')}Baho: ${esc(sub.score)}/5</em>` : ''}${sub && sub.comment ? `<em class="res-c">${ic('message')}${esc(sub.comment)}</em>` : ''}</span>
        <span class="res-r">${sub ? taskStatus(sub) : '<span class="pill soft sm">yuborilmagan</span>'}${sub ? `<span class="muted small">${fmtDate(sub.at)}</span>` : ''}
        ${sub && forAdmin ? `<button class="btn ghost sm" data-action="task-review" data-u="${esc(u.id)}" data-sec="${s.id}">Ko‘rish</button>` : !sub && !forAdmin ? `<button class="btn ghost sm" data-action="go" data-to="${s.id}">Bajarish</button>` : ''}</span></li>`).join('')}</ul>
      <h4 class="h4">Yakuniy sinov</h4>
      <div class="mini-stats"><span>Eng yaxshi <b>${fin.attempts ? fin.best + '%' : '—'}</b></span><span>Urinishlar <b>${fin.attempts}</b></span><span>Sertifikat <b>${fin.cert ? esc(fin.cert.id) : certPending(p) ? 'admin tasdiqlashi kutilmoqda' : 'yo‘q'}</b></span>${fin.cert ? `<span>Berilgan <b>${fmtDate(fin.cert.at)}</b></span><span>Amal qiladi <b>${esc(certValidTxt(fin.cert))}</b></span>` : ''}</div>
      ${forAdmin && certPending(p) ? `<div class="row"><button class="btn primary sm" data-action="cert-approve" data-id="${esc(u.id)}">${ic('checkCircle')}Sertifikatni tasdiqlash</button></div>` : ''}
      ${forAdmin && fin.cert ? `<div class="row"><button class="btn ghost sm" data-action="cert-view" data-id="${esc(u.id)}">${ic('eye')}Sertifikatni ko‘rish</button></div>` : ''}`;
  }
  function activityHTML(u) {
    const p = u.progress;
    const rows = allSecs().map(s => {
      const st = secState(p, s.id), t = u.time.sec[s.id] || 0;
      const tp = `${topicsRead(p, s.id)}/${topicsOf(s.id).length}`;
      return `<tr><td>${s.num}. ${esc(s.short || s.title)}</td><td class="c">${st.done ? `<span class="pill ok sm">${ic('check')}${fmtDate(st.doneAt)}</span>` : `<span class="pill soft sm">${Math.round(secProg(s.id, p) * 100)}%</span>`}</td><td class="c num">${tp}</td><td class="c nowrap">${fmtDur(t)}</td></tr>`;
    }).join('');
    const hist = p.s4.history.slice(-5).reverse();
    return `<div class="mini-stats"><span>Progress <b>${overall(p)}%</b></span><span>Baho <b>${gradeTotal(u.id) != null ? gradePct(gradeTotal(u.id)) : '—'}</b></span><span>Mavzular <b>${userTopicsRead(p)}/${totalTopics()}</b></span><span>Vaqt <b>${fmtDur(u.time.total)}</b></span></div>
      <dl class="passport one compact"><div><dt>Login</dt><dd>@${esc(u.login)}</dd></div><div><dt>Ro‘yxatdan o‘tgan</dt><dd>${fmtDateTime(u.created)}</dd></div><div><dt>Oxirgi faollik</dt><dd>${fmtDateTime(u.lastSeen)} (${ago(u.lastSeen)})</dd></div><div><dt>Parol o‘zgargan</dt><dd>${u.passChangedAt ? `${fmtDateTime(u.passChangedAt)} · ${u.passBy === 'admin' ? 'admin' : 'talaba'}` : 'o‘zgartirilmagan'}</dd></div></dl>
      <h4 class="h4">Qadamlar bo‘yicha</h4>
      <div class="scroll"><table class="tbl compact"><thead><tr><th>Yo‘nalish</th><th class="c">Holat</th><th class="c">Mavzu</th><th class="c">Vaqt</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="row act-row"><button class="btn ghost sm" data-action="st-grade" data-id="${esc(u.id)}">${ic('rubric')}Baholash</button><button class="btn ghost sm" data-action="st-reset" data-id="${esc(u.id)}">${ic('reset')}Progressni tiklash</button></div>
      ${resultsHTML(u, true)}
      <h4 class="h4">Qadam testi urinishlari</h4>
      ${hist.length ? `<ul class="hist">${hist.map(h => { const pc = Math.round(h.score / h.total * 100); return `<li><span>${fmtDateTime(h.at)}</span><b class="${pc >= PASS_PCT ? 'ok' : 'no'}">${h.score}/${h.total} · ${pc}%</b></li>`; }).join('')}</ul>` : '<p class="muted">Hali test ishlanmagan.</p>'}`;
  }

  /* ---------------- ADMIN: statistika ---------------- */
  function viewStats() {
    const all = students(), n = all.length, now = Date.now();
    const todayStr = new Date().toDateString();
    const active7 = all.filter(u => u.lastSeen && now - u.lastSeen < 7 * 864e5).length;
    const today = all.filter(u => u.lastSeen && new Date(u.lastSeen).toDateString() === todayStr).length;
    const tested = all.filter(u => u.progress.s4.attempts);
    const avgTest = tested.length ? Math.round(tested.reduce((a, u) => a + u.progress.s4.best, 0) / tested.length) : null;
    const passed = tested.filter(u => u.progress.s4.best >= PASS_PCT).length;
    const tt = totalTopics(), readSum = all.reduce((a, u) => a + userTopicsRead(u.progress), 0);
    const secs = allSecs();
    const secDone = all.reduce((a, u) => a + secs.filter(s => secState(u.progress, s.id).done).length, 0);
    const finished = all.filter(u => u.progress.final.cert).length;
    const finT = all.filter(u => u.progress.final.attempts);
    const avgFin = finT.length ? Math.round(finT.reduce((a, u) => a + u.progress.final.best, 0) / finT.length) : null;
    const subs = all.reduce((a, u) => a + Object.keys(u.progress.tasks || {}).length, 0), taskTotal = allSecs().filter(s => taskOf(s.id)).length * n;
    const vids = all.reduce((a, u) => a + Object.keys(u.progress.videos || {}).filter(id => videoOf(id)).length, 0), vidTotal = allSecs().filter(s => videoOf(s.id)).length * n;
    const totalTime = all.reduce((a, u) => a + u.time.total, 0);
    const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
    const buckets = [['0–49%', 0, 49, '#be123c'], ['50–69%', 50, 69, '#d97706'], ['70–89%', 70, 89, '#4338ca'], ['90–100%', 90, 100, '#059669']]
      .map(([l, lo, hi, c]) => ({ l, c, v: tested.filter(u => u.progress.s4.best >= lo && u.progress.s4.best <= hi).length }));
    const bmax = Math.max(1, ...buckets.map(b => b.v));
    const top = all.slice().sort((a, b) => overall(b.progress) - overall(a.progress) || b.progress.s4.best - a.progress.s4.best).slice(0, 5);
    return `<div class="page">
      <section class="page-h"><h1>Statistika</h1><p class="lead">Kurs bo‘yicha umumiy ko‘rsatkichlar: a’zolar faolligi, o‘zlashtirilgan mavzu va bo‘limlar, test natijalari.</p></section>
      ${!n ? `<section class="card">${emptyStudents()}</section>` : `
      <section class="stats">
        ${stat('users', 'Jami talabalar', n, `${finished} nafari sertifikat olgan`, { action: 'st-list', f: 'all', sort: 'name' })}
        ${stat('activity', 'Faol foydalanuvchilar', active7, `7 kunda · bugun ${today} nafar`, { action: 'st-list', f: 'active', sort: 'last' })}
        ${stat('chart', 'O‘rtacha progress', adminAvg() + '%', 'barcha talabalar bo‘yicha', { action: 'st-list', f: 'all', sort: 'progress' })}
        ${stat('checks', 'O‘rtacha test natijasi', avgTest == null ? '—' : avgTest + '%', tested.length ? `${passed}/${tested.length} nafari ${PASS_PCT}% dan o‘tgan` : 'hali test ishlanmagan', { action: 'st-list', f: 'tested', sort: 'test' })}
      </section>
      <section class="stats">
        ${stat('book', 'O‘zlashtirilgan mavzular', `${readSum} / ${tt * n}`, `${pct(readSum, tt * n)}% · har talabaga ${tt} ta mavzu`, { action: 'st-list', f: 'all', sort: 'topics' })}
        ${stat('layers', 'Yakunlangan qadamlar', `${secDone} / ${secs.length * n}`, `${pct(secDone, secs.length * n)}% · ${secs.length} ta yo‘nalish`, { action: 'st-list', f: 'all', sort: 'steps' })}
        ${stat('award', 'Sertifikat olgan', finished, `${pct(finished, n)}% · yakuniy o‘rtacha ${avgFin == null ? '—' : avgFin + '%'}`, { action: 'st-list', f: 'cert', sort: 'final' })}
        ${stat('clock', 'Jami o‘qish vaqti', fmtDur(totalTime), `o‘rtacha ${fmtDur(totalTime / n)} / talaba`, { action: 'st-list', f: 'all', sort: 'time' })}
      </section>
      <section class="stats three">
        ${stat('play', 'Ko‘rilgan videolar', `${vids} / ${vidTotal}`, `${pct(vids, vidTotal)}% qamrov`, { action: 'st-list', f: 'all', sort: 'videos' })}
        ${stat('send', 'Amaliy topshiriqlar', `${subs} / ${taskTotal}`, `${pendingTasks()} tasi tekshirilmagan`, { action: 'tasks-f', st: pendingTasks() ? 'sent' : 'all' })}
        ${stat('flag', 'Yakuniy sinov', finT.length, `nafar topshirgan · o‘tish ${certPass()}%`, { action: 'st-list', f: 'final', sort: 'final' })}
      </section>
      <div class="two">
        <section class="card">
          <div class="card-h"><h2>${ic('layers')}Yo‘nalishlar bo‘yicha o‘zlashtirish</h2></div>
          <div class="scroll"><table class="tbl compact">
            <thead><tr><th>Yo‘nalish</th><th>Yakunlagan</th><th class="c">O‘rt. vaqt</th></tr></thead>
            <tbody>${secs.map(s => {
              const d = all.filter(u => secState(u.progress, s.id).done).length, avgT = all.reduce((a, u) => a + (u.time.sec[s.id] || 0), 0) / n;
              return `<tr><td><b>${s.num}.</b> ${esc(s.short || s.title)}${s.custom ? ' <span class="pill soft sm">qo‘shimcha</span>' : ''}</td>
                <td><span class="pbar"><span class="bar thin"><i style="width:${pct(d, n)}%;background:${s.color}"></i></span><b>${d}/${n}</b></span></td><td class="c nowrap">${fmtDur(avgT)}</td></tr>`;
            }).join('')}</tbody></table></div>
        </section>
        <section class="card">
          <div class="card-h"><h2>${ic('checks')}Qadam testi natijalari</h2><span class="muted">eng yaxshi urinish bo‘yicha</span></div>
          ${tested.length ? `<div class="vbars">${buckets.map(b => `<div class="vbar"><span class="vbar-v">${b.v}</span><i style="height:${Math.max(4, b.v / bmax * 100)}%;background:${b.c}"></i><span class="vbar-l">${b.l}</span></div>`).join('')}</div>
          <p class="hint">${ic('info')}O‘tish chegarasi — ${PASS_PCT}%. Jami urinishlar: ${tested.reduce((a, u) => a + u.progress.s4.attempts, 0)} ta.</p>` : `<div class="empty sm">${ic('checks')}<b>Hali test ishlanmagan</b></div>`}
        </section>
      </div>
      <section class="card">
        <div class="card-h"><h2>${ic('star')}Eng faol talabalar</h2><button class="btn ghost sm" data-action="go" data-to="members">${ic('users')}Barcha a’zolar</button></div>
        <div class="scroll"><table class="tbl compact st-tbl">
          <thead><tr><th>#</th><th>Talaba</th><th>Progress</th><th class="c">Mavzular</th><th class="c">Test</th><th class="c">Vaqt</th></tr></thead>
          <tbody>${top.map((u, i) => `<tr><td class="num">${i + 1}</td><td><span class="who"><span class="avatar sm">${esc(initials(u.name))}</span><b>${esc(u.name)}</b></span></td>
            <td><span class="pbar"><span class="bar thin"><i style="width:${overall(u.progress)}%"></i></span><b>${overall(u.progress)}%</b></span></td>
            <td class="c num">${userTopicsRead(u.progress)}/${tt}</td><td class="c num">${u.progress.s4.attempts ? u.progress.s4.best + '%' : '—'}</td><td class="c nowrap">${fmtDur(u.time.total)}</td></tr>`).join('')}</tbody></table></div>
      </section>`}
    </div>`;
  }

  /* ---------------- ADMIN: bo‘limlar va mavzular ---------------- */
  function secForm(s) {
    const c = s && s.custom ? customSec(s.id) : null;
    const color = c ? c.color : SEC_COLORS[customSecs().length % SEC_COLORS.length];
    return `<label class="fld"><span>Bo‘lim nomi</span><input name="title" value="${esc(s ? s.title : '')}" placeholder="masalan, Raqamli baholash vositalari" required></label>
      <label class="fld"><span>Qisqa nom (menyu uchun)</span><input name="short" value="${esc(s ? s.short : '')}" placeholder="masalan, Baholash vositalari"></label>
      <label class="fld"><span>Qisqacha tavsif</span><textarea name="lead" rows="3" placeholder="Bo‘lim nimaga bag‘ishlangan?">${esc(s ? s.lead : '')}</textarea></label>
      ${!s || s.custom ? `<fieldset class="fld swatches"><span>Rang</span><div>${SEC_COLORS.map(x => `<label class="sw" style="--c:${x}"><input type="radio" name="color" value="${x}" ${x === color ? 'checked' : ''} aria-label="Rang ${x}"><i></i></label>`).join('')}</div></fieldset>` : ''}`;
  }
  function readSecForm(f) {
    const v = { title: clean(fv(f, 'title')), short: clean(fv(f, 'short')), lead: clean(fv(f, 'lead')) };
    if (f.elements.namedItem('color')) { const c = f.querySelector('input[name="color"]:checked'); v.color = c ? c.value : SEC_COLORS[0]; }
    const e = [];
    if (v.title.length < 3) e.push('Bo‘lim nomi kamida 3 belgi bo‘lsin.');
    if (!v.short) v.short = v.title.length > 28 ? v.title.slice(0, 26) + '…' : v.title;
    return { v, e };
  }
  function topicForm(t) {
    return `<form data-form="modal" class="m-form" novalidate>
      <label class="fld"><span>Mavzu nomi</span><input name="title" value="${esc(t ? t.title : '')}" placeholder="masalan, Formativ baholash" required></label>
      <fieldset class="fld icons-pick"><span>Belgi (ikonka)</span><div>${TOPIC_ICONS.map(x => `<label class="ip" title="${x}"><input type="radio" name="icon" value="${x}" ${(t ? t.icon : 'book') === x ? 'checked' : ''} aria-label="${x}"><i>${ic(x)}</i></label>`).join('')}</div></fieldset>
      <label class="fld"><span>Mavzu matni</span><textarea name="body" rows="12" placeholder="Matnni kiriting. Bo‘sh qator — yangi xatboshi; «- » bilan boshlangan qatorlar — ro‘yxat; «## Sarlavha» — kichik sarlavha; **qalin**.">${esc(t ? t.body : '')}</textarea></label>
      <p class="hint">${ic('info')}Oddiy matn yoki HTML. Xavfli teglar (script va h.k.) avtomatik olib tashlanadi.</p>
      <div id="m-err"></div>
    </form>`;
  }
  function viewSections() {
    const list = allSecs();
    if (!list.some(s => s.id === ui.secSel)) ui.secSel = 's1';
    const s = secById(ui.secSel);
    const edited = !s.custom && C().sections[s.id];
    const topics = hasTopics(s.id) ? topicsOf(s.id) : null;
    return `<div class="page">
      <section class="page-h"><h1>Kurs mazmuni</h1><p class="lead">Yo‘nalishni tanlang: nomi va tavsifi, mavzulari, videosi va amaliy topshirig‘ini tahrirlang. Qo‘shimcha material (yo‘nalish) qo‘shish ham mumkin. O‘zgarishlar talabalarga darhol ko‘rinadi.</p>
        <div class="row"><button class="btn primary" data-action="sec-add">${ic('plus')}Qo‘shimcha yo‘nalish</button></div></section>
      <div class="grade-grid">
        <aside class="card st-list"><h3>Yo‘nalishlar</h3><ul>${list.map(x => `<li><button class="st-it ${x.id === s.id ? 'on' : ''}" data-action="sec-sel" data-id="${x.id}">
          <span class="avatar sm" style="background:${x.color};color:#fff">${x.num}</span><span class="st-who"><b>${esc(x.title)}</b><em>${x.custom ? 'Qo‘shimcha' : 'Asosiy'}${hasTopics(x.id) ? ` · ${topicsOf(x.id).length} mavzu` : ''}</em></span></button></li>`).join('')}</ul></aside>
        <div class="stack-col">
          <section class="card">
            <div class="card-h"><h2>${ic(s.icon)}${s.num}. Asosiy ma’lumotlar</h2>${s.custom ? '<span class="pill soft">qo‘shimcha</span>' : '<span class="pill">asosiy</span>'}</div>
            <form data-form="sec-edit" novalidate>
              ${secForm(s)}
              <div id="sec-err"></div>
              <div class="row between">
                <div class="row">${s.custom ? `<button type="button" class="btn danger-ghost" data-action="sec-del">${ic('trash')}O‘chirish</button>` : edited ? `<button type="button" class="btn ghost" data-action="sec-restore">${ic('reset')}Asl nomini tiklash</button>` : ''}
                  <button type="button" class="btn ghost" data-action="go" data-to="${s.id}">${ic('eye')}Ko‘rish</button></div>
                <button type="submit" class="btn primary">${ic('save')}Saqlash</button>
              </div>
            </form>
            ${s.custom ? '' : `<p class="hint">${ic('lock')}Asosiy yo‘nalish baholash va ketma-ket qulflash tizimiga bog‘langan, shuning uchun uni o‘chirib bo‘lmaydi — nomi, tavsifi, mavzulari, videosi va topshirig‘ini tahrirlash mumkin.</p>`}
          </section>
          <section class="card">
            ${topics ? `
            <div class="card-h"><h2>${ic('book')}Mavzular · ${topics.length} ta</h2>
              <div class="row">${isCore(s.id) && C().topics[s.id] ? `<button class="btn ghost sm" data-action="topic-restore">${ic('reset')}Asl mavzularni tiklash</button>` : ''}<button class="btn primary sm" data-action="topic-add">${ic('plus')}Mavzu qo‘shish</button></div></div>
            ${topics.length ? `<ol class="topic-admin">${topics.map((t, i) => `<li>
              <span class="topic-ic sm">${ic(t.icon || 'book')}</span>
              <div class="ta-t"><b>${i + 1}. ${esc(t.title)}</b><span>${esc(excerpt(t.body))}</span></div>
              <div class="acts">
                <button class="icon-btn sm" data-action="topic-move" data-i="${i}" data-d="-1" title="Yuqoriga" ${i === 0 ? 'disabled' : ''}>${ic('arrowUp')}</button>
                <button class="icon-btn sm" data-action="topic-move" data-i="${i}" data-d="1" title="Pastga" ${i === topics.length - 1 ? 'disabled' : ''}>${ic('arrowDown')}</button>
                <button class="icon-btn sm" data-action="topic-edit" data-i="${i}" title="Tahrirlash">${ic('edit')}</button>
                <button class="icon-btn sm danger" data-action="topic-del" data-i="${i}" title="O‘chirish">${ic('trash')}</button>
              </div></li>`).join('')}</ol>` : `<div class="empty sm">${ic('book')}<b>Hali mavzu yo‘q</b><span>Birinchi mavzuni qo‘shing.</span><button class="btn primary sm" data-action="topic-add">${ic('plus')}Mavzu qo‘shish</button></div>`}`
            : ''}
            ${!s.custom && s.id !== 's1' ? `<p class="hint">${ic('info')}Bundan tashqari sahifada maxsus interaktiv komponentlar bor: ${{ s2: 'O‘UR jadvali va mini-tekshiruv', s3: '12 slaydli taqdimot', s4: 'test banki va moslashtirish mashqi', s5: 'interaktiv video-dars va platforma tahlili', s6: 'himoya ssenariysi, rubrika va nazorat ro‘yxati' }[s.id]}.${s.id === 's4' ? ' Test savollari «Test muharriri»da.' : ''}</p>` : ''}
          </section>
          ${videoAdmin(s)}
          ${taskAdmin(s)}
        </div>
      </div></div>`;
  }

  /* ---------------- ADMIN: amaliy topshiriqlar ---------------- */
  function taskItems() {
    const items = [];
    students().forEach(u => Object.keys(u.progress.tasks || {}).forEach(sid => {
      const s = secById(sid), t = u.progress.tasks[sid];
      if (s) items.push({ u, s, t });
    }));
    return items.sort((a, b) => (a.t.status === 'sent' ? 0 : 1) - (b.t.status === 'sent' ? 0 : 1) || b.t.at - a.t.at);
  }
  function taskShown(items) {
    const f = ui.taskF, nq = String(f.q || '').trim().toLowerCase();
    return items.filter(x => (f.sec === 'all' || x.s.id === f.sec) && (f.st === 'all' || (x.t.status || 'sent') === f.st)
      && (!nq || [x.u.name, x.u.login, x.u.group, x.s.title, x.t.text].some(v => String(v || '').toLowerCase().includes(nq))));
  }
  function taskCards(shown) {
    if (!shown.length) return `<div class="empty sm">${ic('search')}<b>Filtrga mos javob yo‘q</b><span>Qidiruv, yo‘nalish yoki holat filtrini o‘zgartiring.</span></div>`;
    return `<div class="sub-list">${shown.map(({ u, s, t }) => `<article class="sub" style="--c:${s.color}">
          <header class="sub-h"><span class="who"><span class="avatar sm">${esc(initials(u.name))}</span><span class="who-t"><b>${esc(u.name)}</b><em>@${esc(u.login)}${u.group ? ' · ' + esc(u.group) : ''}</em></span></span>
            <span class="sub-sec"><i></i>${esc(s.title)}</span>${taskStatus(t)}${t.score != null ? `<span class="pill sm">Baho: ${esc(t.score)}/5</span>` : ''}<span class="muted small">${fmtDateTime(t.at)}</span></header>
          <p class="sub-task"><b>${esc((taskOf(s.id) || {}).title || 'Amaliy topshiriq')}</b></p>
          ${t.text ? `<div class="task-text">${esc(t.text)}</div>` : `<p class="muted">${ic('checkCircle')}Talaba topshiriqni bajarganini tasdiqlagan (matnsiz).</p>`}
          ${t.comment ? `<div class="callout ${t.status === 'returned' ? 'amber' : 'emerald'}"><b>Sizning izohingiz:</b> ${esc(t.comment)}</div>` : ''}
          <div class="row"><button class="btn primary sm" data-action="task-review" data-u="${esc(u.id)}" data-sec="${s.id}">${ic('rubric')}Baho va izoh</button>
            ${t.status !== 'accepted' ? `<button class="btn ghost sm" data-action="task-accept" data-u="${esc(u.id)}" data-sec="${s.id}">${ic('check')}Tezkor qabul</button>` : ''}
            ${t.status !== 'returned' ? `<button class="btn ghost sm" data-action="task-review" data-u="${esc(u.id)}" data-sec="${s.id}" data-st="returned">${ic('reset')}Qayta ishlashga</button>` : ''}
            <button class="btn ghost sm" data-action="st-open" data-id="${esc(u.id)}">${ic('user')}Talaba kartasi</button></div>
        </article>`).join('')}</div>`;
  }
  function viewTasks() {
    const all = students(), f = ui.taskF;
    const items = taskItems();
    const shown = taskShown(items);
    const cnt = st => items.filter(x => (x.t.status || 'sent') === st).length;
    const withTask = allSecs().filter(s => taskOf(s.id));
    return `<div class="page">
      <section class="page-h"><h1>Amaliy topshiriqlar</h1><p class="lead">Talabalar har bir yo‘nalishda yuborgan javoblar. Javobni o‘qing, izoh yozing va «Qabul qilindi» yoki «Qayta ishlash kerak» holatini belgilang — talaba buni o‘z sahifasida darhol ko‘radi.</p>
        <div class="row"><button class="btn ghost" data-action="go" data-to="sections">${ic('edit')}Topshiriq matnlarini tahrirlash</button></div></section>
      <section class="stats">
        ${stat('send', 'Jami javoblar', items.length, `${all.length} talabadan`, { action: 'tasks-f', st: 'all' }, f.st === 'all')}
        ${stat('clock', 'Tekshirilmagan', cnt('sent'), 'yangi yuborilgan', { action: 'tasks-f', st: 'sent' }, f.st === 'sent')}
        ${stat('checkCircle', 'Qabul qilingan', cnt('accepted'), 'tasdiqlangan', { action: 'tasks-f', st: 'accepted' }, f.st === 'accepted')}
        ${stat('alert', 'Qayta ishlashda', cnt('returned'), 'talabaga qaytarilgan', { action: 'tasks-f', st: 'returned' }, f.st === 'returned')}
      </section>
      <section class="card">
        ${!items.length ? `<div class="empty">${ic('send')}<b>Hali javob yuborilmagan</b><span>Talabalar yo‘nalishlardagi «Amaliy topshiriq» blokida javob yuborgach shu yerda ko‘rinadi.</span>${all.length ? '' : `<button class="btn primary" data-action="seed">${ic('plus')}Namunaviy talabalar qo‘shish</button>`}</div>` : `
        <div class="filters">
          <input type="search" data-input="task-q" value="${esc(f.q || '')}" placeholder="Talaba, guruh yoki javob matni bo‘yicha qidirish" aria-label="Javoblarni qidirish" autocomplete="off">
          <select data-change="task-f-sec" aria-label="Yo‘nalish"><option value="all">Barcha yo‘nalishlar</option>${withTask.map(s => `<option value="${s.id}" ${f.sec === s.id ? 'selected' : ''}>${esc(s.title)}</option>`).join('')}</select>
          <select data-change="task-f-st" aria-label="Holat"><option value="all">Barcha holatlar</option>${Object.keys(TASK_ST).map(k => `<option value="${k}" ${f.st === k ? 'selected' : ''}>${esc(TASK_ST[k][0])}</option>`).join('')}</select>
          <span class="muted small" id="task-count">${shown.length} ta javob</span>
        </div>
        <div id="task-list">${taskCards(shown)}</div>`}
      </section></div>`;
  }

  /* ---------------- ADMIN: kurs mazmuni — video va topshiriq formalari ---------------- */
  function videoAdmin(s) {
    const v = videoOf(s.id), edited = C().videos[s.id] !== undefined;
    const pv = v ? parseVideo(v.url) : null;
    return `<section class="card">
      <div class="card-h"><h2>${ic('play')}Video</h2>${v ? (edited ? '<span class="pill soft">tahrirlangan</span>' : '<span class="pill soft">standart</span>') : '<span class="pill warn">video yo‘q — talabaga ko‘rsatilmaydi</span>'}</div>
      ${v && pv && pv.type === 'yt' ? `<div class="va-prev"><img src="${ytThumb(pv.id)}" alt="" loading="lazy"><div><b>${esc(v.title)}</b><span>${esc(v.author || '')}${v.dur ? ' · ' + fmtLen(v.dur) : ''}</span></div></div>` : ''}
      <form data-form="video-edit" novalidate>
        <label class="fld"><span>Video havolasi yoki fayl yo‘li</span><input name="url" value="${esc(v ? v.url : '')}" placeholder="https://www.youtube.com/watch?v=… · https://vimeo.com/… · assets/videos/dars.mp4" spellcheck="false"></label>
        <div class="two tight">
          <label class="fld"><span>Sarlavha</span><input name="title" value="${esc(v ? v.title : '')}" placeholder="Video sarlavhasi"></label>
          <label class="fld"><span>Muallif / manba</span><input name="author" value="${esc(v ? v.author || '' : '')}" placeholder="masalan, TED"></label>
        </div>
        <div class="two tight">
          <label class="fld"><span>Davomiyligi (daqiqa:soniya)</span><input name="dur" value="${esc(v && v.dur ? fmtLen(v.dur) : '')}" placeholder="11:40"></label>
          <span></span>
        </div>
        <label class="fld"><span>Tavsif</span><textarea name="note" rows="3" placeholder="Video nima haqida va nimaga e’tibor berish kerak">${esc(v ? v.note || '' : '')}</textarea></label>
        <p class="hint">${ic('info')}YouTube, Vimeo yoki to‘g‘ridan-to‘g‘ri .mp4/.webm havola. O‘z faylingizni loyihadagi <code>assets/videos/</code> papkasiga joylab, yo‘lini yozing (masalan, <code>assets/videos/dars1.mp4</code>).</p>
        <div id="va-err"></div>
        <div class="row between">
          <div class="row">${v ? `<button type="button" class="btn danger-ghost" data-action="video-remove">${ic('trash')}Videoni olib tashlash</button>` : ''}${edited && !s.custom ? `<button type="button" class="btn ghost" data-action="video-restore">${ic('reset')}Standart video</button>` : ''}</div>
          <button type="submit" class="btn primary">${ic('save')}Videoni saqlash</button>
        </div>
      </form>
    </section>`;
  }
  function taskAdmin(s) {
    const t = taskOf(s.id), edited = C().tasks[s.id] !== undefined;
    return `<section class="card">
      <div class="card-h"><h2>${ic('edit')}Amaliy topshiriq</h2>${t ? (edited ? '<span class="pill soft">tahrirlangan</span>' : '<span class="pill soft">standart</span>') : '<span class="pill warn">topshiriq yo‘q</span>'}</div>
      <form data-form="task-edit" novalidate>
        <label class="fld"><span>Topshiriq nomi</span><input name="title" value="${esc(t ? t.title : '')}" placeholder="masalan, Izohli test savoli tuzing"></label>
        <label class="fld"><span>Topshiriq sharti</span><textarea name="prompt" rows="3" placeholder="Talaba nima qilishi kerak?">${esc(t ? t.prompt || '' : '')}</textarea></label>
        <label class="fld"><span>Bajarish qadamlari (har biri yangi qatordan)</span><textarea name="steps" rows="4" placeholder="1-qadam&#10;2-qadam">${esc(t ? (t.steps || []).join('\n') : '')}</textarea></label>
        <div class="two tight"><label class="fld"><span>Javobning minimal uzunligi (belgi)</span><input name="min" type="number" min="10" max="5000" value="${t ? Number(t.min) || 80 : 80}"></label><span></span></div>
        <div id="ta-err"></div>
        <div class="row between">
          <div class="row">${t ? `<button type="button" class="btn danger-ghost" data-action="task-remove">${ic('trash')}Topshiriqni olib tashlash</button>` : ''}${edited && !s.custom ? `<button type="button" class="btn ghost" data-action="task-restore">${ic('reset')}Standart topshiriq</button>` : ''}</div>
          <button type="submit" class="btn primary">${ic('save')}Topshiriqni saqlash</button>
        </div>
      </form>
    </section>`;
  }

  /* ---------------- ADMIN: sozlamalar va ma’lumotlar ---------------- */
  function viewConfig() {
    const st = SET(), size = new Blob([JSON.stringify(S)]).size, users = students();
    return `<div class="page">
      <section class="page-h"><h1>Sozlamalar</h1><p class="lead">Platforma va sertifikat parametrlari, ma’lumotlarni zaxiralash va tiklash. Barcha ma’lumotlar brauzer xotirasida (localStorage) JSON ko‘rinishida saqlanadi.</p></section>
      <section class="stats">
        ${stat('users', 'A’zolar', users.length, 'talaba profili', { action: 'go', to: 'members' })}
        ${stat('award', 'Sertifikatlar', users.filter(u => u.progress.final.cert).length, `o‘tish chegarasi ${certPass()}%`, { action: 'go', to: 'certificate' })}
        ${stat('checks', 'Savollar', questions().length + finalQs().length, `${questions().length} test + ${finalQs().length} yakuniy`, { action: 'go', to: 'editor' })}
        ${stat('database', 'Hajm', (size / 1024).toFixed(1) + ' KB', ST.isSaveOK() ? 'saqlash ishlayapti' : 'saqlashda xato!', { action: 'scroll-to', target: '[data-action="data-export"]' })}
      </section>
      <section class="card" id="subs-card">
        <div class="card-h"><h2>${ic('send')}Yangiliklarga obuna bo‘lganlar</h2><span class="muted">${(S.subs || []).length} ta · bosh sahifadagi forma orqali</span></div>
        ${(S.subs || []).length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Email</th><th>Sana</th></tr></thead><tbody>${S.subs.slice().reverse().map(x => `<tr><td class="no-tr">${esc(x.email)}</td><td>${fmtDate(x.at)}</td></tr>`).join('')}</tbody></table></div>`
          : `<div class="empty">${ic('send')}<b>Hali obunachi yo‘q</b><span>Bosh sahifadagi «Obuna bo‘lish» formasi to‘ldirilganda manzillar shu yerda ko‘rinadi.</span></div>`}
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('settings')}Platforma va sertifikat</h2><span class="muted">Sertifikat, menyu va bosh sahifada ko‘rinadi</span></div>
        <form data-form="config" novalidate>
          <div class="two tight">
            <label class="fld"><span>Platforma nomi</span><input name="platform" value="${esc(st.platform)}" maxlength="40" required></label>
            <label class="fld"><span>Sertifikat uchun o‘tish foizi (%)</span><input name="certPass" type="number" min="1" max="100" value="${certPass()}" required></label>
          </div>
          <label class="fld"><span>Kurs nomi (sertifikatda)</span><input name="course" value="${esc(st.course)}" maxlength="120" required></label>
          <div class="two tight">
            <label class="fld"><span>Tashkilot / fan</span><input name="org" value="${esc(st.org)}" maxlength="120"></label>
            <label class="fld"><span>Imzo egasi</span><input name="signer" value="${esc(st.signer)}" maxlength="60" placeholder="masalan, Kurs o‘qituvchisi"></label>
          </div>
          <div id="cfg-err"></div>
          <div class="row between">
            <button type="button" class="btn ghost" data-action="config-reset">${ic('reset')}Standart sozlamalar</button>
            <button type="submit" class="btn primary">${ic('save')}Sozlamalarni saqlash</button>
          </div>
        </form>
      </section>
      <div class="two">
        <section class="card">
          <div class="card-h"><h2>${ic('download')}JSON eksport</h2></div>
          <p class="muted">Sozlamalar, a’zolar (parollari bilan), progress, topshiriq javoblari, sertifikatlar, baholar, test savollari va kontent tahrirlari bitta faylga yoziladi.</p>
          <button class="btn primary" data-action="data-export">${ic('download')}JSON faylni yuklab olish</button>
          <p class="hint">${ic('alert')}Faylda parollar bor — uni ishonchli joyda saqlang.</p>
        </section>
        <section class="card">
          <div class="card-h"><h2>${ic('upload')}JSON import</h2></div>
          <p class="muted">Avval eksport qilingan faylni tanlang. Joriy ma’lumotlar fayldagilar bilan <b>almashtiriladi</b> (admin sessiyangiz saqlanadi).</p>
          <label class="btn ghost file-btn">${ic('upload')}Faylni tanlash<input type="file" accept=".json,application/json" data-change="data-import" hidden></label>
        </section>
      </div>
      <section class="card danger-zone">
        <div class="card-h"><h2>${ic('reset')}Standart holatga qaytarish</h2></div>
        <div class="two">
          <div><b>Faqat kontent va sozlamalar</b><p class="muted">Nomlar, mavzular, videolar, topshiriqlar, test savollari va sozlamalar asl holiga qaytadi. A’zolar va progress saqlanadi.</p>
            <button class="btn danger-ghost" data-action="data-reset" data-scope="content">${ic('reset')}Kontentni tiklash</button></div>
          <div><b>Hammasi</b><p class="muted">Barcha a’zolar, progress, javoblar, sertifikatlar, baholar va kontent o‘chiriladi. Avval eksport qilib olishni tavsiya qilamiz.</p>
            <button class="btn danger" data-action="data-reset" data-scope="all">${ic('trash')}Hammasini o‘chirish</button></div>
        </div>
      </section>
    </div>`;
  }
  function download(name, text, type) {
    try {
      const url = URL.createObjectURL(new Blob([text], { type }));
      const a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      return true;
    } catch (e) { return false; }
  }

  /* ---------------- TALABA: parametrlar ---------------- */
  function viewSettings() {
    const u = cur();
    const needCur = u.pass != null || !!u.passHash;
    return `<div class="page">
      <section class="page-h"><h1>Parametrlar</h1><p class="lead">Profil, natijalaringiz (amaliy topshiriqlar, yakuniy sinov, sertifikat), login va parolni o‘zgartirish.</p></section>
      <div class="two settings">
        <section class="card">
          <div class="card-h"><h2>${ic('user')}Profil</h2></div>
          <div class="prof"><span class="avatar lg">${esc(initials(u.name))}</span><div><b>${esc(u.name)}</b><span>@${esc(u.login)}</span></div></div>
          <dl class="passport one compact">
            <div><dt>Guruh / email</dt><dd>${esc(u.group)}</dd></div>
            <div><dt>Ro‘yxatdan o‘tgan</dt><dd>${fmtDate(u.created)}</dd></div>
            <div><dt>Kursdagi progress</dt><dd>${overall(u.progress)}%</dd></div>
            <div><dt>Parol oxirgi o‘zgargan</dt><dd>${u.passChangedAt ? fmtDateTime(u.passChangedAt) : 'o‘zgartirilmagan'}</dd></div>
          </dl>
          <p class="hint">${ic('info')}Siz faqat o‘z loginingiz va parolingizni o‘zgartira olasiz. Ism yoki guruhni o‘zgartirish uchun o‘qituvchiga murojaat qiling.</p>
        </section>
        <section class="card results-card">
          <div class="card-h"><h2>${ic('award')}Mening natijalarim</h2>${u.progress.final.cert ? `<button class="btn primary sm" data-action="go" data-to="final">${ic('award')}Sertifikat</button>` : ''}</div>
          ${resultsHTML(u, false)}
        </section>
        <section class="card">
          <div class="card-h"><h2>${ic('user')}Loginni o‘zgartirish</h2><span class="muted">joriy: @${esc(u.login)}</span></div>
          <form data-form="login-change" novalidate>
            <label class="fld"><span>Yangi login</span><input name="nl" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="24" placeholder="masalan, aliyev.jasur" required></label>
            ${needCur ? pwField('lcur', 'Joriy parol (tasdiqlash uchun)', { ph: 'hozirgi parolingiz' }) : ''}
            <p class="hint">${ic('info')}3–24 belgi: lotin harflari, raqamlar va . _ - belgilari. Keyingi kirishda yangi login bilan kirasiz.</p>
            <div id="lc-err"></div>
            <button type="submit" class="btn primary">${ic('save')}Loginni saqlash</button>
          </form>
        </section>
        <section class="card">
          <div class="card-h"><h2>${ic('key')}Parolni o‘zgartirish</h2></div>
          <form data-form="pass-change" novalidate>
            ${needCur ? pwField('cur', 'Joriy parol', { ph: 'hozirgi parolingiz' }) : `<p class="callout indigo">Hisobingizda hali parol o‘rnatilmagan — yangi parol kiriting.</p>`}
            ${pwField('np', 'Yangi parol', { ac: 'new-password', ph: `kamida ${PASS_MIN} belgi, harf va raqam`, meter: 'np-meter' })}
            ${pwField('np2', 'Yangi parolni tasdiqlang', { ac: 'new-password', ph: 'yangi parolni qayta kiriting' })}
            <ul class="pw-rules" id="pw-rules">
              <li data-r="len">${ic('check')}Kamida ${PASS_MIN} belgi</li>
              <li data-r="mix">${ic('check')}Harf va raqam aralash</li>
              <li data-r="same">${ic('check')}Tasdiqlash mos keladi</li>
            </ul>
            <div id="pc-err"></div>
            <button type="submit" class="btn primary">${ic('save')}Yangi parolni saqlash</button>
          </form>
        </section>
      </div>
    </div>`;
  }
  function updatePwRules() {
    const f = $('form[data-form="pass-change"]'), box = $('#pw-rules');
    if (!f || !box) return;
    const np = fv(f, 'np'), np2 = fv(f, 'np2');
    const r = { len: np.length >= PASS_MIN, mix: /[a-zA-Z]/.test(np) && /\d/.test(np), same: !!np && np === np2 };
    $$('li', box).forEach(li => li.classList.toggle('ok', r[li.dataset.r]));
  }

  function seedDemo() {
    let added = 0;
    const mk = (name, login, group, upto, best, time) => {
      if (ST.findByLogin(login)) return;
      added++;
      const u = ST.createUser(ST.newId(), { name, login, group, pass: 'Parol123', kind: 'sample' });
      const p = u.progress;
      const now = Date.now();
      const SAMPLE = { s1: 'Adaptivlik: Khan Academy har bir talabaga o‘z sur’atida mashq beradi. Kontekstuallik: amaliyot real korxona keysi asosida. Interaktivlik: guruhda loyiha va o‘zaro baholash. Uzluksizlik: Moodle’da progress saqlanadi, telefondan davom etaman. Eng kam qo‘llangani — adaptivlik.', s2: 'Mavzu: Formativ baholash. 1) Formativ va summativ baholashni farqlab tushuntiradi (test). 2) Mavzu uchun 5 ta izohli savol tuzadi (amaliy ish). 3) Qayta aloqa strategiyasini loyihalaydi (loyiha himoyasi).', s3: 'Adaptivlik — mazmunni o‘quvchiga moslash (Blum, mastery learning), vosita: diagnostik test. Kontekstuallik — real vaziyat (Lave va Venger), vosita: keys. Interaktivlik — faol o‘rganish (ICAP), vosita: mashqlar. Uzluksizlik — lifelong learning, vosita: progress saqlash.' };
      const fill = k => { const sid = SECS[k - 1].id; p.topics[sid] = topicsOf(sid).map(t => t.id); p.videos[sid] = now; p.tasks[sid] = { text: SAMPLE[sid] || 'Topshiriq bo‘yicha javob: qadamlar bajarildi, misollar keltirildi va xulosa yozildi. Batafsil hisobot ilova qilindi.', at: now - (7 - k) * 3600e3, status: k <= 2 ? 'accepted' : 'sent', confirmed: false }; };
      for (let k = 1; k <= upto; k++) fill(k);
      if (upto >= 1) Object.assign(p.s1, { opened: topicsOf('s1').map(t => t.id), ack: true, done: true, doneAt: now });
      if (upto >= 2) Object.assign(p.s2, { answers: { 0: 1, 1: 1, 2: 1 }, checked: true, ack: true, done: true, doneAt: now });
      if (upto >= 3) Object.assign(p.s3, { parts: [0, 1, 2, 3, 4, 5], slides: D.slides.map((_, i) => i), done: true, doneAt: now });
      if (best) Object.assign(p.s4, { best, attempts: 2, history: [{ score: Math.round(best / 100 * 12), total: 12, at: now }] });
      if (upto >= 4) Object.assign(p.s4, { matchDone: true, done: true, doneAt: now });
      if (upto >= 5) Object.assign(p.s5, { watched: Array.from({ length: V.duration }, (_, i) => i), ack: true, done: true, doneAt: now });
      if (upto >= 6) Object.assign(p.s6, { plan: D.defense.map((_, i) => i), checklist: D.checklist.map((_, i) => i), self: { c1: 2, c2: 2, c3: 3, c4: 2.5, c5: 2, c6: 2.5 }, selfSavedAt: now, done: true, doneAt: now });
      if (upto >= 6) { const fp = 89; Object.assign(p.final, { best: fp, attempts: 2, history: [{ at: now - 864e5, score: 10, total: 18, pct: 56, wrong: { s4: 3, s5: 3, s2: 2 } }, { at: now, score: 16, total: 18, pct: fp, wrong: { s5: 2 } }], cert: { id: newCertId(u), at: now, pct: fp, name, course: SET().course } }); }
      u.time.total = time;
      u.lastSeen = now - Math.floor(Math.random() * 3600e3);
    };
    mk('Aliyev Jasur', 'jasur.aliyev', '4-kurs 640-21', 6, 92, 14820);
    mk('Karimova Madina', 'madina.karimova', '4-kurs 640-21', 3, 58, 6210);
    mk('Toshmatov Bekzod', 'bekzod.toshmatov', '4-kurs 641-21', 1, 0, 1540);
    commit({ view: true });
    toast(added ? `${added} ta namunaviy talaba qo‘shildi (parol: Parol123).` : 'Namunaviy talabalar allaqachon mavjud.', added ? 'success' : 'info');
  }

  function exportCSV() {
    const rows = [['F.I.Sh.', 'Login', 'Guruh / email', 'Progress %', 'Yakunlangan bo‘limlar', 'O‘qilgan mavzular', 'Test eng yaxshi %', 'Urinishlar', 'Ko‘rilgan videolar', 'Yuborilgan topshiriqlar', 'Yakuniy sinov %', 'Sertifikat ID', 'Vaqt (daqiqa)', 'Oxirgi faollik', 'Baho (%)'].concat(D.rubric.map(c => c.title))];
    students().forEach(u => {
      const g = S.grades[u.id];
      rows.push([u.name, u.login, u.group, overall(u.progress), doneCount(u.progress), userTopicsRead(u.progress), u.progress.s4.best, u.progress.s4.attempts, Object.keys(u.progress.videos || {}).filter(id => videoOf(id)).length, Object.keys(u.progress.tasks || {}).length, u.progress.final.attempts ? u.progress.final.best : '', u.progress.final.cert ? u.progress.final.cert.id : '', Math.round(u.time.total / 60), fmtDateTime(u.lastSeen), g ? gradePct(gradeTotal(u.id)) : ''].concat(D.rubric.map(c => g ? g.scores[c.id] : '')));
    });
    const csv = '﻿' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    if (download('Smart_EOK_azolar_progressi.csv', csv, 'text/csv;charset=utf-8')) toast('CSV fayl yuklab olindi.', 'success');
    else toast('Faylni yuklab bo‘lmadi.', 'error');
  }

  /* ---------------- hodisalar ---------------- */
  const actions = {
    /* ko‘rinish va maxsus imkoniyatlar — har ikki rol uchun */
    'theme-toggle': () => { PREF.theme = PREF.theme === 'dark' ? 'light' : 'dark'; savePrefs(); applyPrefs(); refreshPrefUI(); refreshA11y(); toast(PREF.theme === 'dark' ? 'Tungi rejim yoqildi.' : 'Kunduzgi rejim yoqildi.', 'info'); },
    'a11y-open': () => openA11y(),
    'a11y-fs': el => { PREF.fs = Number(el.dataset.v) || 0; savePrefs(); applyPrefs(); refreshA11y(); const b = $('.a11y-modal [data-action="a11y-fs"].on'); if (b) b.focus(); },
    'a11y-hc': () => { PREF.hc = !PREF.hc; savePrefs(); applyPrefs(); refreshA11y(); toast(PREF.hc ? 'Yuqori kontrast yoqildi.' : 'Yuqori kontrast o‘chirildi.', 'info'); },
    'a11y-calm': () => { PREF.calm = !PREF.calm; savePrefs(); applyPrefs(); refreshA11y(); },
    'speak-toggle': () => speakToggle(),
    'speak-topic': () => { const t = $('.topic-read'); if (!t) return; if (CTR.el === t && document.documentElement.classList.contains('speaking')) { stopSpeak(); return; } speak(blockText(t), 'uz', { el: t }); },
    'speak-page': () => { const m = $('.a11y-modal'); const sel = String(window.getSelection ? window.getSelection() : '').trim(); closeModal(); const r = sel.length > 2 ? { text: sel, content: true } : readableText(); if (m) speak(r.text, r.content ? 'uz' : null); },
    'speak-stop': () => stopSpeak(),
    'skip-main': () => { const v = $('#view'); if (v) { v.focus(); v.scrollIntoView({ block: 'start' }); } },
    'modal-close': () => closeModal(),
    /* onConfirm false qaytarsa (forma xatosi) oyna ochiq qoladi; u yangi modal ochsa, o‘shani yopmaymiz */
    'modal-ok': () => {
      const cb = modalCb, seq = modalSeq;
      if (cb && cb() === false) return;
      if (seq === modalSeq) closeModal();
    },
    'login-tab': el => { const keep = el.dataset.keep && ui.loginNoUser ? ui.loginPrefill : ''; ui.loginTab = el.dataset.tab; ui.loginErr = ''; ui.loginNoUser = false; ui.loginPrefill = ''; ui.regName = keep && /\s/.test(keep.trim()) ? keep.trim() : ''; openAuth(ui.loginTab); },
    'auth': el => { ui.loginErr = ''; ui.loginNoUser = false; openAuth(el.dataset.tab || 'student', null); },
    'open-doc': el => { const it = { route: el.dataset.route, sel: el.dataset.sel || '', label: el.dataset.label || '' }; if (!S.session) { ui.loginErr = ''; openAuth('student', it); } else goIntent(it); },
    'lp-scroll': el => {
      const t = $(el.dataset.t); if (!t) return;
      t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (el.dataset.focus) { const f = $(el.dataset.focus); if (f) setTimeout(() => f.focus({ preventScroll: true }), 400); }
    },
    'cert-zoom': el => {
      const root = el.dataset.t ? $(el.dataset.t) : el.closest('.cert2-wrap');
      const c = root && root.querySelector('.cert2'); if (!c) return;
      modal({ icon: 'award', cls: 'xl', title: 'Sertifikat — kattalashtirilgan ko‘rinish', body: `<div class="cert-zoom">${c.outerHTML}</div>`, cancelText: 'Yopish' });
    },
    'pw-eye': el => {
      const inp = el.parentElement.querySelector('input');
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      el.innerHTML = ic(show ? 'eyeOff' : 'eye');
      el.setAttribute('aria-label', show ? 'Parolni yashirish' : 'Parolni ko‘rsatish');
      inp.focus();
    },
    'pw-gen': el => { const inp = el.parentElement.querySelector('input'); inp.value = genPass(); inp.focus(); },
    'settings': () => navigate('settings'),

    /* a’zolar */
    'm-add': () => modal({ icon: 'userPlus', title: 'Yangi a’zo qo‘shish', body: memberForm(null), confirmText: 'Qo‘shish', wide: true, onConfirm: () => saveMember(null) }),
    'm-edit': el => { const u = S.users[el.dataset.id]; if (!u) return; modal({ icon: 'edit', title: 'A’zoni tahrirlash', body: memberForm(u), confirmText: 'Saqlash', wide: true, onConfirm: () => saveMember(u) }); },
    'st-list': el => openStudentList({ f: el && el.dataset.f, sort: el && el.dataset.sort }),
    'st-open': el => openStudentCard(el.dataset.id),
    'cert-approve': el => { const id = el.dataset.id, inModal = !!el.closest('#modal-root'); approveCert(id); if (inModal && S.users[id]) openStudentCard(id); },
    'm-view': el => { const u = S.users[el.dataset.id]; if (!u) return; modal({ icon: 'activity', title: `${u.name} — faoliyat`, body: activityHTML(u), cancelText: 'Yopish', confirmText: 'Tahrirlash', wide: true, onConfirm: () => actions['m-edit'](el) }); },
    'pass-toggle': el => { const id = el.dataset.id; ui.showPass[id] = !(ui.showAllPass || ui.showPass[id]); if (ui.showAllPass && !ui.showPass[id]) { ui.showAllPass = false; students().forEach(u => { if (u.id !== id) ui.showPass[u.id] = true; }); } $('#members-body').innerHTML = memberRows(); },
    'pass-toggle-all': () => { ui.showAllPass = !ui.showAllPass; ui.showPass = {}; renderView(); },
    'pass-copy': el => { const u = S.users[el.dataset.id]; if (u && u.pass) copyText(u.pass, `${u.name} paroli nusxalandi.`); },

    /* bo‘limlar va mavzular */
    'sec-sel': el => { ui.secSel = el.dataset.id; renderView(); },
    'sec-add': () => modal({ icon: 'layers', title: 'Yangi bo‘lim', body: `<form data-form="modal" class="m-form" novalidate>${secForm(null)}<div id="m-err"></div></form>`, confirmText: 'Bo‘lim yaratish', wide: true, onConfirm: () => {
      const { v, e } = readSecForm($('#modal-root form'));
      if (e.length) { $('#m-err').innerHTML = `<div class="form-err">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return false; }
      const c = Object.assign({ id: ST.newId('c'), icon: 'layers', topics: [] }, v);
      customSecs().push(c);
      ui.secSel = c.id;
      commit({ view: true });
      toast(`«${c.title}» bo‘limi yaratildi. Endi unga mavzu qo‘shing.`, 'success');
    } }),
    'sec-del': () => {
      const c = customSec(ui.secSel); if (!c) return;
      modal({ icon: 'trash', tone: 'danger', title: 'Bo‘limni o‘chirasizmi?', body: `<p><b>«${esc(c.title)}»</b> va undagi ${c.topics.length} ta mavzu o‘chiriladi. Talabalarning shu bo‘limdagi progressi ham o‘chadi.</p>`, confirmText: 'O‘chirish', onConfirm: () => {
        C().custom = customSecs().filter(x => x.id !== c.id);
        Object.values(S.users).forEach(u => { if (u.progress.custom) delete u.progress.custom[c.id]; });
        ui.secSel = 's1';
        commit({ view: true });
        toast('Bo‘lim o‘chirildi.', 'success');
      } });
    },
    'sec-restore': () => { delete C().sections[ui.secSel]; applySectionEdits(); commit({ view: true }); updateTopbar(); toast('Bo‘limning asl nomi va tavsifi tiklandi.', 'success'); },
    'topic-add': () => modal({ icon: 'plus', title: 'Yangi mavzu', body: topicForm(null), confirmText: 'Qo‘shish', wide: true, onConfirm: () => saveTopic(-1) }),
    'topic-edit': el => { const i = Number(el.dataset.i), t = topicsOf(ui.secSel)[i]; modal({ icon: 'edit', title: 'Mavzuni tahrirlash', body: topicForm(t), confirmText: 'Saqlash', wide: true, onConfirm: () => saveTopic(i) }); },
    'topic-move': el => {
      const i = Number(el.dataset.i), d = Number(el.dataset.d), arr = topicsOf(ui.secSel).slice(), j = i + d;
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      setTopics(ui.secSel, arr); commit({ view: true });
    },
    'topic-del': el => {
      const i = Number(el.dataset.i), arr = topicsOf(ui.secSel), t = arr[i];
      if (isCore(ui.secSel) && arr.length <= 1) { toast('Asosiy yo‘nalishda kamida bitta mavzu qolishi kerak.', 'error', 'O‘chirib bo‘lmaydi'); return; }
      modal({ icon: 'trash', tone: 'danger', title: 'Mavzuni o‘chirasizmi?', body: `<p><b>«${esc(t.title)}»</b> mavzusi o‘chiriladi.</p>`, confirmText: 'O‘chirish', onConfirm: () => {
        setTopics(ui.secSel, topicsOf(ui.secSel).filter((_, k) => k !== i)); commit({ view: true }); toast('Mavzu o‘chirildi.', 'success');
      } });
    },
    'topic-restore': () => modal({ icon: 'reset', tone: 'danger', title: 'Asl mavzularni tiklaysizmi?', body: `<p>«${esc(secById(ui.secSel).title)}» mavzularidagi barcha tahrirlar o‘chadi va ${defaultTopics(ui.secSel).length} ta asl mavzu qaytadi.</p>`, confirmText: 'Tiklash', onConfirm: () => { delete C().topics[ui.secSel]; commit({ view: true }); toast('Asl mavzular tiklandi.', 'success'); } }),

    /* ma’lumotlar */
    'data-export': () => {
      const d = new Date(), name = `smart-eok-zaxira-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
      if (download(name, JSON.stringify(ST.exportData(), null, 2), 'application/json')) toast('JSON zaxira nusxa yuklab olindi.', 'success');
      else toast('Faylni yuklab bo‘lmadi.', 'error');
    },
    'data-reset': el => {
      const all = el.dataset.scope === 'all';
      modal({ icon: 'reset', tone: 'danger', title: all ? 'Hammasini o‘chirasizmi?' : 'Kontentni standartga qaytarasizmi?',
        body: all ? `<p>${students().length} ta a’zo, ularning progressi, baholar va barcha kontent tahrirlari o‘chiriladi. Bu amalni qaytarib bo‘lmaydi.</p>` : '<p>Bo‘lim nomlari, mavzular, qo‘shimcha bo‘limlar va test savollari asl holiga qaytadi.</p>',
        confirmText: all ? 'Ha, hammasini o‘chirish' : 'Tiklash', onConfirm: () => {
          ST.resetAll(all ? 'all' : 'content'); applySectionEdits(); ui.quiz = null; ui.fin = null; ui.finRes = null; ui.edSel = 0; ui.secSel = 's1';
          commit({ view: true }); updateTopbar();
          toast(all ? 'Barcha ma’lumotlar o‘chirildi.' : 'Kontent standart holatga qaytarildi.', 'success');
        } });
    },
    'logout': () => modal({ icon: 'logout', title: 'Tizimdan chiqasizmi?', body: '<p>Progressingiz saqlanadi. Qayta kirganda shu joydan davom etasiz.</p>', confirmText: 'Chiqish', onConfirm: () => { stopVideo(true); setCtr(false); ST.save(); S.session = null; ST.save(); ui.loginTab = 'student'; ui.intent = null; history.replaceState(null, '', '#'); render(); } }),
    'toggle-collapse': () => { S.ui.collapsed = !S.ui.collapsed; ST.save(); $('.shell').classList.toggle('collapsed', S.ui.collapsed); updateSidebar(); },
    'open-drawer': () => { ui.drawer = true; $('.shell').classList.add('drawer-open'); },
    'close-drawer': () => { ui.drawer = false; $('.shell').classList.remove('drawer-open'); },
    'nav-tog': el => {
      const id = el.dataset.s, li = el.closest('.nav-sec'), list = li && li.querySelector('.nav-topics');
      if (!list) return;
      const exp = list.hidden;
      list.hidden = !exp; li.classList.toggle('exp', exp); el.setAttribute('aria-expanded', String(exp));
      ui.navExp[id] = exp;
    },
    'stest-new': el => { ui.stest = null; renderView(); const c = $('#stest-' + el.dataset.s); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'go': el => {
      navigate(el.dataset.to, { noScroll: el.dataset.after === 'complete' });
      if (el.dataset.after === 'complete') setTimeout(() => { const c = $('#complete-' + ui.route); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60);
    },
    'pv-reset': () => { ST.resetProgress(PREVIEW_ID, false); ui.quiz = null; ui.fin = null; ui.finRes = null; ui.matchChecked = false; ui.s2checked = false; ui.vid.t = 0; commit(); toast('Sinov progressi tozalandi.', 'success'); navigate('dashboard'); },
    'finalize': el => finalize(el.dataset.sec),
    'scroll-to': el => { const c = $('#' + el.dataset.t); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); },

    /* video */
    'vid-open': el => { ui.vidOpen = el.dataset.sec; const c = $('#video-' + el.dataset.sec); if (c) { c.outerHTML = videoCard(el.dataset.sec); } },
    'vid-mark': el => markVideo(el.dataset.sec, false),
    'vid-unmark': el => { const p = prog(), id = el.dataset.sec; if (p.videos) delete p.videos[id]; commit(); const m = $('#vid-mark-' + id); if (m) m.outerHTML = videoMark(id); refreshReqs(id); },

    /* amaliy topshiriq */
    'task-edit': el => { ui.taskEdit = el.dataset.sec; renderView(); const c = $('#task-' + el.dataset.sec); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); const t = c.querySelector('textarea'); if (t) t.focus({ preventScroll: true }); } },
    'task-cancel': () => { const id = ui.taskEdit; ui.taskEdit = null; renderView(); const c = id && $('#task-' + id); if (c) c.scrollIntoView({ block: 'center' }); },
    'task-confirm': el => { const id = el.dataset.sec; modal({ icon: 'checkCircle', title: 'Topshiriqni bajardingizmi?', body: '<p>Topshiriqni daftarda yoki boshqa joyda mustaqil bajargan bo‘lsangiz tasdiqlang. Matnli javob yozish tavsiya etiladi — o‘qituvchi uni ko‘ra oladi.</p>', confirmText: 'Ha, bajardim', onConfirm: () => saveTask(id, '', true) }); },
    'task-review': el => {
      const u = S.users[el.dataset.u], id = el.dataset.sec, t = u && u.progress.tasks && u.progress.tasks[id], s = secById(id);
      if (!t || !s) return;
      const pre = el.dataset.st || (t.status === 'sent' || !t.status ? 'accepted' : t.status);
      modal({ icon: 'rubric', title: `${u.name} · ${s.title}`, wide: true, confirmText: 'Saqlash va tekshirildi deb belgilash', body: `<form data-form="modal" class="m-form" novalidate>
        <p class="muted">${esc((taskOf(id) || {}).title || '')} · yuborilgan: ${fmtDateTime(t.at)}</p>
        ${t.text ? `<div class="task-text">${esc(t.text)}</div>` : '<p class="callout indigo">Talaba topshiriqni bajarganini tasdiqlagan (matnsiz).</p>'}
        <fieldset class="fld"><span>Holat</span><div class="seg-radio">${Object.keys(TASK_ST).filter(k => k !== 'sent').map(k => `<label><input type="radio" name="st" value="${k}" ${pre === k ? 'checked' : ''}><span>${esc(TASK_ST[k][0])}</span></label>`).join('')}</div></fieldset>
        <label class="fld"><span>Baho (0–5, ixtiyoriy)</span><input name="score" type="number" min="0" max="5" step="0.5" value="${t.score != null ? esc(t.score) : ''}" placeholder="masalan, 4.5"></label>
        <label class="fld"><span>Izoh (talabaga ko‘rinadi)</span><textarea name="comment" rows="3" placeholder="Kuchli tomonlar va nimani yaxshilash kerak">${esc(t.comment || '')}</textarea></label>
        <div id="tr-err"></div></form>`,
        onConfirm: () => {
          const f = $('#modal-root form'), st = (f.querySelector('input[name="st"]:checked') || { value: 'accepted' }).value;
          const raw = fv(f, 'score').trim(), sc = raw === '' ? null : Number(raw.replace(',', '.'));
          if (sc != null && (isNaN(sc) || sc < 0 || sc > 5 || Math.round(sc * 2) !== sc * 2)) { $('#tr-err').innerHTML = `<div class="form-err" role="alert">${ic('alert')}<span>Baho 0 dan 5 gacha, 0,5 qadam bilan bo‘lsin.</span></div>`; return false; }
          const cm = fv(f, 'comment').trim();
          if (st === 'returned' && !cm) { $('#tr-err').innerHTML = `<div class="form-err" role="alert">${ic('alert')}<span>Qayta ishlashga qaytarishda talabaga izoh yozing.</span></div>`; return false; }
          Object.assign(t, { status: st, comment: cm, score: sc, reviewedAt: Date.now() });
          commit({ view: true }); toast(`Holat: ${TASK_ST[st][0]}${sc != null ? ` · baho ${sc}/5` : ''}.`, 'success', 'Topshiriq tekshirildi');
        } });
    },
    'task-accept': el => { const u = S.users[el.dataset.u], t = u && u.progress.tasks[el.dataset.sec]; if (!t) return; t.status = 'accepted'; t.reviewedAt = Date.now(); commit({ view: true }); toast(`${u.name}: topshiriq qabul qilindi.`, 'success'); },
    'video-remove': () => modal({ icon: 'trash', tone: 'danger', title: 'Videoni olib tashlaysizmi?', body: '<p>Bu yo‘nalishda video bloki ko‘rinmaydi va «video ko‘rildi» sharti olib tashlanadi.</p>', confirmText: 'Olib tashlash', onConfirm: () => { C().videos[ui.secSel] = null; commit({ view: true }); toast('Video olib tashlandi.', 'success'); } }),
    'video-restore': () => { delete C().videos[ui.secSel]; commit({ view: true }); toast('Standart video tiklandi.', 'success'); },
    'task-remove': () => modal({ icon: 'trash', tone: 'danger', title: 'Topshiriqni olib tashlaysizmi?', body: '<p>Bu yo‘nalishda amaliy topshiriq ko‘rinmaydi va uning sharti olib tashlanadi. Yuborilgan javoblar saqlanib qoladi.</p>', confirmText: 'Olib tashlash', onConfirm: () => { C().tasks[ui.secSel] = null; commit({ view: true }); toast('Topshiriq olib tashlandi.', 'success'); } }),
    'task-restore': () => { delete C().tasks[ui.secSel]; commit({ view: true }); toast('Standart topshiriq tiklandi.', 'success'); },

    /* yakuniy sinov */
    'fin-start': () => startFinal(),
    'fin-cancel': () => modal({ icon: 'alert', tone: 'warn', title: 'Sinovni bekor qilasizmi?', body: '<p>Belgilangan javoblar saqlanmaydi va urinish hisoblanmaydi.</p>', confirmText: 'Bekor qilish', cancelText: 'Davom etish', onConfirm: () => { ui.fin = null; renderView(); } }),
    'cert-png': el => certPNG(!!(el && el.dataset.sample), el && el.dataset.uid, el && el.dataset.mid),
    'cert-tpl-reset': () => modal({ icon: 'reset', tone: 'warn', title: 'Standart shablonga qaytarilsinmi?', body: '<p>Sertifikat matni, imzo, rang mavzusi va ko‘rinish elementlari standart holatga qaytadi. Platforma, kurs nomi va o‘tish bali o‘zgarmaydi.</p>', confirmText: 'Qaytarish',
      onConfirm: () => { const d = ST.defaultSettings(); ['certTitle', 'certIntro', 'certBody', 'certNote', 'signerRole', 'certTheme', 'certValidMonths', 'showPct', 'showDate', 'showSteps', 'showId', 'showSeal'].forEach(k => { S.settings[k] = d[k]; }); commit({ view: true }); toast('Sertifikat shabloni standart holatga qaytarildi.', 'success'); } }),
    'cert-view': el => openCertView(el.dataset.id, el.dataset.mid),
    'cert-mdel': el => {
      const c = manualCerts().find(x => x.mid === el.dataset.mid); if (!c) return;
      modal({ icon: 'alert', tone: 'danger', title: 'Sertifikatni o‘chirish', body: `<p><b>${esc(c.name)}</b> · ID: <code>${esc(c.id)}</code></p><p class="muted">O‘chirilgan sertifikat ID orqali tekshirilmaydi.</p>`, confirmText: 'O‘chirish', onConfirm: () => { S.manualCerts = manualCerts().filter(x => x.mid !== c.mid); commit({ view: true }); toast('Sertifikat o‘chirildi.', 'success'); } });
    },
    'copy-cert': el => { const id = (el && el.dataset.cid) || (prog().final.cert || {}).id; if (id) copyText(id, 'Sertifikat ID nusxalandi.'); },
    'cert-approve-all': () => {
      const list = certRequests(); if (!list.length) return;
      modal({ icon: 'checks', title: `${list.length} ta arizani tasdiqlaysizmi?`, body: `<p>Quyidagi talabalarga sertifikat beriladi:</p><ul>${list.map(u => `<li>${esc(u.name)} — ${u.progress.final.request.pct}%</li>`).join('')}</ul>`, confirmText: 'Barchasini tasdiqlash',
        onConfirm: () => { list.forEach(u => issueCert(u, 'admin')); commit({ view: true }); toast(`${list.length} ta sertifikat tasdiqlandi va berildi.`, 'success', 'Sertifikatlar berildi'); } });
    },
    'stl-f': el => { stlState().f = STL_F[el.dataset.f] ? el.dataset.f : 'all'; stlRefresh(); },
    'tasks-f': el => { ui.taskF.st = el.dataset.st || 'all'; ui.taskF.sec = 'all'; ui.taskF.q = ''; if (ui.route === 'tasks') { renderView(); const l = $('#task-list'); if (l) l.scrollIntoView({ behavior: 'smooth', block: 'start' }); } else navigate('tasks'); },
    'scroll-to': el => {
      const t = $(el.dataset.target); if (!t) return;
      t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1400);
      const fo = el.dataset.focus && $(el.dataset.focus); if (fo) setTimeout(() => fo.focus({ preventScroll: true }), 400);
    },
    'config-reset': () => modal({ icon: 'reset', tone: 'danger', title: 'Standart sozlamalarni tiklaysizmi?', body: '<p>Platforma nomi, kurs nomi, tashkilot, imzo va o‘tish foizi (60%) asl holiga qaytadi.</p>', confirmText: 'Tiklash', onConfirm: () => { S.settings = ST.defaultSettings(); commit({ view: true }); updateTopbar(); toast('Standart sozlamalar tiklandi.', 'success'); } }),

    's1-ack': el => { prog().s1.ack = el.checked; commit({ view: true }); },

    's2-check': () => {
      const p = prog();
      const missing = D.s2check.some((_, i) => p.s2.answers[i] == null);
      if (missing) { toast('Barcha 3 savolga javob bering.', 'warn'); return; }
      ui.s2checked = true;
      const ok = D.s2check.every((c, i) => p.s2.answers[i] === c.a);
      p.s2.checked = ok;
      commit({ view: true });
      toast(ok ? 'Barcha javoblar to‘g‘ri!' : 'Ba’zi javoblar noto‘g‘ri — izohlarni o‘qib, qayta tanlang.', ok ? 'success' : 'warn');
    },
    's2-ack': el => { prog().s2.ack = el.checked; commit({ view: true }); },
    's2-clear': () => { ui.s2f = { q: '', mod: 'all', ctrl: 'all' }; renderView(); },

    's3-tab': el => {
      const i = Number(el.dataset.i), p = prog();
      ui.s3tab = i;
      if (!p.s3.parts.includes(i)) p.s3.parts.push(i);
      commit({ view: true });
      const c = $('.lecture');
      if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    'scroll-slides': () => { const c = $('#slides-card'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'slide-prev': () => goSlide(ui.slide - 1),
    'slide-next': () => goSlide(ui.slide + 1),
    'slide-go': el => goSlide(Number(el.dataset.i)),
    'slide-full': () => toggleFull(),
    'guide-go': el => { const b = el.querySelector('b'); guideGo(el.dataset.k, b ? b.textContent : ''); },
    'prac-new': () => { practiceNew(); renderView(); const c = $('#prac-card'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'print-doc': el => printDoc(el.dataset.doc),

    'quiz-start': () => { ui.quiz = newQuiz(); rerenderQuiz(); const c = $('#quiz-box'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
    'quiz-pick': el => {
      const Q = ui.quiz;
      if (!Q || Q.stage !== 'run' || Q.picks[Q.i] != null) return;
      Q.picks[Q.i] = Number(el.dataset.j);
      rerenderQuiz();
    },
    'quiz-next': () => {
      const Q = ui.quiz;
      if (!Q) return;
      if (Q.i < Q.items.length - 1) { Q.i++; rerenderQuiz(); return; }
      const score = Q.picks.filter((pk, k) => Q.items[k].opts[pk] && Q.items[k].opts[pk].ok).length;
      Q.stage = 'result'; Q.score = score;
      const p = prog(), pct = Math.round(score / Q.items.length * 100);
      p.s4.attempts++;
      p.s4.history.push({ score, total: Q.items.length, at: Date.now() });
      if (p.s4.history.length > 20) p.s4.history.shift();
      if (pct > p.s4.best) p.s4.best = pct;
      commit();
      rerenderQuiz();
      toast(pct >= PASS_PCT ? `Natija: ${score}/${Q.items.length} (${pct}%). Test topshirildi!` : `Natija: ${score}/${Q.items.length} (${pct}%). Qayta urinib ko‘ring.`, pct >= PASS_PCT ? 'success' : 'warn');
      const c = $('#quiz-box'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    'scroll-match': () => { const c = $('#match-card'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'match-check': () => {
      const p = prog();
      if (D.matching.some(x => !p.s4.match[x.k])) { toast('Barcha 5 vaziyat uchun tamoyil tanlang.', 'warn'); return; }
      ui.matchChecked = true;
      const right = D.matching.filter(x => p.s4.match[x.k] === x.a).length;
      if (right === D.matching.length) { p.s4.matchDone = true; toast('Barcha vaziyatlar to‘g‘ri moslashtirildi!', 'success'); }
      else toast(`${right}/${D.matching.length} to‘g‘ri. Qizil belgilanganlarni qayta ko‘rib chiqing.`, 'warn');
      commit({ view: true });
    },
    'match-reset': () => { prog().s4.match = {}; ui.matchChecked = false; commit({ view: true }); },

    'vid-play': () => playVideo(),
    'vid-back': () => seekVideo(ui.vid.t - 10),
    'vid-fwd': () => seekVideo(ui.vid.t + 10),
    'vid-speed': el => { ui.vid.speed = Number(el.dataset.s); $$('.v-sp button').forEach(b => b.classList.toggle('on', Number(b.dataset.s) === ui.vid.speed)); },
    'vid-chapter': el => { seekVideo(V.chapters[Number(el.dataset.i)].t); if (!ui.vid.playing) playVideo(); },
    'vid-bar': (el, ev) => { const r = el.getBoundingClientRect(); seekVideo((ev.clientX - r.left) / r.width * V.duration); },
    's5-ack': el => { prog().s5.ack = el.checked; commit({ reqs: 's5' }); },

    'def-sel': el => {
      const i = Number(el.dataset.i), p = prog();
      ui.defSel = i;
      if (!p.s6.plan.includes(i)) p.s6.plan.push(i);
      commit({ view: true });
    },
    'copy-fname': () => copyText($('#fname').textContent, 'Fayl nomi nusxalandi.'),
    'self-save': () => {
      const p = prog(), self = {};
      $$('input[data-input="self"]').forEach(r => { self[r.dataset.c] = Number(r.value); });
      p.s6.self = self; p.s6.selfSavedAt = Date.now();
      commit({ view: true });
      toast('O‘z-o‘zini baholash saqlandi.', 'success');
    },
    's6-check': el => {
      const p = prog(), i = Number(el.dataset.i);
      p.s6.checklist = p.s6.checklist.filter(x => x !== i);
      if (el.checked) p.s6.checklist.push(i);
      el.closest('.ck').classList.toggle('on', el.checked);
      commit({ reqs: 's6' });
    },
    'scroll-cert': () => { const c = $('#cert'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    'print': el => {
      /* Faqat bosilgan sertifikat chop etiladi (talaba sahifasida ham, admin oynasida ham):
         sertifikat nusxasi alohida #print-root ga joylanadi, qolgan sahifa chop etishda yashiriladi. */
      const w = (el && el.closest('.cert2-wrap')) || $('#cert');
      const card = w && w.querySelector('.cert2');
      if (!card) { toast('Chop etish uchun sertifikat topilmadi.', 'warn'); return; }
      let root = $('#print-root');
      if (!root) { root = document.createElement('div'); root.id = 'print-root'; document.body.appendChild(root); }
      root.innerHTML = ''; root.appendChild(card.cloneNode(true));
      document.documentElement.classList.add('printing');
      const done = () => { document.documentElement.classList.remove('printing'); root.innerHTML = ''; window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      try { window.print(); } catch (e) { done(); toast('Chop etish bu muhitda mavjud emas.', 'warn'); }
    },

    'seed': () => seedDemo(),
    'grade-sel': el => { ui.gradeSel = el.dataset.id; renderView(); },
    'grade-suggest': () => {
      const u = S.users[ui.gradeSel], s = suggest(u);
      D.rubric.forEach(c => { const inp = $(`form[data-form="grade"] input[name="${c.id}"]`); if (inp) inp.value = s[c.id]; });
      updateGradeSum();
      toast('Progress va test natijasiga asoslangan taklif qo‘yildi. Saqlashni unutmang.', 'info');
    },
    'grade-clear': () => modal({ icon: 'trash', tone: 'danger', title: 'Bahoni o‘chirasizmi?', body: `<p>${esc(S.users[ui.gradeSel].name)} uchun saqlangan baho va izoh o‘chiriladi.</p>`, confirmText: 'O‘chirish', onConfirm: () => { delete S.grades[ui.gradeSel]; commit({ view: true }); toast('Baho o‘chirildi.', 'success'); } }),

    'ed-sel': el => { ui.edSel = Number(el.dataset.i); renderView(); },
    'ed-add': () => { ui.edSel = -1; renderView(); },
    'ed-bank': el => { ui.edBank = el.dataset.b; ui.edSel = 0; renderView(); },
    'ed-del': () => {
      const qs = bankQs();
      if (qs.length <= bankMin()) { toast(`Bu bankda kamida ${bankMin()} ta savol bo‘lishi shart. Avval yangi savol qo‘shing.`, 'error', 'O‘chirib bo‘lmaydi'); return; }
      modal({ icon: 'trash', tone: 'danger', title: `${ui.edSel + 1}-savolni o‘chirasizmi?`, body: `<p>«${esc(qs[ui.edSel].q)}»</p>`, confirmText: 'O‘chirish', onConfirm: () => {
        const arr = bankQs().slice(); arr.splice(ui.edSel, 1); setBank(arr); ui.edSel = Math.max(0, ui.edSel - 1); commit({ view: true }); toast('Savol o‘chirildi.', 'success');
      } });
    },
    'ed-reset': () => modal({ icon: 'reset', tone: 'danger', title: 'Asl savollarni tiklaysizmi?', body: `<p>Barcha tahrirlar o‘chiriladi va ${isFinBank() ? D.finalQuestions.length : D.questions.length} ta asl savol qaytadi.</p>`, confirmText: 'Tiklash', onConfirm: () => { setBank(null); ui.edSel = 0; commit({ view: true }); toast('Asl test banki tiklandi.', 'success'); } }),

    'st-grade': el => { closeModal(); ui.gradeSel = el.dataset.id; navigate('grading'); },
    'st-reset': el => { const u = S.users[el.dataset.id]; modal({ icon: 'reset', tone: 'danger', title: 'Talaba progressini tiklaysizmi?', body: `<p><b>${esc(u.name)}</b> ning barcha progressi, vaqti va bahosi o‘chiriladi.</p>`, confirmText: 'Tiklash', onConfirm: () => { ST.resetProgress(u.id, true); commit({ view: true }); toast('Progress tiklandi.', 'success'); } }); },
    'st-delete': el => { const u = S.users[el.dataset.id]; modal({ icon: 'trash', tone: 'danger', title: 'Talabani o‘chirasizmi?', body: `<p><b>${esc(u.name)}</b> profili, progressi va bahosi butunlay o‘chiriladi.</p>`, confirmText: 'O‘chirish', onConfirm: () => { delete S.users[u.id]; delete S.grades[u.id]; if (ui.gradeSel === u.id) ui.gradeSel = null; commit({ view: true }); toast('Talaba o‘chirildi.', 'success'); } }); },
    'st-export': () => exportCSV()
  };

  function copyText(txt, okMsg) {
    const fail = () => toast('Nusxalab bo‘lmadi — matnni qo‘lda belgilang.', 'warn');
    const fallback = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand('copy'); ta.remove();
        ok ? toast(okMsg, 'success') : fail();
      } catch (e) { fail(); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => toast(okMsg, 'success'), fallback);
    else fallback();
  }

  function saveTopic(i) {
    const f = $('#modal-root form');
    const ic0 = f.querySelector('input[name="icon"]:checked');
    const v = { title: clean(fv(f, 'title')), icon: ic0 ? ic0.value : 'book', body: fv(f, 'body').trim() };
    const e = [];
    if (v.title.length < 3) e.push('Mavzu nomi kamida 3 belgi bo‘lsin.');
    if (v.body.length < 20) e.push('Mavzu matni kamida 20 belgi bo‘lsin.');
    if (e.length) { $('#m-err').innerHTML = `<div class="form-err">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return false; }
    const arr = topicsOf(ui.secSel).map(t => Object.assign({}, t));
    if (i < 0) arr.push(Object.assign({ id: ST.newId('t') }, v));
    else Object.assign(arr[i], v);
    setTopics(ui.secSel, arr);
    commit({ view: true });
    toast(i < 0 ? 'Mavzu qo‘shildi.' : 'Mavzu saqlandi.', 'success');
  }

  function updateGradeSum() {
    let s = 0;
    D.rubric.forEach(c => { const inp = $(`form[data-form="grade"] input[name="${c.id}"]`); if (inp) s += Math.min(c.max, Math.max(0, Number(inp.value) || 0)); });
    const el = $('#grade-sum'); if (el) el.textContent = gradePct(s);
  }

  /* Huquqlar: quyidagi amallar, formalar va filtrlar faqat Admin sessiyasida bajariladi.
     Talaba (hatto DevTools orqali tugma qo‘shsa ham) boshqa a’zolar, kontent yoki sozlamalarni o‘zgartira olmaydi. */
  const ADMIN_ONLY = {
    action: new Set(['m-add', 'm-edit', 'm-view', 'pass-toggle', 'pass-toggle-all', 'pass-copy', 'sec-sel', 'sec-add', 'sec-del', 'sec-restore', 'topic-add', 'topic-edit', 'topic-move', 'topic-del', 'topic-restore', 'data-export', 'data-reset', 'seed', 'grade-sel', 'grade-suggest', 'grade-clear', 'ed-sel', 'ed-add', 'ed-bank', 'ed-del', 'ed-reset', 'st-grade', 'st-reset', 'st-delete', 'st-export', 'task-review', 'task-accept', 'video-remove', 'video-restore', 'task-remove', 'task-restore', 'config-reset', 'cert-tpl-reset', 'cert-view', 'cert-mdel', 'cert-approve', 'cert-approve-all', 'st-list', 'st-open', 'stl-f', 'tasks-f', 'toggle-preview', 'pv-reset']),
    form: new Set(['config', 'cert-tpl', 'cert-quick', 'video-edit', 'task-edit', 'sec-edit', 'grade', 'editor']),
    change: new Set(['data-import', 'cq-user', 'st-group', 'task-f-sec', 'task-f-st', 'stl-sort']),
    input: new Set(['cq-live', 'st-q', 'stl-q', 'task-q', 'cert-q', 'grade-num', 'cert-live'])
  };
  /* Talaba faqat o‘z o‘qish jarayoni va o‘z login/paroliga tegishli formalarni yubora oladi */
  const STUDENT_FORMS = new Set(['subscribe', 'student-login', 'register', 'admin-login', 'task', 'final', 'pass-change', 'login-change', 'self', 's2-q', 'practice', 'report-info', 'ptask', 'stest']);
  function denied(kind, name) {
    if (kind === 'form' && !isAdmin() && S.session && !STUDENT_FORMS.has(name)) { toast('Bu amal faqat Admin (o‘qituvchi) uchun ruxsat etilgan.', 'warn', 'Ruxsat yo‘q'); return true; }
    if (!ADMIN_ONLY[kind].has(name) || isAdmin()) return false;
    toast('Bu amal faqat Admin (o‘qituvchi) uchun ruxsat etilgan.', 'warn', 'Ruxsat yo‘q');
    return true;
  }

  document.addEventListener('click', ev => {
    const el = ev.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    if (!actions[a]) return;
    if (denied('action', a)) { ev.preventDefault(); return; }
    if (a === 'cert-png' && el.dataset.sample && !isAdmin()) return;
    if (el.tagName === 'INPUT') { actions[a](el, ev); return; }
    if (el.disabled) return;
    ev.preventDefault();
    actions[a](el, ev);
  });

  document.addEventListener('change', ev => {
    const el = ev.target;
    const c = el.dataset && el.dataset.change;
    if (!c) return;
    if (denied('change', c)) return;
    if (c === 'lang') { setLang(el.value); return; }
    if (c === 'cq-user') {
      const fm = el.closest('form'), u = S.users[el.value];
      if (fm && u) { fm.elements.name.value = u.name; fm.elements.group.value = u.group || ''; }
      const pv = $('#cq-prev'); if (fm && pv) { pv.innerHTML = cqPreviewHTML(cqData(fm)); if (PREF.lang !== 'uz') translateTree(pv); }
      return;
    }
    if (c === 'opt-sel') { const box = el.closest('.prac-opts'); if (box) box.querySelectorAll('.prac-opt').forEach(l => l.classList.toggle('sel', l.querySelector('input').checked)); return; }
    if (c === 'pt-step') { el.closest('.pt-step').classList.toggle('on', el.checked); return; }
    if (c === 'prac-pick') {
      if (!ui.prac || ui.prac.done) return;
      const k = Number(el.dataset.k);
      ui.prac.picks[k] = Number(el.value);
      $$(`input[name="pq${k}"]`).forEach(r => r.closest('.prac-opt').classList.toggle('sel', r.checked));
      const n = $('#prac-count'); if (n) n.textContent = `${Object.keys(ui.prac.picks).length} / ${ui.prac.items.length} javob berildi`;
      return;
    }
    if (c === 'speech-rate') { PREF.rate = Number(el.value) || 1; savePrefs(); $$('[data-change="speech-rate"]').forEach(x => { if (x !== el) x.value = String(PREF.rate); }); if (document.documentElement.classList.contains('speaking') && CTR.text) { const e0 = CTR.el; speak(CTR.text, CTR.lang, { quiet: true, el: e0 }); } return; }
    const p = S.session ? prog() : null;
    if (c === 's2-ans') { p.s2.answers[el.dataset.i] = Number(el.value); ui.s2checked = false; p.s2.checked = false; p.s2.ack = p.s2.ack && false; commit({ view: true }); }
    else if (c === 's2-mod') { ui.s2f.mod = el.value; $('#plan-body').innerHTML = planRows(); }
    else if (c === 's2-ctrl') { ui.s2f.ctrl = el.value; $('#plan-body').innerHTML = planRows(); }
    else if (c === 'match') { p.s4.match[el.dataset.k] = el.value; ui.matchChecked = false; ST.save(); const b = $('#match-box'); if (b) b.innerHTML = matchBox(); }
    else if (c === 'st-group') { ui.stGroup = el.value; renderView(); }
    else if (c === 'task-f-sec') { ui.taskF.sec = el.value; renderView(); }
    else if (c === 'task-f-st') { ui.taskF.st = el.value; renderView(); }
    else if (c === 'stl-sort') { stlState().sort = STL_SORT[el.value] ? el.value : 'name'; stlRefresh(); }
    else if (c === 'fin-pick') {
      if (!ui.fin) return;
      const qi = Number(el.dataset.q);
      ui.fin.picks[qi] = Number(el.value);
      $$(`input[name="fq${qi}"]`).forEach(r => r.closest('.fq-opt').classList.toggle('sel', r.checked));
      const fs0 = el.closest('.fq'); if (fs0) fs0.classList.add('answered');
      const n = Object.keys(ui.fin.picks).length, tot = finalQs().length;
      const cn = $('#fin-count'); if (cn) cn.textContent = `${n} / ${tot} javob berildi`;
      const b = $('#fin-bar'); if (b) b.style.width = Math.round(n / tot * 100) + '%';
    }
    else if (c === 'data-import') {
      const file = el.files && el.files[0];
      el.value = '';
      if (!file) return;
      if (file.size > 10 * 1024 * 1024) { toast('Fayl juda katta (10 MB dan ortiq).', 'error'); return; }
      const rd = new FileReader();
      rd.onload = () => {
        let d;
        try { d = JSON.parse(rd.result); if (!d || d.app !== 'smart-talim-eok' || typeof d.users !== 'object') throw new Error(); }
        catch (e) { toast('Bu fayl Smart EO‘K JSON eksporti emas yoki buzilgan.', 'error', 'Import bajarilmadi'); return; }
        const n = Object.values(d.users).filter(u => u && u.kind !== 'system').length;
        modal({ icon: 'upload', tone: 'warn', title: 'Ma’lumotlarni import qilasizmi?',
          body: `<p><b>${esc(file.name)}</b>: ${n} ta a’zo${d.exportedAt ? `, eksport sanasi ${fmtDateTime(Date.parse(d.exportedAt))}` : ''}.</p><p>Joriy ${students().length} ta a’zo va barcha kontent shu fayldagilar bilan almashtiriladi.</p>`,
          confirmText: 'Import qilish', onConfirm: () => {
            try { ST.importData(d); } catch (e) { toast(e.message || 'Import bajarilmadi.', 'error'); return; }
            applySectionEdits(); ui.quiz = null; ui.fin = null; ui.finRes = null; ui.edSel = 0; ui.secSel = 's1';
            commit({ view: true }); updateTopbar();
            toast(`${n} ta a’zo va kontent import qilindi.`, 'success', 'Import yakunlandi');
          } });
      };
      rd.onerror = () => toast('Faylni o‘qib bo‘lmadi.', 'error');
      rd.readAsText(file);
    }
  });

  document.addEventListener('toggle', ev => {
    const d = ev.target;
    if (d && d.dataset && d.dataset.goals && S.session) { S.ui['goals-' + d.dataset.goals] = d.open; ST.save(); }
  }, true);

  document.addEventListener('input', ev => {
    const el = ev.target, k = el.dataset && el.dataset.input;
    if (el.closest && el.closest('form[data-form="pass-change"]')) updatePwRules();
    if (!k) return;
    if (ADMIN_ONLY.input.has(k) && !isAdmin()) return;
    if (k === 's2-q') { ui.s2f.q = el.value; $('#plan-body').innerHTML = planRows(); }
    else if (k === 'cq-live') {
      const fm = el.closest('form'); if (!fm) return;
      /* sana o‘zgarsa, amal qilish muddati (qo‘lda o‘zgartirilmagan bo‘lsa) sozlamadagi oylar bo‘yicha suriladi */
      if (el.name === 'valid') el.dataset.touched = '1';
      if (el.name === 'date' && !fm.elements.valid.dataset.touched) { const at = parseDay(el.value), m = certMonths(); if (!isNaN(at)) fm.elements.valid.value = m ? dateInput(addMonths(at, m)) : ''; }
      const pv = $('#cq-prev'); if (pv) { pv.innerHTML = cqPreviewHTML(cqData(fm)); if (PREF.lang !== 'uz') translateTree(pv); }
    }
    else if (k === 'rep-live') {
      const fm = el.closest('form'); if (!fm) return;
      const r = { name: fv(fm, 'name'), group: fv(fm, 'group'), teacher: fv(fm, 'teacher'), theme: fv(fm, 'theme') || TR.report.theme, year: fv(fm, 'year') || '2026' };
      const box = $('#titul-prev'), fn = $('#rep-file');
      if (box) { box.innerHTML = titulHTML(r); if (PREF.lang !== 'uz') translateTree(box); }
      if (fn) fn.textContent = repFile(r) + '.pdf';
    }
    else if (k === 'self') {
      const c = D.rubric.find(x => x.id === el.dataset.c);
      $('#out-' + c.id).textContent = `${fmtPts(Number(el.value))} / ${c.max}`;
      let s = 0; $$('input[data-input="self"]').forEach(r => { s += Number(r.value); });
      $('#self-total').textContent = gradePct(s);
    } else if (k === 'grade-num') updateGradeSum();
    else if (k === 'task-len') { const id = el.closest('form').dataset.sec, m = $('#task-len-' + id), min = Number(el.dataset.min) || 0, n = el.value.trim().length; if (m) { m.textContent = `${n} / ${min} belgi (minimum)`; m.classList.toggle('ok', n >= min); } }
    else if (k === 'cert-live') { const fm = el.closest('form'), box = $('#cert-preview'); if (fm && box) box.innerHTML = certPreview(Object.assign({}, ST.defaultSettings(), SET(), readCertForm(fm))); }
    else if (k === 'stl-q') { stlState().q = el.value; stlRefresh(); }
    else if (k === 'task-q') { ui.taskF.q = el.value; const items = taskShown(taskItems()), l = $('#task-list'), n = $('#task-count'); if (l) l.innerHTML = taskCards(items); if (n) n.textContent = items.length + ' ta javob'; }
    else if (k === 'cert-q') { const q = el.value.trim().toLowerCase(), t = $('#tbl-' + el.dataset.tbl); if (t) $$('tbody tr', t).forEach(tr => { tr.hidden = !!q && !String(tr.dataset.s || '').includes(q); }); }
    else if (k === 'st-q') { ui.stQ = el.value; const b = $('#members-body'); if (b) b.innerHTML = memberRows(); }
    if (k === 'pw-meter') {
      const m = $('#' + el.dataset.meter);
      if (m) { const s = el.value ? passScore(el.value) : -1; m.dataset.s = s; m.querySelector('span').textContent = s < 0 ? 'Parol kuchliligi' : PASS_LBL[s]; }
    }
  });

  document.addEventListener('submit', ev => {
    const f = ev.target, k = f.dataset.form;
    if (!k) return;
    ev.preventDefault();
    if (denied('form', k)) return;
    if (k === 'student-login') studentLogin(f);
    else if (k === 'register') register(f);
    else if (k === 'admin-login') adminLogin(f);
    else if (k === 'modal') actions['modal-ok']();
    else if (k === 'task') {
      const id = f.dataset.sec, t = taskOf(id), txt = fv(f, 'answer').trim(), min = Number(t && t.min) || 80;
      if (txt.length < min) { $('#task-err-' + id).innerHTML = `<div class="form-err" role="alert">${ic('alert')}<span>Javob juda qisqa: ${txt.length} belgi. Kamida ${min} belgi yozing yoki «Bajardim deb tasdiqlash» tugmasidan foydalaning.</span></div>`; return; }
      saveTask(id, txt, false);
    }
    else if (k === 'final') submitFinal();
    else if (k === 'ptask') {
      if (isAdmin() && !isPreview()) { toast('Amaliy topshiriqlarni talaba bajaradi (admin «Talaba rejimi»da sinab ko‘rishi mumkin).', 'info'); return; }
      const sid = f.dataset.s, t = ptList(sid).find(x => x.id === f.dataset.t);
      if (!t) return;
      const p = prog(), st = ptSt(p, sid), was = !!(st[t.id] && st[t.id].done);
      let ans, ok, text;
      if (t.k === 'text') {
        ans = clean(fv(f, 'ans')); const min = t.min || 40;
        ok = ans.length >= min; text = ok ? 'Javob saqlandi — topshiriq bajarildi.' : `Javob juda qisqa: ${ans.length}/${min} belgi. Fikringizni to‘liqroq yozing.`;
        if (!ok && was) { ok = true; ans = (st[t.id] || {}).ans; text = `Javob juda qisqa (${min} belgidan kam) — oldingi javob saqlanib qoldi.`; }
      } else if (t.k === 'choice') {
        const v = f.querySelector('input[name="ans"]:checked');
        if (!v) { ui.ptMsg = { sec: sid, t: t.id, type: 'no', text: 'Avval javob variantini tanlang.' }; ui.ptOpen = { sec: sid, t: t.id }; renderView(); return; }
        ans = Number(v.value); ok = ans === t.a || was;
        text = ans === t.a ? 'To‘g‘ri! Topshiriq bajarildi.' : was ? 'Bu javob noto‘g‘ri, lekin topshiriq avval to‘g‘ri bajarilgan.' : 'Noto‘g‘ri javob. Mavzuni yana bir bor ko‘rib chiqib, qayta urinib ko‘ring.';
        if (ans !== t.a && was) ans = t.a;
      } else {
        ans = [...f.querySelectorAll('input[name="st"]:checked')].map(x => Number(x.value));
        ok = ans.length >= t.s.length; text = ok ? 'Barcha qadamlar bajarildi — topshiriq yakunlandi.' : `Qadamlar saqlandi: ${ans.length}/${t.s.length}. Qolgan qadamlarni ham bajaring.`;
      }
      st[t.id] = { done: ok, ans, at: Date.now() };
      const list = ptList(sid), next = ok && !was ? list.find(x => !(st[x.id] && st[x.id].done)) : null;
      ui.ptMsg = { sec: sid, t: t.id, type: ok ? 'ok' : 'no', text };
      ui.ptOpen = { sec: sid, t: next && next.id !== t.id && ok ? next.id : t.id };
      if (next && ok) ui.ptMsg = { sec: sid, t: next.id, type: 'ok', text: `«${t.t}» bajarildi. Keyingi topshiriq: ${list.indexOf(next) + 1}-topshiriq.` };
      const d = ptDone(p, sid);
      if (ok && !was && d >= list.length) toast(`Barcha ${list.length} ta amaliy topshiriq bajarildi!`, 'success');
      commit({ view: true });
      const card = $('#pt-' + sid), op = card && card.querySelector('details[open]');
      if (op) op.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    else if (k === 'stest') {
      const sid = f.dataset.s, items = ui.stestDraft && ui.stestDraft[sid];
      if (!items) return;
      const picks = {}; let miss = 0;
      items.forEach((_, k2) => { const v = f.querySelector(`input[name="q${k2}"]:checked`); if (v) picks[k2] = Number(v.value); else miss++; });
      if (miss) { toast(`Yana ${miss} ta savolga javob bering.`, 'warn'); return; }
      const score = items.filter((it, k2) => it.opts[picks[k2]] && it.opts[picks[k2]].ok).length, pct = Math.round(score / items.length * 100);
      ui.stest = { sec: sid, items, picks, done: true };
      if (!(isAdmin() && !isPreview())) {
        const st = stSt(prog(), sid);
        st.attempts++; st.last = pct; st.at = Date.now(); st.best = Math.max(st.best || 0, pct);
      }
      toast(pct >= PASS_PCT ? `Bo‘lim testi topshirildi: ${pct}%.` : `Natija: ${pct}%. O‘tish bali — ${PASS_PCT}%. Qayta urinib ko‘ring.`, pct >= PASS_PCT ? 'success' : 'warn');
      commit({ view: true });
      const c2 = $('#stest-' + sid); if (c2) c2.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    else if (k === 'practice') {
      if (!ui.prac) return;
      const miss = ui.prac.items.length - Object.keys(ui.prac.picks).length;
      if (miss > 0) { toast(`Yana ${miss} ta savolga javob bering.`, 'warn'); return; }
      ui.prac.done = true; renderView(); const pc = $('#prac-card'); if (pc) pc.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    else if (k === 'report-info') {
      const u = cur(); if (!u) return;
      const y = clean(fv(f, 'year'));
      u.reportInfo = { name: clean(fv(f, 'name')), group: clean(fv(f, 'group')), teacher: clean(fv(f, 'teacher')), theme: clean(fv(f, 'theme')) || TR.report.theme, year: /^\d{4}$/.test(y) ? y : '2026' };
      commit(); toast('Titul varaq ma’lumotlari saqlandi.', 'success');
    }
    else if (k === 'config') {
      const v = { platform: clean(fv(f, 'platform')), course: clean(fv(f, 'course')), org: clean(fv(f, 'org')), signer: clean(fv(f, 'signer')), certPass: Number(fv(f, 'certPass')) };
      const e = [];
      if (v.platform.length < 2) e.push('Platforma nomini kiriting.');
      if (v.course.length < 5) e.push('Kurs nomi kamida 5 belgi bo‘lsin.');
      if (!Number.isInteger(v.certPass) || v.certPass < 1 || v.certPass > 100) e.push('O‘tish foizi 1 dan 100 gacha butun son bo‘lsin.');
      if (e.length) { $('#cfg-err').innerHTML = `<div class="form-err">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return; }
      if (!v.signer) v.signer = ST.defaultSettings().signer;
      S.settings = Object.assign({}, S.settings, v);
      commit({ view: true }); updateTopbar();
      toast('Sozlamalar saqlandi.', 'success');
    }
    else if (k === 'cert-tpl') {
      const v = readCertForm(f), e = [];
      if (v.platform.length < 2) e.push('Platforma nomini kiriting.');
      if (v.course.length < 5) e.push('Kurs nomi kamida 5 belgi bo‘lsin.');
      if (v.certTitle.length < 2) e.push('Sertifikat sarlavhasini kiriting.');
      if (!Number.isInteger(v.certPass) || v.certPass < 1 || v.certPass > 100) e.push('O‘tish bali 1 dan 100 gacha butun son bo‘lsin.');
      if (!Number.isInteger(v.certValidMonths) || v.certValidMonths < 0 || v.certValidMonths > 120) e.push('Amal qilish muddati 0 dan 120 oygacha butun son bo‘lsin (0 — muddatsiz).');
      if (e.length) { $('#cert-err').innerHTML = `<div class="form-err" role="alert">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return; }
      if (!v.signer) v.signer = ST.defaultSettings().signer;
      S.settings = Object.assign({}, S.settings, v);
      commit({ view: true }); updateTopbar();
      toast('Sertifikat shabloni saqlandi — yangi va mavjud sertifikatlar shu ko‘rinishda chiqadi.', 'success');
    }
    else if (k === 'video-edit') {
      const url = fv(f, 'url').trim(), pv = parseVideo(url), e = [];
      const dm = fv(f, 'dur').trim().match(/^(?:(\d+):)?(\d{1,3})(?::(\d{1,2}))?$/);
      if (!url) e.push('Video havolasini yoki fayl yo‘lini kiriting (yoki «Videoni olib tashlash»dan foydalaning).');
      else if (!pv) e.push('Havola tanilmadi. YouTube, Vimeo yoki .mp4/.webm/.ogg (https:// yoki assets/videos/…) bo‘lishi kerak.');
      const title = clean(fv(f, 'title'));
      if (title.length < 3) e.push('Video sarlavhasini kiriting.');
      if (fv(f, 'dur').trim() && !dm) e.push('Davomiylikni 11:40 ko‘rinishida kiriting.');
      if (e.length) { $('#va-err').innerHTML = `<div class="form-err">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return; }
      let dur = 0;
      if (dm) { const parts = fv(f, 'dur').trim().split(':').map(Number); dur = parts.reduce((a, x) => a * 60 + x, 0); }
      C().videos[ui.secSel] = { url, title, author: clean(fv(f, 'author')), dur, note: fv(f, 'note').trim() };
      commit({ view: true });
      toast('Video saqlandi — talabalar yangi videoni ko‘radi.', 'success');
    }
    else if (k === 'task-edit') {
      const v = { title: clean(fv(f, 'title')), prompt: fv(f, 'prompt').trim(), steps: fv(f, 'steps').split('\n').map(x => x.trim()).filter(Boolean), min: Math.round(Number(fv(f, 'min')) || 80) };
      const e = [];
      if (v.title.length < 3) e.push('Topshiriq nomi kamida 3 belgi bo‘lsin.');
      if (v.prompt.length < 10 && !v.steps.length) e.push('Topshiriq shartini yoki qadamlarini yozing.');
      if (v.min < 10 || v.min > 5000) e.push('Minimal uzunlik 10–5000 belgi oralig‘ida bo‘lsin.');
      if (e.length) { $('#ta-err').innerHTML = `<div class="form-err">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return; }
      C().tasks[ui.secSel] = v;
      commit({ view: true });
      toast('Amaliy topshiriq saqlandi.', 'success');
    }
    else if (k === 'cert-quick') {
      const d = cqData(f), name = d.name, at = d.at, uid = d.uid, box = $('#cq-err');
      const e = [];
      if (name.length < 3) e.push('Ism-familiyani kiriting (kamida 3 belgi).');
      if (isNaN(at)) e.push('Sanani to‘g‘ri tanlang.');
      if (d.validRaw && (isNaN(d.valid) || (!isNaN(at) && d.valid <= at))) e.push('Amal qilish muddati berilgan sanadan keyin bo‘lsin.');
      if (e.length) { if (box) box.innerHTML = `<div class="form-err" role="alert">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return; }
      /* Talaba tanlanmagan, lekin ism ro‘yxatdagi bitta talabaga to‘liq mos kelsa — sertifikat o‘sha talabaga beriladi */
      let id = uid && S.users[uid] ? uid : '';
      if (!id) { const same = students().filter(u => u.name.trim().toLowerCase() === name.toLowerCase()); if (same.length === 1) id = same[0].id; }
      const r = quickIssue({ uid: id, name, at, validUntil: d.validRaw ? d.valid : null, group: d.group, course: d.course, note: d.note });
      ui.cqLast = r.c.manual ? { mid: r.c.mid } : { uid: id };
      commit({ view: true });
      toast(`Sertifikat berildi: ${r.c.name}. ID: ${r.c.id}`, 'success', 'Sertifikat berildi');
      openCertView(id, r.c.manual ? r.c.mid : '');
    }
    else if (k === 'subscribe') {
      const em = clean(fv(f, 'email')).toLowerCase(), out = $('#lp-sub-msg');
      if (!out) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { out.className = 'lp-sub-msg err'; out.innerHTML = `${ic('alert')}<span>Email manzilini to‘g‘ri kiriting (masalan, ism@example.com).</span>`; f.elements.email.focus(); return; }
      S.subs = Array.isArray(S.subs) ? S.subs : [];
      const had = S.subs.some(x => x.email === em);
      if (!had) S.subs.push({ email: em, at: Date.now() });
      ST.save(); f.reset();
      out.className = 'lp-sub-msg ok';
      out.innerHTML = `${ic('checkCircle')}<span>${had ? 'Bu manzil allaqachon obuna bo‘lgan.' : 'Rahmat! Manzilingiz obunachilar ro‘yxatiga qo‘shildi.'}</span>`;
    }
    else if (k === 'login-change') {
      if (isAdmin()) return;
      const u = cur(), needCur = u.pass != null || !!u.passHash;
      const nl = fv(f, 'nl').trim(), curP = f.elements.namedItem('lcur') ? fv(f, 'lcur') : '';
      const e = [];
      if (!loginOk(nl)) e.push('Login 3–24 belgi bo‘lsin: lotin harflari, raqamlar va . _ - belgilari.');
      else if (nl.toLowerCase() === String(u.login || '').toLowerCase()) e.push('Yangi login joriy logindan farq qilsin.');
      else if (nl.toLowerCase() === ADMIN_LOGIN.toLowerCase() || (ST.findByLogin(nl) && ST.findByLogin(nl).id !== u.id)) e.push('Bu login band. Boshqa login tanlang.');
      if (needCur && !curP) e.push('Tasdiqlash uchun joriy parolni kiriting.');
      else if (needCur && !ST.checkPass(u, curP)) e.push('Joriy parol noto‘g‘ri.');
      if (e.length) { $('#lc-err').innerHTML = `<div class="form-err" role="alert">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return; }
      u.login = nl; u.loginChangedAt = Date.now();
      commit({ view: true }); updateSidebar();
      toast(`Yangi login: @${nl}. Keyingi kirishda shu logindan foydalaning.`, 'success', 'Login o‘zgartirildi');
    }
    else if (k === 'pass-change') {
      if (isAdmin()) return;
      const u = cur(), needCur = u.pass != null || !!u.passHash;
      const curP = f.elements.namedItem('cur') ? fv(f, 'cur') : '', np = fv(f, 'np'), np2 = fv(f, 'np2');
      const e = [];
      if (needCur && !curP) e.push('Joriy parolni kiriting.');
      else if (needCur && !ST.checkPass(u, curP)) e.push('Joriy parol noto‘g‘ri.');
      e.push(...passProblems(np));
      if (np && needCur && np === curP) e.push('Yangi parol joriy paroldan farq qilsin.');
      if (np !== np2) e.push('Yangi parol va tasdiqlash bir xil emas.');
      if (e.length) { $('#pc-err').innerHTML = `<div class="form-err" role="alert">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return; }
      u.pass = np; u.passChangedAt = Date.now(); u.passBy = 'student'; delete u.passHash;
      commit({ view: true });
      toast('Yangi parol darhol kuchga kirdi. Keyingi kirishda shu paroldan foydalaning.', 'success', 'Parol o‘zgartirildi');
    } else if (k === 'sec-edit') {
      const { v, e } = readSecForm(f);
      if (e.length) { $('#sec-err').innerHTML = `<div class="form-err">${ic('alert')}<span>${e.map(esc).join('<br>')}</span></div>`; return; }
      const c = customSec(ui.secSel);
      if (c) Object.assign(c, v);
      else { C().sections[ui.secSel] = { title: v.title, short: v.short, lead: v.lead }; applySectionEdits(); }
      commit({ view: true }); updateTopbar();
      toast('Bo‘lim saqlandi.', 'success');
    }
    else if (k === 'grade') {
      const scores = {}; let bad = null;
      D.rubric.forEach(c => {
        const v = Number(fv(f, c.id));
        if (isNaN(v) || v < 0 || v > c.max || Math.round(v * 2) !== v * 2) bad = c;
        scores[c.id] = Math.min(c.max, Math.max(0, isNaN(v) ? 0 : v));
      });
      if (bad) { toast(`«${bad.title}» uchun 0 dan ${bad.max} gacha, 0,5 qadamli ball kiriting.`, 'error', 'Noto‘g‘ri qiymat'); return; }
      S.grades[ui.gradeSel] = { scores, comment: fv(f, 'comment').trim(), at: Date.now(), by: 'admin' };
      commit({ view: true });
      toast(`Baho saqlandi: ${gradePct(gradeTotal(ui.gradeSel))}`, 'success');
    } else if (k === 'editor') {
      const o = [0, 1, 2, 3].map(j => fv(f, 'o' + j).trim());
      const q = { q: fv(f, 'q').trim(), o, a: Number((f.querySelector('input[name="a"]:checked') || { value: 0 }).value), e: fv(f, 'e').trim() };
      if (isFinBank()) q.s = fv(f, 's') || 's1'; else q.p = fv(f, 'p').trim();
      const errs = [];
      if (q.q.length < 8) errs.push('Savol matni kamida 8 belgi bo‘lsin.');
      if (o.some(x => !x)) errs.push('Barcha 4 variantni to‘ldiring.');
      if (new Set(o.map(x => x.toLowerCase())).size < 4) errs.push('Variantlar bir-biridan farq qilsin.');
      if (!isFinBank() && !q.p) errs.push('Tayanch tamoyilni kiriting.');
      if (q.e.length < 15) errs.push('Izoh kamida 15 belgi bo‘lsin — talaba «nima uchun»ni tushunishi kerak.');
      if (errs.length) { $('#ed-err').innerHTML = `<div class="form-err">${ic('alert')}<span>${errs.map(esc).join('<br>')}</span></div>`; return; }
      const arr = bankQs().map(x => ({ ...x, o: x.o.slice() }));
      if (ui.edSel === -1) { arr.push(q); ui.edSel = arr.length - 1; } else arr[ui.edSel] = q;
      setBank(arr);
      commit({ view: true });
      toast('Savol saqlandi.', 'success');
    }
  });

  document.addEventListener('keydown', ev => {
    if (S.session && ev.altKey && !ev.ctrlKey && !ev.metaKey && (ev.code === 'KeyA' || ev.code === 'KeyS')) {
      ev.preventDefault();
      if (ev.code === 'KeyA') openA11y(); else speakToggle();
      return;
    }
    if (ev.key === 'Tab' && $('#modal-root .modal')) {
      const box = $('#modal-root .modal');
      const fo = $$('button:not([disabled]), [href], input:not([type=hidden]):not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', box).filter(x => x.getClientRects().length);
      if (fo.length) {
        const a = document.activeElement, first = fo[0], last = fo[fo.length - 1];
        if (!box.contains(a)) { ev.preventDefault(); first.focus(); }
        else if (ev.shiftKey && a === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && a === last) { ev.preventDefault(); first.focus(); }
      }
    }
    if (ev.key === 'Escape') {
      if (document.documentElement.classList.contains('speaking')) { stopSpeak(); if (!$('#modal-root').innerHTML) return; }
      if ($('#modal-root').innerHTML) { closeModal(); return; }
      if (ui.wide) { toggleWide(); return; }
      if (ui.drawer) actions['close-drawer']();
    }
    if (ui.route === 's3' && S.session && !$('#modal-root').innerHTML) {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      if (ev.key === 'ArrowRight') { ev.preventDefault(); goSlide(ui.slide + 1); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); goSlide(ui.slide - 1); }
    }

  });

  window.addEventListener('hashchange', () => {
    if (!S.session) return;
    const r = location.hash.replace('#', '') || 'dashboard';
    if (r !== curPath()) navigate(r);
  });

  /* ---------------- vaqt hisoblagich ---------------- */
  setInterval(() => {
    if (!S.session || document.hidden) return;
    if (isAdmin() && !isPreview()) return;
    const u = cur();
    u.time.total++;
    u.time.sec[ui.route] = (u.time.sec[ui.route] || 0) + 1;
    u.lastSeen = Date.now();
    const t = $('#timer-val');
    if (t) t.textContent = fmtDur(u.time.total);
    if (u.time.total % 10 === 0) ST.save();
  }, 1000);
  window.addEventListener('beforeunload', () => { if (S.session) ST.save(); });
  /* Sahifadan chiqib (boshqa saytga o‘tib) «Orqaga» bilan qaytilsa, brauzer sahifani xotiradan (bfcache) tiklaydi —
     bu holatda ham sessiya tugaydi va kirish oynasi ochiladi. F5 (qayta yuklash) sessiyani saqlaydi. */
  window.addEventListener('pageshow', e => {
    if (!e.persisted || !S.session) return;
    try { stopVideo(true); setCtr(false); } catch (err) { /* */ }
    if ($('#modal-root').innerHTML) closeModal();
    ST.endSession(); ST.save();
    ui.loginTab = 'student'; ui.loginErr = '';
    history.replaceState(null, '', location.pathname + location.search);
    render();
    translateAll();
  });
  window.addEventListener('storage', e => { if (e.key === ST.KEY) toast('Kurs boshqa oynada o‘zgardi. Yangilash uchun sahifani qayta yuklang.', 'info'); });

  /* ---------------- ishga tushirish ---------------- */
  (function boot() {
    applySectionEdits();
    if (S.session && S.session.role === 'student' && !S.users[S.session.id]) S.session = null;
    if (S.session) {
      const { base, topic } = parseRoute(location.hash);
      if (routeAllowed(base)) { ui.route = base; ui.topic = topic && topicOpen(base, topic) ? topic : null; if (ui.topic) markTopicRead(base, ui.topic); }
      history.replaceState(null, '', '#' + curPath());
    } else if (location.hash) {
      /* Kirmagan foydalanuvchi to‘g‘ridan-to‘g‘ri bo‘lim havolasini ochsa — maqsad eslab qolinadi va kirish oynasi ochiladi */
      const { base } = parseRoute(location.hash);
      history.replaceState(null, '', location.pathname + location.search);
      if (base && base !== 'dashboard') {
        const sec = SECS.find(s => s.id === base);
        ui.bootAuth = ADMIN_ROUTES.includes(base) ? ['admin', { route: base }] : ['student', { route: base, label: sec ? sec.title : base === 'final' ? 'Yakuniy sinov' : '' }];
      }
    }
    render();
    translateAll();
    if (ui.bootAuth) { openAuth(ui.bootAuth[0], ui.bootAuth[1]); ui.bootAuth = null; }
  })();
})();
