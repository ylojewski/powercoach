import { type Repository } from '@/types'

export function getReferences(repository: Repository) {
  return repository.loadAllReferences()
}
