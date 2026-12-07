// KFUPath v3.0 — Approved Landing Page Controller
import { loadAllData } from './data-service.js';
import { initAppShell, setFaqData, setHelpContext } from './app-shell.js';
import { getCurrentLang, t } from './i18n.js';

let previewZoom = 1;

function applyPreviewZoom() {
  const g = document.getElementById('preview-map-group');
  if (!g) return;
  g.style.transformOrigin = '50% 50%';
  g.style.transform = `scale(${previewZoom.toFixed(2)})`;
}

async function initLanding() {
  initAppShell({ activePage: 'home' });
  setHelpContext('graduate', null);

  // Hero CTA smoothly scrolls to the two existing role cards (no redundant role screen)
  const cta = document.getElementById('hero-start-cta');
  const cardsSection = document.getElementById('role-cards-section');
  if (cta && cardsSection) {
    cta.addEventListener('click', (e) => {
      e.preventDefault();
      cardsSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const firstCard = cardsSection.querySelector('a.role-card');
      if (firstCard) setTimeout(() => firstCard.focus({ preventScroll: true }), 420);
    });
  }

  // Working map preview controls
  const zoomIn = document.getElementById('preview-zoom-in');
  const zoomOut = document.getElementById('preview-zoom-out');
  const zoomReset = document.getElementById('preview-zoom-reset');
  if (zoomIn) zoomIn.addEventListener('click', () => { previewZoom = Math.min(1.65, previewZoom + 0.2); applyPreviewZoom(); });
  if (zoomOut) zoomOut.addEventListener('click', () => { previewZoom = Math.max(0.85, previewZoom - 0.2); applyPreviewZoom(); });
  if (zoomReset) zoomReset.addEventListener('click', () => { previewZoom = 1; applyPreviewZoom(); });

  // Update SVG labels on language switch
  const syncSvgLabels = () => {
    const ar = getCurrentLang() === 'ar';
    const lblTower = document.getElementById('svg-lbl-tower');
    const lblStadium = document.getElementById('svg-lbl-stadium');
    const lblPark = document.getElementById('svg-lbl-park');
    if (lblTower) lblTower.textContent = ar ? 'برج الجامعة' : 'Water Tower';
    if (lblStadium) lblStadium.textContent = ar ? 'الإستاد (مبنى 36)' : 'Stadium (B36)';
    if (lblPark) lblPark.textContent = ar ? 'المواقف' : 'Parking';
  };
  syncSvgLabels();
  window.addEventListener('kfupath:langchange', syncSvgLabels);

  try {
    const data = await loadAllData();
    setFaqData(data.faq);
  } catch (err) {
    console.error(err);
  }
}

initLanding();
