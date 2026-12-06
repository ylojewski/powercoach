import { type FastifyInstance } from 'fastify'

import { type Repository } from '@/types'

import {
  type ExerciseCodeQuerystring,
  type ExerciseCodeResponse,
  exerciseCodeQuerystringSchema,
  exerciseCodeResponseSchema
} from './schemas'
import { getExerciseCode } from './service'

export function registerExercisesRoutes(app: FastifyInstance, repository: Repository) {
  app.route<{ Querystring: ExerciseCodeQuerystring; Reply: ExerciseCodeResponse }>({
    handler: (request) => getExerciseCode(repository, request.query.title),
    method: 'GET',
    schema: {
      querystring: exerciseCodeQuerystringSchema,
      response: { 200: exerciseCodeResponseSchema }
    },
    url: '/code'
  })
}
