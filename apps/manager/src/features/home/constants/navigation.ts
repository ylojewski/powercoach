import { type HomeNavigation } from '../types'

export enum HomeNavigationPath {
  Index = ''
}

export const homeSections = ['programs', 'reviews', 'messages', 'notes', 'stats'] as const
export type HomeSection = (typeof homeSections)[number]

export const homeNavigation = {
  homeIndex: () => HomeNavigationPath.Index
} as const satisfies HomeNavigation
