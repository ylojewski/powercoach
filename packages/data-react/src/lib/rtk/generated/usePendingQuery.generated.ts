import { useV1CoachRosterGetQuery, useV1CoachSettingsGetQuery, useV1ExercisesCodeGetQuery, useV1HealthGetQuery, useV1ReferencesGetQuery } from '@/lib/rtk/generated/endpoints.generated'
import { usePendingQuery } from '@/lib/rtk/hooks/usePendingQuery'

export const usePendingV1CoachRosterGetQuery = usePendingQuery(useV1CoachRosterGetQuery)
export const usePendingV1CoachSettingsGetQuery = usePendingQuery(useV1CoachSettingsGetQuery)
export const usePendingV1ExercisesCodeGetQuery = usePendingQuery(useV1ExercisesCodeGetQuery)
export const usePendingV1HealthGetQuery = usePendingQuery(useV1HealthGetQuery)
export const usePendingV1ReferencesGetQuery = usePendingQuery(useV1ReferencesGetQuery)
