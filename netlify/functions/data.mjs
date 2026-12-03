import { getPortfolioData, jsonResponse } from './_store.mjs';

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return jsonResponse({ ok: true });
  }

  try {
    const data = await getPortfolioData();
    if (!data) {
      return jsonResponse({ initialized: false, data: null });
    }

    // Never expose private inbox messages to public visitors
    const publicData = {
      brand: data.brand || null,
      hero: data.hero || null,
      stats: data.stats || null,
      servicesSection: data.servicesSection || null,
      services: data.services || null,
      result: data.result || null,
      platformsSection: data.platformsSection || null,
      platforms: data.platforms || null,
      contact: data.contact || null,
    };

    return jsonResponse({ initialized: true, data: publicData });
  } catch (err) {
    return jsonResponse({ error: err.message || 'Failed to read portfolio data' }, 500);
  }
};
