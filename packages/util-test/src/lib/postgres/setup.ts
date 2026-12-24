import { inject } from 'vitest'

// Tests must never fall back to the developer's connection string.
delete process.env.DATABASE_URL
process.env.npm_package_version = inject('packageVersion')
