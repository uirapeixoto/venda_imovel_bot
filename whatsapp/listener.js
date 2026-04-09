import { handleMessage } from '../services/messageService.js'

export function listenMessages(sock) {
  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return

    const texto = msg.message.conversation || ''

    await handleMessage(sock, msg, texto)
  })
}