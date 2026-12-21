import { appendPath, type NavigationState } from '@/core'
import { homeNavigation } from '@/features/home'

export const navigationState = {
  homeIndex: appendPath('/', homeNavigation.homeIndex()),
  index: '/'
} as const satisfies NavigationState
