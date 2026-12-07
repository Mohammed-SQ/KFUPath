// KFUPath v3.0 — Shared Navigation Shell, Language Switcher, Toast & Permanent RIGHT Help Drawer
import { applyDocumentLang, getCurrentLang, t, pick, escapeHtml } from './i18n.js';
import { iconSvg } from './icons.js';
import { getSelectedProfileId } from './storage.js';

let faqDataCache = null;
let currentRoleContext = 'graduate'; // 'graduate' | 'guest'
let currentProfileContext = null;
let lastFocusedBeforeHelp = null;

export function setHelpContext(role, profile = null) {
  currentRoleContext = role === 'guest' ? 'guest' : 'graduate';
  currentProfileContext = profile;
}

export function showToast(message) {
  let el = document.getElementById('kfupath-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'kfupath-toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.hidden = false;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.hidden = true; }, 3200);
}

export function initAppShell({ activePage = 'home', faqData = null } = {}) {
  faqDataCache = faqData;
  const headerHost = document.getElementById('site-header-host');
  const footerHost = document.getElementById('site-footer-host');

  if (headerHost) {
    headerHost.innerHTML = `
      <a class="skip-link" href="#main-content" data-i18n="skip_to_content">${t('skip_to_content')}</a>
      <header class="site-header">
        <div class="container site-header-inner">
          <a class="brand-link" href="index.html" aria-label="KFUPath Home">
            <img class="brand-logo" src="assets/kfupath-logo.png" alt="KFUPath Logo" width="110" height="38">
          </a>

          <nav class="site-nav" id="site-nav" aria-label="Primary Navigation">
            <ul class="nav-links">
              <li><a class="nav-link" href="index.html" ${activePage === 'home' ? 'aria-current="page"' : ''} data-i18n="nav_home">${t('nav_home')}</a></li>
              <li><a class="nav-link" href="graduate.html" ${activePage === 'graduate' ? 'aria-current="page"' : ''} data-i18n="nav_graduate">${t('nav_graduate')}</a></li>
              <li><a class="nav-link" href="guest.html" ${activePage === 'guest' ? 'aria-current="page"' : ''} data-i18n="nav_guest">${t('nav_guest')}</a></li>
              <li><a class="nav-link" href="map.html" ${activePage === 'map' ? 'aria-current="page"' : ''} data-i18n="nav_map">${t('nav_map')}</a></li>
              <li><button type="button" class="nav-link" id="nav-help-trigger" data-i18n="nav_help">${t('nav_help')}</button></li>
            </ul>
          </nav>

          <div class="header-actions">
            <div class="lang-switch" role="group" aria-label="Language">
              <button type="button" class="lang-btn" id="lang-ar-btn" aria-pressed="${getCurrentLang() === 'ar'}">العربية</button>
              <button type="button" class="lang-btn" id="lang-en-btn" aria-pressed="${getCurrentLang() === 'en'}">English</button>
            </div>
            <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-expanded="false" aria-controls="site-nav" data-i18n-aria="menu_label" aria-label="${t('menu_label')}">
              ${iconSvg('menu')}
            </button>
          </div>
        </div>
      </header>
    `;

    const arBtn = document.getElementById('lang-ar-btn');
    const enBtn = document.getElementById('lang-en-btn');
    const syncLangBtns = (lang) => {
      arBtn.setAttribute('aria-pressed', String(lang === 'ar'));
      enBtn.setAttribute('aria-pressed', String(lang === 'en'));
    };
    arBtn.addEventListener('click', () => { applyDocumentLang('ar'); syncLangBtns('ar'); });
    enBtn.addEventListener('click', () => { applyDocumentLang('en'); syncLangBtns('en'); });

    const menuBtn = document.getElementById('mobile-menu-btn');
    const navEl = document.getElementById('site-nav');
    menuBtn.addEventListener('click', () => {
      const open = navEl.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  if (footerHost) {
    footerHost.innerHTML = `
      <footer class="site-footer">
        <div class="container site-footer-inner">
          <span data-i18n="footer_note">${t('footer_note')}</span>
          <span class="badge badge-warning" data-i18n="demo_badge">${t('demo_badge')}</span>
        </div>
      </footer>
    `;
  }

  mountHelpDrawer();
  applyDocumentLang(getCurrentLang());
}

function mountHelpDrawer() {
  if (document.getElementById('help-fab')) return;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <button type="button" class="help-fab" id="help-fab" aria-haspopup="dialog" aria-expanded="false" aria-controls="help-drawer" data-i18n-aria="nav_help" aria-label="${t('nav_help')}">
      ${iconSvg('help', 'icon-lg')}
    </button>

    <div class="help-backdrop" id="help-backdrop" hidden></div>

    <aside class="help-drawer" id="help-drawer" role="dialog" aria-modal="true" aria-labelledby="help-drawer-title" hidden>
      <div class="help-drawer-header">
        <div>
          <h2 class="help-drawer-title" id="help-drawer-title" data-i18n="help_title">${t('help_title')}</h2>
          <p class="help-drawer-subtitle" data-i18n="help_subtitle">${t('help_subtitle')}</p>
        </div>
        <button type="button" class="help-close-btn" id="help-close-btn" data-i18n-aria="help_close" aria-label="${t('help_close')}">
          ${iconSvg('close')}
        </button>
      </div>

      <div class="help-drawer-body">
        <div class="help-actions-grid">
          <button type="button" class="btn btn-primary btn-sm" id="help-mode-faq">
            ${iconSvg('search', 'icon-sm')}
            <span data-i18n="help_ask_ai">${t('help_ask_ai')}</span>
          </button>
          <button type="button" class="btn btn-secondary btn-sm" id="help-mode-counselor">
            ${iconSvg('info', 'icon-sm')}
            <span data-i18n="help_counselor">${t('help_counselor')}</span>
          </button>
        </div>

        <p class="badge badge-info" style="justify-content:center;text-align:center;" data-i18n="help_ai_disclaimer">${t('help_ai_disclaimer')}</p>

        <div id="help-search-wrap">
          <label class="sr-only" for="help-search-input" data-i18n="help_search_placeholder">${t('help_search_placeholder')}</label>
          <input type="search" id="help-search-input" class="input" data-i18n-placeholder="help_search_placeholder" placeholder="${t('help_search_placeholder')}">
        </div>

        <div id="help-answer-container" aria-live="polite"></div>

        <div>
          <h3 style="margin:0 0 10px;font-size:0.92rem;color:var(--kfupm-lime-400);" data-i18n="help_quick_heading">${t('help_quick_heading')}</h3>
          <div class="help-quick-list" id="help-quick-list"></div>
        </div>
      </div>
    </aside>
  `;
  document.body.appendChild(wrapper);

  const fab = document.getElementById('help-fab');
  const navTrigger = document.getElementById('nav-help-trigger');
  const drawer = document.getElementById('help-drawer');
  const backdrop = document.getElementById('help-backdrop');
  const closeBtn = document.getElementById('help-close-btn');
  const searchInput = document.getElementById('help-search-input');
  const faqBtn = document.getElementById('help-mode-faq');
  const counselorBtn = document.getElementById('help-mode-counselor');

  const openDrawer = () => {
    lastFocusedBeforeHelp = document.activeElement;
    drawer.hidden = false;
    backdrop.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    renderQuickQuestions();
    closeBtn.focus();
  };

  const closeDrawer = () => {
    drawer.hidden = true;
    backdrop.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    if (lastFocusedBeforeHelp && typeof lastFocusedBeforeHelp.focus === 'function') {
      lastFocusedBeforeHelp.focus();
    }
  };

  fab.addEventListener('click', openDrawer);
  if (navTrigger) navTrigger.addEventListener('click', openDrawer);
  closeBtn.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) {
      closeDrawer();
    }
  });

  faqBtn.addEventListener('click', () => {
    searchInput.focus();
    renderFaqAnswer(null);
  });

  counselorBtn.addEventListener('click', () => {
    const lang = getCurrentLang();
    const box = document.getElementById('help-answer-container');
    const msg = faqDataCache?.meta
      ? (lang === 'ar' ? faqDataCache.meta.counselor_notice_ar : faqDataCache.meta.counselor_notice_en)
      : (lang === 'ar'
        ? 'لا تتوفر قناة تواصل حية مع المرشد في هذا النموذج المحلي.'
        : 'Live counselor contact is not configured in this local prototype.');
    box.innerHTML = `<div class="help-answer-box"><strong>${escapeHtml(t('help_counselor'))}</strong><p style="margin:6px 0 0;">${escapeHtml(msg)}</p></div>`;
  });

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      document.getElementById('help-answer-container').innerHTML = '';
      return;
    }
    const items = faqDataCache?.quick_questions || [];
    const match = items.find((item) =>
      item.q_ar.toLowerCase().includes(q) ||
      item.q_en.toLowerCase().includes(q) ||
      (item.keywords || []).some((kw) => q.includes(kw.toLowerCase()) || kw.toLowerCase().includes(q))
    );
    if (match) {
      renderFaqAnswer(match);
    } else {
      const lang = getCurrentLang();
      document.getElementById('help-answer-container').innerHTML = `
        <div class="help-answer-box">
          <p style="margin:0;">${lang === 'ar'
            ? 'لم يتم العثور على مطابقة مباشرة في الأسئلة المحلية. اختر أحد الأسئلة السريعة أدناه أو افتح الخريطة.'
            : 'No direct match in local source FAQ. Choose a quick question below or open the Campus Map.'}</p>
        </div>
      `;
    }
  });

  window.addEventListener('kfupath:langchange', () => {
    if (!drawer.hidden) renderQuickQuestions();
  });
}

export function setFaqData(data) {
  faqDataCache = data;
  renderQuickQuestions();
}

function renderQuickQuestions() {
  const listEl = document.getElementById('help-quick-list');
  if (!listEl || !faqDataCache?.quick_questions) return;
  const lang = getCurrentLang();
  listEl.innerHTML = faqDataCache.quick_questions.map((item) => `
    <button type="button" class="help-quick-btn" data-faq-id="${escapeHtml(item.id)}">
      <span>${escapeHtml(lang === 'ar' ? item.q_ar : item.q_en)}</span>
      ${iconSvg(lang === 'ar' ? 'chevronLeft' : 'chevronRight', 'icon-sm')}
    </button>
  `).join('');

  listEl.querySelectorAll('[data-faq-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = faqDataCache.quick_questions.find((x) => x.id === btn.dataset.faqId);
      if (found) renderFaqAnswer(found);
    });
  });
}

function renderFaqAnswer(item) {
  const box = document.getElementById('help-answer-container');
  if (!box) return;
  if (!item) {
    box.innerHTML = '';
    return;
  }
  const lang = getCurrentLang();
  const isGuest = currentRoleContext === 'guest';
  const baseAns = isGuest
    ? (lang === 'ar' ? item.answer_guest_ar : item.answer_guest_en)
    : (lang === 'ar' ? item.answer_graduate_ar : item.answer_graduate_en);

  let personalLine = '';
  if (!isGuest && currentProfileContext) {
    if (item.id === 'q-seating') {
      personalLine = lang === 'ar'
        ? `سجلك الحالي: قطاع ${currentProfileContext.seat_zone} — صف ${currentProfileContext.seat_row} — مقعد ${currentProfileContext.seat_number}.`
        : `Your current record: Zone ${currentProfileContext.seat_zone} — Row ${currentProfileContext.seat_row} — Seat ${currentProfileContext.seat_number}.`;
    } else if (item.id === 'q-entrance') {
      personalLine = lang === 'ar'
        ? `تجمعك: ${currentProfileContext.effective_gathering_ar} ← البوابة الشرقية 3.`
        : `Your gathering: ${currentProfileContext.effective_gathering_en} → East Gate 3.`;
    }
  } else if (!isGuest && !currentProfileContext && getSelectedProfileId()) {
    personalLine = '';
  }

  const stationHref = isGuest ? 'guest.html' : `graduate.html?station=${item.station_id}`;
  box.innerHTML = `
    <div class="help-answer-box">
      <div style="font-weight:700;color:var(--kfupm-lime-400);margin-bottom:6px;">
        ${escapeHtml(lang === 'ar' ? item.q_ar : item.q_en)}
      </div>
      <p style="margin:0 0 8px;">${escapeHtml(baseAns)}</p>
      ${personalLine ? `<p style="margin:0 0 8px;color:var(--kfupm-lime-400);font-weight:600;">${escapeHtml(personalLine)}</p>` : ''}
      <a class="btn btn-secondary btn-sm" href="${stationHref}">
        ${escapeHtml(t('help_open_station'))}
      </a>
    </div>
  `;
}
