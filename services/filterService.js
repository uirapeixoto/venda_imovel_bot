import { db } from '../db/database.js'

export function shouldRespond(texto) {
  const t = texto.toLowerCase()
  const triggers = db.prepare('SELECT keyword FROM triggers').all()
  return triggers.some(({ keyword }) => t.includes(keyword.toLowerCase()))
}
