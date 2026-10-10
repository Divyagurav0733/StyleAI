const router = require('express').Router()
const { protect } = require('../middleware/auth')
const User = require('../models/User')

// Single source of truth for prices and the receiving UPI ID.
const PLANS = {
  monthly: { name: 'Premium Monthly', price: 99,  days: 30 },
  annual:  { name: 'Premium Annual',  price: 799, days: 365 },
}
// Fallback if UPI_ID is not set in .env
const UPI_ID     = process.env.UPI_ID || 'divyagurav07@oksbi'
const PAYEE_NAME = process.env.UPI_PAYEE_NAME || 'Divya Gurav'
const ADMIN_KEY  = process.env.ADMIN_SECRET || ''
const TXN_RE     = /^[A-Za-z0-9]{8,30}$/

const requireAdmin = (req, res, next) => {
  if (!ADMIN_KEY || req.headers['x-admin-key'] !== ADMIN_KEY)
    return res.status(403).json({ message: 'Forbidden' })
  next()
}

// Public: what the pricing page needs to show the payment details.
router.get('/config', (req, res) => {
  res.json({
    upiId:     UPI_ID,
    payeeName: PAYEE_NAME,
    plans: Object.entries(PLANS).map(([id, p]) => ({ id, name: p.name, price: p.price, days: p.days })),
  })
})

// User submits the UPI transaction ID after paying. Does NOT activate Premium.
router.post('/submit', protect, async (req, res) => {
  try {
    const { planId, txnId, amount } = req.body
    const plan = PLANS[planId]
    if (!plan) return res.status(400).json({ message: 'Invalid plan' })

    const ref = String(txnId || '').trim()
    if (!TXN_RE.test(ref))
      return res.status(400).json({ message: 'Enter a valid UPI transaction ID (8–30 letters or numbers).' })
    if (Number(amount) !== plan.price)
      return res.status(400).json({ message: 'Amount mismatch' })

    if (await User.exists({ 'payments.txnId': ref }))
      return res.status(400).json({ message: 'This transaction ID has already been submitted.' })

    await User.updateOne(
      { _id: req.user._id },
      { $push: { payments: { txnId: ref, planId, amount: plan.price, status: 'pending' } } }
    )
    res.status(201).json({ status: 'pending', message: 'Payment submitted. Premium activates once we confirm it.' })
  } catch (err) {
    console.error('Payment submit error:', err.message)
    res.status(500).json({ message: 'Could not submit payment. Please try again.' })
  }
})

// User checks whether Premium is active yet.
router.get('/status', protect, (req, res) => {
  const payments = [...(req.user.payments || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const latest = payments[0] || null
  res.json({
    isPremium:     req.user.isPremium,
    premiumPlan:   req.user.premiumPlan,
    premiumExpiry: req.user.premiumExpiry,
    latest: latest ? { status: latest.status, planId: latest.planId, createdAt: latest.createdAt } : null,
  })
})

router.get('/history', protect, (req, res) => {
  const payments = [...(req.user.payments || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  res.json(payments)
})

// ── Admin ──────────────────────────────────────────────

router.get('/admin/pending', requireAdmin, async (req, res) => {
  const users = await User.find({ 'payments.status': 'pending' }).select('name email payments')
  const rows = []
  users.forEach(u =>
    u.payments.filter(p => p.status === 'pending').forEach(p =>
      rows.push({ userId: u._id, name: u.name, email: u.email, txnId: p.txnId, planId: p.planId, amount: p.amount, createdAt: p.createdAt })
    )
  )
  res.json(rows)
})

router.post('/admin/approve', requireAdmin, async (req, res) => {
  try {
    const { userId, txnId } = req.body
    const user = await User.findById(userId)
    const payment = user?.payments.find(p => p.txnId === txnId && p.status === 'pending')
    if (!payment) return res.status(404).json({ message: 'No pending payment with that ID for this user' })

    const plan = PLANS[payment.planId]
    // Extend from the current expiry if Premium is still active.
    const start = user.isPremium && user.premiumExpiry && user.premiumExpiry > new Date()
      ? new Date(user.premiumExpiry) : new Date()
    const expiry = new Date(start)
    expiry.setDate(expiry.getDate() + plan.days)

    payment.status = 'verified'
    user.isPremium = true
    user.premiumPlan = payment.planId
    user.premiumExpiry = expiry
    await user.save()
    res.json({ message: 'Approved', expiry })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post('/admin/reject', requireAdmin, async (req, res) => {
  const { userId, txnId, reason } = req.body
  const user = await User.findById(userId)
  const payment = user?.payments.find(p => p.txnId === txnId && p.status === 'pending')
  if (!payment) return res.status(404).json({ message: 'No pending payment with that ID for this user' })
  payment.status = 'rejected'
  await user.save()
  res.json({ message: 'Rejected', reason: reason || '' })
})

module.exports = router
