import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { useEffect, useRef, useState } from "react";
// src/lib/react/api/apiSlice.ts
const apiBaseUrl = typeof window === "undefined" ? "http://localhost/api" : new URL("/api", window.location.origin).toString();
// src/lib/react/generated/endpoints.generated.ts
const injectedRtkApi = createApi({
	baseQuery: fetchBaseQuery({ baseUrl: apiBaseUrl }),
	endpoints: () => ({}),
	reducerPath: "api"
}).injectEndpoints({
	endpoints: (build) => ({
		v1ExercisesCodeGet: build.query({ query: (queryArg) => ({
			url: `/v1/exercises/code`,
			params: { title: queryArg.title }
		}) }),
		v1ReferencesGet: build.query({ query: () => ({ url: `/v1/references/` }) }),
		v1CoachRosterGet: build.query({ query: (queryArg) => ({
			url: `/v1/coach/roster`,
			params: { organizationId: queryArg.organizationId }
		}) }),
		v1CoachSettingsGet: build.query({ query: () => ({ url: `/v1/coach/settings` }) }),
		v1HealthGet: build.query({ query: () => ({ url: `/v1/health/` }) })
	}),
	overrideExisting: false
});
const { useV1ExercisesCodeGetQuery, useLazyV1ExercisesCodeGetQuery, useV1ReferencesGetQuery, useLazyV1ReferencesGetQuery, useV1CoachRosterGetQuery, useLazyV1CoachRosterGetQuery, useV1CoachSettingsGetQuery, useLazyV1CoachSettingsGetQuery, useV1HealthGetQuery, useLazyV1HealthGetQuery } = injectedRtkApi;
function usePendingQuery(useQuery) {
	return function usePendingQueryHook(useQueryArg, useQueryOptions) {
		const timeout = useRef(0);
		const [isMinimumPending, setIsMinimumPending] = useState(false);
		const query = useQuery(useQueryArg, useQueryOptions);
		const skip = useQueryOptions?.skip;
		useEffect(() => {
			return () => {
				window.clearTimeout(timeout.current);
			};
		}, []);
		useEffect(() => {
			if (skip) {
				window.clearTimeout(timeout.current);
				setIsMinimumPending(false);
				return;
			}
			if (query.isFetching) {
				window.clearTimeout(timeout.current);
				setIsMinimumPending(true);
				timeout.current = window.setTimeout(() => {
					setIsMinimumPending(false);
				}, 500);
			}
		}, [query.isFetching, skip]);
		const isFetching = query.isFetching || isMinimumPending;
		const isLoading = query.isLoading || isFetching;
		return Object.assign({}, query, {
			isFetching,
			isLoading
		});
	};
}
// src/lib/react/generated/usePendingQuery.generated.ts
const usePendingV1CoachRosterGetQuery = usePendingQuery(useV1CoachRosterGetQuery);
const usePendingV1CoachSettingsGetQuery = usePendingQuery(useV1CoachSettingsGetQuery);
const usePendingV1ExercisesCodeGetQuery = usePendingQuery(useV1ExercisesCodeGetQuery);
const usePendingV1HealthGetQuery = usePendingQuery(useV1HealthGetQuery);
const usePendingV1ReferencesGetQuery = usePendingQuery(useV1ReferencesGetQuery);
export { injectedRtkApi as apiSlice, useLazyV1CoachRosterGetQuery, useLazyV1CoachSettingsGetQuery, useLazyV1ExercisesCodeGetQuery, useLazyV1HealthGetQuery, useLazyV1ReferencesGetQuery, usePendingV1CoachRosterGetQuery, usePendingV1CoachSettingsGetQuery, usePendingV1ExercisesCodeGetQuery, usePendingV1HealthGetQuery, usePendingV1ReferencesGetQuery, useV1CoachRosterGetQuery, useV1CoachSettingsGetQuery, useV1ExercisesCodeGetQuery, useV1HealthGetQuery, useV1ReferencesGetQuery };

//# sourceMappingURL=index.js.map