import { readFileSync } from 'node:fs'

import * as client from './endpoints.generated'

interface EndpointHooks {
  useLazyQuery?: unknown
  useMutation?: unknown
  useQuery?: unknown
}

function readOperations() {
  const file = new URL(import.meta.resolve('@powercoach/api/openapi.json'))
  const document = JSON.parse(readFileSync(file, 'utf8')) as {
    paths: Record<string, Record<string, { operationId: string }>>
  }
  return Object.values(document.paths).flatMap((path) =>
    Object.entries(path)
      .filter(([method]) => /^(get|put|post|delete|options|head|patch|trace)$/.test(method))
      .map(([method, { operationId }]) => ({ method, operationId }))
  )
}

describe('generated endpoints', () => {
  const operations = readOperations()

  it('exposes exactly the operations in the exported OpenAPI document', () => {
    const expected = operations.map(({ operationId }) => operationId)
    expect(Object.keys(client.apiSlice.endpoints).sort()).toEqual(expected.sort())
  })

  it('exports the native hooks of each query and mutation', () => {
    const endpoints: Record<string, EndpointHooks> = client.apiSlice.endpoints
    const hooks: Record<string, unknown> = client
    for (const { method, operationId } of operations) {
      const endpoint = endpoints[operationId]
      assert.isDefined(endpoint)
      const name = operationId.charAt(0).toUpperCase() + operationId.slice(1)
      if (method === 'get') {
        expect(endpoint.useQuery).toBeTypeOf('function')
        expect(endpoint.useLazyQuery).toBeTypeOf('function')
        expect(hooks[`use${name}Query`]).toBe(endpoint.useQuery)
        expect(hooks[`useLazy${name}Query`]).toBe(endpoint.useLazyQuery)
      } else {
        expect(endpoint.useMutation).toBeTypeOf('function')
        expect(hooks[`use${name}Mutation`]).toBe(endpoint.useMutation)
      }
    }
  })
})
