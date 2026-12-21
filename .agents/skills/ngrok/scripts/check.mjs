import { once } from 'node:events'
import { get } from 'node:http'
import { text } from 'node:stream/consumers'

const services = [
  { name: 'Manager', port: 3000, env: '__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS' },
  { name: 'Storybook', port: 6006, env: 'POWERCOACH_STORYBOOK_HOST' }
]

async function localRequest(port, path, host, hostname = '127.0.0.1') {
  const request = get({
    agent: false,
    hostname,
    port,
    path,
    headers: host ? { Host: host } : {},
    signal: AbortSignal.timeout(5000)
  })
  const [response] = await once(request, 'response')
  const { statusCode: status, headers } = response
  const type = headers['content-type'] ?? ''
  if (port === 4040) return { status, type, body: await text(response) }
  response.resume()
  return { status, type }
}

export function matchTunnels(tunnels) {
  if (!Array.isArray(tunnels)) throw new Error('Invalid ngrok tunnel list')
  const endpoints = services.map((service) => {
    const upstream = new RegExp(
      `^http://(?:localhost|127\\.0\\.0\\.1|\\[::1\\]):${service.port}/?$`
    )
    const matches = tunnels.filter((t) => t.proto === 'https' && upstream.test(t.config?.addr))
    if (matches.length !== 1) {
      throw new Error(
        `${service.name} (${service.port}) — expected one HTTPS tunnel, found ${matches.length}`
      )
    }
    const url = matches[0].public_url
    // A single DNS hostname, safe to pass as Host and as an unquoted environment value.
    const host = /^https:\/\/((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63})\/?$/.exec(
      url
    )?.[1]
    if (!host || host.length > 253) throw new Error(`${service.name} — invalid public URL`)
    const hostname = new URL(matches[0].config.addr).hostname
    return { ...service, host, hostname: hostname === '[::1]' ? '::1' : hostname }
  })
  if (endpoints[0].host === endpoints[1].host) throw new Error('Expected two distinct public hosts')
  return endpoints
}

export async function check(request = localRequest) {
  const api = await request(4040, '/api/tunnels')
  if (api.status !== 200 || !api.type.startsWith('application/json')) {
    throw new Error(`ngrok API on 4040 — unexpected response (HTTP ${api.status})`)
  }
  const endpoints = matchTunnels(JSON.parse(api.body).tunnels)
  const blocked = []
  for (const { name, port, host, hostname } of endpoints) {
    const paths = ['/', '/@vite/client']
    if (port === 6006) paths.push('/iframe.html')
    for (const path of paths) {
      const expected =
        path === '/@vite/client' ? /^(text|application)\/javascript\b/ : /^text\/html\b/
      const local = await request(port, path, undefined, hostname)
      if (local.status !== 200 || !expected.test(local.type)) {
        throw new Error(`${name} ${path} — local service unavailable (HTTP ${local.status})`)
      }
      const result = await request(port, path, host, hostname)
      if (result.status === 403) blocked.push(`${name} ${path}`)
      else if (result.status !== 200 || !expected.test(result.type)) {
        throw new Error(`${name} ${path} — unexpected tunnel Host response (HTTP ${result.status})`)
      }
    }
    const other = endpoints.find((endpoint) => endpoint.port !== port)
    if ((await request(port, '/', other.host, hostname)).status !== 403) {
      throw new Error(`${name} — the other tunnel hostname was not rejected`)
    }
  }
  if (blocked.length) {
    const env = endpoints.map((endpoint) => `${endpoint.env}=${endpoint.host}`).join(' ')
    return {
      code: 2,
      message: `Host rejected (403) — ${blocked.join(', ')}\nWait for the original process to stop and all three ports to be free.\n${env} pnpm dev`
    }
  }
  return {
    code: 0,
    message: endpoints.map((t) => `${t.name} (${t.port}) https://${t.host}`).join('\n')
  }
}

if (import.meta.main) {
  try {
    const { code, message } = await check()
    console.log(message)
    process.exitCode = code
  } catch (error) {
    console.error(error instanceof SyntaxError ? 'Invalid ngrok API response' : error.message)
    process.exitCode = 1
  }
}
