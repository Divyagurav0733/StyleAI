const jwt  = require('jsonwebtoken')
const User = require('../models/User')

const protect = async (req, res, next) => {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ message: 'Not authorized' })
  try {
    const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET)
    const user    = await User.findById(decoded.id).select('-password')
    if (!user) return res.status(401).json({ message: 'User not found' })

    // Auto-reset daily count and check premium expiry
    let dirty = user.resetDailyIfNeeded()
    dirty     = user.checkPremiumExpiry() || dirty
    if (dirty) await user.save()

    req.user = user
    next()
  } catch {
    res.status(401).json({ message: 'Invalid token' })
  }
}

module.exports = { protect }
