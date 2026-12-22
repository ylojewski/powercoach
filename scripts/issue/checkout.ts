import { spawnSync } from 'node:child_process'

import { git, issueNumber, issueTitle, run } from './intent'

function checkMain() {
  if (git('branch', '--show-current') !== 'main') {
    throw new Error('Blocked: the current branch must be main.')
  }
  try {
    git('fetch', '--no-tags', 'origin', 'refs/heads/main:refs/remotes/origin/main')
  } catch {
    throw new Error('Blocked: could not refresh origin/main.')
  }
  const head = git('rev-parse', '--verify', 'HEAD')
  if (head !== git('rev-parse', '--verify', 'refs/remotes/origin/main')) {
    throw new Error('Blocked: main and origin/main must point to the same commit.')
  }
  console.log(head)
}

function branchFor(title: string) {
  const separator = title.indexOf(': ')
  const prefix = title.slice(0, separator).replace('(', '/').replace(')', '')
  const slug = title
    .slice(separator + 2)
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('œ', 'oe')
    .replaceAll('æ', 'ae')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  if (!slug) throw new Error('Expected a nonempty branch slug in the issue title.')
  return `${prefix}/${slug}`
}

function checkAvailability(branch: string) {
  const ref = `refs/heads/${branch}`
  const collision = (where: string) =>
    new Error(
      `Blocked: La branche « ${branch} » existe déjà ${where}. Reprenez la livraison existante ou modifiez le titre de l’issue pour obtenir un nom de branche distinct.`
    )
  const local = spawnSync('git', ['show-ref', '--verify', '--quiet', ref], { stdio: 'ignore' })
  if (local.status === 0) throw collision('en local')
  if (local.status !== 1) {
    throw new Error(
      `Blocked: Impossible de vérifier la branche « ${branch} » en local. Vérifiez le dépôt local et réessayez.`
    )
  }

  const remote = spawnSync('git', ['ls-remote', '--exit-code', '--heads', 'origin', ref], {
    encoding: 'utf8'
  })
  if (remote.status === 2) return
  if (remote.status !== 0) {
    throw new Error(
      `Blocked: Impossible de vérifier la branche « ${branch} » sur origin. Vérifiez votre accès à origin et réessayez.`
    )
  }
  // ls-remote patterns also match suffixes. Compare the entire ref after the tab.
  if (remote.stdout.split('\n').some((line) => line.endsWith('\t' + ref))) {
    throw collision('sur origin')
  }
}

function checkTitle(args: string[]) {
  const title = args[2]
  if (
    args.length !== 3 ||
    !title ||
    !/^[a-z]+\([a-z]+\): \S.*$/.test(title) ||
    title !== title.trimEnd()
  ) {
    throw new Error('Usage: issue:checkout --check-title <issue-number> <conventional-title>')
  }
  const id = issueNumber(args.slice(1, 2))
  const branch = branchFor(title)
  // The normalized branch can make the footer too long even when the subject fits.
  const result = spawnSync('pnpm', ['--silent', 'commitlint'], {
    encoding: 'utf8',
    input: `${title}\n\nCloses #${id}\nFrom ${branch}\n`
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error(
      'Blocked: commitlint rejected the delivery message.\n' + result.stdout + result.stderr
    )
  }
  checkAvailability(branch)
  console.log(branch)
}

export async function checkout(args: string[]) {
  if (args.length === 1 && args[0] === '--check-main') return checkMain()
  if (args[0] === '--check-title') return checkTitle(args)

  const expected = args.length === 3 && args[1] === '--expect-title' ? args[2] : undefined
  const title = await issueTitle(issueNumber(expected ? args.slice(0, 1) : args))
  if (expected && title !== expected)
    throw new Error('Blocked: issue title changed before checkout.')
  const branch = branchFor(title)
  // Another delivery may have claimed this name during startup.
  if (expected) checkAvailability(branch)
  git('switch', '-c', branch)
  console.log(branch)
}

run(import.meta.url, checkout)
