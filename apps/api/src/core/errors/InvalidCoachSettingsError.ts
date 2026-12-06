import { ApplicationError } from './ApplicationError'

export class InvalidCoachSettingsError extends ApplicationError {
  constructor(email: string) {
    super(`Coach settings for "${email}" are invalid`, 500)
  }
}
