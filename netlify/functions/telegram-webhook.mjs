import {
  getPortfolioData,
  setPortfolioData,
  getAllowedChatIds,
  sendTelegramMessage,
  escapeTg,
  jsonResponse,
} from './_store.mjs';
import { getLiveSocialStats } from './social-stats.mjs';

function buildHelpText() {
  return [
    '🎬 <b>abduqodir_ai — Portfolio Telegram CMS Bot</b>',
    '',
    'Quyidagi buyruqlar orqali saytdagi ma’lumotlarni real vaqtda boshqarishingiz mumkin:',
    '',
    '🔄 <code>/sync</code> — YouTube va Instagram obunachilarini hozir yangilash',
    '📊 <code>/stats</code> — Sayt statistikasi',
    '📩 <code>/inbox</code> — So‘nggi 5 ta mijoz so‘rovi',
    '📋 <code>/list</code> — Barcha element ID lari',
    '',
    '📈 <b>Statistika qo‘shish:</b>',
    '<code>/addstat 350K | YouTube Shorts eng yuqori ko‘rish</code>',
    '<code>/del_stat ID</code>',
    '',
    '🛠 <b>Xizmat qo‘shish:</b>',
    '<code>/addservice Reklama roligi | Brendlar uchun AI video</code>',
    '<code>/del_service ID</code>',
    '',
    '🌐 <b>Platforma qo‘shish:</b>',
    '<code>/addplatform TikTok | @abduqodir_ai | AI videolar | https://tiktok.com/@abduqodir_ai</code>',
    '<code>/del_platform ID</code>',
    '',
    '🏆 <b>Asosiy natijani yangilash:</b>',
    '<code>/setresult 200K | Ota va o‘g‘il seriali | ko‘rish, minglab layk</code>',
    '',
    '✨ <b>Hero sarlavhasini yangilash:</b>',
    '<code>/sethero Sizga | sifatli AI video | tayyorlab bera olamiz</code>',
    '',
    '🖼 <b>Natija rasmlarini almashtirish:</b>',
    'Botga rasm yuboring va izohiga (caption) <code>/photo1</code> yoki <code>/photo2</code> deb yozing.',
  ].join('\n');
}

async function downloadTelegramPhotoAsDataUrl(fileId) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const infoRes = await fetch(
    `https://api.telegram.org/bot${token}/getFile?file_id=${encodeURIComponent(fileId)}`
  );
  const info = await infoRes.json();
  if (!info.ok || !info.result?.file_path) {
    throw new Error('Telegram faylini olib bo‘lmadi');
  }

  const fileUrl = `https://api.telegram.org/file/bot${token}/${info.result.file_path}`;
  const imgRes = await fetch(fileUrl);
  const arrayBuf = await imgRes.arrayBuffer();
  const base64 = Buffer.from(arrayBuf).toString('base64');
  const ext = info.result.file_path.split('.').pop()?.toLowerCase() || 'jpg';
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  return `data:${mime};base64,${base64}`;
}

