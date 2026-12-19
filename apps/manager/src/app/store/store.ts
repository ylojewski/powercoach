import { apiSlice } from '@powercoach/data-react/rtk'
import { configureStore } from '@reduxjs/toolkit'

import { reducer } from '@/core'

import { navigationState } from '../constants'

export function createStore() {
  return configureStore({
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiSlice.middleware),
    preloadedState: {
      navigation: navigationState
    },
    reducer
  })
}

export const store = createStore()

export type Store = ReturnType<typeof createStore>
