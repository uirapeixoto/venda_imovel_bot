# Chatbot Venda Casa

Agente de atendimento via WhatsApp que simula um corretor de imóveis. Responde automaticamente às mensagens dos clientes com informações sobre o imóvel e tenta conduzi-los a agendar uma visita, usando IA (Claude Haiku) para gerar as respostas.

## Pré-requisitos

- Node.js >= 18
- Chave de API da [Anthropic](https://console.anthropic.com/)
- WhatsApp no celular para autenticação

## Instalação

```bash
npm install
```

## Configuração

Crie um arquivo `.env` na raiz do projeto:

```env
ANTHROPIC_API_KEY=sk-ant-...sua-chave-aqui...
```

## Rodando

```bash
node app.js
```

Na primeira execução, um QR Code será exibido no terminal. Escaneie com o WhatsApp em **Dispositivos conectados → Conectar dispositivo**.

As credenciais são salvas na pasta `.auth/` — nas próximas execuções a conexão é restaurada automaticamente, sem novo QR Code.

## Estrutura

```
├── app.js                  # Ponto de entrada
├── config/env.js           # Variáveis de ambiente
├── whatsapp/
│   ├── client.js           # Conexão com WhatsApp (Baileys) + reconexão automática
│   └── listener.js         # Escuta mensagens recebidas
├── services/
│   ├── messageService.js   # Orquestra filtro → IA → resposta; mantém histórico por contato
│   └── filterService.js    # Define quais mensagens responder (por palavras-chave)
├── ai/
│   ├── openai.js           # Integração com a API da Anthropic (Claude Haiku)
│   └── prompt.js           # Prompt do corretor + regras de comportamento
└── data/
    └── property.js         # Dados do imóvel
```

## Comportamento

- O bot responde apenas a mensagens que contenham palavras-chave imobiliárias (casa, venda, imóvel, valor, preço, troca, permuta, etc.).
- O histórico da conversa é mantido por contato durante a sessão, permitindo respostas contextuais.
- Perguntas sobre troca ou permuta recebem uma recusa gentil com redirecionamento para a venda direta.

## Documentação

Veja [`docs/arquitetura.md`](docs/arquitetura.md) para detalhes de arquitetura e melhorias sugeridas.
