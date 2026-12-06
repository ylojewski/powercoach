import { LOW_BAR_SQUAT_ROW } from '@powercoach/util-fixture'

import { mockRepository } from '@/test/utils'

import { type ExerciseCodeResponse } from './schemas'
import { getExerciseCode } from './service'

describe('getExerciseCode', () => {
  const repository = mockRepository()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns the generated code and matching exercise when one is found', async () => {
    repository.findExerciseByCode.mockResolvedValueOnce(LOW_BAR_SQUAT_ROW)

    const result = await getExerciseCode(repository, LOW_BAR_SQUAT_ROW.title)

    expect(repository.findExerciseByCode).toHaveBeenCalledExactlyOnceWith(LOW_BAR_SQUAT_ROW.code)
    expect(result).toStrictEqual<ExerciseCodeResponse>({
      code: LOW_BAR_SQUAT_ROW.code,
      exercise: LOW_BAR_SQUAT_ROW
    })
  })

  it('returns the generated code and null exercise when no match is found', async () => {
    repository.findExerciseByCode.mockResolvedValueOnce(null)

    const result = await getExerciseCode(repository, LOW_BAR_SQUAT_ROW.title)

    expect(repository.findExerciseByCode).toHaveBeenCalledExactlyOnceWith(LOW_BAR_SQUAT_ROW.code)
    expect(result).toStrictEqual<ExerciseCodeResponse>({
      code: LOW_BAR_SQUAT_ROW.code,
      exercise: null
    })
  })

  it('returns an empty code and null exercise when the title produces no code', async () => {
    const result = await getExerciseCode(repository, '--')

    expect(repository.findExerciseByCode).not.toHaveBeenCalled()
    expect(result).toStrictEqual<ExerciseCodeResponse>({ code: '', exercise: null })
  })
})
