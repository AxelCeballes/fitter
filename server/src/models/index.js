import mongoose from 'mongoose'

const { Schema, model } = mongoose
const gymRef = { type: Schema.Types.ObjectId, ref: 'Gym', required: true, index: true }

const GymSchema = new Schema({
  name: { type: String, required: true, trim: true },
  ownerEmail: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, trim: true, default: '' },
  settings: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true })

const UserSchema = new Schema({
  gymId: { type: Schema.Types.ObjectId, ref: 'Gym', default: null, index: true },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  name: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['owner', 'admin', 'reception', 'trainer', 'support'], required: true },
  disabled: { type: Boolean, default: false },
}, { timestamps: true })

const SessionSchema = new Schema({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  expiresAt: { type: Date, required: true, expires: 0 },
}, { timestamps: true })

const SupportAuditSchema = new Schema({
  actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  actorEmail: { type: String, required: true },
  action: { type: String, required: true, index: true },
  gymId: { type: Schema.Types.ObjectId, ref: 'Gym', default: null, index: true },
  details: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true })

const MemberSchema = new Schema({
  gymId: gymRef,
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  dni: { type: String, required: true, match: /^\d{7,8}$/ },
  phone: { type: String, required: true, trim: true },
  birthDate: { type: Date, required: true },
  goal: { type: String, trim: true },
  plan: { type: Schema.Types.ObjectId, ref: 'Plan' },
  membershipExpiresAt: { type: Date },
  status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true },
  avatarUrl: String,
}, { timestamps: true })
MemberSchema.index({ firstName: 'text', lastName: 'text', dni: 'text' })
MemberSchema.index({ gymId: 1, dni: 1 }, { unique: true })

const PlanSchema = new Schema({
  gymId: gymRef,
  name: { type: String, required: true, trim: true },
  description: String,
  priceArs: { type: Number, required: true, min: 0 },
  durationDays: { type: Number, default: 30, min: 1 },
  visitsPerWeek: { type: Number, default: null },
  active: { type: Boolean, default: true, index: true },
}, { timestamps: true })

const PaymentSchema = new Schema({
  gymId: gymRef,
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
  gymId: gymRef,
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
  gymId: gymRef,
  member: { type: Schema.Types.ObjectId, ref: 'Member', required: true, index: true },
  trainer: { type: Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true, trim: true },
  days: [WorkoutDaySchema],
  active: { type: Boolean, default: true, index: true },
  startsAt: Date,
  endsAt: Date,
}, { timestamps: true })

export const Member = mongoose.models.Member || model('Member', MemberSchema)
export const Gym = mongoose.models.Gym || model('Gym', GymSchema)
export const User = mongoose.models.User || model('User', UserSchema)
export const Session = mongoose.models.Session || model('Session', SessionSchema)
export const SupportAudit = mongoose.models.SupportAudit || model('SupportAudit', SupportAuditSchema)
export const Plan = mongoose.models.Plan || model('Plan', PlanSchema)
export const Payment = mongoose.models.Payment || model('Payment', PaymentSchema)
export const Attendance = mongoose.models.Attendance || model('Attendance', AttendanceSchema)
export const WorkoutRoutine = mongoose.models.WorkoutRoutine || model('WorkoutRoutine', WorkoutRoutineSchema)
