import { athletesTable, slugColumn } from './athletes'

export * from './index'

// Drizzle Kit must see ordinary text. A stored expression would change on every rename.
export const athletes = athletesTable(slugColumn())
