import { type Athlete, type Coach } from '@powercoach/data-react/rtk'
import { Avatar, AvatarMenu } from '@powercoach/ui'
import { ChartLine, Dumbbell, Home, MessagesSquare, MonitorPlay, NotebookPen } from 'lucide-react'
import { type ReactElement } from 'react'
import { Link } from 'react-router'

import { appendPath } from '@/core'

import { type HomeSection, homeSections } from '../constants/navigation'

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

const sectionIcons = {
  messages: MessagesSquare,
  notes: NotebookPen,
  programs: Dumbbell,
  reviews: MonitorPlay,
  stats: ChartLine
}

interface HomeMenuItemProps {
  activeSection: HomeSection | undefined
  dark: boolean
  path: string
  person: Athlete | Coach
}

export function HomeMenuItem({
  activeSection,
  dark,
  path,
  person
}: HomeMenuItemProps): ReactElement {
  const { firstName, lastName } = person
  const name = `${firstName} ${lastName}`
  const initials = [firstName, lastName]
    .map((part) => graphemes.segment(part.trim()).containing(0)?.segment)
    .join('')
    .toUpperCase()
  const appearance = activeSection
    ? `${dark ? 'light' : 'dark'} bg-background text-foreground`
    : 'hover:bg-muted'

  return (
    <AvatarMenu.Item
      className={`grid size-[72px] shrink-0 place-items-center ${appearance}`}
      value={path}
    >
      <AvatarMenu.Trigger active={Boolean(activeSection)} aria-label={`Navigation de ${name}`}>
        <Avatar.Fallback>{initials}</Avatar.Fallback>
      </AvatarMenu.Trigger>
      <AvatarMenu.Content>
        <AvatarMenu.Group>
          <AvatarMenu.GroupLabel>{name}</AvatarMenu.GroupLabel>
          <AvatarMenu.Link icon={<Home />} render={<Link to={path} />}>
            home
          </AvatarMenu.Link>
          {homeSections.map((section) => {
            const Icon = sectionIcons[section]
            return (
              <AvatarMenu.Link
                key={section}
                active={section === activeSection}
                icon={<Icon />}
                render={<Link to={appendPath(path, section)} />}
              >
                {section}
              </AvatarMenu.Link>
            )
          })}
        </AvatarMenu.Group>
      </AvatarMenu.Content>
    </AvatarMenu.Item>
  )
}
