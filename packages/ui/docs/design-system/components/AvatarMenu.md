---
revision: 13
date: 2026-12-31
---

# AvatarMenu

## Overview

AvatarMenu présente une barre d’avatars verticale par défaut ou horizontale.
Le menu partagé affiche le nom complet de la personne choisie, puis ses liens
avec icône et texte. La prop `size` de Root permet de régler ensemble ou
séparément la taille des avatars et celle du menu. Par défaut, les deux
valent `md`.

AvatarMenu wraps Base UI Navigation Menu. Base UI owns navigation-menu
semantics, controlled and uncontrolled value, trigger and link interaction,
focus movement, event reasons and cancellation, portal lifecycle, active
content movement into Viewport, positioning, collision handling, and transition
completion.

Chaque bouton natif Trigger compose Avatar.Root et ouvre immédiatement le
menu qui utilise PopupSurface. Link ferme le menu par défaut
(`closeOnClick` à `true`). Powercoach adapte le placement, la translation
et le déplacement du menu partagé du premier exemple de Base UI Navigation
Menu à l’orientation de la barre.

AvatarMenu uses one Portal, Positioner, Popup, and Viewport for the whole rail.
Changing the open Avatar retargets that shared popup and swaps the active
Content. It does not create one portal per Avatar.

AvatarMenu utilise le moteur CSS. Par défaut, l’avatar actif ou ouvert et le
menu se décalent de 10 px selon l’orientation de la barre. Avec
`<AvatarMenu.Root disableTranslation>`, l’avatar reste en place et le menu
s’ouvre contre lui. PopupSurface conserve ses animations d’ouverture et de
fermeture. Le menu continue de suivre les avatars et de s’adapter à leur contenu.

AvatarMenu owns only the effective reveal targets it supplies through the
public Avatar and PopupSurface APIs. Avatar owns each Trigger's RevealAnimation
composition, and PopupSurface owns each Link's RevealAnimation composition.
Those descendants follow the complete current RevealAnimation motion,
lifecycle, accessibility, data-attribute, and CSS-variable contract.
AvatarMenu does not define RevealAnimation clip-path geometry or expose an
AvatarMenu-specific reveal override.

## Anatomy

AvatarMenu is a non-callable namespace with twelve public parts.

- AvatarMenu.Root gère la valeur ouverte, la taille des avatars et du menu,
  et l’orientation verticale par défaut ou horizontale. L’ouverture est immédiate.
- AvatarMenu.List: groups the orientation-aware Item rail and owns composite
  focus navigation.
- AvatarMenu.Item: associates one Trigger and Content under a unique value.
- AvatarMenu.Trigger compose Avatar.Root sur un seul bouton natif à la taille
  d’avatar choisie sur Root.
- AvatarMenu.Portal: portals the one shared popup layer.
- AvatarMenu.Positioner: follows the open Trigger at zero-gap inline-end
  placement vertically or bottom placement horizontally, always with start
  alignment.
- AvatarMenu.Popup compose PopupSurface.Root à la taille du menu partagé.
- AvatarMenu.Viewport: clips the active and outgoing Content.
- AvatarMenu.Content: contains one Group associated with one Avatar.
- AvatarMenu.Group: associates one leading full-name GroupLabel with the
  following Links, consumes PopupSurface Group presentation, and renders those
  children inside configurable Stripes by default.
- AvatarMenu.GroupLabel présente le nom complet dans un Heading non interactif
  à la taille du menu via PopupSurface.GroupLabel.
- AvatarMenu.Link compose un lien de navigation Base UI avec une icône et du
  texte via PopupSurface.Item à la taille du menu.

AvatarMenu does not expose Arrow, Icon, or Backdrop. Viewport is the required
child of Popup. Content remains inside its Item and is moved into the shared
Viewport by Base UI while active.

```tsx
<AvatarMenu.Root>
  <AvatarMenu.List className="grid gap-2">
    <AvatarMenu.Item value="yann">
      <AvatarMenu.Trigger aria-label="Open Yann navigation">
        <Avatar.Image src="/athletes/yann.jpg" alt="" />
        <Avatar.Fallback>YA</Avatar.Fallback>
      </AvatarMenu.Trigger>
      <AvatarMenu.Content>
        <AvatarMenu.Group>
          <AvatarMenu.GroupLabel>Yann Lojewski</AvatarMenu.GroupLabel>
          <AvatarMenu.Link icon={<Home />} href="home">
            Home
          </AvatarMenu.Link>
        </AvatarMenu.Group>
      </AvatarMenu.Content>
    </AvatarMenu.Item>
  </AvatarMenu.List>

  <AvatarMenu.Portal>
    <AvatarMenu.Positioner>
      <AvatarMenu.Popup>
        <AvatarMenu.Viewport />
      </AvatarMenu.Popup>
    </AvatarMenu.Positioner>
  </AvatarMenu.Portal>
</AvatarMenu.Root>
```

### Public Exports

| Export                           | Description                                          |
| -------------------------------- | ---------------------------------------------------- |
| AvatarMenu                       | Non-callable namespace containing every public part. |
| AvatarMenuNamespace              | Type of the namespace object.                        |
| AvatarMenuSize                   | Type de la prop size de Root.                        |
| AvatarMenuRoot                   | Direct Root component export.                        |
| AvatarMenuList                   | Direct List component export.                        |
| AvatarMenuItem                   | Direct Item component export.                        |
| AvatarMenuTrigger                | Direct Trigger component export.                     |
| AvatarMenuPortal                 | Direct Portal component export.                      |
| AvatarMenuPositioner             | Direct Positioner component export.                  |
| AvatarMenuPopup                  | Direct Popup component export.                       |
| AvatarMenuViewport               | Direct Viewport component export.                    |
| AvatarMenuContent                | Direct Content component export.                     |
| AvatarMenuGroup                  | Direct Group component export.                       |
| AvatarMenuGroupStripesProps      | Supported props for Group's nested Stripes element.  |
| AvatarMenuGroupLabel             | Direct GroupLabel component export.                  |
| AvatarMenuLink                   | Direct Link component export.                        |
| AvatarMenuRootValue              | Base UI Navigation Menu nullable value type.         |
| AvatarMenuRootActions            | Base UI imperative Root actions type.                |
| AvatarMenuRootChangeEventReason  | Base UI Root change reason union.                    |
| AvatarMenuRootChangeEventDetails | Base UI cancellable Root change details.             |

The package also exports AvatarMenuRootProps and the complete prefixed Props
and State aliases for List, Item, Trigger, Portal, Positioner, Popup, Viewport,
Content, Group, GroupLabel, and Link.

## Examples

### EX-001 - Default Avatar navigation

Context: A vertical athlete rail needs immediate Avatar flyouts with relative
navigation links.

Expected behavior: Root starts closed. Hovering or pressing Yann, Amina, or Leo
opens the one shared Popup immediately at logical inline-end and aligns its top
with the Avatar. Each Trigger is one native named button containing Avatar at
md size with its default border and permanent 3px hard shadow. The open Avatar
and Popup translate 10px toward logical inline-end. Popup width follows the
longest active GroupLabel or Link. Each Content begins with one noninteractive
full-name GroupLabel: Yann Lojewski, Amina Diallo, or Leo Martin. Each Group's
GroupLabel and Links render inside one nested Stripes div using the public
Stripes defaults. All three Avatars then expose the same Home, Programs,
Reviews, and Settings links. Every GroupLabel uses AvatarMenu-owned Heading md,
centered baseline, ps-8, pe-2.5, and a 34px minimum inner height. Every Link
uses the same 34px minimum, ps-8, and pe-2.5 while retaining PopupSurface md
Text, Icon, gap, padding, and reveal behavior. The default one-pixel top and
bottom Popup borders would make one ordinary Link row total the same 36px
border-box height as the md Avatar; hard shadows remain external. Each Link
closes the popup when clicked. Every Trigger Avatar and Link retains one
descendant RevealAnimation inspection structure through its owning Avatar or
PopupSurface public composition.

Covers: UC-019, UC-001, UC-002, UC-004, UC-005, UC-006, UC-007, UC-008,
UC-009, UC-010, UC-016, UC-017

```tsx
import { Avatar, AvatarMenu } from '@powercoach/ui'
import { Dumbbell, Home, Settings, Star } from 'lucide-react'

const athletes = [
  {
    id: 'yann',
    name: 'Yann',
    fullName: 'Yann Lojewski',
    initials: 'YA',
    image: '/athletes/yann.jpg'
  },
  { id: 'amina', name: 'Amina', fullName: 'Amina Diallo', initials: 'AM', image: undefined },
  { id: 'leo', name: 'Leo', fullName: 'Leo Martin', initials: 'LE', image: undefined }
] as const

const athleteLinks = [
  { label: 'Home', href: 'home', Icon: Home },
  { label: 'Programs', href: 'programs', Icon: Dumbbell },
  { label: 'Reviews', href: 'reviews', Icon: Star },
  { label: 'Settings', href: 'settings', Icon: Settings }
] as const

export function AthleteAvatarMenu() {
  return (
    <AvatarMenu.Root>
      <AvatarMenu.List className="grid gap-2">
        {athletes.map((athlete) => (
          <AvatarMenu.Item key={athlete.id} value={athlete.id}>
            <AvatarMenu.Trigger aria-label={`Open ${athlete.name} navigation`}>
              {athlete.image && <Avatar.Image src={athlete.image} alt="" />}
              <Avatar.Fallback>{athlete.initials}</Avatar.Fallback>
            </AvatarMenu.Trigger>
            <AvatarMenu.Content>
              <AvatarMenu.Group>
                <AvatarMenu.GroupLabel>{athlete.fullName}</AvatarMenu.GroupLabel>
                {athleteLinks.map(({ label, href, Icon }) => (
                  <AvatarMenu.Link key={href} icon={<Icon />} href={href}>
                    {label}
                  </AvatarMenu.Link>
                ))}
              </AvatarMenu.Group>
            </AvatarMenu.Content>
          </AvatarMenu.Item>
        ))}
      </AvatarMenu.List>

      <AvatarMenu.Portal>
        <AvatarMenu.Positioner>
          <AvatarMenu.Popup>
            <AvatarMenu.Viewport />
          </AvatarMenu.Popup>
        </AvatarMenu.Positioner>
      </AvatarMenu.Portal>
    </AvatarMenu.Root>
  )
}
```

### EX-002 - Controlled open Avatar and active routes

Context: A consumer needs to control the open flyout independently from the
current athlete and route.

Expected behavior: value controls the open Trigger while active marks the
current athlete independently. The current athlete Avatar remains revealed and
translated 10px toward logical inline-end even when another Avatar is open. The
open Avatar also remains revealed and translated while the pointer crosses into
Popup, so the active and open Avatars may both occupy the translated endpoint.
Closing from active Amina, reopening Amina from closed, and closing again keeps
Popup at that 10px endpoint throughout each opening and closing lifecycle, so
Popup never translates across or overlaps the already-translated Avatar. Moving
from active Amina to non-active Yann and back to active Amina retains the
existing Trigger, Popup, Positioner, and Content movement. active on Programs
keeps that Link revealed. The external open buttons change controlled value,
derive Content direction from the rendered Item order, and animate outgoing and
incoming Content exactly as Trigger interaction does. The output reports Base
UI reason and value, and completion reports the final open or closed phase.
AvatarMenu state remains independent from the complete descendant
RevealAnimation inspection contract owned by Avatar and PopupSurface.

Covers: UC-002, UC-005, UC-008, UC-009, UC-012, UC-016

