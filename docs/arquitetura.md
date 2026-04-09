# Chatbot de Venda de Casa — Documentação

## Resumo

Agente de atendimento via WhatsApp que simula um corretor de imóveis. Ao receber uma mensagem, o bot consulta a IA (OpenAI GPT-4o-mini) com um prompt contextualizado sobre o imóvel e responde automaticamente ao cliente, com o objetivo de conduzi-lo a agendar uma visita.

---

## Arquitetura

```
chatbot_vendacasa/
├── app.js                        # Ponto de entrada da aplicação
├── config/
│   └── env.js                    # Carregamento de variáveis de ambiente
├── whatsapp/
│   ├── client.js                 # Inicializa a conexão com o WhatsApp (Baileys)
│   └── listener.js               # Escuta eventos de mensagens recebidas
├── services/
│   ├── messageService.js         # Orquestra o fluxo: filtro → IA → resposta
│   └── filterService.js          # Filtra mensagens que devem ser respondidas
├── ai/
│   ├── openai.js                 # Integração com a API da OpenAI
│   └── prompt.js                 # Monta o prompt do sistema com dados do imóvel
├── data/
│   └── property.js               # Dados estáticos do imóvel à venda
└── utils/
    └── logger.js                 # Utilitário de logs (a implementar)
```

### Fluxo de dados

```
WhatsApp (usuário)
      │
      ▼
 listener.js  ──► filtra mensagens próprias e vazias
      │
      ▼
 messageService.js  ──► filterService.js (valida se deve responder)
      │
      ▼
 openai.js  ──► GPT-4o-mini com prompt de corretor + dados do imóvel
      │
      ▼
 sock.sendMessage()  ──► resposta enviada ao usuário no WhatsApp
```

### Dependências principais

| Pacote | Função |
|---|---|
| `@whiskeysockets/baileys` | Conexão com WhatsApp via WebSocket (sem API oficial) |
| `openai` | SDK oficial da OpenAI para chamadas ao GPT |

---

## Como rodar o projeto

### Pré-requisitos

- Node.js >= 18
- Conta na [OpenAI](https://platform.openai.com/) com chave de API
- WhatsApp instalado no celular para escanear o QR Code

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
OPENAI_API_KEY=sk-...sua-chave-aqui...
```

> O arquivo `config/env.js` deve carregar essa variável. Certifique-se de que ele existe e exporta `config.openaiKey`.

### 3. Criar o arquivo de entrada

O `app.js` está vazio. Adicione o conteúdo mínimo para iniciar:

```js
import { startWhatsApp } from './whatsapp/client.js'

startWhatsApp()
```

### 4. Rodar

```bash
node app.js
```

Na primeira execução, o Baileys exibirá um QR Code no terminal. Escaneie com o WhatsApp do celular em **Dispositivos conectados → Conectar dispositivo**.

---

## Melhorias sugeridas

### Críticas (projeto não funciona sem elas)

- **`app.js` está vazio** — precisa chamar `startWhatsApp()` para iniciar.
- **`config/env.js` não existe** — `openai.js` importa de `../config/env.js`, mas a pasta `config/` não foi criada. Criar com `dotenv`.
- **`filterService.js` está vazio** — `messageService.js` chama `shouldRespond()`, que não existe. Implementar ou remover a chamada.
- **`utils/logger.js` está vazio** — sem logs, depuração em produção é inviável.
- **Typo na pasta `servies/`** — deveria ser `services/`. O `listener.js` já importa de `../services/`, então a pasta com typo causa erro de módulo não encontrado.
- **`package.json` declara `"type": "commonjs"`** mas os arquivos usam `import/export` (ESM). Mudar para `"type": "module"` ou converter para `require()`.

### Funcionais

- **Histórico de conversa** — atualmente cada mensagem é tratada de forma isolada, sem contexto anterior. Manter um `Map` por `remoteJid` com o histórico de mensagens melhora muito a qualidade das respostas.
- **Múltiplos imóveis** — `property.js` é estático. Evoluir para busca dinâmica (JSON, banco de dados) permite escalar para um catálogo real.
- **Tratamento de erros** — chamadas à OpenAI e ao Baileys podem falhar; adicionar `try/catch` com fallback de mensagem ao usuário.
- **Autenticação persistente** — configurar `useMultiFileAuthState` do Baileys para não precisar escanear o QR Code a cada reinício.
- **Variáveis de ambiente validadas** — usar `zod` ou checagem manual para falhar rápido se `OPENAI_API_KEY` não estiver definida.
