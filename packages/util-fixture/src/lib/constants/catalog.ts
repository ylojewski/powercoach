export const LOW_BAR_SQUAT = {
  archivedAt: null,
  code: 'low_bar_squat',
  isSystem: true,
  isUnilateral: false,
  publicationStatus: 'published',
  title: 'Low bar squat'
} as const

export const LOW_BAR_SQUAT_ROW = {
  ...LOW_BAR_SQUAT,
  bodyweightCoefficient: null,
  createdAt: '2024-01-01T00:00:00.000Z',
  descriptionMarkdown: null,
  id: 1,
  imageUrl: null,
  loadingTypeId: 1,
  patternId: 1,
  shortInstructionsMarkdown: null,
  subtitle: null,
  updatedAt: '2024-01-01T00:00:00.000Z',
  videoUrl: null
} as const

export const REFERENCE_COLLECTIONS = [
  'disciplines',
  'disciplineMovements',
  'exerciseMuscles',
  'exerciseRelationships',
  'exerciseRoles',
  'exercises',
  'loadingTypes',
  'muscleRoles',
  'muscles',
  'patterns'
] as const
