import { ObjectId } from 'mongodb'
import { database } from './_lib/db.js'
import { getSession, logSupportAccess } from './_lib/auth.js'
import { json, readJson, sameOrigin } from './_lib/http.js'

async function scopedGym(request, session) {
  const db = await database()
  if (session.user.role === 'support') {
    const gymId = new URL(request.url).searchParams.get('gymId')
    if (!gymId || !ObjectId.isValid(gymId)) return { db, error: json({ error: 'Indicá un gimnasio válido.' }, 400) }
    await logSupportAccess(db, session.user, request.method === 'GET' ? 'support.state.read' : 'support.state.write', gymId)
    return { db, gymId }
  }
  if (!session.user.gymId || !['owner', 'admin', 'reception', 'trainer'].includes(session.user.role)) return { db, error: json({ error: 'No tenés acceso al panel.' }, 403) }
  return { db, gymId: session.user.gymId }
}

export async function GET(request) {
  const session = await getSession(request)
  if (!session) return json({ error: 'Iniciá sesión para acceder a los datos.' }, 401)
  const scope = await scopedGym(request, session)
  if (scope.error) return scope.error
  const state = await scope.db.collection('gym_state').findOne({ gymId: scope.gymId }, { projection: { _id: 0, gymId: 0 } })
  const gym = await scope.db.collection('gyms').findOne({ _id: ObjectId.isValid(scope.gymId) ? new ObjectId(scope.gymId) : null }, { projection: { name: 1, phone: 1, settings: 1 } })
  return json({ state: state || null, gym: gym || null })
}

export async function PUT(request) {
  if (!sameOrigin(request)) return json({ error: 'Origen no válido' }, 403)
  const session = await getSession(request)
  if (!session) return json({ error: 'Iniciá sesión para guardar cambios.' }, 401)
  const scope = await scopedGym(request, session)
  if (scope.error) return scope.error
  if (session.user.role === 'reception' || session.user.role === 'trainer') return json({ error: 'Tu rol no puede guardar cambios administrativos.' }, 403)
  let body
  try { body = await readJson(request) } catch { return json({ error: 'Datos inválidos.' }, 400) }
  const allowed = ['members', 'payments', 'attendance', 'settings', 'routines']
  if (!body || typeof body !== 'object' || allowed.some(key => key in body && !Array.isArray(body[key]) && key !== 'settings') || ('settings' in body && (!body.settings || typeof body.settings !== 'object'))) return json({ error: 'El formato de los datos no es válido.' }, 400)
  const value = Object.fromEntries(allowed.filter(key => key in body).map(key => [key, body[key]]))
  await scope.db.collection('gym_state').updateOne({ gymId: scope.gymId }, { $set: { ...value, gymId: scope.gymId, updatedAt: new Date() } }, { upsert: true })
  if (value.settings) await scope.db.collection('gyms').updateOne({ _id: ObjectId.isValid(scope.gymId) ? new ObjectId(scope.gymId) : null }, { $set: { name: String(value.settings.name || '').slice(0, 120), phone: String(value.settings.phone || '').slice(0, 40), settings: value.settings } })
  return json({ ok: true })
}