```tsx
'use client'

import { Avatar, AvatarMenu, Button } from '@powercoach/ui'
import { Dumbbell, Home } from 'lucide-react'
import * as React from 'react'

const athletes = [
  { id: 'amina', name: 'Amina', fullName: 'Amina Diallo', initials: 'AM' },
  { id: 'yann', name: 'Yann', fullName: 'Yann Lojewski', initials: 'YA' }
]

export function ControlledAvatarMenu() {
  const [value, setValue] = React.useState<string | null>('amina')
  const [reason, setReason] = React.useState('none')
  const [phase, setPhase] = React.useState('open')

  return (
    <div className="grid gap-4">
      <div className="flex gap-2">
        <Button type="button" onClick={() => setValue('amina')}>
          open Amina
        </Button>
        <Button type="button" onClick={() => setValue('yann')}>
          open Yann
        </Button>
        <Button type="button" onClick={() => setValue(null)}>
          close
        </Button>
      </div>

      <AvatarMenu.Root
        value={value}
        onValueChange={(nextValue, details) => {
          setReason(details.reason)
          setValue(nextValue)
        }}
        onOpenChangeComplete={(open) => setPhase(open ? 'open' : 'closed')}
      >
        <AvatarMenu.List className="grid gap-2">
          {athletes.map((athlete) => (
            <AvatarMenu.Item key={athlete.id} value={athlete.id}>
              <AvatarMenu.Trigger
                active={athlete.id === 'amina'}
                aria-label={`Open ${athlete.name} navigation`}
              >
                <Avatar.Fallback>{athlete.initials}</Avatar.Fallback>
              </AvatarMenu.Trigger>
              <AvatarMenu.Content>
                <AvatarMenu.Group>
                  <AvatarMenu.GroupLabel>{athlete.fullName}</AvatarMenu.GroupLabel>
                  <AvatarMenu.Link icon={<Home />} href={`${athlete.id}/home`}>
                    Home for {athlete.name}
                  </AvatarMenu.Link>
                  <AvatarMenu.Link active icon={<Dumbbell />} href={`${athlete.id}/programs`}>
                    Programs for {athlete.name}
                  </AvatarMenu.Link>
                </AvatarMenu.Group>
              </AvatarMenu.Content>
            </AvatarMenu.Item>
          ))}
        </AvatarMenu.List>
        <AvatarMenu.Portal>
          <AvatarMenu.Positioner>
            <AvatarMenu.Popup>
              <AvatarMenu.Viewport />
            </AvatarMenu.Popup>
          </AvatarMenu.Positioner>
        </AvatarMenu.Portal>
      </AvatarMenu.Root>

      <output>
        value: {value ?? 'closed'}; reason: {reason}; phase: {phase}
      </output>
    </div>
  )
}
```

### EX-003 - Uncontrolled default and configurable close delay

Context: A consumer needs an initially open uncontrolled Avatar and more time
to cross from Trigger into Popup.

Expected behavior: defaultValue opens Amina without controlled state. delay is
not public and opening remains immediate. closeDelay uses the explicit 120ms
value instead of its default 50ms. Selecting Reviews closes because Link
defaults closeOnClick to true; Help keeps the popup open through its explicit
false override.

Covers: UC-002, UC-009, UC-016

```tsx
import { Avatar, AvatarMenu } from '@powercoach/ui'
import { CircleHelp, Star } from 'lucide-react'

export function UncontrolledAvatarMenu() {
  return (
    <AvatarMenu.Root defaultValue="amina" closeDelay={120}>
      <AvatarMenu.List className="grid gap-2">
        <AvatarMenu.Item value="amina">
          <AvatarMenu.Trigger aria-label="Open Amina navigation">
            <Avatar.Fallback>AM</Avatar.Fallback>
          </AvatarMenu.Trigger>
          <AvatarMenu.Content>
            <AvatarMenu.Group>
              <AvatarMenu.GroupLabel>Amina Diallo</AvatarMenu.GroupLabel>
              <AvatarMenu.Link icon={<Star />} href="reviews">
                Reviews
              </AvatarMenu.Link>
              <AvatarMenu.Link closeOnClick={false} icon={<CircleHelp />} href="help">
                Help
              </AvatarMenu.Link>
            </AvatarMenu.Group>
          </AvatarMenu.Content>
        </AvatarMenu.Item>
      </AvatarMenu.List>
      <AvatarMenu.Portal>
        <AvatarMenu.Positioner>
          <AvatarMenu.Popup>
            <AvatarMenu.Viewport />
          </AvatarMenu.Popup>
        </AvatarMenu.Positioner>
      </AvatarMenu.Portal>
    </AvatarMenu.Root>
  )
}
```

### EX-004 - Router-compatible Link render

Context: An application router needs to own client navigation while AvatarMenu
retains Base UI Link behavior and shared presentation.

Expected behavior: RouterLink receives the Base UI link props and forwarded ref
on its sole anchor. The real router link navigates and closes by default. The
RevealAnimation copy contains only the semantic-free Icon plus Text visual
surface and cannot navigate, activate, focus, or create a second link. The
PopupSurface composition preserves the complete current RevealAnimation
inspection surface without making its motion geometry an AvatarMenu contract.

Covers: UC-009, UC-010, UC-017

```tsx
import { Avatar, AvatarMenu } from '@powercoach/ui'
import { Dumbbell } from 'lucide-react'
import * as React from 'react'

const RouterLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentPropsWithoutRef<'a'> & { to: string }
>(function RouterLink({ to, ...props }, ref) {
  return <a ref={ref} href={to} {...props} />
})

export function RouterAvatarMenu() {
  return (
    <AvatarMenu.Root defaultValue="yann">
      <AvatarMenu.List className="grid gap-2">
        <AvatarMenu.Item value="yann">
          <AvatarMenu.Trigger aria-label="Open Yann navigation">
            <Avatar.Fallback>YA</Avatar.Fallback>
          </AvatarMenu.Trigger>
          <AvatarMenu.Content>
            <AvatarMenu.Group>
              <AvatarMenu.GroupLabel>Yann Lojewski</AvatarMenu.GroupLabel>
              <AvatarMenu.Link
                icon={<Dumbbell />}
                href="programs"
                render={<RouterLink to="programs" />}
              >
                Programs
              </AvatarMenu.Link>
            </AvatarMenu.Group>
          </AvatarMenu.Content>
        </AvatarMenu.Item>
      </AvatarMenu.List>
      <AvatarMenu.Portal>
        <AvatarMenu.Positioner>
          <AvatarMenu.Popup>
            <AvatarMenu.Viewport />
          </AvatarMenu.Popup>
        </AvatarMenu.Positioner>
      </AvatarMenu.Portal>
    </AvatarMenu.Root>
  )
}
```

### EX-005 - Dynamic Avatar-to-Avatar movement

Context: A default vertical rail has differently positioned Avatars whose link
labels produce different popup dimensions.

Expected behavior: Moving from Amina to Yann retargets the one Positioner
vertically, interpolates Popup width and height, returns Amina to zero inline
translation, advances Yann 10px toward logical inline-end, and transitions old
and new Content in opposite vertical directions. Popup stays translated 10px
inline while its vertical movement runs. The longest active GroupLabel or Link
determines intrinsic width until available width is reached. Rapidly returning
to Amina continues every CSS transition from its current computed value without
snapping to either Avatar or prior popup size.

Covers: UC-006, UC-007, UC-008, UC-011, UC-012, UC-013

```tsx
import { Avatar, AvatarMenu } from '@powercoach/ui'
import { CalendarDays, Dumbbell, Home, MessageSquareText } from 'lucide-react'

export function MovingAvatarMenu() {
  return (
    <AvatarMenu.Root defaultValue="amina">
      <AvatarMenu.List className="grid gap-2">
        <AvatarMenu.Item value="amina">
          <AvatarMenu.Trigger aria-label="Open Amina navigation">
            <Avatar.Fallback>AM</Avatar.Fallback>
          </AvatarMenu.Trigger>
          <AvatarMenu.Content>
            <AvatarMenu.Group>
              <AvatarMenu.GroupLabel>Amina Diallo</AvatarMenu.GroupLabel>
              <AvatarMenu.Link icon={<Home />} href="home">
                Home
              </AvatarMenu.Link>
              <AvatarMenu.Link icon={<CalendarDays />} href="calendar">
                Competition calendar
              </AvatarMenu.Link>
            </AvatarMenu.Group>
          </AvatarMenu.Content>
        </AvatarMenu.Item>
        <AvatarMenu.Item value="yann">
          <AvatarMenu.Trigger aria-label="Open Yann navigation">
            <Avatar.Fallback>YA</Avatar.Fallback>
          </AvatarMenu.Trigger>
          <AvatarMenu.Content>
            <AvatarMenu.Group>
              <AvatarMenu.GroupLabel>Yann Lojewski</AvatarMenu.GroupLabel>
              <AvatarMenu.Link icon={<Dumbbell />} href="programs">
                Programs
              </AvatarMenu.Link>
              <AvatarMenu.Link icon={<MessageSquareText />} href="reviews">
                Reviews
              </AvatarMenu.Link>
            </AvatarMenu.Group>
          </AvatarMenu.Content>
        </AvatarMenu.Item>
      </AvatarMenu.List>
      <AvatarMenu.Portal>
        <AvatarMenu.Positioner>
          <AvatarMenu.Popup>
            <AvatarMenu.Viewport />
          </AvatarMenu.Popup>
        </AvatarMenu.Positioner>
      </AvatarMenu.Portal>
    </AvatarMenu.Root>
  )
}
```

### EX-006 - RTL collision, keyboard, and reduced-motion probes

Context: A default vertical right-to-left rail near a viewport edge needs
collision handling and keyboard access with the same final layout under reduced
motion.

Expected behavior: Preferred inline-end resolves logically and may flip when
the collision boundary requires it. The open Avatar and Popup translate 10px
toward logical inline-end, which is negative x in RTL, while collision geometry
uses the untranslated Trigger and reserves that translated extent. ArrowDown
and ArrowUp move focus without looping. ArrowLeft opens the focused Trigger in
RTL; Enter and Space retain native button activation. data-instant removes
coordinate, size, and spatial Content interpolation for retargeting without
canceling the separate opening or closing inline translation. Reduced motion
makes coordinate, size, scale, inline translation, and spatial Content changes
immediate, while the 175ms non-spatial Content opacity fade may remain. Trigger
Avatar and Link PopupSurface reveal descendants independently follow the
complete current RevealAnimation reduced-motion lifecycle.

Covers: UC-003, UC-006, UC-008, UC-012, UC-014, UC-015, UC-017, UC-018

```tsx
import { Avatar, AvatarMenu } from '@powercoach/ui'
import { Home } from 'lucide-react'

export function RtlAvatarMenu() {
  const athletes = [
    { id: 'amina', fullName: 'Amina Diallo' },
    { id: 'yann', fullName: 'Yann Lojewski' }
  ] as const

  return (
    <div dir="rtl" className="w-56 overflow-hidden p-8">
      <AvatarMenu.Root>
        <AvatarMenu.List className="grid gap-2">
          {athletes.map((athlete) => (
            <AvatarMenu.Item key={athlete.id} value={athlete.id}>
              <AvatarMenu.Trigger aria-label={`Open ${athlete.id} navigation`}>
                <Avatar.Fallback>{athlete.id.slice(0, 2)}</Avatar.Fallback>
              </AvatarMenu.Trigger>
              <AvatarMenu.Content>
                <AvatarMenu.Group>
                  <AvatarMenu.GroupLabel>{athlete.fullName}</AvatarMenu.GroupLabel>
                  <AvatarMenu.Link icon={<Home />} href="home">
                    Home
                  </AvatarMenu.Link>
                </AvatarMenu.Group>
              </AvatarMenu.Content>
            </AvatarMenu.Item>
          ))}
        </AvatarMenu.List>
        <AvatarMenu.Portal>
          <AvatarMenu.Positioner collisionAvoidance={{ side: 'flip', align: 'shift' }}>
            <AvatarMenu.Popup>
              <AvatarMenu.Viewport />
            </AvatarMenu.Popup>
          </AvatarMenu.Positioner>
        </AvatarMenu.Portal>
      </AvatarMenu.Root>
    </div>
  )
}
```

