import { type FastifyInstance } from 'fastify'

import { type Repository } from '@/types'

import {
  type ExerciseCodeQuerystring,
  type ExerciseCodeResponse,
  exerciseCodeQuerystringSchema,
  exerciseCodeResponseSchema
} from './schemas'
import { getExerciseCode } from './service'

export function registerExercisesRoutes(app: FastifyInstance, tag: string, repository: Repository) {
  app.route<{ Querystring: ExerciseCodeQuerystring; Reply: ExerciseCodeResponse }>({
    handler: (request) => getExerciseCode(repository, request.query.title),
    method: 'GET',
    schema: {
      querystring: exerciseCodeQuerystringSchema,
      response: { 200: exerciseCodeResponseSchema },
      tags: [tag]
    },
    url: '/code'
  })
}
