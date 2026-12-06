import { COACH_ID, COACH_ROW } from '@powercoach/util-fixture'
import Fastify from 'fastify'

import { type Coach } from '@/types'

import { REQUEST_COACH, setRequestCoach, withCoach } from './withCoach'

describe('withCoach', () => {
  it('passes the coach and the query declared by the route to the handler', async ({
    onTestFinished
  }) => {
    const app = Fastify()
    onTestFinished(() => app.close())
    const coach = { ...COACH_ROW, id: COACH_ID }
    app.decorateRequest(REQUEST_COACH)
    app.addHook('preHandler', async (request) => {
      setRequestCoach(request, coach)
    })

    app.get<{ Querystring: { organizationId?: string } }>(
      '/',
      withCoach((context) => {
        expectTypeOf(context.coach).toEqualTypeOf<Coach>()
        expectTypeOf(context.query).toEqualTypeOf<{ organizationId?: string }>()
        expectTypeOf(context).not.toHaveProperty('getDecorator')
        expectTypeOf(context).not.toHaveProperty('pouet')
        expectTypeOf(context.query).not.toHaveProperty('pouet')
        return { coachId: context.coach.id, organizationId: context.query.organizationId }
      })
    )

    expectTypeOf(setRequestCoach).parameter(1).toEqualTypeOf<Coach>()
    expectTypeOf<string>().not.toMatchTypeOf<Parameters<typeof setRequestCoach>[1]>()
    const response = await app.inject('/?organizationId=42')
    expect(response.statusCode).toBe(200)
    expect(response.json()).toStrictEqual({ coachId: COACH_ID, organizationId: '42' })
  })
})
