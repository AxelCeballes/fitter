import { verifyCredentials, createSession, publicUser, logSupportAccess, allowAuthAttempt } from '../_lib/auth.js'
import { database } from '../_lib/db.js'
import { json, readJson, sameOrigin } from '../_lib/http.js'

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: 'Origen no válido' }, 403)
  let body
  try { body = await readJson(request) } catch { return json({ error: 'Solicitud inválida' }, 400) }
  const email = String(body.email || '').trim().toLowerCase()
  if (!await allowAuthAttempt(request, `login:${email}`)) return json({ error: 'Demasiados intentos. Esperá 15 minutos y probá otra vez.' }, 429)
  const user = await verifyCredentials(email, String(body.password || ''))
  if (!user) return json({ error: 'Correo o contraseña incorrectos.' }, 401)
  const session = await createSession(user, request)
  if (user.role === 'support') await logSupportAccess(await database(), user, 'support.login', null)
  return json({ user: publicUser(user) }, 200, { 'set-cookie': session.cookie })
}
