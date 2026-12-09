import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { database } from './db.js'
import { cookieValue } from './http.js'

const scrypt = promisify(scryptCallback)
const supportEmails = new Set((process.env.ALASTACK_SUPPORT_EMAILS || 'alastacksupport@gmail.com').split(',').map(value => value.trim().toLowerCase()).filter(Boolean))
const hash = value => createHash('sha256').update(value).digest('hex')

export const isSupportEmail = email => supportEmails.has(email.toLowerCase())

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const derived = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 })
  return `scrypt$16384$${salt}$${Buffer.from(derived).toString('hex')}`
}

async function verifyPassword(password, encoded) {
  const [scheme, cost, salt, expectedHex] = String(encoded || '').split('$')
  if (scheme !== 'scrypt' || !salt || !expectedHex) return false
  const expected = Buffer.from(expectedHex, 'hex')
  const actual = Buffer.from(await scrypt(password, salt, expected.length, { N: Number(cost), r: 8, p: 1 }))
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export async function findUserByEmail(email) {
  const db = await database()
  return db.collection('users').findOne({ email: email.toLowerCase() })
}

export async function allowAuthAttempt(request, identifier, limit = 15) {
  const db = await database()
  const forwarded = request.headers.get('x-forwarded-for') || ''
  const ip = forwarded.split(',')[0].trim() || 'unknown'
  const bucket = Math.floor(Date.now() / (15 * 60 * 1000))
  const _id = hash(`${ip}|${identifier.toLowerCase()}|${bucket}`)
  try {
    await db.collection('auth_attempts').updateOne({ _id }, { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 2) * 15 * 60 * 1000) } }, { upsert: true })
  } catch (error) {
    if (error.code !== 11000) throw error
    await db.collection('auth_attempts').updateOne({ _id }, { $inc: { count: 1 } })
  }
  const attempt = await db.collection('auth_attempts').findOne({ _id }, { projection: { count: 1 } })
  return (attempt?.count || 0) <= limit
}

export async function verifyCredentials(email, password) {
  const user = await findUserByEmail(email)
  if (!user || !await verifyPassword(password, user.passwordHash)) return null
  return user
}

export async function createSession(user, request) {
  const db = await database()
  const token = randomBytes(32).toString('base64url')
  const now = new Date()
  await db.collection('sessions').insertOne({ tokenHash: hash(token), userId: user._id, createdAt: now, expiresAt: new Date(now.getTime() + 30 * 86400000) })
  return { token, cookie: `fitter_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${30 * 86400}${process.env.NODE_ENV === 'production' || new URL(request.url).protocol === 'https:' ? '; Secure' : ''}` }
}

export async function getSession(request) {
  const token = cookieValue(request, 'fitter_session')
  if (!token) return null
  const db = await database()
  const session = await db.collection('sessions').findOne({ tokenHash: hash(token), expiresAt: { $gt: new Date() } })
  if (!session) return null
  const user = await db.collection('users').findOne({ _id: session.userId, disabled: { $ne: true } }, { projection: { passwordHash: 0 } })
  return user ? { user, session } : null
}

export async function logSupportAccess(db, actor, action, gymId, details = {}) {
  await db.collection('support_audit').insertOne({ actorId: actor._id, actorEmail: actor.email, action, gymId, details, createdAt: new Date() })
}

export function publicUser(user) {
  return { id: String(user._id), email: user.email, name: user.name, role: user.role, gymId: user.gymId || null }
}

export { hash as hashToken }