export default async (req) => {
  if (req.method !== 'POST') {
    return jsonResponse({ ok: true, status: 'abduqodir_ai Telegram webhook active' });
  }

  try {
    const update = await req.json();
    const msg = update.message;
    if (!msg) return jsonResponse({ ok: true });

    const allowedChatIds = getAllowedChatIds();
    const incomingChatId = String(msg.chat?.id || '');

    if (!allowedChatIds.includes(incomingChatId)) {
      return jsonResponse({ ok: true, ignored: true });
    }

    const reply = (html) => sendTelegramMessage(html, incomingChatId);
    const data = (await getPortfolioData()) || {};
    const text = String(msg.text || '').trim();
    const caption = String(msg.caption || '').trim();

    /* 1. Photo upload with /photo1 or /photo2 caption */
    if (Array.isArray(msg.photo) && msg.photo.length > 0) {
      const capLower = caption.toLowerCase();
      if (capLower.startsWith('/photo1') || capLower.startsWith('/photo2')) {
        try {
          const bestPhoto = msg.photo[Math.min(msg.photo.length - 1, 2)];
          const dataUrl = await downloadTelegramPhotoAsDataUrl(bestPhoto.file_id);
          const isFirst = capLower.startsWith('/photo1');
          const customCaption = caption.slice(7).trim();
          const result = { ...(data.result || {}) };
          if (isFirst) {
            result.primaryImage = dataUrl;
            if (customCaption) result.primaryCaption = customCaption;
          } else {
            result.secondaryImage = dataUrl;
            if (customCaption) result.secondaryCaption = customCaption;
          }
          await setPortfolioData({ ...data, result });
          await reply(
            `✅ ${isFirst ? '1-rasm (video skrini)' : '2-rasm (statistika skrini)'} muvaffaqiyatli yangilandi!`
          );
        } catch (err) {
          await reply(`❌ Rasmni saqlashda xatolik: ${escapeTg(err.message)}`);
        }
        return jsonResponse({ ok: true });
      }
    }

    if (!text) return jsonResponse({ ok: true });

    /* 2. /start or /help */
    if (text === '/start' || text === '/help') {
      await reply(buildHelpText());
      return jsonResponse({ ok: true });
    }

    /* 2.5 /sync — Force refresh YouTube & Instagram live subscriber counts */
    if (text === '/sync') {
      const live = await getLiveSocialStats({ forceRefresh: true });
      const ytVal = live.youtube?.display || 'Olinmadi';
      const igVal = live.instagram?.display || 'Olinmadi';
      await reply(
        [
          '🔄 <b>Ijtimoiy tarmoqlar yangilandi!</b>',
          '',
          `▶️ YouTube (@AbduqodirAI): <b>${escapeTg(ytVal)}</b>`,
          `📸 Instagram (@abduqodir_ai): <b>${escapeTg(igVal)}</b>`,
          '',
          'Sayt avtomatik tarzda yangi raqamlarni ko‘rsatadi.',
        ].join('\n')
      );
      return jsonResponse({ ok: true });
    }

    /* 3. /stats */
    if (text === '/stats') {
      const summary = [
        '📊 <b>abduqodir_ai — Portfolio Statistikasi</b>',
        '',
        `📈 Statistika kartalari: <b>${(data.stats || []).length}</b>`,
        `🛠 Xizmatlar: <b>${(data.services || []).length}</b>`,
        `🌐 Platformalar: <b>${(data.platforms || []).length}</b>`,
        `📩 Mijoz xabarlari (Inbox): <b>${(data.inbox || []).length}</b>`,
      ].join('\n');
      await reply(summary);
      return jsonResponse({ ok: true });
    }

    /* 4. /inbox */
    if (text === '/inbox') {
      const inbox = (data.inbox || []).slice(0, 5);
      if (!inbox.length) {
        await reply('📭 Hozircha inboxda xabar yo‘q.');
      } else {
        const lines = inbox.map(
          (m, i) =>
            `${i + 1}. <b>${escapeTg(m.name)}</b> (${escapeTg(m.contact || m.email)})\n📌 ${escapeTg(m.topic || 'Buyurtma')}\n💬 ${escapeTg(m.message)}\n🕒 <code>${m.date}</code>`
        );
        await reply(`📩 <b>So‘nggi mijoz xabarlari:</b>\n\n${lines.join('\n\n')}`);
      }
      return jsonResponse({ ok: true });
    }

    /* 5. /list */
    if (text === '/list') {
      const stList =
        (data.stats || []).map((s) => `• <code>${s.id}</code> — ${escapeTg(s.value)} (${escapeTg(s.label)})`).join('\n') ||
        'Standart';
      const srvList =
        (data.services || []).map((s) => `• <code>${s.id}</code> — ${escapeTg(s.title)}`).join('\n') || 'Standart';
      const plList =
        (data.platforms || []).map((p) => `• <code>${p.id}</code> — ${escapeTg(p.name)} (${escapeTg(p.handle)})`).join('\n') ||
        'Standart';

      await reply(
        `📋 <b>Portfolio elementlari:</b>\n\n<b>Statistikalar:</b>\n${stList}\n\n<b>Xizmatlar:</b>\n${srvList}\n\n<b>Platformalar:</b>\n${plList}`
      );
      return jsonResponse({ ok: true });
    }

    /* 6. /addstat Value | Label */
    if (text.startsWith('/addstat ')) {
      const parts = text.slice(9).split('|').map((s) => s.trim());
      if (parts.length < 2 || !parts[0] || !parts[1]) {
        await reply('❗ Format: <code>/addstat 350K | YouTube Shorts eng yuqori ko‘rish</code>');
        return jsonResponse({ ok: true });
      }
      const stats = Array.isArray(data.stats) ? data.stats : [];
      const item = { id: 'st_' + Date.now(), value: parts[0], label: parts.slice(1).join(' | ') };
      stats.push(item);
      await setPortfolioData({ ...data, stats });
      await reply(`✅ Statistika qo‘shildi: <b>${escapeTg(item.value)}</b>\nID: <code>${item.id}</code>`);
      return jsonResponse({ ok: true });
    }

    if (text.startsWith('/del_stat ')) {
      const id = text.slice(10).trim();
      const stats = (data.stats || []).filter((s) => s.id !== id);
      await setPortfolioData({ ...data, stats });
      await reply(`🗑 Statistika o‘chirildi: <code>${escapeTg(id)}</code>`);
      return jsonResponse({ ok: true });
    }

    /* 7. /addservice Title | Description */
    if (text.startsWith('/addservice ')) {
      const parts = text.slice(12).split('|').map((s) => s.trim());
      if (parts.length < 2 || !parts[0] || !parts[1]) {
        await reply('❗ Format: <code>/addservice Xizmat nomi | Qisqa tavsif</code>');
        return jsonResponse({ ok: true });
      }
      const services = Array.isArray(data.services) ? data.services : [];
      const item = { id: 'srv_' + Date.now(), title: parts[0], description: parts.slice(1).join(' | ') };
      services.push(item);
      await setPortfolioData({ ...data, services });
      await reply(`✅ Xizmat qo‘shildi: <b>${escapeTg(item.title)}</b>\nID: <code>${item.id}</code>`);
      return jsonResponse({ ok: true });
    }

    if (text.startsWith('/del_service ')) {
      const id = text.slice(13).trim();
      const services = (data.services || []).filter((s) => s.id !== id);
      await setPortfolioData({ ...data, services });
      await reply(`🗑 Xizmat o‘chirildi: <code>${escapeTg(id)}</code>`);
      return jsonResponse({ ok: true });
    }

    /* 8. /addplatform Name | Handle | Meta | URL */
    if (text.startsWith('/addplatform ')) {
      const parts = text.slice(13).split('|').map((s) => s.trim());
      if (parts.length < 4) {
        await reply('❗ Format: <code>/addplatform Nomi | @handle | Izoh | https://...</code>');
        return jsonResponse({ ok: true });
      }
      const [name, handle, meta, url] = parts;
      const platforms = Array.isArray(data.platforms) ? data.platforms : [];
      const item = { id: 'pl_' + Date.now(), name, handle, meta, url };
      platforms.push(item);
      await setPortfolioData({ ...data, platforms });
      await reply(`✅ Platforma qo‘shildi: <b>${escapeTg(name)}</b>\nID: <code>${item.id}</code>`);
      return jsonResponse({ ok: true });
    }

    if (text.startsWith('/del_platform ')) {
      const id = text.slice(14).trim();
      const platforms = (data.platforms || []).filter((p) => p.id !== id);
      await setPortfolioData({ ...data, platforms });
      await reply(`🗑 Platforma o‘chirildi: <code>${escapeTg(id)}</code>`);
      return jsonResponse({ ok: true });
    }

    /* 9. /setresult Metric | Title | Subtitle */
    if (text.startsWith('/setresult ')) {
      const parts = text.slice(11).split('|').map((s) => s.trim());
      if (parts.length < 3) {
        await reply('❗ Format: <code>/setresult 200K | Loyiha sarlavhasi | ko‘rish, minglab layk</code>');
        return jsonResponse({ ok: true });
      }
      const result = {
        ...(data.result || {}),
        bigMetric: parts[0],
        title: parts[1],
        bigSubtitle: parts.slice(2).join(' | '),
      };
      await setPortfolioData({ ...data, result });
      await reply(`✅ Asosiy natija yangilandi:\n<b>${escapeTg(result.bigMetric)}</b> — ${escapeTg(result.title)}`);
      return jsonResponse({ ok: true });
    }

    /* 10. /sethero Start | Accent | End */
    if (text.startsWith('/sethero ')) {
      const parts = text.slice(9).split('|').map((s) => s.trim());
      if (parts.length < 3) {
        await reply('❗ Format: <code>/sethero Sizga | sifatli AI video | tayyorlab bera olamiz</code>');
        return jsonResponse({ ok: true });
      }
      const hero = {
        ...(data.hero || {}),
        titleStart: parts[0],
        titleAccent: parts[1],
        titleEnd: parts.slice(2).join(' | '),
      };
      await setPortfolioData({ ...data, hero });
      await reply(`✅ Hero sarlavhasi yangilandi:\n<b>${escapeTg(hero.titleStart)} ${escapeTg(hero.titleAccent)} ${escapeTg(hero.titleEnd)}</b>`);
      return jsonResponse({ ok: true });
    }

    await reply('❓ Noma’lum buyruq. Ro‘yxatni ko‘rish uchun /help yozing.');
    return jsonResponse({ ok: true });
  } catch (err) {
    console.error('Telegram webhook error:', err);
    return jsonResponse({ ok: true });
  }
};
