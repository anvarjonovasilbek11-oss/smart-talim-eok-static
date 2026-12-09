/* ==========================================================
   Holat ombori: sessiya, foydalanuvchilar, progress, baholar.
   Hammasi localStorage’da — sahifa yangilansa ham saqlanadi.
   ========================================================== */
window.EOK_STORE = (function () {
  'use strict';
  const KEY = 'smart-eok-trich:v1';

  function defaults() {
    return { version: 1, session: null, users: {}, grades: {}, questions: null, ui: { collapsed: false } };
  }

  function newProgress() {
    return {
      s1: { opened: [], ack: false, done: false, doneAt: null },
      s2: { answers: {}, checked: false, ack: false, done: false, doneAt: null },
      s3: { parts: [], slides: [], done: false, doneAt: null },
      s4: { best: 0, attempts: 0, history: [], match: {}, matchDone: false, done: false, doneAt: null },
      s5: { watched: [], pos: 0, platform: 'moodle', ack: false, done: false, doneAt: null },
      s6: { plan: [], checklist: [], self: null, selfSavedAt: null, done: false, doneAt: null }
    };
  }

  /* Prototip uchun oddiy xesh. Haqiqiy tizimda parol serverda tekshiriladi. */
  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return 'h' + h.toString(36);
  }
  const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const userId = (name, group) => norm(name) + '|' + norm(group);

  function migrate(s) {
    Object.values(s.users).forEach(u => {
      const base = newProgress();
      u.progress = u.progress || {};
      Object.keys(base).forEach(k => { u.progress[k] = Object.assign(base[k], u.progress[k] || {}); });
      u.time = u.time || { total: 0, sec: {} };
      u.time.sec = u.time.sec || {};
    });
    return s;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const d = JSON.parse(raw);
      const s = Object.assign(defaults(), d);
      s.ui = Object.assign(defaults().ui, d.ui || {});
      s.users = s.users || {};
      s.grades = s.grades || {};
      return migrate(s);
    } catch (e) {
      return defaults();
    }
  }

  const state = load();
  let saveOK = true;

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); saveOK = true; }
    catch (e) { saveOK = false; }
    return saveOK;
  }

  function createUser(id, name, group, pass, kind) {
    const u = { id, name, group, pass: pass ? hash(pass) : null, kind: kind || 'student', created: Date.now(), lastSeen: Date.now(), time: { total: 0, sec: {} }, progress: newProgress() };
    state.users[id] = u;
    return u;
  }

  function resetProgress(id, withGrade) {
    const u = state.users[id];
    if (!u) return;
    u.progress = newProgress();
    u.time = { total: 0, sec: {} };
    if (withGrade) delete state.grades[id];
  }

  return { state, save, newProgress, hash, userId, createUser, resetProgress, isSaveOK: () => saveOK, KEY };
})();
