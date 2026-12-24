import { execFileSync } from 'node:child_process'

import { git, issueNumber, issueTitle, run } from './intent'

function commitBody(id: number, branch: string) {
  return `Closes #${id}\nFrom ${branch}`
}

function printPrBody(args: string[]) {
  const [, , branch, sha] = args
  if (args.length !== 4 || !branch || !sha || !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(sha)) {
    throw new Error(
      'Usage: pnpm --silent issue:commit --pr-body <issue-number> <branch> <commit-sha>'
    )
  }
  const id = issueNumber(args.slice(1, 2))
  git('check-ref-format', 'refs/heads/' + branch)
  // Read the raw message. Git's %b skips extra blank lines after the subject.
  const message = execFileSync('git', ['show', '-s', '--format=format:%B', sha, '--'], {
    encoding: 'utf8'
  })
  const [, separator, ...lines] = message.replace(/\n$/, '').split('\n')
  const body = lines.join('\n')
  if (separator !== '' || body !== commitBody(id, branch)) {
    throw new Error('Blocked: commit body must contain only the expected Closes and From lines.')
  }
  process.stdout.write(body)
}

export async function commit(argv: string[]) {
  if (argv[0] === '--pr-body') return printPrBody(argv)

  const noVerify = argv[0] === '--no-verify'
  const args = noVerify ? argv.slice(1) : argv
  const expected = args.length === 3 && args[1] === '--expect-title' ? args[2] : undefined
  const id = issueNumber(expected ? args.slice(0, 1) : args)
  const title = await issueTitle(id)
  if (expected && title !== expected) throw new Error('Blocked: issue title changed before commit.')
  const branch = git('branch', '--show-current')
  if (!branch) throw new Error('HEAD is detached. Switch to the issue branch before committing.')
  if (
    !/^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)\/[a-z]+\/[\w-]+$/.test(branch)
  ) {
    throw new Error('The current branch must match type/scope/slug, e.g. fix/api/handle-errors.')
  }
  execFileSync(
    'git',
    ['commit', ...(noVerify ? ['--no-verify'] : []), '-m', title, '-m', commitBody(id, branch)],
    { stdio: 'inherit' }
  )
}

run(import.meta.url, commit)
