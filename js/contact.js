/* ============================================================================
   Quick Contact Form (Sends to /api/contact -> Inbox + Telegram Bot Alert)
   ============================================================================ */

function toggleContactForm() {
  const wrap = document.getElementById('contact-form-wrap');
  const btn = document.getElementById('toggle-contact-form');
  if (!wrap) return;
  const isOpen = wrap.classList.toggle('open');
  if (btn) {
    btn.setAttribute('aria-expanded', String(isOpen));
  }
  if (isOpen) {
    const firstInput = wrap.querySelector('input');
    if (firstInput) firstInput.focus();
  }
}

async function handleContactSubmit(event) {
  event.preventDefault();

  const nameEl = document.getElementById('cf-name');
  const contactEl = document.getElementById('cf-contact');
  const topicEl = document.getElementById('cf-topic');
  const messageEl = document.getElementById('cf-message');
  const submitBtn = document.getElementById('cf-submit');

  const name = nameEl.value.trim();
  const contact = contactEl.value.trim();
  const topic = topicEl.value.trim() || 'AI video buyurtma';
  const message = messageEl.value.trim();

  if (!name || !contact || !message) {
    showToast('Iltimos, ism, aloqa va xabar maydonlarini to‘ldiring', true);
    return;
  }

  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = 'Yuborilmoqda...';

  const localRecord = {
    id: 'm_' + Date.now(),
    date: new Date().toISOString().slice(0, 16).replace('T', ' '),
    name,
    contact,
    topic,
    message,
  };

  try {
    const res = await fetch(APP_CONFIG.API.CONTACT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, contact, topic, message }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.message) {
        appData.inbox.unshift(data.message);
        saveLocalData();
      }
      event.target.reset();
      showToast(
        data && data.telegramSent
          ? 'Xabaringiz yuborildi! Telegram orqali tez orada javob beramiz.'
          : 'Xabaringiz muvaffaqiyatli qabul qilindi!'
      );
      return;
    }

    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Server xatoligi');
  } catch (err) {
    // Offline/static preview fallback so form still works cleanly in local testing
    appData.inbox.unshift(localRecord);
    saveLocalData();
    event.target.reset();
    showToast('Xabaringiz qabul qilindi! (Lokal rejimda saqlandi)');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalText;
  }
}
