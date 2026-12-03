/* ============================================================================
   Utility Helpers (Escaping, Toast, Theme, Image Compression)
   ============================================================================ */

function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url, fallback = '#') {
  const trimmed = String(url || '').trim();
  if (!trimmed) return fallback;
  if (/^(https?:\/\/|mailto:|#|assets\/|data:image\/)/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

let toastTimer = null;

function showToast(message, isError = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.toggle('error', Boolean(isError));
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
  }, 3200);
}

/* Light / Dark Theme Management */
function getEffectiveTheme() {
  const saved = localStorage.getItem(APP_CONFIG.THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Yorugʻ rejimga o‘tish' : 'Tungi rejimga o‘tish'
    );
    toggleBtn.textContent = theme === 'dark' ? '☀' : '☾';
  }
}

function initTheme() {
  const saved = localStorage.getItem(APP_CONFIG.THEME_KEY);
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved);
  } else {
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      toggleBtn.textContent = dark ? '☀' : '☾';
    }
  }
}

function toggleTheme() {
  const next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
  localStorage.setItem(APP_CONFIG.THEME_KEY, next);
  applyTheme(next);
}

/* Client-side Image Compression for Admin Uploads */
function readImageAsCompressedDataUrl(file, maxWidth = 900, quality = 0.84) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Faqat rasm faylini tanlang'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Rasmni o‘qib bo‘lmadi'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Rasm formati noto‘g‘ri'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
