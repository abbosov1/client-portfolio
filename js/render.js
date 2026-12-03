/* ============================================================================
   Portfolio DOM Renderer, Scroll Reveal & Animated Stat Counters
   ============================================================================ */

let revealObserver = null;

function renderPortfolio() {
  const { brand, hero, stats, servicesSection, services, result, platformsSection, platforms, contact } = appData;

  document.title = brand.pageTitle || DEFAULT_DATA.brand.pageTitle;

  const logoEl = document.getElementById('nav-logo');
  if (logoEl) {
    logoEl.innerHTML = `${escapeHTML(brand.logoBase)}<b>${escapeHTML(brand.logoAccent)}</b>`;
  }

  const navCta = document.getElementById('nav-cta');
  if (navCta) {
    navCta.textContent = contact.navCtaLabel || 'Bogʻlanish';
    navCta.href = safeUrl(contact.telegramUrl, '#aloqa');
  }

  /* Hero */
  const heroTag = document.getElementById('hero-tag');
  const heroTitle = document.getElementById('hero-title');
  const heroLead = document.getElementById('hero-lead');
  const heroCta = document.getElementById('hero-cta');

  if (heroTag) heroTag.textContent = hero.tag;
  if (heroTitle) {
    heroTitle.innerHTML = `${escapeHTML(hero.titleStart)} <em>${escapeHTML(hero.titleAccent)}</em> ${escapeHTML(hero.titleEnd)}`;
  }
  if (heroLead) heroLead.textContent = hero.lead;
  if (heroCta) {
    const primaryHref = safeUrl(hero.primaryCtaUrl, '#');
    const secondaryHref = safeUrl(hero.secondaryCtaUrl, '#natija');
    const primaryExternal = /^https?:\/\//i.test(primaryHref)
      ? ' target="_blank" rel="noopener noreferrer"'
      : '';
    heroCta.innerHTML = `
      <a class="btn p" href="${escapeHTML(primaryHref)}"${primaryExternal}>${escapeHTML(hero.primaryCtaLabel)}</a>
      <a class="btn" href="${escapeHTML(secondaryHref)}">${escapeHTML(hero.secondaryCtaLabel)}</a>
    `;
  }

  /* Stats */
  const statsGrid = document.getElementById('stats-grid');
  if (statsGrid) {
    statsGrid.innerHTML = stats
      .map(
        (st) => `
        <div class="stat">
          <b>${escapeHTML(st.value)}</b>
          <span>${escapeHTML(st.label)}</span>
        </div>
      `
      )
      .join('');
  }

  /* Services */
  const srvTitle = document.getElementById('services-title');
  const srvSub = document.getElementById('services-sub');
  const srvGrid = document.getElementById('services-grid');
  if (srvTitle) srvTitle.textContent = servicesSection.title;
  if (srvSub) srvSub.textContent = servicesSection.subtitle;
  if (srvGrid) {
    srvGrid.innerHTML = services
      .map(
        (srv, idx) => `
        <div class="card">
          <div class="ic">${idx + 1}</div>
          <h3>${escapeHTML(srv.title)}</h3>
          <p>${escapeHTML(srv.description)}</p>
        </div>
      `
      )
      .join('');
  }

  /* Result / Proof */
  const resTitle = document.getElementById('result-title');
  const resSub = document.getElementById('result-sub');
  const proofGrid = document.getElementById('proof-grid');
  if (resTitle) resTitle.textContent = result.sectionTitle;
  if (resSub) resSub.textContent = result.sectionSubtitle;
  if (proofGrid) {
    proofGrid.innerHTML = `
      <figure class="shot tall">
        <img src="${escapeHTML(safeUrl(result.primaryImage, 'assets/gentra-serial.jpg'))}" alt="${escapeHTML(result.primaryAlt || result.primaryCaption)}" loading="lazy">
        <figcaption>${escapeHTML(result.primaryCaption)}</figcaption>
      </figure>
      <div class="pc">
        <small class="eyebrow">${escapeHTML(result.eyebrow)}</small>
        <h3>${escapeHTML(result.title)}</h3>
        <div class="big">${escapeHTML(result.bigMetric)}</div>
        <p class="big-sub">${escapeHTML(result.bigSubtitle)}</p>
        <p class="desc">${escapeHTML(result.description)}</p>
        <blockquote>${escapeHTML(result.quote)}</blockquote>
        <figure class="shot">
          <img src="${escapeHTML(safeUrl(result.secondaryImage, 'assets/instagram-stats.jpg'))}" alt="${escapeHTML(result.secondaryAlt || result.secondaryCaption)}" loading="lazy">
          <figcaption>${escapeHTML(result.secondaryCaption)}</figcaption>
        </figure>
      </div>
    `;
  }

  /* Platforms */
  const platTitle = document.getElementById('platforms-title');
  const platSub = document.getElementById('platforms-sub');
  const platGrid = document.getElementById('platforms-grid');
  if (platTitle) platTitle.textContent = platformsSection.title;
  if (platSub) platSub.textContent = platformsSection.subtitle;
  if (platGrid) {
    platGrid.innerHTML = platforms
      .map(
        (pl) => `
        <a href="${escapeHTML(safeUrl(pl.url, '#'))}" target="_blank" rel="noopener noreferrer">
          <small>${escapeHTML(pl.name)}</small>
          <b>${escapeHTML(pl.handle)}</b>
          <small>${escapeHTML(pl.meta)}</small>
        </a>
      `
      )
      .join('');
  }

  /* Contact CTA */
  const contactTitle = document.getElementById('contact-title');
  const contactSub = document.getElementById('contact-sub');
  const contactTg = document.getElementById('contact-tg-btn');
  const contactEmail = document.getElementById('contact-email');
  if (contactTitle) contactTitle.textContent = contact.title;
  if (contactSub) contactSub.textContent = contact.subtitle;
  if (contactTg) {
    contactTg.textContent = contact.telegramLabel;
    contactTg.href = safeUrl(contact.telegramUrl, '#');
  }
  if (contactEmail) {
    contactEmail.textContent = contact.email;
    contactEmail.href = `mailto:${contact.email}`;
  }

  /* Footer */
  const footerText = document.getElementById('footer-text');
  if (footerText) footerText.textContent = brand.footerText;

  initScrollReveal();
}

