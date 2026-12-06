import swagger, { type SwaggerTransformObject } from '@fastify/swagger'

import { definePlugin } from '@/core'

const httpMethods = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'] as const
type PathItem = Partial<Record<(typeof httpMethods)[number], { operationId?: string }>>

function operationId(path: string, method: string): string {
  const words = path
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)

  return [...words, method]
    .map((word, index) => (index === 0 ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join('')
}

const withOperationIds: SwaggerTransformObject = (document) => {
  const spec = 'openapiObject' in document ? document.openapiObject : document.swaggerObject
  const sources = new Map<string, string>()
  const paths: Record<string, PathItem | undefined> = spec.paths ?? {}

  for (const [path, item] of Object.entries(paths)) {
    for (const method of httpMethods) {
      const operation = item?.[method]
      if (!operation) continue

      const id = operationId(path, method)
      const source = `${method.toUpperCase()} ${path}`
      const previous = sources.get(id)
      if (previous) {
        throw new Error(`OpenAPI operationId collision "${id}": ${previous} and ${source}`)
      }

      sources.set(id, source)
      operation.operationId = id
    }
  }

  return spec
}

const version = process.env.npm_package_version

if (!version) {
  throw new Error('Missing process.env.npm_package_version')
}

export const swaggerPlugin = definePlugin({
  namespace: 'swagger',
  async setup(app) {
    const tags: { description: string; name: string }[] = []
    app.addHook('onRegister', function collectFeatureTags(_scope, { powercoachFeature: feature }) {
      if (
        feature?.description !== undefined &&
        !tags.some((tag) => tag.name === feature.namespace)
      ) {
        tags.push({ description: feature.description, name: feature.namespace })
      }
    })
    await app.register(swagger, {
      openapi: {
        info: {
          title: 'Powercoach API',
          version
        },
        tags
      },
      transformObject: withOperationIds
    })
  }
})
