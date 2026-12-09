import { database } from '../_lib/db.js'
import { getSession, logSupportAccess } from '../_lib/auth.js'
import { json } from '../_lib/http.js'

export async function GET(request) {
  const session = await getSession(request)
  if (!session || session.user.role !== 'support') return json({ error: 'Acceso exclusivo para soporte Alastack.' }, 403)
  const db = await database()
  await logSupportAccess(db, session.user, 'support.audit.read', null)
  const entries = await db.collection('support_audit').find({}).sort({ createdAt: -1 }).limit(200).toArray()
  return json({ entries: entries.map(entry => ({ id: String(entry._id), actorEmail: entry.actorEmail, action: entry.action, gymId: entry.gymId, details: entry.details, createdAt: entry.createdAt })) })
}
