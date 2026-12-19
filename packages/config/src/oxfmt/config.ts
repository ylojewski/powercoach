import { type Oxfmtrc } from 'oxfmt'

const tailwindFunctions = ['clsx', 'cn', 'cva', 'twMerge']

export const config: Oxfmtrc = {
  arrowParens: 'always',
  associations: [{ files: ['**/*.svg'], language: 'html' }],
  ignorePatterns: [
    '**/package.json',
    '**/dist/**',
    '/.agents/**',
    '/AGENTS.md',
    '/README.md',
    '/apps/api/deploy/**',
    '/apps/manager/vercel.template.json',
    '/docs/**',
    '/packages/data/*/src/**/*.generated.ts',
    '/packages/ui/@'
  ],
  overrides: [
    {
      files: ['apps/manager/**'],
      options: {
        sortTailwindcss: {
          functions: tailwindFunctions,
          stylesheet: './apps/manager/src/styles/globals.css'
        }
      }
    },
    {
      files: ['packages/ui/**'],
      options: {
        sortTailwindcss: {
          functions: tailwindFunctions,
          stylesheet: './packages/ui/src/coss/styles/globals.css'
        }
      }
    }
  ],
  printWidth: 100,
  semi: false,
  singleQuote: true,
  sortImports: {
    groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index'], 'unknown'],
    ignoreCase: true,
    internalPattern: ['@/'],
    sortSideEffects: false
  },
  sortTailwindcss: { functions: tailwindFunctions },
  tabWidth: 2,
  trailingComma: 'none'
}
