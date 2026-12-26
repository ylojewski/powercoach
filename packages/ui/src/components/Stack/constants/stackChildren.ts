import { Autocomplete } from '../../Autocomplete'
import { Button } from '../../Button'
import { Card } from '../../Card'
import { CardPicker } from '../../CardPicker'
import { Field } from '../../Field'
import { Heading } from '../../Heading'
import { Hint } from '../../Hint'
import { Input } from '../../Input'
import { Text } from '../../Text'
import { type StackProfile } from './stackBoxVariants'

export const STACK_CHILDREN = [
  [Heading, 'heading', 'heading'],
  [Hint, 'description'],
  [Text, 'paragraph', 'text'],
  [Field.Root, 'field'],
  [Input.Root, 'field'],
  [Autocomplete.Root, 'field'],
  [CardPicker.Root, 'field'],
  [Button, 'actions'],
  [Card.Root, 'neutral', 'card']
] as const satisfies readonly [unknown, StackProfile, string?][]
