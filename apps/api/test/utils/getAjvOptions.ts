import { type Options } from '@fastify/ajv-compiler'

import { type AppFastifyInstance } from '@/app'

export function getAjvOptions(app: AppFastifyInstance): Options | undefined {
  const symbols = Object.getOwnPropertySymbols(app)
  const optionsSymbol = symbols.find((symbol) => symbol.toString() === 'Symbol(fastify.options)')

  if (optionsSymbol) {
    // @ts-expect-error Symbol(fastify.options) exists on fastify@5.6.1
    return app[optionsSymbol].ajv.customOptions
  }
}
