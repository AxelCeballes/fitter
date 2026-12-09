import mongoose from 'mongoose'

const { Schema, model } = mongoose

const MemberSchema = new Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  dni: { type: String, required: true, unique: true, match: /^\d{7,8}$/ },
  phone: { type: String, required: true, trim: true },
  birthDate: { type: Date, required: true },
  goal: { type: String, trim: true },
  plan: { type: Schema.Types.ObjectId, ref: 'Plan' },
  membershipExpiresAt: { type: Date },
  status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
  avatarUrl: String,
}, { timestamps: true })
MemberSchema.index({ firstName: 'text', lastName: 'text', dni: 'text' })

const PlanSchema = new Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  priceArs: { type: Number, required: true, min: 0 },
  durationDays: { type: Number, default: 30, min: 1 },
  visitsPerWeek: { type: Number, default: null },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true })

const PaymentSchema = new Schema({
  member: { type: Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
  plan: { type: Schema.Types.ObjectId, ref: 'Plan', required: true },
  amountArs: { type: Number, required: true, min: 0 },
  currency: { type: String, enum: ['ARS'], default: 'ARS' },
  method: { type: String, enum: ['cash', 'transfer', 'mercado_pago'], required: true },
  paidAt: { type: Date, default: Date.now, index: true },
  periodStartsAt: Date,
  periodEndsAt: Date,
  status: { type: String, enum: ['paid', 'refunded', 'void'], default: 'paid' },
  note: String,
}, { timestamps: true })

const AttendanceSchema = new Schema({
  member: { type: Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
  checkedInAt: { type: Date, default: Date.now, index: true },
  result: { type: String, enum: ['allowed', 'warning', 'denied'], required: true },
  denialReason: { type: String, enum: ['expired', 'inactive', 'unknown_dni'] },
  recordedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })
AttendanceSchema.index({ member: 1, checkedInAt: -1 })

const ExerciseSchema = new Schema({
  name: { type: String, required: true, trim: true },
  sets: { type: Number, required: true, min: 1 },
  reps: { type: String, required: true },
  restSeconds: { type: Number, min: 0, default: 60 },
  notes: String,
  order: { type: Number, default: 0 },
}, { _id: true })
const WorkoutDaySchema = new Schema({
  name: { type: String, required: true },
  focus: { type: String, required: true },
  order: { type: Number, default: 0 },
  exercises: [ExerciseSchema],
}, { _id: true })
const WorkoutRoutineSchema = new Schema({
  member: { type: Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
  trainer: { type: Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true, trim: true },
  days: [WorkoutDaySchema],
  active: { type: Boolean, default: true, index: true },
  startsAt: Date,
  endsAt: Date,
}, { timestamps: true })

export const Member = mongoose.models.Member || model('Member', MemberSchema)
export const Plan = mongoose.models.Plan || model('Plan', PlanSchema)
export const Payment = mongoose.models.Payment || model('Payment', PaymentSchema)
export const Attendance = mongoose.models.Attendance || model('Attendance', AttendanceSchema)
export const WorkoutRoutine = mongoose.models.WorkoutRoutine || model('WorkoutRoutine', WorkoutRoutineSchema)
