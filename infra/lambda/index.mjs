import { readFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.join(process.env.LAMBDA_TASK_ROOT, 'site')

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}

const SECURITY = {
  'strict-transport-security': 'max-age=31536000',
  'content-security-policy': "default-src 'self'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'same-origin',
}

const reply = (statusCode, headers = {}, body = '') => ({
  statusCode,
  headers: { ...SECURITY, ...headers },
  body,
  isBase64Encoded: statusCode === 200,
})

export async function handler(event) {
  const { method } = event.requestContext.http
  if (method !== 'GET' && method !== 'HEAD') return reply(405, { allow: 'GET, HEAD' })

  const name = event.rawPath === '/' ? 'index.html' : event.rawPath.slice(1)
  const file = path.resolve(root, name)
  if (!file.startsWith(root + path.sep)) return reply(404)

  try {
    const content = await readFile(file)
    return reply(
      200,
      {
        'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream',
        'cache-control': name.startsWith('assets/')
          ? 'public, max-age=31536000, immutable'
          : 'no-cache',
      },
      method === 'HEAD' ? '' : content.toString('base64'),
    )
  } catch {
    return reply(404)
  }
}
