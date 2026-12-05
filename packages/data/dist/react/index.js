import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { useEffect, useRef, useState } from "react";
// src/core/react/api/apiSlice.ts
const apiBaseUrl = typeof window === "undefined" ? "http://localhost/api" : new URL("/api", window.location.origin).toString();
// src/core/react/api/generated/index.generated.ts
const injectedRtkApi = createApi({
	baseQuery: fetchBaseQuery({ baseUrl: apiBaseUrl }),
	endpoints: () => ({}),
	reducerPath: "api"
}).injectEndpoints({
	endpoints: (build) => ({
		getExerciseCode: build.query({ query: (queryArg) => ({
			url: `/v1/exercises/code`,
			params: { title: queryArg.title }
		}) }),
		getReferences: build.query({ query: () => ({ url: `/v1/references/` }) }),
		getCurrentRoster: build.query({ query: (queryArg) => ({
			url: `/v1/coach/roster`,
			params: { organizationId: queryArg.organizationId }
		}) }),
		getCurrentSettings: build.query({ query: () => ({ url: `/v1/coach/settings` }) }),
		getHealthStatus: build.query({ query: () => ({ url: `/v1/health/` }) })
	}),
	overrideExisting: false
});
const { useGetExerciseCodeQuery, useLazyGetExerciseCodeQuery, useGetReferencesQuery, useLazyGetReferencesQuery, useGetCurrentRosterQuery, useLazyGetCurrentRosterQuery, useGetCurrentSettingsQuery, useLazyGetCurrentSettingsQuery, useGetHealthStatusQuery, useLazyGetHealthStatusQuery } = injectedRtkApi;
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
// src/core/react/hooks/usePendingQuery.generated.ts
const usePendingGetExerciseCodeQuery = usePendingQuery(useGetExerciseCodeQuery);
const usePendingGetReferencesQuery = usePendingQuery(useGetReferencesQuery);
const usePendingGetCurrentRosterQuery = usePendingQuery(useGetCurrentRosterQuery);
const usePendingGetCurrentSettingsQuery = usePendingQuery(useGetCurrentSettingsQuery);
const usePendingGetHealthStatusQuery = usePendingQuery(useGetHealthStatusQuery);
export { injectedRtkApi as apiSlice, useGetCurrentRosterQuery, useGetCurrentSettingsQuery, useGetExerciseCodeQuery, useGetHealthStatusQuery, useGetReferencesQuery, useLazyGetCurrentRosterQuery, useLazyGetCurrentSettingsQuery, useLazyGetExerciseCodeQuery, useLazyGetHealthStatusQuery, useLazyGetReferencesQuery, usePendingGetCurrentRosterQuery, usePendingGetCurrentSettingsQuery, usePendingGetExerciseCodeQuery, usePendingGetHealthStatusQuery, usePendingGetReferencesQuery };

//# sourceMappingURL=index.js.map