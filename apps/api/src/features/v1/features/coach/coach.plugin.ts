import fastifyPlugin from 'fastify-plugin'

import { REQUEST_COACH, setRequestCoach } from '@/core'
import { ApplicationError } from '@/core/errors'
import { type Repository } from '@/types'

const DEFAULT_EMAIL = 'astra.quill@example.test'

export const coachPlugin = fastifyPlugin<{ repository: Repository }>(
  async (app, { repository }) => {
    app.decorateRequest(REQUEST_COACH)
    app.addHook('preHandler', async (request) => {
      const coach = await repository.findCoachByEmail(DEFAULT_EMAIL)
      if (!coach) throw new ApplicationError('Default coach is not configured', 500)
      setRequestCoach(request, coach)
    })
  },
  { name: 'powercoach.coach.plugin' }
)