function animateCounter(el) {
  if (!el || el.dataset.counted === '1') return;
  const raw = el.textContent.trim();
  const match = raw.match(/^([\d\s.]+)(.*)$/);
  if (!match) return;

  el.dataset.counted = '1';
  const hasSpaces = /\s/.test(match[1].trim());
  const decimals = (match[1].split('.')[1] || '').length;
  const target = parseFloat(match[1].replace(/\s/g, ''));
  const suffix = match[2];
  const start = performance.now();

  function frame(now) {
    const progress = Math.min(1, (now - start) / 1100);
    const eased = target * (1 - Math.pow(1 - progress, 3));
    let formatted = eased.toFixed(decimals);
    if (hasSpaces) {
      formatted = Math.round(eased)
        .toString()
        .replace(/\B(?=(\d{3})+$)/g, ' ');
    }
    el.textContent = formatted + suffix;
    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      el.textContent = raw;
    }
  }

  requestAnimationFrame(frame);
}

function initScrollReveal() {
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  const elements = document.querySelectorAll(
    '#portfolio-view .card, #portfolio-view .stat, #portfolio-view .shot, #portfolio-view .plat a, #portfolio-view .final, #portfolio-view .pc > *'
  );

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('in'));
    return;
  }

  elements.forEach((el, idx) => {
    el.classList.add('rv');
    el.style.transitionDelay = (idx % 4) * 70 + 'ms';
  });

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          if (entry.target.classList.contains('stat')) {
            const num = entry.target.querySelector('b');
            if (num) animateCounter(num);
          }
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => revealObserver.observe(el));
}
