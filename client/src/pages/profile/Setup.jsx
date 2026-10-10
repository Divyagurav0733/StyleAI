import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'

const SKIN_TONES = [
  { id: 'very-fair',    label: 'Very fair',    color: '#FDDCC4', desc: 'Burns easily' },
  { id: 'fair',         label: 'Fair',         color: '#F5C9A0', desc: 'Burns sometimes' },
  { id: 'wheatish',     label: 'Wheatish',     color: '#D4A574', desc: 'Rarely burns' },
  { id: 'medium-brown', label: 'Medium brown', color: '#B07D50', desc: 'Olive to medium brown' },
  { id: 'dark-brown',   label: 'Dark brown',   color: '#7D4F2A', desc: 'Rich dark brown' },
  { id: 'deep',         label: 'Deep',         color: '#3D2010', desc: 'Never burns' },
]
const BODY_TYPES = [
  { id: 'hourglass',         label: 'Hourglass',         desc: 'Balanced shoulders and hips, defined waist' },
  { id: 'pear',              label: 'Pear',              desc: 'Hips wider than shoulders' },
  { id: 'apple',             label: 'Apple',             desc: 'Fuller midsection' },
  { id: 'rectangle',         label: 'Rectangle',         desc: 'Even proportions' },
  { id: 'inverted-triangle', label: 'Inverted triangle', desc: 'Shoulders wider than hips' },
]
const STYLE_PREFS = ['Traditional', 'Western', 'Indo-Western', 'Minimalist', 'Bold & colourful', 'Mix of everything']
const GENDERS     = ['Woman', 'Man', 'Non-binary', 'Prefer not to say']
const STEPS       = ['City', 'Skin tone', 'Body type', 'Style']

export default function Setup() {
  const [step, setStep]       = useState(0)
  const [loading, setLoading] = useState(false)
  const [form, setForm]       = useState({ city: '', skinTone: '', bodyType: '', gender: '', stylePreference: '' })
  const { updateUser }        = useAuth()
  const navigate              = useNavigate()
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const canNext = () => {
    if (step === 0) return form.city.trim().length > 0
    if (step === 1) return !!form.skinTone
    if (step === 2) return !!form.bodyType
    return !!form.gender && !!form.stylePreference
  }

  const handleFinish = async () => {
    setLoading(true)
    try {
      const { data } = await axios.put('/api/profile/setup', form)
      updateUser(data)
      toast.success('Profile saved. Your results will now be personalised.')
      navigate('/analyse')
    } catch { toast.error('Could not save profile') }
    finally { setLoading(false) }
  }

  return (
    <div className="setup-page">
      <div className="container-xs">
        <div className="setup-header">
          <div className="setup-header__brand">Style<span>AI</span></div>
          <p>A few details so every recommendation fits you.</p>
          <div className="stepper">
            {STEPS.map((s, i) => (
              <div key={s} className={`stepper__step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
                <div className="stepper__dot">{i + 1}</div>
                <span className="stepper__label">{s}</span>
                {i < STEPS.length - 1 && <div className="stepper__line" />}
              </div>
            ))}
          </div>
        </div>

        <div className="setup-card fade-up" key={step}>
          {step === 0 && (
            <>
              <span className="eyebrow">Step 1 of 4</span>
              <h2>Where are you based?</h2>
              <p>We use your city to check the weather, so fabric and layering advice fits the day.</p>
              <div className="form-group" style={{ marginTop: 26, marginBottom: 0 }}>
                <label className="form-label">City</label>
                <input className="form-input" placeholder="For example Mumbai, Delhi, Bengaluru"
                  value={form.city} onChange={e => set('city', e.target.value)} autoFocus />
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <span className="eyebrow">Step 2 of 4</span>
              <h2>What is your skin tone?</h2>
              <p>Check your inner wrist in natural light and choose the closest shade. This drives colour matching.</p>
              <div className="skin-list">
                {SKIN_TONES.map(s => (
                  <div key={s.id} className={`skin-row ${form.skinTone === s.id ? 'sel' : ''}`} onClick={() => set('skinTone', s.id)}>
                    <div className="skin-swatch" style={{ background: s.color }} />
                    <div className="skin-info"><strong>{s.label}</strong><span>{s.desc}</span></div>
                    {form.skinTone === s.id && <div className="skin-check" />}
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <span className="eyebrow">Step 3 of 4</span>
              <h2>What is your body type?</h2>
              <p>This shapes the silhouettes and cuts we recommend, so the advice is specific to you.</p>
              <div className="body-grid">
                {BODY_TYPES.map(b => (
                  <div key={b.id} className={`body-card ${form.bodyType === b.id ? 'sel' : ''}`} onClick={() => set('bodyType', b.id)}>
                    <strong>{b.label}</strong>
                    <span>{b.desc}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <span className="eyebrow">Step 4 of 4</span>
              <h2>Your style</h2>
              <p>Helps us understand your fashion personality.</p>
              <div className="form-group" style={{ marginTop: 26 }}>
                <label className="form-label">Gender</label>
                <div className="pill-group">
                  {GENDERS.map(g => (
                    <button key={g} className={`pill ${form.gender === g ? 'active' : ''}`} onClick={() => set('gender', g)}>{g}</button>
                  ))}
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Usual style</label>
                <div className="pill-group">
                  {STYLE_PREFS.map(s => (
                    <button key={s} className={`pill ${form.stylePreference === s ? 'active' : ''}`} onClick={() => set('stylePreference', s)}>{s}</button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="setup-nav">
          {step > 0 && <button className="btn btn-outline" onClick={() => setStep(s => s - 1)}>Back</button>}
          <div className="spacer" />
          {step < STEPS.length - 1
            ? <button className="btn btn-primary btn-lg" onClick={() => setStep(s => s + 1)} disabled={!canNext()}>Continue</button>
            : <button className="btn btn-gold btn-lg" onClick={handleFinish} disabled={!canNext() || loading}>{loading ? 'Saving…' : 'Finish setup'}</button>
          }
        </div>
      </div>
    </div>
  )
}
