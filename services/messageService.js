import { shouldRespond } from './filterService.js'
import { generateResponse } from '../ai/openai.js'

const sessions = new Map()

export async function handleMessage(sock, msg, texto) {
  if (!shouldRespond(texto)) return

  const jid = msg.key.remoteJid
  if (!sessions.has(jid)) sessions.set(jid, [])
  const history = sessions.get(jid)

  history.push({ role: 'user', content: texto })

  const resposta = await generateResponse(history)
  if (!resposta) return

  history.push({ role: 'assistant', content: resposta })

  await sock.sendMessage(jid, { text: resposta })
}