### EX-007 - Configure or remove Group Stripes

Context: Different Avatar groups need default, customized, or absent striped
backgrounds without changing their shared Group semantics.

Expected behavior: Omitted `stripesProps` renders the public Stripes defaults
around Amina's GroupLabel and Links. The object form renders Stripes around
Yann's GroupLabel and Links with the provided named stripe values and class,
while normal Stripes override precedence applies. `false` renders Leo's
GroupLabel and Links directly inside the outer PopupSurface Group with no
Stripes element. Every outer Group retains its labeled `group` semantics.

Covers: UC-019, UC-020

```tsx
import { Avatar, AvatarMenu } from '@powercoach/ui'
import { Home } from 'lucide-react'

const athletes = [
  { id: 'amina', fullName: 'Amina Diallo', initials: 'AM', stripesProps: undefined },
  {
    id: 'yann',
    fullName: 'Yann Lojewski',
    initials: 'YA',
    stripesProps: {
      angle: '45deg',
      gap: '6px',
      width: '2px',
      color: 'currentColor',
      className: 'text-muted-foreground'
    }
  },
  { id: 'leo', fullName: 'Leo Martin', initials: 'LE', stripesProps: false }
] as const

export function ConfigurableGroupStripesAvatarMenu() {
  return (
    <AvatarMenu.Root>
      <AvatarMenu.List className="grid gap-2">
        {athletes.map((athlete) => (
          <AvatarMenu.Item key={athlete.id} value={athlete.id}>
            <AvatarMenu.Trigger aria-label={`Open ${athlete.id} navigation`}>
              <Avatar.Fallback>{athlete.initials}</Avatar.Fallback>
            </AvatarMenu.Trigger>
            <AvatarMenu.Content>
              <AvatarMenu.Group stripesProps={athlete.stripesProps}>
                <AvatarMenu.GroupLabel>{athlete.fullName}</AvatarMenu.GroupLabel>
                <AvatarMenu.Link icon={<Home />} href="home">
                  Home
                </AvatarMenu.Link>
              </AvatarMenu.Group>
            </AvatarMenu.Content>
          </AvatarMenu.Item>
        ))}
      </AvatarMenu.List>
      <AvatarMenu.Portal>
        <AvatarMenu.Positioner>
          <AvatarMenu.Popup>
            <AvatarMenu.Viewport />
          </AvatarMenu.Popup>
        </AvatarMenu.Positioner>
      </AvatarMenu.Portal>
    </AvatarMenu.Root>
  )
}
```

### EX-008 - Horizontal orientation and axis movement

Context: A consumer needs the Avatar rail on one horizontal row and an
inspectable direction control for LTR and RTL behavior.

Expected behavior: orientation horizontal changes the owned List layout to one
non-wrapping row while vertical remains the omitted Root default. In LTR,
ArrowRight and ArrowLeft move focus to the next and previous enabled Triggers;
in RTL those focus directions reverse. ArrowDown opens the focused Trigger in
both text directions, and focus does not loop. Positioner prefers physical
bottom placement, start alignment, and zero gap. The open Avatar and Popup move
10px downward in both LTR and RTL. Dashed reference boxes remain at each
untranslated Avatar position so the downward displacement is visible, and the
example provides enough surrounding space to keep the primary bottom placement
unflipped. Moving between Amina, Yann, and Leo retargets Positioner horizontally
and reports right or left from their rendered physical positions for both
Trigger interaction and controlled changes. Content uses the matching opposite
translateX endpoints over 300ms with the existing 175ms opacity transition. The
visible output reports direction, preferred side bottom, alignment start, and
activation direction. Positioner and Popup expose the resolved result through
data-side and data-align, while Content exposes data-activation-direction and
Popup retains its public lifecycle attributes.

Covers: UC-003, UC-005, UC-006, UC-008, UC-011, UC-012, UC-013, UC-021

```tsx
'use client'

import { Avatar, AvatarMenu } from '@powercoach/ui'
import { Home } from 'lucide-react'
import * as React from 'react'

const horizontalAthletes = [
  { id: 'amina', fullName: 'Amina Diallo', initials: 'AM' },
  { id: 'yann', fullName: 'Yann Lojewski', initials: 'YA' },
  { id: 'leo', fullName: 'Leo Martin', initials: 'LE' }
] as const

type HorizontalAvatarMenuProps = {
  direction?: 'ltr' | 'rtl'
}

export function HorizontalAvatarMenu({ direction = 'ltr' }: HorizontalAvatarMenuProps) {
  const [value, setValue] = React.useState<string | null>('amina')
  const [activationDirection, setActivationDirection] = React.useState<'left' | 'right' | 'none'>(
    'none'
  )

  return (
    <div dir={direction} className="grid gap-4 p-16">
      <AvatarMenu.Root
        orientation="horizontal"
        value={value}
        onValueChange={(nextValue) => {
          if (value !== null && nextValue !== null && value !== nextValue) {
            const previousIndex = horizontalAthletes.findIndex((athlete) => athlete.id === value)
            const nextIndex = horizontalAthletes.findIndex((athlete) => athlete.id === nextValue)
            const movesForward = nextIndex > previousIndex

            setActivationDirection(
              direction === 'ltr'
                ? movesForward
                  ? 'right'
                  : 'left'
                : movesForward
                  ? 'left'
                  : 'right'
            )
          }
          setValue(nextValue)
        }}
      >
        <AvatarMenu.List className="gap-2">
          {horizontalAthletes.map((athlete) => (
            <AvatarMenu.Item
              key={athlete.id}
              value={athlete.id}
              className="relative before:pointer-events-none before:absolute before:top-0 before:left-0 before:size-9 before:border before:border-dashed before:border-muted-foreground before:content-['']"
            >
              <AvatarMenu.Trigger aria-label={`Open ${athlete.id} navigation`}>
                <Avatar.Fallback>{athlete.initials}</Avatar.Fallback>
              </AvatarMenu.Trigger>
              <AvatarMenu.Content>
                <AvatarMenu.Group>
                  <AvatarMenu.GroupLabel>{athlete.fullName}</AvatarMenu.GroupLabel>
                  <AvatarMenu.Link icon={<Home />} href={`${athlete.id}/home`}>
                    Home for {athlete.fullName}
                  </AvatarMenu.Link>
                </AvatarMenu.Group>
              </AvatarMenu.Content>
            </AvatarMenu.Item>
          ))}
        </AvatarMenu.List>
        <AvatarMenu.Portal>
          <AvatarMenu.Positioner>
            <AvatarMenu.Popup>
              <AvatarMenu.Viewport />
            </AvatarMenu.Popup>
          </AvatarMenu.Positioner>
        </AvatarMenu.Portal>
      </AvatarMenu.Root>

      <output>
        direction: {direction}; preferred side: bottom; align: start; activation direction:{' '}
        {activationDirection}
      </output>
    </div>
  )
}
```

### EX-009 - Survoler un avatar actif et cliquer pendant l’ouverture du menu

Context: Le menu est fermé et Amina est déjà active. La barre verticale dispose
de suffisamment de place à droite. Les compteurs au-dessus des avatars indiquent
quelle cible reçoit le clic.

Expected behavior: Survoler Amina ouvre immédiatement son menu sans navigation
ni modification des compteurs. Dès la première image visible, le menu apparaît
à droite de son avatar, aligné en haut. Il ne glisse pas depuis le coin de la
page et ne passe ni sur les compteurs ni sur l’avatar. Pendant l’apparition du
menu, presser puis relâcher le pointeur au même endroit sur l’avatar d’Amina
ajoute un seul clic à son compteur.
Les compteurs de Yann et des liens restent inchangés. Le même geste sur Yann
pendant l’ouverture de son menu incrémente uniquement son compteur. Cliquer
directement sur Notes active le lien et incrémente le compteur des liens.

Covers: UC-022, UC-023

```tsx
'use client'

import { Avatar, AvatarMenu } from '@powercoach/ui'
import { CalendarDays, Home, NotebookPen } from 'lucide-react'
import * as React from 'react'

const people = [
  { id: 'amina', name: 'Amina Diallo', initials: 'AM' },
  { id: 'yann', name: 'Yann Lojewski', initials: 'YA' }
] as const

const sections = [
  { id: 'home', label: 'Accueil', Icon: Home },
  { id: 'calendar', label: 'Calendrier', Icon: CalendarDays },
  { id: 'notes', label: 'Notes', Icon: NotebookPen }
] as const

export function AvatarClickMenu() {
  const [clicks, setClicks] = React.useState({ amina: 0, yann: 0 })
  const [linkClicks, setLinkClicks] = React.useState(0)

  return (
    <div className="grid gap-4">
      <output>
        Clics sur Amina {clicks.amina} · Clics sur Yann {clicks.yann} · Liens activés {linkClicks}
      </output>
      <AvatarMenu.Root>
        <AvatarMenu.List className="gap-2">
          {people.map(({ id, name, initials }) => (
            <AvatarMenu.Item key={id} value={id}>
              <AvatarMenu.Trigger
                active={id === 'amina'}
                aria-label={`Ouvrir le menu de ${name}`}
                onClick={() => setClicks((prev) => ({ ...prev, [id]: prev[id] + 1 }))}
              >
                <Avatar.Fallback>{initials}</Avatar.Fallback>
              </AvatarMenu.Trigger>
              <AvatarMenu.Content>
                <AvatarMenu.Group>
                  <AvatarMenu.GroupLabel>{name}</AvatarMenu.GroupLabel>
                  {sections.map(({ id: section, label, Icon }) => (
                    <AvatarMenu.Link
                      key={section}
                      icon={<Icon />}
                      href={`#${id}-${section}`}
                      onClick={() => setLinkClicks((count) => count + 1)}
                    >
                      {label}
                    </AvatarMenu.Link>
                  ))}
                </AvatarMenu.Group>
              </AvatarMenu.Content>
            </AvatarMenu.Item>
          ))}
        </AvatarMenu.List>
        <AvatarMenu.Portal>
          <AvatarMenu.Positioner>
            <AvatarMenu.Popup>
              <AvatarMenu.Viewport />
            </AvatarMenu.Popup>
          </AvatarMenu.Positioner>
        </AvatarMenu.Portal>
      </AvatarMenu.Root>
    </div>
  )
}
```

### EX-010 - Ouvrir le menu sans déplacer les avatars

Context: Amina est active et Yann ne l’est pas. Les contours pointillés
repèrent la position initiale de chaque avatar et la limite de placement
du menu. Les contrôles permettent de changer l’orientation, le sens de lecture,
la valeur de `disableTranslation` et l’espace disponible du côté préféré.

Expected behavior: Avec `disableTranslation` à `true`, survoler Amina puis
Yann ouvre immédiatement le menu sans déplacer les avatars. Un clic sur
l’avatar augmente le compteur d’une unité. Le menu apparaît contre l’avatar
et suit le changement d’avatar en adaptant sa taille et son contenu. Réduire
l’espace disponible permet de vérifier que le menu conserve son côté préféré
tant qu’il tient avec la marge de collision prévue. À `false`, le décalage
de 10 px et la réserve correspondante reviennent, comme dans EX-001.

Covers: UC-022, UC-024, UC-025, UC-026

```tsx
'use client'

import { Avatar, AvatarMenu } from '@powercoach/ui'
import { CalendarDays, Home } from 'lucide-react'
import * as React from 'react'

