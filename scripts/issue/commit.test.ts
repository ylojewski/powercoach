import { type ExecFileSyncOptions } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { commit } from './commit'
import { git, issueTitle } from './intent'

vi.mock('node:child_process', async (original) => {
  const { execFileSync } = await original<typeof import('node:child_process')>()
  return {
    execFileSync(file: string, args: string[], options: ExecFileSyncOptions) {
      // Keep Git's errors and hook output, skip the temporary commit summary.
      if (file === 'git' && args[0] === 'commit') {
        return execFileSync(file, ['commit', '--quiet', ...args.slice(1)], options)
      }
      return execFileSync(file, args, options)
    }
  }
})

vi.mock('./intent', async (original) => ({
  ...(await original<typeof import('./intent')>()),
  issueTitle: vi.fn()
}))

const branch = 'fix/api/handle-errors'
const title = 'fix(api): handle errors'
const body = 'Closes #42\nFrom fix/api/handle-errors'

beforeEach(() => {
  const root = mkdtempSync(join(tmpdir(), 'issue-commit-'))
  onTestFinished(() => rmSync(root, { force: true, recursive: true }))
  for (const key of Object.keys(process.env)) {
    if (key.startsWith('GIT_')) vi.stubEnv(key, undefined)
  }
  vi.stubEnv('GIT_CONFIG_GLOBAL', '/dev/null')
  vi.stubEnv('GIT_CONFIG_NOSYSTEM', '1')
  vi.stubEnv('GIT_DIR', join(root, '.git'))
  vi.stubEnv('GIT_WORK_TREE', root)
  git('init', '-b', branch)
  git('config', 'user.email', 'test@example.com')
  git('config', 'user.name', 'Test')
  git('commit', '--allow-empty', '-m', 'Initial')
  writeFileSync(join(root, 'staged.txt'), 'staged')
  git('add', 'staged.txt')
  writeFileSync(join(root, 'unstaged.txt'), 'unstaged')
  vi.mocked(issueTitle).mockReset().mockResolvedValue(title)
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

it('commits only staged files with the issue title and exactly two body lines', async () => {
  await commit(['42'])
  expect(issueTitle).toHaveBeenCalledExactlyOnceWith(42)
  expect(git('show', '-s', '--format=%B', 'HEAD')).toBe(title + '\n\n' + body)
  expect(git('ls-tree', '--name-only', 'HEAD')).toBe('staged.txt')
})

it('preserves the original title and reads back the body for a normalized branch', async () => {
  const original = 'feat(manager): gérer l’équipe'
  const normalized = 'feat/manager/gerer-l-equipe'
  git('branch', '-m', normalized)
  vi.mocked(issueTitle).mockResolvedValue(original)
  await commit(['42'])
  expect(git('show', '-s', '--format=%s', 'HEAD')).toBe(original)
  await commit(['--pr-body', '42', normalized, git('rev-parse', 'HEAD')])
  expect(process.stdout.write).toHaveBeenCalledExactlyOnceWith(`Closes #42\nFrom ${normalized}`)
  expect(issueTitle).toHaveBeenCalledOnce()
})

it('rejects a detached HEAD', async () => {
  git('switch', '-q', '--detach')
  await expect(commit(['42'])).rejects.toThrow('detached')
})

it('rejects an invalid branch', async () => {
  git('branch', '-m', 'main')
  await expect(commit(['42'])).rejects.toThrow('type/scope/slug')
})

it('leaves staged work intact when the title has changed since startup', async () => {
  await expect(commit(['42', '--expect-title', 'fix(api): original title'])).rejects.toThrow(
    'title changed'
  )
  expect(git('rev-list', '--count', 'HEAD')).toBe('1')
  expect(git('diff', '--cached', '--name-only')).toBe('staged.txt')
  await commit(['42', '--expect-title', title])
  expect(git('show', '-s', '--format=%B', 'HEAD')).toBe(title + '\n\n' + body)
})

it('does not silently ignore a missing expected title', async () => {
  await expect(commit(['42', '--expect-title'])).rejects.toThrow()
  expect(issueTitle).not.toHaveBeenCalled()
})

it('propagates a failed Git hook without creating a commit', async () => {
  const hook = git('rev-parse', '--git-path', 'hooks/commit-msg')
  writeFileSync(hook, '#!/bin/sh\nexit 1\n', { mode: 0o755 })
  await expect(commit(['42'])).rejects.toThrow()
  expect(git('rev-list', '--count', 'HEAD')).toBe('1')
})

it.each([{ args: ['42'] }, { args: ['42', '--expect-title', title] }])(
  'skips Git hooks with --no-verify $args',
  async ({ args }) => {
    for (const name of ['pre-commit', 'commit-msg']) {
      const hook = git('rev-parse', '--git-path', 'hooks/' + name)
      writeFileSync(hook, '#!/bin/sh\nexit 1\n', { mode: 0o755 })
    }
    await commit(['--no-verify', ...args])
    expect(git('show', '-s', '--format=%B', 'HEAD')).toBe(title + '\n\n' + body)
    expect(git('ls-tree', '--name-only', 'HEAD')).toBe('staged.txt')
  }
)

it('still rejects a changed issue title with --no-verify', async () => {
  await expect(
    commit(['--no-verify', '42', '--expect-title', 'fix(api): original title'])
  ).rejects.toThrow('title changed')
  expect(git('rev-list', '--count', 'HEAD')).toBe('1')
})

it('prints the saved commit body verbatim even after HEAD changes, without another issue read', async () => {
  git('commit', '-m', title, '-m', body)
  const sha = git('rev-parse', 'HEAD')
  git('commit', '--allow-empty', '-m', 'Another commit')
  await commit(['--pr-body', '42', branch, sha])
  expect(process.stdout.write).toHaveBeenCalledExactlyOnceWith(body)
  expect(issueTitle).not.toHaveBeenCalled()
  expect(git('rev-list', '--count', 'HEAD')).toBe('3')
})

it.each([
  ['leading blank line', '\n' + body],
  ['trailing blank line', body + '\n\n'],
  ['extra text', body + '\nExtra text'],
  ['trailing space', body + ' '],
  ['wrong issue', body.replace('#42', '#99')],
  ['wrong branch', body.replace(branch, 'main')]
])('rejects a mismatched PR body (%s)', async (_, message) => {
  git('commit', '--cleanup=verbatim', '-m', title, '-m', message)
  await expect(commit(['--pr-body', '42', branch, git('rev-parse', 'HEAD')])).rejects.toThrow(
    'Blocked'
  )
  expect(process.stdout.write).not.toHaveBeenCalled()
})

it.each([[], ['42', branch, 'HEAD'], ['42', '', 'a'.repeat(40)], ['42', branch, '']])(
  'rejects invalid PR arguments (%j)',
  async (...args) => {
    await expect(commit(['--pr-body', ...args])).rejects.toThrow('Usage')
  }
)
