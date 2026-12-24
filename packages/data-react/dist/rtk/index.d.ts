declare const injectedRtkApi: import("@reduxjs/toolkit/query").Api<import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, {
  v1ExercisesCodeGet: import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>;
  v1ReferencesGet: import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>;
  v1CoachRosterGet: import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>;
  v1CoachSettingsGet: import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>;
  v1HealthGet: import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>;
}, "api", never, typeof import("@reduxjs/toolkit/query").coreModuleName | typeof import("@reduxjs/toolkit/query/react").reactHooksModuleName>;
export type V1ExercisesCodeGetApiResponse = {
  code: string;
  exercise: Exercise | null;
};
export type V1ExercisesCodeGetApiArg = {
  title: string;
};
export type V1ReferencesGetApiResponse = {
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
export type V1CoachRosterGetApiResponse = {
  athletes: Athlete[];
  coach: Coach;
  organizations: Organization[];
};
export type V1CoachRosterGetApiArg = {
  organizationId?: string;
};
export type V1CoachSettingsGetApiResponse = {
  defaultOrganizationId: number;
};
export type V1CoachSettingsGetApiArg = void;
export type V1HealthGetApiResponse = {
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
export declare const useV1ExercisesCodeGetQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: true;
  error: undefined;
} & {
  data: V1ExercisesCodeGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: false;
  error: undefined;
} & {
  data: V1ExercisesCodeGetApiResponse;
  currentData: V1ExercisesCodeGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(arg: V1ExercisesCodeGetApiArg | typeof import("@reduxjs/toolkit/query").skipToken, options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
  skip?: boolean;
  refetchOnMountOrArgChange?: boolean | number;
} & {
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1ExercisesCodeGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1ExercisesCodeGetApiResponse;
    currentData: V1ExercisesCodeGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}) | undefined) => [R][R extends any ? 0 : never] & {
  refetch: () => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>>;
}, useLazyV1ExercisesCodeGetQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: true;
  error: undefined;
} & {
  data: V1ExercisesCodeGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: false;
  error: undefined;
} & {
  data: V1ExercisesCodeGetApiResponse;
  currentData: V1ExercisesCodeGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
  currentData?: V1ExercisesCodeGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & Omit<{
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1ExercisesCodeGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1ExercisesCodeGetApiResponse;
    currentData: V1ExercisesCodeGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}, "skip">) | undefined) => [(arg: V1ExercisesCodeGetApiArg, preferCacheValue?: boolean) => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ExercisesCodeGetApiResponse, "api", unknown>>, [R][R extends any ? 0 : never] & {
  reset: () => void;
}, {
  lastArg: V1ExercisesCodeGetApiArg;
}], useV1ReferencesGetQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: true;
  error: undefined;
} & {
  data: V1ReferencesGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: false;
  error: undefined;
} & {
  data: V1ReferencesGetApiResponse;
  currentData: V1ReferencesGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(arg: void | typeof import("@reduxjs/toolkit/query").skipToken, options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
  skip?: boolean;
  refetchOnMountOrArgChange?: boolean | number;
} & {
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1ReferencesGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1ReferencesGetApiResponse;
    currentData: V1ReferencesGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}) | undefined) => [R][R extends any ? 0 : never] & {
  refetch: () => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>>;
}, useLazyV1ReferencesGetQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: true;
  error: undefined;
} & {
  data: V1ReferencesGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: false;
  error: undefined;
} & {
  data: V1ReferencesGetApiResponse;
  currentData: V1ReferencesGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
  currentData?: V1ReferencesGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & Omit<{
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1ReferencesGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1ReferencesGetApiResponse;
    currentData: V1ReferencesGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}, "skip">) | undefined) => [(arg: void, preferCacheValue?: boolean) => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1ReferencesGetApiResponse, "api", unknown>>, [R][R extends any ? 0 : never] & {
  reset: () => void;
}, {
  lastArg: void;
}], useV1CoachRosterGetQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: true;
  error: undefined;
} & {
  data: V1CoachRosterGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: false;
  error: undefined;
} & {
  data: V1CoachRosterGetApiResponse;
  currentData: V1CoachRosterGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(arg: V1CoachRosterGetApiArg | typeof import("@reduxjs/toolkit/query").skipToken, options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
  skip?: boolean;
  refetchOnMountOrArgChange?: boolean | number;
} & {
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1CoachRosterGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1CoachRosterGetApiResponse;
    currentData: V1CoachRosterGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}) | undefined) => [R][R extends any ? 0 : never] & {
  refetch: () => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>>;
}, useLazyV1CoachRosterGetQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: true;
  error: undefined;
} & {
  data: V1CoachRosterGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: false;
  error: undefined;
} & {
  data: V1CoachRosterGetApiResponse;
  currentData: V1CoachRosterGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachRosterGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & Omit<{
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1CoachRosterGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1CoachRosterGetApiResponse;
    currentData: V1CoachRosterGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}, "skip">) | undefined) => [(arg: V1CoachRosterGetApiArg, preferCacheValue?: boolean) => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachRosterGetApiResponse, "api", unknown>>, [R][R extends any ? 0 : never] & {
  reset: () => void;
}, {
  lastArg: V1CoachRosterGetApiArg;
}], useV1CoachSettingsGetQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: true;
  error: undefined;
} & {
  data: V1CoachSettingsGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: false;
  error: undefined;
} & {
  data: V1CoachSettingsGetApiResponse;
  currentData: V1CoachSettingsGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(arg: void | typeof import("@reduxjs/toolkit/query").skipToken, options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
  skip?: boolean;
  refetchOnMountOrArgChange?: boolean | number;
} & {
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1CoachSettingsGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1CoachSettingsGetApiResponse;
    currentData: V1CoachSettingsGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}) | undefined) => [R][R extends any ? 0 : never] & {
  refetch: () => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>>;
}, useLazyV1CoachSettingsGetQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: true;
  error: undefined;
} & {
  data: V1CoachSettingsGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: false;
  error: undefined;
} & {
  data: V1CoachSettingsGetApiResponse;
  currentData: V1CoachSettingsGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
  currentData?: V1CoachSettingsGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & Omit<{
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1CoachSettingsGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1CoachSettingsGetApiResponse;
    currentData: V1CoachSettingsGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}, "skip">) | undefined) => [(arg: void, preferCacheValue?: boolean) => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1CoachSettingsGetApiResponse, "api", unknown>>, [R][R extends any ? 0 : never] & {
  reset: () => void;
}, {
  lastArg: void;
}], useV1HealthGetQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: true;
  error: undefined;
} & {
  data: V1HealthGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: false;
  error: undefined;
} & {
  data: V1HealthGetApiResponse;
  currentData: V1HealthGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(arg: void | typeof import("@reduxjs/toolkit/query").skipToken, options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
  skip?: boolean;
  refetchOnMountOrArgChange?: boolean | number;
} & {
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1HealthGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1HealthGetApiResponse;
    currentData: V1HealthGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}) | undefined) => [R][R extends any ? 0 : never] & {
  refetch: () => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>>;
}, useLazyV1HealthGetQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: true;
  error: undefined;
} & {
  data: V1HealthGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
  isSuccess: true;
  isFetching: false;
  error: undefined;
} & {
  data: V1HealthGetApiResponse;
  currentData: V1HealthGetApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
  currentData?: V1HealthGetApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & Omit<{
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1HealthGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1HealthGetApiResponse;
    currentData: V1HealthGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}, "skip">) | undefined) => [(arg: void, preferCacheValue?: boolean) => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, V1HealthGetApiResponse, "api", unknown>>, [R][R extends any ? 0 : never] & {
  reset: () => void;
}, {
  lastArg: void;
}];
export declare const usePendingV1CoachRosterGetQuery: (useQueryArg: V1CoachRosterGetApiArg | typeof import("@reduxjs/toolkit/query").skipToken, useQueryOptions?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
  skip?: boolean;
  refetchOnMountOrArgChange?: boolean | number;
} & {
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachRosterGetApiResponse, string>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachRosterGetApiResponse, string>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1CoachRosterGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachRosterGetApiResponse, string>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachRosterGetApiResponse, string>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1CoachRosterGetApiResponse;
    currentData: V1CoachRosterGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachRosterGetApiResponse, string>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachRosterGetApiResponse, string>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachRosterGetApiResponse, string>> & {
    currentData?: V1CoachRosterGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => Record<string, any>) | undefined;
}) | undefined) => import("@reduxjs/toolkit/query/react").TypedUseQueryHookResult<V1CoachRosterGetApiResponse, V1CoachRosterGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>>;
export declare const usePendingV1CoachSettingsGetQuery: (useQueryArg: void | typeof import("@reduxjs/toolkit/query").skipToken, useQueryOptions?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
  skip?: boolean;
  refetchOnMountOrArgChange?: boolean | number;
} & {
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachSettingsGetApiResponse, string>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachSettingsGetApiResponse, string>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1CoachSettingsGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachSettingsGetApiResponse, string>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachSettingsGetApiResponse, string>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1CoachSettingsGetApiResponse;
    currentData: V1CoachSettingsGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachSettingsGetApiResponse, string>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachSettingsGetApiResponse, string>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1CoachSettingsGetApiResponse, string>> & {
    currentData?: V1CoachSettingsGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => Record<string, any>) | undefined;
}) | undefined) => import("@reduxjs/toolkit/query/react").TypedUseQueryHookResult<V1CoachSettingsGetApiResponse, void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>>;
export declare const usePendingV1ExercisesCodeGetQuery: (useQueryArg: V1ExercisesCodeGetApiArg | typeof import("@reduxjs/toolkit/query").skipToken, useQueryOptions?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
  skip?: boolean;
  refetchOnMountOrArgChange?: boolean | number;
} & {
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ExercisesCodeGetApiResponse, string>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ExercisesCodeGetApiResponse, string>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1ExercisesCodeGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ExercisesCodeGetApiResponse, string>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ExercisesCodeGetApiResponse, string>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1ExercisesCodeGetApiResponse;
    currentData: V1ExercisesCodeGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ExercisesCodeGetApiResponse, string>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ExercisesCodeGetApiResponse, string>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ExercisesCodeGetApiResponse, string>> & {
    currentData?: V1ExercisesCodeGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => Record<string, any>) | undefined;
}) | undefined) => import("@reduxjs/toolkit/query/react").TypedUseQueryHookResult<V1ExercisesCodeGetApiResponse, V1ExercisesCodeGetApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>>;
export declare const usePendingV1HealthGetQuery: (useQueryArg: void | typeof import("@reduxjs/toolkit/query").skipToken, useQueryOptions?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
  skip?: boolean;
  refetchOnMountOrArgChange?: boolean | number;
} & {
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1HealthGetApiResponse, string>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1HealthGetApiResponse, string>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1HealthGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1HealthGetApiResponse, string>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1HealthGetApiResponse, string>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1HealthGetApiResponse;
    currentData: V1HealthGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1HealthGetApiResponse, string>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1HealthGetApiResponse, string>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1HealthGetApiResponse, string>> & {
    currentData?: V1HealthGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => Record<string, any>) | undefined;
}) | undefined) => import("@reduxjs/toolkit/query/react").TypedUseQueryHookResult<V1HealthGetApiResponse, void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>>;
export declare const usePendingV1ReferencesGetQuery: (useQueryArg: void | typeof import("@reduxjs/toolkit/query").skipToken, useQueryOptions?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
  skip?: boolean;
  refetchOnMountOrArgChange?: boolean | number;
} & {
  skip?: boolean;
  selectFromResult?: ((state: import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
    status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
    originalArgs?: undefined | undefined;
    data?: undefined | undefined;
    error?: undefined | undefined;
    requestId?: undefined | undefined;
    endpointName?: string | undefined;
    startedTimeStamp?: undefined | undefined;
    fulfilledTimeStamp?: undefined | undefined;
  } & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ReferencesGetApiResponse, string>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ReferencesGetApiResponse, string>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: true;
    error: undefined;
  } & {
    data: V1ReferencesGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ReferencesGetApiResponse, string>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ReferencesGetApiResponse, string>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "error" | "fulfilledTimeStamp" | "currentData" | "isFetching" | "isSuccess"> & {
    isSuccess: true;
    isFetching: false;
    error: undefined;
  } & {
    data: V1ReferencesGetApiResponse;
    currentData: V1ReferencesGetApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ReferencesGetApiResponse, string>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ReferencesGetApiResponse, string>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, V1ReferencesGetApiResponse, string>> & {
    currentData?: V1ReferencesGetApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => Record<string, any>) | undefined;
}) | undefined) => import("@reduxjs/toolkit/query/react").TypedUseQueryHookResult<V1ReferencesGetApiResponse, void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>>;
export { injectedRtkApi as apiSlice };