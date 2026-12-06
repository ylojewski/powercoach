import { STATUS_CODES } from 'node:http'

import { definePlugin } from '@/core'
import { ApplicationError } from '@/core/errors'

function getHttpErrorLabel(statusCode: number): string {
  return STATUS_CODES[statusCode] ?? 'Error'
}

export const errorPlugin = definePlugin({
  namespace: 'error',
  setup(app) {
    app.setErrorHandler((error, _request, reply) => {
      if (error instanceof ApplicationError) {
        return reply.status(error.statusCode).send({
          error: getHttpErrorLabel(error.statusCode),
          message: error.message,
          statusCode: error.statusCode
        })
      }

      return reply.send(error)
    })
  }
})
