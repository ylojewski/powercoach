import { Type, type Static } from '@sinclair/typebox'

import { ref } from '@/core/schemas'
import { exerciseSchema } from '@/features/v1/schemas'

import { disciplineSchema } from './discipline'
import { disciplineMovementSchema } from './disciplineMovement'
import { exerciseMuscleSchema } from './exerciseMuscle'
import { exerciseRelationshipSchema } from './exerciseRelationship'
import { exerciseRoleSchema } from './exerciseRole'
import { loadingTypeSchema } from './loadingType'
import { muscleSchema } from './muscle'
import { muscleRoleSchema } from './muscleRole'
import { patternSchema } from './pattern'

export const REFERENCES_RESPONSE_SCHEMA_ID = 'ReferencesResponse' as const

export const referencesResponseSchema = Type.Object(
  {
    disciplineMovements: Type.Array(ref(disciplineMovementSchema)),
    disciplines: Type.Array(ref(disciplineSchema)),
    exerciseMuscles: Type.Array(ref(exerciseMuscleSchema)),
    exerciseRelationships: Type.Array(ref(exerciseRelationshipSchema)),
    exerciseRoles: Type.Array(ref(exerciseRoleSchema)),
    exercises: Type.Array(ref(exerciseSchema)),
    loadingTypes: Type.Array(ref(loadingTypeSchema)),
    muscleRoles: Type.Array(ref(muscleRoleSchema)),
    muscles: Type.Array(ref(muscleSchema)),
    patterns: Type.Array(ref(patternSchema))
  },
  {
    $id: REFERENCES_RESPONSE_SCHEMA_ID,
    additionalProperties: false
  }
)

export type ReferencesResponse = Static<typeof referencesResponseSchema>
