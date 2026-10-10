const mongoose = require('mongoose')

const wardrobeSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:      { type: String, required: true },
  imageUrl:  { type: String, default: '' },
  occasion:  { type: String, default: '' },
  score:     { type: Number, default: 0 },
}, { timestamps: true })

module.exports = mongoose.model('Wardrobe', wardrobeSchema)
