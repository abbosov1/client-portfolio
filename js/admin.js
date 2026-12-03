/* ============================================================================
   Hidden Admin Panel (Accessed ONLY via /#admin)
   ============================================================================ */

let adminTab = 'hero';

function renderAdminView() {
  const root = document.getElementById('admin-view');
  if (!root) return;

  if (!isAdminAuth) {
    const savedEmail = sessionStorage.getItem(APP_CONFIG.SESSION_EMAIL_KEY) || APP_CONFIG.DEFAULT_ADMIN_EMAIL;
    root.innerHTML = `
      <div class="admin-shell">
        <div class="wrap admin-auth-wrap">
          <div class="admin-auth-card">
            <span class="admin-badge">Maxfiy boshqaruv paneli</span>
            <h2>Admin kirish</h2>
            <p class="muted">Portfolio va Telegram bot bilan sinxronlanuvchi boshqaruv tizimi.</p>
            <form id="admin-login-form">
              <div class="field">
                <label for="admin-email">Email</label>
                <input id="admin-email" type="email" required value="${escapeHTML(savedEmail)}" autocomplete="username">
              </div>
              <div class="field">
                <label for="admin-pass">Parol</label>
                <input id="admin-pass" type="password" required placeholder="••••••••" autocomplete="current-password">
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">
                <button id="admin-login-btn" type="submit" class="btn p" style="flex:1">Kirish →</button>
                <button type="button" class="btn" onclick="exitAdminView()">Saytga qaytish</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;

    const loginForm = document.getElementById('admin-login-form');
    if (loginForm) loginForm.addEventListener('submit', handleAdminLogin);
    return;
  }

  const tabs = [
    { id: 'hero', label: 'Hero & Profil' },
    { id: 'stats', label: `Statistika (${appData.stats.length})` },
    { id: 'services', label: `Xizmatlar (${appData.services.length})` },
    { id: 'result', label: 'Natija & Rasmlar' },
    { id: 'platforms', label: `Platformalar (${appData.platforms.length})` },
    { id: 'contact', label: 'Aloqa' },
    { id: 'inbox', label: `Inbox (${appData.inbox.length})` },
  ];

  root.innerHTML = `
    <div class="admin-shell">
      <div class="wrap">
        <div class="admin-topbar">
          <div>
            <span class="admin-badge">abduqodir_ai · Admin CMS</span>
            <h1>Boshqaruv paneli</h1>
          </div>
          <div class="admin-top-actions">
            <button type="button" class="btn sm" onclick="exitAdminView()">← Saytni ko‘rish</button>
            <button type="button" class="btn sm danger" onclick="handleAdminLogout()">Chiqish</button>
          </div>
        </div>

        <div class="admin-kpi-row">
          <div class="admin-kpi"><small>Statistika kartalari</small><b>${appData.stats.length}</b></div>
          <div class="admin-kpi"><small>Xizmatlar</small><b>${appData.services.length}</b></div>
          <div class="admin-kpi"><small>Platformalar</small><b>${appData.platforms.length}</b></div>
          <div class="admin-kpi"><small>Inbox xabarlar</small><b>${appData.inbox.length}</b></div>
        </div>

        <div class="admin-tabs">
          ${tabs
            .map(
              (t) => `
              <button type="button" class="admin-tab ${adminTab === t.id ? 'active' : ''}" onclick="switchAdminTab('${t.id}')">
                ${escapeHTML(t.label)}
              </button>
            `
            )
            .join('')}
        </div>

        <div id="admin-tab-body">
          ${renderAdminTabBody()}
        </div>
      </div>
    </div>
  `;

  bindAdminTabEvents();
}

function switchAdminTab(tabId) {
  adminTab = tabId;
  renderAdminView();
}

function renderAdminTabBody() {
  if (adminTab === 'hero') {
    const { brand, hero } = appData;
    return `
      <form id="admin-hero-form" class="admin-grid">
        <div class="admin-panel">
          <h3>Brend va Sarlavha</h3>
          <div class="field">
            <label>Logo asosiy qismi</label>
            <input id="f-logo-base" value="${escapeHTML(brand.logoBase)}" required>
          </div>
          <div class="field">
            <label>Logo urg‘u qismi</label>
            <input id="f-logo-accent" value="${escapeHTML(brand.logoAccent)}" required>
          </div>
          <div class="field">
            <label>Sahifa sarlavhasi (Browser title)</label>
            <input id="f-page-title" value="${escapeHTML(brand.pageTitle)}" required>
          </div>
          <div class="field">
            <label>Hero yorlig‘i (Tag)</label>
            <input id="f-hero-tag" value="${escapeHTML(hero.tag)}" required>
          </div>
          <div class="field">
            <label>Footer matni</label>
            <input id="f-footer-text" value="${escapeHTML(brand.footerText)}" required>
          </div>
        </div>

        <div class="admin-panel">
          <h3>Hero Matnlari va Tugmalar</h3>
          <div class="field">
            <label>Sarlavha boshi</label>
            <input id="f-hero-start" value="${escapeHTML(hero.titleStart)}" required>
          </div>
          <div class="field">
            <label>Sarlavha urg‘u qismi</label>
            <input id="f-hero-accent" value="${escapeHTML(hero.titleAccent)}" required>
          </div>
          <div class="field">
            <label>Sarlavha davomi</label>
            <input id="f-hero-end" value="${escapeHTML(hero.titleEnd)}" required>
          </div>
          <div class="field">
            <label>Tavsif (Lead)</label>
            <textarea id="f-hero-lead" required>${escapeHTML(hero.lead)}</textarea>
          </div>
          <div class="field">
            <label>Asosiy tugma matni</label>
            <input id="f-cta1-label" value="${escapeHTML(hero.primaryCtaLabel)}" required>
          </div>
          <div class="field">
            <label>Asosiy tugma havolasi</label>
            <input id="f-cta1-url" value="${escapeHTML(hero.primaryCtaUrl)}" required>
          </div>
          <button type="submit" class="btn p">O‘zgarishlarni saqlash</button>
        </div>
      </form>
    `;
  }

  if (adminTab === 'stats') {
    return `
      <div class="admin-grid">
        <form id="admin-add-stat-form" class="admin-panel">
          <h3>Yangi statistika qo‘shish</h3>
          <div class="field">
            <label>Ko‘rsatkich (masalan: 350K)</label>
            <input id="ns-value" required placeholder="350K">
          </div>
          <div class="field">
            <label>Izoh</label>
            <input id="ns-label" required placeholder="YouTube Shorts’dagi eng yuqori ko’rish">
          </div>
          <button type="submit" class="btn p">+ Qo‘shish</button>
        </form>

        <div class="admin-panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px">
            <h3 style="margin:0">Mavjud statistikalar</h3>
            <button id="sync-social-btn" type="button" class="btn sm" onclick="handleForceSyncSocial()">🔄 YouTube &amp; Instagram yangilash</button>
          </div>
          <div class="admin-list">
            ${
              appData.stats.length
                ? appData.stats
                    .map(
                      (st) => `
                    <div class="admin-item">
                      <div class="admin-item-body">
                        <b>${escapeHTML(st.value)}</b>
                        <p>${escapeHTML(st.label)}</p>
                      </div>
                      <button type="button" class="btn sm danger" onclick="deleteStat('${escapeHTML(st.id)}')">O‘chirish</button>
                    </div>
                  `
                    )
                    .join('')
                : '<div class="admin-empty">Statistika kartalari yo‘q</div>'
            }
          </div>
        </div>
      </div>
    `;
  }

  if (adminTab === 'services') {
    const { servicesSection, services } = appData;
    return `
      <div class="admin-grid">
        <div class="admin-panel">
          <h3>Bo‘lim matni</h3>
          <form id="admin-services-meta-form">
            <div class="field">
              <label>Bo‘lim sarlavhasi</label>
              <input id="sm-title" value="${escapeHTML(servicesSection.title)}" required>
            </div>
            <div class="field">
              <label>Bo‘lim izohi (Asboblar ro‘yxati)</label>
              <textarea id="sm-sub" required>${escapeHTML(servicesSection.subtitle)}</textarea>
            </div>
            <button type="submit" class="btn p">Bo‘limni saqlash</button>
          </form>

          <hr style="border:0;border-top:1px solid var(--line);margin:22px 0">

          <h3>Yangi xizmat qo‘shish</h3>
          <form id="admin-add-service-form">
            <div class="field">
              <label>Xizmat nomi</label>
              <input id="nsrv-title" required placeholder="AI reklama roligi">
            </div>
            <div class="field">
              <label>Tavsif</label>
              <textarea id="nsrv-desc" required placeholder="Brendlar uchun qisqa va ta’sirli video..."></textarea>
            </div>
            <button type="submit" class="btn p">+ Xizmat qo‘shish</button>
          </form>
        </div>

        <div class="admin-panel">
          <h3>Mavjud xizmatlar (${services.length})</h3>
          <div class="admin-list">
            ${
              services.length
                ? services
                    .map(
                      (srv, i) => `
                    <div class="admin-item">
                      <div class="admin-item-body">
                        <b>${i + 1}. ${escapeHTML(srv.title)}</b>
                        <p>${escapeHTML(srv.description)}</p>
                      </div>
                      <button type="button" class="btn sm danger" onclick="deleteService('${escapeHTML(srv.id)}')">O‘chirish</button>
                    </div>
                  `
                    )
                    .join('')
                : '<div class="admin-empty">Xizmatlar yo‘q</div>'
            }
          </div>
        </div>
      </div>
    `;
  }

  if (adminTab === 'result') {
    const r = appData.result;
    return `
      <form id="admin-result-form" class="admin-grid">
        <div class="admin-panel">
          <h3>Natija matnlari</h3>
          <div class="field">
            <label>Bo‘lim sarlavhasi</label>
            <input id="r-sec-title" value="${escapeHTML(r.sectionTitle)}" required>
          </div>
          <div class="field">
            <label>Bo‘lim izohi</label>
            <input id="r-sec-sub" value="${escapeHTML(r.sectionSubtitle)}" required>
          </div>
          <div class="field">
            <label>Kichik yorliq</label>
            <input id="r-eyebrow" value="${escapeHTML(r.eyebrow)}" required>
          </div>
          <div class="field">
            <label>Loyiha sarlavhasi</label>
            <input id="r-title" value="${escapeHTML(r.title)}" required>
          </div>
          <div class="field">
            <label>Katta ko‘rsatkich (masalan: 156K)</label>
            <input id="r-big" value="${escapeHTML(r.bigMetric)}" required>
          </div>
          <div class="field">
            <label>Ko‘rsatkich izohi</label>
            <input id="r-big-sub" value="${escapeHTML(r.bigSubtitle)}" required>
          </div>
          <div class="field">
            <label>Tavsif</label>
            <textarea id="r-desc" required>${escapeHTML(r.description)}</textarea>
          </div>
          <div class="field">
            <label>Iqtibos (Quote)</label>
            <textarea id="r-quote" required>${escapeHTML(r.quote)}</textarea>
          </div>
          <button type="submit" class="btn p">Natijani saqlash</button>
        </div>

        <div class="admin-panel">
          <h3>Isbot rasmlari</h3>
          <img id="prev-img-1" class="admin-img-preview" src="${escapeHTML(safeUrl(r.primaryImage, 'assets/gentra-serial.jpg'))}" alt="1-rasm">
          <div class="field">
            <label>1-rasmni yuklash (vertikal video skrini)</label>
            <input id="r-img1-file" type="file" accept="image/*">
          </div>
          <div class="field">
            <label>1-rasm izohi</label>
            <input id="r-cap1" value="${escapeHTML(r.primaryCaption)}" required>
          </div>

          <hr style="border:0;border-top:1px solid var(--line);margin:20px 0">

          <img id="prev-img-2" class="admin-img-preview" src="${escapeHTML(safeUrl(r.secondaryImage, 'assets/instagram-stats.jpg'))}" alt="2-rasm">
          <div class="field">
            <label>2-rasmni yuklash (statistika skrini)</label>
            <input id="r-img2-file" type="file" accept="image/*">
          </div>
          <div class="field">
            <label>2-rasm izohi</label>
            <input id="r-cap2" value="${escapeHTML(r.secondaryCaption)}" required>
          </div>
        </div>
      </form>
    `;
  }

  if (adminTab === 'platforms') {
    return `
      <div class="admin-grid">
        <form id="admin-add-platform-form" class="admin-panel">
          <h3>Yangi platforma qo‘shish</h3>
          <div class="field">
            <label>Platforma nomi</label>
            <input id="np-name" required placeholder="TikTok">
          </div>
          <div class="field">
            <label>Username / Handle</label>
            <input id="np-handle" required placeholder="@abduqodir_ai">
          </div>
          <div class="field">
            <label>Qisqa izoh</label>
            <input id="np-meta" required placeholder="Qisqa AI videolar">
          </div>
          <div class="field">
            <label>Havola (URL)</label>
            <input id="np-url" type="url" required placeholder="https://...">
          </div>
          <button type="submit" class="btn p">+ Platforma qo‘shish</button>
        </form>

        <div class="admin-panel">
          <h3>Mavjud platformalar</h3>
          <div class="admin-list">
            ${
              appData.platforms.length
                ? appData.platforms
                    .map(
                      (pl) => `
                    <div class="admin-item">
                      <div class="admin-item-body">
                        <b>${escapeHTML(pl.name)} — ${escapeHTML(pl.handle)}</b>
                        <p>${escapeHTML(pl.meta)}</p>
                        <small>${escapeHTML(pl.url)}</small>
                      </div>
                      <button type="button" class="btn sm danger" onclick="deletePlatform('${escapeHTML(pl.id)}')">O‘chirish</button>
                    </div>
                  `
                    )
                    .join('')
                : '<div class="admin-empty">Platformalar yo‘q</div>'
            }
          </div>
        </div>
      </div>
    `;
  }

  if (adminTab === 'contact') {
    const c = appData.contact;
    return `
      <form id="admin-contact-form" class="admin-panel" style="max-width:620px">
        <h3>Aloqa bo‘limi sozlamalari</h3>
        <div class="field">
          <label>Sarlavha</label>
          <input id="c-title" value="${escapeHTML(c.title)}" required>
        </div>
        <div class="field">
          <label>Izoh</label>
          <textarea id="c-sub" required>${escapeHTML(c.subtitle)}</textarea>
        </div>
        <div class="field">
          <label>Telegram tugma matni</label>
          <input id="c-tg-label" value="${escapeHTML(c.telegramLabel)}" required>
        </div>
        <div class="field">
          <label>Telegram havolasi</label>
          <input id="c-tg-url" type="url" value="${escapeHTML(c.telegramUrl)}" required>
        </div>
        <div class="field">
          <label>Email manzil</label>
          <input id="c-email" type="email" value="${escapeHTML(c.email)}" required>
        </div>
        <button type="submit" class="btn p">Saqlash</button>
      </form>
    `;
  }

  /* Inbox Tab */
  return `
    <div class="admin-panel">
      <h3>Kelgan xabarlar (${appData.inbox.length})</h3>
      <div class="admin-list">
        ${
          appData.inbox.length
            ? appData.inbox
                .map(
                  (m) => `
                <div class="admin-item">
                  <div class="admin-item-body">
                    <b>${escapeHTML(m.name)} — ${escapeHTML(m.topic || 'Buyurtma')}</b>
                    <p>${escapeHTML(m.message)}</p>
                    <div class="admin-item-meta">
                      <span>Aloqa: ${escapeHTML(m.contact || m.email || '-')}</span>
                      <span>Sana: ${escapeHTML(m.date || '')}</span>
                    </div>
                  </div>
                  <button type="button" class="btn sm danger" onclick="deleteInboxItem('${escapeHTML(m.id)}')">O‘chirish</button>
                </div>
              `
                )
                .join('')
            : '<div class="admin-empty">Hozircha kelgan xabarlar yo‘q.</div>'
        }
      </div>
    </div>
  `;
}

function bindAdminTabEvents() {
  const heroForm = document.getElementById('admin-hero-form');
  if (heroForm) heroForm.addEventListener('submit', handleSaveHero);

  const statForm = document.getElementById('admin-add-stat-form');
  if (statForm) statForm.addEventListener('submit', handleAddStat);

  const srvMetaForm = document.getElementById('admin-services-meta-form');
  if (srvMetaForm) srvMetaForm.addEventListener('submit', handleSaveServicesMeta);

  const srvAddForm = document.getElementById('admin-add-service-form');
  if (srvAddForm) srvAddForm.addEventListener('submit', handleAddService);

  const resForm = document.getElementById('admin-result-form');
  if (resForm) resForm.addEventListener('submit', handleSaveResult);

  const img1Input = document.getElementById('r-img1-file');
  if (img1Input) {
    img1Input.addEventListener('change', (e) => handleResultImageUpload(e, 'primaryImage', 'prev-img-1'));
  }

  const img2Input = document.getElementById('r-img2-file');
  if (img2Input) {
    img2Input.addEventListener('change', (e) => handleResultImageUpload(e, 'secondaryImage', 'prev-img-2'));
  }

  const platForm = document.getElementById('admin-add-platform-form');
  if (platForm) platForm.addEventListener('submit', handleAddPlatform);

  const contactForm = document.getElementById('admin-contact-form');
  if (contactForm) contactForm.addEventListener('submit', handleSaveContact);
}

/* Auth Handlers */
async function handleAdminLogin(event) {
  event.preventDefault();
  const email = document.getElementById('admin-email').value.trim();
  const password = document.getElementById('admin-pass').value;
  const btn = document.getElementById('admin-login-btn');

  btn.disabled = true;
  btn.textContent = 'Tekshirilmoqda...';

  try {
    const res = await fetch(APP_CONFIG.API.ADMIN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', email, password }),
    });

    if (res.ok) {
      const payload = await res.json();
      isAdminAuth = true;
      sessionStorage.setItem(APP_CONFIG.SESSION_EMAIL_KEY, email);
      sessionStorage.setItem(APP_CONFIG.SESSION_PASS_KEY, password);
      if (payload && payload.data) {
        appData = mergeWithDefaults(payload.data);
        saveLocalData();
      }
      showToast('Admin panelga xush kelibsiz!');
      renderAdminView();
      return;
    }

    if (res.status === 401) {
      const err = await res.json().catch(() => ({}));
      showToast(err.error || 'Email yoki parol noto‘g‘ri!', true);
      btn.disabled = false;
      btn.textContent = 'Kirish →';
      return;
    }

    throw new Error('API unavailable');
  } catch (err) {
    // Offline/static server fallback
    if (email === APP_CONFIG.DEFAULT_ADMIN_EMAIL && password === APP_CONFIG.LOCAL_FALLBACK_PASS) {
      isAdminAuth = true;
      sessionStorage.setItem(APP_CONFIG.SESSION_EMAIL_KEY, email);
      sessionStorage.setItem(APP_CONFIG.SESSION_PASS_KEY, password);
      showToast('Lokal rejimda admin panelga kirildi');
      renderAdminView();
      return;
    }
    showToast('Email yoki parol noto‘g‘ri!', true);
    btn.disabled = false;
    btn.textContent = 'Kirish →';
  }
}

function handleAdminLogout() {
  isAdminAuth = false;
  sessionStorage.removeItem(APP_CONFIG.SESSION_EMAIL_KEY);
  sessionStorage.removeItem(APP_CONFIG.SESSION_PASS_KEY);
  showToast('Admin paneldan chiqildi');
  renderAdminView();
}

function exitAdminView() {
  if (window.location.hash === '#admin') {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  syncRouteView();
}

/* CRUD Handlers */
async function handleSaveHero(e) {
  e.preventDefault();
  appData.brand = {
    logoBase: document.getElementById('f-logo-base').value.trim(),
    logoAccent: document.getElementById('f-logo-accent').value.trim(),
    pageTitle: document.getElementById('f-page-title').value.trim(),
    footerText: document.getElementById('f-footer-text').value.trim(),
  };
  appData.hero = {
    ...appData.hero,
    tag: document.getElementById('f-hero-tag').value.trim(),
    titleStart: document.getElementById('f-hero-start').value.trim(),
    titleAccent: document.getElementById('f-hero-accent').value.trim(),
    titleEnd: document.getElementById('f-hero-end').value.trim(),
    lead: document.getElementById('f-hero-lead').value.trim(),
    primaryCtaLabel: document.getElementById('f-cta1-label').value.trim(),
    primaryCtaUrl: document.getElementById('f-cta1-url').value.trim(),
  };
  await persistData();
  renderPortfolio();
  showToast('Hero va profil ma’lumotlari saqlandi!');
}

async function handleAddStat(e) {
  e.preventDefault();
  appData.stats.push({
    id: 'st_' + Date.now(),
    value: document.getElementById('ns-value').value.trim(),
    label: document.getElementById('ns-label').value.trim(),
  });
  await persistData();
  renderPortfolio();
  renderAdminView();
  showToast('Yangi statistika qo‘shildi!');
}

async function deleteStat(id) {
  appData.stats = appData.stats.filter((s) => s.id !== id);
  await persistData();
  renderPortfolio();
  renderAdminView();
  showToast('Statistika o‘chirildi');
}

async function handleSaveServicesMeta(e) {
  e.preventDefault();
  appData.servicesSection = {
    title: document.getElementById('sm-title').value.trim(),
    subtitle: document.getElementById('sm-sub').value.trim(),
  };
  await persistData();
  renderPortfolio();
  showToast('Xizmatlar bo‘limi yangilandi!');
}

async function handleAddService(e) {
  e.preventDefault();
  appData.services.push({
    id: 'srv_' + Date.now(),
    title: document.getElementById('nsrv-title').value.trim(),
    description: document.getElementById('nsrv-desc').value.trim(),
  });
  await persistData();
  renderPortfolio();
  renderAdminView();
  showToast('Yangi xizmat qo‘shildi!');
}

async function deleteService(id) {
  appData.services = appData.services.filter((s) => s.id !== id);
  await persistData();
  renderPortfolio();
  renderAdminView();
  showToast('Xizmat o‘chirildi');
}

async function handleSaveResult(e) {
  e.preventDefault();
  appData.result = {
    ...appData.result,
    sectionTitle: document.getElementById('r-sec-title').value.trim(),
    sectionSubtitle: document.getElementById('r-sec-sub').value.trim(),
    eyebrow: document.getElementById('r-eyebrow').value.trim(),
    title: document.getElementById('r-title').value.trim(),
    bigMetric: document.getElementById('r-big').value.trim(),
    bigSubtitle: document.getElementById('r-big-sub').value.trim(),
    description: document.getElementById('r-desc').value.trim(),
    quote: document.getElementById('r-quote').value.trim(),
    primaryCaption: document.getElementById('r-cap1').value.trim(),
    secondaryCaption: document.getElementById('r-cap2').value.trim(),
  };
  await persistData();
  renderPortfolio();
  showToast('Natija bo‘limi saqlandi!');
}

async function handleResultImageUpload(e, fieldKey, previewId) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    const dataUrl = await readImageAsCompressedDataUrl(file);
    appData.result[fieldKey] = dataUrl;
    const prev = document.getElementById(previewId);
    if (prev) prev.src = dataUrl;
    await persistData();
    renderPortfolio();
    showToast('Rasm muvaffaqiyatli yangilandi!');
  } catch (err) {
    showToast(err.message || 'Rasm yuklashda xatolik', true);
  }
}

async function handleAddPlatform(e) {
  e.preventDefault();
  appData.platforms.push({
    id: 'pl_' + Date.now(),
    name: document.getElementById('np-name').value.trim(),
    handle: document.getElementById('np-handle').value.trim(),
    meta: document.getElementById('np-meta').value.trim(),
    url: document.getElementById('np-url').value.trim(),
  });
  await persistData();
  renderPortfolio();
  renderAdminView();
  showToast('Yangi platforma qo‘shildi!');
}

async function deletePlatform(id) {
  appData.platforms = appData.platforms.filter((p) => p.id !== id);
  await persistData();
  renderPortfolio();
  renderAdminView();
  showToast('Platforma o‘chirildi');
}

async function handleSaveContact(e) {
  e.preventDefault();
  appData.contact = {
    ...appData.contact,
    title: document.getElementById('c-title').value.trim(),
    subtitle: document.getElementById('c-sub').value.trim(),
    telegramLabel: document.getElementById('c-tg-label').value.trim(),
    telegramUrl: document.getElementById('c-tg-url').value.trim(),
    email: document.getElementById('c-email').value.trim(),
  };
  await persistData();
  renderPortfolio();
  showToast('Aloqa ma’lumotlari saqlandi!');
}

async function deleteInboxItem(id) {
  appData.inbox = appData.inbox.filter((m) => m.id !== id);
  await persistData();
  renderAdminView();
  showToast('Xabar o‘chirildi');
}

async function handleForceSyncSocial() {
  const btn = document.getElementById('sync-social-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Yangilanmoqda...';
  }
  const live = await fetchLiveSocialStats(true);
  if (live && (live.youtube || live.instagram)) {
    renderPortfolio();
    renderAdminView();
    const yt = live.youtube?.display || '—';
    const ig = live.instagram?.display || '—';
    showToast(`Yangilandi! YouTube: ${yt} · Instagram: ${ig}`);
  } else {
    showToast('Jonli statistika faqat Netlify’da ishlaydi', true);
    if (btn) {
      btn.disabled = false;
      btn.textContent = '🔄 YouTube & Instagram yangilash';
    }
  }
}
