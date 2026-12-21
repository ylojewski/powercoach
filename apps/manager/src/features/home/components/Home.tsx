import {
  Rails,
  type RailsOrientation,
  Tiles,
  type TilesLayout,
  type TilesTracks
} from '@powercoach/ui'
import { createContext, type ReactElement, useContext } from 'react'
import { useMatches, useNavigate } from 'react-router'

import { homeSections } from '../constants/navigation'

const layout = {
  '3xl': [['sidebar', 'content']],
  base: [['sidebar'], ['content']]
} as const satisfies TilesLayout

const tracks = {
  '3xl': { columns: [48, 'fill'] },
  base: { rows: [48, 'fill'] }
} as const satisfies TilesTracks

const OrientationContext = createContext<RailsOrientation>('horizontal')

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
      <Tiles.Tile area="sidebar" />
      <Tiles.Tile area="content">
        <HomeRails />
      </Tiles.Tile>
    </Tiles.Root>
  )
}
