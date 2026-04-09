import jwt from 'jsonwebtoken'
import { config } from '../../config/env.js'

export function authMiddleware(req, res, next) {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido' })
  }
  try {
    req.user = jwt.verify(auth.slice(7), config.jwtSecret)
    next()
  } catch {
    res.status(401).json({ error: 'Token inválido ou expirado' })
  }
}
