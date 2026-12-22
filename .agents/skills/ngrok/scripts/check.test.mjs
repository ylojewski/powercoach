import assert from 'node:assert/strict'
import { test } from 'node:test'

import { check, matchTunnels } from './check.mjs'

const manager = 'test-manager.ngrok-free.dev'
const storybook = 'test-storybook.ngrok-free.app'
const tunnels = [
  { config: { addr: 'http://127.0.0.1:6006' }, proto: 'https', public_url: 'https://' + storybook },
  { config: { addr: 'http://localhost:3000' }, proto: 'https', public_url: 'https://' + manager }
]

function local(port, path, host) {
  if (port === 4040) {
    assert.equal(path, '/api/tunnels')
    assert.equal(host, undefined)
    return { body: JSON.stringify({ tunnels }), status: 200, type: 'application/json' }
  }
  assert.ok([3000, 6006].includes(port))
  const allowed = !host || host === (port === 3000 ? manager : storybook)
  const type = path === '/@vite/client' ? 'text/javascript' : 'text/html'
  return { status: allowed ? 200 : 403, type: type + '; charset=utf-8' }
}

test('maps HTTPS by exact local port, ignoring order, HTTP and unrelated upstreams', () => {
  const endpoints = matchTunnels([
    { ...tunnels[0], proto: 'http' },
    { ...tunnels[1], config: { addr: 'http://localhost:30001' } },
    { ...tunnels[1], config: { addr: 'http://elsewhere:3000' } },
    ...tunnels
  ])
  assert.deepEqual(
    endpoints.map((t) => [t.port, t.host]),
    [
      [3000, manager],
      [6006, storybook]
    ]
  )
})

test('fails closed for missing, ambiguous or shared endpoints and invalid Host values', () => {
  assert.throws(() => matchTunnels([tunnels[0]]), /found 0/)
  assert.throws(() => matchTunnels([...tunnels, tunnels[1]]), /found 2/)
  for (const host of [
    manager,
    '.ngrok.app',
    'a,b.test',
    'a.test:80',
    'a.test/path',
    'a.test\nX: y',
    'a.test;echo'
  ]) {
    assert.throws(() =>
      matchTunnels([{ ...tunnels[0], public_url: 'https://' + host }, tunnels[1]])
    )
  }
})

test('probes the actual loopback upstream without contacting public hosts', async () => {
  const result = await check((port, path, host, hostname) => {
    if (port === 3000) assert.equal(hostname, 'localhost')
    if (port === 6006) assert.equal(hostname, '127.0.0.1')
    return local(port, path, host)
  })
  assert.equal(result.code, 0)
})

test('a healthy pair prints only the two correctly labelled links', async () => {
  assert.deepEqual(await check(local), {
    code: 0,
    message: `Manager (3000) https://${manager}\nStorybook (6006) https://${storybook}`
  })
})

test('a rejected Storybook preview or Vite client requires the two isolated environment values', async () => {
  for (const path of ['/iframe.html', '/@vite/client']) {
    const result = await check((port, url, host) =>
      host === storybook && path === url ? { status: 403 } : local(port, url, host)
    )
    assert.equal(result.code, 2)
    assert.ok(
      result.message.endsWith(
        `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=${manager} POWERCOACH_STORYBOOK_HOST=${storybook} pnpm dev`
      )
    )
    assert.ok(!result.message.includes('https://'))
  }
})

test('an outage, redirect, HTML fallback or overly broad allowlist never triggers a restart', async () => {
  await assert.rejects(
    check(() => ({ status: 503 })),
    /ngrok API/
  )
  await assert.rejects(
    check((p, u, h) => (p === 3000 && !h ? { status: 503 } : local(p, u, h))),
    /local service/
  )
  for (const response of [{ status: 302 }, { status: 200, type: 'text/html' }]) {
    await assert.rejects(
      check((p, u, h) => (u === '/@vite/client' && h === manager ? response : local(p, u, h))),
      /unexpected tunnel Host/
    )
  }
  await assert.rejects(
    check((p, u) => local(p, u)),
    /other tunnel hostname/
  )
})

test('the other hostname must be rejected on each checked route', async () => {
  for (const [port, path, other] of [
    [3000, '/@vite/client', storybook],
    [6006, '/@vite/client', manager],
    [6006, '/iframe.html', manager]
  ]) {
    await assert.rejects(
      check((p, u, h) => local(p, u, p === port && u === path && h === other ? undefined : h)),
      /other tunnel hostname/
    )
  }
})

test('media types must match exactly, ignoring case and parameters', async () => {
  for (const [port, path, type] of [
    [4040, '/api/tunnels', 'application/jsonp'],
    [3000, '/', 'text/html-preview'],
    [6006, '/@vite/client', 'text/javascript+json']
  ]) {
    await assert.rejects(
      check((p, u, h) => {
        const response = local(p, u, h)
        return p === port && u === path ? { ...response, type } : response
      }),
      /unexpected response|local service/
    )
  }
  const result = await check((...args) => {
    const response = local(...args)
    return { ...response, type: response.type.toUpperCase() }
  })
  assert.equal(result.code, 0)
})