const athletes = [
  { id: 'amina', name: 'Amina Diallo', initials: 'AM' },
  { id: 'yann', name: 'Yann Lojewski', initials: 'YA' }
] as const

type AvatarMenuExampleProps = {
  disableTranslation?: boolean
  orientation?: 'vertical' | 'horizontal'
  direction?: 'ltr' | 'rtl'
  availableSpace?: number
}

export function AvatarMenuExample({
  disableTranslation = true,
  orientation = 'vertical',
  direction = 'ltr',
  availableSpace = 240
}: AvatarMenuExampleProps) {
  const [boundary, setBoundary] = React.useState<HTMLDivElement | null>(null)
  const [clicks, setClicks] = React.useState(0)
  const position =
    orientation === 'vertical'
      ? { insetInlineEnd: availableSpace, top: 32 }
      : { insetInlineStart: 32, bottom: availableSpace }

  return (
    <div className="grid gap-4">
      <output>Clics sur les avatars {clicks}</output>
      <div
        ref={setBoundary}
        dir={direction}
        className="relative h-80 w-[min(36rem,90vw)] outline-dashed"
      >
        <AvatarMenu.Root
          className="absolute w-fit"
          style={position}
          orientation={orientation}
          disableTranslation={disableTranslation}
        >
          <AvatarMenu.List className="gap-2">
            {athletes.map(({ id, name, initials }) => (
              <AvatarMenu.Item key={id} value={id} className="outline-dashed">
                <AvatarMenu.Trigger
                  active={id === 'amina'}
                  aria-label={`Ouvrir le menu de ${name}`}
                  onClick={() => setClicks((count) => count + 1)}
                >
                  <Avatar.Fallback>{initials}</Avatar.Fallback>
                </AvatarMenu.Trigger>
                <AvatarMenu.Content>
                  <AvatarMenu.Group>
                    <AvatarMenu.GroupLabel>{name}</AvatarMenu.GroupLabel>
                    <AvatarMenu.Link icon={<Home />} href={`#${id}-accueil`}>
                      Accueil
                    </AvatarMenu.Link>
                    {id === 'yann' && (
                      <AvatarMenu.Link icon={<CalendarDays />} href="#yann-calendrier">
                        Calendrier des compétitions
                      </AvatarMenu.Link>
                    )}
                  </AvatarMenu.Group>
                </AvatarMenu.Content>
              </AvatarMenu.Item>
            ))}
          </AvatarMenu.List>
          <AvatarMenu.Portal>
            <AvatarMenu.Positioner collisionBoundary={boundary ?? undefined}>
              <AvatarMenu.Popup>
                <AvatarMenu.Viewport />
              </AvatarMenu.Popup>
            </AvatarMenu.Positioner>
          </AvatarMenu.Portal>
        </AvatarMenu.Root>
      </div>
    </div>
  )
}
```

### EX-011 - Régler les tailles des avatars et du menu

Context: Une barre de navigation peut afficher de grands portraits tout en
gardant un menu compact.

Expected behavior: Choisir une taille commune redimensionne les deux avatars
et le menu. Avec des avatars en `2xl` et un menu en `xs`, les initiales restent
grandes et le menu reste compact. Ouvrir chaque avatar permet de comparer
le nom et les liens. Toute taille omise revient à `md`.

Covers: UC-027, UC-028, UC-029

```tsx
'use client'

import { Avatar, AvatarMenu, type AvatarMenuSize } from '@powercoach/ui'
import { Home } from 'lucide-react'
import * as React from 'react'

const tailles: { libelle: string; size?: AvatarMenuSize }[] = [
  { libelle: 'Par défaut' },
  { libelle: 'Tout en xs', size: 'xs' },
  { libelle: 'Tout en md', size: 'md' },
  { libelle: 'Tout en xl', size: 'xl' },
  { libelle: 'Avatars xl', size: { avatar: 'xl' } },
  { libelle: 'Menu xl', size: { popup: 'xl' } },
  { libelle: 'Avatars 2xl et menu xs', size: { avatar: '2xl', popup: 'xs' } },
  { libelle: 'Objet vide', size: {} }
]

