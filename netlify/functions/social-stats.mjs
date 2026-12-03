import { getStore } from '@netlify/blobs';
import { jsonResponse } from './_store.mjs';

const CACHE_STORE = 'abduqodir-ai-portfolio-v1';
const CACHE_KEY = 'social-stats-cache';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

function formatSpacedCount(num) {
  return Math.round(num)
    .toString()
    .replace(/\B(?=(\d{3})+$)/g, ' ');
}

function normalizeDisplayCount(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;

  // Exact integer with commas/spaces, e.g. "2,478"
  if (/^[\d,\s]+$/.test(s)) {
    const n = parseInt(s.replace(/[,\s]/g, ''), 10);
    if (!Number.isNaN(n) && n > 0) {
      return { raw: n, display: `${formatSpacedCount(n)}+` };
    }
  }

  // Compact format like "2.25K" or "1.2M"
  const compact = s.match(/^([\d.]+)\s*([KMB])$/i);
  if (compact) {
    const unit = compact[2].toUpperCase();
    return { raw: s, display: `${compact[1]}${unit}+` };
  }

  return null;
}

export async function fetchYouTubeSubscribers(handle = 'AbduqodirAI') {
  const cleanHandle = String(handle).replace(/^@/, '').trim();
  const apiKey = process.env.YOUTUBE_API_KEY;

  // Optional official YouTube Data API v3 if key is provided
  if (apiKey) {
    try {
      const apiUrl = `https://www.googleapis.com/youtube/v3/channels?part=statistics&forHandle=${encodeURIComponent(cleanHandle)}&key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(apiUrl);
      if (res.ok) {
        const json = await res.json();
        const count = json?.items?.[0]?.statistics?.subscriberCount;
        const parsed = normalizeDisplayCount(count);
        if (parsed) return { ...parsed, source: 'youtube-api' };
      }
    } catch (err) {
      // Fall through to public page parser
    }
  }

  // Zero-key public channel page fetch
  try {
    const res = await fetch(`https://www.youtube.com/@${encodeURIComponent(cleanHandle)}`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const m =
      html.match(/"subscriberCountText":\{"accessibility":\{"accessibilityData":\{"label":"([\d.,]+\s*[KMB]?)\s+subscribers/i) ||
      html.match(/([\d.,]+[KMB]?)\s+subscribers/i);
    if (m && m[1]) {
      const parsed = normalizeDisplayCount(m[1]);
      if (parsed) return { ...parsed, source: 'youtube-public' };
    }
  } catch (err) {
    // Ignore transient errors
  }

  return null;
}

export async function fetchInstagramFollowers(username = 'abduqodir_ai') {
  const cleanUser = String(username).replace(/^@/, '').trim();

  try {
    const res = await fetch(`https://www.instagram.com/${encodeURIComponent(cleanUser)}/`, {
      headers: {
        'User-Agent': 'facebookexternalhit/1.1',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    if (!res.ok) return null;
    const html = await res.text();
    const m =
      html.match(/content="([\d.,]+\s*[KMB]?)\s+Followers/i) ||
      html.match(/([\d.,]+\s*[KMB]?)\s+Followers/i);
    if (m && m[1]) {
      const parsed = normalizeDisplayCount(m[1]);
      if (parsed) return { ...parsed, source: 'instagram-og' };
    }
  } catch (err) {
    // Ignore transient errors
  }

  return null;
}

export async function getLiveSocialStats({ forceRefresh = false } = {}) {
  let store = null;
  let cached = null;

  try {
    store = getStore(CACHE_STORE);
    cached = await store.get(CACHE_KEY, { type: 'json' });
  } catch (err) {
    // Blobs unavailable in local preview
  }

  const now = Date.now();
  if (!forceRefresh && cached && cached.updatedAt && now - cached.updatedAt < CACHE_TTL_MS) {
    return { ...cached, fromCache: true };
  }

  const ytHandle = process.env.YOUTUBE_HANDLE || 'AbduqodirAI';
  const igUser = process.env.INSTAGRAM_USERNAME || 'abduqodir_ai';

  const [youtube, instagram] = await Promise.all([
    fetchYouTubeSubscribers(ytHandle),
    fetchInstagramFollowers(igUser),
  ]);

  const result = {
    youtube: youtube || cached?.youtube || null,
    instagram: instagram || cached?.instagram || null,
    updatedAt: now,
    updatedIso: new Date(now).toISOString(),
  };

  if (store && (result.youtube || result.instagram)) {
    try {
      await store.setJSON(CACHE_KEY, result);
    } catch (err) {
      // Ignore cache write errors
    }
  }

  return { ...result, fromCache: false };
}

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return jsonResponse({ ok: true });
  }

  try {
    const url = new URL(req.url);
    const forceRefresh = url.searchParams.get('refresh') === '1';
    const stats = await getLiveSocialStats({ forceRefresh });
    return jsonResponse({ ok: true, ...stats });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message || 'Social stats error' }, 500);
  }
};
