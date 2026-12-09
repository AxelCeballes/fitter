import { getSession, publicUser } from '../_lib/auth.js'
import { json } from '../_lib/http.js'

export async function GET(request) {
  const session = await getSession(request)
  return json({ user: session ? publicUser(session.user) : null })
}
