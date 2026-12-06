import { ApplicationError } from './ApplicationError'

export class CoachOrganizationNotFoundError extends ApplicationError {
  constructor(organizationId: number, email: string) {
    super(`Organization "${organizationId}" not found for coach "${email}"`, 404)
  }
}
