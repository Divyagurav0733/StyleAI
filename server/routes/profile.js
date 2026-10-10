const router = require('express').Router()
const { protect } = require('../middleware/auth')
const User = require('../models/User')

router.put('/setup', protect, async (req, res) => {
  try {
    const { city, skinTone, bodyType, gender, stylePreference } = req.body
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { city, skinTone, bodyType, gender, stylePreference, setupComplete: true },
      { new: true }
    ).select('-password')
    res.json(user)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.put('/update', protect, async (req, res) => {
  try {
    const { name, city, skinTone, bodyType, gender, stylePreference } = req.body
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, city, skinTone, bodyType, gender, stylePreference },
      { new: true }
    ).select('-password')
    res.json(user)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

module.exports = router
