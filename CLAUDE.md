# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install       # install dependencies (includes native module better-sqlite3)
node app.js       # start Express server + WhatsApp bot together
```

No test runner or linter is configured. The project uses ESM (`"type": "module"`).

## Environment

`.env` must contain:

```
ANTHROPIC_API_KEY=sk-ant-...
JWT_SECRET=random-secret-string
ADMIN_PASSWORD=admin123     # initial admin password
PORT=3000                   # optional, defaults to 3000
```

`config/env.js` throws on startup if `ANTHROPIC_API_KEY` or `JWT_SECRET` are missing.

On first WhatsApp run, Baileys prints a QR Code URL — scan via **Dispositivos conectados → Conectar dispositivo**. Credentials persist in `.auth/`.

## Architecture

Two concurrent processes in the same Node.js process:

```
1. Express HTTP server (api/server.js)
   → serves public/ as static files (PWA)
   → POST /api/auth/login         (no auth)
   → GET|PUT /api/config          (JWT)
   → POST|DELETE /api/config/triggers (JWT)
   → GET /api/conversations[/:id] (JWT)

2. WhatsApp bot (whatsapp/client.js)
   → listener.js          — drops self-sent or empty messages
   → messageService.js    — filter → AI → reply; persists all to SQLite
   → filterService.js     — loads keywords live from DB on each message
   → ai/openai.js         — calls Claude Haiku; reads prompt+product from DB per call
```

## Database (SQLite via better-sqlite3)

File: `data/chatbot.db` — auto-created with schema and seed data on first run.

Tables:
- `users` — admin accounts (bcrypt-hashed passwords)
- `config` — single row (id=1): `prompt`, `product_description`
- `triggers` — keyword list for message gating
- `conversations` — one row per WhatsApp contact session
- `messages` — full message history per conversation

`db/database.js` creates schema, seeds default config/triggers, and exports the `db` singleton. All queries use `better-sqlite3` (synchronous).

## Key design decisions

- **Dynamic config**: prompt, product description, and trigger keywords are loaded from the DB on every incoming message — changes in the panel take effect immediately without restart.
- **Session history**: `messageService.js` keeps a `Map<jid, {conversationId, messages[]}>` for in-memory AI context; conversations and messages are also persisted to SQLite.
- **Admin seeding**: `api/server.js` creates the `admin` user on startup if it doesn't exist, hashing `config.adminPassword` with bcryptjs.
- **Auto-reconnect**: `client.js` uses exponential backoff (3s → 30s cap).
- **PWA**: `public/` is a vanilla-JS SPA with CSS variables for light/dark theming; service worker caches the shell for offline load.

## Module map

| File | Responsibility |
|---|---|
| `app.js` | Entry point — starts server and WhatsApp in parallel |
| `db/database.js` | SQLite instance, schema, seed |
| `api/server.js` | Express setup, admin seed, static files, route mounting |
| `api/middleware/auth.js` | JWT Bearer verification |
| `api/routes/auth.js` | Login route |
| `api/routes/config.js` | Config + triggers CRUD |
| `api/routes/conversations.js` | Conversation history endpoints |
| `whatsapp/client.js` | Baileys socket, QR code, reconnect logic |
| `whatsapp/listener.js` | `messages.upsert` event handler |
| `services/messageService.js` | Orchestrates filter → AI → send; DB persistence |
| `services/filterService.js` | Keyword gate from DB |
| `ai/openai.js` | Anthropic SDK call; reads prompt from DB each call |
| `ai/prompt.js` | Legacy — prompt now lives in DB |
| `data/property.js` | Legacy — product description now lives in DB |
| `config/env.js` | Loads `.env`, validates required vars, exports `config` |
| `utils/logger.js` | Timestamped console logger |
| `public/` | PWA: `index.html`, `app.js` (SPA), `styles.css`, `sw.js` |
