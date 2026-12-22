import {
  LogoIcon,
  Rails,
  type RailsOrientation,
  Tiles,
  type TilesLayout,
  type TilesTracks
} from '@powercoach/ui'
import { createContext, type ReactElement, useContext, useSyncExternalStore } from 'react'
import { createPath, Link, useLocation, useMatches, useNavigate } from 'react-router'

import { useNavigation } from '@/core'

import { homeSections } from '../constants/navigation'
import styles from './Home.module.css'

const layout = {
  '3xl': [['sidebar', 'content']],
  base: [['sidebar'], ['content']]
} as const satisfies TilesLayout

const tracks = {
  '3xl': { columns: [72, 'fill'] },
  base: { rows: [72, 'fill'] }
} as const satisfies TilesTracks

const OrientationContext = createContext<RailsOrientation>('horizontal')

function subscribeToTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange)
  const options = { attributeFilter: ['class'] }
  observer.observe(document.body, options)
  observer.observe(document.documentElement, options)
  return () => observer.disconnect()
}

function isDarkTheme(): boolean {
  const { classList } = document.body
  if (classList.contains('dark')) return true
  if (classList.contains('light')) return false
  return document.documentElement.classList.contains('dark')
}

function HomeLink(): ReactElement {
  const dark = useSyncExternalStore(subscribeToTheme, isDarkTheme)
  const home = useNavigation().homeIndex()
  const isHome = createPath(useLocation()) === home

  return (
    <Link
      aria-label="Accueil Powercoach"
      className="grid size-[72px] place-items-center"
      to={home}
      onClick={isHome ? (event) => event.preventDefault() : undefined}
    >
      <LogoIcon
        aria-hidden="true"
        className="size-[3rem]"
        variant={dark ? 'glossy-on-black' : 'glossy-on-white'}
      />
    </Link>
  )
}

function HomeRails(): ReactElement {
  const orientation = useContext(OrientationContext)
  const activeSection = useMatches().at(-1)?.handle
  const navigate = useNavigate()

  return (
    <Rails.Root
      orientation={orientation}
      value={homeSections.filter((section) => section === activeSection)}
      onValueChange={(sections) => sections.forEach((section) => void navigate(section))}
    >
      <Rails.List railBorders="parallel">
        {homeSections.map((section) => (
          <Rails.Item key={section} value={section}>
            <Rails.Header>
              <Rails.Rail>{section}</Rails.Rail>
            </Rails.Header>
            <Rails.Panel />
          </Rails.Item>
        ))}
      </Rails.List>
    </Rails.Root>
  )
}

export function Home(): ReactElement {
  return (
    <div className="[container-type:size] size-full">
      <Tiles.Root
        render={(props) => {
          const wide = 'data-layout' in props && props['data-layout'] === '3xl'
          return (
            <OrientationContext value={wide ? 'vertical' : 'horizontal'}>
              <main {...props} />
            </OrientationContext>
          )
        }}
        className="h-full w-full"
        hidePerimeter
        layout={layout}
        tracks={tracks}
      >
        <Tiles.Tile area="sidebar">
          <HomeLink />
        </Tiles.Tile>
        <Tiles.Tile area="content" className={styles.content}>
          <HomeRails />
        </Tiles.Tile>
      </Tiles.Root>
    </div>
  )
}
