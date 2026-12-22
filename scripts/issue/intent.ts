import { execFileSync } from 'node:child_process'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'

import { Octokit } from '@octokit/rest'

export async function run(url: string, command: (args: string[]) => Promise<void>) {
  const script = fileURLToPath(url)
  if (process.argv[1] !== script) return
  try {
    await command(process.argv.slice(2))
  } catch (error) {
    console.error(
      'issue:%s: %s',
      basename(script, '.ts'),
      error instanceof Error ? error.message : error
    )
    process.exitCode = 1
  }
}

export function git(...args: string[]) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: 'pipe' }).replace(/\n+$/, '')
}

export function issueNumber(args: string[]) {
  const [id] = args
  if (args.length !== 1 || !id || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    throw new Error('Expected one positive issue number.')
  }
  return Number(id)
}

async function readIssue(number: number) {
  const origin = git('remote', 'get-url', 'origin')
  const github =
    /^(?:(?:https?|ssh|git):\/\/(?:[^/@]+@)?github\.com(?::\d+)?\/|(?:[^/@:]+@)?github\.com:)([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/
  const [, owner, repo] = github.exec(origin) ?? []
  if (!owner || !repo) throw new Error('The origin remote must point to a github.com repository.')

  const get = (auth?: string) =>
    new Octokit({ auth }).rest.issues.get({ issue_number: number, owner, repo })
  const token = process.env.GITHUB_TOKEN || undefined
  const { data } = await get(token).catch((error: unknown) => {
    if (!token || !(error instanceof Error && 'status' in error && error.status === 401))
      throw error
    console.warn('GitHub rejected GITHUB_TOKEN (401). Retrying public read once.')
    return get()
  })
  if (data.pull_request) throw new Error('Expected a GitHub issue. Received a pull request.')
  const repository = `https://api.github.com/repos/${owner}/${repo}`
  if (data.number !== number || data.repository_url?.toLowerCase() !== repository.toLowerCase()) {
    throw new Error(`Blocked: expected issue #${number} from origin (${owner}/${repo}).`)
  }
  return data
}

export async function issueTitle(id: number) {
  const { title } = await readIssue(id)
  if (!/^[a-z]+\([a-z]+\): .+$/.test(title)) {
    throw new Error('Expected an issue title like "fix(api): handle errors".')
  }
  return title
}

export async function intent(args: string[]) {
  const delivery = args[0] === '--delivery'
  const number = issueNumber(delivery ? args.slice(1) : args)
  const { body, title } = await readIssue(number)
  if (!body?.trim()) throw new Error('Expected a nonempty issue description.')
  if (!delivery) {
    process.stdout.write(body)
    return
  }

  const conventional =
    /^(?:feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)\((manager|api|db|ui)\): \S.*$/
  const area = conventional.exec(title)?.[1]
  if (!area) {
    throw new Error('Expected a conventional issue title with area manager, api, db or ui.')
  }
  process.stdout.write(JSON.stringify({ area, body, number, title }))
}

run(import.meta.url, intent)
