import {
  getPortfolioData,
  setPortfolioData,
  sendTelegramMessage,
  escapeTg,
  jsonResponse,
} from './_store.mjs';

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return jsonResponse({ ok: true });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  try {
    const body = await req.json();
    const name = String(body.name || '').trim();
    const contact = String(body.contact || body.email || '').trim();
    const topic = String(body.topic || body.subject || 'AI video buyurtma').trim();
    const message = String(body.message || '').trim();

    if (!name || !contact || !message) {
      return jsonResponse({ error: 'Ism, aloqa va xabar maydonlarini to‘ldiring' }, 400);
    }

    const msgObj = {
      id: 'm_' + Date.now(),
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      name,
      contact,
      topic,
      message,
    };

    const existing = (await getPortfolioData()) || {};
    const inbox = Array.isArray(existing.inbox) ? existing.inbox : [];
    inbox.unshift(msgObj);
    await setPortfolioData({ ...existing, inbox });

    const tgText = [
      '🎬 <b>Yangi AI video so‘rovi (abduqodir_ai)</b>',
      '',
      `👤 <b>Ism:</b> ${escapeTg(name)}`,
      `📬 <b>Aloqa:</b> ${escapeTg(contact)}`,
      `📌 <b>Video turi:</b> ${escapeTg(topic)}`,
      `💬 <b>Gʻoya / Xabar:</b>\n${escapeTg(message)}`,
      '',
      `🕒 <code>${msgObj.date} UTC</code>`,
    ].join('\n');

    const tgResult = await sendTelegramMessage(tgText);

    return jsonResponse({
      ok: true,
      message: msgObj,
      telegramSent: Boolean(tgResult && tgResult.ok),
    });
  } catch (err) {
    return jsonResponse({ error: err.message || 'Server error' }, 500);
  }
};
