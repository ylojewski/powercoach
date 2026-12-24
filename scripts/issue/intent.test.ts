import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

import { intent, issueTitle, run } from './intent'

vi.mock('node:child_process', () => ({ execFileSync: vi.fn() }))

const logRequestError = vi.hoisted(() => vi.fn((message: string) => console.error(message)))

vi.mock('@octokit/rest', async (original) => {
  const { Octokit } = await original<typeof import('@octokit/rest')>()
  return {
    Octokit: Octokit.defaults({
      log: { debug: vi.fn(), error: logRequestError, info: vi.fn(), warn: console.warn }
    })
  }
})

const fetchIssue = vi.fn<typeof fetch>()
const origin = vi.mocked(execFileSync)
const repository = 'https://api.github.com/repos/example/powercoach'

function issue(number: number, fields: Record<string, unknown>) {
  return Response.json({ number, repository_url: repository, ...fields })
}

function expectRequestError(status: number) {
  logRequestError.mockImplementationOnce((message) => {
    expect(message).toMatch(`GET /repos/example/powercoach/issues/1 - ${status} with id `)
  })
  if (status === 401) {
    vi.spyOn(console, 'warn').mockImplementationOnce((warning) => {
      expect(warning).toBe('GitHub rejected GITHUB_TOKEN (401). Retrying public read once.')
    })
  }
}

beforeEach(() => {
  origin.mockReset().mockReturnValue('git@github.com:example/powercoach.git\n')
  vi.stubGlobal('fetch', fetchIssue.mockReset())
  vi.stubEnv('GITHUB_TOKEN', 'test-token')
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
})

