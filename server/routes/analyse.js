
const router = require('express').Router()
const multer = require('multer')
const { protect } = require('../middleware/auth')
const User   = require('../models/User')
const axios  = require('axios')
 
const FREE_LIMIT = 5
 
// Memory storage — no Cloudinary needed for analysis
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
})
 
// Fastest-first order. 2.5 models get thinking disabled (see callGemini) for speed.
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash']
const MAX_TOTAL_BYTES = 25 * 1024 * 1024
const GEMINI_BASE   = 'https://generativelanguage.googleapis.com/v1beta/models'
 
const buildPrompt = (user, occasion, ctx) => `You are an expert Indian fashion stylist with deep knowledge of both traditional and western fashion. Be very specific and accurate.
 
USER PROFILE:
- Name: ${user.name}
- Skin Tone: ${user.skinTone || 'not specified'}
- Body Type: ${user.bodyType || 'not specified'}
- Gender: ${user.gender || 'not specified'}
- Style Preference: ${user.stylePreference || 'not specified'}
- City: ${user.city || 'not specified'}
 
OCCASION: ${occasion}
DRESS CODE: ${ctx.dressCode || 'none specified'}
TIME OF DAY: ${ctx.timeOfDay || 'not specified'}
VENUE: ${ctx.venueType || 'not specified'}
WEATHER: ${ctx.weather || 'not available'}
CONCERN: ${ctx.concern || 'none'}
NUMBER OF OUTFITS: ${ctx.outfitCount}
 
INSTRUCTIONS:
1. Carefully analyse each outfit image.
2. Score each on 6 dimensions from 0-10 (not all should be 8+ — be honest and discriminating).
3. Consider skin tone colour theory: warm tones suit earth tones, cool tones suit jewel tones.
4. Consider body type: recommend silhouettes that flatter the specific shape.
5. Be culturally accurate about Indian occasions (e.g. avoid white at weddings unless specifically festive context).
6. Pick ONE winner with the highest overall suitability.
7. Provide genuinely useful, specific accessory recommendations.
 
Respond with ONLY this exact JSON structure, no extra text or markdown:
{
  "winner": {
    "index": 0,
    "name": "Outfit 1",
    "overallScore": 8.5,
    "scores": {
      "occasionFit": 9,
      "colourHarmony": 8,
      "styleMatch": 8,
      "formalityLevel": 8,
      "culturalFit": 9,
      "bodyTypeMatch": 8
    },
    "whyWinner": "3 specific sentences explaining why this outfit wins for this exact occasion.",
    "dressCodeVerdict": {
      "match": "perfect",
      "explanation": "Why it matches or doesn't match the dress code."
    },
    "culturalFlags": [
      { "type": "positive", "message": "Specific cultural note." }
    ],
    "accessories": {
      "jewellery": ["Specific suggestion"],
      "footwear": ["Specific suggestion"],
      "clutch": ["Specific suggestion"],
      "hair": ["Specific suggestion"],
      "makeup": ["Specific suggestion"],
      "dupatta": [],
      "extras": []
    },
    "improvementTips": ["Specific actionable tip 1", "Specific actionable tip 2"],
    "outfitDetails": {
      "type": "e.g. Anarkali kurta",
      "colours": ["Primary colour"],
      "style": "Traditional/Western/Indo-Western",
      "formality": "Semi-formal"
    }
  },
  "rankings": [
    { "index": 0, "name": "Outfit 1", "score": 8.5, "brief": "Short honest verdict.", "bestFor": "Another occasion it would suit better." }
  ],
  "dressCodeDecoder": {
    "meaning": "What the dress code means in plain English.",
    "doWear": ["item"],
    "avoid": ["item"],
    "indianContext": "Any Indian-specific note"
  },
  "weatherAdvice": "Specific fabric and layering advice based on the weather.",
  "funFact": "One interesting fashion or styling tip relevant to this occasion."
}`
 
