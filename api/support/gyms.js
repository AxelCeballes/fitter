import { database } from '../_lib/db.js'
import { getSession, logSupportAccess } from '../_lib/auth.js'
import { json } from '../_lib/http.js'

export async function GET(request) {
  const session = await getSession(request)
  if (!session || session.user.role !== 'support') return json({ error: 'Acceso exclusivo para soporte Alastack.' }, 403)
  const db = await database()
  await logSupportAccess(db, session.user, 'support.gyms.list', null)
  const gyms = await db.collection('gyms').find({}, { projection: { name: 1, ownerEmail: 1, createdAt: 1, phone: 1 } }).sort({ createdAt: -1 }).limit(200).toArray()
  return json({ gyms: gyms.map(gym => ({ id: String(gym._id), name: gym.name, ownerEmail: gym.ownerEmail, createdAt: gym.createdAt, phone: gym.phone || '' })) })
}
