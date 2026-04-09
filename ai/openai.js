import Anthropic from '@anthropic-ai/sdk'
import { config } from '../config/env.js'
import { db } from '../db/database.js'
import { logger } from '../utils/logger.js'

const client = new Anthropic({ apiKey: config.anthropicKey })

function getSystemPrompt() {
  const row = db.prepare('SELECT prompt, product_description FROM config WHERE id = 1').get()
  if (!row) return ''
  return `${row.prompt}\n\n${row.product_description}`
}

export async function generateResponse(messages) {
  try {
    const res = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: getSystemPrompt(),
      messages,
    })
    return res.content[0].text
  } catch (err) {
    if (err.status === 429) {
      logger.warn(`[Claude] Limite de requisições atingido: ${err.message}`)
      return 'No momento estou com alta demanda. Por favor, tente novamente em instantes.'
    }
    if (err.status === 401) {
      logger.error('[Claude] Chave de API inválida ou ausente.')
      return null
    }
    logger.error(`[Claude] Erro inesperado: ${err.message}`)
    return 'Ocorreu um erro ao processar sua mensagem. Tente novamente mais tarde.'
  }
}
