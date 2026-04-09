import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import bcrypt from 'bcryptjs'
import { db } from '../db/database.js'
import { config } from '../config/env.js'
import { logger } from '../utils/logger.js'
import authRoutes from './routes/auth.js'
import configRoutes from './routes/config.js'
import conversationsRoutes from './routes/conversations.js'
import whatsappRoutes from './routes/whatsapp.js'
import { authMiddleware } from './middleware/auth.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export async function startServer() {
  // Seed admin user on first run
  const adminExists = db.prepare('SELECT id FROM users WHERE username = ?').get('admin')
  if (!adminExists) {
    const hash = await bcrypt.hash(config.adminPassword, 10)
    db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run('admin', hash)
    logger.info(`[API] Usuário admin criado. Senha inicial: ${config.adminPassword}`)
  }

  const app = express()

  app.use(express.json())
  app.use(express.static(path.join(__dirname, '../public')))

  app.use('/api/auth', authRoutes)
  app.use('/api/whatsapp', authMiddleware, whatsappRoutes)
  app.use('/api/config', authMiddleware, configRoutes)
  app.use('/api/conversations', authMiddleware, conversationsRoutes)

  // SPA fallback — serve index.html for all non-API routes
  app.get('/{*path}', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'))
  })

  app.listen(config.port, () => {
    logger.info(`[API] Painel disponível em http://localhost:${config.port}`)
  })
}
