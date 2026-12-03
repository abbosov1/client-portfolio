/* ============================================================================
   Portfolio Seed Data, LocalStorage Persistence & Cloud Sync (Netlify Blobs)
   ============================================================================ */

const DEFAULT_DATA = {
  brand: {
    logoBase: 'abduqodir',
    logoAccent: '_ai',
    pageTitle: 'Abduqodir Abdujalilov — AI video yaratuvchi',
    footerText: '© Abduqodir Abdujalilov · abduqodir_ai · Portfolio',
  },

  hero: {
    tag: 'Abduqodir Abdujalilov · AI video yaratuvchi',
    titleStart: 'Sizga',
    titleAccent: 'sifatli AI video',
    titleEnd: 'tayyorlab bera olamiz',
    lead: 'Reklama roliklari, syujetli seriallar va dinamik Reels/Shorts videolar — studiya va suratga olish xarajatlarisiz, tez va ta’sirli.',
    primaryCtaLabel: '▶ YouTube kanalini ko’rish',
    primaryCtaUrl: 'https://www.youtube.com/@AbduqodirAI',
    secondaryCtaLabel: 'Natijalarni ko’rish',
    secondaryCtaUrl: '#natija',
  },

  stats: [
    {
      id: 'st_1',
      value: '301K',
      label: 'YouTube Shorts’dagi eng yuqori ko’rish',
    },
    {
      id: 'st_2',
      value: '288.7K',
      label: 'Instagram ko’rishlari, oxirgi 30 kunda',
    },
    {
      id: 'st_3',
      value: '2 439+',
      label: 'Instagram organik obunachilari',
    },
    {
      id: 'st_4',
      value: '2 096+',
      label: 'YouTube obunachilari',
    },
  ],

  servicesSection: {
    title: 'Siz uchun nima qilamiz',
    subtitle:
      'Brendingiz, gʻoyangiz yoki hikoyangizni tomoshabin yoddan chiqarmaydigan videoga aylantiramiz. Asboblar: Kling AI, Runway, Google Flow, Higgsfield AI, ElevenLabs, CapCut.',
  },

  services: [
    {
      id: 'srv_1',
      title: 'Reklama roliklari',
      description: 'Avtobiznes va tijorat brendlari uchun promo-roliklar va reklama konseptlari.',
    },
    {
      id: 'srv_2',
      title: 'Syujetli seriallar',
      description: 'Personaj va avtomobillar izchil saqlangan ko’p qismli loyihalar.',
    },
    {
      id: 'srv_3',
      title: 'Reels va Shorts',
      description: 'Birinchi soniyadan e’tiborni ushlaydigan dinamik videolar.',
    },
    {
      id: 'srv_4',
      title: 'Mahsulot vizualizatsiyasi',
      description: 'Murakkab gʻoya va mahsulotni aktyor va pavilyonsiz ko’rsatamiz.',
    },
  ],

  result: {
    sectionTitle: 'Haqiqiy natija',
    sectionSubtitle: 'Mijozlar uchun ham aynan shu yondashuvni qo’llaymiz. Mana isbot.',
    eyebrow: 'ENG KATTA NATIJA',
    title: 'Ota va o’g’il haqida qisqa serial',
    bigMetric: '156K',
    bigSubtitle: 'ko’rish, minglab layk va izohlar',
    description: 'Ko’cha poygasi va oilaviy his-tuyg’ular bir hikoyada uyg’unlashdi.',
    quote:
      'Odamlarga bu video yoqdi, chunki gap faqat tez mashinalar haqida emas edi — unda haqiqiy hikoya bor edi.',
    primaryImage: 'assets/gentra-serial.jpg',
    primaryCaption: 'Gentra seriali, 1-qism: 156K ko’rish',
    primaryAlt: 'Gentra serialining 1-qismi, 156K ko’rish',
    secondaryImage: 'assets/instagram-stats.jpg',
    secondaryCaption: 'Instagram: 2 439 obunachi, 30 kunda 288.7K ko’rish',
    secondaryAlt: 'Instagram profili: 2 439 obunachi, 30 kunda 288.7K ko’rish',
  },

  platformsSection: {
    title: 'Platformalar',
    subtitle: 'Ishlarimni shu yerda ko’rishingiz mumkin. Qidiruvda: abduqodir_ai',
  },

  platforms: [
    {
      id: 'pl_1',
      name: 'YouTube',
      handle: '@AbduqodirAI',
      meta: '2 096+ obunachi · Shorts va avtomobil hikoyalari',
      url: 'https://www.youtube.com/@AbduqodirAI',
    },
    {
      id: 'pl_2',
      name: 'Instagram',
      handle: '@abduqodir_ai',
      meta: '2 439+ obunachi · 288.7K ko’rish (30 kun)',
      url: 'https://www.instagram.com/abduqodir_ai/',
    },
    {
      id: 'pl_3',
      name: 'Telegram',
      handle: '@abduqodir_ai',
      meta: 'AI promptlar kanali',
      url: 'https://t.me/abduqodir_ai',
    },
  ],

  contact: {
    title: 'Videongizni birga yaratamizmi?',
    subtitle: 'Gʻoyangizni yozing — sifatli AI video tayyorlab beramiz.',
    telegramLabel: 'Telegram orqali yozish →',
    telegramUrl: 'https://t.me/mrabduqodir23',
    navCtaLabel: 'Bogʻlanish',
    email: 'mrabduqodir23@gmail.com',
  },

  inbox: [],
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function mergeWithDefaults(raw) {
  const base = cloneDefaults();
  if (!raw || typeof raw !== 'object') return base;

  return {
    brand: { ...base.brand, ...(raw.brand || {}) },
    hero: { ...base.hero, ...(raw.hero || {}) },
    stats: Array.isArray(raw.stats) && raw.stats.length ? raw.stats : base.stats,
    servicesSection: { ...base.servicesSection, ...(raw.servicesSection || {}) },
    services: Array.isArray(raw.services) && raw.services.length ? raw.services : base.services,
    result: { ...base.result, ...(raw.result || {}) },
    platformsSection: { ...base.platformsSection, ...(raw.platformsSection || {}) },
    platforms: Array.isArray(raw.platforms) && raw.platforms.length ? raw.platforms : base.platforms,
    contact: { ...base.contact, ...(raw.contact || {}) },
    inbox: Array.isArray(raw.inbox) ? raw.inbox : base.inbox,
  };
}

function loadLocalData() {
  try {
    const saved = localStorage.getItem(APP_CONFIG.STORAGE_KEY);
    if (saved) return mergeWithDefaults(JSON.parse(saved));
  } catch (err) {
    console.warn('LocalStorage read failed:', err);
  }
  return cloneDefaults();
}

let appData = loadLocalData();
let isAdminAuth = false;

function saveLocalData() {
  try {
    localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(appData));
  } catch (err) {
    console.warn('LocalStorage write failed:', err);
  }
}

