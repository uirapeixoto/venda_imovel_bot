// Shared WhatsApp connection state — updated by client.js, read by the API
export const waState = {
  status: 'connecting', // 'connecting' | 'qr' | 'connected' | 'disconnected'
  qr: null,
}
