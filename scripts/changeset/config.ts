import { copyFileSync, mkdirSync, renameSync, rmSync } from 'node:fs'
import process from 'node:process'

const sharedConfig = require.resolve('@powercoach/config/changeset.config.json')
const configPath = '.changeset/config.json'
const temporaryPath = `${configPath}.${process.pid}.tmp`

mkdirSync('.changeset', { recursive: true })

try {
  copyFileSync(sharedConfig, temporaryPath)
  renameSync(temporaryPath, configPath)
} finally {
  rmSync(temporaryPath, { force: true })
}
