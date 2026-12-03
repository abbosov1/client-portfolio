import {
  getPortfolioData,
  setPortfolioData,
  getAdminCredentials,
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
    const creds = getAdminCredentials();

    const email = String(body.email || req.headers.get('x-admin-email') || '').trim();
    const password = String(body.password || req.headers.get('x-admin-password') || '');

    if (email !== creds.email || password !== creds.password) {
      return jsonResponse({ error: 'Email yoki parol noto‘g‘ri!' }, 401);
    }

    const action = body.action || 'login';

    if (action === 'login' || action === 'fetch') {
      const data = await getPortfolioData();
      return jsonResponse({ ok: true, data });
    }

    if (action === 'sync' && body.data && typeof body.data === 'object') {
      await setPortfolioData(body.data);
      return jsonResponse({ ok: true, saved: true });
    }

    return jsonResponse({ error: 'Invalid action' }, 400);
  } catch (err) {
    return jsonResponse({ error: err.message || 'Server error' }, 500);
  }
};
