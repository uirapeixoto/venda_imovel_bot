import { Router } from 'express'
import { waState } from '../../whatsapp/state.js'

const router = Router()

router.get('/status', (req, res) => {
  res.json({
    status: waState.status,
    qr: waState.qr ?? null,
  })
})

export default router
