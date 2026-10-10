const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true },
  email:           { type: String, required: true, unique: true, lowercase: true },
  password:        { type: String, required: true, minlength: 6 },
  city:            { type: String, default: '' },
  skinTone:        { type: String, default: '' },
  bodyType:        { type: String, default: '' },
  gender:          { type: String, default: '' },
  stylePreference: { type: String, default: '' },
  setupComplete:   { type: Boolean, default: false },
  isPremium:       { type: Boolean, default: false },
  premiumPlan:     { type: String, default: '' },
  premiumExpiry:   { type: Date, default: null },
  dailyCount:      { type: Number, default: 0 },
  dailyCountDate:  { type: String, default: '' },
  payments: [{
    txnId:     String,
    planId:    String,
    amount:    Number,
    status:    { type: String, enum: ['pending','verified','rejected'], default: 'pending' },
    createdAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true })

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.matchPassword = function(pass) {
  return bcrypt.compare(pass, this.password)
}

userSchema.methods.checkPremiumExpiry = function() {
  if (this.isPremium && this.premiumExpiry && new Date() > this.premiumExpiry) {
    this.isPremium   = false
    this.premiumPlan = ''
    return true
  }
  return false
}

userSchema.methods.resetDailyIfNeeded = function() {
  const now      = new Date()
  const istDate  = new Date(now.getTime() + 5.5 * 60 * 60 * 1000)
  const todayStr = istDate.toISOString().split('T')[0]
  if (this.dailyCountDate !== todayStr) {
    this.dailyCount     = 0
    this.dailyCountDate = todayStr
    return true
  }
  return false
}

userSchema.index({ 'payments.txnId': 1 })

module.exports = mongoose.model('User', userSchema)