export function TaillesAvatarMenu() {
  const [choix, setChoix] = React.useState(0)
  const size = tailles[choix]?.size

  return (
    <div className="grid justify-items-start gap-4">
      <label>
        Tailles
        <select value={choix} onChange={(event) => setChoix(Number(event.target.value))}>
          {tailles.map(({ libelle }, index) => (
            <option key={libelle} value={index}>
              {libelle}
            </option>
          ))}
        </select>
      </label>
      <AvatarMenu.Root {...(size === undefined ? {} : { size })}>
        <AvatarMenu.List className="grid gap-3">
          {['Amina Diallo', 'Léo Martin'].map((nom) => (
            <AvatarMenu.Item key={nom} value={nom}>
              <AvatarMenu.Trigger aria-label={`Ouvrir le menu de ${nom}`}>
                <Avatar.Fallback>{nom === 'Amina Diallo' ? 'AD' : 'LM'}</Avatar.Fallback>
              </AvatarMenu.Trigger>
              <AvatarMenu.Content>
                <AvatarMenu.Group>
                  <AvatarMenu.GroupLabel>{nom}</AvatarMenu.GroupLabel>
                  <AvatarMenu.Link href="accueil" icon={<Home />}>
                    Accueil
                  </AvatarMenu.Link>
                </AvatarMenu.Group>
              </AvatarMenu.Content>
            </AvatarMenu.Item>
          ))}
        </AvatarMenu.List>
        <AvatarMenu.Portal>
          <AvatarMenu.Positioner>
            <AvatarMenu.Popup>
              <AvatarMenu.Viewport />
            </AvatarMenu.Popup>
          </AvatarMenu.Positioner>
        </AvatarMenu.Portal>
      </AvatarMenu.Root>
    </div>
  )
}
```

## Root

### Props

AvatarMenuRootProps reprend NavigationMenu.Root.Props à l’exception de delay
et ajoute `size` et `disableTranslation`. Root transmet à Base UI une orientation
verticale par défaut et un délai d’ouverture fixe de 0 ms.

| Prop                 | Type                                                             | Default  | Description                                                                                      |
| -------------------- | ---------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------ |
| defaultValue         | AvatarMenuRootValue                                              | null     | Initial uncontrolled open Item value; null starts closed.                                        |
| value                | AvatarMenuRootValue                                              | None     | Controlled open Item value; null closes the shared Popup.                                        |
| onValueChange        | Function receiving value and AvatarMenuRootChangeEventDetails    | None     | Preserves Base UI value requests, reasons, native event, cancellation, propagation, and trigger. |
| actionsRef           | React.RefObject of AvatarMenuRootActions                         | None     | Exposes Base UI imperative unmount behavior.                                                     |
| onOpenChangeComplete | Function receiving final open boolean                            | None     | Runs after Base UI detects the active Popup transition.                                          |
| orientation          | "horizontal" \| "vertical"                                       | vertical | Définit la disposition, le clavier, le placement, l’axe du décalage et le mouvement de Content.  |
| size                 | AvatarMenuSize                                                   | md       | Règle la taille des avatars et celle du menu, ensemble ou séparément.                            |
| disableTranslation   | boolean                                                          | false    | Supprime le décalage de 10 px de tous les avatars et du menu, même pour un avatar actif.         |
| closeDelay           | number                                                           | 50       | Wait before closing after pointer leaves according to Base UI.                                   |
| className            | String or function receiving AvatarMenuRootState                 | None     | Composes consumer classes on the Root nav.                                                       |
| style                | Object or function receiving AvatarMenuRootState                 | None     | Applies consumer style on the Root nav.                                                          |
| render               | ReactElement or callback receiving props and AvatarMenuRootState | nav      | Preserves Base UI Root element replacement and ref composition.                                  |
| native nav props     | Base UI ref-capable nav props                                    | None     | Native attributes, events, ARIA, consumer data attributes, children, and ref pass through.       |

`size` est facultative. Le paquet `@powercoach/ui` exporte le type suivant.

```typescript
type AvatarMenuSize = PopupSurfaceSize | { avatar?: AvatarSize; popup?: PopupSurfaceSize }
```

- Une chaîne `xs`, `md` ou `xl` applique exactement cette taille aux avatars
  et au menu. Aucune autre taille ne sert de raccourci.
- Dans un objet, `avatar` accepte les sept tailles d’Avatar (`xs`, `sm`, `md`,
  `lg`, `xl`, `2xl`, `3xl`). `popup` accepte celles de PopupSurface (`xs`, `md`, `xl`).
  Chaque champ absent vaut `md`, indépendamment de l’autre. Sans `size` ou avec
  `size={{}}`, les deux tailles valent `md`.

delay is omitted from the public props. orientation preserves the Base UI
horizontal or vertical union but replaces Base UI's horizontal default with
vertical. AvatarMenu exposes no nonzero-opening-delay escape hatch and adds no
separate orientation type export.

AvatarMenuRootValue, AvatarMenuRootActions, AvatarMenuRootChangeEventReason,
AvatarMenuRootChangeEventDetails, AvatarMenuRootProps, and AvatarMenuRootState
are package exports aligned to Base UI Navigation Menu types.

### Events

AvatarMenuRootChangeEventReason preserves trigger-press, trigger-hover,
outside-press, list-navigation, focus-out, escape-key, link-press, and none.

AvatarMenuRootChangeEventDetails preserves reason, native event, cancel,
allowPropagation, isCanceled, isPropagationAllowed, and trigger. active on
Trigger and Link never emits a Root value change by itself.

### Data Attributes

Root preserves Base UI Root state through className and style callbacks. It adds
no AvatarMenu-specific Root data attribute.

### CSS Variables

Root defines no public CSS variables.

## List

### Props

AvatarMenuListProps and AvatarMenuListState preserve Base UI Navigation Menu
List props and state, including className, style, render, native ul props,
children, events, and ref.

List owns a non-wrapping column when Root orientation is vertical and a
non-wrapping row when orientation is horizontal. It establishes no separate
public size or orientation control. Consumer className or style declarations
that replace the owned layout become consumer-owned under the existing visual
override policy. Base UI owns ordered Trigger focus movement and disabled-item
handling. Focus does not loop from the last enabled Trigger to the first or from
the first to the last.

### Events

List defines no custom events. Native events and Base UI composite navigation
pass through.

### Data Attributes

List preserves owner and consumer data attributes. Base UI open state remains
available to its state callbacks.

### CSS Variables

List defines no public CSS variables.

## Item

### Props

AvatarMenuItemProps and AvatarMenuItemState preserve Base UI Navigation Menu
Item props and state, including value, className, style, render, native li
props, children, events, and ref.

value uniquely identifies the Item for Root control. When omitted, Base UI may
generate a value, but explicit values are required for controlled value,
defaultValue, and stable consumer observation.

### Events

Item defines no custom events.

### Data Attributes

Item preserves owner and consumer data attributes.

### CSS Variables

Item defines no public CSS variables.

## Trigger

### Props

AvatarMenuTriggerProps preserves the native-button portion of Navigation Menu
Trigger, omits render and nativeButton, requires aria-label, and adds active.

| Prop                | Type                                                | Default  | Description                                                                                             |
| ------------------- | --------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------- |
| aria-label          | non-empty string                                    | Required | Names the Avatar navigation button.                                                                     |
| active              | boolean                                             | false    | Maintient la révélation et, par défaut, le décalage de l’athlète actuel sans changer la valeur de Root. |
| children            | React.ReactNode                                     | None     | Avatar.Image and Avatar.Fallback anatomy composed inside the owned Avatar.Root.                         |
| disabled            | Native button and Base UI Trigger disabled behavior | false    | Prevents interaction according to the preserved button contract.                                        |
| className           | String or function receiving AvatarMenuTriggerState | None     | Composes consumer classes on the one native Trigger button after the owned Avatar composition.          |
| style               | Object or function receiving AvatarMenuTriggerState | None     | Merges consumer style on the one native Trigger button.                                                 |
| native button props | Ref-capable native button props                     | None     | Native attributes, events, ARIA except required label, data attributes, children, and ref pass through. |

Trigger always renders one native button. A consumer cannot replace it or set
nativeButton false.

Le bouton final combine Navigation Menu Trigger et Avatar.Root via la prop
`render` d’Avatar.Root. Chaque Trigger transmet la taille d’avatar choisie
sur Root à Avatar.Root. Avatar conserve sa bordure par défaut et adapte ses
dimensions, ses marges intérieures, le Heading des initiales et son ombre
permanente à cette taille. Avatar gère Image, Fallback, le chargement,
RevealAnimation et l’accessibilité.

AvatarMenu supplies Avatar controlled reveal true while active or
data-popup-open is present. Otherwise Avatar reveal remains interaction-derived
from pointer hover and keyboard focus. active does not open Popup, set Root
value, or add aria-current.

Avatar owns the Trigger's one descendant RevealAnimation structure. AvatarMenu
preserves its complete current public inspection contract, including
data-motion, data-content-mode, data-unreveal-behavior, conditional
data-active-unreveal-behavior, the data-reveal structure attributes, and public
CSS variables. AvatarMenu does not expose unrevealBehavior, direction,
lifecycle callbacks, or geometry overrides on Trigger.

Par défaut, `active` ou `data-popup-open` décale tout l’avatar de 10 px.
La propriété CSS `translate` le déplace vers la fin de ligne en vertical
(à droite en LTR, à gauche en RTL) ou vers le bas en horizontal. Lorsque les
deux états sont absents, le décalage est nul. Le côté retenu après une
collision ne change pas cette direction. Le survol reste stable dans la bande
de 10 px libérée entre la position initiale de l’avatar et sa position décalée.

Avec `disableTranslation` à `true` sur Root, tous les avatars restent à leur
position initiale. Trigger n’ajoute aucune bande de survol de 10 px au-delà
de son bouton. La révélation de l’avatar et le comportement du clic restent
identiques. Dans les deux modes, l’ancrage utilise la boîte de bordure initiale
du bouton.

### Events

Trigger conserve les événements du bouton natif et de Base UI Navigation Menu.
Le survol seul ne déclenche aucun clic. Pendant l’apparition du menu ouvert
au survol, si l’utilisateur presse puis relâche le pointeur au même endroit
sur l’avatar visé, seul le bouton de cet avatar reçoit un clic. Son gestionnaire
`onClick` est appelé exactement une fois et aucun lien du menu ne s’active.
Les liens visés directement conservent leur comportement d’activation.

AvatarMenu n’ajoute aucun gestionnaire de clavier et laisse Base UI traiter les
touches de navigation dans la liste et d’ouverture du menu.

### Data Attributes

| Attribute       | Description                                                 |
| --------------- | ----------------------------------------------------------- |
| data-active     | Present when the explicit active prop is true.              |
| data-popup-open | Base UI marks the Trigger whose associated Content is open. |
| data-pressed    | Base UI marks pressed Trigger state.                        |

### CSS Variables

Trigger defines no public CSS variable. The composed Avatar retains its public
size-derived --hard-shadow value.

## Portal

### Props

AvatarMenuPortalProps and AvatarMenuPortalState preserve Base UI Navigation
Menu Portal children, container, keepMounted, className, native portal behavior,
and state. The one Portal is shared across every Item.

keepMounted keeps the closed subtree in the DOM under Base UI's hidden and
interaction-inert rules. It does not make closed links interactive.

## Positioner

### Props

AvatarMenuPositionerProps preserves NavigationMenu.Positioner.Props except
side, align, and sideOffset. Vertical Root orientation fixes preferred side to
logical inline-end. Horizontal Root orientation fixes preferred side to physical
bottom. Both orientations fix align start and sideOffset 0. Vertical start
aligns Popup block-start with the Trigger; horizontal start aligns Popup
inline-start with the Trigger, resolving left in LTR and right in RTL. Base UI
has no block-end Side value, so non-horizontal writing modes are outside this
contract.

The preserved API includes disableAnchorTracking, alignOffset, arrowPadding,
anchor, collisionAvoidance, collisionBoundary, collisionPadding, sticky,
positionMethod, className, style, render, native div props, events, and ref.

Collision handling may resolve the opposite physical side or shift alignment.
Popup follows data-side and data-align from the resolved placement. A vertical
Popup normally reports the physical side corresponding to inline-end and may
flip to the physical inline-start side. A horizontal Popup normally reports
bottom and may flip to top.

Positioner mesure la boîte de bordure de Trigger avant tout décalage. Par
défaut, la marge de collision inclut 10 px en plus du `collisionPadding`
habituel, vers la fin de ligne en vertical (à droite en LTR, à gauche en RTL)
ou vers le bas en horizontal. Avec `disableTranslation` à `true`, ces 10 px
supplémentaires disparaissent. Le `collisionPadding` par défaut ou fourni
par le consommateur et les ajustements de Base UI continuent de s’appliquer.
Dans les deux modes, le décalage ne modifie ni `sideOffset`, ni les dimensions
de l’ancre, ni les coordonnées de Positioner, même après un changement de côté.

### Events

Positioner defines no custom events. Native and Base UI events pass through.

### Data Attributes

Positioner preserves data-open, data-closed, data-anchor-hidden, data-align,
data-instant, and data-side.

### CSS Variables

| Variable            | Description                                  |
| ------------------- | -------------------------------------------- |
| --anchor-height     | Open Trigger border-box height.              |
| --anchor-width      | Open Trigger border-box width.               |
| --available-height  | Collision-aware available height.            |
| --available-width   | Collision-aware available width.             |
| --positioner-height | Fixed shared Positioner height from Base UI. |
| --positioner-width  | Fixed shared Positioner width from Base UI.  |
| --transform-origin  | Collision-aware Popup transform origin.      |

Positioner utilise --positioner-width et --positioner-height pour ses
dimensions et limite sa largeur à --available-width. Quand le menu fermé
s’ouvre sur un avatar déjà actif, Positioner occupe sa position cible dès la
première image visible du menu. Lors du passage d’un avatar à un autre,
les coordonnées top, right, bottom et left suivent la transition décrite dans
Motion. data-instant désactive cette transition.

## Popup

### Props

AvatarMenuPopupProps and AvatarMenuPopupState preserve Base UI Navigation Menu
Popup props and state: className, style, render, native nav props, events, ARIA,
children, ref, open state, transition status, side, align, and anchor-hidden
state.

Popup délègue son élément final à PopupSurface.Root avec la taille du menu.
Ses dimensions suivent `--popup-width` et `--popup-height` de Base UI dans les
limites de `--available-width` et `--available-height`. La transition de mise en
page de PopupSurface dure 300 ms. Viewport délimite Content pendant la transition.

Content uses intrinsic max-content inline sizing. The longest GroupLabel or Link
in the active Content determines popup width until --available-width is reached.
Overlong text wraps within that cap. Popup height follows active Content within
--available-height.

Popup contient un seul Viewport et accepte des conteneurs de mise en page
passifs. PopupSurface fournit la bordure et l’ombre du menu indépendamment
de celles de chaque avatar.

À tailles égales, la hauteur d’une ligne simple avec les deux bordures de
1 px du menu correspond à celle de l’avatar. Les ombres restent extérieures.
Le retour à la ligne, le contenu complexe, les lignes supplémentaires ou la
personnalisation des bordures, de la police, des marges intérieures ou de
la hauteur minimale peuvent modifier cet alignement.

Par défaut, Popup ouvert suit le décalage de 10 px de son avatar, y compris
après un changement de côté. Si l’avatar est actif, Popup conserve ce décalage
pendant l’ouverture et la fermeture pour éviter de chevaucher l’avatar.
Sinon, il part de zéro à l’ouverture et revient à zéro à la fermeture.

Avec `disableTranslation` à `true`, le décalage de Popup reste nul dès sa
première image visible et jusqu’à sa fermeture, quel que soit l’état de
l’avatar. La propriété CSS `translate` de Popup reste indépendante de
l’échelle et de l’opacité de PopupSurface et des coordonnées de Positioner.

### Data Attributes

Popup conserve les attributs Base UI data-open, data-closed, data-anchor-hidden,
data-align, data-side, data-starting-style et data-ending-style. PopupSurface
expose data-popup-surface-root et `data-size` à la taille du menu.

### CSS Variables

Popup preserves --popup-width and --popup-height. It consumes Positioner
--available-width, --available-height, and --transform-origin and PopupSurface
--hard-shadow and timing variables. It fixes
--popup-surface-layout-duration to 300ms and
--popup-surface-layout-easing to cubic-bezier(0.22, 1, 0.36, 1).

## Viewport

### Props

AvatarMenuViewportProps and AvatarMenuViewportState preserve Base UI Navigation
Menu Viewport className, style, render, native div props, children, events, and
ref.

Viewport uses relative positioning, full Popup width and height, and clipped
overflow. Base UI moves the active Content into it.

### Events

Viewport defines no custom events.

### Data Attributes

Viewport preserves owner and consumer data attributes.

### CSS Variables

Viewport defines no public CSS variables.

## Content

### Props

AvatarMenuContentProps and AvatarMenuContentState preserve Base UI Navigation
Menu Content props and state, including keepMounted, className, style, render,
native div props, events, children, ref, open, transition status, and activation
direction.

Content lays out exactly one Group. Its intrinsic max-content inline size
includes GroupLabel and Links, participates in Popup measurement, and is capped
by available geometry.

Every valid non-null value change to a different non-null value derives
activation direction from the rendered physical Trigger positions on the active
orientation axis. A Trigger below or above the previous Trigger produces down
or up in vertical orientation. A Trigger physically right or left of the
previous Trigger produces right or left in horizontal orientation. With the
owned non-wrapping layout, later and earlier Items therefore map to down and up
vertically, right and left in horizontal LTR, and left and right in horizontal
RTL. Base UI supplies that result for Trigger interaction; AvatarMenu supplies
the equivalent for external controlled changes through the existing
AvatarMenuContentState activationDirection and data-activation-direction
contract. Base UI retains the outgoing Content through its detected ending
transition. Consumers keep one Content under each Item and one shared Viewport;
keepMounted is not required for that transient retention. A null-to-value or
value-to-null change is Popup opening or closing, not a directional Content
swap.

### Events

Content defines no custom events.

### Data Attributes

Content preserves data-open, data-closed, data-activation-direction with left,
right, up, or down, data-starting-style, and data-ending-style.

### CSS Variables

Content consumes PopupSurface layout duration and easing for its spatial
transition. It defines no new public variable.

## Group

### Props

AvatarMenuGroupProps is based on the public Base UI useRender component-props
contract for a div with AvatarMenuGroupState.

```ts
type AvatarMenuGroupStripesProps = Omit<
  StripesProps,
  | 'aria-hidden'
  | 'aria-labelledby'
  | 'children'
  | 'dangerouslySetInnerHTML'
  | 'hidden'
  | 'inert'
  | 'render'
  | 'role'
