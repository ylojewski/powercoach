// Keep existing migration suffixes intact. New entries use a unique camelCase name.
export const targets = [
  'create_metadata',
  'create_roster',
  'add_organization_membership',
  'create_exercise_catalog',
  'seed_exercise_catalog',
  'add_athlete_slug'
] as const

export type DatabaseTarget = (typeof targets)[number]
