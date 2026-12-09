export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } })
}

export async function readJson(request) {
  if (!request.headers.get('content-type')?.includes('application/json')) throw new Error('Se esperaba JSON')
  const text = await request.text()
  if (text.length > 1_000_000) throw new Error('La solicitud supera el tamaño permitido')
  return JSON.parse(text)
}

export function sameOrigin(request) {
  const origin = request.headers.get('origin')
  return !origin || new URL(origin).origin === new URL(request.url).origin
}

export function cookie(name, value, maxAge = 60 * 60 * 24 * 30, request) {
  const secure = process.env.NODE_ENV === 'production' || new URL(request.url).protocol === 'https:'
  return `${name}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`
}

export function cookieValue(request, name) {
  const raw = request.headers.get('cookie') || ''
  const match = raw.split(';').map(item => item.trim()).find(item => item.startsWith(`${name}=`))
  return match ? decodeURIComponent(match.slice(name.length + 1)) : ''
}
