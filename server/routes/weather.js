const router = require('express').Router()
const axios  = require('axios')

const WEATHER_API = 'https://wttr.in'

router.get('/:city', async (req, res) => {
  try {
    const city = req.params.city
    const url  = `${WEATHER_API}/${encodeURIComponent(city)}?format=j1`
    const resp = await axios.get(url, { timeout: 8000 })
    const cur  = resp.data.current_condition?.[0]
    if (!cur) return res.status(404).json({ message: 'City not found' })
    res.json({
      city,
      temp:        parseInt(cur.temp_C),
      feelsLike:   parseInt(cur.FeelsLikeC),
      humidity:    parseInt(cur.humidity),
      description: cur.weatherDesc?.[0]?.value || '',
      windSpeed:   parseInt(cur.windspeedKmph),
    })
  } catch (err) {
    res.status(500).json({ message: 'Weather fetch failed' })
  }
})

module.exports = router
