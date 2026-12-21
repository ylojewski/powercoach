import { buildConfig } from '@powercoach/config/vite'
import tailwindcss from '@tailwindcss/vite'

export default buildConfig(import.meta.url, {
  api: true,
  exclude: ['src/**/types/**'],
  include: ['scripts'],
  plugins: [tailwindcss()],
  setup: true
})
