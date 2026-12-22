import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { checkout } from './checkout'
import { git, issueTitle } from './intent'

vi.mock('./intent', async (original) => ({
  ...(await original<typeof import('./intent')>()),
  issueTitle: vi.fn()
}))

const title = 'feat(manager): gérer l’équipe'
const branch = 'feat/manager/gerer-l-equipe'

beforeEach(() => {
  const root = mkdtempSync(join(tmpdir(), 'issue-checkout-'))
  onTestFinished(() => rmSync(root, { force: true, recursive: true }))
  for (const key of Object.keys(process.env)) {
    if (key.startsWith('GIT_')) vi.stubEnv(key, undefined)
  }
  vi.stubEnv('GIT_CONFIG_GLOBAL', '/dev/null')
  vi.stubEnv('GIT_CONFIG_NOSYSTEM', '1')
  const origin = join(root, 'origin.git')
  git('init', '--bare', '-b', 'main', origin)
  vi.stubEnv('GIT_DIR', join(root, '.git'))
  vi.stubEnv('GIT_WORK_TREE', root)
  git('init', '-b', 'main')
  git('config', 'user.email', 'test@example.com')
  git('config', 'user.name', 'Test')
  git('commit', '--allow-empty', '-m', 'Initial')
  git('remote', 'add', 'origin', origin)
  vi.mocked(issueTitle).mockReset().mockResolvedValue('feat(manager): Example change')
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

it('fetches the main ref and prints the matching SHA without reading an issue', async () => {
  git('push', '-q', 'origin', 'main')
  git('update-ref', '-d', 'refs/remotes/origin/main')
  const sha = git('rev-parse', 'HEAD')
  await checkout(['--check-main'])
  expect(console.log).toHaveBeenCalledExactlyOnceWith(sha)
  expect(git('rev-parse', 'origin/main')).toBe(sha)
  expect(issueTitle).not.toHaveBeenCalled()
})

it('blocks if main is missing on origin', async () => {
  await expect(checkout(['--check-main'])).rejects.toThrow('could not refresh')
  expect(console.log).not.toHaveBeenCalled()
})

it.each(['ahead', 'behind'])('blocks when main is %s and leaves HEAD unchanged', async (state) => {
  git('push', '-q', 'origin', 'main')
  git('commit', '--allow-empty', '-m', 'Change')
  if (state === 'behind') {
    git('push', '-q', 'origin', 'main')
    git('reset', '--soft', 'HEAD^')
  }
  const sha = git('rev-parse', 'HEAD')
  await expect(checkout(['--check-main'])).rejects.toThrow('same commit')
  expect(git('rev-parse', 'HEAD')).toBe(sha)
  expect(console.log).not.toHaveBeenCalled()
})

it.each([
  ['-c', 'another'],
  ['--detach', 'HEAD']
])('blocks outside main (%s)', async (...args) => {
  git('switch', '-q', ...args)
  await expect(checkout(['--check-main'])).rejects.toThrow('current branch')
})

it.each([
  ['feat(manager): gérer l’équipe', 'feat/manager/gerer-l-equipe'],
  ['fix(ui): État / focus & taille…', 'fix/ui/etat-focus-taille'],
  ['chore(db): créer l’œuvre #12', 'chore/db/creer-l-oeuvre-12'],
  ['refactor(api): preserve_v1-path', 'refactor/api/preserve_v1-path']
])('normalizes only the branch name for %s', async (title, branch) => {
  vi.mocked(issueTitle).mockResolvedValue(title)
  await checkout(['42'])
  expect(console.log).toHaveBeenCalledExactlyOnceWith(branch)
  expect(git('branch', '--show-current')).toBe(branch)
})

it('does not switch branches when normalization leaves no usable slug', async () => {
  vi.mocked(issueTitle).mockResolvedValue('fix(api): …')
  await expect(checkout(['42'])).rejects.toThrow('slug')
  expect(git('branch', '--show-current')).toBe('main')
  expect(console.log).not.toHaveBeenCalled()
})

it('previews the branch without switching or fetching, ignoring tags and stale tracking refs', async () => {
  git('tag', branch)
  git('push', '-q', 'origin', 'refs/tags/' + branch, 'HEAD:refs/heads/archive/refs/heads/' + branch)
  git('update-ref', 'refs/remotes/origin/' + branch, 'HEAD')
  const refs = git('show-ref')
  await checkout(['--check-title', '42', title])
  expect(console.log).toHaveBeenCalledExactlyOnceWith(branch)
  expect(issueTitle).not.toHaveBeenCalled()
  expect(git('branch', '--show-current')).toBe('main')
  expect(git('show-ref')).toBe(refs)
})

it('blocks a local collision before contacting origin, including after accent normalization', async () => {
  git('branch', branch)
  git('remote', 'remove', 'origin')
  await expect(checkout(['--check-title', '42', title])).rejects.toThrow(
    `La branche « ${branch} » existe déjà en local`
  )
  expect(console.log).not.toHaveBeenCalled()
  expect(git('branch', '--show-current')).toBe('main')
})

it('reports a remote-only collision on stderr before startup without relying on a tracking ref', () => {
  git('push', '-q', 'origin', 'HEAD:refs/heads/' + branch)
  git('update-ref', '-d', 'refs/remotes/origin/' + branch)
  const refs = git('show-ref')
  const result = spawnSync(
    process.execPath,
    ['--import', 'tsx', 'scripts/issue/checkout.ts', '--check-title', '42', title],
    { encoding: 'utf8' }
  )
  expect(result.status).toBe(1)
  expect(result.stdout).toBe('')
  expect(result.stderr).toContain(
    `issue:checkout: Blocked: La branche « ${branch} » existe déjà sur origin`
  )
  expect(result.stderr).toContain('Reprenez la livraison')
  expect(git('show-ref')).toBe(refs)
})

it('distinguishes an unreachable origin from a free branch without revealing its URL', async () => {
  git('remote', 'set-url', 'origin', '/missing/private-repository.git')
  await expect(checkout(['--check-title', '42', title])).rejects.toThrow(
    new Error(
      `Blocked: Impossible de vérifier la branche « ${branch} » sur origin. Vérifiez votre accès à origin et réessayez.`
    )
  )
  expect(console.log).not.toHaveBeenCalled()
  expect(git('branch', '--show-current')).toBe('main')
})

it('does not assume the branch is available when Git cannot inspect the local repository', async () => {
  vi.stubEnv('GIT_DIR', '/missing/local-repository.git')
  vi.mocked(issueTitle).mockResolvedValue(title)
  await expect(checkout(['42', '--expect-title', title])).rejects.toThrow(
    `Impossible de vérifier la branche « ${branch} » en local`
  )
  expect(console.log).not.toHaveBeenCalled()
})

it('blocks a branch pushed on origin between preview and delivery checkout', async () => {
  vi.mocked(issueTitle).mockResolvedValue(title)
  await checkout(['--check-title', '42', title])
  git('push', '-q', 'origin', 'HEAD:refs/heads/' + branch)
  const head = git('rev-parse', 'HEAD')
  await expect(checkout(['42', '--expect-title', title])).rejects.toThrow(
    `La branche « ${branch} » existe déjà sur origin`
  )
  expect(git('branch', '--show-current')).toBe('main')
  expect(git('branch', '--list', branch)).toBe('')
  expect(git('rev-parse', 'HEAD')).toBe(head)
  expect(console.log).toHaveBeenCalledExactlyOnceWith(branch)
})

it('preserves the single-number checkout outside delivery', async () => {
  vi.mocked(issueTitle).mockResolvedValue(title)
  git('push', '-q', 'origin', 'HEAD:refs/heads/' + branch)
  await checkout(['42'])
  expect(git('branch', '--show-current')).toBe(branch)
})

it('leaves the current delivery branch intact if the creation step is repeated on resume', async () => {
  vi.mocked(issueTitle).mockResolvedValue(title)
  await checkout(['42', '--expect-title', title])
  git('commit', '--allow-empty', '-m', 'Work in progress')
  const head = git('rev-parse', 'HEAD')
  await expect(checkout(['42', '--expect-title', title])).rejects.toThrow('existe déjà en local')
  expect(git('branch', '--show-current')).toBe(branch)
  expect(git('rev-parse', 'HEAD')).toBe(head)
})

it.each([
  ['fix(api): …', 'slug'],
  ['feat(manager): Gérer l’équipe', 'subject-case'],
  ['fix(ui): conserver la taille.', 'subject-full-stop'],
  ['feat(manager): ' + 'x'.repeat(85), 'footer-max-line-length'],
  ['feat(db): ' + 'x'.repeat(91), 'header-max-length']
])('rejects unusable delivery titles before startup (%s)', async (title, rule) => {
  await expect(checkout(['--check-title', '42', title])).rejects.toThrow(rule)
  expect(issueTitle).not.toHaveBeenCalled()
  expect(console.log).not.toHaveBeenCalled()
  expect(git('branch', '--show-current')).toBe('main')
})

it('blocks if the commit message check cannot run', async () => {
  vi.stubEnv('PATH', '/nonexistent')
  await expect(checkout(['--check-title', '42', 'fix(ui): example'])).rejects.toThrow('ENOENT')
  expect(console.log).not.toHaveBeenCalled()
})

it.each([
  ['--check-title', '42'],
  ['--check-title', '42', ''],
  ['--check-title', '42', 'bad'],
  ['--check-title', '42', 'fix(api): lost trailing space '],
  ['42', '--expect-title']
])('requires an exact title for a delivery check (%s)', async (...args) => {
  await expect(checkout(args)).rejects.toThrow()
  expect(issueTitle).not.toHaveBeenCalled()
})

it('blocks a different title, even when both titles would produce the same branch', async () => {
  vi.mocked(issueTitle).mockResolvedValue('feat(manager): gerer')
  await expect(checkout(['42', '--expect-title', 'feat(manager): gérer'])).rejects.toThrow(
    'title changed'
  )
  expect(git('branch', '--format=%(refname:short)')).toBe('main')
  expect(console.log).not.toHaveBeenCalled()
  await checkout(['42', '--expect-title', 'feat(manager): gerer'])
  expect(git('branch', '--show-current')).toBe('feat/manager/gerer')
})

it('creates the issue branch at HEAD and refuses to reuse it', async () => {
  const sha = git('rev-parse', 'HEAD')
  await checkout(['42'])
  expect(issueTitle).toHaveBeenCalledExactlyOnceWith(42)
  expect(console.log).toHaveBeenCalledExactlyOnceWith('feat/manager/example-change')
  expect(git('branch', '--show-current')).toBe('feat/manager/example-change')
  expect(git('rev-parse', 'HEAD')).toBe(sha)
  git('switch', '-q', 'main')
  await expect(checkout(['42'])).rejects.toThrow()
  expect(git('branch', '--show-current')).toBe('main')
})
