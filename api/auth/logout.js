import { database } from '../_lib/db.js'
import { getSession } from '../_lib/auth.js'
import { json, sameOrigin } from '../_lib/http.js'

export async function POST(request) {
  if (!sameOrigin(request)) return json({ error: 'Origen no válido' }, 403)
  const session = await getSession(request)
  if (session) await (await database()).collection('sessions').deleteOne({ _id: session.session._id })
  return json({ ok: true }, 200, { 'set-cookie': 'fitter_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0' })
}
