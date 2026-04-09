# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
npm install

# Run the bot
node app.js
```

No test runner or linter is configured. The project uses ESM (`"type": "module"` in package.json), so all files use `import`/`export` syntax.

## Environment

Create a `.env` file at the root with:

```
ANTHROPIC_API_KEY=sk-ant-...
```

`config/env.js` validates this at startup and throws if missing.

On first run, Baileys prints a QR Code URL to the terminal — scan it with WhatsApp under **Dispositivos conectados → Conectar dispositivo**. Credentials are persisted to `.auth/` and reused on subsequent runs.

## Architecture

The message flow is linear:

```
WhatsApp message received (Baileys)
  → listener.js       — drops messages sent by the bot itself or with no text
  → messageService.js — calls filterService, then the AI, then sends the reply
  → filterService.js  — keyword-based gate: only replies if message contains property-related words
  → ai/openai.js      — calls Claude (claude-haiku-4-5-20251001) via @anthropic-ai/sdk
  → ai/prompt.js      — system prompt: "você é um corretor" + property data from data/property.js
```

Key design decisions:
- **Session history**: `messageService.js` keeps a `Map` keyed by `remoteJid` with the full message history per contact; the entire history is sent to the API on each turn.
- **Keyword filter**: `filterService.shouldRespond()` is the sole gating logic; messages not matching keywords are silently dropped. Current keywords include property terms plus `'troca'` and `'permuta'`.
- **Trade/exchange handling**: the system prompt instructs the AI to decline trade requests politely and redirect to the direct sale.
- **Static property data**: `data/property.js` exports a single hardcoded string injected into the system prompt.
- **Auto-reconnect**: `client.js` uses exponential backoff (3s → 30s cap) and reconnects on any disconnect except explicit logout.

## Module map

| File | Responsibility |
|---|---|
| `app.js` | Entry point — calls `startWhatsApp()` |
| `whatsapp/client.js` | Baileys socket setup, QR Code, reconnect logic |
| `whatsapp/listener.js` | `messages.upsert` event handler |
| `services/messageService.js` | Orchestrates filter → AI → reply |
| `services/filterService.js` | Keyword-based message filter |
| `ai/openai.js` | Anthropic SDK call (despite the filename) |
| `ai/prompt.js` | Builds system prompt from property data |
| `data/property.js` | Static property listing text |
| `config/env.js` | Loads `.env` and exports `config.anthropicKey` |
| `utils/logger.js` | Simple timestamped console logger |

> Note: `ai/openai.js` is named for OpenAI but actually uses the `@anthropic-ai/sdk` — the project was migrated from OpenAI GPT to Claude.
