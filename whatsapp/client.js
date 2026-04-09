import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from '@whiskeysockets/baileys'
import { listenMessages } from './listener.js'
import { logger } from '../utils/logger.js'
import { waState } from './state.js'

let reconnectDelay = 3000

export async function startWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState('.auth')
  const { version } = await fetchLatestBaileysVersion()

  logger.info(`[WhatsApp] Usando versão WA: ${version.join('.')}`)

  const sock = makeWASocket({ auth: state, version })

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      waState.status = 'qr'
      waState.qr = qr
      logger.info('[WhatsApp] QR Code disponível para escaneamento.')
    }

    if (connection === 'close') {
      waState.status = 'disconnected'
      waState.qr = null
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      logger.warn(`[WhatsApp] Conexão encerrada. Reconectando: ${shouldReconnect} (aguardando ${reconnectDelay}ms)`)
      if (shouldReconnect) {
        waState.status = 'connecting'
        setTimeout(() => {
          reconnectDelay = Math.min(reconnectDelay * 2, 30000)
          startWhatsApp()
        }, reconnectDelay)
      }
    } else if (connection === 'open') {
      waState.status = 'connected'
      waState.qr = null
      reconnectDelay = 3000
      logger.info('[WhatsApp] Conectado com sucesso.')
    }
  })

  listenMessages(sock)
}
