import { MongoClient } from 'mongodb'

let clientPromise
let indexesPromise

export async function database() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured')
  if (!clientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000 })
    clientPromise = client.connect()
  }
  const client = await clientPromise
  const db = client.db(process.env.MONGODB_DB || 'fitter')
  if (!indexesPromise) indexesPromise = Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('auth_attempts').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('gym_state').createIndex({ gymId: 1 }, { unique: true }),
    db.collection('support_audit').createIndex({ createdAt: -1 }),
  ])
  await indexesPromise
  return db
}
