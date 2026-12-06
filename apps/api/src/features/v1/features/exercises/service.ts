import { type Repository } from '@/types'

import { getExerciseCodeFromTitle } from './utils'

export async function getExerciseCode(repository: Repository, title: string) {
  const code = getExerciseCodeFromTitle(title)
  const exercise = code ? await repository.findExerciseByCode(code) : null

  return { code, exercise }
}