async function fetchRemoteData() {
  try {
    const res = await fetch(APP_CONFIG.API.DATA, { cache: 'no-store' });
    if (!res.ok) return false;
    const payload = await res.json();
    if (payload && payload.initialized && payload.data) {
      // Preserve inbox if currently authenticated in admin
      const preservedInbox = isAdminAuth ? appData.inbox : [];
      appData = mergeWithDefaults({ ...appData, ...payload.data, inbox: preservedInbox });
      saveLocalData();
      return true;
    }
  } catch (err) {
    // Offline/static server mode: silently keep localStorage / DEFAULT_DATA
  }
  return false;
}

async function syncAdminDataToServer() {
  const email = sessionStorage.getItem(APP_CONFIG.SESSION_EMAIL_KEY);
  const password = sessionStorage.getItem(APP_CONFIG.SESSION_PASS_KEY);
  if (!email || !password) return false;

  try {
    const res = await fetch(APP_CONFIG.API.ADMIN, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'sync', email, password, data: appData }),
    });
    return res.ok;
  } catch (err) {
    return false;
  }
}

async function persistData() {
  saveLocalData();
  if (isAdminAuth) {
    return syncAdminDataToServer();
  }
  return false;
}

function applySocialStatsToAppData(live) {
  if (!live || (!live.youtube && !live.instagram)) return false;
  let changed = false;

  if (live.instagram && live.instagram.display) {
    const igVal = live.instagram.display;
    const igStat = appData.stats.find(
      (s) => s.id === 'st_3' || /instagram.*obunachi/i.test(s.label || '')
    );
    if (igStat && igStat.value !== igVal) {
      igStat.value = igVal;
      changed = true;
    }

    const igPlat = appData.platforms.find((p) => /instagram/i.test(p.name || ''));
    if (igPlat && igPlat.meta) {
      const updatedMeta = igPlat.meta.replace(/^[\d\s.,]+[KMB]?\+?\s+obunachi/i, `${igVal} obunachi`);
      if (updatedMeta !== igPlat.meta) {
        igPlat.meta = updatedMeta;
        changed = true;
      }
    }
  }

  if (live.youtube && live.youtube.display) {
    const ytVal = live.youtube.display;
    const ytStat = appData.stats.find(
      (s) => s.id === 'st_4' || /youtube.*obunachi/i.test(s.label || '')
    );
    if (ytStat && ytStat.value !== ytVal) {
      ytStat.value = ytVal;
      changed = true;
    }

    const ytPlat = appData.platforms.find((p) => /youtube/i.test(p.name || ''));
    if (ytPlat && ytPlat.meta) {
      const updatedMeta = ytPlat.meta.replace(/^[\d\s.,]+[KMB]?\+?\s+obunachi/i, `${ytVal} obunachi`);
      if (updatedMeta !== ytPlat.meta) {
        ytPlat.meta = updatedMeta;
        changed = true;
      }
    }
  }

  if (changed) saveLocalData();
  return changed;
}

async function fetchLiveSocialStats(forceRefresh = false) {
  try {
    const url = forceRefresh
      ? `${APP_CONFIG.API.SOCIAL_STATS}?refresh=1`
      : APP_CONFIG.API.SOCIAL_STATS;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const payload = await res.json();
    if (payload && payload.ok) {
      applySocialStatsToAppData(payload);
      return payload;
    }
  } catch (err) {
    // Offline/static server fallback
  }
  return null;
}
