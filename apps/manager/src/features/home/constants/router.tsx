import { type ModuleRouteObject } from '@/core'

import { Home } from '../components'
import { HomeNavigationPath, homeSections } from './navigation'

export const homeRoutes = [
  {
    children: homeSections.map((section) => ({
      caseSensitive: true,
      handle: section,
      path: section
    })),
    Component: Home,
    path: HomeNavigationPath.Index
  }
] satisfies ModuleRouteObject[]
