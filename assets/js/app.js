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
  const PASS_PCT = 70;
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
    route: 'dashboard', drawer: false, loginTab: 'student', loginErr: '',
    s3tab: 0, slide: 0, wide: false,
    quiz: null, matchChecked: false, s2checked: false,
    s2f: { q: '', mod: 'all', ctrl: 'all' },
    vid: { t: 0, playing: false, speed: 1, timer: null, lastSave: 0 },
    edSel: 0, gradeSel: null, stGroup: 'all',
    topic: null, stQ: '', showPass: {}, showAllPass: false, secSel: 's1'
  };

  /* ---------------- kontent: bo‘limlar va mavzular ---------------- */
  const C = () => S.content;
  function applySectionEdits() {
    D.sections.forEach((base, i) => Object.assign(SECS[i], base, C().sections[base.id] || {}));
  }
  const customSecs = () => C().custom;
  const customSec = id => customSecs().find(c => c.id === id) || null;
  const isCustom = id => !!customSec(id);
  /* 1-bo‘limning 4 ta mazmun bloki — alohida mavzular (id: b1…b4) */
  const defaultS1Topics = () => D.s1.blocks.map((b, i) => ({ id: 'b' + (i + 1), title: b.title, icon: b.icon, body: b.html }));
  function topicsOf(secId) {
    if (secId === 's1') return Array.isArray(C().topics.s1) ? C().topics.s1 : defaultS1Topics();
    const c = customSec(secId);
    return c ? c.topics : [];
  }
  const hasTopics = secId => secId === 's1' || isCustom(secId);
  function setTopics(secId, arr) {
    if (secId === 's1') C().topics.s1 = arr;
    else { const c = customSec(secId); if (c) c.topics = arr; }
  }
  function customProg(p, id) {
    p.custom = p.custom || {};
    if (!p.custom[id]) p.custom[id] = { read: [], done: false, doneAt: null };
    return p.custom[id];
  }
  /* Talaba o‘qigan mavzular ro‘yxati (bo‘lim bo‘yicha) */
  function readList(p, secId) { return secId === 's1' ? p.s1.opened : customProg(p, secId).read; }
  function topicsRead(p, secId) { const ids = topicsOf(secId).map(t => t.id); return readList(p, secId).filter(x => ids.includes(x)).length; }
  function totalTopics() { return topicsOf('s1').length + customSecs().reduce((a, c) => a + c.topics.length, 0); }
  function userTopicsRead(p) { return topicsRead(p, 's1') + customSecs().reduce((a, c) => a + topicsRead(p, c.id), 0); }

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
  const isPreview = () => isAdmin() && !!S.session.preview;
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

  function reqs(id, p) {
    switch (id) {
      case 's1': { const n = topicsOf('s1').length, r = topicsRead(p, 's1'); return [
        { l: `Barcha ${n} ta mavzu o‘qildi (${r}/${n})`, ok: r >= n },
        { l: '«Konseptual asosni o‘zlashtirdim» tasdig‘i belgilandi', ok: p.s1.ack }]; }
      case 's2': return [
        { l: 'O‘UR bo‘yicha mini-tekshiruv to‘g‘ri bajarildi (3/3)', ok: p.s2.checked },
        { l: '«O‘UR bilan tanishdim» tasdig‘i belgilandi', ok: p.s2.ack }];
      case 's3': return [
        { l: `Ma’ruza qismlari o‘qildi (${p.s3.parts.length}/${D.lecture.parts.length})`, ok: p.s3.parts.length >= D.lecture.parts.length },
        { l: `Taqdimot slaydlari ko‘rildi (${p.s3.slides.length}/${D.slides.length})`, ok: p.s3.slides.length >= D.slides.length }];
      case 's4': return [
        { l: `Test: kamida ${PASS_PCT}% to‘g‘ri javob (eng yaxshi natija: ${p.s4.best}%)`, ok: p.s4.best >= PASS_PCT },
        { l: 'Amaliy moslashtirish mashqi to‘liq bajarildi', ok: p.s4.matchDone }];
      case 's5': return [
        { l: `Video-dars kamida 90% ko‘rildi (${watchPct(p)}%)`, ok: watchPct(p) >= 90 },
        { l: 'Platforma tanlovi asoslanishi bilan tanishildi', ok: p.s5.ack }];
      case 's6': return [
        { l: `Himoya ssenariysi slaydlari ko‘rib chiqildi (${p.s6.plan.length}/${D.defense.length})`, ok: p.s6.plan.length >= D.defense.length },
        { l: 'Rubrika bo‘yicha o‘z-o‘zini baholash saqlandi', ok: !!p.s6.selfSavedAt },
        { l: `Yakuniy nazorat ro‘yxati bajarildi (${p.s6.checklist.length}/${D.checklist.length})`, ok: p.s6.checklist.length >= D.checklist.length }];
    }
    if (isCustom(id)) {
      const n = topicsOf(id).length, r = topicsRead(p, id);
      return [{ l: n ? `Barcha ${n} ta mavzu o‘qildi (${r}/${n})` : 'Bo‘limda hali mavzu yo‘q', ok: n > 0 && r >= n }];
    }
    return [];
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
  const overall = p => Math.round(SECS.reduce((a, s) => a + s.points * secProg(s.id, p), 0) / 15 * 100);
  const earned = p => SECS.reduce((a, s) => a + (p[s.id].done ? s.points : 0), 0);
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
  function modal(o) {
    modalCb = o.onConfirm || null;
    modalSeq++;
    $('#modal-root').innerHTML = `
      <div class="modal-scrim" data-action="modal-close"></div>
      <div class="modal ${o.tone || ''} ${o.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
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
  function closeModal() { $('#modal-root').innerHTML = ''; document.body.classList.remove('modal-open'); modalCb = null; }

  /* ---------------- marshrutlash ---------------- */
  const ADMIN_ROUTES = ['stats', 'members', 'sections', 'editor', 'grading', 'data'];
  const STUDENT_ROUTES = ['settings'];
  const isRoute = r => r === 'dashboard' || SECS.some(s => s.id === r) || isCustom(r) || ADMIN_ROUTES.includes(r) || STUDENT_ROUTES.includes(r);
  const curPath = () => ui.route + (ui.topic ? '/' + ui.topic : '');
  /* Marshrutni ajratish: «s1/b2» → bo‘lim s1, mavzu b2 */
  function parseRoute(r) {
    let [base, topic] = String(r || '').replace(/^#/, '').split('/');
    if (base === 'students') base = 'members';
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
      : `<p class="m-sub">Barcha shartlar bajarilgan — bo‘lim oxiridagi «Bo‘limni yakunlash» tugmasini bosing.</p>`;
    modal({
      icon: 'lock', tone: 'warn',
      title: `${SECS[idx].num}-bo‘lim hozircha qulflangan`,
      body: `<p>Ushbu bo‘limga o‘tish uchun avval <b>${b.num}-bo‘lim: «${esc(b.title)}»</b>ni to‘liq yakunlang!</p>${list}`,
      confirmText: `${b.num}-bo‘limga o‘tish`, cancelText: 'Yopish',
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
    stopVideo(true);
    exitWide();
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

  function commit(opts) {
    ST.save();
    if (!ST.isSaveOK()) toast('Brauzer xotirasiga saqlab bo‘lmadi (xususiy rejim yoki xotira to‘lgan).', 'error');
    updateSidebar();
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

  /* ---------------- LOGIN ---------------- */
  function renderLogin() {
    document.body.className = 'is-login';
    const t = ui.loginTab;
    $('#app').innerHTML = `
    <div class="login">
      <section class="login-art" aria-hidden="false">
        <svg class="geo" viewBox="0 0 600 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f46e5"/><stop offset="1" stop-color="#312e81"/></linearGradient>
            <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="#c7d2fe" opacity=".35"/></pattern>
          </defs>
          <rect width="600" height="700" fill="url(#lg1)"/>
          <rect width="600" height="700" fill="url(#dots)"/>
          <circle cx="470" cy="150" r="150" fill="#6366f1" opacity=".45"/>
          <circle cx="470" cy="150" r="92" fill="none" stroke="#a5b4fc" stroke-width="1.5" opacity=".6"/>
          <rect x="-60" y="430" width="330" height="330" rx="44" transform="rotate(-18 105 595)" fill="#10b981" opacity=".55"/>
          <polygon points="420,520 600,420 600,700 470,700" fill="#f59e0b" opacity=".7"/>
        </svg>
        <div class="login-art-inner">
          <div class="brand light">${ic('grad')}<span>Smart EO‘K</span></div>
          <div>
            <h1>Smart ta’lim va o‘qitish tamoyillari</h1>
            <p>Innovatsion elektron o‘quv kursi prototipi. 6 bosqich, ketma-ket o‘zlashtirish, izohli qayta aloqa va 15 ballik baholash.</p>
            <ul class="chips">
              <li>${ic('route')}Adaptivlik</li><li>${ic('compass')}Kontekstuallik</li><li>${ic('message')}Interaktivlik</li><li>${ic('infinity')}Uzluksizlik</li>
            </ul>
          </div>
          <p class="foot">TATU · «Ta’limiy resurslarni ishlab chiqish» (TRICH) · Mustaqil topshiriq</p>
        </div>
      </section>
      <section class="login-panel">
        <div class="login-card">
          <h2>${t === 'register' ? 'Ro‘yxatdan o‘tish' : t === 'admin' ? 'Admin kirishi' : 'Tizimga kirish'}</h2>
          <p class="muted">${t === 'register' ? 'Kursni boshlash uchun talaba profilini yarating' : t === 'admin' ? 'Faqat o‘qituvchi (administrator) uchun' : 'Kursga kirish uchun login va parolingizni kiriting'}</p>
          <div class="seg three" role="tablist">
            <button role="tab" aria-selected="${t === 'student'}" class="${t === 'student' ? 'on' : ''}" data-action="login-tab" data-tab="student">${ic('user')}Kirish</button>
            <button role="tab" aria-selected="${t === 'register'}" class="${t === 'register' ? 'on' : ''}" data-action="login-tab" data-tab="register">${ic('userPlus')}Ro‘yxat</button>
            <button role="tab" aria-selected="${t === 'admin'}" class="${t === 'admin' ? 'on' : ''}" data-action="login-tab" data-tab="admin">${ic('shield')}Admin</button>
          </div>
          ${ui.loginErr ? `<div class="form-err" role="alert">${ic('alert')}<span>${ui.loginErr.split('\n').map(esc).join('<br>')}</span></div>` : ''}
          ${t === 'student' ? `
          <form data-form="student-login" novalidate>
            <label class="fld"><span>Login (foydalanuvchi nomi)</span><input name="login" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="masalan, jasur.aliyev" value="${esc(ui.loginPrefill || '')}" required></label>
            ${pwField('pass', 'Parol', { ph: '••••••••' })}
            <button class="btn primary block lg" type="submit">${ic('arrowR')}Kirish</button>
          </form>
          <p class="switch-note">Hisobingiz yo‘qmi? <button class="link" data-action="login-tab" data-tab="register">Ro‘yxatdan o‘ting</button></p>
          ` : t === 'register' ? `
          <form data-form="register" novalidate>
            <label class="fld"><span>F.I.Sh.</span><input name="name" autocomplete="name" placeholder="masalan, Aliyev Jasur Karimovich" required></label>
            <label class="fld"><span>Login (foydalanuvchi nomi)</span><input name="login" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="lotin harf, raqam, . _ - (3–24 belgi)" required></label>
            <label class="fld"><span>Guruh yoki email</span><input name="group" list="groups" placeholder="masalan, 4-kurs 640-21 yoki ism@mail.uz" required>
              <datalist id="groups"><option value="4-kurs 640-21"><option value="4-kurs 641-21"><option value="3-kurs 650-22"></datalist></label>
            ${pwField('pass', 'Boshlang‘ich parol', { ac: 'new-password', ph: `kamida ${PASS_MIN} belgi, harf va raqam`, meter: 'reg-meter' })}
            ${pwField('pass2', 'Parolni tasdiqlang', { ac: 'new-password', ph: 'parolni qayta kiriting' })}
            <button class="btn primary block lg" type="submit">${ic('userPlus')}Ro‘yxatdan o‘tish va kirish</button>
          </form>
          <p class="switch-note">Hisobingiz bormi? <button class="link" data-action="login-tab" data-tab="student">Kirish</button></p>
          ` : `
          <form data-form="admin-login" novalidate>
            <label class="fld"><span>Admin login</span><input name="login" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
            ${pwField('pass', 'Parol', { ph: '••••••••' })}
            <button class="btn primary block lg" type="submit">${ic('shield')}Admin sifatida kirish</button>
          </form>
          `}
          <p class="fine">Ma’lumotlar shu brauzerda (localStorage) saqlanadi.</p>
        </div>
      </section>
    </div>`;
  }

  function startSession(sess) {
    S.session = sess;
    ui.loginErr = '';
    ui.route = 'dashboard'; ui.topic = null;
    ST.save();
    history.replaceState(null, '', '#dashboard');
    render();
    window.scrollTo(0, 0);
  }

  const firstName = n => { const w = String(n || '').split(' '); return w[1] || w[0]; };
  function loginFail(msg, prefill) { ui.loginErr = msg; ui.loginPrefill = prefill || ''; renderLogin(); }

  function studentLogin(form) {
    const login = fv(form, 'login').trim(), pass = fv(form, 'pass');
    if (!login || !pass) return loginFail('Login va parolni kiriting.', login);
    const u = ST.findByLogin(login);
    if (!u) return loginFail('Bunday login topilmadi. Login to‘g‘riligini tekshiring yoki ro‘yxatdan o‘ting.', login);
    if (!ST.checkPass(u, pass)) return loginFail('Parol noto‘g‘ri. Parolni unutgan bo‘lsangiz, o‘qituvchiga (admin) murojaat qiling.', login);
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
    if (f.group.length < 2) e.push('Guruh yoki email kiriting.');
    else if (f.group.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.group)) e.push('Email manzili noto‘g‘ri ko‘rinishda.');
    return e;
  }
  /* Forma maydonini nomi bo‘yicha o‘qish (form.name kabi o‘rnatilgan xossalar bilan to‘qnashmaydi) */
  const fv = (form, n) => { const el = form.elements.namedItem(n); return el ? el.value : ''; };
  const clean = v => String(v || '').trim().replace(/\s+/g, ' ');

  function register(form) {
    const f = { name: clean(fv(form, 'name')), login: fv(form, 'login').trim(), group: clean(fv(form, 'group')) };
    const pass = fv(form, 'pass'), pass2 = fv(form, 'pass2');
    const e = memberProblems(f, null).concat(passProblems(pass));
    if (pass && pass !== pass2) e.push('Parol va tasdiqlash bir xil emas.');
    if (e.length) { ui.loginErr = e.join('\n'); renderLogin(); restoreForm('register', f); return; }
    const u = ST.createUser(ST.newId(), Object.assign(f, { pass, kind: 'student', lastSeen: Date.now() }));
    toast(`Profil yaratildi. Loginingiz: ${u.login}. 1-bo‘limdan boshlang.`, 'success', 'Xush kelibsiz!');
    startSession({ role: 'student', id: u.id });
  }
  function restoreForm(name, vals) {
    const f = $(`form[data-form="${name}"]`);
    if (!f) return;
    Object.keys(vals).forEach(k => { const el = f.elements.namedItem(k); if (el) el.value = vals[k]; });
  }

  function adminLogin(form) {
    const l = fv(form, 'login').trim(), p = fv(form, 'pass');
    if (l !== ADMIN_LOGIN || ST.hash(p) !== ADMIN_PASS_HASH) return loginFail('Admin login yoki paroli noto‘g‘ri.');
    toast('Admin paneliga xush kelibsiz.', 'success');
    startSession({ role: 'admin', id: ADMIN_ID, preview: false });
  }

  /* ---------------- SHELL ---------------- */
  function renderShell() {
    document.body.className = '';
    $('#app').innerHTML = `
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
    const pct = overall(p);
    const realUser = isAdmin() && !isPreview() ? null : u;
    const g = realUser ? gradeTotal(realUser.id) : null;
    const pts = g != null ? g : earned(p);
    const roleName = isAdmin() ? (isPreview() ? 'Talaba rejimi' : 'Admin · O‘qituvchi') : 'Talaba';
    const displayName = isAdmin() && !isPreview() ? 'O‘qituvchi' : u.name;
    const sub = isAdmin() && !isPreview() ? 'Baholovchi' : u.group;

    const secItems = SECS.map((s, i) => {
      const done = p[s.id].done, open = unlocked(i, p);
      const st = done ? 'done' : open ? 'open' : 'locked';
      const badge = done ? ic('check') : open ? s.num : ic('lock');
      return `<li><button class="nav-item ${st} ${ui.route === s.id ? 'active' : ''}" data-action="go" data-to="${s.id}" title="${s.num}-bo‘lim: ${esc(s.title)}${open ? '' : ' (qulflangan)'}" ${open ? '' : 'aria-disabled="true"'}>
        <span class="nav-badge">${badge}</span><span class="nav-txt"><span class="nav-t">${s.num}-bo‘lim</span><span class="nav-s">${esc(s.short)}</span></span><span class="nav-pts">${s.points}b</span></button></li>`;
    }).join('');

    const navLink = (to, icn, t, s) => `<li><button class="nav-item ${ui.route === to ? 'active' : ''}" data-action="go" data-to="${to}" title="${esc(t)}"><span class="nav-badge plain">${ic(icn)}</span><span class="nav-txt"><span class="nav-t">${esc(t)}</span><span class="nav-s">${esc(s)}</span></span></button></li>`;
    const extra = customSecs().map(c => {
      const s = secById(c.id), cp = customProg(p, c.id), n = topicsOf(c.id).length, r = topicsRead(p, c.id);
      return `<li><button class="nav-item ${cp.done ? 'done' : 'open'} ${ui.route === c.id ? 'active' : ''}" data-action="go" data-to="${c.id}" title="${s.num}-bo‘lim: ${esc(s.title)}">
        <span class="nav-badge">${cp.done ? ic('check') : s.num}</span><span class="nav-txt"><span class="nav-t">${s.num}-bo‘lim</span><span class="nav-s">${esc(s.short)}</span></span><span class="nav-pts">${r}/${n}</span></button></li>`;
    }).join('');
    const extraItems = extra ? `<li class="nav-label">Qo‘shimcha bo‘limlar</li>${extra}` : '';
    const adminItems = isAdmin() && !isPreview() ? `
      <li class="nav-label">Admin panel</li>
      ${navLink('stats', 'pie', 'Statistika', 'ko‘rsatkichlar')}
      ${navLink('members', 'users', 'A’zolar', students().length + ' ta talaba')}
      ${navLink('sections', 'layers', 'Bo‘limlar va mavzular', allSecs().length + ' ta bo‘lim')}
      ${navLink('editor', 'edit', 'Test muharriri', questions().length + ' savol')}
      ${navLink('grading', 'rubric', 'Baholash va rubrika', '15 ball')}
      ${navLink('data', 'database', 'Ma’lumotlar', 'eksport · import')}` : '';
    const settingsBtn = !isAdmin() ? `<button class="nav-item small ${ui.route === 'settings' ? 'active' : ''}" data-action="go" data-to="settings" title="Parametrlar: profil va parolni o‘zgartirish"><span class="nav-badge plain">${ic('settings')}</span><span class="nav-txt"><span class="nav-t">Parametrlar</span></span></button>` : '';

    el.innerHTML = `
      <div class="sb-head">
        <div class="brand">${ic('grad')}<span>Smart EO‘K</span></div>
        <button class="icon-btn sb-collapse" data-action="toggle-collapse" title="${S.ui.collapsed ? 'Menyuni kengaytirish' : 'Menyuni yig‘ish'}" aria-label="Menyuni yig‘ish yoki kengaytirish">${ic(S.ui.collapsed ? 'chevR' : 'chevL')}</button>
        <button class="icon-btn sb-close" data-action="close-drawer" aria-label="Menyuni yopish">${ic('x')}</button>
      </div>
      <div class="sb-profile">
        <div class="avatar ${isAdmin() && !isPreview() ? 'admin' : ''}">${esc(initials(displayName))}</div>
        <div class="sb-who"><b>${esc(displayName)}</b><span><i class="role-dot ${isAdmin() ? (isPreview() ? 'pv' : 'ad') : 'st'}"></i>${esc(roleName)} · ${esc(sub)}</span></div>
      </div>
      ${isAdmin() && !isPreview() ? (() => {
        const st = students(), avg = adminAvg(), gr = st.filter(x => S.grades[x.id]).length;
        return `<div class="sb-meter" title="Talabalar o‘rtacha progressi ${avg}%">
        <div class="sb-meter-row"><span>O‘rtacha progress</span><b>${avg}%</b></div>
        <div class="bar"><i style="width:${avg}%"></i></div>
        <div class="sb-meter-row"><span>Baholangan</span><b>${gr} / ${st.length} talaba</b></div>
        <div class="sb-mini"><b>${avg}%</b><span>${gr}/${st.length}</span></div>
      </div>`; })() : `
      <div class="sb-meter" title="Umumiy progress ${pct}%, ${fmtPts(pts)} / 15 ball">
        <div class="sb-meter-row"><span>Progress</span><b>${pct}%</b></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <div class="sb-meter-row"><span>${g != null ? 'Yakuniy baho' : 'To‘plangan ball'}</span><b>${fmtPts(pts)} / 15 ball</b></div>
        <div class="sb-mini"><b>${pct}%</b><span>${fmtPts(pts)}/15</span></div>
      </div>`}
      <nav class="sb-nav">
        <ul>
          <li><button class="nav-item ${ui.route === 'dashboard' ? 'active' : ''}" data-action="go" data-to="dashboard" title="Boshqaruv paneli"><span class="nav-badge plain">${ic('map')}</span><span class="nav-txt"><span class="nav-t">Boshqaruv paneli</span><span class="nav-s">Kurs xaritasi</span></span></button></li>
          <li class="nav-label">Kurs bo‘limlari</li>
          ${secItems}
          ${extraItems}
          ${adminItems}
        </ul>
      </nav>
      <div class="sb-foot">
        ${settingsBtn}
        ${!isAdmin() || isPreview() ? `<button class="nav-item small" data-action="reset-progress" title="Progressni nolga tushirish"><span class="nav-badge plain">${ic('reset')}</span><span class="nav-txt"><span class="nav-t">Progressni tiklash</span></span></button>` : ''}
        <button class="nav-item small" data-action="logout" title="Chiqish"><span class="nav-badge plain">${ic('logout')}</span><span class="nav-txt"><span class="nav-t">Chiqish</span></span></button>
      </div>`;
  }

  function routeTitle() {
    const s = secById(ui.route);
    if (s) {
      const t = ui.topic && topicsOf(s.id).find(x => x.id === ui.topic);
      return `${s.num}-bo‘lim · ${t ? t.title : s.title}`;
    }
    return { dashboard: 'Boshqaruv paneli', stats: 'Statistika', members: 'A’zolar', sections: 'Bo‘limlar va mavzular', editor: 'Test muharriri', grading: 'Baholash va rubrika', data: 'Ma’lumotlarni boshqarish', settings: 'Parametrlar' }[ui.route] || '';
  }

  function updateTopbar() {
    const el = $('#topbar');
    if (!el) return;
    const u = cur();
    const tracking = !isAdmin() || isPreview();
    el.innerHTML = `
      <button class="icon-btn tb-menu" data-action="open-drawer" aria-label="Menyuni ochish">${ic('menu')}</button>
      <div class="tb-title"><span class="tb-crumb">Smart ta’lim EO‘K</span><b>${esc(routeTitle())}</b></div>
      <div class="tb-right">
        ${tracking ? `<span class="chip" title="Kursda sarflangan vaqt">${ic('clock')}<span id="timer-val">${fmtDur(u.time.total)}</span></span>` : ''}
        ${isAdmin() ? `<button class="btn ${isPreview() ? 'amber' : 'ghost'} sm" data-action="toggle-preview" title="Kursni talaba ko‘zi bilan ko‘rish">${ic('eye')}<span>${isPreview() ? 'Admin rejimiga qaytish' : 'Talaba rejimida ko‘rish'}</span></button>` : ''}
      </div>`;
    const sh = $('.shell');
    if (sh) sh.classList.toggle('previewing', isPreview());
  }

  function renderView() {
    const v = $('#view');
    if (!v) return;
    const fn = isCustom(ui.route) ? () => viewCustom(ui.route)
      : { dashboard: viewDashboard, s1: viewS1, s2: viewS2, s3: viewS3, s4: viewS4, s5: viewS5, s6: viewS6, grading: viewGrading, editor: viewEditor, members: viewMembers, stats: viewStats, sections: viewSections, data: viewData, settings: viewSettings }[ui.route] || viewDashboard;
    const banner = isPreview() ? `<div class="pv-banner">${ic('eye')}<span><b>Talaba rejimida ko‘rish.</b> Qulflar va shartlar talabadagidek ishlaydi; bu sinov progressi hisobga olinmaydi.</span><button class="btn sm ghost" data-action="pv-reset">${ic('reset')}Sinovni tozalash</button><button class="btn sm amber" data-action="toggle-preview">Chiqish</button></div>` : '';
    v.innerHTML = banner + fn();
    afterRender();
  }

  function afterRender() {
    const p = prog();
    if (ui.route === 's5') updatePlayer();
    if (ui.route === 's3') {
      markSlideSeen(ui.slide, false);
      if (!p.s3.parts.includes(ui.s3tab)) { p.s3.parts.push(ui.s3tab); ST.save(); updateSidebar(); renderView(); }
    }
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
    return `<div class="req-mini" id="req-mini-${id}">${reqs(id, p).map(r => `<span class="rq ${r.ok ? 'ok' : ''}">${ic(r.ok ? 'checkCircle' : 'clock')}${esc(r.l)}</span>`).join('')}</div>`;
  }

  function secHero(id) {
    const s = secById(id), p = prog();
    const done = secState(p, id).done;
    return `<section class="sec-hero" style="--c:${s.color}">
      <div class="sec-hero-ic">${ic(s.icon)}</div>
      <div class="sec-hero-txt">
        <div class="sec-meta"><span class="sec-num">${s.num}-bo‘lim</span><span class="pill">${s.custom ? 'Qo‘shimcha' : s.points + ' ball'}</span>${done ? `<span class="pill ok">${ic('check')}Yakunlangan</span>` : `<span class="pill soft">Jarayonda</span>`}</div>
        <h1>${esc(s.title)}</h1>
        <p class="lead">${esc(s.lead)}</p>
        ${reqChips(id)}
      </div>
    </section>`;
  }

  function completeCard(id) {
    const s = secById(id), p = prog();
    const list0 = allSecs(), idx = list0.findIndex(x => x.id === id);
    const next = list0[idx + 1];
    const st = secState(p, id);
    const done = st.done, ok = allOk(id, p);
    const list = reqs(id, p).map(r => `<li class="${r.ok ? 'yes' : 'no'}">${ic(r.ok ? 'checkCircle' : 'xCircle')}<span>${esc(r.l)}</span></li>`).join('');
    const actions = done
      ? (s.custom ? (next ? `<button class="btn primary lg" data-action="go" data-to="${next.id}">Keyingi bo‘lim: ${next.num}-bo‘lim ${ic('arrowR')}</button>` : `<button class="btn primary lg" data-action="go" data-to="dashboard">${ic('map')}Boshqaruv paneliga</button>`)
        : next && !next.custom ? `<button class="btn primary lg" data-action="go" data-to="${next.id}">Keyingi bosqichga o‘tish: ${next.num}-bo‘lim ${ic('arrowR')}</button>`
        : `<button class="btn primary lg" data-action="scroll-cert">${ic('award')}Sertifikatni ko‘rish</button>`)
      : `<button class="btn primary lg" data-action="finalize" data-sec="${id}" ${ok ? '' : 'disabled'}>${ic('check')}${id === 's6' ? 'Kursni yakunlash' : 'Bo‘limni yakunlash'}</button>
         ${ok ? '' : `<p class="hint">Tugma barcha shartlar bajarilgach faollashadi.</p>`}`;
    return `<section class="complete ${done ? 'is-done' : ok ? 'is-ready' : ''}" id="complete-${id}">
      <div class="complete-l">
        <h3>${done ? `${ic('checkCircle')} Bo‘lim yakunlangan${s.custom ? '' : ` · +${s.points} ball`}` : 'Bo‘limni yakunlash shartlari'}</h3>
        <ul class="req-list">${list}</ul>
        ${done && st.doneAt ? `<p class="hint">Yakunlangan sana: ${fmtDate(st.doneAt)}</p>` : ''}
      </div>
      <div class="complete-r">${actions}</div>
    </section>`;
  }

  function refreshReqs(id) {
    const a = $('#req-mini-' + id);
    if (a) a.outerHTML = reqChips(id);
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
    if (s.custom) { commit({ view: true }); toast(`«${s.title}» bo‘limi yakunlandi.`, 'success', 'Ajoyib!'); return; }
    const next = SECS[SECS.indexOf(s) + 1];
    if (id === 's6') {
      commit({ view: true });
      toast('Kurs to‘liq yakunlandi! Sertifikatingiz tayyor.', 'success', 'Tabriklaymiz');
      setTimeout(() => { const c = $('#cert'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120);
      return;
    }
    commit({ view: true });
    toast(next ? `${next.num}-bo‘lim ochildi: «${next.title}».` : 'Bo‘lim yakunlandi.', 'success', `+${s.points} ball`);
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
        <h1>Smart ta’lim va o‘qitish tamoyillari</h1>
        <p class="lead">Innovatsion elektron o‘quv kursi: 6 bosqich, 15 ball. Har bir bo‘lim oldingisi yakunlangach ochiladi — bu to‘liq o‘zlashtirish (mastery learning) tamoyili.</p>
        <div class="row">
          ${adminMode
            ? `<button class="btn primary lg" data-action="go" data-to="stats">${ic('pie')}Statistika</button><button class="btn ghost lg" data-action="go" data-to="members">${ic('users')}A’zolar</button><button class="btn ghost lg" data-action="toggle-preview">${ic('eye')}Talaba rejimida ko‘rish</button>`
            : next ? `<button class="btn primary lg" data-action="go" data-to="${next.id}">${pct > 0 ? 'Davom ettirish' : 'Kursni boshlash'}: ${next.num}-bo‘lim ${ic('arrowR')}</button>`
              : `<button class="btn primary lg" data-action="go" data-to="s6">${ic('award')}Sertifikatni ko‘rish</button>`}
        </div>
      </div>
      <div class="dash-ring">${adminMode ? ring(adminAvg(), 156, 'o‘rtacha progress') : ring(pct, 156)}</div>
    </section>`;

    const st = students();
    const stats = adminMode ? `
      <section class="stats">
        ${stat('users', 'Talabalar', st.length, 'ro‘yxatdan o‘tgan')}
        ${stat('chart', 'O‘rtacha progress', adminAvg() + '%', 'barcha talabalar')}
        ${stat('award', 'Kursni yakunlagan', st.filter(x => x.progress.s6.done).length, `${st.length} tadan`)}
        ${stat('rubric', 'Baholangan', st.filter(x => S.grades[x.id]).length, 'rubrika bo‘yicha')}
      </section>` : `
      <section class="stats">
        ${stat('chart', 'Umumiy progress', pct + '%', `${doneCount(p)} / 6 bo‘lim yakunlangan`)}
        ${stat('star', g != null ? 'Yakuniy baho' : 'To‘plangan ball', fmtPts(pts) + ' / 15', g != null ? 'O‘qituvchi qo‘ygan' : 'yakunlangan bo‘limlar bo‘yicha')}
        ${stat('checks', 'Test natijasi', p.s4.attempts ? p.s4.best + '%' : '—', p.s4.attempts ? `${p.s4.attempts} ta urinish` : 'hali ishlanmagan')}
        ${stat('clock', 'Sarflangan vaqt', fmtDur(u.time.total), 'faol o‘qish vaqti')}
      </section>`;

    const road = `<section class="card">
      <div class="card-h"><h2>${ic('route')}Yo‘l xaritasi</h2><span class="muted">${adminMode ? 'Admin rejimida barcha bo‘limlar ochiq' : 'Qulflangan bo‘limni bossangiz, nima qolganini ko‘rsatamiz'}</span></div>
      <ol class="road">${SECS.map((s, i) => {
        const done = p[s.id].done, open = unlocked(i, p), sp = Math.round(secProg(s.id, p) * 100);
        const stt = done ? 'done' : open ? 'open' : 'locked';
        return `<li class="road-step ${stt}" style="--c:${s.color}">
          <button data-action="go" data-to="${s.id}">
            <span class="road-dot">${done ? ic('check') : open ? s.num : ic('lock')}</span>
            <span class="road-t">${esc(s.title)}</span>
            <span class="road-s">${s.points} ball · ${done ? 'yakunlangan' : open ? sp + '%' : 'qulflangan'}</span>
            <span class="bar thin"><i style="width:${sp}%"></i></span>
          </button></li>`;
      }).join('')}</ol>
    </section>`;

    const extra = customSecs().length ? `<section class="card">
      <div class="card-h"><h2>${ic('layers')}Qo‘shimcha bo‘limlar</h2><span class="muted">Ixtiyoriy materiallar — istalgan vaqtda ochiq</span></div>
      <div class="topic-grid">${customSecs().map(c => {
        const s = secById(c.id), n = topicsOf(c.id).length, r = topicsRead(p, c.id), d = customProg(p, c.id).done;
        return `<button class="topic-card" style="--c:${s.color}" data-action="go" data-to="${c.id}">
          <span class="topic-ic">${ic(s.icon)}</span><span class="topic-n">${s.num}-bo‘lim · ${n} ta mavzu</span>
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

    const cert = !adminMode && p.s6.done ? `<section class="card cert-teaser">${ic('award')}<div><b>Kurs yakunlangan</b><p>Sertifikat 6-bo‘lim oxirida.</p></div><button class="btn ghost" data-action="go" data-to="s6">Ochish</button></section>` : '';

    const gr = !adminMode ? S.grades[u.id] : null;
    const gradeCard = gr ? `<section class="card">
      <div class="card-h"><h2>${ic('rubric')}O‘qituvchi bahosi: ${fmtPts(gradeTotal(u.id))} / 15</h2><span class="muted">${fmtDate(gr.at)}</span></div>
      <div class="mini-stats">${D.rubric.map(c => `<span>${esc(c.title)} <b>${fmtPts(Number(gr.scores[c.id]) || 0)}/${c.max}</b></span>`).join('')}</div>
      ${gr.comment ? `<div class="callout indigo"><b>Izoh.</b> ${esc(gr.comment)}</div>` : ''}
    </section>` : '';

    return `<div class="page">${hero}${stats}${gradeCard}${cert}${road}${extra}${map}</div>`;
  }
  function adminAvg() {
    const st = students();
    if (!st.length) return 0;
    return Math.round(st.reduce((a, u) => a + overall(u.progress), 0) / st.length);
  }
  function stat(icn, label, val, sub) {
    return `<div class="stat"><span class="stat-ic">${ic(icn)}</span><div><span class="stat-l">${esc(label)}</span><b class="stat-v">${esc(val)}</b><span class="stat-s">${esc(sub)}</span></div></div>`;
  }

  /* ---------------- 1-BO‘LIM ---------------- */
  /* ---------------- MAVZULAR (1-bo‘lim va qo‘shimcha bo‘limlar) ---------------- */
  function topicGrid(secId) {
    const p = prog(), list = topicsOf(secId), read = readList(p, secId), s = secById(secId);
    if (!list.length) return `<div class="empty sm">${ic('layers')}<b>Bu bo‘limda hali mavzu yo‘q</b><span>O‘qituvchi mavzu qo‘shgach shu yerda ko‘rinadi.</span></div>`;
    return `<div class="topic-grid">${list.map((t, i) => {
      const seen = read.includes(t.id);
      return `<button class="topic-card ${seen ? 'seen' : ''}" style="--c:${s.color}" data-action="go" data-to="${secId}/${t.id}" aria-label="${i + 1}-mavzu: ${esc(t.title)}">
        <span class="topic-ic">${ic(t.icon || 'book')}</span>
        <span class="topic-n">${i + 1}-mavzu</span>
        <b class="topic-t">${esc(t.title)}</b>
        <span class="topic-x">${esc(excerpt(t.body))}</span>
        <span class="topic-f">${seen ? `<span class="pill ok sm">${ic('check')}o‘qildi</span>` : `<span class="pill soft sm">yangi</span>`}<span class="topic-go">O‘qish ${ic('arrowR')}</span></span>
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
        <button class="link" data-action="go" data-to="${secId}">${ic('arrowL')}${s.num}-bo‘limga qaytish</button>
        <span class="muted">${i + 1} / ${list.length}-mavzu</span>
      </nav>
      <article class="card topic-read" style="--c:${s.color}">
        <header class="topic-head">
          <span class="topic-ic lg">${ic(t.icon || 'book')}</span>
          <div><span class="topic-n">${esc(s.title)} · ${i + 1}-mavzu</span><h1>${esc(t.title)}</h1></div>
        </header>
        <div class="prose">${richText(t.body)}</div>
        <div class="topic-dots" aria-hidden="true">${list.map(x => `<i class="${x.id === t.id ? 'on' : ''} ${read.includes(x.id) ? 'seen' : ''}"></i>`).join('')}</div>
      </article>
      <div class="topic-nav">
        ${prev ? `<button class="btn ghost" data-action="go" data-to="${secId}/${prev.id}">${ic('chevL')}<span><em>Oldingi mavzu</em>${esc(prev.title)}</span></button>` : '<span></span>'}
        <button class="btn ghost" data-action="go" data-to="${secId}">${ic('layers')}Bo‘limga qaytish</button>
        ${next ? `<button class="btn primary" data-action="go" data-to="${secId}/${next.id}"><span><em>Keyingi mavzu</em>${esc(next.title)}</span>${ic('chevR')}</button>`
          : `<button class="btn primary" data-action="go" data-to="${secId}" data-after="complete">${ic('checkCircle')}<span><em>Oxirgi mavzu</em>Yakunlashga o‘tish</span></button>`}
      </div>
    </div>`;
  }
  function viewCustom(id) {
    if (ui.topic) return topicReader(id);
    const s = secById(id), n = topicsOf(id).length, r = topicsRead(prog(), id);
    return `<div class="page">${secHero(id)}
      <section class="card">
        <div class="card-h"><h2>${ic('layers')}Mavzular</h2><span class="muted">Mavzuni bosib o‘qing · ${r}/${n}</span></div>
        ${topicGrid(id)}
      </section>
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
      <section class="card">
        <div class="card-h"><h2>${ic('layers')}Mavzular</h2><span class="muted">Har bir mavzuni ochib o‘qing · ${r}/${n}</span></div>
        ${topicGrid('s1')}
        <label class="ack ${allOpen ? '' : 'disabled'}">
          <input type="checkbox" data-action="s1-ack" ${p.s1.ack ? 'checked' : ''} ${allOpen ? '' : 'disabled'}>
          <span><b>Konseptual asosni o‘zlashtirdim</b><em>${allOpen ? 'Kurs maqsadi, auditoriyasi va kutiladigan natijalar bilan tanishdim.' : 'Avval barcha mavzularni ochib o‘qing.'}</em></span>
        </label>
      </section>
      ${completeCard('s1')}</div>`;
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
      <section class="stats three">
        ${stat('layers', 'Modullar / mavzular', '4 / 12', 'mantiqiy ketma-ketlikda')}
        ${stat('clock', 'Umumiy hajm', all + ' soat', '6 haftalik aralash ta’lim')}
        ${stat('rubric', 'Nazorat', '3 tur', 'joriy · oraliq · yakuniy')}
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('chart')}Soatlar taqsimoti</h2></div>
        <div class="hbar">
          <i style="flex:${tot.l};background:#4338ca"><span>Ma’ruza ${tot.l}</span></i>
          <i style="flex:${tot.p};background:#0e7490"><span>Amaliy ${tot.p}</span></i>
          <i style="flex:${tot.i};background:#d97706"><span>Mustaqil ${tot.i}</span></i>
        </div>
        <div class="legend"><span><i style="background:#4338ca"></i>Ma’ruza ${Math.round(tot.l / all * 100)}%</span><span><i style="background:#0e7490"></i>Amaliy ${Math.round(tot.p / all * 100)}%</span><span><i style="background:#d97706"></i>Mustaqil ${Math.round(tot.i / all * 100)}%</span></div>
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
      ${completeCard('s2')}</div>`;
  }

  /* ---------------- 3-BO‘LIM ---------------- */
  function viewS3() {
    const p = prog();
    const part = D.lecture.parts[ui.s3tab];
    const read = p.s3.parts;
    const isLast = ui.s3tab === D.lecture.parts.length - 1;
    return `<div class="page">${secHero('s3')}
      <section class="card lecture">
        <div class="card-h"><h2>${ic('book')}Ma’ruza matni</h2><span class="muted">${read.length}/${D.lecture.parts.length} qism o‘qildi · jami ~${D.lecture.parts.reduce((a, x) => a + x.time, 0)} daqiqa</span></div>
        <p class="lec-title">${esc(D.lecture.title)}</p>
        <div class="tabs" role="tablist">${D.lecture.parts.map((x, i) => `<button role="tab" class="tab ${ui.s3tab === i ? 'on' : ''} ${read.includes(i) ? 'read' : ''}" data-action="s3-tab" data-i="${i}" aria-selected="${ui.s3tab === i}"><span class="tab-n">${read.includes(i) ? ic('check') : i + 1}</span>${esc(x.title)}</button>`).join('')}</div>
        <article class="prose lec-body">
          <div class="lec-meta">${ic('clock')}${part.time} daqiqa o‘qish</div>
          <h3>${esc(part.title)}</h3>
          ${part.html}
        </article>
        <div class="row between">
          <button class="btn ghost" data-action="s3-tab" data-i="${Math.max(0, ui.s3tab - 1)}" ${ui.s3tab === 0 ? 'disabled' : ''}>${ic('chevL')}Oldingi qism</button>
          ${isLast ? `<button class="btn primary" data-action="scroll-slides">Taqdimotga o‘tish ${ic('chevD')}</button>` : `<button class="btn primary" data-action="s3-tab" data-i="${ui.s3tab + 1}">Keyingi qism ${ic('chevR')}</button>`}
        </div>
      </section>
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
      </section>
      ${completeCard('s3')}</div>`;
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
      <section class="card"><div class="card-h"><h2>${ic('checks')}Test banki</h2><span class="muted">Formativ baholash · darhol izohli qayta aloqa</span></div>
        <div id="quiz-box">${quizBox()}</div></section>
      <section class="card" id="match-card"><div class="card-h"><h2>${ic('compass')}Amaliy topshiriq: tamoyilni vaziyatga moslang</h2><span class="muted">Kontekstual mashq · 5 vaziyat</span></div>
        <p class="muted">Har bir real ta’lim vaziyatida qaysi tamoyil yetakchi ekanini tanlang, so‘ng «Tekshirish»ni bosing.</p>
        <div class="match" id="match-box">${matchBox()}</div>
        <div class="row">${p.s4.matchDone ? `<span class="pill ok">${ic('check')}Mashq bajarildi: 5/5</span>` : `<button class="btn primary" data-action="match-check">${ic('check')}Tekshirish</button><button class="btn ghost" data-action="match-reset">${ic('reset')}Tozalash</button>`}</div>
      </section>
      ${completeCard('s4')}</div>`;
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
      <section class="card">
        <div class="card-h"><h2>${ic('play')}${esc(V.title)}</h2><span class="muted">Simulyatsiya pleyeri · ${mmss(V.duration)}</span></div>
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
      ${completeCard('s5')}</div>`;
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
    return `TRICH_Mustaqil_${clean(parts[0]) || 'Familiya'}_${clean(u.group) || 'Guruh'}.pdf`;
  }
  function viewS6() {
    const p = prog(), u = cur();
    const total = D.defense.reduce((a, x) => a + x.t, 0);
    const sel = ui.defSel == null ? 0 : ui.defSel;
    const self = p.s6.self || {};
    const selfTotal = D.rubric.reduce((a, c) => a + (Number(self[c.id]) || 0), 0);
    let acc = 0;
    return `<div class="page">${secHero('s6')}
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
        <div class="card-h"><h2>${ic('rubric')}O‘z-o‘zini baholash: 15 ballik rubrika</h2><span class="muted">Joriy jami: <b id="self-total">${fmtPts(selfTotal)}</b> / 15</span></div>
        <div class="rub">${D.rubric.map(c => `<div class="rub-row">
          <div class="rub-l"><b>${esc(c.title)}</b><span>${esc(c.levels[0])}</span></div>
          <div class="rub-r"><input type="range" min="0" max="${c.max}" step="0.5" value="${Number(self[c.id]) || 0}" data-input="self" data-c="${c.id}" aria-label="${esc(c.title)}"><output id="out-${c.id}">${fmtPts(Number(self[c.id]) || 0)} / ${c.max}</output></div></div>`).join('')}</div>
        <div class="row"><button class="btn primary" data-action="self-save">${ic('save')}Baholashni saqlash</button>${p.s6.selfSavedAt ? `<span class="pill ok">${ic('check')}Saqlangan · ${fmtDate(p.s6.selfSavedAt)}</span>` : ''}</div>
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('checks')}Yakuniy topshiriq kartochkasi</h2><span class="muted">Topshirishdan oldingi tekshiruv</span></div>
        <div class="checklist">${D.checklist.map((x, i) => `<label class="ck ${p.s6.checklist.includes(i) ? 'on' : ''}"><input type="checkbox" data-action="s6-check" data-i="${i}" ${p.s6.checklist.includes(i) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>
      </section>
      ${completeCard('s6')}
      ${p.s6.done ? certHTML(u, p) : ''}</div>`;
  }
  function d0(t) { return t >= 60 ? `${Math.floor(t / 60)} daq${t % 60 ? ' ' + (t % 60) + ' s' : ''}` : `${t} s`; }
  function certHTML(u, p) {
    const g = gradeTotal(u.id);
    return `<section class="cert" id="cert">
      <div class="cert-in">
        <div class="cert-seal">${ic('award')}</div>
        <p class="cert-k">Sertifikat · Kursni yakunlash to‘g‘risida</p>
        <h2>${esc(u.name)}</h2>
        <p>${esc(u.group)} · «Smart ta’lim va o‘qitish tamoyillari» innovatsion elektron o‘quv kursining barcha 6 bosqichini muvaffaqiyatli yakunladi.</p>
        <div class="cert-stats">
          <div><b>${fmtPts(g != null ? g : earned(p))} / 15</b><span>${g != null ? 'yakuniy baho' : 'to‘plangan ball'}</span></div>
          <div><b>${p.s4.best}%</b><span>test natijasi</span></div>
          <div><b>${fmtDur(u.time.total)}</b><span>o‘qish vaqti</span></div>
          <div><b>${fmtDate(p.s6.doneAt)}</b><span>sana</span></div>
        </div>
        <p class="cert-f">TATU · TRICH fani · Mustaqil topshiriq prototipi</p>
        <button class="btn ghost sm no-print" data-action="print">${ic('printer')}Chop etish / PDF</button>
      </div>
    </section>`;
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
    if (!st.length) return `<div class="page"><section class="page-h"><h1>Baholash va rubrika</h1><p class="lead">TRICH mustaqil topshirig‘i: 6 mezon, jami 15 ball.</p></section><section class="card">${emptyStudents()}</section></div>`;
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
          return `<li><button class="st-it ${x.id === u.id ? 'on' : ''}" data-action="grade-sel" data-id="${esc(x.id)}"><span class="avatar sm">${esc(initials(x.name))}</span><span class="st-who"><b>${esc(x.name)}</b><em>${esc(x.group)} · ${overall(x.progress)}%</em></span><span class="pill ${gt != null ? 'ok' : 'soft'} sm">${gt != null ? fmtPts(gt) : '—'}</span></button></li>`;
        }).join('')}</ul></aside>
        <section class="card">
          <div class="card-h"><h2>${esc(u.name)}</h2><span class="muted">${esc(u.group)}${u.kind === 'sample' ? ' · namunaviy' : ''}</span></div>
          <div class="mini-stats"><span>Progress <b>${overall(p)}%</b></span><span>Bo‘limlar <b>${doneCount(p)}/6</b></span><span>Test <b>${p.s4.attempts ? p.s4.best + '%' : '—'}</b></span><span>Vaqt <b>${fmtDur(u.time.total)}</b></span><span>O‘zini baholash <b>${self ? fmtPts(D.rubric.reduce((a, c) => a + (Number(self[c.id]) || 0), 0)) : '—'}</b></span></div>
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
              <div class="grade-sum"><span>Jami</span><b id="grade-sum">${fmtPts(sum)}</b><span>/ 15</span></div>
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
  function viewEditor() {
    const qs = questions();
    if (ui.edSel >= qs.length) ui.edSel = qs.length - 1;
    const isNew = ui.edSel === -1;
    const q = isNew ? { q: '', o: ['', '', '', ''], a: 0, e: '', p: '' } : qs[ui.edSel];
    return `<div class="page">
      <section class="page-h"><h1>Kontent va test muharriri</h1><p class="lead">Test bankidagi savollarni tahrirlang. O‘zgarishlar barcha talabalarning keyingi urinishida qo‘llanadi. Minimal talab — 10 ta savol.</p>
        <div class="row"><span class="pill ${qs.length >= 10 ? 'ok' : 'warn'}">${qs.length} ta savol</span>${S.questions ? '<span class="pill soft">tahrirlangan</span>' : '<span class="pill soft">asl nusxa</span>'}</div></section>
      <div class="grade-grid">
        <aside class="card st-list"><div class="row between"><h3>Savollar</h3><button class="btn primary sm" data-action="ed-add">${ic('plus')}Yangi</button></div>
          <ol class="ed-list">${qs.map((x, i) => `<li><button class="ed-it ${i === ui.edSel ? 'on' : ''}" data-action="ed-sel" data-i="${i}"><span>${i + 1}</span><b>${esc(x.q)}</b></button></li>`).join('')}
          ${isNew ? `<li><button class="ed-it on"><span>+</span><b>Yangi savol</b></button></li>` : ''}</ol>
          <button class="btn ghost sm block" data-action="ed-reset" ${S.questions ? '' : 'disabled'}>${ic('reset')}Asl savollarni tiklash</button>
        </aside>
        <section class="card">
          <div class="card-h"><h2>${isNew ? 'Yangi savol' : `${ui.edSel + 1}-savol`}</h2></div>
          <form data-form="editor" class="ed-form" novalidate>
            <label class="fld"><span>Savol matni</span><textarea name="q" rows="2" required>${esc(q.q)}</textarea></label>
            <div class="ed-opts">${q.o.map((o, j) => `<label class="ed-opt"><input type="radio" name="a" value="${j}" ${q.a === j ? 'checked' : ''} aria-label="To‘g‘ri javob ${'ABCD'[j]}"><span class="q-letter">${'ABCD'[j]}</span><input type="text" name="o${j}" value="${esc(o)}" placeholder="${'ABCD'[j]} variant" required></label>`).join('')}</div>
            <p class="hint">Doiracha bilan to‘g‘ri javobni belgilang.</p>
            <label class="fld"><span>Tayanch tamoyil</span><input name="p" value="${esc(q.p)}" placeholder="masalan, Adaptivlik" required></label>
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
        <td data-l="Natija" class="c nowrap"><b class="num">${doneCount(p)}/6</b> <span class="muted">bo‘lim</span><br><span class="muted">test</span> <b class="num">${p.s4.attempts ? p.s4.best + "%" : "—"}</b></td>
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
        ${stat('users', 'Jami a’zolar', all.length, groups.length + ' ta guruh / email')}
        ${stat('activity', 'Faol (7 kun)', all.filter(u => u.lastSeen && Date.now() - u.lastSeen < 7 * 864e5).length, 'oxirgi bir haftada kirgan')}
        ${stat('key', 'Parolini almashtirgan', changed, 'talabaning o‘zi tomonidan')}
        ${stat('alert', 'Yordam kerak', all.filter(u => overall(u.progress) < 35).length, 'progress 35% dan past')}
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
  function activityHTML(u) {
    const p = u.progress;
    const rows = allSecs().map(s => {
      const st = secState(p, s.id), t = u.time.sec[s.id] || 0;
      const tp = hasTopics(s.id) ? `${topicsRead(p, s.id)}/${topicsOf(s.id).length}` : '—';
      return `<tr><td>${s.num}. ${esc(s.short || s.title)}</td><td class="c">${st.done ? `<span class="pill ok sm">${ic('check')}${fmtDate(st.doneAt)}</span>` : `<span class="pill soft sm">${Math.round(secProg(s.id, p) * 100)}%</span>`}</td><td class="c num">${tp}</td><td class="c nowrap">${fmtDur(t)}</td></tr>`;
    }).join('');
    const hist = p.s4.history.slice(-5).reverse();
    return `<div class="mini-stats"><span>Progress <b>${overall(p)}%</b></span><span>Ball <b>${fmtPts(gradeTotal(u.id) != null ? gradeTotal(u.id) : earned(p))}/15</b></span><span>Mavzular <b>${userTopicsRead(p)}/${totalTopics()}</b></span><span>Vaqt <b>${fmtDur(u.time.total)}</b></span></div>
      <dl class="passport one compact"><div><dt>Login</dt><dd>@${esc(u.login)}</dd></div><div><dt>Ro‘yxatdan o‘tgan</dt><dd>${fmtDateTime(u.created)}</dd></div><div><dt>Oxirgi faollik</dt><dd>${fmtDateTime(u.lastSeen)} (${ago(u.lastSeen)})</dd></div><div><dt>Parol o‘zgargan</dt><dd>${u.passChangedAt ? `${fmtDateTime(u.passChangedAt)} · ${u.passBy === 'admin' ? 'admin' : 'talaba'}` : 'o‘zgartirilmagan'}</dd></div></dl>
      <h4 class="h4">Bo‘limlar bo‘yicha</h4>
      <div class="scroll"><table class="tbl compact"><thead><tr><th>Bo‘lim</th><th class="c">Holat</th><th class="c">Mavzu</th><th class="c">Vaqt</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="row act-row"><button class="btn ghost sm" data-action="st-grade" data-id="${esc(u.id)}">${ic('rubric')}Baholash</button><button class="btn ghost sm" data-action="st-reset" data-id="${esc(u.id)}">${ic('reset')}Progressni tiklash</button></div>
      <h4 class="h4">Test urinishlari</h4>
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
    const finished = all.filter(u => u.progress.s6.done).length;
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
        ${stat('users', 'Jami talabalar', n, `${finished} nafari kursni yakunlagan`)}
        ${stat('activity', 'Faol foydalanuvchilar', active7, `7 kunda · bugun ${today} nafar`)}
        ${stat('chart', 'O‘rtacha progress', adminAvg() + '%', 'barcha talabalar bo‘yicha')}
        ${stat('checks', 'O‘rtacha test natijasi', avgTest == null ? '—' : avgTest + '%', tested.length ? `${passed}/${tested.length} nafari ${PASS_PCT}% dan o‘tgan` : 'hali test ishlanmagan')}
      </section>
      <section class="stats">
        ${stat('book', 'O‘zlashtirilgan mavzular', `${readSum} / ${tt * n}`, `${pct(readSum, tt * n)}% · har talabaga ${tt} ta mavzu`)}
        ${stat('layers', 'Yakunlangan bo‘limlar', `${secDone} / ${secs.length * n}`, `${pct(secDone, secs.length * n)}% · ${secs.length} ta bo‘lim`)}
        ${stat('award', 'Kursni yakunlagan', finished, `${pct(finished, n)}% talaba`)}
        ${stat('clock', 'Jami o‘qish vaqti', fmtDur(totalTime), `o‘rtacha ${fmtDur(totalTime / n)} / talaba`)}
      </section>
      <div class="two">
        <section class="card">
          <div class="card-h"><h2>${ic('layers')}Bo‘limlar bo‘yicha o‘zlashtirish</h2></div>
          <div class="scroll"><table class="tbl compact">
            <thead><tr><th>Bo‘lim</th><th>Yakunlagan</th><th class="c">O‘rt. vaqt</th></tr></thead>
            <tbody>${secs.map(s => {
              const d = all.filter(u => secState(u.progress, s.id).done).length, avgT = all.reduce((a, u) => a + (u.time.sec[s.id] || 0), 0) / n;
              return `<tr><td><b>${s.num}.</b> ${esc(s.short || s.title)}${s.custom ? ' <span class="pill soft sm">qo‘shimcha</span>' : ''}</td>
                <td><span class="pbar"><span class="bar thin"><i style="width:${pct(d, n)}%;background:${s.color}"></i></span><b>${d}/${n}</b></span></td><td class="c nowrap">${fmtDur(avgT)}</td></tr>`;
            }).join('')}</tbody></table></div>
        </section>
        <section class="card">
          <div class="card-h"><h2>${ic('checks')}Test natijalari taqsimoti</h2><span class="muted">eng yaxshi urinish bo‘yicha</span></div>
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
      <section class="page-h"><h1>Bo‘limlar va mavzular</h1><p class="lead">Bo‘lim qo‘shing, tahrirlang yoki o‘chiring; bo‘lim ichidagi mavzularni boshqaring. O‘zgarishlar talabalarga darhol ko‘rinadi.</p>
        <div class="row"><button class="btn primary" data-action="sec-add">${ic('plus')}Yangi bo‘lim</button></div></section>
      <div class="grade-grid">
        <aside class="card st-list"><h3>Bo‘limlar</h3><ul>${list.map(x => `<li><button class="st-it ${x.id === s.id ? 'on' : ''}" data-action="sec-sel" data-id="${x.id}">
          <span class="avatar sm" style="background:${x.color};color:#fff">${x.num}</span><span class="st-who"><b>${esc(x.title)}</b><em>${x.custom ? 'Qo‘shimcha' : 'Asosiy · ' + x.points + ' ball'}${hasTopics(x.id) ? ` · ${topicsOf(x.id).length} mavzu` : ''}</em></span></button></li>`).join('')}</ul></aside>
        <div class="stack-col">
          <section class="card">
            <div class="card-h"><h2>${ic(s.icon)}${s.num}-bo‘lim ma’lumotlari</h2>${s.custom ? '<span class="pill soft">qo‘shimcha bo‘lim</span>' : `<span class="pill">asosiy · ${s.points} ball</span>`}</div>
            <form data-form="sec-edit" novalidate>
              ${secForm(s)}
              <div id="sec-err"></div>
              <div class="row between">
                <div class="row">${s.custom ? `<button type="button" class="btn danger-ghost" data-action="sec-del">${ic('trash')}Bo‘limni o‘chirish</button>` : edited ? `<button type="button" class="btn ghost" data-action="sec-restore">${ic('reset')}Asl nomini tiklash</button>` : ''}
                  <button type="button" class="btn ghost" data-action="go" data-to="${s.id}">${ic('eye')}Ko‘rish</button></div>
                <button type="submit" class="btn primary">${ic('save')}Saqlash</button>
              </div>
            </form>
            ${s.custom ? '' : `<p class="hint">${ic('lock')}Asosiy bo‘lim 15 ballik baholash va ketma-ket qulflash tizimiga bog‘langan, shuning uchun uni o‘chirib bo‘lmaydi — faqat nomi va tavsifini tahrirlash mumkin.</p>`}
          </section>
          <section class="card">
            ${topics ? `
            <div class="card-h"><h2>${ic('book')}Mavzular · ${topics.length} ta</h2>
              <div class="row">${s.id === 's1' && C().topics.s1 ? `<button class="btn ghost sm" data-action="topic-restore">${ic('reset')}Asl mavzularni tiklash</button>` : ''}<button class="btn primary sm" data-action="topic-add">${ic('plus')}Mavzu qo‘shish</button></div></div>
            ${topics.length ? `<ol class="topic-admin">${topics.map((t, i) => `<li>
              <span class="topic-ic sm">${ic(t.icon || 'book')}</span>
              <div class="ta-t"><b>${i + 1}. ${esc(t.title)}</b><span>${esc(excerpt(t.body))}</span></div>
              <div class="acts">
                <button class="icon-btn sm" data-action="topic-move" data-i="${i}" data-d="-1" title="Yuqoriga" ${i === 0 ? 'disabled' : ''}>${ic('arrowUp')}</button>
                <button class="icon-btn sm" data-action="topic-move" data-i="${i}" data-d="1" title="Pastga" ${i === topics.length - 1 ? 'disabled' : ''}>${ic('arrowDown')}</button>
                <button class="icon-btn sm" data-action="topic-edit" data-i="${i}" title="Tahrirlash">${ic('edit')}</button>
                <button class="icon-btn sm danger" data-action="topic-del" data-i="${i}" title="O‘chirish">${ic('trash')}</button>
              </div></li>`).join('')}</ol>` : `<div class="empty sm">${ic('book')}<b>Hali mavzu yo‘q</b><span>Bo‘limga birinchi mavzuni qo‘shing.</span><button class="btn primary sm" data-action="topic-add">${ic('plus')}Mavzu qo‘shish</button></div>`}`
            : `<div class="card-h"><h2>${ic('info')}Bo‘lim mazmuni</h2></div>
              <p class="muted">Bu bo‘lim maxsus interaktiv komponentlardan iborat (${{ s2: 'O‘UR jadvali va mini-tekshiruv', s3: 'ma’ruza matni va 12 slayd', s4: 'test banki va moslashtirish mashqi', s5: 'video-dars va platforma tahlili', s6: 'himoya ssenariysi, rubrika va nazorat ro‘yxati' }[s.id]}).
              ${s.id === 's4' ? 'Test savollarini «Test muharriri»da tahrirlang.' : 'Mavzular ro‘yxati 1-bo‘lim va qo‘shimcha bo‘limlarda boshqariladi.'}</p>
              ${s.id === 's4' ? `<button class="btn primary" data-action="go" data-to="editor">${ic('edit')}Test muharririga o‘tish</button>` : ''}`}
          </section>
        </div>
      </div></div>`;
  }

  /* ---------------- ADMIN: ma’lumotlar ---------------- */
  function viewData() {
    const size = new Blob([JSON.stringify(S)]).size;
    const st = students();
    return `<div class="page">
      <section class="page-h"><h1>Ma’lumotlarni boshqarish</h1><p class="lead">Barcha ma’lumotlar brauzer xotirasida (localStorage) tuzilgan JSON ko‘rinishida saqlanadi va sahifa yangilanganda yo‘qolmaydi. Zaxira nusxa oling, boshqa kompyuterga ko‘chiring yoki standart holatga qaytaring.</p></section>
      <section class="stats">
        ${stat('users', 'A’zolar', st.length, 'talaba profili')}
        ${stat('layers', 'Bo‘limlar', allSecs().length, `${customSecs().length} ta qo‘shimcha`)}
        ${stat('checks', 'Test savollari', questions().length, S.questions ? 'tahrirlangan' : 'asl nusxa')}
        ${stat('database', 'Hajm', (size / 1024).toFixed(1) + ' KB', ST.isSaveOK() ? 'saqlash ishlayapti' : 'saqlashda xato!')}
      </section>
      <div class="two">
        <section class="card">
          <div class="card-h"><h2>${ic('download')}JSON eksport</h2></div>
          <p class="muted">A’zolar (parollari bilan), progress, baholar, test savollari va bo‘lim/mavzu tahrirlari bitta faylga yoziladi.</p>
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
          <div><b>Faqat kontent</b><p class="muted">Bo‘lim nomlari, mavzular, qo‘shimcha bo‘limlar va test savollari asl holiga qaytadi. A’zolar va progress saqlanadi.</p>
            <button class="btn danger-ghost" data-action="data-reset" data-scope="content">${ic('reset')}Kontentni tiklash</button></div>
          <div><b>Hammasi</b><p class="muted">Barcha a’zolar, progress, baholar va kontent o‘chiriladi. Avval eksport qilib olishni tavsiya qilamiz.</p>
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
      <section class="page-h"><h1>Parametrlar</h1><p class="lead">Profil ma’lumotlaringiz va parolni o‘zgartirish.</p></section>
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
          <p class="hint">${ic('info')}Ism, login yoki guruhni o‘zgartirish uchun o‘qituvchiga murojaat qiling.</p>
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
      if (upto >= 1) Object.assign(p.s1, { opened: topicsOf('s1').map(t => t.id), ack: true, done: true, doneAt: now });
      if (upto >= 2) Object.assign(p.s2, { answers: { 0: 1, 1: 1, 2: 1 }, checked: true, ack: true, done: true, doneAt: now });
      if (upto >= 3) Object.assign(p.s3, { parts: [0, 1, 2, 3, 4, 5], slides: D.slides.map((_, i) => i), done: true, doneAt: now });
      if (best) Object.assign(p.s4, { best, attempts: 2, history: [{ score: Math.round(best / 100 * 12), total: 12, at: now }] });
      if (upto >= 4) Object.assign(p.s4, { matchDone: true, done: true, doneAt: now });
      if (upto >= 5) Object.assign(p.s5, { watched: Array.from({ length: V.duration }, (_, i) => i), ack: true, done: true, doneAt: now });
      if (upto >= 6) Object.assign(p.s6, { plan: D.defense.map((_, i) => i), checklist: D.checklist.map((_, i) => i), self: { c1: 2, c2: 2, c3: 3, c4: 2.5, c5: 2, c6: 2.5 }, selfSavedAt: now, done: true, doneAt: now });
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
    const rows = [['F.I.Sh.', 'Login', 'Guruh / email', 'Progress %', 'Yakunlangan bo‘limlar', 'O‘qilgan mavzular', 'Test eng yaxshi %', 'Urinishlar', 'Vaqt (daqiqa)', 'Oxirgi faollik', 'Baho (15)'].concat(D.rubric.map(c => c.title))];
    students().forEach(u => {
      const g = S.grades[u.id];
      rows.push([u.name, u.login, u.group, overall(u.progress), doneCount(u.progress), userTopicsRead(u.progress), u.progress.s4.best, u.progress.s4.attempts, Math.round(u.time.total / 60), fmtDateTime(u.lastSeen), g ? gradeTotal(u.id) : ''].concat(D.rubric.map(c => g ? g.scores[c.id] : '')));
    });
    const csv = '﻿' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    if (download('TRICH_azolar_progressi.csv', csv, 'text/csv;charset=utf-8')) toast('CSV fayl yuklab olindi.', 'success');
    else toast('Faylni yuklab bo‘lmadi.', 'error');
  }

  /* ---------------- hodisalar ---------------- */
  const actions = {
    'modal-close': () => closeModal(),
    /* onConfirm false qaytarsa (forma xatosi) oyna ochiq qoladi; u yangi modal ochsa, o‘shani yopmaymiz */
    'modal-ok': () => {
      const cb = modalCb, seq = modalSeq;
      if (cb && cb() === false) return;
      if (seq === modalSeq) closeModal();
    },
    'login-tab': el => { ui.loginTab = el.dataset.tab; ui.loginErr = ''; ui.loginPrefill = ''; renderLogin(); },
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
      if (ui.secSel === 's1' && arr.length <= 1) { toast('1-bo‘limda kamida bitta mavzu qolishi kerak.', 'error', 'O‘chirib bo‘lmaydi'); return; }
      modal({ icon: 'trash', tone: 'danger', title: 'Mavzuni o‘chirasizmi?', body: `<p><b>«${esc(t.title)}»</b> mavzusi o‘chiriladi.</p>`, confirmText: 'O‘chirish', onConfirm: () => {
        setTopics(ui.secSel, topicsOf(ui.secSel).filter((_, k) => k !== i)); commit({ view: true }); toast('Mavzu o‘chirildi.', 'success');
      } });
    },
    'topic-restore': () => modal({ icon: 'reset', tone: 'danger', title: 'Asl mavzularni tiklaysizmi?', body: '<p>1-bo‘limdagi barcha tahrirlar o‘chadi va 4 ta asl mavzu qaytadi.</p>', confirmText: 'Tiklash', onConfirm: () => { delete C().topics.s1; commit({ view: true }); toast('Asl mavzular tiklandi.', 'success'); } }),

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
          ST.resetAll(all ? 'all' : 'content'); applySectionEdits(); ui.quiz = null; ui.edSel = 0; ui.secSel = 's1';
          commit({ view: true }); updateTopbar();
          toast(all ? 'Barcha ma’lumotlar o‘chirildi.' : 'Kontent standart holatga qaytarildi.', 'success');
        } });
    },
    'logout': () => modal({ icon: 'logout', title: 'Tizimdan chiqasizmi?', body: '<p>Progressingiz saqlanadi. Qayta kirganda shu joydan davom etasiz.</p>', confirmText: 'Chiqish', onConfirm: () => { stopVideo(true); ST.save(); S.session = null; ST.save(); ui.loginTab = 'student'; history.replaceState(null, '', '#'); render(); } }),
    'toggle-collapse': () => { S.ui.collapsed = !S.ui.collapsed; ST.save(); $('.shell').classList.toggle('collapsed', S.ui.collapsed); updateSidebar(); },
    'open-drawer': () => { ui.drawer = true; $('.shell').classList.add('drawer-open'); },
    'close-drawer': () => { ui.drawer = false; $('.shell').classList.remove('drawer-open'); },
    'go': el => {
      navigate(el.dataset.to, { noScroll: el.dataset.after === 'complete' });
      if (el.dataset.after === 'complete') setTimeout(() => { const c = $('#complete-' + ui.route); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60);
    },
    'reset-progress': () => modal({
      icon: 'reset', tone: 'danger', title: 'Progressni nolga tushirasizmi?',
      body: '<p>Barcha bo‘limlar, test natijalari, ko‘rilgan video va sarflangan vaqt o‘chiriladi. Bu amalni qaytarib bo‘lmaydi.</p>',
      confirmText: 'Ha, tiklash', onConfirm: () => {
        stopVideo(false);
        ST.resetProgress(effId(), false);
        ui.quiz = null; ui.matchChecked = false; ui.s2checked = false; ui.slide = 0; ui.s3tab = 0; ui.vid.t = 0; ui.topic = null;
        commit(); toast('Progress nolga tushirildi.', 'success'); navigate('dashboard');
      }
    }),
    'pv-reset': () => { ST.resetProgress(PREVIEW_ID, false); ui.quiz = null; ui.matchChecked = false; ui.s2checked = false; ui.vid.t = 0; commit(); toast('Sinov progressi tozalandi.', 'success'); navigate('dashboard'); },
    'toggle-preview': () => {
      stopVideo(true);
      S.session.preview = !S.session.preview;
      ui.quiz = null; ui.matchChecked = false; ui.s2checked = false; ui.vid.t = 0; ui.slide = 0; ui.s3tab = 0; ui.topic = null;
      ST.save();
      toast(S.session.preview ? 'Talaba rejimi: qulflar faol.' : 'Admin rejimiga qaytdingiz.', 'info');
      let r = ui.route;
      if (S.session.preview && (ADMIN_ROUTES.includes(r) || SECS.some((s, i) => s.id === r && !unlocked(i)))) r = 'dashboard';
      ui.route = '';
      navigate(r);
    },
    'finalize': el => finalize(el.dataset.sec),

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
    'print': () => { try { window.print(); } catch (e) { toast('Chop etish bu muhitda mavjud emas.', 'warn'); } },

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
    'ed-del': () => {
      const qs = questions();
      if (qs.length <= 10) { toast('Test bankida kamida 10 ta savol bo‘lishi shart. Avval yangi savol qo‘shing.', 'error', 'O‘chirib bo‘lmaydi'); return; }
      modal({ icon: 'trash', tone: 'danger', title: `${ui.edSel + 1}-savolni o‘chirasizmi?`, body: `<p>«${esc(qs[ui.edSel].q)}»</p>`, confirmText: 'O‘chirish', onConfirm: () => {
        const arr = questions().slice(); arr.splice(ui.edSel, 1); S.questions = arr; ui.edSel = Math.max(0, ui.edSel - 1); ui.quiz = null; commit({ view: true }); toast('Savol o‘chirildi.', 'success');
      } });
    },
    'ed-reset': () => modal({ icon: 'reset', tone: 'danger', title: 'Asl savollarni tiklaysizmi?', body: '<p>Barcha tahrirlar o‘chiriladi va 12 ta asl savol qaytadi.</p>', confirmText: 'Tiklash', onConfirm: () => { S.questions = null; ui.edSel = 0; ui.quiz = null; commit({ view: true }); toast('Asl test banki tiklandi.', 'success'); } }),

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
    const el = $('#grade-sum'); if (el) el.textContent = fmtPts(s);
  }

  document.addEventListener('click', ev => {
    const el = ev.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    if (!actions[a]) return;
    if (el.tagName === 'INPUT') { actions[a](el, ev); return; }
    if (el.disabled) return;
    ev.preventDefault();
    actions[a](el, ev);
  });

  document.addEventListener('change', ev => {
    const el = ev.target;
    const c = el.dataset && el.dataset.change;
    if (!c) return;
    const p = S.session ? prog() : null;
    if (c === 's2-ans') { p.s2.answers[el.dataset.i] = Number(el.value); ui.s2checked = false; p.s2.checked = false; p.s2.ack = p.s2.ack && false; commit({ view: true }); }
    else if (c === 's2-mod') { ui.s2f.mod = el.value; $('#plan-body').innerHTML = planRows(); }
    else if (c === 's2-ctrl') { ui.s2f.ctrl = el.value; $('#plan-body').innerHTML = planRows(); }
    else if (c === 'match') { p.s4.match[el.dataset.k] = el.value; ui.matchChecked = false; ST.save(); const b = $('#match-box'); if (b) b.innerHTML = matchBox(); }
    else if (c === 'st-group') { ui.stGroup = el.value; renderView(); }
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
            applySectionEdits(); ui.quiz = null; ui.edSel = 0; ui.secSel = 's1';
            commit({ view: true }); updateTopbar();
            toast(`${n} ta a’zo va kontent import qilindi.`, 'success', 'Import yakunlandi');
          } });
      };
      rd.onerror = () => toast('Faylni o‘qib bo‘lmadi.', 'error');
      rd.readAsText(file);
    }
  });

  document.addEventListener('input', ev => {
    const el = ev.target, k = el.dataset && el.dataset.input;
    if (el.closest && el.closest('form[data-form="pass-change"]')) updatePwRules();
    if (!k) return;
    if (k === 's2-q') { ui.s2f.q = el.value; $('#plan-body').innerHTML = planRows(); }
    else if (k === 'self') {
      const c = D.rubric.find(x => x.id === el.dataset.c);
      $('#out-' + c.id).textContent = `${fmtPts(Number(el.value))} / ${c.max}`;
      let s = 0; $$('input[data-input="self"]').forEach(r => { s += Number(r.value); });
      $('#self-total').textContent = fmtPts(s);
    } else if (k === 'grade-num') updateGradeSum();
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
    if (k === 'student-login') studentLogin(f);
    else if (k === 'register') register(f);
    else if (k === 'admin-login') adminLogin(f);
    else if (k === 'modal') actions['modal-ok']();
    else if (k === 'pass-change') {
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
      toast(`Baho saqlandi: ${fmtPts(gradeTotal(ui.gradeSel))} / 15`, 'success');
    } else if (k === 'editor') {
      const o = [0, 1, 2, 3].map(j => fv(f, 'o' + j).trim());
      const q = { q: fv(f, 'q').trim(), o, a: Number((f.querySelector('input[name="a"]:checked') || { value: 0 }).value), p: fv(f, 'p').trim(), e: fv(f, 'e').trim() };
      const errs = [];
      if (q.q.length < 8) errs.push('Savol matni kamida 8 belgi bo‘lsin.');
      if (o.some(x => !x)) errs.push('Barcha 4 variantni to‘ldiring.');
      if (new Set(o.map(x => x.toLowerCase())).size < 4) errs.push('Variantlar bir-biridan farq qilsin.');
      if (!q.p) errs.push('Tayanch tamoyilni kiriting.');
      if (q.e.length < 15) errs.push('Izoh kamida 15 belgi bo‘lsin — talaba «nima uchun»ni tushunishi kerak.');
      if (errs.length) { $('#ed-err').innerHTML = `<div class="form-err">${ic('alert')}<span>${errs.map(esc).join('<br>')}</span></div>`; return; }
      const arr = questions().map(x => ({ ...x, o: x.o.slice() }));
      if (ui.edSel === -1) { arr.push(q); ui.edSel = arr.length - 1; } else arr[ui.edSel] = q;
      S.questions = arr; ui.quiz = null;
      commit({ view: true });
      toast('Savol saqlandi.', 'success');
    }
  });

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') {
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
  window.addEventListener('storage', e => { if (e.key === ST.KEY) toast('Kurs boshqa oynada o‘zgardi. Yangilash uchun sahifani qayta yuklang.', 'info'); });

  /* ---------------- ishga tushirish ---------------- */
  (function boot() {
    applySectionEdits();
    if (S.session && S.session.role === 'student' && !S.users[S.session.id]) S.session = null;
    if (S.session) {
      const { base, topic } = parseRoute(location.hash);
      if (routeAllowed(base)) { ui.route = base; ui.topic = topic; if (topic) markTopicRead(base, topic); }
      history.replaceState(null, '', '#' + curPath());
    } else if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    render();
  })();
})();
