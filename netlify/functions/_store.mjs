import { getStore } from '@netlify/blobs';

const STORE_NAME = 'abduqodir-ai-portfolio-v1';
const DATA_KEY = 'site-data';

export const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Email, X-Admin-Password',
};

export function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

export async function getPortfolioData() {
  const store = getStore(STORE_NAME);
  const data = await store.get(DATA_KEY, { type: 'json' });
  return data || null;
}

export async function setPortfolioData(data) {
  const store = getStore(STORE_NAME);
  await store.setJSON(DATA_KEY, data);
  return data;
}

export function getAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || 'mrabduqodir23@gmail.com',
    password: process.env.ADMIN_PASSWORD || 'abduqodir2026',
  };
}

export function getAllowedChatIds() {
  const raw = process.env.TELEGRAM_CHAT_ID || '5479339523';
  return raw
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
}

export async function sendTelegramMessage(text, chatIdOverride = null) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { ok: false, skipped: true };

  const targets = chatIdOverride ? [String(chatIdOverride)] : getAllowedChatIds();
  if (!targets.length) return { ok: false, skipped: true };

  const results = await Promise.all(
    targets.map(async (chatId) => {
      try {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text,
            parse_mode: 'HTML',
            disable_web_page_preview: true,
          }),
        });
        return res.json();
      } catch (err) {
        return { ok: false, error: err.message };
      }
    })
  );

  return { ok: results.some((r) => r && r.ok), results };
}

export function escapeTg(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
