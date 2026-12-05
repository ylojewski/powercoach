import { buildConfig } from '@powercoach/config/vite'
import tailwindcss from '@tailwindcss/vite'

export default buildConfig(import.meta.url, {
  api: true,
  exclude: ['src/**/types/**'],
  include: ['scripts'],
  ngrok: 'd111-2a01-cb18-8684-bb00-b9d4-3d44-8994-48a0',
  plugins: [tailwindcss()],
  setup: true
})
