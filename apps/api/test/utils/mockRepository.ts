import { drizzle } from 'drizzle-orm/node-postgres'

import { createRepository } from '@/app'

export function mockRepository() {
  return vi.mockObject(createRepository(drizzle.mock()))
}
