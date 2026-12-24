import { apiSlice as api } from "@/lib/rtk/api/apiSlice";
const injectedRtkApi = api.injectEndpoints({
  endpoints: (build) => ({
    v1ExercisesCodeGet: build.query<
      V1ExercisesCodeGetApiResponse,
      V1ExercisesCodeGetApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/exercises/code`,
        params: {
          title: queryArg.title,
        },
      }),
    }),
    v1ReferencesGet: build.query<
      V1ReferencesGetApiResponse,
      V1ReferencesGetApiArg
    >({
      query: () => ({ url: `/v1/references/` }),
    }),
    v1CoachRosterGet: build.query<
      V1CoachRosterGetApiResponse,
      V1CoachRosterGetApiArg
    >({
      query: (queryArg) => ({
        url: `/v1/coach/roster`,
        params: {
          organizationId: queryArg.organizationId,
        },
      }),
    }),
    v1CoachSettingsGet: build.query<
      V1CoachSettingsGetApiResponse,
      V1CoachSettingsGetApiArg
    >({
      query: () => ({ url: `/v1/coach/settings` }),
    }),
    v1HealthGet: build.query<V1HealthGetApiResponse, V1HealthGetApiArg>({
      query: () => ({ url: `/v1/health/` }),
    }),
  }),
  overrideExisting: false,
});
export { injectedRtkApi as apiSlice };
export type V1ExercisesCodeGetApiResponse = /** status 200 Default Response */ {
  code: string;
  exercise: Exercise | null;
};
export type V1ExercisesCodeGetApiArg = {
  title: string;
};
export type V1ReferencesGetApiResponse = /** status 200 Default Response */ {
  disciplineMovements: DisciplineMovement[];
  disciplines: Discipline[];
  exerciseMuscles: ExerciseMuscle[];
  exerciseRelationships: ExerciseRelationship[];
  exerciseRoles: ExerciseRole[];
  exercises: Exercise[];
  loadingTypes: LoadingType[];
  muscleRoles: MuscleRole[];
  muscles: Muscle[];
  patterns: Pattern[];
};
export type V1ReferencesGetApiArg = void;
export type V1CoachRosterGetApiResponse = /** status 200 Default Response */ {
  athletes: Athlete[];
  coach: Coach;
  organizations: Organization[];
};
export type V1CoachRosterGetApiArg = {
  organizationId?: string;
};
export type V1CoachSettingsGetApiResponse = /** status 200 Default Response */ {
  defaultOrganizationId: number;
};
export type V1CoachSettingsGetApiArg = void;
export type V1HealthGetApiResponse = /** status 200 Default Response */ {
  database: boolean;
  live: boolean;
  ready: boolean;
  uptime: number;
};
export type V1HealthGetApiArg = void;
export type Exercise = {
  archivedAt: string | null;
  bodyweightCoefficient: number | null;
  code: string;
  descriptionMarkdown: string | null;
  id: number;
  imageUrl: string | null;
  isSystem: boolean;
  isUnilateral: boolean;
  loadingTypeId: number | null;
  patternId: number | null;
  publicationStatus: "draft" | "published";
  shortInstructionsMarkdown: string | null;
  subtitle: string | null;
  title: string;
  videoUrl: string | null;
  createdAt: string;
  updatedAt: string;
};
export type DisciplineMovement = {
  code: string;
  description: string;
  disciplineId: number;
  id: number;
  name: string;
  sortOrder: number;
};
export type Discipline = {
  code: string;
  description: string;
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
};
export type ExerciseMuscle = {
  exerciseId: number;
  muscleId: number;
  muscleRoleId: number;
  weightPercentage: number;
};
export type ExerciseRelationship = {
  defaultTransferCoefficient: number;
  disciplineId: number;
  id: number;
  roleId: number;
  sourceExerciseId: number;
  targetDisciplineMovementId: number;
  createdAt: string;
  updatedAt: string;
};
export type ExerciseRole = {
  code: string;
  description: string;
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
};
export type LoadingType = {
  code: string;
  description: string;
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
};
export type MuscleRole = {
  code: string;
  description: string;
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
};
export type Muscle = {
  chain: ("anterior" | "posterior") | null;
  code: string;
  commonName: string | null;
  description: string;
  id: number;
  name: string;
  parentMuscleId: number | null;
  createdAt: string;
  updatedAt: string;
};
export type Pattern = {
  code: string;
  description: string;
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
};
export type Athlete = {
  email: string;
  firstName: string;
  id: number;
  lastName: string;
  organizationId: number;
  slug: string;
};
export type Coach = {
  email: string;
  firstName: string;
  id: number;
  lastName: string;
};
export type Organization = {
  id: number;
  name: string;
};
export const {
  useV1ExercisesCodeGetQuery,
  useLazyV1ExercisesCodeGetQuery,
  useV1ReferencesGetQuery,
  useLazyV1ReferencesGetQuery,
  useV1CoachRosterGetQuery,
  useLazyV1CoachRosterGetQuery,
  useV1CoachSettingsGetQuery,
  useLazyV1CoachSettingsGetQuery,
  useV1HealthGetQuery,
  useLazyV1HealthGetQuery,
} = injectedRtkApi;
