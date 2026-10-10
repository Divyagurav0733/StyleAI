const router  = require('express').Router()
const multer  = require('multer')
const { protect } = require('../middleware/auth')
const Wardrobe = require('../models/Wardrobe')

// Photos arrive pre-compressed from the browser (~250 KB). Cap them so MongoDB documents stay small.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024 } })
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']

router.get('/', protect, async (req, res) => {
  try {
    const items = await Wardrobe.find({ user: req.user._id }).sort({ createdAt: -1 })
    res.json(items)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Image required' })
    if (!ALLOWED.includes(req.file.mimetype))
      return res.status(400).json({ message: 'Only JPG, PNG or WebP images can be saved.' })

    const imageUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
    const item = await Wardrobe.create({
      user:     req.user._id,
      name:     String(req.body.name || 'My Outfit').slice(0, 80),
      imageUrl,
      occasion: String(req.body.occasion || '').slice(0, 60),
      score:    Math.min(10, Math.max(0, Number(req.body.score) || 0)),
    })
    res.status(201).json(item)
  } catch (err) { res.status(500).json({ message: err.message }) }
})

router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Wardrobe.findOne({ _id: req.params.id, user: req.user._id })
    if (!item) return res.status(404).json({ message: 'Not found' })
    await item.deleteOne()
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
})

module.exports = router
