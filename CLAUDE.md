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
PORT=3009                   # HTTP port for the admin panel
```

`config/env.js` throws on startup if `ANTHROPIC_API_KEY` or `JWT_SECRET` are missing.

## Architecture

Two concurrent processes in the same Node.js process:

```
1. Express HTTP server (api/server.js)  →  http://localhost:3009
   → serves public/ as static files (PWA)
   → POST /api/auth/login                  (no auth)
   → GET  /api/whatsapp/status             (JWT) — returns { status, qr }
   → GET|PUT /api/config                   (JWT)
   → POST|DELETE /api/config/triggers      (JWT)
   → GET /api/conversations[/:id]          (JWT)

2. WhatsApp bot (whatsapp/client.js)
   → updates whatsapp/state.js (waState.status, waState.qr)
   → listener.js          — drops self-sent or empty messages
   → messageService.js    — filter → AI → reply; persists all to SQLite
   → filterService.js     — loads keywords live from DB on each message
   → ai/openai.js         — calls Claude Haiku; reads prompt+product from DB per call
```

## WhatsApp connection flow

`whatsapp/state.js` exports `waState` — a shared singleton updated by `client.js` and polled by the frontend via `GET /api/whatsapp/status`. Statuses: `connecting` → `qr` → `connected` (or `disconnected` on close).

Frontend polls every 3s after login. If status is `qr`, it renders the QR Code (image from qrserver.com using `waState.qr`). When status becomes `connected`, the main panel renders automatically.

To reset a broken session: `rm -rf .auth/` then restart.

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
| `api/routes/whatsapp.js` | `GET /api/whatsapp/status` — exposes `waState` |
| `api/routes/config.js` | Config + triggers CRUD |
| `api/routes/conversations.js` | Conversation history endpoints |
| `whatsapp/state.js` | Shared singleton `waState` (status, qr string) |
| `whatsapp/client.js` | Baileys socket, updates waState, reconnect logic |
| `whatsapp/listener.js` | `messages.upsert` event handler |
| `services/messageService.js` | Orchestrates filter → AI → send; DB persistence |
| `services/filterService.js` | Keyword gate from DB |
| `ai/openai.js` | Anthropic SDK call; reads prompt from DB each call |
| `config/env.js` | Loads `.env`, validates required vars, exports `config` |
| `utils/logger.js` | Timestamped console logger |
| `public/app.js` | Vanilla JS SPA: login → QR screen → config/conversations |
| `public/styles.css` | CSS variables light/dark theme, mobile-first |
