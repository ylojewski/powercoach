import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import process from 'node:process'

import { generateEndpoints } from '@rtk-query/codegen-openapi'

const OPENAPI_FILE = '@powercoach/api/openapi.json'
const API_FILE = 'src/core/react/api/generated/index.generated.ts'
const PENDING_QUERIES_FILE = 'src/core/react/hooks/usePendingQuery.generated.ts'

function resolveOpenApi(): string {
  try {
    return createRequire(import.meta.url).resolve(OPENAPI_FILE)
  } catch (error) {
    throw new Error(`Missing ${OPENAPI_FILE}. Run pnpm build from the repository root.`, {
      cause: error
    })
  }
}

function generatePendingQueriesContent(content: string): string | undefined {
  const match = content.matchAll(/\buse(?!Lazy)[A-Z]\w+Query\b/g)
  const hooks = Array.from(match, ([hook]) => hook)

  if (!hooks.length) return

  const importHookString = `import { usePendingQuery } from './usePendingQuery'`
  const importApiHooksString = `import { ${hooks.join(', ')} } from '../api'`

  const pendingQueriesHooks = hooks.map((hook) => {
    return `export const usePending${hook.replace('use', '')} = usePendingQuery(${hook})`
  })

  return [[importHookString, importApiHooksString].join('\n'), pendingQueriesHooks.join('\n')].join(
    '\n\n'
  )
}

const schemaFile = resolveOpenApi()
const root = resolve(import.meta.dirname, '../..')
const outputFile = resolve(root, API_FILE)
const pendingQueriesFile = resolve(root, PENDING_QUERIES_FILE)
mkdirSync(dirname(outputFile), { recursive: true })

await generateEndpoints({
  apiFile: './src/core/react/api/apiSlice.ts',
  apiImport: 'apiSlice',
  exportName: 'apiSlice',
  hooks: { lazyQueries: true, mutations: true, queries: true },
  outputFile,
  schemaFile
})

const pendingQueries = generatePendingQueriesContent(readFileSync(outputFile, 'utf8'))
const entryExports = ["export * from './api'"]

if (pendingQueries) {
  writeFileSync(pendingQueriesFile, pendingQueries, 'utf8')
  entryExports.push("export * from './hooks/usePendingQuery.generated'")
} else {
  rmSync(pendingQueriesFile, { force: true })
}

writeFileSync(
  resolve(root, 'src/core/react/index.generated.ts'),
  entryExports.join('\n') + '\n',
  'utf8'
)

if (!process.argv.includes('--quiet')) {
  console.info(`✅ ${API_FILE}`)
  if (pendingQueries) console.info(`✅ ${PENDING_QUERIES_FILE}`)
}
