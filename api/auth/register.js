import { timingSafeEqual } from 'node:crypto'
import { database } from '../_lib/db.js'
import { hashPassword, isSupportEmail, createSession, publicUser, allowAuthAttempt } from '../_lib/auth.js'
import { json, readJson, sameOrigin } from '../_lib/http.js'

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: 'Origen no válido' }, 403)
  let body
  try { body = await readJson(request) } catch (error) { return json({ error: error.message || 'Solicitud inválida' }, 400) }
  const email = String(body.email || '').trim().toLowerCase()
  const password = String(body.password || '')
  const name = String(body.name || '').trim().slice(0, 100)
  const gymName = String(body.gymName || '').trim().slice(0, 120)
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 10 || !name) return json({ error: 'Ingresá un correo válido, tu nombre y una contraseña de al menos 10 caracteres.' }, 400)
  if (!await allowAuthAttempt(request, `register:${email}`, 10)) return json({ error: 'Se alcanzó el límite de altas temporal. Probá en 15 minutos.' }, 429)
  const support = isSupportEmail(email)
  if (support) {
    const setupKey = process.env.ALASTACK_SUPPORT_SETUP_KEY || ''
    const provided = String(body.supportKey || '')
    const expectedBytes = Buffer.from(setupKey)
    const providedBytes = Buffer.from(provided)
    if (!setupKey || expectedBytes.length !== providedBytes.length || !timingSafeEqual(expectedBytes, providedBytes)) return json({ error: 'Para activar esta cuenta de soporte necesitás la clave de alta de Alastack.' }, 403)
  }
  if (!support && !gymName) return json({ error: 'Ingresá el nombre del gimnasio.' }, 400)
  const db = await database()
  const users = db.collection('users')
  if (await users.findOne({ email })) return json({ error: 'Ese correo ya tiene una cuenta. Iniciá sesión.' }, 409)
  if (support && await db.collection('support_setup').findOne({ _id: 'initial-support' })) return json({ error: 'La clave de alta de soporte ya fue utilizada.' }, 409)
  const now = new Date()
  let gymId = null
  if (!support) {
    const gym = await db.collection('gyms').insertOne({ name: gymName, createdAt: now, ownerEmail: email, settings: { name: gymName } })
    gymId = String(gym.insertedId)
  }
  const result = await users.insertOne({ email, name, passwordHash: await hashPassword(password), role: support ? 'support' : 'owner', gymId, createdAt: now, disabled: false })
  const user = { _id: result.insertedId, email, name, role: support ? 'support' : 'owner', gymId }
  if (support) await db.collection('support_setup').insertOne({ _id: 'initial-support', userId: user._id, email, createdAt: now })
  const session = await createSession(user, request)
  const source = !support && body.initialState && typeof body.initialState === 'object' ? body.initialState : null
  const imported = source ? {
    members: Array.isArray(source.members) ? source.members : [],
    payments: Array.isArray(source.payments) ? source.payments : [],
    attendance: Array.isArray(source.attendance) ? source.attendance : [],
    settings: source.settings && typeof source.settings === 'object' ? { ...source.settings, name: gymName } : { name: gymName, phone: '', prices: { libre: 35000, '3x': 28000, clase: 5000 } },
  } : null
  if (imported) await db.collection('gym_state').updateOne({ gymId }, { $set: { ...imported, gymId, updatedAt: now } }, { upsert: true })
  if (support) await db.collection('support_audit').insertOne({ actorId: user._id, actorEmail: email, action: 'support.account.created', gymId: null, details: {}, createdAt: now })
  return json({ user: publicUser(user) }, 201, { 'set-cookie': session.cookie })
}
