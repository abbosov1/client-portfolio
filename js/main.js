/* ============================================================================
   App Bootstrap & Hash Router (Hidden /#admin Route)
   ============================================================================ */

function isAdminHash() {
  const hash = (window.location.hash || '').toLowerCase();
  return hash === '#admin' || hash === '#/admin';
}

function syncRouteView() {
  const portfolioView = document.getElementById('portfolio-view');
  const adminView = document.getElementById('admin-view');
  if (!portfolioView || !adminView) return;

  if (isAdminHash()) {
    portfolioView.hidden = true;
    adminView.hidden = false;
    renderAdminView();
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else {
    adminView.hidden = true;
    portfolioView.hidden = false;
    renderPortfolio();
  }
}

function initMobileMenu() {
  const toggleBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!toggleBtn || !mobileMenu) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.textContent = isOpen ? '✕' : '☰';
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.textContent = '☰';
    });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initMobileMenu();

  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  const formToggleBtn = document.getElementById('toggle-contact-form');
  if (formToggleBtn) formToggleBtn.addEventListener('click', toggleContactForm);

  const contactForm = document.getElementById('quick-contact-form');
  if (contactForm) contactForm.addEventListener('submit', handleContactSubmit);

  window.addEventListener('hashchange', syncRouteView);

  // Render immediately with local/default data
  syncRouteView();

  // Hydrate from Netlify Blobs cloud store + live YouTube/Instagram counts
  const [updated, liveSocial] = await Promise.all([
    fetchRemoteData(),
    fetchLiveSocialStats(false),
  ]);

  if (updated || liveSocial) {
    if (liveSocial) applySocialStatsToAppData(liveSocial);
    if (isAdminHash()) {
      renderAdminView();
    } else {
      renderPortfolio();
    }
  }
});
