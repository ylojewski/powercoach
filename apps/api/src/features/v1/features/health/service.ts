import { type Repository } from '@/types'

export async function getHealthStatus(repository: Repository) {
  return {
    database: await repository.isDatabaseOk(),
    live: true,
    ready: true,
    uptime: process.uptime()
  }
}
