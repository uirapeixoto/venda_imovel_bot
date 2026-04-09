import 'dotenv/config'

if (!process.env.ANTHROPIC_API_KEY) {
  throw new Error('ANTHROPIC_API_KEY não definida no arquivo .env')
}

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET não definida no arquivo .env')
}

export const config = {
  anthropicKey: process.env.ANTHROPIC_API_KEY,
  jwtSecret: process.env.JWT_SECRET,
  port: parseInt(process.env.PORT || '3000', 10),
  adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
}
