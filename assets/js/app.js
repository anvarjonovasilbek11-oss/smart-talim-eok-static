/* ==========================================================
   Smart ta’lim EO‘K — asosiy ilova (marshrutlash, ko‘rinishlar,
   qulflash mantiqi, admin paneli)
   ========================================================== */
(function () {
  'use strict';

  const D = window.EOK_DATA;
  const ST = window.EOK_STORE;
  const S = ST.state;
  const SECS = D.sections;
  const ADMIN_ID = '__admin__';
  const PREVIEW_ID = '__preview__';
  const ADMIN_LOGIN = 'admin';
  const ADMIN_PASS = 'admin123';
  const PASS_PCT = 70;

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
    edSel: 0, gradeSel: null, stGroup: 'all'
  };

  /* ---------------- rol va foydalanuvchi ---------------- */
  const isAdmin = () => !!(S.session && S.session.role === 'admin');
  const isPreview = () => isAdmin() && !!S.session.preview;
  const locksOn = () => !isAdmin() || isPreview();
  const effId = () => isAdmin() ? (isPreview() ? PREVIEW_ID : ADMIN_ID) : S.session.id;
  function cur() {
    const id = effId();
    if (!S.users[id]) {
      if (id === ADMIN_ID) ST.createUser(ADMIN_ID, 'O‘qituvchi', 'Admin', null, 'system');
      else if (id === PREVIEW_ID) ST.createUser(PREVIEW_ID, 'Talaba (ko‘rinish)', 'Preview', null, 'system');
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
      case 's1': return [
        { l: `Barcha ${D.s1.blocks.length} ta blok o‘qildi (${p.s1.opened.length}/${D.s1.blocks.length})`, ok: p.s1.opened.length >= D.s1.blocks.length },
        { l: '«Konseptual asosni o‘zlashtirdim» tasdig‘i belgilandi', ok: p.s1.ack }];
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
    return [];
  }
  const allOk = (id, p) => reqs(id, p).every(r => r.ok);
  function secProg(id, p) {
    if (p[id].done) return 1;
    const r = reqs(id, p);
    return r.filter(x => x.ok).length / r.length * 0.9;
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

  let modalCb = null;
  function modal(o) {
    modalCb = o.onConfirm || null;
    $('#modal-root').innerHTML = `
      <div class="modal-scrim" data-action="modal-close"></div>
      <div class="modal ${o.tone || ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-ic">${ic(o.icon || 'info')}</div>
        <h3 id="modal-title">${esc(o.title)}</h3>
        <div class="modal-body">${o.body || ''}</div>
        <div class="modal-actions">
          ${o.cancel === false ? '' : `<button class="btn ghost" data-action="modal-close">${esc(o.cancelText || 'Bekor qilish')}</button>`}
          ${o.confirmText ? `<button class="btn ${o.tone === 'danger' ? 'danger' : 'primary'}" data-action="modal-ok">${esc(o.confirmText)}</button>` : ''}
        </div>
      </div>`;
    document.body.classList.add('modal-open');
    setTimeout(() => { const b = $('#modal-root [data-action="modal-ok"]') || $('#modal-root [data-action="modal-close"].btn'); if (b) b.focus(); }, 30);
  }
  function closeModal() { $('#modal-root').innerHTML = ''; document.body.classList.remove('modal-open'); modalCb = null; }

  /* ---------------- marshrutlash ---------------- */
  const ADMIN_ROUTES = ['grading', 'editor', 'students'];
  const ROUTES = ['dashboard'].concat(SECS.map(s => s.id), ADMIN_ROUTES);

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

  function navigate(r, opts) {
    opts = opts || {};
    if (!ROUTES.includes(r)) r = 'dashboard';
    if (ADMIN_ROUTES.includes(r) && (!isAdmin() || isPreview())) {
      toast('Bu sahifa faqat Admin (o‘qituvchi) uchun.', 'warn');
      r = 'dashboard';
    }
    const idx = SECS.findIndex(s => s.id === r);
    if (idx >= 0 && !unlocked(idx)) {
      lockModal(idx);
      if (location.hash !== '#' + ui.route) history.replaceState(null, '', '#' + ui.route);
      return;
    }
    stopVideo(true);
    exitWide();
    ui.route = r;
    if (location.hash !== '#' + r) history.replaceState(null, '', '#' + r);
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
          <h2>Tizimga kirish</h2>
          <p class="muted">Rolingizni tanlang</p>
          <div class="seg" role="tablist">
            <button role="tab" aria-selected="${t === 'student'}" class="${t === 'student' ? 'on' : ''}" data-action="login-tab" data-tab="student">${ic('user')}Talaba</button>
            <button role="tab" aria-selected="${t === 'admin'}" class="${t === 'admin' ? 'on' : ''}" data-action="login-tab" data-tab="admin">${ic('shield')}Admin</button>
          </div>
          ${ui.loginErr ? `<div class="form-err">${ic('alert')}<span>${esc(ui.loginErr)}</span></div>` : ''}
          ${t === 'student' ? `
          <form data-form="student-login" novalidate>
            <label class="fld"><span>Ism-familiya</span><input id="l-name" name="name" autocomplete="name" placeholder="masalan, Aliyev Jasur" required></label>
            <label class="fld"><span>Guruh / kurs</span><input id="l-group" name="group" list="groups" placeholder="masalan, 4-kurs 640-21" required>
              <datalist id="groups"><option value="4-kurs 640-21"><option value="4-kurs 641-21"><option value="3-kurs 650-22"></datalist></label>
            <label class="fld"><span>Parol</span><input id="l-pass" name="pass" type="password" autocomplete="current-password" placeholder="kamida 4 belgi" required></label>
            <p class="hint">Birinchi kirishda profil shu parol bilan yaratiladi.</p>
            <button class="btn primary block lg" type="submit">${ic('arrowR')}Kirish</button>
          </form>
          <div class="or"><span>yoki</span></div>
          <button class="btn ghost block" data-action="demo-login">${ic('sparkles')}Demo talaba sifatida 1 bosishda kirish</button>
          ` : `
          <form data-form="admin-login" novalidate>
            <label class="fld"><span>Login</span><input id="a-login" name="login" autocomplete="username" placeholder="admin" required></label>
            <label class="fld"><span>Parol</span><input id="a-pass" name="pass" type="password" autocomplete="current-password" placeholder="••••••••" required></label>
            <p class="hint">Prototip uchun: <code>admin</code> / <code>admin123</code></p>
            <button class="btn primary block lg" type="submit">${ic('shield')}Admin sifatida kirish</button>
          </form>
          <div class="or"><span>yoki</span></div>
          <button class="btn ghost block" data-action="admin-quick">${ic('zap')}Tezkor Admin kirish</button>
          `}
          <p class="fine">Ma’lumotlar faqat shu brauzerda (localStorage) saqlanadi.</p>
        </div>
      </section>
    </div>`;
  }

  function startSession(sess) {
    S.session = sess;
    ui.loginErr = '';
    ui.route = 'dashboard';
    ST.save();
    history.replaceState(null, '', '#dashboard');
    render();
    window.scrollTo(0, 0);
  }

  function studentLogin(form) {
    const name = form.name.value.trim().replace(/\s+/g, ' ');
    const group = form.group.value.trim().replace(/\s+/g, ' ');
    const pass = form.pass.value;
    if (name.length < 3 || !/\s/.test(name)) { ui.loginErr = 'Ism va familiyani to‘liq kiriting (masalan, Aliyev Jasur).'; return renderLogin(); }
    if (group.length < 2) { ui.loginErr = 'Guruh yoki kursni kiriting.'; return renderLogin(); }
    if (pass.length < 4) { ui.loginErr = 'Parol kamida 4 belgidan iborat bo‘lsin.'; return renderLogin(); }
    const id = ST.userId(name, group);
    let u = S.users[id];
    if (u) {
      if (u.pass && u.pass !== ST.hash(pass)) { ui.loginErr = 'Parol noto‘g‘ri. Shu ism va guruh bilan avval boshqa parol o‘rnatilgan.'; return renderLogin(); }
      if (!u.pass) u.pass = ST.hash(pass);
      u.lastSeen = Date.now();
      toast(`Qaytganingizdan xursandmiz, ${name.split(' ')[1] || name}! Progress tiklandi.`, 'success');
    } else {
      u = ST.createUser(id, name, group, pass, 'student');
      toast('Profil yaratildi. 1-bo‘limdan boshlang.', 'success');
    }
    startSession({ role: 'student', id });
  }

  function demoLogin() {
    const id = ST.userId('Demo Talaba', '4-kurs');
    if (!S.users[id]) ST.createUser(id, 'Demo Talaba', '4-kurs', null, 'student');
    S.users[id].lastSeen = Date.now();
    toast('Demo talaba sifatida kirdingiz.', 'success');
    startSession({ role: 'student', id });
  }

  function adminLogin(form) {
    const l = form.login.value.trim(), p = form.pass.value;
    if (l !== ADMIN_LOGIN || p !== ADMIN_PASS) { ui.loginErr = 'Login yoki parol noto‘g‘ri.'; return renderLogin(); }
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

    const adminItems = isAdmin() && !isPreview() ? `
      <li class="nav-label">Boshqaruv</li>
      <li><button class="nav-item ${ui.route === 'grading' ? 'active' : ''}" data-action="go" data-to="grading" title="Baholash va rubrika"><span class="nav-badge plain">${ic('rubric')}</span><span class="nav-txt"><span class="nav-t">Baholash va rubrika</span><span class="nav-s">15 ball</span></span></button></li>
      <li><button class="nav-item ${ui.route === 'editor' ? 'active' : ''}" data-action="go" data-to="editor" title="Test muharriri"><span class="nav-badge plain">${ic('edit')}</span><span class="nav-txt"><span class="nav-t">Test muharriri</span><span class="nav-s">${questions().length} savol</span></span></button></li>
      <li><button class="nav-item ${ui.route === 'students' ? 'active' : ''}" data-action="go" data-to="students" title="Talabalar progressi"><span class="nav-badge plain">${ic('users')}</span><span class="nav-txt"><span class="nav-t">Talabalar progressi</span><span class="nav-s">${students().length} ta talaba</span></span></button></li>` : '';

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
          ${adminItems}
        </ul>
      </nav>
      <div class="sb-foot">
        ${!isAdmin() || isPreview() ? `<button class="nav-item small" data-action="reset-progress" title="Progressni nolga tushirish"><span class="nav-badge plain">${ic('reset')}</span><span class="nav-txt"><span class="nav-t">Progressni tiklash</span></span></button>` : ''}
        <button class="nav-item small" data-action="logout" title="Chiqish"><span class="nav-badge plain">${ic('logout')}</span><span class="nav-txt"><span class="nav-t">Chiqish</span></span></button>
      </div>`;
  }

  function routeTitle() {
    const s = SECS.find(x => x.id === ui.route);
    if (s) return `${s.num}-bo‘lim · ${s.title}`;
    return { dashboard: 'Boshqaruv paneli', grading: 'Baholash va rubrika', editor: 'Kontent va test muharriri', students: 'Talabalar progressi' }[ui.route] || '';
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
    const fn = { dashboard: viewDashboard, s1: viewS1, s2: viewS2, s3: viewS3, s4: viewS4, s5: viewS5, s6: viewS6, grading: viewGrading, editor: viewEditor, students: viewStudents }[ui.route] || viewDashboard;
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
    const s = SECS.find(x => x.id === id), p = prog();
    const done = p[id].done;
    return `<section class="sec-hero" style="--c:${s.color}">
      <div class="sec-hero-ic">${ic(s.icon)}</div>
      <div class="sec-hero-txt">
        <div class="sec-meta"><span class="sec-num">${s.num}-bo‘lim</span><span class="pill">${s.points} ball</span>${done ? `<span class="pill ok">${ic('check')}Yakunlangan</span>` : `<span class="pill soft">Jarayonda</span>`}</div>
        <h1>${esc(s.title)}</h1>
        <p class="lead">${esc(s.lead)}</p>
        ${reqChips(id)}
      </div>
    </section>`;
  }

  function completeCard(id) {
    const s = SECS.find(x => x.id === id), p = prog();
    const idx = SECS.indexOf(s);
    const next = SECS[idx + 1];
    const done = p[id].done, ok = allOk(id, p);
    const list = reqs(id, p).map(r => `<li class="${r.ok ? 'yes' : 'no'}">${ic(r.ok ? 'checkCircle' : 'xCircle')}<span>${esc(r.l)}</span></li>`).join('');
    const actions = done
      ? (next ? `<button class="btn primary lg" data-action="go" data-to="${next.id}">Keyingi bosqichga o‘tish: ${next.num}-bo‘lim ${ic('arrowR')}</button>`
        : `<button class="btn primary lg" data-action="scroll-cert">${ic('award')}Sertifikatni ko‘rish</button>`)
      : `<button class="btn primary lg" data-action="finalize" data-sec="${id}" ${ok ? '' : 'disabled'}>${ic('check')}${id === 's6' ? 'Kursni yakunlash' : 'Bo‘limni yakunlash'}</button>
         ${ok ? '' : `<p class="hint">Tugma barcha shartlar bajarilgach faollashadi.</p>`}`;
    return `<section class="complete ${done ? 'is-done' : ok ? 'is-ready' : ''}" id="complete-${id}">
      <div class="complete-l">
        <h3>${done ? `${ic('checkCircle')} Bo‘lim yakunlangan · +${s.points} ball` : 'Bo‘limni yakunlash shartlari'}</h3>
        <ul class="req-list">${list}</ul>
        ${done && p[id].doneAt ? `<p class="hint">Yakunlangan sana: ${fmtDate(p[id].doneAt)}</p>` : ''}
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
    const p = prog();
    if (p[id].done) return;
    if (!allOk(id, p)) {
      const miss = reqs(id, p).filter(r => !r.ok).map(r => r.l).join('; ');
      toast(miss, 'warn', 'Hali barcha shartlar bajarilmagan');
      return;
    }
    p[id].done = true;
    p[id].doneAt = Date.now();
    const s = SECS.find(x => x.id === id);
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
            ? `<button class="btn primary lg" data-action="go" data-to="students">${ic('users')}Talabalar progressi</button><button class="btn ghost lg" data-action="toggle-preview">${ic('eye')}Talaba rejimida ko‘rish</button>`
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

    const map = `<section class="card">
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

    return `<div class="page">${hero}${stats}${gradeCard}${cert}${road}${map}</div>`;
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
  function viewS1() {
    const p = prog();
    const opened = p.s1.opened;
    const allOpen = opened.length >= D.s1.blocks.length;
    return `<div class="page">${secHero('s1')}
      <section class="card">
        <div class="card-h"><h2>${ic('file')}Kurs pasporti</h2></div>
        <dl class="passport">${D.s1.passport.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      </section>
      <section class="card">
        <div class="card-h"><h2>${ic('layers')}Mazmun bloklari</h2><span class="muted">Har bir blokni ochib o‘qing · ${opened.length}/${D.s1.blocks.length}</span></div>
        <div class="acc">${D.s1.blocks.map((b, i) => {
          const isOpen = ui.s1open === i, seen = opened.includes(i);
          return `<div class="acc-item ${isOpen ? 'open' : ''}">
            <button class="acc-h" data-action="acc" data-i="${i}" aria-expanded="${isOpen}">
              <span class="acc-ic">${ic(b.icon)}</span><span class="acc-t">${esc(b.title)}</span>
              ${seen ? `<span class="pill ok sm">${ic('check')}o‘qildi</span>` : `<span class="pill soft sm">yangi</span>`}
              <span class="acc-chev">${ic('chevD')}</span></button>
            ${isOpen ? `<div class="acc-b prose">${b.html}</div>` : ''}
          </div>`;
        }).join('')}</div>
        <label class="ack ${allOpen ? '' : 'disabled'}">
          <input type="checkbox" data-action="s1-ack" ${p.s1.ack ? 'checked' : ''} ${allOpen ? '' : 'disabled'}>
          <span><b>Konseptual asosni o‘zlashtirdim</b><em>${allOpen ? 'Kurs maqsadi, auditoriyasi va kutiladigan natijalar bilan tanishdim.' : 'Avval barcha bloklarni ochib o‘qing.'}</em></span>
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

  /* ---------------- ADMIN: talabalar ---------------- */
  function viewStudents() {
    const all = students();
    const groups = Array.from(new Set(all.map(u => u.group)));
    if (ui.stGroup !== 'all' && !groups.includes(ui.stGroup)) ui.stGroup = 'all';
    const st = all.filter(u => ui.stGroup === 'all' || u.group === ui.stGroup);
    return `<div class="page">
      <section class="page-h"><h1>Talabalar progressi</h1><p class="lead">O‘quv analitikasi: kim qaysi bosqichda, test natijasi, sarflangan vaqt va baho.</p></section>
      <section class="stats">
        ${stat('users', 'Talabalar', all.length, groups.length + ' ta guruh')}
        ${stat('chart', 'O‘rtacha progress', adminAvg() + '%', 'barcha talabalar')}
        ${stat('checks', 'O‘rtacha test', all.filter(u => u.progress.s4.attempts).length ? Math.round(all.filter(u => u.progress.s4.attempts).reduce((a, u) => a + u.progress.s4.best, 0) / all.filter(u => u.progress.s4.attempts).length) + '%' : '—', 'test ishlaganlar')}
        ${stat('alert', 'Yordam kerak', all.filter(u => overall(u.progress) < 35).length, 'progress 35% dan past')}
      </section>
      <section class="card">
        ${!all.length ? emptyStudents() : `
        <div class="filters">
          <select data-change="st-group" aria-label="Guruh"><option value="all">Barcha guruhlar</option>${groups.map(g => `<option ${ui.stGroup === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select>
          <button class="btn ghost" data-action="st-export">${ic('download')}CSV eksport</button>
        </div>
        <div class="scroll"><table class="tbl st-tbl stack">
          <thead><tr><th>Talaba</th><th>Guruh</th><th>Progress</th><th class="c">Bo‘lim</th><th class="c">Test</th><th class="c">Vaqt</th><th class="c">Baho</th><th></th></tr></thead>
          <tbody>${st.map(u => {
            const p = u.progress, pc = overall(p), gt = gradeTotal(u.id);
            return `<tr>
              <td data-l="Talaba"><span class="who"><span class="avatar sm">${esc(initials(u.name))}</span><b>${esc(u.name)}</b>${u.kind === 'sample' ? '<span class="pill soft sm">namuna</span>' : ''}</span></td>
              <td data-l="Guruh" class="nowrap">${esc(u.group)}</td>
              <td data-l="Progress"><span class="pbar"><span class="bar thin ${pc < 35 ? 'low' : ''}"><i style="width:${pc}%"></i></span><b>${pc}%</b></span></td>
              <td data-l="Bo‘lim" class="c num">${doneCount(p)}/6</td>
              <td data-l="Test" class="c num">${p.s4.attempts ? p.s4.best + '%' : '—'}</td>
              <td data-l="Vaqt" class="c nowrap">${fmtDur(u.time.total)}</td>
              <td data-l="Baho" class="c"><span class="pill ${gt != null ? 'ok' : 'soft'} sm">${gt != null ? fmtPts(gt) + '/15' : '—'}</span></td>
              <td data-l="Amallar" class="acts"><button class="icon-btn sm" data-action="st-grade" data-id="${esc(u.id)}" title="Baholash">${ic('rubric')}</button><button class="icon-btn sm" data-action="st-reset" data-id="${esc(u.id)}" title="Progressni tiklash">${ic('reset')}</button><button class="icon-btn sm danger" data-action="st-delete" data-id="${esc(u.id)}" title="O‘chirish">${ic('trash')}</button></td>
            </tr>`;
          }).join('')}</tbody></table></div>`}
      </section></div>`;
  }

  function seedDemo() {
    const mk = (name, group, upto, best, time) => {
      const id = ST.userId(name, group);
      const u = ST.createUser(id, name, group, null, 'sample');
      const p = u.progress;
      const now = Date.now();
      if (upto >= 1) Object.assign(p.s1, { opened: [0, 1, 2, 3], ack: true, done: true, doneAt: now });
      if (upto >= 2) Object.assign(p.s2, { answers: { 0: 1, 1: 1, 2: 1 }, checked: true, ack: true, done: true, doneAt: now });
      if (upto >= 3) Object.assign(p.s3, { parts: [0, 1, 2, 3, 4, 5], slides: D.slides.map((_, i) => i), done: true, doneAt: now });
      if (best) Object.assign(p.s4, { best, attempts: 2, history: [{ score: Math.round(best / 100 * 12), total: 12, at: now }] });
      if (upto >= 4) Object.assign(p.s4, { matchDone: true, done: true, doneAt: now });
      if (upto >= 5) Object.assign(p.s5, { watched: Array.from({ length: V.duration }, (_, i) => i), ack: true, done: true, doneAt: now });
      if (upto >= 6) Object.assign(p.s6, { plan: D.defense.map((_, i) => i), checklist: D.checklist.map((_, i) => i), self: { c1: 2, c2: 2, c3: 3, c4: 2.5, c5: 2, c6: 2.5 }, selfSavedAt: now, done: true, doneAt: now });
      u.time.total = time;
      u.lastSeen = now - Math.floor(Math.random() * 3600e3);
    };
    mk('Aliyev Jasur', '4-kurs 640-21', 6, 92, 14820);
    mk('Karimova Madina', '4-kurs 640-21', 3, 58, 6210);
    mk('Toshmatov Bekzod', '4-kurs 641-21', 1, 0, 1540);
    commit({ view: true });
    toast('3 ta namunaviy talaba qo‘shildi.', 'success');
  }

  function exportCSV() {
    const rows = [['Ism-familiya', 'Guruh', 'Progress %', 'Yakunlangan bo‘limlar', 'Test eng yaxshi %', 'Urinishlar', 'Vaqt (daqiqa)', 'Baho (15)'].concat(D.rubric.map(c => c.title))];
    students().forEach(u => {
      const g = S.grades[u.id];
      rows.push([u.name, u.group, overall(u.progress), doneCount(u.progress), u.progress.s4.best, u.progress.s4.attempts, Math.round(u.time.total / 60), g ? gradeTotal(u.id) : ''].concat(D.rubric.map(c => g ? g.scores[c.id] : '')));
    });
    const csv = '﻿' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    try {
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'TRICH_talabalar_progressi.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast('CSV fayl yuklab olindi.', 'success');
    } catch (e) { toast('Faylni yuklab bo‘lmadi.', 'error'); }
  }

  /* ---------------- hodisalar ---------------- */
  const actions = {
    'modal-close': () => closeModal(),
    'modal-ok': () => { const cb = modalCb; closeModal(); if (cb) cb(); },
    'login-tab': el => { ui.loginTab = el.dataset.tab; ui.loginErr = ''; renderLogin(); },
    'demo-login': () => demoLogin(),
    'admin-quick': () => { toast('Admin paneliga xush kelibsiz.', 'success'); startSession({ role: 'admin', id: ADMIN_ID, preview: false }); },
    'logout': () => modal({ icon: 'logout', title: 'Tizimdan chiqasizmi?', body: '<p>Progressingiz saqlanadi. Qayta kirganda shu joydan davom etasiz.</p>', confirmText: 'Chiqish', onConfirm: () => { stopVideo(true); ST.save(); S.session = null; ST.save(); ui.loginTab = 'student'; history.replaceState(null, '', '#'); render(); } }),
    'toggle-collapse': () => { S.ui.collapsed = !S.ui.collapsed; ST.save(); $('.shell').classList.toggle('collapsed', S.ui.collapsed); updateSidebar(); },
    'open-drawer': () => { ui.drawer = true; $('.shell').classList.add('drawer-open'); },
    'close-drawer': () => { ui.drawer = false; $('.shell').classList.remove('drawer-open'); },
    'go': el => navigate(el.dataset.to),
    'reset-progress': () => modal({
      icon: 'reset', tone: 'danger', title: 'Progressni nolga tushirasizmi?',
      body: '<p>Barcha bo‘limlar, test natijalari, ko‘rilgan video va sarflangan vaqt o‘chiriladi. Bu amalni qaytarib bo‘lmaydi.</p>',
      confirmText: 'Ha, tiklash', onConfirm: () => {
        stopVideo(false);
        ST.resetProgress(effId(), false);
        ui.quiz = null; ui.matchChecked = false; ui.s2checked = false; ui.slide = 0; ui.s3tab = 0; ui.vid.t = 0; ui.s1open = undefined;
        commit(); toast('Progress nolga tushirildi.', 'success'); navigate('dashboard');
      }
    }),
    'pv-reset': () => { ST.resetProgress(PREVIEW_ID, false); ui.quiz = null; ui.matchChecked = false; ui.s2checked = false; ui.vid.t = 0; commit(); toast('Sinov progressi tozalandi.', 'success'); navigate('dashboard'); },
    'toggle-preview': () => {
      stopVideo(true);
      S.session.preview = !S.session.preview;
      ui.quiz = null; ui.matchChecked = false; ui.s2checked = false; ui.vid.t = 0; ui.slide = 0; ui.s3tab = 0; ui.s1open = undefined;
      ST.save();
      toast(S.session.preview ? 'Talaba rejimi: qulflar faol.' : 'Admin rejimiga qaytdingiz.', 'info');
      let r = ui.route;
      if (S.session.preview && (ADMIN_ROUTES.includes(r) || SECS.some((s, i) => s.id === r && !unlocked(i)))) r = 'dashboard';
      ui.route = '';
      navigate(r);
    },
    'finalize': el => finalize(el.dataset.sec),

    'acc': el => {
      const i = Number(el.dataset.i), p = prog();
      ui.s1open = ui.s1open === i ? undefined : i;
      if (ui.s1open === i && !p.s1.opened.includes(i)) p.s1.opened.push(i);
      commit({ view: true });
    },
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
    'copy-fname': () => {
      const txt = $('#fname').textContent;
      const done = () => toast('Fayl nomi nusxalandi.', 'success');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, () => toast('Nusxalab bo‘lmadi — matnni qo‘lda belgilang.', 'warn'));
      else toast('Nusxalab bo‘lmadi — matnni qo‘lda belgilang.', 'warn');
    },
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

    'st-grade': el => { ui.gradeSel = el.dataset.id; navigate('grading'); },
    'st-reset': el => { const u = S.users[el.dataset.id]; modal({ icon: 'reset', tone: 'danger', title: 'Talaba progressini tiklaysizmi?', body: `<p><b>${esc(u.name)}</b> ning barcha progressi, vaqti va bahosi o‘chiriladi.</p>`, confirmText: 'Tiklash', onConfirm: () => { ST.resetProgress(u.id, true); commit({ view: true }); toast('Progress tiklandi.', 'success'); } }); },
    'st-delete': el => { const u = S.users[el.dataset.id]; modal({ icon: 'trash', tone: 'danger', title: 'Talabani o‘chirasizmi?', body: `<p><b>${esc(u.name)}</b> profili, progressi va bahosi butunlay o‘chiriladi.</p>`, confirmText: 'O‘chirish', onConfirm: () => { delete S.users[u.id]; delete S.grades[u.id]; if (ui.gradeSel === u.id) ui.gradeSel = null; commit({ view: true }); toast('Talaba o‘chirildi.', 'success'); } }); },
    'st-export': () => exportCSV()
  };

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
  });

  document.addEventListener('input', ev => {
    const el = ev.target, k = el.dataset && el.dataset.input;
    if (!k) return;
    if (k === 's2-q') { ui.s2f.q = el.value; $('#plan-body').innerHTML = planRows(); }
    else if (k === 'self') {
      const c = D.rubric.find(x => x.id === el.dataset.c);
      $('#out-' + c.id).textContent = `${fmtPts(Number(el.value))} / ${c.max}`;
      let s = 0; $$('input[data-input="self"]').forEach(r => { s += Number(r.value); });
      $('#self-total').textContent = fmtPts(s);
    } else if (k === 'grade-num') updateGradeSum();
  });

  document.addEventListener('submit', ev => {
    const f = ev.target, k = f.dataset.form;
    if (!k) return;
    ev.preventDefault();
    if (k === 'student-login') studentLogin(f);
    else if (k === 'admin-login') adminLogin(f);
    else if (k === 'grade') {
      const scores = {}; let bad = null;
      D.rubric.forEach(c => {
        const v = Number(f[c.id].value);
        if (isNaN(v) || v < 0 || v > c.max || Math.round(v * 2) !== v * 2) bad = c;
        scores[c.id] = Math.min(c.max, Math.max(0, isNaN(v) ? 0 : v));
      });
      if (bad) { toast(`«${bad.title}» uchun 0 dan ${bad.max} gacha, 0,5 qadamli ball kiriting.`, 'error', 'Noto‘g‘ri qiymat'); return; }
      S.grades[ui.gradeSel] = { scores, comment: f.comment.value.trim(), at: Date.now(), by: 'admin' };
      commit({ view: true });
      toast(`Baho saqlandi: ${fmtPts(gradeTotal(ui.gradeSel))} / 15`, 'success');
    } else if (k === 'editor') {
      const o = [0, 1, 2, 3].map(j => f['o' + j].value.trim());
      const q = { q: f.q.value.trim(), o, a: Number((f.querySelector('input[name="a"]:checked') || { value: 0 }).value), p: f.p.value.trim(), e: f.e.value.trim() };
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
    if (r !== ui.route) navigate(r);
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
    if (S.session) {
      const r = location.hash.replace('#', '');
      if (r && ROUTES.includes(r)) {
        const idx = SECS.findIndex(s => s.id === r);
        const adminBlocked = ADMIN_ROUTES.includes(r) && (!isAdmin() || isPreview());
        if (!adminBlocked && (idx < 0 || (S.users[effId()] && unlocked(idx)))) ui.route = r;
      }
      history.replaceState(null, '', '#' + ui.route);
    }
    render();
  })();
})();