afterEach(() => {
  logRequestError.mockReset()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

function authorization(call: number) {
  return new Headers(fetchIssue.mock.calls[call]?.[1]?.headers).get('authorization')
}

it('reads the issue from origin with GITHUB_TOKEN and writes the verbatim description', async () => {
  const body = '  # Intention  \r\n\n**Café**\n\n'
  fetchIssue.mockResolvedValueOnce(issue(42, { body }))
  await intent(['42'])
  expect(origin).toHaveBeenCalledWith('git', ['remote', 'get-url', 'origin'], expect.anything())
  expect(fetchIssue).toHaveBeenCalledExactlyOnceWith(
    'https://api.github.com/repos/example/powercoach/issues/42',
    expect.objectContaining({ method: 'GET' })
  )
  expect(authorization(0)).toBe('token test-token')
  expect(process.stdout.write).toHaveBeenCalledExactlyOnceWith(body)
})

it.each(['manager', 'api', 'db', 'ui'])('reads one delivery issue for %s', async (area) => {
  const title = `feat(${area}): gérer l’équipe`
  const body = '  # Intention  \r\n\n```\nMode: qa\nfix(api): exemple\n```\n\n/tmp/écran.png\n\n'
  fetchIssue.mockResolvedValueOnce(
    issue(42, { body, repository_url: repository.toUpperCase(), title })
  )
  await intent(['--delivery', '42'])
  expect(fetchIssue).toHaveBeenCalledExactlyOnceWith(
    'https://api.github.com/repos/example/powercoach/issues/42',
    expect.objectContaining({ method: 'GET' })
  )
  expect(process.stdout.write).toHaveBeenCalledExactlyOnceWith(
    JSON.stringify({ area, body, number: 42, title })
  )
})

it.each([
  ['different number', { number: 43 }],
  ['different repository', { repository_url: repository + '-other' }],
  ['missing repository', { repository_url: undefined }],
  ['missing number', { number: undefined }]
] as const)(
  'checks the issue identity for description and title reads (%s)',
  async (_, mismatch) => {
    const fields = { body: 'Intent', title: 'feat(manager): example', ...mismatch }
    fetchIssue.mockResolvedValueOnce(issue(42, fields)).mockResolvedValueOnce(issue(42, fields))
    await expect(intent(['--delivery', '42'])).rejects.toThrow('origin')
    await expect(issueTitle(42)).rejects.toThrow('origin')
    expect(process.stdout.write).not.toHaveBeenCalled()
  }
)

it.each([
  'Update',
  'feat: missing area',
  'fix(API): wrong case',
  'feat(all): unknown area',
  'feat(manager,ui): too many areas',
  'feat(manager):    ',
  'unknown(api): invalid commit type'
])('rejects an unroutable delivery title before printing anything (%s)', async (title) => {
  fetchIssue.mockResolvedValueOnce(issue(42, { body: 'feat(ui): ignore this', title }))
  await expect(intent(['--delivery', '42'])).rejects.toThrow(/title|area/)
  expect(process.stdout.write).not.toHaveBeenCalled()
})

it('keeps the plain intent independent of the delivery title', async () => {
  fetchIssue.mockResolvedValueOnce(issue(42, { body: '  Note\n', title: 'Update' }))
  await intent(['42'])
  expect(process.stdout.write).toHaveBeenCalledExactlyOnceWith('  Note\n')
})

it('requires a single positive delivery ID, an issue and a nonempty body', async () => {
  await expect(intent(['--delivery'])).rejects.toThrow('positive issue number')
  await expect(intent(['--delivery', '1', '2'])).rejects.toThrow('positive issue number')
  expect(fetchIssue).not.toHaveBeenCalled()
  const title = 'fix(ui): example'
  fetchIssue
    .mockResolvedValueOnce(issue(1, { body: '  ', title }))
    .mockResolvedValueOnce(issue(2, { body: 'PR', pull_request: {}, title }))
  await expect(intent(['--delivery', '1'])).rejects.toThrow('nonempty')
  await expect(intent(['--delivery', '2'])).rejects.toThrow('pull request')
  expect(process.stdout.write).not.toHaveBeenCalled()
})

it.each([
  'https://github.com/example/powercoach/',
  'ssh://git@github.com:22/example/powercoach.git'
])(
  'reads the conventional title from %s without printing anything or requiring a token',
  async (url) => {
    vi.stubEnv('GITHUB_TOKEN', undefined)
    origin.mockReturnValue(url)
    const title = 'feat(manager): example change'
    fetchIssue.mockResolvedValueOnce(issue(7, { title }))
    await expect(issueTitle(7)).resolves.toBe(title)
    expect(fetchIssue.mock.calls[0]?.[0]).toBe(
      'https://api.github.com/repos/example/powercoach/issues/7'
    )
    expect(authorization(0)).toBeNull()
    expect(process.stdout.write).not.toHaveBeenCalled()
  }
)

it('retries once anonymously on a rejected token and warns on stderr', async () => {
  expectRequestError(401)
  fetchIssue
    .mockResolvedValueOnce(Response.json({}, { status: 401 }))
    .mockResolvedValueOnce(issue(1, { body: 'Public issue' }))
  await intent(['1'])
  expect(authorization(0)).toBe('token test-token')
  expect(authorization(1)).toBeNull()
  expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('401'))
  expect(process.stdout.write).toHaveBeenCalledExactlyOnceWith('Public issue')
})

it.each([403, 404])('does not retry HTTP %i', async (status) => {
  expectRequestError(status)
  fetchIssue.mockResolvedValueOnce(Response.json({ message: 'Unavailable' }, { status }))
  await expect(intent(['1'])).rejects.toMatchObject({ status })
  expect(fetchIssue).toHaveBeenCalledOnce()
  expect(process.stdout.write).not.toHaveBeenCalled()
})

it('propagates a failed anonymous retry', async () => {
  expectRequestError(401)
  expectRequestError(404)
  fetchIssue
    .mockResolvedValueOnce(Response.json({}, { status: 401 }))
    .mockResolvedValueOnce(Response.json({}, { status: 404 }))
  await expect(intent(['1'])).rejects.toMatchObject({ status: 404 })
  expect(fetchIssue).toHaveBeenCalledTimes(2)
})

it.each([[], [''], ['0'], ['-1'], ['1.2'], ['1', '2'], ['9007199254740992']])(
  'rejects invalid arguments before running git or contacting GitHub (%j)',
  async (...args) => {
    await expect(intent(args)).rejects.toThrow('positive issue number')
    expect(origin).not.toHaveBeenCalled()
    expect(fetchIssue).not.toHaveBeenCalled()
  }
)

it('rejects a non-GitHub origin before making a request', async () => {
  origin.mockReturnValue('https://github.com.example.com/owner/repo')
  await expect(intent(['42'])).rejects.toThrow('origin')
  expect(fetchIssue).not.toHaveBeenCalled()
})

it.each([null, '', '  \n'])('rejects an empty description (%j)', async (body) => {
  fetchIssue.mockResolvedValueOnce(issue(1, { body }))
  await expect(intent(['1'])).rejects.toThrow('nonempty')
  expect(process.stdout.write).not.toHaveBeenCalled()
})

it('rejects pull requests and nonconventional titles', async () => {
  fetchIssue
    .mockResolvedValueOnce(issue(1, { body: 'PR', pull_request: {} }))
    .mockResolvedValueOnce(issue(2, { title: 'Update' }))
  await expect(intent(['1'])).rejects.toThrow('pull request')
  await expect(issueTitle(2)).rejects.toThrow('title')
})

it('passes CLI arguments to the entry point and reports failures with exit code 1', async () => {
  const previous = process.exitCode
  const script = '/scripts/issue/intent.ts'
  vi.spyOn(console, 'error')
    .mockImplementationOnce(() => undefined)
    .mockImplementationOnce(() => undefined)
  vi.spyOn(process, 'argv', 'get').mockReturnValue(['node', script, '1'])
  try {
    const action = vi
      .fn()
      .mockRejectedValueOnce(new Error('Unavailable'))
      .mockRejectedValueOnce('Offline')
    await run(pathToFileURL(script).href, action)
    expect(action).toHaveBeenCalledExactlyOnceWith(['1'])
    expect(process.exitCode).toBe(1)
    expect(console.error).toHaveBeenCalledExactlyOnceWith('issue:%s: %s', 'intent', 'Unavailable')
    await run(pathToFileURL(script).href, action)
    expect(console.error).toHaveBeenNthCalledWith(2, 'issue:%s: %s', 'intent', 'Offline')
  } finally {
    process.exitCode = previous
  }
})
