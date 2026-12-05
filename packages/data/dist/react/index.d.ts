declare const injectedRtkApi: import("@reduxjs/toolkit/query").Api<import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, {
  getExerciseCode: import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>;
  getReferences: import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>;
  getCurrentRoster: import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>;
  getCurrentSettings: import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>;
  getHealthStatus: import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>;
}, "api", never, typeof import("@reduxjs/toolkit/query").coreModuleName | typeof import("@reduxjs/toolkit/query/react").reactHooksModuleName>;
export type GetExerciseCodeApiResponse = {
  code: string;
  exercise: Exercise | null;
};
export type GetExerciseCodeApiArg = {
  title: string;
};
export type GetReferencesApiResponse = {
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
export type GetReferencesApiArg = void;
export type GetCurrentRosterApiResponse = {
  athletes: Athlete[];
  coach: Coach;
  organizations: Organization[];
};
export type GetCurrentRosterApiArg = {
  organizationId?: string;
};
export type GetCurrentSettingsApiResponse = {
  defaultOrganizationId: number;
};
export type GetCurrentSettingsApiArg = void;
export type GetHealthStatusApiResponse = {
  database: boolean;
  live: boolean;
  ready: boolean;
  uptime: number;
};
export type GetHealthStatusApiArg = void;
export type Exercise = {
  archivedAt: string | null;
  bodyweightCoefficient: number | null;
  code: string;
  createdAt: string;
  descriptionMarkdown: string | null;
  id: number;
  imageUrl: string | null;
  isSystem: boolean;
  isUnilateral: boolean;
  loadingTypeId: number | null;
  patternId: number | null;
  publicationStatus: string;
  shortInstructionsMarkdown: string | null;
  subtitle: string | null;
  title: string;
  updatedAt: string;
  videoUrl: string | null;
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
  createdAt: string;
  description: string;
  id: number;
  name: string;
  updatedAt: string;
};
export type ExerciseMuscle = {
  exerciseId: number;
  muscleId: number;
  muscleRoleId: number;
  weightPercentage: number;
};
export type ExerciseRelationship = {
  createdAt: string;
  defaultTransferCoefficient: number;
  disciplineId: number;
  id: number;
  roleId: number;
  sourceExerciseId: number;
  targetDisciplineMovementId: number;
  updatedAt: string;
};
export type ExerciseRole = {
  code: string;
  createdAt: string;
  description: string;
  id: number;
  name: string;
  updatedAt: string;
};
export type LoadingType = {
  code: string;
  createdAt: string;
  description: string;
  id: number;
  name: string;
  updatedAt: string;
};
export type MuscleRole = {
  code: string;
  createdAt: string;
  description: string;
  id: number;
  name: string;
  updatedAt: string;
};
export type Muscle = {
  chain: string | null;
  code: string;
  commonName: string | null;
  createdAt: string;
  description: string;
  id: number;
  name: string;
  parentMuscleId: number | null;
  updatedAt: string;
};
export type Pattern = {
  code: string;
  createdAt: string;
  description: string;
  id: number;
  name: string;
  updatedAt: string;
};
export type Athlete = {
  email: string;
  firstName: string;
  id: number;
  lastName: string;
  organizationId: number;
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
export declare const useGetExerciseCodeQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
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
  data: GetExerciseCodeApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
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
  data: GetExerciseCodeApiResponse;
  currentData: GetExerciseCodeApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(arg: GetExerciseCodeApiArg | typeof import("@reduxjs/toolkit/query").skipToken, options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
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
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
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
    data: GetExerciseCodeApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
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
    data: GetExerciseCodeApiResponse;
    currentData: GetExerciseCodeApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}) | undefined) => [R][R extends any ? 0 : never] & {
  refetch: () => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>>;
}, useLazyGetExerciseCodeQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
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
  data: GetExerciseCodeApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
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
  data: GetExerciseCodeApiResponse;
  currentData: GetExerciseCodeApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
  currentData?: GetExerciseCodeApiResponse | undefined;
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
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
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
    data: GetExerciseCodeApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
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
    data: GetExerciseCodeApiResponse;
    currentData: GetExerciseCodeApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}, "skip">) | undefined) => [(arg: GetExerciseCodeApiArg, preferCacheValue?: boolean) => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetExerciseCodeApiResponse, "api", unknown>>, [R][R extends any ? 0 : never] & {
  reset: () => void;
}, {
  lastArg: GetExerciseCodeApiArg;
}], useGetReferencesQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: GetReferencesApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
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
  data: GetReferencesApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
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
  data: GetReferencesApiResponse;
  currentData: GetReferencesApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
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
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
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
    data: GetReferencesApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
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
    data: GetReferencesApiResponse;
    currentData: GetReferencesApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}) | undefined) => [R][R extends any ? 0 : never] & {
  refetch: () => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>>;
}, useLazyGetReferencesQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: GetReferencesApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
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
  data: GetReferencesApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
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
  data: GetReferencesApiResponse;
  currentData: GetReferencesApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
  currentData?: GetReferencesApiResponse | undefined;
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
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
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
    data: GetReferencesApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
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
    data: GetReferencesApiResponse;
    currentData: GetReferencesApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}, "skip">) | undefined) => [(arg: void, preferCacheValue?: boolean) => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetReferencesApiResponse, "api", unknown>>, [R][R extends any ? 0 : never] & {
  reset: () => void;
}, {
  lastArg: void;
}], useGetCurrentRosterQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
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
  data: GetCurrentRosterApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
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
  data: GetCurrentRosterApiResponse;
  currentData: GetCurrentRosterApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error">>)> & {
  status: import("@reduxjs/toolkit/query").QueryStatus;
}>(arg: GetCurrentRosterApiArg | typeof import("@reduxjs/toolkit/query").skipToken, options?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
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
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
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
    data: GetCurrentRosterApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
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
    data: GetCurrentRosterApiResponse;
    currentData: GetCurrentRosterApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}) | undefined) => [R][R extends any ? 0 : never] & {
  refetch: () => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>>;
}, useLazyGetCurrentRosterQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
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
  data: GetCurrentRosterApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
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
  data: GetCurrentRosterApiResponse;
  currentData: GetCurrentRosterApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
  currentData?: GetCurrentRosterApiResponse | undefined;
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
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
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
    data: GetCurrentRosterApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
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
    data: GetCurrentRosterApiResponse;
    currentData: GetCurrentRosterApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}, "skip">) | undefined) => [(arg: GetCurrentRosterApiArg, preferCacheValue?: boolean) => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentRosterApiResponse, "api", unknown>>, [R][R extends any ? 0 : never] & {
  reset: () => void;
}, {
  lastArg: GetCurrentRosterApiArg;
}], useGetCurrentSettingsQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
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
  data: GetCurrentSettingsApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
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
  data: GetCurrentSettingsApiResponse;
  currentData: GetCurrentSettingsApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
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
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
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
    data: GetCurrentSettingsApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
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
    data: GetCurrentSettingsApiResponse;
    currentData: GetCurrentSettingsApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}) | undefined) => [R][R extends any ? 0 : never] & {
  refetch: () => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>>;
}, useLazyGetCurrentSettingsQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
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
  data: GetCurrentSettingsApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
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
  data: GetCurrentSettingsApiResponse;
  currentData: GetCurrentSettingsApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
  currentData?: GetCurrentSettingsApiResponse | undefined;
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
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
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
    data: GetCurrentSettingsApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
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
    data: GetCurrentSettingsApiResponse;
    currentData: GetCurrentSettingsApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}, "skip">) | undefined) => [(arg: void, preferCacheValue?: boolean) => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetCurrentSettingsApiResponse, "api", unknown>>, [R][R extends any ? 0 : never] & {
  reset: () => void;
}, {
  lastArg: void;
}], useGetHealthStatusQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: GetHealthStatusApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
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
  data: GetHealthStatusApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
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
  data: GetHealthStatusApiResponse;
  currentData: GetHealthStatusApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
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
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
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
    data: GetHealthStatusApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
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
    data: GetHealthStatusApiResponse;
    currentData: GetHealthStatusApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}) | undefined) => [R][R extends any ? 0 : never] & {
  refetch: () => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>>;
}, useLazyGetHealthStatusQuery: <R extends Record<string, any> = import("@reduxjs/toolkit/query").TSHelpersId<(Omit<{
  status: import("@reduxjs/toolkit/query").QueryStatus.uninitialized;
  originalArgs?: undefined | undefined;
  data?: undefined | undefined;
  error?: undefined | undefined;
  requestId?: undefined | undefined;
  endpointName?: string | undefined;
  startedTimeStamp?: undefined | undefined;
  fulfilledTimeStamp?: undefined | undefined;
} & {
  currentData?: GetHealthStatusApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "isUninitialized"> & {
  isUninitialized: true;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "data" | "isLoading" | "isFetching"> & {
  isLoading: true;
  isFetching: boolean;
  data: undefined;
}) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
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
  data: GetHealthStatusApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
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
  data: GetHealthStatusApiResponse;
  currentData: GetHealthStatusApiResponse;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
  isUninitialized: false;
  isLoading: false;
  isFetching: false;
  isSuccess: false;
  isError: false;
}, "error" | "isError"> & {
  isError: true;
} & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
  currentData?: GetHealthStatusApiResponse | undefined;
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
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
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
    data: GetHealthStatusApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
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
    data: GetHealthStatusApiResponse;
    currentData: GetHealthStatusApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => R) | undefined;
}, "skip">) | undefined) => [(arg: void, preferCacheValue?: boolean) => import("@reduxjs/toolkit/query").QueryActionCreatorResult<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, never, GetHealthStatusApiResponse, "api", unknown>>, [R][R extends any ? 0 : never] & {
  reset: () => void;
}, {
  lastArg: void;
}];
export declare const usePendingGetExerciseCodeQuery: (useQueryArg: GetExerciseCodeApiArg | typeof import("@reduxjs/toolkit/query").skipToken, useQueryOptions?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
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
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetExerciseCodeApiResponse, string>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetExerciseCodeApiResponse, string>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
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
    data: GetExerciseCodeApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetExerciseCodeApiResponse, string>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetExerciseCodeApiResponse, string>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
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
    data: GetExerciseCodeApiResponse;
    currentData: GetExerciseCodeApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetExerciseCodeApiResponse, string>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetExerciseCodeApiResponse, string>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetExerciseCodeApiResponse, string>> & {
    currentData?: GetExerciseCodeApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => Record<string, any>) | undefined;
}) | undefined) => import("@reduxjs/toolkit/query/react").TypedUseQueryHookResult<GetExerciseCodeApiResponse, GetExerciseCodeApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>>;
export declare const usePendingGetReferencesQuery: (useQueryArg: void | typeof import("@reduxjs/toolkit/query").skipToken, useQueryOptions?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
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
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetReferencesApiResponse, string>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetReferencesApiResponse, string>> & {
    currentData?: GetReferencesApiResponse | undefined;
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
    data: GetReferencesApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetReferencesApiResponse, string>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetReferencesApiResponse, string>> & {
    currentData?: GetReferencesApiResponse | undefined;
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
    data: GetReferencesApiResponse;
    currentData: GetReferencesApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetReferencesApiResponse, string>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetReferencesApiResponse, string>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetReferencesApiResponse, string>> & {
    currentData?: GetReferencesApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => Record<string, any>) | undefined;
}) | undefined) => import("@reduxjs/toolkit/query/react").TypedUseQueryHookResult<GetReferencesApiResponse, void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>>;
export declare const usePendingGetCurrentRosterQuery: (useQueryArg: GetCurrentRosterApiArg | typeof import("@reduxjs/toolkit/query").skipToken, useQueryOptions?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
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
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentRosterApiResponse, string>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentRosterApiResponse, string>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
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
    data: GetCurrentRosterApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentRosterApiResponse, string>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentRosterApiResponse, string>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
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
    data: GetCurrentRosterApiResponse;
    currentData: GetCurrentRosterApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentRosterApiResponse, string>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentRosterApiResponse, string>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentRosterApiResponse, string>> & {
    currentData?: GetCurrentRosterApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => Record<string, any>) | undefined;
}) | undefined) => import("@reduxjs/toolkit/query/react").TypedUseQueryHookResult<GetCurrentRosterApiResponse, GetCurrentRosterApiArg, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>>;
export declare const usePendingGetCurrentSettingsQuery: (useQueryArg: void | typeof import("@reduxjs/toolkit/query").skipToken, useQueryOptions?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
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
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentSettingsApiResponse, string>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentSettingsApiResponse, string>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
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
    data: GetCurrentSettingsApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentSettingsApiResponse, string>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentSettingsApiResponse, string>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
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
    data: GetCurrentSettingsApiResponse;
    currentData: GetCurrentSettingsApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentSettingsApiResponse, string>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentSettingsApiResponse, string>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetCurrentSettingsApiResponse, string>> & {
    currentData?: GetCurrentSettingsApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => Record<string, any>) | undefined;
}) | undefined) => import("@reduxjs/toolkit/query/react").TypedUseQueryHookResult<GetCurrentSettingsApiResponse, void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>>;
export declare const usePendingGetHealthStatusQuery: (useQueryArg: void | typeof import("@reduxjs/toolkit/query").skipToken, useQueryOptions?: (import("@reduxjs/toolkit/query").SubscriptionOptions & {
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
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "isUninitialized"> & {
    isUninitialized: true;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetHealthStatusApiResponse, string>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "data" | "isLoading" | "isFetching"> & {
    isLoading: true;
    isFetching: boolean;
    data: undefined;
  }) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetHealthStatusApiResponse, string>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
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
    data: GetHealthStatusApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetHealthStatusApiResponse, string>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetHealthStatusApiResponse, string>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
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
    data: GetHealthStatusApiResponse;
    currentData: GetHealthStatusApiResponse;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetHealthStatusApiResponse, string>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "fulfilledTimeStamp">>) | (Omit<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetHealthStatusApiResponse, string>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error" | "isError"> & {
    isError: true;
  } & Required<Pick<import("@reduxjs/toolkit/query").QuerySubState<import("@reduxjs/toolkit/query").QueryDefinition<void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>, string, GetHealthStatusApiResponse, string>> & {
    currentData?: GetHealthStatusApiResponse | undefined;
    isUninitialized: false;
    isLoading: false;
    isFetching: false;
    isSuccess: false;
    isError: false;
  }, "error">>)> & {
    status: import("@reduxjs/toolkit/query").QueryStatus;
  }) => Record<string, any>) | undefined;
}) | undefined) => import("@reduxjs/toolkit/query/react").TypedUseQueryHookResult<GetHealthStatusApiResponse, void, import("@reduxjs/toolkit/query").BaseQueryFn<string | import("@reduxjs/toolkit/query").FetchArgs, unknown, import("@reduxjs/toolkit/query").FetchBaseQueryError, {}, import("@reduxjs/toolkit/query").FetchBaseQueryMeta>>;
export { injectedRtkApi as apiSlice };