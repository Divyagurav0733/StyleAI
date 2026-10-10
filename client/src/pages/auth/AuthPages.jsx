import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const POINTS = [
  'Recommendations matched to your skin tone',
  'Silhouettes chosen for your body type',
  'Indian and Western occasions, understood',
  'A complete accessory guide for every look',
]

function AuthShell({ title, lead, children }) {
  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left__brand">Style<span>AI</span></div>
        <div>
          <h2>{title}</h2>
          <p>{lead}</p>
        </div>
        <ul className="auth-points">
          {POINTS.map(p => <li key={p}>{p}</li>)}
        </ul>
      </div>
      <div className="auth-right">
        <div className="auth-box fade-up">{children}</div>
      </div>
    </div>
  )
}

function PasswordInput({ value, onChange, placeholder, minLength }) {
  const [show, setShow] = useState(false)
  return (
    <div className="password-row">
      <input
        type={show ? 'text' : 'password'}
        className="form-input"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        minLength={minLength}
      />
      <button type="button" className="password-toggle" onClick={() => setShow(s => !s)}>
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  )
}

export function LoginPage() {
  const [form, setForm]       = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault(); setLoading(true)
    try {
      const u = await login(form.email, form.password)
      toast.success(`Welcome back, ${u.name}`)
      navigate(u.setupComplete ? '/analyse' : '/setup')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sign in failed')
    } finally { setLoading(false) }
  }

  return (
    <AuthShell title="Welcome back." lead="Your stylist has been waiting. Pick up where you left off and find the right outfit for tonight.">
      <div className="auth-box__header">
        <h1>Sign in</h1>
        <p>New here? <Link to="/register">Create a free account</Link></p>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input type="email" className="form-input" placeholder="you@example.com"
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <PasswordInput placeholder="Your password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="auth-divider">No account yet? <Link to="/register">Register free</Link></p>
    </AuthShell>
  )
}

export function RegisterPage() {
  const [form, setForm]       = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate     = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await register(form.name, form.email, form.password)
      toast.success('Account created. Let us set up your style profile.')
      navigate('/setup')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <AuthShell title="Dress with intention." lead="Outfit analysis personalised to your skin tone, body type and style. Free to start, no card required.">
      <div className="auth-box__header">
        <h1>Create account</h1>
        <p>Already registered? <Link to="/login">Sign in</Link></p>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Full name</label>
          <input className="form-input" placeholder="Your name"
            value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="form-group">
          <label className="form-label">Email</label>
          <input type="email" className="form-input" placeholder="you@example.com"
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <PasswordInput placeholder="At least 6 characters" minLength={6} value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="auth-divider">Already have an account? <Link to="/login">Sign in</Link></p>
    </AuthShell>
  )
}
