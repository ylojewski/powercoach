import { config } from '@powercoach/config/tsdown'

import packageJson from './package.json' with { type: 'json' }

export default {
  ...config,
  define: {
    'process.env.npm_package_version': JSON.stringify(packageJson.version)
  },
  dts: false,
  outputOptions: { keepNames: true }
} satisfies typeof config
