# Chatbot Venda Casa

Agente de atendimento via WhatsApp que simula um corretor de imóveis. Responde automaticamente às mensagens dos clientes com informações sobre o imóvel usando IA (Claude Haiku), com o objetivo de conduzir o cliente a agendar uma visita.

Inclui um **painel de administração PWA** para gerenciar o prompt, os dados do imóvel, as palavras-gatilho e visualizar o histórico de conversas.

## Pré-requisitos

- Node.js >= 20
- Chave de API da [Anthropic](https://console.anthropic.com/)
- WhatsApp no celular para autenticação

## Instalação

```bash
npm install
```

## Configuração

Crie um arquivo `.env` na raiz:

```env
ANTHROPIC_API_KEY=sk-ant-...
JWT_SECRET=string-aleatoria-segura
ADMIN_PASSWORD=admin123
PORT=3000
```

> **Importante:** troque `JWT_SECRET` por uma string aleatória longa antes de expor o painel publicamente.

## Rodando

```bash
node app.js
```

- O painel admin fica disponível em `http://localhost:3000`
- Na primeira execução do WhatsApp, um QR Code será exibido no terminal. Escaneie em **Dispositivos conectados → Conectar dispositivo**.
- Credenciais do WhatsApp são salvas em `.auth/` e reutilizadas automaticamente.

## Painel de administração

Acesse `http://localhost:3000` e faça login com:
- **Usuário:** `admin`
- **Senha:** valor de `ADMIN_PASSWORD` no `.env` (padrão: `admin123`)

### Funcionalidades

| Seção | O que faz |
|---|---|
| Configurações → Prompt | Instrução de comportamento enviada ao Claude em toda conversa |
| Configurações → Descrição do produto | Dados do imóvel injetados no contexto |
| Configurações → Palavras-gatilho | O bot só responde se a mensagem contiver ao menos uma dessas palavras |
| Conversas | Histórico de todas as conversas iniciadas pelo bot |

## Docker

```bash
# Build e start
docker compose up --build -d

# Logs
docker compose logs -f
```

O banco SQLite (`data/chatbot.db`) e as credenciais WhatsApp (`.auth/`) são persistidos em volumes locais.

## Estrutura

```
├── app.js                        # Ponto de entrada (Express + WhatsApp)
├── config/env.js                 # Variáveis de ambiente com validação
├── db/
│   └── database.js               # SQLite: schema, seed, instância global
├── api/
│   ├── server.js                 # Express server + seed do admin
│   ├── middleware/auth.js        # Verificação JWT
│   └── routes/
│       ├── auth.js               # POST /api/auth/login
│       ├── config.js             # GET/PUT /api/config, triggers CRUD
│       └── conversations.js      # GET /api/conversations[/:id]
├── whatsapp/
│   ├── client.js                 # Conexão Baileys + reconexão automática
│   └── listener.js               # Escuta messages.upsert
├── services/
│   ├── messageService.js         # Filtro → IA → resposta + persistência no DB
│   └── filterService.js          # Verifica keywords contra DB
├── ai/
│   ├── openai.js                 # Claude Haiku via @anthropic-ai/sdk; lê prompt do DB
│   └── prompt.js                 # (legado — prompt agora vem do DB)
├── data/
│   ├── property.js               # (legado — descrição agora vem do DB)
│   └── chatbot.db                # Banco SQLite (gerado automaticamente)
├── public/                       # Frontend PWA servido pelo Express
│   ├── index.html
│   ├── app.js                    # SPA vanilla JS
│   ├── styles.css                # Tema light/dark
│   ├── manifest.json             # PWA manifest
│   ├── sw.js                     # Service Worker
│   └── icon.svg
└── utils/logger.js               # Logger com timestamp
```

## Criado por Uirá Peixoto
