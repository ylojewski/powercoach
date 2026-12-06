import { mkdirSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { generateEndpoints } from '@rtk-query/codegen-openapi'
import { tsImport } from 'tsx/esm/api'

interface GeneratedClient {
  apiSlice: { endpoints: Record<string, object> }
  [key: string]: unknown
}

function renderPendingQueries(client: GeneratedClient): string {
  const queries = new Set(
    Object.values(client.apiSlice.endpoints).flatMap((endpoint) =>
      'useQuery' in endpoint ? [endpoint.useQuery] : []
    )
  )
  const hooks = Object.keys(client)
    .filter((name) => queries.has(client[name]))
    .sort()
  if (!hooks.length) return 'export {}\n'

  return [
    `import { ${hooks.join(', ')} } from './endpoints.generated'`,
    "import { usePendingQuery } from '../hooks/usePendingQuery'",
    '',
    ...hooks.map((hook) => `export const usePending${hook.slice(3)} = usePendingQuery(${hook})`),
    ''
  ].join('\n')
}

const reactDirectory = fileURLToPath(new URL('../../src/lib/react/', import.meta.url))
const schemaFile = fileURLToPath(import.meta.resolve('@powercoach/api/openapi.json'))
const outputDirectory = join(reactDirectory, 'generated')
const endpointsFile = join(outputDirectory, 'endpoints.generated.ts')
mkdirSync(outputDirectory, { recursive: true })
await generateEndpoints({
  apiFile: `./${relative(process.cwd(), join(reactDirectory, 'api/apiSlice.ts'))}`,
  apiImport: 'apiSlice',
  exportName: 'apiSlice',
  hooks: { lazyQueries: true, mutations: true, queries: true },
  outputFile: endpointsFile,
  schemaFile
})

const client: GeneratedClient = await tsImport(pathToFileURL(endpointsFile).href, import.meta.url)
writeFileSync(join(outputDirectory, 'usePendingQuery.generated.ts'), renderPendingQueries(client))
