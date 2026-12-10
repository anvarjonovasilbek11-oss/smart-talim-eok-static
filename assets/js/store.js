/* ==========================================================
   Holat ombori: sessiya, a’zolar, progress, baholar va kontent.
   Hammasi localStorage’da — sahifa yangilansa ham saqlanadi.

   Tuzilma (version 2):
   {
     version, session,
     users:   { [id]: { id, name, login, group, pass, passChangedAt, kind,
                        created, lastSeen, time, progress } },
     grades:  { [userId]: { scores, comment, at, by } },
     questions: null | [ test savollari ]          — admin tahriri
     content: { sections: { s1: {title, short, lead}, ... },   — asosiy bo‘lim tahrirlari
                topics:   { s1: [ {id, title, icon, body} ] }, — mavzular
                custom:   [ {id, title, short, lead, icon, color, topics: [...] } ] },
     ui
   }
   ========================================================== */
window.EOK_STORE = (function () {
  'use strict';
  const KEY = 'smart-eok-trich:v1';
  const VERSION = 2;

  function emptyContent() { return { sections: {}, topics: {}, custom: [], videos: {}, tasks: {} }; }
  /* Admin «Sozlamalar»: platforma va sertifikat parametrlari */
  function defaultSettings() {
    return {
      platform: 'Smart EO‘K', course: 'Smart ta’lim va o‘qitish tamoyillari', org: 'Smart ta’lim va o‘qitish tamoyillari', signer: 'Kurs o‘qituvchisi', certPass: 60,
      /* sertifikat shabloni (Admin → Sertifikat) */
      certTitle: 'SERTIFIKAT', certIntro: 'ushbu sertifikat', certBody: 'ga quyidagi kursni muvaffaqiyatli tamomlagani uchun berildi:', certNote: '',
      signerRole: 'Mas’ul shaxs', certTheme: 'indigo',
      certValidMonths: 12,   // amal qilish muddati (oy); 0 — muddatsiz
      showPct: true, showDate: true, showSteps: true, showId: true, showSeal: true
    };
  }
  function defaults() {
    return { version: VERSION, session: null, users: {}, grades: {}, questions: null, finalQuestions: null, content: emptyContent(), settings: defaultSettings(), manualCerts: [], subs: [], ui: { collapsed: false } };
  }

  function newProgress() {
    return {
      s1: { opened: [], ack: false, done: false, doneAt: null },
      s2: { answers: {}, checked: false, ack: false, done: false, doneAt: null },
      s3: { parts: [], slides: [], done: false, doneAt: null },
      s4: { best: 0, attempts: 0, history: [], match: {}, matchDone: false, done: false, doneAt: null },
      s5: { watched: [], pos: 0, platform: 'moodle', ack: false, done: false, doneAt: null },
      s6: { plan: [], checklist: [], self: null, selfSavedAt: null, done: false, doneAt: null },
      custom: {},
      topics: {},   // { secId: [o‘qilgan mavzu id’lari] }
      videos: {},   // { secId: ko‘rilgan vaqt }
      tasks: {},    // { secId: { text, at, status, comment, reviewedAt } }
      prac: {},     // { secId: { t1: { done, ans, at } } } — 10 ta amaliy topshiriq
      stest: {},    // { secId: { best, attempts, last, at } } — bo‘lim testi
      final: { best: 0, attempts: 0, history: [], cert: null, request: null }   // request: { at, pct, status: 'pending' | 'approved' }
    };
  }

  /* Eski (v1) profillardagi parollarni tekshirish uchun oddiy xesh. */
  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return 'h' + h.toString(36);
  }
  const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const normLogin = s => String(s || '').trim().toLowerCase();
  const newId = p => (p || 'u') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function slugLogin(name, taken) {
    const map = { 'o‘': 'o', 'g‘': 'g', 'oʻ': 'o', 'gʻ': 'g', "o'": 'o', "g'": 'g', 'sh': 'sh', 'ch': 'ch' };
    let base = String(name || 'talaba').toLowerCase();
    Object.keys(map).forEach(k => { base = base.split(k).join(map[k]); });
    base = base.replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 20) || 'talaba';
    let l = base, i = 2;
    while (taken.has(l)) l = base + i++;
    taken.add(l);
    return l;
  }

  function migrate(s) {
    s.content = Object.assign(emptyContent(), s.content || {});
    s.content.sections = s.content.sections || {};
    s.content.topics = s.content.topics || {};
    s.content.custom = Array.isArray(s.content.custom) ? s.content.custom : [];
    s.content.videos = s.content.videos || {};
    s.content.tasks = s.content.tasks || {};
    s.settings = Object.assign(defaultSettings(), s.settings || {});
    /* eski fan nomi (TRICH) saqlangan bo‘lsa — yangi kurs nomiga almashtiriladi */
    ['org', 'course', 'certBody', 'certNote', 'signerRole'].forEach(k => { if (/TRICH|resurslarni ishlab chiqish/i.test(String(s.settings[k] || ''))) s.settings[k] = defaultSettings()[k]; });
    if (!Array.isArray(s.finalQuestions)) s.finalQuestions = null;
    const taken = new Set(Object.values(s.users).map(u => normLogin(u.login)).filter(Boolean));
    Object.values(s.users).forEach(u => {
      const base = newProgress();
      u.progress = u.progress || {};
      Object.keys(base).forEach(k => { u.progress[k] = Object.assign(base[k], u.progress[k] || {}); });
      /* v1: 1-bo‘lim bloklari indeks bilan saqlangan edi → mavzu id’lari */
      u.progress.s1.opened = (u.progress.s1.opened || []).map(x => typeof x === 'number' ? 'b' + (x + 1) : x);
      /* v2: barcha yo‘nalishlar mavzulari yagona p.topics da (1-yo‘nalish bloklari, 3-yo‘nalish ma’ruza qismlari, qo‘shimchalar) */
      const T = u.progress.topics;
      const merge = (k, arr) => { T[k] = Array.from(new Set((T[k] || []).concat(arr || []))); };
      merge('s1', u.progress.s1.opened);
      merge('s3', (u.progress.s3.parts || []).map(x => typeof x === 'number' ? 'l' + (x + 1) : x));
      Object.keys(u.progress.custom || {}).forEach(k => merge(k, u.progress.custom[k].read));
      u.progress.final = Object.assign({ best: 0, attempts: 0, history: [], cert: null, request: null }, u.progress.final || {});
      u.time = u.time || { total: 0, sec: {} };
      u.time.sec = u.time.sec || {};
      if (u.kind === 'system') return;
      if (!u.login) u.login = slugLogin(u.name, taken);
      /* v1: parol xeshlangan edi. Endi amaldagi parol ochiq saqlanadi (admin ko‘rishi uchun);
         eski xesh birinchi muvaffaqiyatli kirishda ochiq parolga almashtiriladi. */
      if ((s.version || 1) < 2 && u.pass) { u.passHash = u.pass; u.pass = null; }
    });
    s.version = VERSION;
    return s;
  }

  function normalize(d) {
    const s = Object.assign(defaults(), d || {});
    s.ui = Object.assign(defaults().ui, (d && d.ui) || {});
    s.users = s.users && typeof s.users === 'object' ? s.users : {};
    s.grades = s.grades && typeof s.grades === 'object' ? s.grades : {};
    if (!Array.isArray(s.questions)) s.questions = null;
    /* Admin tezkor bergan, ro‘yxatda yo‘q shaxslarga sertifikatlar */
    s.manualCerts = Array.isArray(s.manualCerts) ? s.manualCerts.filter(c => c && c.id && c.name) : [];
    s.subs = Array.isArray(s.subs) ? s.subs.filter(x => x && typeof x.email === 'string' && x.email.includes('@')).map(x => ({ email: x.email, at: Number(x.at) || Date.now() })) : [];
    return migrate(s);
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      return normalize(JSON.parse(raw));
    } catch (e) {
      return defaults();
    }
  }

  /* ---------- Sessiya: faqat shu tab (oyna) uchun ----------
     Sessiya localStorage’ga YOZILMAYDI — u sessionStorage’da saqlanadi va tab/oyna yopilganda brauzer uni o‘chiradi.
     Qo‘shimcha himoya: sahifa «qayta yuklash» (F5) bilan emas, boshqa yo‘l bilan ochilsa
     (yopilgan tabni tiklash, brauzerni qayta ochish, manzilni qayta kiritish, tashqi saytdan qaytish) —
     sessiya bekor qilinadi va kirish oynasi ko‘rsatiladi. Qoida talaba, admin va boshqa barcha rollar uchun bir xil. */
  const SKEY = KEY + ':session';
  function navType() {
    try {
      const e = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (e && e.type) return e.type;            // 'navigate' | 'reload' | 'back_forward' | 'prerender'
      if (performance.navigation) return performance.navigation.type === 1 ? 'reload' : performance.navigation.type === 2 ? 'back_forward' : 'navigate';
    } catch (e) { /* */ }
    return 'navigate';
  }
  const validSession = x => !!(x && typeof x === 'object' && (x.role === 'admin' || (x.role === 'student' && typeof x.id === 'string')));
  function readSession() {
    try {
      const raw = sessionStorage.getItem(SKEY);
      if (!raw) return null;
      if (navType() !== 'reload') { sessionStorage.removeItem(SKEY); return null; }
      const x = JSON.parse(raw);
      return validSession(x) ? x : null;
    } catch (e) { return null; }
  }
  function writeSession(x) {
    try { if (x) sessionStorage.setItem(SKEY, JSON.stringify(x)); else sessionStorage.removeItem(SKEY); } catch (e) { /* */ }
  }

  const state = load();
  /* eski versiyalar sessiyani localStorage’da saqlagan — u endi hisobga olinmaydi */
  state.session = readSession();
  let saveOK = true;

  function save() {
    writeSession(state.session);
    try { localStorage.setItem(KEY, JSON.stringify(Object.assign({}, state, { session: null }))); saveOK = true; }
    catch (e) { saveOK = false; }
    return saveOK;
  }
  /* Sessiyani darhol tugatish (sahifadan chiqib, bfcache orqali qaytilganda) */
  function endSession() { state.session = null; writeSession(null); }

  function createUser(id, f) {
    f = f || {};
    const u = {
      id, name: f.name || '', login: f.login || '', group: f.group || '', pass: f.pass || null, passChangedAt: null,
      kind: f.kind || 'student', created: Date.now(), lastSeen: f.lastSeen || null,
      time: { total: 0, sec: {} }, progress: newProgress()
    };
    state.users[id] = u;
    return u;
  }

  function findByLogin(login) {
    const l = normLogin(login);
    if (!l) return null;
    return Object.values(state.users).find(u => u.kind !== 'system' && normLogin(u.login) === l) || null;
  }

  function checkPass(u, pass) {
    if (!u) return false;
    if (u.pass != null) return u.pass === pass;
    if (u.passHash) {
      if (u.passHash !== hash(pass)) return false;
      u.pass = pass; delete u.passHash;          // eski profilni yangilash
      return true;
    }
    return false;
  }

  function resetProgress(id, withGrade) {
    const u = state.users[id];
    if (!u) return;
    u.progress = newProgress();
    u.time = { total: 0, sec: {} };
    if (withGrade) delete state.grades[id];
  }

  /* JSON eksport: sessiya va UI sozlamalarisiz */
  function exportData() {
    return { app: 'smart-talim-eok', version: VERSION, exportedAt: new Date().toISOString(), settings: state.settings, users: state.users, grades: state.grades, questions: state.questions, finalQuestions: state.finalQuestions, content: state.content, manualCerts: state.manualCerts || [], subs: state.subs || [] };
  }

  /* JSON import: tekshiradi, keyin joriy holatni almashtiradi (sessiya saqlanadi) */
  function importData(d) {
    if (!d || typeof d !== 'object' || d.app !== 'smart-talim-eok' || typeof d.users !== 'object') throw new Error('Fayl Smart EO‘K eksporti emas.');
    const n = normalize({ version: d.version || 1, users: d.users, grades: d.grades, questions: d.questions, finalQuestions: d.finalQuestions, content: d.content, settings: d.settings, manualCerts: d.manualCerts, subs: d.subs });
    const keep = { session: state.session, ui: state.ui };
    Object.keys(state).forEach(k => { delete state[k]; });
    Object.assign(state, n, keep);
    if (state.session && state.session.role === 'student' && !state.users[state.session.id]) state.session = null;
  }

  /* Standart holatga qaytarish: 'content' — faqat kontent, 'all' — hammasi */
  function resetAll(scope) {
    if (scope === 'content') { state.content = emptyContent(); state.questions = null; state.finalQuestions = null; state.settings = defaultSettings(); return; }
    const keep = { session: state.session && state.session.role === 'admin' ? state.session : null, ui: state.ui };
    const d = defaults();
    Object.keys(state).forEach(k => { delete state[k]; });
    Object.assign(state, d, keep);
  }

  return { state, save, endSession, defaultSettings, newProgress, hash, newId, normLogin, createUser, findByLogin, checkPass, resetProgress, exportData, importData, resetAll, isSaveOK: () => saveOK, KEY };
})();
