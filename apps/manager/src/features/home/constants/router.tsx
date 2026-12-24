import { type ModuleRouteObject } from '@/core'

import { Home } from '../components'
import { HomeNavigationPath, homeSections } from './navigation'

const sectionRoutes = homeSections.map((section) => ({
  caseSensitive: true,
  handle: section,
  path: section
}))

export const homeRoutes = [
  {
    children: [...sectionRoutes, { children: sectionRoutes, path: ':slug' }],
    Component: Home,
    path: HomeNavigationPath.Index
  }
] satisfies ModuleRouteObject[]
