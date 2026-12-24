import { type RosterQuerystring } from '../schemas'

export function parseOrganizationId({ organizationId }: RosterQuerystring): number | undefined {
  return organizationId === undefined ? undefined : Number.parseInt(organizationId, 10)
}
