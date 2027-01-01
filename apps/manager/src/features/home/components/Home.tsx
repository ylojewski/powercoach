import {
  type V1CoachRosterGetApiResponse,
  useV1CoachRosterGetQuery
} from '@powercoach/data-react/rtk'
import {
  AvatarMenu,
  LogoIcon,
  Rails,
  type RailsOrientation,
  Tiles,
  type TilesLayout,
  type TilesTracks
} from '@powercoach/ui'
import { createContext, type ReactElement, useContext, useSyncExternalStore } from 'react'
import {
  createPath,
  Link,
  UNSAFE_ErrorResponseImpl,
  useLocation,
  useMatches,
  useNavigate,
  useParams
} from 'react-router'

import { appendPath, useNavigation } from '@/core'

import { type HomeSection, homeSections } from '../constants/navigation'
import styles from './Home.module.css'
import { HomeMenuItem } from './HomeMenuItem'

const layout = {
  '3xl': [['sidebar', 'content']],
  base: [['sidebar'], ['content']]
} as const satisfies TilesLayout

const tracks = {
  '3xl': { columns: [72, 'fill'] },
  base: { rows: [72, 'fill'] }
} as const satisfies TilesTracks

const OrientationContext = createContext<RailsOrientation>('horizontal')

interface HomeRoute {
  activeSection: HomeSection | undefined
  home: string
  slug: string | undefined
}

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

function HomeSidebar({
  activeSection,
  home,
  roster,
  slug
}: HomeRoute & { roster: V1CoachRosterGetApiResponse | undefined }): ReactElement {
  const orientation = useContext(OrientationContext)
  const vertical = orientation === 'vertical'
  const dark = useSyncExternalStore(subscribeToTheme, isDarkTheme)
  const isHome = createPath(useLocation()) === home

  return (
    <div className={vertical ? 'flex h-full w-[72px] flex-col' : 'flex h-[72px] w-full'}>
      <Link
        aria-label="Accueil Powercoach"
        className="grid size-[72px] shrink-0 place-items-center"
        to={home}
        onClick={isHome ? (event) => event.preventDefault() : undefined}
      >
        <LogoIcon
          aria-hidden="true"
          className="size-[3rem]"
          variant={dark ? 'white-outline' : 'black-outline'}
        />
      </Link>
      {roster && (
        <AvatarMenu.Root
          className={
            vertical
              ? 'min-h-0 flex-1 border-t border-border'
              : 'min-w-0 flex-1 border-l border-border'
          }
          disableTranslation
          orientation={orientation}
          size={{ avatar: 'xl', popup: 'md' }}
        >
          <AvatarMenu.List className="size-full">
            <HomeMenuItem
              activeSection={slug ? undefined : activeSection}
              dark={dark}
              path={home}
              person={roster.coach}
            />
            <li
              className={
                vertical
                  ? 'flex-1 [scrollbar-width:none] overflow-x-hidden overflow-y-auto border-t border-border'
                  : 'flex-1 [scrollbar-width:none] overflow-x-auto overflow-y-hidden border-l border-border'
              }
            >
              <ul className={vertical ? 'flex flex-col' : 'flex'}>
                {roster.athletes.map((athlete) => (
                  <HomeMenuItem
                    key={athlete.slug}
                    activeSection={slug === athlete.slug ? activeSection : undefined}
                    dark={dark}
                    path={appendPath(home, athlete.slug)}
                    person={athlete}
                  />
                ))}
              </ul>
            </li>
          </AvatarMenu.List>
          <AvatarMenu.Portal>
            <AvatarMenu.Positioner>
              <AvatarMenu.Popup>
                <AvatarMenu.Viewport />
              </AvatarMenu.Popup>
            </AvatarMenu.Positioner>
          </AvatarMenu.Portal>
        </AvatarMenu.Root>
      )}
    </div>
  )
}

function HomeRails({ activeSection, home, slug }: HomeRoute): ReactElement {
  const orientation = useContext(OrientationContext)
  const path = appendPath(home, slug)
  const navigate = useNavigate()

  return (
    <Rails.Root
      orientation={orientation}
      value={activeSection ? [activeSection] : []}
      onValueChange={([section]) => void navigate(appendPath(path, section))}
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
  const { data: roster } = useV1CoachRosterGetQuery({})
  const { slug } = useParams()
  const handle = useMatches().at(-1)?.handle
  const route = {
    activeSection: homeSections.find((section) => section === handle),
    home: useNavigation().homeIndex(),
    slug
  }

  if (slug && roster && !roster.athletes.some((athlete) => athlete.slug === slug)) {
    // Let the router's default error boundary handle slugs resolved after the route matched.
    throw new UNSAFE_ErrorResponseImpl(404, 'Not Found', null)
  }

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
          <HomeSidebar {...route} roster={roster} />
        </Tiles.Tile>
        <Tiles.Tile area="content" className={styles.content}>
          {(!slug || roster) && <HomeRails {...route} />}
        </Tiles.Tile>
      </Tiles.Root>
    </div>
  )
}
