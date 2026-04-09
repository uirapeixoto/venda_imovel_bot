import 'dotenv/config'

if (!process.env.ANTHROPIC_API_KEY) {
  throw new Error('ANTHROPIC_API_KEY não definida no arquivo .env')
}

export const config = {
  anthropicKey: process.env.ANTHROPIC_API_KEY
}
