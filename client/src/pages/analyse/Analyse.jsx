import React, { useState, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'

const OCCASIONS = [
  { id: 'Wedding',       label: 'Wedding',       sub: 'Ceremony · Sangeet · Reception' },
  { id: 'Office',        label: 'Office',        sub: 'Meetings · Presentations' },
  { id: 'Festival',      label: 'Festival',      sub: 'Diwali · Holi · Eid' },
  { id: 'Date Night',    label: 'Date night',    sub: 'Dinner · Rooftop · Movie' },
  { id: 'Party',         label: 'Party',         sub: 'Birthday · Cocktail · House' },
  { id: 'Temple',        label: 'Temple / pooja', sub: 'Religious · Auspicious' },
  { id: 'Beach',         label: 'Beach / travel', sub: 'Vacation · Outdoor' },
  { id: 'Job Interview', label: 'Interview',     sub: 'Corporate · Startup' },
  { id: 'Formal Dinner', label: 'Formal dinner', sub: 'Gala · Award night' },
  { id: 'Graduation',    label: 'Graduation',    sub: 'Ceremony · Celebration' },
  { id: 'Casual',        label: 'Casual day',    sub: 'Brunch · Shopping' },
  { id: 'Custom',        label: 'Something else', sub: 'Describe your occasion' },
]
const TIMES  = ['Morning', 'Afternoon', 'Evening', 'Night']
const VENUES = ['Indoor', 'Outdoor', 'Both']
const FREE_LIMIT = 5
const MSGS = [
  'Reading colours and patterns',
  'Checking occasion compatibility',
  'Matching your skin tone to colours',
  'Analysing fabric and formality',
  'Checking cultural guidelines',
  'Comparing your outfits',
  'Building your accessory guide',
  'Writing your style report',
]

// Resize and re-encode each photo in the browser before upload.
const MAX_SIDE = 1280
const MAX_INPUT_BYTES = 15 * 1024 * 1024

async function compressImage(file) {
  if (file.size > MAX_INPUT_BYTES) throw new Error('too large')
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('unreadable'))
      i.src = objectUrl
    })
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width  = Math.round(img.naturalWidth * scale)
    canvas.height = Math.round(img.naturalHeight * scale)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    const url  = canvas.toDataURL('image/jpeg', 0.85)
    const blob = await (await fetch(url)).blob()
    return { blob, url }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export default function Analyse() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()

  const [items, setItems]           = useState([])   // [{ blob, url }] in analysis order
  const [optimising, setOptimising] = useState(false)
  const [occasion, setOccasion]     = useState('')
  const [customOcc, setCustomOcc]   = useState('')
  const [dressCode, setDressCode]   = useState('')
  const [dcDecoded, setDcDecoded]   = useState(null)
  const [dcLoading, setDcLoading]   = useState(false)
  const [timeOfDay, setTimeOfDay]   = useState('')
  const [venueType, setVenueType]   = useState('')
  const [concern, setConcern]       = useState('')
  const [weather, setWeather]       = useState(null)
  const [analysing, setAnalysing]   = useState(false)
  const [loadMsg, setLoadMsg]       = useState(MSGS[0])

  const dailyCount   = user?.dailyCount || 0
  const isPremium    = user?.isPremium  || false
  const limitReached = !isPremium && dailyCount >= FREE_LIMIT
  const usagePct     = Math.min((dailyCount / FREE_LIMIT) * 100, 100)
  const finalOcc     = occasion === 'Custom' ? customOcc : occasion

  useEffect(() => {
    if (user?.city) {
      axios.get(`/api/weather/${encodeURIComponent(user.city)}`)
        .then(r => { if (r.data?.temp) setWeather(r.data) })
        .catch(() => {})
    }
  }, [user])

  const onDrop = useCallback(async accepted => {
    if (items.length + accepted.length > 5) { toast.error('You can add up to 5 outfits'); return }
    setOptimising(true)
    const results = await Promise.allSettled(accepted.map(compressImage))
    setOptimising(false)
    const ok = results.filter(r => r.status === 'fulfilled').map(r => r.value)
    const failed = results.length - ok.length
    if (failed) toast.error(`${failed} photo${failed > 1 ? 's' : ''} could not be read. Use JPG, PNG or WebP under 15 MB.`)
    if (ok.length) setItems(prev => [...prev, ...ok])
  }, [items])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/webp': ['.webp'] },
    multiple: true, maxFiles: 5, disabled: limitReached || optimising,
  })

  const removeFile = i => setItems(prev => prev.filter((_, idx) => idx !== i))

  const decodeDressCode = async () => {
    if (!dressCode.trim()) return
    setDcLoading(true); setDcDecoded(null)
    try {
      const { data } = await axios.post('/api/analyse/decode-dresscode', { dressCode, occasion: occasion || 'general' })
      setDcDecoded(data)
    } catch { toast.error('Could not decode this dress code') }
    finally { setDcLoading(false) }
  }

  const handleAnalyse = async () => {
    if (limitReached) { toast.error('Daily limit reached. Upgrade to Premium for unlimited analyses.'); return }
    setAnalysing(true)
    let idx = 0; setLoadMsg(MSGS[0])
    const iv = setInterval(() => { idx = (idx + 1) % MSGS.length; setLoadMsg(MSGS[idx]) }, 2400)
    try {
      const fd = new FormData()
      items.forEach((it, i) => fd.append('outfits', it.blob, `outfit-${i + 1}.jpg`))
      fd.append('occasion',  finalOcc)
      fd.append('dressCode', dressCode)
      fd.append('timeOfDay', timeOfDay)
      fd.append('venueType', venueType)
      fd.append('concern',   concern)
      fd.append('weather',   weather?.temp ? `${weather.temp}°C, ${weather.description}, humidity ${weather.humidity}%` : '')
      const { data } = await axios.post('/api/analyse', fd, { timeout: 90000 })
      clearInterval(iv)
      if (!isPremium) updateUser({ dailyCount: dailyCount + 1 })
      navigate('/results', { state: { result: data, previews: items.map(it => it.url) } })
    } catch (err) {
      clearInterval(iv); setAnalysing(false)
      if (err.response?.status === 429) {
        toast.error('Daily limit reached. Upgrade to Premium for unlimited analyses.')
      } else if (err.code === 'ECONNABORTED') {
        toast.error('This took too long. Try fewer or smaller photos.')
      } else {
        toast.error(err.response?.data?.message || 'Analysis failed. Please try again.')
      }
    }
  }

  if (analysing) return (
    <div className="analyse-overlay">
      <span className="eyebrow">Analysing</span>
      <h2>Styling your look</h2>
      <p className="analyse-overlay__msg">{loadMsg}…</p>
      <div className="analyse-overlay__strip">
        {items.map((p, i) => (
          <div key={i} className="analyse-overlay__thumb" style={{ backgroundImage: `url(${p.url})`, animationDelay: `${i * 0.1}s` }} />
        ))}
      </div>
      <div className="spinner" />
      <p className="analyse-overlay__sub">Usually 10 to 25 seconds</p>
    </div>
  )

  return (
    <div className="container analyse-page">
      <div className="a-title">
        <span className="eyebrow">New analysis</span>
        <h1>Let us look at your outfits</h1>
        <p>Add up to five outfits, choose the occasion, and add any context that matters.</p>
      </div>

      {/* Usage */}
      {!isPremium && (
        <div className="card" style={{ marginBottom: 22, padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <strong style={{ color: 'var(--ink)' }}>{FREE_LIMIT - dailyCount} free {FREE_LIMIT - dailyCount === 1 ? 'analysis' : 'analyses'} left today</strong>
            <div className="muted" style={{ fontSize: '.85rem' }}>Resets at midnight IST</div>
          </div>
          <div style={{ width: 200 }}>
            <div className="score-bar-track"><div className="score-bar-fill" style={{ width: `${usagePct}%` }} /></div>
          </div>
        </div>
      )}

      {/* Step 1: photos */}
      <div className="a-section">
        <div className="a-section__head">
          <div className="a-step">1</div>
          <div>
            <h3>Upload your outfits</h3>
            <p>Between 1 and 5 photos. Full-length shots work best.</p>
          </div>
        </div>
        <div {...getRootProps()} className={`dropzone ${isDragActive ? 'drag-active' : ''} ${items.length > 0 ? 'has-files' : ''}`}>
          <input {...getInputProps()} />
          {optimising ? (
            <p className="dropzone__title">Preparing your photos…</p>
          ) : items.length === 0 ? (
            <>
              <p className="dropzone__title">{limitReached ? 'Daily limit reached' : 'Drop photos here, or click to choose'}</p>
              <p className="dropzone__hint">JPG, PNG or WebP · up to 15 MB each · photos are optimised automatically</p>
            </>
          ) : (
            <p className="dropzone__hint">Add more photos ({items.length} of 5 added)</p>
          )}
        </div>
        {items.length > 0 && (
          <div className="photo-grid">
            {items.map((p, i) => (
              <div key={i} className="photo-tile">
                <img src={p.url} alt={`Outfit ${i + 1}`} />
                <span className="photo-tile__no">Outfit {i + 1}</span>
                <button className="photo-tile__remove" onClick={e => { e.stopPropagation(); removeFile(i) }}>Remove</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Step 2: occasion */}
      <div className="a-section">
        <div className="a-section__head">
          <div className="a-step">2</div>
          <div>
            <h3>What is the occasion?</h3>
            <p>Choose the event these outfits are for.</p>
          </div>
        </div>
        <div className="occasion-grid">
          {OCCASIONS.map(o => (
            <div key={o.id} className={`occasion-tile ${occasion === o.id ? 'sel' : ''}`} onClick={() => setOccasion(o.id)}>
              <div className="occasion-tile__name">{o.label}</div>
              <div className="occasion-tile__sub">{o.sub}</div>
            </div>
          ))}
        </div>
        {occasion === 'Custom' && (
          <textarea className="form-input" style={{ marginTop: 16 }} rows={3}
            placeholder="Describe the occasion. For example: cousin's engagement, rooftop venue, evening, around 50 guests."
            value={customOcc} onChange={e => setCustomOcc(e.target.value)} />
        )}
      </div>

      {/* Step 3: context */}
      <div className="a-section">
        <div className="a-section__head">
          <div className="a-step">3</div>
          <div>
            <h3>Add context <span className="opt">optional, but it improves results</span></h3>
            <p>Dress code, time, venue and any concerns.</p>
          </div>
        </div>

        <div className="context-block">
          <label className="form-label">Dress code</label>
          <div className="dc-row">
            <input className="form-input" placeholder="For example: black tie, traditional, smart casual"
              value={dressCode} onChange={e => setDressCode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && decodeDressCode()} />
            <button className="btn btn-outline" onClick={decodeDressCode} disabled={!dressCode.trim() || dcLoading}>
              {dcLoading ? 'Decoding…' : 'Decode'}
            </button>
          </div>
          {dcDecoded && (
            <div className="dc-decoded">
              <p className="dc-meaning">{dcDecoded.meaning}</p>
              <div className="dc-cols">
                <div>
                  <p className="dc-col-label" style={{ color: 'var(--sage)' }}>Suggested</p>
                  <ul>{dcDecoded.doWear?.map((d, i) => <li key={i}>{d}</li>)}</ul>
                </div>
                <div>
                  <p className="dc-col-label" style={{ color: 'var(--danger)' }}>Avoid</p>
                  <ul>{dcDecoded.avoid?.map((d, i) => <li key={i}>{d}</li>)}</ul>
                </div>
              </div>
              {dcDecoded.indianContext && <p className="dc-indian">{dcDecoded.indianContext}</p>}
            </div>
          )}
        </div>

        <div className="context-block">
          <label className="form-label">Time of event</label>
          <div className="pill-group">
            {TIMES.map(t => (
              <button key={t} className={`pill ${timeOfDay === t ? 'active' : ''}`}
                onClick={() => setTimeOfDay(t === timeOfDay ? '' : t)}>{t}</button>
            ))}
          </div>
        </div>

        <div className="context-block">
          <label className="form-label">Venue</label>
          <div className="pill-group">
            {VENUES.map(v => (
              <button key={v} className={`pill ${venueType === v ? 'active' : ''}`}
                onClick={() => setVenueType(v === venueType ? '' : v)}>{v}</button>
            ))}
          </div>
        </div>

        <div className="context-block">
          <label className="form-label">Anything you are unsure about</label>
          <textarea className="form-input" rows={2}
            placeholder="For example: is this colour too bright for a daytime wedding?"
            value={concern} onChange={e => setConcern(e.target.value)} />
        </div>

        <div className="context-block">
          <label className="form-label">Weather</label>
          {weather?.temp
            ? <span className="weather-chip">{weather.city} · {weather.temp}°C · {weather.description}</span>
            : <p className="weather-na">{user?.city ? 'Fetching the weather…' : 'Add your city in your profile to include weather advice.'}</p>}
        </div>
      </div>

      {/* Submit bar */}
      <div className="submit-bar">
        <div className="container submit-bar__inner">
          <div className="submit-bar__count">
            {items.length === 0
              ? 'Add at least one outfit to continue'
              : !finalOcc
                ? 'Choose an occasion to continue'
                : <><strong>{items.length}</strong> outfit{items.length > 1 ? 's' : ''} ready · {finalOcc}</>}
          </div>
          <div className="row">
            <span className="submit-bar__note">Usually 10 to 25 seconds</span>
            <button className="btn btn-gold btn-lg" onClick={handleAnalyse}
              disabled={items.length === 0 || !finalOcc || optimising || limitReached}>
              Analyse outfits
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
