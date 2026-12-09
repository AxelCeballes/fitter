import { database } from './_lib/db.js'
import { getSession, hashPassword, publicUser } from './_lib/auth.js'
import { json, readJson, sameOrigin } from './_lib/http.js'

export async function GET(request) {
  const session = await getSession(request)
  if (!session || !['owner', 'admin'].includes(session.user.role) || !session.user.gymId) return json({ error: 'No tenés permiso para administrar el equipo.' }, 403)
  const db = await database()
  const users = await db.collection('users').find({ gymId: session.user.gymId }, { projection: { passwordHash: 0 } }).sort({ createdAt: 1 }).toArray()
  return json({ users: users.map(publicUser) })
}

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: 'Origen no válido' }, 403)
  const session = await getSession(request)
  if (!session || !['owner', 'admin'].includes(session.user.role) || !session.user.gymId) return json({ error: 'No tenés permiso para administrar el equipo.' }, 403)
  let body
  try { body = await readJson(request) } catch { return json({ error: 'Solicitud inválida.' }, 400) }
  const email = String(body.email || '').trim().toLowerCase()
  const name = String(body.name || '').trim().slice(0, 100)
  const password = String(body.password || '')
  const role = String(body.role || '')
  if (!/^\S+@\S+\.\S+$/.test(email) || !name || password.length < 10 || !['admin', 'reception', 'trainer'].includes(role)) return json({ error: 'Revisá los datos y usá una contraseña de al menos 10 caracteres.' }, 400)
  const db = await database()
  if (await db.collection('users').findOne({ email })) return json({ error: 'Ese correo ya tiene una cuenta.' }, 409)
  const user = { email, name, role, gymId: session.user.gymId, passwordHash: await hashPassword(password), createdAt: new Date(), createdBy: session.user._id, disabled: false }
  const result = await db.collection('users').insertOne(user)
  user._id = result.insertedId
  return json({ user: publicUser(user) }, 201)
}
