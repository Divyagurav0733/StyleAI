import React, { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const SKIN_TONES  = ['very-fair', 'fair', 'wheatish', 'medium-brown', 'dark-brown', 'deep']
const BODY_TYPES  = ['hourglass', 'pear', 'apple', 'rectangle', 'inverted-triangle']
const STYLE_PREFS = ['Traditional', 'Western', 'Indo-Western', 'Minimalist', 'Bold & colourful', 'Mix of everything']
const GENDERS     = ['Woman', 'Man', 'Non-binary', 'Prefer not to say']

export default function Profile() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    name:            user?.name            || '',
    city:            user?.city            || '',
    skinTone:        user?.skinTone        || '',
    bodyType:        user?.bodyType        || '',
    gender:          user?.gender          || '',
    stylePreference: user?.stylePreference || '',
  })
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    setLoading(true)
    try {
      const { data } = await axios.put('/api/profile/update', form)
      updateUser(data)
      toast.success('Profile updated')
    } catch { toast.error('Could not update profile') }
    finally { setLoading(false) }
  }

  const expiry = user?.premiumExpiry
    ? new Date(user.premiumExpiry).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : null

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <span className="eyebrow">Account</span>
          <h1>Your profile</h1>
          <p>These details shape every recommendation you receive.</p>
        </div>
      </div>

      <div className="container profile-body">
        <div className={`plan-status ${user?.isPremium ? 'plan-status--premium' : ''}`}>
          <div>
            {user?.isPremium ? (
              <>
                <div className="plan-status__title">Premium active</div>
                <div className="plan-status__sub">Unlimited analyses{expiry ? ` · renews until ${expiry}` : ''}</div>
              </>
            ) : (
              <>
                <div className="plan-status__title">Free plan</div>
                <div className="plan-status__sub">{user?.dailyCount || 0} of 5 analyses used today · resets at midnight IST</div>
              </>
            )}
          </div>
          {user?.isPremium
            ? <span className="badge badge-gold">Active</span>
            : <Link to="/pricing" className="btn btn-gold">Upgrade to Premium</Link>}
        </div>

        <div className="profile-grid">
          <div className="profile-section">
            <h3>Basic details</h3>
            <div className="form-group">
              <label className="form-label">Full name</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Your name" />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" value={form.city} onChange={e => set('city', e.target.value)} placeholder="For example Mumbai" />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Gender</label>
              <div className="pill-group">
                {GENDERS.map(g => (
                  <button key={g} className={`pill ${form.gender === g ? 'active' : ''}`} onClick={() => set('gender', g)}>{g}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="profile-section">
            <h3>Style details</h3>
            <div className="form-group">
              <label className="form-label">Skin tone</label>
              <div className="pill-group">
                {SKIN_TONES.map(s => (
                  <button key={s} className={`pill ${form.skinTone === s ? 'active' : ''}`} onClick={() => set('skinTone', s)}>{s.replace(/-/g, ' ')}</button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Body type</label>
              <div className="pill-group">
                {BODY_TYPES.map(b => (
                  <button key={b} className={`pill ${form.bodyType === b ? 'active' : ''}`} onClick={() => set('bodyType', b)}>{b.replace(/-/g, ' ')}</button>
                ))}
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Style preference</label>
              <div className="pill-group">
                {STYLE_PREFS.map(s => (
                  <button key={s} className={`pill ${form.stylePreference === s ? 'active' : ''}`} onClick={() => set('stylePreference', s)}>{s}</button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="profile-actions">
          <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={loading}>
            {loading ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
