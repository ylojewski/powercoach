import { disciplineSchema } from './discipline'
import { disciplineMovementSchema } from './disciplineMovement'
import { exerciseMuscleSchema } from './exerciseMuscle'
import { exerciseRelationshipSchema } from './exerciseRelationship'
import { exerciseRoleSchema } from './exerciseRole'
import { loadingTypeSchema } from './loadingType'
import { muscleSchema } from './muscle'
import { muscleRoleSchema } from './muscleRole'
import { patternSchema } from './pattern'
import { referencesResponseSchema } from './response'

export * from './discipline'
export * from './disciplineMovement'
export * from './exerciseMuscle'
export * from './exerciseRelationship'
export * from './exerciseRole'
export * from './loadingType'
export * from './muscle'
export * from './muscleRole'
export * from './pattern'
export * from './response'

export const referenceSchemas = [
  disciplineSchema,
  disciplineMovementSchema,
  exerciseMuscleSchema,
  exerciseRelationshipSchema,
  exerciseRoleSchema,
  loadingTypeSchema,
  muscleRoleSchema,
  muscleSchema,
  patternSchema,
  referencesResponseSchema
] as const
