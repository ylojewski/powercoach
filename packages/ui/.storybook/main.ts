import { type StorybookConfig } from '@storybook/react-vite'
import tailwindcss from '@tailwindcss/vite'
import { mergeConfig } from 'vite'

const storybookHost = process.env.POWERCOACH_STORYBOOK_HOST

const config: StorybookConfig = {
  core: {
    allowedHosts: storybookHost ? ['localhost', storybookHost] : ['localhost']
  },
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  viteFinal: async (viteConfig) =>
    mergeConfig(viteConfig, {
      plugins: [tailwindcss()],
      server: {
        watch: {
          ignored: ['**/coverage/**']
        }
      }
    })
}

export default config