>
```

AvatarMenuGroupStripesProps is a package export. AvatarMenuGroupState remains
`Record<string, never>` because stripe configuration is input rather than
render state.

| Prop             | Type                                                              | Default | Description                                                                                                                   |
| ---------------- | ----------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------- |
| children         | React.ReactNode                                                   | None    | Exactly one leading GroupLabel followed by the current Avatar's Links.                                                        |
| stripesProps     | boolean or AvatarMenuGroupStripesProps                            | true    | Uses default Stripes, removes Stripes with false, or passes supported public Stripes props through an object.                 |
| className        | String or function receiving AvatarMenuGroupState                 | None    | Composes consumer classes after PopupSurface Group presentation on the outer final element.                                   |
| style            | Object or function receiving AvatarMenuGroupState                 | None    | Merges consumer style last on the outer final element.                                                                        |
| render           | ReactElement or callback receiving props and AvatarMenuGroupState | div     | Replaces the outer default div and receives final outer props, children, state, and ref.                                      |
| native div props | Ref-capable native div props                                      | None    | Native attributes, events, data attributes, children, and ref pass through to the outer element except owned Group semantics. |

Group composes PopupSurface.Group onto one final element. AvatarMenu fixes role
group and aria-labelledby to the id of its one leading GroupLabel. Consumers
cannot replace those owned association props. GroupLabel must precede every
Link in the semantic subtree.

Omitted `stripesProps` and `stripesProps={true}` render GroupLabel and Links
inside one nested default Stripes `div`. The object form renders the same nested
`div` and passes Stripes named props, `className`, `style`, compatible native
attributes and events, consumer data attributes, and ref. `stripesProps={false}`
renders no Stripes element and places GroupLabel and Links directly inside the
outer Group.

AvatarMenu owns the nested Stripes children and fixed `div`, so the object form
does not accept `children`, `dangerouslySetInnerHTML`, or `render`. The outer
Group exclusively owns its group relationship, and the nested children must
remain available and interactive, so the object form also excludes `role`,
`aria-labelledby`, `aria-hidden`, `hidden`, and `inert`. Visual declarations in
`stripesProps.className` or `stripesProps.style` that disrupt or hide the owned
children are consumer-owned and unsupported when they contradict Group layout
or accessibility.

Switching between `false` and a rendered Stripes form changes the React parent
of GroupLabel and Links and may remount that subtree, including loss of
descendant focus, local state, and ref identity. Group adds no navigation
registration, value, focus, activation, or closing behavior.

### Events

Group defines no custom events. Native events pass through without changing
Base UI Navigation Menu behavior.

### Data Attributes

The outer Group exposes data-popup-surface-group through PopupSurface and
preserves Group consumer data attributes. Stripes defines no custom data
attribute. Object-form `stripesProps` consumer data attributes apply to the
nested Stripes element. With `false`, those nested attributes have no rendered
target.

### CSS Variables

Group defines no AvatarMenu CSS variables. Ancestor or outer Group values for
public Stripes CSS variables inherit into the nested Stripes. Object-form
`className` or `style` variables override inherited values, and matching
`angle`, `gap`, `width`, or `color` props retain highest precedence under the
Stripes contract. With `false`, nested Stripes variables and props have no
rendered target.

## GroupLabel

### Props

AvatarMenuGroupLabelProps is based on the public Base UI useRender
component-props contract for a div with AvatarMenuGroupLabelState.

| Prop             | Type                                                                   | Default   | Description                                                                                   |
| ---------------- | ---------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------- |
| children         | React.ReactNode                                                        | Required  | Authoritative visible and accessible full name for the current Avatar.                        |
| id               | string                                                                 | Generated | Overrides the generated id used by the parent Group aria-labelledby relationship.             |
| className        | String or function receiving AvatarMenuGroupLabelState                 | None      | Composes consumer classes after AvatarMenu presentation on the final composed GroupLabel.     |
| style            | Object or function receiving AvatarMenuGroupLabelState                 | None      | Merges consumer style last on the final element.                                              |
| render           | ReactElement or callback receiving props and AvatarMenuGroupLabelState | div       | Replaces the default div and receives the complete final props, children, state, id, and ref. |
| native div props | Ref-capable native div props                                           | None      | Native attributes, events, ARIA, data attributes, children, and ref pass through.             |

GroupLabel compose PopupSurface.GroupLabel et affiche le nom dans un Heading
de ton `muted` à la taille du menu. AvatarMenu centre le nom verticalement,
sans marge intérieure sur l’axe de bloc, et lui applique les dimensions de
ligne décrites dans Behavior. Quand les tailles et les bords supérieurs
coïncident, le nom et les initiales d’Avatar.Fallback partagent la même
ligne de base.

GroupLabel exposes no href, active, closeOnClick, icon, size, contentInset,
reveal, or revealAnimationProps. Its children must supply the full name
explicitly because AvatarMenu cannot derive it reliably from Image, Fallback
initials, or the Trigger action label.

### Events

GroupLabel defines no custom events and is never focusable or activatable.
Native passive events pass through. A render replacement must preserve the
received id, props, children, and ref on one noninteractive final element.

### Data Attributes

Through PopupSurface.GroupLabel, the same final element exposes
data-popup-surface-group-label. It preserves consumer data attributes.

### CSS Variables

GroupLabel defines no public CSS variables.

## Link

### Props

AvatarMenuLinkProps preserves Base UI Navigation Menu Link props and native
anchor props, adds one required decorative icon, and changes the Powercoach
closeOnClick default.

| Prop                | Type                                               | Default  | Description                                                                       |
| ------------------- | -------------------------------------------------- | -------- | --------------------------------------------------------------------------------- |
| icon                | PopupSurfaceItemIcon                               | Required | Icône décorative en début de ligne, à la taille du menu.                          |
| active              | boolean                                            | false    | Marks the current page and keeps the shared row revealed.                         |
| closeOnClick        | boolean                                            | true     | Closes AvatarMenu after link activation; false preserves the open value.          |
| href                | Native anchor href                                 | None     | Supplies the destination; AvatarMenu does not construct routes from Item value.   |
| children            | React.ReactNode                                    | None     | Authoritative visible and accessible Link content.                                |
| className           | String or function receiving AvatarMenuLinkState   | None     | Resolves once and merges through the shared semantic and visual branches.         |
| style               | Object or function receiving AvatarMenuLinkState   | None     | Merges last on the one semantic Link and is not duplicated.                       |
| render              | ReactElement or callback receiving props and state | a        | Replaces the anchor for a ref-forwarding, prop-spreading router Link.             |
| native anchor props | Base UI ref-capable anchor props                   | None     | Native attributes, events, ARIA, data attributes, children, and ref pass through. |

Link compose PopupSurface.Item à la taille du menu avec l’icône obligatoire,
`iconPosition` à `start` et `contentInset` déduit à `start`. PopupSurface.Item
règle la taille de Text et du SVG, les marges intérieures verticales,
l’espacement et la largeur de la colonne d’icône. AvatarMenu applique
les dimensions de ligne décrites dans Behavior. Le texte commence juste
après la colonne d’icône, sans retrait supplémentaire. Le contenu complexe
peut augmenter la hauteur de la ligne.

Link passes reveal true while active and leaves reveal uncontrolled otherwise.
Inactive links therefore use PopupSurface hover and keyboard focus-visible
reveal. Link does not expose an AvatarMenu-specific RevealAnimation override.

PopupSurface owns the Link's one descendant RevealAnimation structure.
AvatarMenu preserves its complete current public inspection contract, including
data-motion, data-content-mode, data-unreveal-behavior, conditional
data-active-unreveal-behavior, the data-reveal structure attributes, and public
CSS variables. AvatarMenu does not expose unrevealBehavior, direction,
lifecycle callbacks, or geometry overrides on Link.

A render replacement remains the sole Base UI Link element. It must forward the
received ref, spread the received anchor props, and render the supplied children
once. PopupSurface duplicates only its internal semantic-free visual content,
not the router component, link role, events, or ref.

### Events

Link preserves native anchor and Base UI link-press behavior. closeOnClick true
requests Root closure through the existing link-press reason. Event details and
cancellation remain Base UI-owned.

### Data Attributes

Link conserve data-active de Base UI. PopupSurface.Item expose également
data-popup-surface-item, `data-size` à la taille du menu, data-icon-position
et data-content-inset à `start`, et data-revealed quand la révélation est active.
Its descendant RevealAnimation preserves the complete current RevealAnimation
data-attribute contract without mirroring those attributes onto the Link.

### CSS Variables

Link defines no public CSS variables. Its internal RevealAnimation retains the
complete current public RevealAnimation variables on owned descendants.

## Accessibility

AvatarMenu preserves Base UI Navigation Menu accessibility. Root is a nav,
List is a navigation list, Item associates Trigger and Content, Trigger is a
native button, Popup is the shared navigation container, and Link remains an
anchor or compatible router link. Each Content Group is a role group labeled by
its leading GroupLabel full name.

Every Trigger requires a non-empty aria-label because its Avatar image may be
decorative and its visible initials are not guaranteed to provide the intended
action name. The label names the action, such as Open Yann navigation.

Trigger composes Navigation Menu Trigger and Avatar.Root on one native button.
There is no nested button, duplicate Avatar Root, second trigger role, or custom
keyboard handler. Avatar.Image and Avatar.Fallback retain their current public
semantics inside that button.

`active` sur Trigger signale visuellement l’athlète actuel. Cet état ajoute
`data-active` et maintient la révélation, même lorsque `disableTranslation`
supprime le décalage. Il n’ajoute ni `aria-current`, ni état pressé ou
sélectionné et ne modifie pas la valeur de Root. Si le contexte l’exige, le
consommateur fournit une indication accessible distincte de l’athlète actuel.

Group and GroupLabel are AvatarMenu-owned semantic parts because Base UI
Navigation Menu provides no equivalent grouping primitives. Group owns role
group and aria-labelledby. GroupLabel owns the referenced generated or
consumer-supplied id, remains noninteractive, and supplies the current Avatar's
authoritative full name through children. PopupSurface contributes neutral Group
layout and presentation-agnostic GroupLabel composition only; it does not
generate ids, roles, relationships, registration, or focus behavior.

The nested Stripes is a visual wrapper inside Group and adds no role,
accessible-name source, hidden state, or custom data attribute of its own. Its
striped background is decorative while GroupLabel and Link children retain
their meaning. Removing or configuring Stripes through `stripesProps` does not
change the outer Group semantics, the GroupLabel relationship, Link focus, or
Link activation.

Link Icon is decorative through PopupSurface. Link children remain the visible
and accessible label. active preserves Base UI current-page data state.

A router Link replacement forwards every received prop and ref to its sole
anchor-compatible DOM element. RevealAnimation never duplicates the router
component, navigation action, link semantics, accessible name, focus target, or
events. The descendant RevealAnimation inspection structure does not change
that sole semantic ownership.

With vertical orientation, ArrowDown moves focus to the next enabled Trigger
and ArrowUp moves to the previous enabled Trigger. ArrowRight opens the focused
Trigger in LTR and ArrowLeft opens it in RTL. With horizontal orientation,
ArrowRight moves to the next enabled Trigger and ArrowLeft to the previous in
LTR; RTL reverses those focus directions so ArrowLeft moves next and ArrowRight
moves previous. ArrowDown opens the focused horizontal Trigger in both text
directions. Focus stops at the first and last enabled Trigger, the opening arrow
retains the Base UI list-navigation reason, and Enter and Space retain native
button activation. AvatarMenu adds no custom key handling.

Orientation does not change public semantics. Root remains nav, List remains
ul, Item remains li, and AvatarMenu adds no aria-orientation, menu, menubar,
selected, or orientation data-attribute contract. Root and List state callbacks
do not receive a custom orientation field.

Escape, outside press, focus movement, link press, and other dismissal paths
remain Base UI-owned. Reduced motion and data-instant do not change roles,
focus, keyboard mapping, accessible names, or final open state.

## Behavior

Root renders one Base UI Navigation Menu with immediate opening. orientation
defaults to vertical and also accepts horizontal. defaultValue and value
identify the open Item, not the active Trigger or current route. null means
closed. Controlled and uncontrolled APIs are not mixed.

Root transmet closeDelay à Base UI avec une valeur par défaut de 50ms.
Le survol d’un Trigger disponible demande immédiatement l’ouverture du menu
sans navigation (delay fixé à 0). closeDelay maintient brièvement Popup ouvert pendant
le passage du pointeur entre Trigger et Popup.

List lays Items in a non-wrapping column for vertical orientation and a
non-wrapping row for horizontal orientation. It preserves Base UI composite
focus order and disabled-item handling without looping. Item values must be
unique for stable controlled state. One Portal, Positioner, Popup, and Viewport
serve every Item.

Tous les Trigger d’une même barre composent Avatar.Root à la même taille
sur le bouton natif de Navigation Menu. Avatar conserve sa bordure et son
ombre. Image, Fallback, le chargement, Heading, RevealAnimation, l’inversion
du thème et la réduction des animations suivent le contrat public d’Avatar.

AvatarMenu does not recreate or freeze RevealAnimation motion, lifecycle,
clip-path endpoints, hidden resets, data attributes, or CSS variables. It
preserves the complete current RevealAnimation public contract through Avatar
and PopupSurface while owning only the effective Trigger and Link reveal targets
described below.

Les états actif et ouvert sont indépendants. Chacun suffit à maintenir la
révélation de l’avatar. En leur absence, Avatar détermine la révélation selon
le survol et le focus clavier.

Si `disableTranslation` est omise ou vaut `false`, l’avatar actif et celui
dont le menu est ouvert peuvent tous deux être décalés de 10 px. Popup suit
le décalage de l’avatar ouvert. Si la prop vaut `true`, tous les avatars
restent en place et Popup s’ouvre contre son avatar sans décalage. Aucune
bande de survol ni marge de collision supplémentaire ne subsiste. L’option
s’applique à toute la barre, quel que soit le mode d’ouverture du menu.

Dans les deux cas, Positioner privilégie la fin de ligne en vertical et le bas
en horizontal, avec un alignement au début et sans espace entre les bordures.
Base UI conserve la gestion des collisions.

PopupSurface.Root fournit l’ombre correspondant à la taille du menu
(`0.1875rem` en `md`). Le menu et les avatars conservent leurs bordures et
ombres indépendantes. Seul Viewport délimite Content.

For every non-null value change to a different non-null value, AvatarMenu uses
the previous and next Triggers' rendered physical positions on the orientation
axis. Vertical changes supply down or up. Horizontal changes supply right or
left, including the physical reversal produced by the owned RTL row. This
applies to Base UI interaction and external controlled state equally through
Content's existing activation-direction contract. Base UI retains outgoing
Content while its ending transition runs. Null transitions use Popup opening
and closing without a Content activation direction.

Content supplies intrinsic measurement. A one-line longest GroupLabel or Link
expands Popup until available width is reached. Longer text wraps within the
cap. Active Content height determines Popup height within available height.
Viewport clips simultaneously retained incoming and outgoing Content.

Content contains exactly one AvatarMenu Group. Group composes PopupSurface
Group while retaining AvatarMenu's role group and generated aria-labelledby
relationship. By default, its leading GroupLabel and following Links render
inside one nested Stripes div with public Stripes defaults. `stripesProps` true
retains those defaults, an object configures the nested Stripes through its
supported public props, and false removes the nested element without changing
the outer Group or its children. Stripes preserves its normal override
precedence from inherited variables through object variables to matching named
props.

GroupLabel nomme explicitement l’avatar et compose PopupSurface.GroupLabel.
Il reste non interactif, sans focus, activation, fermeture ni état de navigation.
Le Heading du nom et chaque PopupSurface.Item de Link reçoivent la taille du
menu. PopupSurface.Item conserve la gestion de Text, de l’icône et de la
révélation.

Seule la taille du menu détermine la hauteur minimale et les retraits logiques
communs à GroupLabel et Link. Le retrait de début aligne le nom et le texte
des liens après la colonne d’icône. Les équivalences en pixels supposent
une taille de police racine de 16 px.

| Taille du menu | Hauteur minimale              | Retrait de début | Retrait de fin   |
| -------------- | ----------------------------- | ---------------- | ---------------- |
| `xs`           | `calc(1.75rem - 2px)` (26 px) | 1.5rem (24 px)   | 0.5rem (8 px)    |
| `md`           | `calc(2.25rem - 2px)` (34 px) | 2rem (32 px)     | 0.625rem (10 px) |
| `xl`           | `calc(3rem - 2px)` (46 px)    | 2.25rem (36 px)  | 0.75rem (12 px)  |

Autocomplete conserve ses propres dimensions de ligne pour Item et GroupLabel.

active Link controls shared reveal true. Inactive Link leaves reveal
interaction-derived. closeOnClick true requests closure after ordinary
activation. false leaves the open value unchanged. href and router destination
remain consumer-owned.

Consumer className and style values merge on each public Base UI owner through
its state contract. Supported visual conflicts replace the corresponding
defaults and become consumer-owned. Semantic ownership, required Trigger label,
and decorative Icon safety retain final precedence.

## Motion

AvatarMenu utilise le moteur CSS dans les deux modes.

PopupSurface owns Popup opening and closing. Popup enters from scale 0.9 and
opacity 0 over 350ms with cubic-bezier(0.22, 1, 0.36, 1). It exits toward the
same endpoint over 150ms ease. transform-origin follows Base UI collision-aware
placement.

Avec `disableTranslation` à `true`, la translation de Trigger et de Popup
reste nulle à chaque étape, y compris sous `data-starting-style` et
`data-ending-style` pour Popup. Cette règle vaut pour les deux orientations
en LTR et en RTL, que l’avatar soit actif ou non. Les transitions d’échelle
et d’opacité de PopupSurface et la révélation restent inchangées.

Le tableau suivant décrit les valeurs de `translate` de Trigger et de Popup
lorsque `disableTranslation` est omise ou vaut `false`.

| Root orientation | Text direction | Trigger or Popup rest endpoint | Active-anchor Popup starting and ending | Non-active-anchor Popup starting and ending |
| ---------------- | -------------- | ------------------------------ | --------------------------------------- | ------------------------------------------- |
| vertical         | LTR            | translate: 10px 0              | translate: 10px 0                       | translate: 0 0                              |
| vertical         | RTL            | translate: -10px 0             | translate: -10px 0                      | translate: 0 0                              |
| horizontal       | LTR or RTL     | translate: 0 10px              | translate: 0 10px                       | translate: 0 0                              |

Dans ce mode par défaut, un avatar reste à zéro tant qu’il n’est ni actif ni
ouvert. L’un ou l’autre état suffit à atteindre la position du tableau.
Popup ouvert se place au même niveau. Si son avatar est inactif, Popup
passe de zéro à cette position à l’ouverture puis revient à zéro à la
fermeture. S’il est actif, Popup conserve le décalage de l’avatar pendant
tout le cycle, sans passer sur lui. Un changement de côté lié à une collision
ne modifie pas ce vecteur. Chaque changement de translation de Trigger ou
de Popup dure 150 ms avec `cubic-bezier(0.22, 1, 0.36, 1)`.

Quand le menu fermé s’ouvre sur un avatar déjà actif, Popup apparaît à
l’emplacement déterminé par Base UI pour cet avatar, sans trajet visible
depuis des coordonnées provisoires. L’animation CSS d’échelle et d’opacité de
PopupSurface se joue à cet emplacement.

Lors du passage d’un avatar ouvert à un autre, Positioner anime top, right,
bottom et left sur 300ms avec cubic-bezier(0.22, 1, 0.36, 1) le long de l’axe
de la barre. Ce mouvement vertical ou horizontal, le redimensionnement de
Popup et les transitions de Content restent identiques avec ou sans
`disableTranslation`. Sur l’axe perpendiculaire, Popup conserve son décalage
de 10 px par défaut, ou de 0 px avec `disableTranslation` à `true`.

Popup transitions width and height through PopupSurface's public layout timing
at 300ms with cubic-bezier(0.22, 1, 0.36, 1). Scale and opacity retain their
independent PopupSurface entry and exit durations.

Content transitions opacity over 175ms ease and translate over 300ms with
cubic-bezier(0.22, 1, 0.36, 1). data-starting-style and data-ending-style both
set opacity 0.

| Activation direction | Entering starting translate | Exiting ending translate |
| -------------------- | --------------------------- | ------------------------ |
| down                 | translateY(50%)             | translateY(-50%)         |
| up                   | translateY(-50%)            | translateY(50%)          |
| right                | translateX(50%)             | translateX(-50%)         |
| left                 | translateX(-50%)            | translateX(50%)          |

Every non-null value change to a different non-null value, including an external
controlled change, reports up or down from rendered physical position in
vertical orientation and right or left in horizontal orientation. The physical
horizontal result naturally reverses with the owned RTL row. Null-to-value and
value-to-null changes use Popup opening and closing rather than a directional
Content swap.

All movement uses CSS transitions. If open value changes before the previous
movement completes, Trigger and Popup orientation-dependent translate,
Positioner coordinates, Popup width and height, Content opacity, and Content
orientation-axis translate continue from their current computed values toward
the new target. No property resets to the previous Avatar or prior popup size.

Positioner data-instant disables coordinate transition, sets the descendant
PopupSurface layout duration to zero, and removes the axis-matched Content
spatial translation for that activation. It does not cancel a separate Trigger
or non-active-anchor Popup opening or closing orientation-dependent translation,
just as Popup opening or closing scale and opacity still follow the lifecycle
state unless reduced motion is also active.

Base UI keeps outgoing Content, Popup, and Portal subtrees mounted while their
detected transitions complete. onOpenChangeComplete reports the final open
boolean after the active Popup transition. Portal or Content keepMounted keeps
the closed or inactive subtree under Base UI hidden and interaction-inert rules.

Under reduced motion, Trigger and Popup orientation-dependent translate,
Positioner coordinates, Popup width and height, Popup scale and opacity, and
Content orientation-axis translate reach their target immediately. Content may
retain its 175ms non-spatial opacity transition, matching the approved Tabs
reduced-motion policy. Trigger Avatar and Link Item RevealAnimation independently
follow their complete current immediate reduced-motion lifecycle. AvatarMenu
does not redefine their clip-path endpoints, completion rules, or hidden reset.

## Use Cases

### UC-001 - Expose the AvatarMenu family

Given a consumer imports AvatarMenu, a direct part, or a documented type from
@powercoach/ui
When the public API is inspected
Then the twelve-part non-callable namespace and prefixed exports are available
without Arrow, Icon, or Backdrop

### UC-002 - Control or default the open Avatar

Given a consumer uses value and onValueChange, defaultValue, or null
When the open Item changes
Then Base UI controlled or uncontrolled value, reasons, cancellation,
completion, and one shared Popup lifecycle are preserved

### UC-003 - Navigate according to orientation

Given focus is on an enabled Trigger in vertical or horizontal orientation and
LTR or RTL
When an orientation arrow, opening arrow, Enter, or Space is pressed
Then Base UI moves focus without looping with ArrowDown and ArrowUp vertically,
ArrowRight and ArrowLeft horizontally in LTR, reversed ArrowLeft and ArrowRight
horizontally in RTL, opens vertically with the logical inline-end arrow, opens
horizontally with ArrowDown, and retains native button activation without custom
handlers

### UC-004 - Composer un seul bouton nommé par avatar

Given un Trigger avec un aria-label non vide et des enfants Image ou Fallback
When le bouton apparaît
Then un seul bouton natif de Navigation Menu compose Avatar.Root à la taille
d’avatar de Root, par défaut `md`, sans bouton imbriqué ni doublon sémantique.

### UC-005 - Maintenir la révélation de l’avatar actif ou ouvert

Given un avatar actif, ouvert, survolé ou ciblé au clavier
When AvatarMenu détermine sa révélation
Then l’état actif ou ouvert maintient la révélation. Sinon, Avatar la pilote
selon l’interaction. Avatar conserve le contrat public de RevealAnimation.
L’état actif seul ne modifie pas la valeur de Root et n’ouvre pas le menu.
Par défaut, il décale l’avatar et le survol reste stable dans la bande de 10 px
libérée par ce déplacement.

### UC-006 - Placer le menu avec le décalage par défaut

Given une barre verticale ou horizontale en LTR ou en RTL, près d’un bord,
avec `disableTranslation` omise ou à `false`
When Positioner détermine le placement du menu
Then l’ancre est la boîte de bordure initiale de Trigger. Le côté préféré
est la fin de ligne en vertical et le bas en horizontal, avec un alignement
au début et sans espace. La gestion des collisions réserve 10 px de plus
sur ce bord sans modifier `sideOffset`, les dimensions de l’ancre ou les
coordonnées de Positioner.

### UC-007 - Size Popup from active Content

Given active Content contains differently sized GroupLabel and Link labels
When Popup is measured
Then the longest GroupLabel or Link determines intrinsic width within available
width, overlong text wraps at the cap, and height follows Content within
available height

### UC-008 - Décaler par défaut les avatars actifs ou ouverts et leur menu

Given une barre verticale ou horizontale en LTR ou en RTL, avec
`disableTranslation` omise ou à `false`
When le menu s’ouvre ou se ferme sur un avatar actif ou inactif
Then un avatar actif ou ouvert se décale de 10 px vers la fin de ligne en
vertical ou vers le bas en horizontal. Les autres reviennent à zéro. Popup
garde ce décalage de l’ouverture à la fermeture si l’avatar reste actif.
Sinon, il passe de zéro à 10 px puis revient à zéro. Une collision ne change
pas la direction. Les translations durent 150 ms avec
`cubic-bezier(0.22, 1, 0.36, 1)`. Chaque élément conserve sa bordure et
son ombre.

### UC-009 - Navigate with active and closing Links

Given Link receives required Icon, href or router render, active, and optional
closeOnClick
When it is displayed or activated
Then it retains one Base UI link, active stays revealed, default true requests
closure, false preserves the open value, AvatarMenu never constructs routes,
and PopupSurface owns the complete current RevealAnimation motion and inspection
contract

### UC-010 - Présenter un lien avec icône et texte dans le menu par défaut

Given un menu de taille `md`
When un lien apparaît
Then PopupSurface.Item en `md` fournit Text en `sm`, la colonne d’icône au
début, RevealAnimation, les copies décoratives et la priorité des styles du
consommateur. AvatarMenu conserve les retraits `ps-8` et `pe-2.5` et une
hauteur minimale de 34 px à la taille de police racine par défaut. Les
dimensions d’Autocomplete restent indépendantes. AvatarMenu ne définit
ni le clip-path de RevealAnimation ni de réglage de la révélation.

### UC-011 - Déplacer et redimensionner le menu entre deux avatars

Given deux avatars à des positions différentes, avec des contenus de tailles
différentes
When le menu passe de l’un à l’autre
Then les coordonnées de Positioner le long de la barre, la largeur et la
hauteur de Popup évoluent sur 300 ms avec `cubic-bezier(0.22, 1, 0.36, 1)`.
Sur l’axe perpendiculaire, le décalage de Popup reste de 10 px par défaut
ou de zéro avec `disableTranslation` à `true`.

### UC-012 - Transition Content along the orientation axis

Given active Content changes between rendered Triggers through interaction or
an external controlled value change
When incoming and outgoing Content transition
Then AvatarMenu derives up or down vertically and right or left horizontally
from rendered physical position, including RTL reversal, exposes the result
through the existing Content state and data attribute, retains outgoing Content,
and uses the documented opposite translateY or translateX endpoints over 300ms
and opacity over 175ms while Viewport clips them

### UC-013 - Reverse interrupted movement

Given another Avatar opens before current movement or Content transition
completes
When every CSS property retargets
Then coordinates, dimensions, opacity, and translate continue from current
computed values without snapping to the previous Avatar or popup size,
including Trigger and Popup orientation-dependent translation

### UC-014 - Honor data-instant

Given Base UI marks Positioner data-instant
When anchor or Content changes
Then coordinate, Popup layout, and Content spatial transitions reach the new
target immediately for that activation while separate opening or closing
orientation-dependent translation, scale, and opacity retain their lifecycle
timing

### UC-015 - Respect reduced motion

Given reduced motion is active
When Popup opens, closes, moves, resizes, or swaps Content
Then scale, shared opacity, spatial movement, and layout reach their endpoints
immediately, including Trigger and Popup orientation-dependent translation,
while the approved 175ms Content opacity fade may remain and both
RevealAnimation instances follow their complete current immediate lifecycle

### UC-016 - Preserve close delay and transition completion

Given pointer intent leaves Trigger or Popup, Link closes, or Portal and Content
use keepMounted
When Base UI advances the lifecycle
Then configurable closeDelay defaults to 50ms, opening remains immediate,
outgoing nodes persist through detected transitions, completion reports final
open state, and kept closed nodes remain hidden and inert

### UC-017 - Preserve accessibility and render composition

Given Trigger, Popup, Content, or Link receives supported native props or render
composition
When AvatarMenu is inspected
Then Base UI roles, ARIA, ids, events, refs, focus, router navigation, and one
semantic element per part remain intact while copied visuals stay decorative
and each Avatar or PopupSurface composition preserves one complete descendant
RevealAnimation inspection structure

### UC-018 - Preserve consumer visual overrides and collision state

Given a public part receives supported className or style conflicts and
Positioner resolves a collision side
When presentation merges
Then consumer-owned conflicts win within documented boundaries, semantic and
safety rules remain, and data-side, data-align, dimensions, and public CSS
variables remain inspectable

### UC-019 - Nommer un groupe de liens par le nom complet

Given Root sans `size` et Content avec un Group, un GroupLabel puis des liens
When le menu s’ouvre
Then Group et GroupLabel composent leurs homologues PopupSurface sur les mêmes
éléments finaux. Le groupe tire son nom du nom complet via aria-labelledby.
Stripes entoure par défaut le nom et les liens. GroupLabel reste non interactif.
Son Heading `md` de ton `muted`, centré sans marge intérieure verticale,
s’aligne sur la ligne de base des initiales. GroupLabel et Link gardent
`ps-8`, `pe-2.5` et une hauteur minimale de 34 px à la taille de police racine
par défaut. Avec les bordures, une ligne simple atteint les 36 px de l’avatar.
Le focus, l’activation et la fermeture suivent le comportement de Base UI Link.

### UC-020 - Configure or remove Group Stripes

Given Group receives omitted, true, false, or object `stripesProps`
When Group renders its one leading GroupLabel and following Links
Then omitted or true wraps those children in default Stripes, an object wraps
them in Stripes with the supported public props and normal override precedence,
false renders them directly inside the outer PopupSurface Group, and every form
preserves the same outer role group, aria-labelledby relationship, public Group
props, and Link interaction

### UC-021 - Choose vertical or horizontal orientation

Given Root receives omitted, vertical, or horizontal orientation
When AvatarMenu renders
Then omitted orientation resolves to vertical, List owns the matching
non-wrapping column or row, Positioner uses logical inline-end vertically or
physical bottom horizontally with start alignment and zero gap, Base UI owns the
orientation-specific keyboard contract, and Root and List expose no custom
orientation state field, data attribute, ARIA role, or additional orientation
type

### UC-022 - Activer le bouton visé pendant l’apparition du menu

Given le survol d’un avatar dont le bouton est disponible ouvre immédiatement
son menu sans déclencher de clic
When l’utilisateur presse puis relâche le pointeur au même endroit sur cet
avatar pendant l’apparition du menu
Then seul le bouton de cet avatar reçoit exactement un clic et aucun lien du
menu ne s’active. Un lien visé directement reste utilisable.

### UC-023 - Ouvrir le menu à sa position dès la première image visible

Given le menu est fermé, un avatar est déjà actif et la barre verticale en
lecture de gauche à droite dispose de la place nécessaire à droite de cet avatar
When l’utilisateur survole cet avatar
Then le menu s’ouvre immédiatement sans navigation, à droite de l’avatar et
aligné sur son bord supérieur dès la première image visible. L’animation
d’échelle et d’opacité se déroule sur place, sans trajet depuis le coin de la
page ni passage sur l’avatar ou les éléments situés au-dessus.

### UC-024 - Ouvrir et fermer le menu sans décaler les avatars

Given une barre verticale ou horizontale en LTR ou en RTL avec
`disableTranslation` à `true`, un avatar actif et un avatar inactif
When l’utilisateur survole l’un ou l’autre puis ferme son menu
Then le menu s’ouvre immédiatement et tous les avatars restent en place.
Popup garde une translation nulle dès la première image visible, pendant
l’ouverture et jusqu’à la fermeture. La révélation, le clic sur l’avatar et
les transitions CSS d’échelle et d’opacité du menu sont préservés.
La cible de survol du bouton ne s’étend pas sur les 10 px voisins.

### UC-025 - Utiliser tout l’espace disponible près d’un bord

Given `disableTranslation` à `true` et assez de place du côté préféré pour
le menu et son `collisionPadding`, avec moins de 10 px de marge restante
When le menu s’ouvre près de ce bord
Then il reste du côté préféré contre l’avatar, sans réserve supplémentaire
de 10 px. Si l’espace devient insuffisant, Base UI conserve ses ajustements
avec la marge de collision par défaut ou celle fournie par le consommateur.

### UC-026 - Passer d’un avatar à l’autre sans décalage

Given `disableTranslation` à `true` et le menu ouvert sur un avatar actif
When l’utilisateur survole un autre avatar dont le contenu est de taille
différente, puis revient au premier
Then les avatars restent en place et la translation de Popup reste nulle.
Positioner suit les avatars le long de la barre, Popup change de taille et
Content conserve ses transitions de déplacement et d’opacité.

### UC-027 - Choisir une taille commune

Given une barre avec plusieurs avatars et `size` à `xs`, `md` ou `xl`
When l’utilisateur ouvre le menu de chaque avatar
Then tous les Avatar.Root, PopupSurface.Root, le Heading de GroupLabel et
chaque PopupSurface.Item reçoivent la taille choisie. Popup et Link exposent
cette valeur dans `data-size`. Le raccourci accepte uniquement ces trois
tailles sans conversion.

### UC-028 - Dissocier les avatars du menu

Given une prop `size` avec des champs `avatar` et `popup` facultatifs
When le consommateur choisit une des sept tailles d’Avatar et une des trois
tailles de PopupSurface ou omet une taille
Then les dimensions, les marges intérieures, les initiales et l’ombre de
chaque avatar suivent uniquement `avatar`. Le menu, son ombre, le nom et les
liens suivent uniquement `popup`. Avec `{ avatar: '2xl', popup: 'xs' }`,
tous les avatars sont en `2xl` et le menu reste en `xs`. Un champ omis vaut
`md`. Un objet vide et l’absence de `size` produisent le même rendu en `md`.

### UC-029 - Aligner le nom et les liens selon la taille du menu

Given une police racine de 16 px et les bordures par défaut
When le menu s’ouvre en `xs`, `md` ou `xl`
Then GroupLabel et Link suivent les hauteurs minimales de 26, 34 ou 46 px
et les retraits de début et de fin de 24 et 8 px, 32 et 10 px ou 36 et 12 px
respectivement. Le nom s’aligne sur le texte des liens. À tailles égales,
une ligne simple avec les bordures atteint la hauteur de l’avatar. Changer
uniquement la taille des avatars conserve les dimensions des lignes.
