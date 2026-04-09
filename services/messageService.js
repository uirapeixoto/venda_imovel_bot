import { shouldRespond } from './filterService.js'
import { generateResponse } from '../ai/openai.js'
import { db } from '../db/database.js'

// In-memory sessions: jid -> { conversationId, messages[] }
const sessions = new Map()

export async function handleMessage(sock, msg, texto) {
  if (!shouldRespond(texto)) return

  const jid = msg.key.remoteJid

  if (!sessions.has(jid)) {
    const result = db.prepare(
      "INSERT INTO conversations (jid) VALUES (?)"
    ).run(jid)
    sessions.set(jid, { conversationId: result.lastInsertRowid, messages: [] })
  }

  const session = sessions.get(jid)

  db.prepare(
    "INSERT INTO messages (conversation_id, role, content) VALUES (?, 'user', ?)"
  ).run(session.conversationId, texto)

  db.prepare(
    "UPDATE conversations SET last_message_at = datetime('now') WHERE id = ?"
  ).run(session.conversationId)

  session.messages.push({ role: 'user', content: texto })

  const resposta = await generateResponse(session.messages)
  if (!resposta) return

  db.prepare(
    "INSERT INTO messages (conversation_id, role, content) VALUES (?, 'assistant', ?)"
  ).run(session.conversationId, resposta)

  db.prepare(
    "UPDATE conversations SET last_message_at = datetime('now') WHERE id = ?"
  ).run(session.conversationId)

  session.messages.push({ role: 'assistant', content: resposta })

  await sock.sendMessage(jid, { text: resposta })
}
