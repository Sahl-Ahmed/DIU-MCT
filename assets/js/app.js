/* =========================================================
   DIU MCT Department Website — app.js
   - 5-item accessible dropdown navigation (desktop + mobile accordion)
   - Home hero highlight switcher + 4-up 5s faculty intro carousel
   - Lightbox modal (Showcase), Article modal (Blog), Event modal
   - 9 pages: Home, About, Faculty & Labs, Academics, Showcase,
     News & Events, Blog, Resources & Fees, Contact
   - Dark/Light theme ("mct-theme") + EN/BN switcher ("mct-lang")
   ========================================================= */
(() => {
  'use strict';

  const D = window.MCT_DATA;
  if (!D) {
    document.getElementById('main')?.insertAdjacentHTML('afterbegin',
      '<p class="noscript">Data bundle missing. Run <code>node tools/build-data.mjs</code>.</p>');
    return;
  }

  /* ---------------- State & helpers ---------------- */
  const LS_THEME = 'mct-theme';
  const LS_LANG = 'mct-lang';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  const state = {
    lang: store.get(LS_LANG) === 'bn' ? 'bn' : 'en',
    page: document.body.dataset.page || 'home',
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const t = (key) => {
    const node = key.split('.').reduce((o, k) => (o ? o[k] : undefined), D.i18n);
    if (!node) return key;
    return node[state.lang] ?? node.en ?? key;
  };
  const L = (obj, base) => (state.lang === 'bn' && obj[`${base}_bn`]) ? obj[`${base}_bn`] : (obj[`${base}_en`] ?? obj[base] ?? '');
  const locale = () => (state.lang === 'bn' ? 'bn-BD' : 'en-GB');
  const num = (n) => new Intl.NumberFormat(locale()).format(n);
  const creditLabel = (n) => (n === 1 ? t('common.credit_one') : t('common.credits'));
  const parseDate = (s) => new Date(`${s}T00:00:00`);
  const fmtDate = (s) => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(parseDate(s));

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const statusOf = (s) => {
    const diff = (parseDate(s) - today) / 864e5;
    if (diff >= 0) return 'upcoming';
    if (diff >= -45) return 'recent';
    return 'past';
  };

  /* ---------------- Crisp Vector Icons ---------------- */
  const svg = (paths, extra = '') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra ? ' ' + extra : ''}>${paths}</svg>`;

  const icon = {
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 'class="icon-sun"'),
    moon: svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', 'class="icon-moon"'),
    globe: svg('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
    menu: svg('<path d="M4 6h16M4 12h16M4 18h16"/>', 'class="icon-menu"'),
    close: svg('<path d="M6 6l12 12M18 6L6 18"/>', 'class="icon-close"'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    chevron: svg('<path d="m6 9 6 6 6-6"/>', 'width="18" height="18"'),
    chevLeft: svg('<path d="m15 18-6-6 6-6"/>'),
    chevRight: svg('<path d="m9 18 6-6-6-6"/>'),
    arrowUp: svg('<path d="m18 15-6-6-6 6"/>'),
    external: svg('<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'),
    pin: svg('<path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>', 'width="14" height="14" style="display:inline;vertical-align:-2px"'),
    mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'),
    phone: svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    info: svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'),
    laptop: svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>'),
    book: svg('<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>'),
    users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
    calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    clock: svg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>'),
    layers: svg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>'),
    award: svg('<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>'),
    creditCard: svg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>'),
    box: svg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>'),
    pen: svg('<path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/>'),
    gamepad: svg('<line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="4"/>'),
    film: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 8h5M2 16h5M17 8h5M17 16h5M2 12h20"/>'),
    briefcase: svg('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'),
    cpu: svg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>'),
    cap: svg('<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 2.7 3 6 3s6-1 6-3v-5"/>'),
  };

  const MAJOR_ICONS = [icon.box, icon.pen, icon.gamepad, icon.film];

  function labIcon(name) {
    const n = name.toLowerCase();
    if (n.includes('3d')) return icon.box;
    if (n.includes('visual')) return icon.pen;
    if (n.includes('game') || n.includes('ar/vr')) return icon.gamepad;
    if (n.includes('film') || n.includes('media')) return icon.film;
    if (n.includes('innovation')) return icon.cpu;
    return icon.briefcase;
  }

  /* ---------------- Navigation Structure (5 sleek items + dropdowns) ---------------- */
  const NAV_TREE = [
    { id: 'home', href: 'index.html', key: 'nav.home' },
    {
      id: 'department', key: 'nav.department',
      children: [
        { id: 'about', href: 'about.html', key: 'nav.about' },
        { id: 'faculty-labs', href: 'faculty-labs.html', key: 'nav.faculty_labs' },
      ],
    },
    {
      id: 'academics-menu', key: 'nav.academics_menu',
      children: [
        { id: 'academics', href: 'academics.html', key: 'nav.academics' },
        { id: 'fees', href: 'resources.html#fees', key: 'nav.fees_waivers' },
        { id: 'resources', href: 'resources.html', key: 'nav.resources' },
      ],
    },
    {
      id: 'showcase-menu', key: 'nav.showcase_menu',
      children: [
        { id: 'showcase', href: 'showcase.html', key: 'nav.showcase' },
        { id: 'events-news', href: 'events-news.html', key: 'nav.events_news' },
        { id: 'blog', href: 'blog.html', key: 'nav.blog' },
      ],
    },
    { id: 'contact', href: 'contact.html', key: 'nav.contact' },
  ];

  const PAGE_KEY = {
    home: 'nav.home',
    about: 'nav.about',
    'faculty-labs': 'nav.faculty_labs',
    academics: 'nav.academics',
    resources: 'nav.resources',
    showcase: 'nav.showcase',
    'events-news': 'nav.events_news',
    blog: 'nav.blog',
    contact: 'nav.contact',
  };

  const SUBNAV = {
    about: [
      ['#history-title', 'about.title'],
      ['#about-majors-title', 'academics.majors_title'],
      ['#about-careers-title', 'academics.careers'],
      ['#about-voices-title', 'home.testimonials'],
    ],
    academics: [
      ['#dist-title', 'academics.distribution'],
      ['#catalog-title', 'academics.catalog'],
      ['#majors-title', 'academics.majors_title'],
      ['#careers-title', 'academics.careers'],
    ],
    'faculty-labs': [
      ['#dir-title', 'faculty.directory'],
      ['#labs-title', 'faculty.labs'],
    ],
    resources: [
      ['#fees', 'resources.fees'],
      ['#waiver-title', 'resources.waivers'],
      ['#toolkit-title', 'resources.toolkit'],
      ['#links-title', 'resources.links'],
    ],
  };

  /* ---------------- Theme ---------------- */
  const currentTheme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    store.set(LS_THEME, theme);
    updateControlLabels();
  }

  /* ---------------- Modal System (Showcase Lightbox / Blog Reader / Event Detail) ---------------- */
  let lastFocus = null;
  let modalMode = null; // 'showcase' | 'blog' | 'event'
  let modalIdx = 0;
  let modalList = [];

  function ensureModal() {
    let m = $('#app-modal');
    if (m) return m;
    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal-backdrop" id="app-modal" hidden>
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">
          <button type="button" class="modal-close" id="modal-close" aria-label="Close">${icon.close}</button>
          <div id="modal-content"></div>
        </div>
      </div>`);
    m = $('#app-modal');
    m.addEventListener('click', (e) => { if (e.target === m) closeModal(); });
    $('#modal-close', m).addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
      if (m.hidden) return;
      if (e.key === 'Escape') closeModal();
      else if (modalMode === 'showcase' && e.key === 'ArrowLeft') openShowcaseModal((modalIdx - 1 + modalList.length) % modalList.length, modalList);
      else if (modalMode === 'showcase' && e.key === 'ArrowRight') openShowcaseModal((modalIdx + 1) % modalList.length, modalList);
    });
    return m;
  }

  function openModal(html, mode) {
    const m = ensureModal();
    lastFocus = document.activeElement;
    modalMode = mode;
    $('#modal-content', m).innerHTML = html;
    m.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#modal-close', m).setAttribute('aria-label', t('controls.close'));
    $('.modal-dialog', m).focus();
  }

  function closeModal() {
    const m = $('#app-modal');
    if (!m || m.hidden) return;
    m.hidden = true;
    modalMode = null;
    document.body.style.overflow = '';
    lastFocus?.focus?.();
  }

  function linkCourses(str) {
    return esc(str).replace(/[A-Z]{3}\d{3}/g, (code) => `<a href="academics.html#course-${code}">${code}</a>`);
  }

  function openShowcaseModal(idx, list = D.showcase.projects) {
    modalList = list;
    modalIdx = idx;
    const p = list[idx];
    if (!p) return;
    openModal(`
      <div class="modal-grid modal-grid--split">
        <div class="modal-media">
          <img src="${esc(p.image)}" alt="${esc(L(p, 'title'))}">
        </div>
        <div class="modal-body">
          <span class="track-label">${esc(p.software)} · ${esc(p.course_code)}</span>
          <h2 id="modal-title">${esc(L(p, 'title'))}</h2>
          <p class="muted" style="margin:0;font-weight:600">${esc(L(p, 'caption'))}</p>
          <p style="margin:0">${esc(L(p, 'description'))}</p>
          <div class="card-meta" style="margin-top:.35rem">
            <span class="tag">${esc(t('showcase.software'))}: ${esc(p.software)}</span>
            <span class="tag">${esc(t('showcase.related_courses'))}: ${linkCourses(p.course_code)}</span>
          </div>
          <p class="muted" style="font-size:.88rem;margin:0"><strong>${esc(t('showcase.credit'))}:</strong> ${esc(p.student_credit)}</p>
          <div class="modal-nav">
            <button type="button" class="btn btn--ghost btn--sm" id="lb-prev">${icon.chevLeft}<span>${esc(t('controls.prev'))}</span></button>
            <span class="muted" style="font-size:.85rem">${num(idx + 1)} / ${num(list.length)}</span>
            <button type="button" class="btn btn--ghost btn--sm" id="lb-next"><span>${esc(t('controls.next'))}</span>${icon.chevRight}</button>
          </div>
        </div>
      </div>`, 'showcase');
    $('#lb-prev')?.addEventListener('click', () => openShowcaseModal((idx - 1 + list.length) % list.length, list));
    $('#lb-next')?.addEventListener('click', () => openShowcaseModal((idx + 1) % list.length, list));
  }

  function openArticleModal(id) {
    const art = D.site.articles.find((a) => a.id === id);
    if (!art) return;
    const paras = (state.lang === 'bn' ? art.body_bn : art.body_en) || art.body_en;
    openModal(`
      <div class="modal-grid">
        <div class="modal-media" style="max-height:340px">
          <img src="${esc(art.image)}" alt="${esc(L(art, 'title'))}" style="max-height:300px">
        </div>
        <div class="modal-body">
          <div class="card-meta">
            <span class="badge">${esc(L(art, 'category'))}</span>
            <span>${esc(fmtDate(art.date))}</span>
            <span>${esc(L(art, 'read_time'))}</span>
          </div>
          <h2 id="modal-title">${esc(L(art, 'title'))}</h2>
          ${paras.map((p) => `<p style="margin:0">${esc(p)}</p>`).join('')}
          ${(art.related_courses || []).length ? `<p style="margin:.4rem 0 0"><strong>${esc(t('blog.related'))}:</strong> ${art.related_courses.map((c) => `<a href="academics.html#course-${esc(c)}">${esc(c)}</a>`).join(', ')}</p>` : ''}
        </div>
      </div>`, 'blog');
  }

  function openEventModal(ev) {
    if (!ev) return;
    const st = statusOf(ev.date);
    openModal(`
      <div class="modal-body">
        <div class="card-meta">
          <span class="badge">${esc(ev.category)}</span>
          <span class="badge">${esc(t(`common.${st}`))}</span>
          <span>${esc(fmtDate(ev.date))}</span>
        </div>
        <h2 id="modal-title">${esc(L(ev, 'title'))}</h2>
        ${ev.location ? `<p class="muted" style="margin:0">${icon.pin} ${esc(ev.location)}</p>` : ''}
        ${ev.speakers ? `<p style="margin:0"><strong>${esc(t('events.speakers'))}:</strong> ${ev.speakers.map(esc).join(', ')}</p>` : ''}
        ${ev.chief_guest ? `<p style="margin:0"><strong>${esc(t('events.chief_guest'))}:</strong> ${esc(ev.chief_guest)}</p>` : ''}
        ${ev.summary_bn ? `<p style="margin:0">${esc(ev.summary_bn)}</p>` : ''}
      </div>`, 'event');
  }

  /* ---------------- Shell + Dropdown Navigation ---------------- */
  function renderShell() {
    const header = $('.site-header');
    const isCurrent = (href) => {
      if (!href) return false;
      const clean = href.split('#')[0];
      const map = { 'index.html': 'home', 'about.html': 'about', 'faculty-labs.html': 'faculty-labs', 'academics.html': 'academics', 'resources.html': 'resources', 'showcase.html': 'showcase', 'events-news.html': 'events-news', 'blog.html': 'blog', 'contact.html': 'contact' };
      if (href.includes('#fees') && location.hash === '#fees' && state.page === 'resources') return true;
      if (href === 'resources.html' && location.hash === '#fees' && state.page === 'resources') return false;
      return map[clean] === state.page;
    };

    const navHtml = NAV_TREE.map((item) => {
      if (!item.children) {
        return `<li class="nav-item"><a class="nav-link" href="${item.href}" data-i18n="${item.key}"${isCurrent(item.href) ? ' aria-current="page"' : ''}></a></li>`;
      }
      const parentActive = item.children.some((c) => isCurrent(c.href));
      return `
        <li class="nav-item has-sub">
          <button type="button" class="nav-trigger" aria-expanded="false"${parentActive ? ' aria-current="page"' : ''}>
            <span data-i18n="${item.key}"></span>${icon.chevron}
          </button>
          <ul class="nav-dropdown">
            ${item.children.map((c) => `<li><a href="${c.href}" data-i18n="${c.key}"${isCurrent(c.href) ? ' aria-current="page"' : ''}></a></li>`).join('')}
          </ul>
        </li>`;
    }).join('');

    header.innerHTML = `
      <div class="container header-inner">
        <a class="brand" href="index.html">
          <span class="brand-logo-wrap">
            <img class="brand-logo" src="logo/logo.png" alt="Daffodil International University" width="180" height="48">
          </span>
          <span class="brand-sep" aria-hidden="true"></span>
          <span class="brand-dept" data-i18n="common.dept_full"></span>
        </a>
        <div class="controls">
          <button type="button" class="lang-btn" id="lang-toggle">${icon.globe}<span id="lang-text"></span></button>
          <button type="button" class="icon-btn theme-btn" id="theme-toggle">${icon.moon}${icon.sun}<span class="visually-hidden" id="theme-label"></span></button>
          <button type="button" class="icon-btn nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="site-nav">${icon.menu}${icon.close}</button>
        </div>
        <nav class="site-nav" id="site-nav" aria-label="Primary">
          <ul class="nav-list">${navHtml}</ul>
        </nav>
      </div>`;

    const pageHero = $('.hero--page');
    if (pageHero) {
      const container = $('.container', pageHero);
      const pgKey = PAGE_KEY[state.page];
      if (container && pgKey && !$('.breadcrumb', container)) {
        container.insertAdjacentHTML('afterbegin',
          `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html" data-i18n="nav.home"></a><span aria-hidden="true">/</span><span data-i18n="${pgKey}"></span></nav>`);
      }
      if (SUBNAV[state.page] && !$('.subnav-bar')) {
        pageHero.insertAdjacentHTML('afterend', `
          <nav class="subnav-bar" aria-label="Section navigation">
            <div class="container subnav-inner">
              <span class="subnav-label" data-i18n="common.on_this_page"></span>
              ${SUBNAV[state.page].map(([href, k]) => `<a class="subnav-link" href="${href}" data-i18n="${k}"></a>`).join('')}
            </div>
          </nav>`);
      }
    }

    const ab = D.curriculum.approved_by;
    $('.site-footer').innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <section aria-labelledby="f-about">
            <h2 id="f-about" data-i18n-field="department"></h2>
            <p class="muted" data-i18n-field="university"></p>
            <address class="muted" style="font-style:normal">
              <strong data-i18n="common.contact"></strong>: ${esc(ab.campus)}<br>
              ${ab.email.map((e) => `<a href="mailto:${esc(e)}">${esc(e)}</a>`).join(' · ')}<br>
              ${ab.phone.map((p) => `<a href="tel:${esc(p.replace(/\s/g, ''))}">${esc(p)}</a>`).join(' · ')}
            </address>
          </section>
          <nav aria-labelledby="f-links">
            <h2 id="f-links" data-i18n="common.quick_links"></h2>
            <ul>
              <li><a href="index.html" data-i18n="nav.home"></a></li>
              <li><a href="about.html" data-i18n="nav.about"></a></li>
              <li><a href="academics.html" data-i18n="nav.academics"></a></li>
              <li><a href="faculty-labs.html" data-i18n="nav.faculty_labs"></a></li>
              <li><a href="showcase.html" data-i18n="nav.showcase"></a></li>
              <li><a href="blog.html" data-i18n="nav.blog"></a></li>
              <li><a href="contact.html" data-i18n="nav.contact"></a></li>
            </ul>
          </nav>
          <section aria-labelledby="f-portals">
            <h2 id="f-portals" data-i18n="common.portals"></h2>
            <ul id="footer-portals"></ul>
          </section>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} <span data-i18n-field="department"></span>, DIU</span>
          <span data-i18n="common.footer_note"></span>
        </div>
      </div>`;

    const btt = document.createElement('button');
    btt.type = 'button';
    btt.className = 'back-top';
    btt.id = 'back-top';
    btt.innerHTML = icon.arrowUp;
    document.body.appendChild(btt);
    window.addEventListener('scroll', () => btt.classList.toggle('is-visible', window.scrollY > 360), { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    $('#theme-toggle').addEventListener('click', () => setTheme(currentTheme() === 'dark' ? 'light' : 'dark'));
    $('#lang-toggle').addEventListener('click', () => setLang(state.lang === 'en' ? 'bn' : 'en'));

    // Mobile drawer + Dropdown interactions
    const toggle = $('#nav-toggle');
    const nav = $('#site-nav');
    const closeAllDropdowns = (except = null) => {
      $$('.nav-item.has-sub', nav).forEach((li) => {
        if (li === except) return;
        li.classList.remove('is-open');
        $('.nav-trigger', li)?.setAttribute('aria-expanded', 'false');
      });
    };
    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (!open) closeAllDropdowns();
      updateControlLabels();
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    nav.addEventListener('click', (e) => {
      const trig = e.target.closest('.nav-trigger');
      if (trig) {
        const li = trig.closest('.nav-item');
        const next = !li.classList.contains('is-open');
        closeAllDropdowns(next ? li : null);
        li.classList.toggle('is-open', next);
        trig.setAttribute('aria-expanded', String(next));
        return;
      }
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.site-header')) closeAllDropdowns();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        if (nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
      }
    });
    window.matchMedia('(min-width: 1240px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
  }

  function externalLink(item, cls = '') {
    return `<a class="${cls}" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(L(item, 'label'))}<span class="visually-hidden"> (${esc(t('common.external'))})</span>${cls ? icon.external : ''}</a>`;
  }

  function updateControlLabels() {
    const lb = $('#lang-toggle');
    if (!lb) return;
    $('#lang-text').textContent = t('controls.language_switch');
    lb.setAttribute('aria-label', t('controls.switch_language'));
    lb.setAttribute('lang', state.lang === 'en' ? 'bn' : 'en');

    const dark = currentTheme() === 'dark';
    const tb = $('#theme-toggle');
    const lbl = dark ? t('controls.switch_to_light') : t('controls.switch_to_dark');
    tb.setAttribute('aria-label', lbl);
    tb.setAttribute('aria-pressed', String(dark));
    tb.title = dark ? t('controls.light_mode') : t('controls.dark_mode');
    $('#theme-label').textContent = lbl;

    const nt = $('#nav-toggle');
    const open = nt.getAttribute('aria-expanded') === 'true';
    nt.setAttribute('aria-label', open ? t('controls.close_menu') : t('controls.open_menu'));

    const btt = $('#back-top');
    if (btt) {
      btt.setAttribute('aria-label', t('common.back_to_top'));
      btt.title = t('common.back_to_top');
    }
  }

  function applyI18n(root = document) {
    $$('[data-i18n]', root).forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-placeholder]', root).forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    $$('[data-i18n-aria]', root).forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $$('[data-i18n-field]', root).forEach((el) => { el.textContent = L(D.program, `${el.dataset.i18nField}_name`) || L(D.program, el.dataset.i18nField); });
    const portals = $('#footer-portals');
    if (portals) portals.innerHTML = D.resources.academic_and_student_portals.slice(0, 4).map((p) => `<li>${externalLink(p)}</li>`).join('');
  }

  function setLang(lang) {
    state.lang = lang;
    store.set(LS_LANG, lang);
    document.documentElement.lang = lang;
    applyI18n();
    updateControlLabels();
    renderPage();
    const title = $('[data-page-title]');
    document.title = `${title ? title.textContent + ' · ' : ''}${L(D.program, 'department_name')} · DIU`;
  }

  /* ---------------- Shared fragments ---------------- */
  function noticeItem(ev, { showStatus = true, greenDate = false, clickable = false, idx = -1 } = {}) {
    const d = parseDate(ev.date);
    const st = statusOf(ev.date);
    const extra = [];
    if (ev.location) extra.push(`<span>${icon.pin} ${esc(ev.location)}</span>`);
    if (ev.speakers) extra.push(`<span><strong>${esc(t('events.speakers'))}:</strong> ${ev.speakers.map(esc).join(', ')}</span>`);
    if (ev.chief_guest) extra.push(`<span><strong>${esc(t('events.chief_guest'))}:</strong> ${esc(ev.chief_guest)}</span>`);
    return `
      <li class="card card--hover notice">
        <time class="date-block${greenDate ? ' date-block--green' : ''}" datetime="${esc(ev.date)}">
          <span class="d">${new Intl.DateTimeFormat(locale(), { day: 'numeric' }).format(d)}</span>
          <span class="m">${new Intl.DateTimeFormat(locale(), { month: 'short' }).format(d)}</span>
          <span class="y">${new Intl.DateTimeFormat(locale(), { year: 'numeric' }).format(d)}</span>
        </time>
        <div>
          <div class="card-meta" style="margin-bottom:.35rem">
            <span class="badge">${esc(ev.category)}</span>
            ${showStatus ? `<span class="badge">${esc(t(`common.${st}`))}</span>` : ''}
          </div>
          <h3 lang="${state.lang}">${esc(L(ev, 'title'))}</h3>
          ${ev.summary_bn && state.lang === 'bn' ? `<p class="muted" style="margin:.2rem 0 .4rem">${esc(ev.summary_bn)}</p>` : ''}
          <div class="card-meta">${extra.join('')}</div>
          ${clickable ? `<div style="margin-top:.55rem"><button type="button" class="btn btn--ghost btn--sm" data-event-idx="${idx}">${esc(t('common.details'))}</button></div>` : ''}
        </div>
      </li>`;
  }

  function labCard(lab) {
    return `
      <li class="card card--hover lab-card">
        <span class="lab-icon">${labIcon(lab.name_en)}</span>
        <div>
          <h3>${esc(L(lab, 'name'))}</h3>
          <p>${icon.pin} <span class="visually-hidden">${esc(t('common.location'))}: </span>${esc(lab.location)}</p>
        </div>
      </li>`;
  }

  function majorCard(m, i) {
    return `
      <article class="card card--hover major">
        <div class="major-head">
          <span class="major-icon" aria-hidden="true">${MAJOR_ICONS[i % MAJOR_ICONS.length]}</span>
          <h3>${esc(L(m, 'name'))}</h3>
        </div>
        <ul class="topic-list" aria-label="${esc(L(m, 'name'))}">${m.topics.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </article>`;
  }

  function testimonialCard(item) {
    return `
      <article class="card card--hover quote-card">
        <p class="quote-text">“${esc(L(item, 'quote'))}”</p>
        <div class="quote-author">
          <strong>${esc(L(item, 'author'))}</strong>
          <span>${esc(L(item, 'role'))}</span>
        </div>
      </article>`;
  }

  function showcaseCardHTML(p, idx, { compact = false } = {}) {
    return `
      <li class="card card--hover show-card" style="animation-delay:${Math.min(idx * 35, 240)}ms">
        <button type="button" class="show-trigger" data-showcase-id="${p.id}" aria-label="${esc(`${L(p, 'title')} — ${t('showcase.open_lightbox')}`)}">
          <div class="show-img-wrap">
            <img class="show-img" src="${esc(p.image)}" alt="${esc(L(p, 'title'))}" loading="lazy" decoding="async">
          </div>
          <div class="show-body">
            <span class="track-label">${esc(p.software)} · ${esc(p.course_code)}</span>
            <h3>${esc(L(p, 'title'))}</h3>
            ${compact ? '' : `<p>${esc(L(p, 'caption'))}</p><div class="card-meta" style="margin-top:auto"><span>${esc(p.student_credit)}</span></div>`}
          </div>
        </button>
      </li>`;
  }

  const notices2026 = () => D.events.official_events_and_notices
    .filter((e) => e.date.startsWith('2026'))
    .sort((a, b) => b.date.localeCompare(a.date));
  const deptEvents = () => D.events.official_events_and_notices
    .filter((e) => !e.date.startsWith('2026'))
    .sort((a, b) => b.date.localeCompare(a.date));

  /* ---------------- Count-Up Animation ---------------- */
  let countRaf = 0;
  function animateCounters() {
    cancelAnimationFrame(countRaf);
    const els = $$('.stat-num[data-target]');
    if (!els.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => { el.textContent = num(+el.dataset.target); });
      return;
    }
    const start = performance.now();
    const duration = 950;
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      els.forEach((el) => { el.textContent = num(Math.round(+el.dataset.target * eased)); });
      if (p < 1) countRaf = requestAnimationFrame(step);
      else els.forEach((el) => { el.textContent = num(+el.dataset.target); });
    };
    countRaf = requestAnimationFrame(step);
  }

  /* =========================================================
     PAGE: HOME (Hero Switcher + Best Works + 4-up Faculty Slider)
     ========================================================= */
  const heroState = { idx: 0, timer: 0, paused: false };
  const facSlide = { idx: 0, timer: 0, resetTimer: 0, paused: false };

  function applyHeroSlide(nextIdx) {
    const slides = D.site.hero_slides || [];
    if (!slides.length) return;
    heroState.idx = (nextIdx + slides.length) % slides.length;
    const s = slides[heroState.idx];
    const img = $('#hero-slide-img');
    if (img && img.getAttribute('src') !== s.image) {
      img.classList.add('is-switching');
      setTimeout(() => {
        img.src = s.image;
        img.classList.remove('is-switching');
      }, 150);
    }
    $('#hero-eyebrow').textContent = L(s, 'badge');
    $('#hero-title').textContent = L(s, 'title');
    $('#hero-lead').textContent = L(s, 'subtitle');
    $('#hero-actions').innerHTML = `
      <a class="btn btn--blue" href="${esc(s.cta_href)}">${icon.book}<span>${esc(L(s, 'cta_label'))}</span></a>
      <a class="btn btn--light-outline" href="showcase.html">${icon.layers}<span>${esc(t('home.cta_showcase'))}</span></a>`;
  }

  function startHeroAuto() {
    clearInterval(heroState.timer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    heroState.timer = setInterval(() => {
      if (!heroState.paused && !document.hidden) applyHeroSlide(heroState.idx + 1);
    }, 10000);
  }

  function facultyCardMarkup(f, extraCls = '') {
    return `
      <li class="card card--hover faculty-card${extraCls ? ' ' + extraCls : ''}" data-type="${esc(f.type)}">
        <img class="portrait" src="${esc(f.image_file)}" alt="${esc(`${t('faculty.portrait_of')} ${f.name}, ${f.designation}`)}" width="152" height="152" decoding="async">
        <h3>${esc(f.name)}</h3>
        <p class="designation">${esc(f.designation)}</p>
      </li>`;
  }

  function stepFacultyCarousel(delta) {
    const track = $('#home-faculty-track');
    const total = D.faculty.length;
    if (!track || total <= 1) return;
    clearTimeout(facSlide.resetTimer);

    if (delta < 0 && facSlide.idx === 0) {
      track.style.transition = 'none';
      facSlide.idx = total;
      track.style.setProperty('--idx', String(facSlide.idx));
      void track.offsetWidth;
      track.style.transition = '';
    }

    facSlide.idx += delta;
    track.style.setProperty('--idx', String(facSlide.idx));

    if (facSlide.idx >= total) {
      facSlide.resetTimer = setTimeout(() => {
        track.style.transition = 'none';
        facSlide.idx = 0;
        track.style.setProperty('--idx', '0');
        void track.offsetWidth;
        track.style.transition = '';
      }, 640);
    }
  }

  function startFacultyAuto() {
    clearInterval(facSlide.timer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || D.faculty.length <= 4) return;
    facSlide.timer = setInterval(() => {
      if (!facSlide.paused && !document.hidden) stepFacultyCarousel(1);
    }, 5000);
  }

  function renderHomeFaculty() {
    const track = $('#home-faculty-track');
    if (!track || !D.faculty.length) return;
    const clones = D.faculty.slice(0, Math.min(4, D.faculty.length));
    track.innerHTML = [...D.faculty, ...clones].map((f) => facultyCardMarkup(f, 'faculty-slide')).join('');
    $$('img.portrait', track).forEach((img) => img.addEventListener('error', () => img.closest('li')?.remove(), { once: true }));
    track.style.transition = 'none';
    facSlide.idx = 0;
    track.style.setProperty('--idx', '0');
    void track.offsetWidth;
    track.style.transition = '';
    startFacultyAuto();
  }

  function bindHome() {
    const prev = $('#fac-prev');
    const next = $('#fac-next');
    const wrap = $('#home-faculty-carousel');
    if (prev) prev.innerHTML = icon.chevLeft;
    if (next) next.innerHTML = icon.chevRight;
    prev?.addEventListener('click', () => { stepFacultyCarousel(-1); startFacultyAuto(); });
    next?.addEventListener('click', () => { stepFacultyCarousel(1); startFacultyAuto(); });
    wrap?.addEventListener('mouseenter', () => { facSlide.paused = true; });
    wrap?.addEventListener('mouseleave', () => { facSlide.paused = false; });
    wrap?.addEventListener('focusin', () => { facSlide.paused = true; });
    wrap?.addEventListener('focusout', () => { facSlide.paused = false; });

    const hBanner = $('#hero-banner');
    hBanner?.addEventListener('mouseenter', () => { heroState.paused = true; });
    hBanner?.addEventListener('mouseleave', () => { heroState.paused = false; });
    hBanner?.addEventListener('focusin', () => { heroState.paused = true; });
    hBanner?.addEventListener('focusout', () => { heroState.paused = false; });

    $('#home-showcase')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-showcase-id]');
      if (!btn) return;
      const idx = D.showcase.projects.findIndex((p) => p.id === +btn.dataset.showcaseId);
      if (idx >= 0) openShowcaseModal(idx, D.showcase.projects);
    });
  }

  function renderHome() {
    const p = D.program;
    applyHeroSlide(heroState.idx);
    startHeroAuto();

    const stats = [
      [parseInt(p.duration, 10), 'home.stat_years', icon.clock],
      [p.total_semesters, 'home.stat_semesters', icon.calendar],
      [p.credit_requirement, 'home.stat_credits', icon.award],
      [p.majors_count, 'home.stat_majors', icon.layers],
    ];
    $('#stats').innerHTML = stats.map(([n, k, ic]) => `
      <li class="stat">
        <span class="stat-icon" aria-hidden="true">${ic}</span>
        <div>
          <span class="stat-num" data-target="${n}">${num(0)}</span>
          <span class="stat-label">${esc(t(k))}</span>
        </div>
      </li>`).join('');
    animateCounters();

    const featuredIds = [1, 3, 5, 2];
    const featured = featuredIds.map((id) => D.showcase.projects.find((x) => x.id === id)).filter(Boolean);
    $('#home-showcase').innerHTML = featured.map((item, i) => showcaseCardHTML(item, i, { compact: true })).join('');

    $('#home-majors').innerHTML = D.curriculum.major_specializations.map(majorCard).join('');
    renderHomeFaculty();
    $('#home-labs').innerHTML = D.labs.map(labCard).join('');
    $('#home-notices').innerHTML = notices2026().slice(0, 3).map((e) => noticeItem(e)).join('');
    $('#home-testimonials').innerHTML = D.site.testimonials.map(testimonialCard).join('');

    const ql = [
      [icon.book, 'academics.html', 'nav.academics', 'academics.lead'],
      [icon.users, 'faculty-labs.html', 'nav.faculty_labs', 'faculty.lead'],
      [icon.layers, 'showcase.html', 'nav.showcase', 'showcase.lead'],
      [icon.creditCard, 'resources.html', 'nav.resources', 'resources.lead'],
      [icon.calendar, 'events-news.html', 'nav.events_news', 'events.lead'],
      [icon.mail, 'contact.html', 'nav.contact', 'contact.lead'],
    ];
    $('#home-quick').innerHTML = ql.map(([ic, href, k, d]) => `
      <li class="card card--hover"><a class="quick-link" href="${href}">
        <span class="ql-icon" aria-hidden="true">${ic}</span><strong>${esc(t(k))}</strong><span>${esc(t(d))}</span>
      </a></li>`).join('') +
      D.resources.academic_and_student_portals.slice(0, 2).map((l) => `
      <li class="card card--hover"><a class="quick-link" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">
        <span class="ql-icon" aria-hidden="true">${icon.external}</span><strong>${esc(L(l, 'label'))}</strong><span>${esc(new URL(l.url).hostname)} <span class="visually-hidden">(${esc(t('common.external'))})</span></span>
      </a></li>`).join('');
  }

  /* =========================================================
     PAGE: ABOUT US
     ========================================================= */
  function renderAbout() {
    const A = D.site.about;
    $('#history-title').textContent = L(A, 'history_title');
    $('#history-body').textContent = L(A, 'history');
    $('#vision-body').textContent = L(A, 'vision');
    $('#mission-body').textContent = L(A, 'mission');
    $('#about-majors').innerHTML = D.curriculum.major_specializations.map(majorCard).join('');
    $('#about-careers').innerHTML = D.program.career_paths.map((x) => `<li>${icon.check}<span>${esc(x)}</span></li>`).join('');
    $('#about-industries').innerHTML = D.program.target_industries.map((x) => `<li>${icon.check}<span>${esc(x)}</span></li>`).join('');
    $('#about-eligibility').innerHTML = `
      <dt style="font-weight:700;color:var(--text)">${esc(t('academics.ssc_hsc'))}</dt><dd style="margin:0 0 .6rem">${esc(D.program.eligibility.ssc_hsc)}</dd>
      <dt style="font-weight:700;color:var(--text)">${esc(t('academics.diploma'))}</dt><dd style="margin:0">${esc(D.program.eligibility.diploma_holder)}</dd>`;
    $('#about-testimonials').innerHTML = D.site.testimonials.map(testimonialCard).join('');
  }

  /* =========================================================
     PAGE: ACADEMICS
     ========================================================= */
  const GROUP_COLORS = {
    'Language and General Education': 'var(--g-lang)',
    'Basic Science': 'var(--g-sci)',
    'Mathematics': 'var(--g-math)',
    'Core Courses': 'var(--g-core)',
    'Elective Courses': 'var(--g-elec)',
  };
  const acad = { group: 'all', type: 'all', q: '' };

  function renderAcademics() {
    const C = D.curriculum;

    $('#dist-bar').innerHTML = C.credit_distribution.map((g) =>
      `<span style="width:${(g.credits / C.total_credits) * 100}%;background:${GROUP_COLORS[g.name_en]}" title="${esc(L(g, 'name'))}: ${g.credits}"></span>`).join('');
    $('#dist-legend').innerHTML = C.credit_distribution.map((g) =>
      `<li><button type="button" class="dist-btn" data-jump-group="${esc(g.name_en)}"><span class="swatch" style="background:${GROUP_COLORS[g.name_en]}" aria-hidden="true"></span><span><strong>${esc(L(g, 'name'))}</strong><br><span class="muted">${num(g.credits)} ${esc(creditLabel(g.credits))} · ${esc(g.percentage)}</span></span></button></li>`).join('');

    const counts = C.courses.reduce((a, c) => ((a[c.group] = (a[c.group] || 0) + 1), a), {});
    const groups = [{ key: 'all', label: t('common.all'), n: C.courses.length },
      ...C.credit_distribution.map((g) => ({ key: g.name_en, label: L(g, 'name'), n: counts[g.name_en] || 0 }))];
    $('#group-chips').innerHTML = groups.map((g) =>
      `<button type="button" class="chip" data-group="${esc(g.key)}" aria-pressed="${acad.group === g.key}">${esc(g.label)} <span class="count">(${num(g.n)})</span></button>`).join('');

    const types = [...new Set(C.courses.map((c) => c.type))];
    const sel = $('#type-filter');
    sel.innerHTML = `<option value="all">${esc(t('academics.all_types'))}</option>` +
      types.map((ty) => `<option value="${esc(ty)}">${esc(ty)}</option>`).join('');
    sel.value = acad.type;

    const countEl = $('#course-count');
    if (countEl && !countEl.parentElement.classList.contains('status-row')) {
      const row = document.createElement('div');
      row.className = 'status-row';
      countEl.replaceWith(row);
      row.appendChild(countEl);
      row.insertAdjacentHTML('beforeend', `<button type="button" class="clear-btn" id="course-clear" hidden></button>`);
    }
    const clr = $('#course-clear');
    if (clr) clr.textContent = t('common.clear_filters');

    renderCourses();

    $('#majors').innerHTML = C.major_specializations.map(majorCard).join('');
    $('#careers').innerHTML = D.program.career_paths.map((x) => `<li>${icon.check}<span>${esc(x)}</span></li>`).join('');
    $('#industries').innerHTML = D.program.target_industries.map((x) => `<li>${icon.check}<span>${esc(x)}</span></li>`).join('');
    $('#eligibility').innerHTML = `
      <dt>${esc(t('academics.ssc_hsc'))}</dt><dd>${esc(D.program.eligibility.ssc_hsc)}</dd>
      <dt>${esc(t('academics.diploma'))}</dt><dd>${esc(D.program.eligibility.diploma_holder)}</dd>`;
  }

  function courseMatches(c) {
    if (acad.group !== 'all' && c.group !== acad.group) return false;
    if (acad.type !== 'all' && c.type !== acad.type) return false;
    if (!acad.q) return true;
    const hay = [c.code, c.title_en, c.title_bn, c.summary, c.type, c.group, ...(c.tools || [])].join(' ').toLowerCase();
    return acad.q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
  }

  function renderCourses() {
    const C = D.curriculum;
    const codes = new Set(C.courses.map((c) => c.code));
    const groupName = (en) => L(C.credit_distribution.find((g) => g.name_en === en) || { name_en: en }, 'name');
    const list = C.courses.filter(courseMatches);
    const wrap = $('#course-list');

    wrap.innerHTML = list.length ? list.map((c, idx) => {
      const prereq = (c.prerequisite || 'None').replace(/[A-Z]{3}\d{3}/g, (code) =>
        codes.has(code) ? `<button type="button" class="prereq-link" data-goto="${code}">${code}</button>` : code);
      const sec = state.lang === 'bn' ? c.title_en : c.title_bn;
      return `
        <details class="course" id="course-${esc(c.code)}" style="animation-delay:${Math.min(idx * 15, 240)}ms">
          <summary>
            <span class="course-code">${esc(c.code)}</span>
            <span class="course-title" lang="${state.lang}">${esc(L(c, 'title'))}</span>
            <span class="course-sub">
              <span class="tag">${num(c.credits)} ${esc(creditLabel(c.credits))}</span>
              <span class="tag">${esc(c.type)}</span>
            </span>
            <span class="chevron">${icon.chevron}</span>
          </summary>
          <div class="course-body">
            ${sec ? `<p class="muted" lang="${state.lang === 'bn' ? 'en' : 'bn'}" style="margin-bottom:.6rem">${esc(sec)}</p>` : ''}
            <dl>
              <dt>${esc(t('common.credits'))}</dt><dd>${num(c.credits)}</dd>
              <dt>${esc(t('academics.type'))}</dt><dd>${esc(c.type)}</dd>
              <dt>${esc(t('academics.group'))}</dt><dd>${esc(groupName(c.group))}</dd>
              <dt>${esc(t('academics.prerequisite'))}</dt><dd>${prereq}</dd>
            </dl>
            ${(c.tools || []).length ? `<p style="margin-bottom:.35rem"><strong>${esc(t('common.tools'))}</strong></p><ul class="tag-list" style="margin-bottom:.8rem">${c.tools.map((x) => `<li><button type="button" class="tag" data-tool="${esc(x)}">${esc(x)}</button></li>`).join('')}</ul>` : ''}
            <p style="margin-bottom:.2rem"><strong>${esc(t('academics.summary'))}</strong></p>
            <p style="margin:0">${esc(c.summary)}</p>
          </div>
        </details>`;
    }).join('') : `<div class="empty"><p>${esc(t('common.no_results'))}</p><button type="button" class="btn btn--ghost btn--sm" data-reset-acad>${esc(t('common.clear_filters'))}</button></div>`;

    const credits = list.reduce((s, c) => s + c.credits, 0);
    $('#course-count').textContent = `${num(list.length)} ${t('common.results')} · ${num(credits)} ${creditLabel(credits)}`;
    const active = acad.group !== 'all' || acad.type !== 'all' || acad.q !== '';
    const clr = $('#course-clear');
    if (clr) clr.hidden = !active;
  }

  function resetAcademicsFilters() {
    acad.group = 'all'; acad.type = 'all'; acad.q = '';
    $('#course-search').value = '';
    $('#type-filter').value = 'all';
    $$('#group-chips .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.group === 'all')));
    renderCourses();
  }

  function bindAcademics() {
    $('#group-chips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-group]');
      if (!b) return;
      acad.group = b.dataset.group;
      $$('#group-chips .chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      renderCourses();
    });
    $('#dist-legend').addEventListener('click', (e) => {
      const b = e.target.closest('[data-jump-group]');
      if (!b) return;
      acad.group = b.dataset.jumpGroup;
      $$('#group-chips .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.group === acad.group)));
      renderCourses();
      $('#catalog-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#type-filter').addEventListener('change', (e) => { acad.type = e.target.value; renderCourses(); });
    $('#course-search').addEventListener('input', (e) => { acad.q = e.target.value.trim(); renderCourses(); });
    $('#expand-all').addEventListener('click', () => $$('#course-list details').forEach((d) => { d.open = true; }));
    $('#collapse-all').addEventListener('click', () => $$('#course-list details').forEach((d) => { d.open = false; }));
    document.addEventListener('click', (e) => {
      if (e.target.id === 'course-clear' || e.target.closest('[data-reset-acad]')) resetAcademicsFilters();
    });
    $('#course-list').addEventListener('click', (e) => {
      const b = e.target.closest('[data-goto]');
      if (b) { gotoCourse(b.dataset.goto); return; }
      const toolBtn = e.target.closest('[data-tool]');
      if (toolBtn) {
        acad.q = toolBtn.dataset.tool.split('(')[0].trim();
        $('#course-search').value = acad.q;
        renderCourses();
        $('#catalog-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  function gotoCourse(code) {
    let el = document.getElementById(`course-${code}`);
    if (!el) {
      resetAcademicsFilters();
      el = document.getElementById(`course-${code}`);
    }
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    $('summary', el).focus({ preventScroll: true });
  }

  /* =========================================================
     PAGE: FACULTY & LABS
     ========================================================= */
  const fac = { type: 'all', q: '' };

  function renderFaculty() {
    const counts = D.faculty.reduce((a, f) => ((a[f.type] = (a[f.type] || 0) + 1), a), {});
    const opts = [['all', t('common.all'), D.faculty.length], ['Academic', t('faculty.academic'), counts.Academic || 0], ['Industrial', t('faculty.industrial'), counts.Industrial || 0]];
    $('#fac-chips').innerHTML = opts.map(([k, l, n]) =>
      `<button type="button" class="chip" data-type="${k}" aria-pressed="${fac.type === k}">${esc(l)} <span class="count">(${num(n)})</span></button>`).join('');

    const countEl = $('#fac-count');
    if (countEl && !countEl.parentElement.classList.contains('status-row')) {
      const row = document.createElement('div');
      row.className = 'status-row';
      countEl.replaceWith(row);
      row.appendChild(countEl);
      row.insertAdjacentHTML('beforeend', `<button type="button" class="clear-btn" id="fac-clear" hidden></button>`);
    }
    const clr = $('#fac-clear');
    if (clr) clr.textContent = t('common.clear_filters');

    renderFacultyGrid();
    $('#labs').innerHTML = D.labs.map(labCard).join('');
  }

  function renderFacultyGrid() {
    const q = fac.q.toLowerCase();
    const list = D.faculty.filter((f) =>
      (fac.type === 'all' || f.type === fac.type) &&
      (!q || `${f.name} ${f.designation} ${f.bio}`.toLowerCase().includes(q)));
    $('#faculty-grid').innerHTML = list.length ? list.map((f, idx) => {
      const email = f.email || 'mctoffice@daffodilvarsity.edu.bd';
      return `
      <li class="card card--hover faculty-card" data-type="${esc(f.type)}" style="animation-delay:${Math.min(idx * 25, 300)}ms">
        <img class="portrait" src="${esc(f.image_file)}" alt="${esc(`${t('faculty.portrait_of')} ${f.name}, ${f.designation}`)}" width="136" height="136" decoding="async">
        <span class="badge">${esc(f.type === 'Academic' ? t('faculty.academic') : t('faculty.industrial'))}</span>
        <h3>${esc(f.name)}</h3>
        <p class="designation">${esc(f.designation)}</p>
        ${f.bio ? `<p class="bio">${esc(f.bio)}</p>` : ''}
        <a class="fac-email" href="mailto:${esc(email)}">${icon.mail}<span>${esc(email).replace('@', '@<wbr>')}</span></a>
      </li>`;
    }).join('') : `<li class="empty" style="grid-column:1/-1"><p>${esc(t('common.no_results'))}</p><button type="button" class="btn btn--ghost btn--sm" data-reset-fac>${esc(t('common.clear_filters'))}</button></li>`;
    $$('#faculty-grid img.portrait').forEach((img) => img.addEventListener('error', () => img.closest('li')?.remove(), { once: true }));
    $('#fac-count').textContent = `${num(list.length)} ${t('common.results')}`;
    const clr = $('#fac-clear');
    if (clr) clr.hidden = !(fac.type !== 'all' || fac.q !== '');
  }

  function bindFaculty() {
    $('#fac-chips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-type]');
      if (!b) return;
      fac.type = b.dataset.type;
      $$('#fac-chips .chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      renderFacultyGrid();
    });
    $('#fac-search').addEventListener('input', (e) => { fac.q = e.target.value.trim(); renderFacultyGrid(); });
    document.addEventListener('click', (e) => {
      if (e.target.id === 'fac-clear' || e.target.closest('[data-reset-fac]')) {
        fac.type = 'all'; fac.q = '';
        $('#fac-search').value = '';
        $$('#fac-chips .chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.type === 'all')));
        renderFacultyGrid();
      }
    });
  }

  /* =========================================================
     PAGE: NEWS & EVENTS (Filterable + Modal Details)
     ========================================================= */
  const evState = { filter: 'all' };

  function renderEvents() {
    const n26 = notices2026();
    const de = deptEvents();
    const chips = [
      ['all', `${t('events.filter_all')} (${num(n26.length + de.length)})`],
      ['notices', `${t('events.filter_notices')} (${num(n26.length)})`],
      ['events', `${t('events.filter_events')} (${num(de.length)})`],
    ];
    $('#event-chips').innerHTML = chips.map(([k, l]) =>
      `<button type="button" class="chip" data-ev-filter="${k}" aria-pressed="${evState.filter === k}">${esc(l)}</button>`).join('');

    $('#notices-section').hidden = evState.filter === 'events';
    $('#events-section').hidden = evState.filter === 'notices';
    $('#notices').innerHTML = n26.map((e, i) => noticeItem(e, { clickable: true, idx: i })).join('');
    $('#dept-events').innerHTML = de.map((e, i) => noticeItem(e, { showStatus: false, greenDate: true, clickable: true, idx: n26.length + i })).join('');
    const shown = evState.filter === 'all' ? n26.length + de.length : (evState.filter === 'notices' ? n26.length : de.length);
    $('#event-count').textContent = `${num(shown)} ${t('common.results')}`;
  }

  function bindEvents() {
    $('#event-chips')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ev-filter]');
      if (!b) return;
      evState.filter = b.dataset.evFilter;
      renderEvents();
    });
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-event-idx]');
      if (!btn || state.page !== 'events-news') return;
      const all = [...notices2026(), ...deptEvents()];
      openEventModal(all[+btn.dataset.eventIdx]);
    });
  }

  /* =========================================================
     PAGE: BEST WORKS / SHOWCASE (8 works + Lightbox Modal)
     ========================================================= */
  const show = { cat: 'all' };

  function renderShowcase() {
    const S = D.showcase;
    $('#track-chips').innerHTML = S.categories.map((c) =>
      `<button type="button" class="chip" data-cat="${esc(c.id)}" aria-pressed="${show.cat === c.id}">${esc(L(c, 'label'))}</button>`).join('');
    renderShowcaseGrid();
  }

  function renderShowcaseGrid() {
    const list = D.showcase.projects.filter((p) => show.cat === 'all' || p.category === show.cat);
    $('#showcase-grid').innerHTML = list.map((p, idx) => showcaseCardHTML(p, idx)).join('');
    $('#show-count').textContent = `${num(list.length)} ${t('common.results')}`;
  }

  function bindShowcase() {
    $('#track-chips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      show.cat = b.dataset.cat;
      $$('#track-chips .chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
      renderShowcaseGrid();
    });
    $('#showcase-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-showcase-id]');
      if (!btn) return;
      const filtered = D.showcase.projects.filter((p) => show.cat === 'all' || p.category === show.cat);
      const idx = filtered.findIndex((p) => p.id === +btn.dataset.showcaseId);
      if (idx >= 0) openShowcaseModal(idx, filtered);
    });
  }

  /* =========================================================
     PAGE: BLOG & ARTICLES
     ========================================================= */
  const blogState = { cat: 'all' };

  function renderBlog() {
    const arts = D.site.articles;
    const cats = [
      ['all', t('blog.cat_all')],
      ['3d-viz', t('blog.cat_3d')],
      ['design', t('blog.cat_design')],
      ['pipeline', t('blog.cat_pipeline')],
    ];
    $('#blog-chips').innerHTML = cats.map(([k, l]) =>
      `<button type="button" class="chip" data-blog-cat="${k}" aria-pressed="${blogState.cat === k}">${esc(l)}</button>`).join('');

    const list = arts.filter((a) => blogState.cat === 'all' || a.category_id === blogState.cat);
    $('#blog-grid').innerHTML = list.map((a, idx) => `
      <li class="card card--hover show-card" style="animation-delay:${Math.min(idx * 35, 200)}ms">
        <div class="show-img-wrap">
          <img class="show-img" src="${esc(a.image)}" alt="${esc(L(a, 'title'))}" loading="lazy" decoding="async">
        </div>
        <div class="show-body">
          <div class="card-meta">
            <span class="track-label">${esc(L(a, 'category'))}</span>
            <span>${esc(fmtDate(a.date))} · ${esc(L(a, 'read_time'))}</span>
          </div>
          <h3>${esc(L(a, 'title'))}</h3>
          <p>${esc(L(a, 'excerpt'))}</p>
          <div style="margin-top:auto;padding-top:.4rem">
            <button type="button" class="btn btn--ghost btn--sm" data-article-id="${a.id}">${esc(t('common.read_more'))} <span class="arrow" aria-hidden="true">→</span></button>
          </div>
        </div>
      </li>`).join('');
    $('#blog-count').textContent = `${num(list.length)} ${t('common.results')}`;
    $('#blog-testimonials').innerHTML = D.site.testimonials.map(testimonialCard).join('');
  }

  function bindBlog() {
    $('#blog-chips')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-blog-cat]');
      if (!b) return;
      blogState.cat = b.dataset.blogCat;
      renderBlog();
    });
    $('#blog-grid')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-article-id]');
      if (b) openArticleModal(+b.dataset.articleId);
    });
  }

  /* =========================================================
     PAGE: RESOURCES & FEES
     ========================================================= */
  function renderResources() {
    const F = D.fees;
    const money = (v, cur) => new Intl.NumberFormat(locale(), { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(v);
    const feeCard = (f, captionKey) => `
      <div class="fee-head">
        <h3>${esc(t(captionKey))}</h3>
        <span class="badge">${icon.cap}<span>${num(f.credit_requirement)} ${esc(t('common.credits'))}</span></span>
      </div>
      <div class="fee-grid">
        <div class="fee-box">
          <span class="fee-box-label">${esc(t('resources.admission_fees'))}</span>
          <span class="fee-box-val">${money(f.admission_fees, f.currency)}</span>
        </div>
        <div class="fee-box">
          <span class="fee-box-label">${esc(t('resources.per_semester'))}</span>
          <span class="fee-box-val">${money(f.per_semester_average, f.currency)}</span>
        </div>
        <div class="fee-box">
          <span class="fee-box-label">${esc(t('resources.total_tuition'))}</span>
          <span class="fee-box-val">${money(f.total_tuition_fees, f.currency)}</span>
        </div>
        <div class="fee-box fee-box--total">
          <span class="fee-box-label">${esc(t('resources.total_cost'))}</span>
          <span class="fee-box-val">${money(f.total_program_cost, f.currency)}</span>
        </div>
      </div>`;

    $('#fee-local').innerHTML = feeCard(F.tuition_fees_local_bdt, 'resources.local') +
      (F.tuition_fees_local_bdt.student_perks ? `<p class="perk">${icon.laptop}<span>${esc(F.tuition_fees_local_bdt.student_perks)}</span></p>` : '');
    $('#fee-intl').innerHTML = feeCard(F.tuition_fees_international_usd, 'resources.international');

    const W = F.waiver_and_scholarship_summary;
    $('#waiver-overview').textContent = W.overview;
    $('#waiver-cats').innerHTML = W.categories.map((c) => `<li>${icon.check}<span>${esc(c)}</span></li>`).join('');
    $('#waiver-rules').innerHTML = W.retention_rules.map((c) => `<li>${icon.info}<span>${esc(c)}</span></li>`).join('');

    $('#toolkit').innerHTML = D.resources.software_and_tools_used_in_curriculum.map((x) => `<li class="tag">${esc(x)}</li>`).join('');
    $('#links').innerHTML = D.resources.academic_and_student_portals.map((l) => `<li class="card card--hover">${externalLink(l, 'link-card')}</li>`).join('');
  }

  /* =========================================================
     PAGE: CONTACT US
     ========================================================= */
  function renderContact() {
    const C = D.site.contact;
    const personCard = (p) => `
      <li class="contact-person">
        <h3>${esc(p.name)}</h3>
        <p>${esc(L(p, 'designation'))}</p>
        <div class="contact-meta">
          ${p.emails.map((e) => `<a href="mailto:${esc(e)}">${icon.mail}<span>${esc(e)}</span></a>`).join('')}
          <a href="tel:${esc(p.phone.replace(/\s/g, ''))}">${icon.phone}<span>${esc(p.phone)} · ${esc(t('contact.ext'))}: ${esc(p.ext)}</span></a>
        </div>
      </li>`;

    $('#dept-office-list').innerHTML = C.department_office.map(personCard).join('');
    $('#dean-office-list').innerHTML = C.dean_office.map(personCard).join('');
    $('#campus-address').textContent = L(C, 'address');
    const map = $('#campus-map');
    if (map && !map.src) map.src = C.map_embed_url;
    const mapLink = $('#map-external');
    if (mapLink) mapLink.href = C.map_link_url;
  }

  function bindContact() {
    const form = $('#contact-form');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#c-name').value.trim();
      const email = $('#c-email').value.trim();
      const subject = $('#c-subject').value.trim();
      const msg = $('#c-msg').value.trim();
      const fb = $('#contact-feedback');
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      fb.hidden = false;
      if (!name || !validEmail || !subject || !msg) {
        fb.className = 'form-feedback is-err';
        fb.textContent = t('contact.err_required');
        return;
      }
      fb.className = 'form-feedback is-ok';
      fb.textContent = t('contact.sent_ok');
      form.reset();
    });
  }

  /* ---------------- Router ---------------- */
  const RENDER = {
    home: renderHome,
    about: renderAbout,
    academics: renderAcademics,
    'faculty-labs': renderFaculty,
    'events-news': renderEvents,
    showcase: renderShowcase,
    blog: renderBlog,
    resources: renderResources,
    contact: renderContact,
  };
  const BIND = {
    home: bindHome,
    academics: bindAcademics,
    'faculty-labs': bindFaculty,
    'events-news': bindEvents,
    showcase: bindShowcase,
    blog: bindBlog,
    contact: bindContact,
  };

  function renderPage() { (RENDER[state.page] || (() => {}))(); }

  /* ---------------- Boot ---------------- */
  document.documentElement.lang = state.lang;
  renderShell();
  BIND[state.page]?.();
  setLang(state.lang);

  if (state.page === 'academics' && location.hash.startsWith('#course-')) {
    requestAnimationFrame(() => gotoCourse(location.hash.slice(8)));
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!store.get(LS_THEME)) { document.documentElement.dataset.theme = e.matches ? 'dark' : 'light'; updateControlLabels(); }
  });
})();
