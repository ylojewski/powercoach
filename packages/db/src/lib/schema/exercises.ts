import { sql } from 'drizzle-orm'
import { boolean, check, index, integer, pgTable, real, serial, text } from 'drizzle-orm/pg-core'

import { enumValues, rangeCheck } from '@/utils'

import { loadingTypes } from './loadingTypes'
import { patterns } from './patterns'
import { archivedAt, timestamps } from './timestamps'

export enum ExercisePublicationStatus {
  Draft = 'draft',
  Published = 'published'
}

const EXERCISE_PUBLICATION_STATUSES = enumValues(ExercisePublicationStatus)

export const exercises = pgTable(
  'exercises',
  {
    archivedAt,
    bodyweightCoefficient: real('bodyweight_coefficient'),
    code: text('code').notNull().unique(),
    descriptionMarkdown: text('description_markdown'),
    id: serial('id').primaryKey(),
    imageUrl: text('image_url'),
    isSystem: boolean('is_system').notNull().default(false),
    isUnilateral: boolean('is_unilateral').notNull().default(false),
    loadingTypeId: integer('loading_type_id').references(() => loadingTypes.id),
    patternId: integer('pattern_id').references(() => patterns.id),
    publicationStatus: text('publication_status', { enum: EXERCISE_PUBLICATION_STATUSES })
      .notNull()
      .default(ExercisePublicationStatus.Draft),
    shortInstructionsMarkdown: text('short_instructions_markdown'),
    subtitle: text('subtitle'),
    title: text('title').notNull(),
    videoUrl: text('video_url'),
    ...timestamps
  },
  (table) => [
    rangeCheck('exercises_bodyweight_coefficient_range_check', table.bodyweightCoefficient, {
      maximum: 1,
      minimum: 0
    }),
    check(
      'exercises_publication_status_check',
      sql`${table.publicationStatus} IN ${EXERCISE_PUBLICATION_STATUSES}`.inlineParams()
    ),
    index('exercises_archived_at_idx').on(table.archivedAt),
    index('exercises_loading_type_id_idx').on(table.loadingTypeId),
    index('exercises_pattern_id_idx').on(table.patternId),
    index('exercises_publication_status_idx').on(table.publicationStatus)
  ]
)
