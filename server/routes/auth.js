const router = require('express').Router()
const jwt    = require('jsonwebtoken')
const User   = require('../models/User')
const { protect } = require('../middleware/auth')

const makeToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' })

const safeUser = (u) => ({
  _id:             u._id,
  name:            u.name,
  email:           u.email,
  city:            u.city,
  skinTone:        u.skinTone,
  bodyType:        u.bodyType,
  gender:          u.gender,
  stylePreference: u.stylePreference,
  setupComplete:   u.setupComplete,
  isPremium:       u.isPremium,
  premiumPlan:     u.premiumPlan,
  premiumExpiry:   u.premiumExpiry,
  dailyCount:      u.dailyCount,
})

router.post('/register', async (req, res) => {
  try {
    const { name, password } = req.body
    const email = String(req.body.email || '').trim().toLowerCase()
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' })
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' })
    const user = await User.create({ name, email, password })
    res.status(201).json({ token: makeToken(user._id), user: safeUser(user) })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const { password } = req.body
    const user = await User.findOne({ email })
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' })

    user.resetDailyIfNeeded()
    user.checkPremiumExpiry()
    await user.save()

    res.json({ token: makeToken(user._id), user: safeUser(user) })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.get('/me', protect, (req, res) => res.json(safeUser(req.user)))

module.exports = router