async function callGemini(parts) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured')
 
  let lastError
  for (const model of GEMINI_MODELS) {
    try {
      console.log(`Trying model: ${model}`)
      const generationConfig = {
        maxOutputTokens: 8192,
        temperature: 0.25,
        responseMimeType: 'application/json',
      }
      // Gemini 2.5 models "think" before answering, which adds seconds of latency.
      // This task is structured styling, so skip that step.
      if (model.startsWith('gemini-2.5')) generationConfig.thinkingConfig = { thinkingBudget: 0 }

      const res = await axios.post(
        `${GEMINI_BASE}/${model}:generateContent?key=${apiKey}`,
        {
          contents: [{ parts }],
          generationConfig,
        },
        { timeout: 90000, maxContentLength: Infinity, maxBodyLength: Infinity }
      )
      const text = res.data.candidates?.[0]?.content?.parts?.[0]?.text
      if (!text) throw new Error('Empty response from model')
      console.log(`✅ Response from ${model}, length: ${text.length}`)
      return text
    } catch (err) {
      const code = err.response?.data?.error?.code
      console.warn(`❌ ${model} failed (${code}): ${err.response?.data?.error?.message || err.message}`)
      lastError = err
      if (code && code !== 503 && code !== 404 && code !== 429) throw err
      await new Promise(r => setTimeout(r, 300))
    }
  }
  throw lastError
}
 
function parseJSON(text) {
  let clean = text.replace(/<thinking>[\s\S]*?<\/thinking>/gi, '').trim()
  clean = clean.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim()
  const start = clean.indexOf('{')
  const end   = clean.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Could not find valid JSON in model response')
  }
  const jsonStr = clean.slice(start, end + 1)
  try {
    return JSON.parse(jsonStr)
  } catch {
    const fixed = jsonStr.replace(/,(\s*[}\]])/g, '$1')
    return JSON.parse(fixed)
  }
}
 
// Decode dress code (no usage limit)
router.post('/decode-dresscode', protect, async (req, res) => {
  try {
    const { dressCode, occasion } = req.body
    if (!dressCode?.trim()) return res.status(400).json({ message: 'Dress code required' })
    const text = await callGemini([{
      text: `You are an Indian fashion expert. Decode dress code "${dressCode}" for "${occasion || 'general event'}".
Return ONLY valid JSON, no markdown:
{"meaning":"clear explanation in 1-2 sentences","doWear":["specific item"],"avoid":["specific item"],"indianContext":"Indian-specific guidance if any","formality":"casual/smart-casual/semi-formal/formal/black-tie"}`
    }])
    res.json(parseJSON(text))
  } catch (err) {
    console.error('Decode error:', err.message)
    res.status(500).json({ message: 'Could not decode dress code. Please try again.' })
  }
})
 
// Main analysis with usage limit
router.post('/', protect, upload.array('outfits', 5), async (req, res) => {
  const user = req.user
  try {
    // Check free tier limit
    if (!user.isPremium) {
      if (user.dailyCount >= FREE_LIMIT) {
        return res.status(429).json({
          message: `Daily limit of ${FREE_LIMIT} free analyses reached. Upgrade to Premium for unlimited!`,
          limitReached: true,
        })
      }
    }
 
    const files = req.files || []
    if (!files.length) return res.status(400).json({ message: 'Upload at least one outfit photo.' })
    const totalBytes = files.reduce((n, f) => n + f.size, 0)
    if (totalBytes > MAX_TOTAL_BYTES)
      return res.status(413).json({ message: 'Photos are too large. Please use smaller images.' })
 
    const occasion = req.body.occasion || 'General'
    const ctx = {
      dressCode:   req.body.dressCode   || '',
      timeOfDay:   req.body.timeOfDay   || '',
      venueType:   req.body.venueType   || '',
      weather:     req.body.weather     || '',
      concern:     req.body.concern     || '',
      outfitCount: files.length,
    }
 
    const imageParts = files.map(f => ({
      inlineData: { mimeType: f.mimetype || 'image/jpeg', data: f.buffer.toString('base64') }
    }))
 
    const parts  = [...imageParts, { text: buildPrompt(user, occasion, ctx) }]
    const text   = await callGemini(parts)
    const result = parseJSON(text)
 
    // Increment daily count
    await User.findByIdAndUpdate(user._id, {
      $inc: { dailyCount: 1 }
    })
 
    result.occasion       = occasion
    result.context        = ctx
 
    res.json(result)
  } catch (err) {
    console.error('Analysis error:', err.response?.data || err.message)
    if (err.code === 'ECONNABORTED')
      return res.status(504).json({ message: 'Timed out. Try fewer or smaller photos.' })
    if (err.response?.data?.error?.code === 503)
      return res.status(503).json({ message: 'Service is busy. Please try again in a moment.' })
    res.status(500).json({ message: 'Analysis failed. Please try again.' })
  }
})
 
module.exports = router