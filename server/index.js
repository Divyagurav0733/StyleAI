const express  = require('express')
const mongoose = require('mongoose')
const cors     = require('cors')
require('dotenv').config()

const app = express()

app.use(cors({
  origin:      process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

app.use('/api/auth',     require('./routes/auth'))
app.use('/api/analyse',  require('./routes/analyse'))
app.use('/api/wardrobe', require('./routes/wardrobe'))
app.use('/api/weather',  require('./routes/weather'))
app.use('/api/profile',  require('./routes/profile'))
app.use('/api/payment',  require('./routes/payment'))

app.get('/api/health', (req, res) => res.json({ status: 'StyleAI API running' }))

app.use((err, req, res, next) => {
  console.error('Server error:', err.message)
  res.status(500).json({ message: err.message || 'Something went wrong' })
})

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected')
    const PORT = process.env.PORT || 5000
    app.listen(PORT, () => console.log(`StyleAI v2 server running on port ${PORT}`))
  })
  .catch(err => {
    console.error('DB connection error:', err.message)
    process.exit(1)
  })
