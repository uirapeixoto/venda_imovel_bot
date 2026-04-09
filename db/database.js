import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, '../data/chatbot.db')

export const db = new Database(DB_PATH)

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS config (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    prompt TEXT NOT NULL DEFAULT '',
    product_description TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS triggers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    keyword TEXT UNIQUE NOT NULL COLLATE NOCASE
  );

  CREATE TABLE IF NOT EXISTS conversations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    jid TEXT NOT NULL,
    started_at TEXT NOT NULL DEFAULT (datetime('now')),
    last_message_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id INTEGER NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    sent_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
  );
`)

// Seed default config
const configExists = db.prepare('SELECT id FROM config WHERE id = 1').get()
if (!configExists) {
  db.prepare(`
    INSERT INTO config (id, prompt, product_description) VALUES (1, ?, ?)
  `).run(
    `Você é um corretor de imóveis. Seja educado, objetivo e sempre tente levar o cliente a agendar uma visita. Se o cliente perguntar sobre troca ou permuta de imóvel, explique de forma gentil e empática que infelizmente essa opção não está disponível no momento, e redirecione o interesse para as condições de venda direta.`,
    `Casa à venda em Valparaiso de Goiás
Preço: R$ 247.000

3 quartos (sendo 1 suíte)
Sala de estar ampla
Sala de jantar
Cozinha espaçosa
Banheiro social

Excelente oportunidade em Valparaíso de Goiás, no bairro Novo Jardim Oriente.

Lote de 300m², sendo 140m² de área construída.
Imóvel escriturado

Casa confortável, bem localizada e pronta para morar, ideal para famílias que procuram espaço e praticidade no dia a dia.

Próximo a escola infantil e creche
Perto da UPA Valparaíso
A poucos minutos do Supermercado Vivendas
Região tranquila e com fácil acesso a comércio e serviços.`
  )
}

// Seed default triggers
const triggersCount = db.prepare('SELECT COUNT(*) as n FROM triggers').get()
if (triggersCount.n === 0) {
  const keywords = [
    'casa', 'venda', 'imóvel', 'imóveis', 'vendendo', 'valor', 'preço',
    'negociação', 'negocia', 'negociar', 'negociando', 'negociável',
    'financiamento', 'financiar', 'financiando', 'financiável',
    'caixa economica federal', 'cef', 'permuta', 'troca'
  ]
  const insert = db.prepare('INSERT OR IGNORE INTO triggers (keyword) VALUES (?)')
  for (const kw of keywords) insert.run(kw)
}
