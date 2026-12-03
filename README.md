# Abduqodir Abdujalilov (`abduqodir_ai`) — AI Video Creator Portfolio

Modular, responsive web portfolio for **Abduqodir Abdujalilov** (`@abduqodir_ai`), with a hidden Admin CMS (`/#admin`), Netlify Blobs cloud persistence, and a Telegram Bot CMS + instant client inquiry alerts.

## Project Structure

```text
client-portfolio/
├── index.html                        # Clean semantic HTML shell
├── assets/
│   ├── gentra-serial.jpg             # Featured AI video proof screenshot
│   └── instagram-stats.jpg           # Instagram analytics screenshot
├── css/
│   ├── theme.css                     # Light/dark tokens, reset & base buttons
│   ├── layout.css                    # Navigation, hero, stats, services, proof, platforms, contact & footer
│   ├── animations.css                # Scroll reveal transitions & toast notifications
│   └── admin.css                     # Hidden Admin Panel styles
├── js/
│   ├── config.js                     # Storage keys & API endpoints
│   ├── data.js                       # Portfolio seed data, localStorage & Netlify Blobs sync
│   ├── utils.js                      # Escaping, URL sanitization, theme toggle, toast & image compression
│   ├── render.js                     # Dynamic DOM renderer, scroll reveal & stat counter animation
│   ├── contact.js                    # Quick inquiry form -> /api/contact (Inbox + Telegram alert)
│   ├── admin.js                      # Hidden Admin Panel (/#admin) with auth & full CRUD
│   └── main.js                       # App bootstrap, mobile menu & hash router
├── netlify/
│   └── functions/
│       ├── _store.mjs                # Netlify Blobs storage & Telegram API helper
│       ├── data.mjs                  # GET /api/data (public portfolio data)
│       ├── admin.mjs                 # POST /api/admin (auth, fetch & sync)
│       ├── contact.mjs               # POST /api/contact (saves to inbox + sends Telegram alert)
│       └── telegram-webhook.mjs      # POST /api/telegram-webhook (Telegram CMS bot)
├── netlify.toml                      # Netlify publish & /api/* redirects
└── package.json                      # @netlify/blobs dependency
```

## Hidden Admin Panel

There is **no Admin button** anywhere in the public UI. Navigate directly to:

```text
https://your-site.netlify.app/#admin
```

## Netlify Environment Variables

Set these in **Netlify Dashboard → Site configuration → Environment variables**:

| Variable | Description |
| :--- | :--- |
| `ADMIN_EMAIL` | Admin login email (default: `mrabduqodir23@gmail.com`) |
| `ADMIN_PASSWORD` | Admin login password (default: `abduqodir2026`) |
| `TELEGRAM_BOT_TOKEN` | Bot token from `@BotFather` |
| `TELEGRAM_CHAT_ID` | Owner Telegram numeric chat ID (comma-separated for multiple admins) |

## Connecting the Telegram Bot Webhook

After deploying to Netlify, register the webhook once:

```bash
curl "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https://<YOUR-SITE>.netlify.app/api/telegram-webhook"
```

Then send `/help` to your bot in Telegram.

## Running Locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000` (and `http://localhost:8000/#admin` for the admin panel).
