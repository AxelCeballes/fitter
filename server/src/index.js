import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'

const app = express()
app.use(cors())
app.use(express.json())
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'fitter-api' }))

const port = process.env.PORT || 4000
if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI).then(() => console.log('MongoDB conectado')).catch(err => console.error('MongoDB:', err.message))
}
app.listen(port, () => console.log(`Fitter API en http://localhost:${port}`))
