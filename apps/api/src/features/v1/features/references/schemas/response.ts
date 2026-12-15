import { Type, type Static } from '@sinclair/typebox'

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
    disciplineMovements: Type.Array(Type.Ref(disciplineMovementSchema)),
    disciplines: Type.Array(Type.Ref(disciplineSchema)),
    exerciseMuscles: Type.Array(Type.Ref(exerciseMuscleSchema)),
    exerciseRelationships: Type.Array(Type.Ref(exerciseRelationshipSchema)),
    exerciseRoles: Type.Array(Type.Ref(exerciseRoleSchema)),
    exercises: Type.Array(Type.Ref(exerciseSchema)),
    loadingTypes: Type.Array(Type.Ref(loadingTypeSchema)),
    muscleRoles: Type.Array(Type.Ref(muscleRoleSchema)),
    muscles: Type.Array(Type.Ref(muscleSchema)),
    patterns: Type.Array(Type.Ref(patternSchema))
  },
  {
    $id: REFERENCES_RESPONSE_SCHEMA_ID,
    additionalProperties: false
  }
)

export type ReferencesResponse = Static<typeof referencesResponseSchema>
