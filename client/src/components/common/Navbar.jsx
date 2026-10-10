import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate   = useNavigate()
  const location   = useLocation()
  const [open, setOpen]         = useState(false)
  const [dropOpen, setDrop]     = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const dropRef = useRef(null)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 16)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    const fn = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setDrop(false) }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  useEffect(() => { setOpen(false); setDrop(false) }, [location.pathname])

  const handleLogout = () => { logout(); navigate('/') }
  const active = p => (location.pathname === p ? 'active' : '')
  const usage  = Math.min(((user?.dailyCount || 0) / 5) * 100, 100)

  return (
    <nav className={`navbar${scrolled ? ' navbar--scrolled' : ''}`}>
      <div className="navbar__inner container">
        <Link to="/" className="navbar__logo">Style<span>AI</span></Link>

        <div className={`navbar__links${open ? ' open' : ''}`}>
          {user ? (
            <>
              <Link to="/analyse"  className={`navbar__link ${active('/analyse')}`}>Analyse</Link>
              <Link to="/wardrobe" className={`navbar__link ${active('/wardrobe')}`}>Wardrobe</Link>
              {!user.isPremium && <Link to="/pricing" className="navbar__upgrade">Upgrade</Link>}

              <div className="navbar__user" ref={dropRef}>
                <button className="navbar__avatar-btn" onClick={() => setDrop(d => !d)}>
                  <div className="navbar__avatar">{user.name?.[0]?.toUpperCase()}</div>
                  <span className="navbar__username">{user.name?.split(' ')[0]}</span>
                </button>

                {dropOpen && (
                  <div className="navbar__dropdown">
                    <div className="navbar__dropdown-header">
                      <div className="navbar__dropdown-name">{user.name}</div>
                      <div className="navbar__dropdown-email">{user.email}</div>
                      {user.isPremium ? (
                        <span className="badge badge-gold">Premium active</span>
                      ) : (
                        <>
                          <div className="navbar__usage-bar"><div className="navbar__usage-fill" style={{ width: `${usage}%` }} /></div>
                          <span className="navbar__usage-text">{user.dailyCount || 0} of 5 analyses used today</span>
                        </>
                      )}
                    </div>
                    <Link to="/profile"  className="navbar__dropdown-item">My profile</Link>
                    <Link to="/wardrobe" className="navbar__dropdown-item">Wardrobe</Link>
                    {!user.isPremium && <Link to="/pricing" className="navbar__dropdown-item navbar__dropdown-item--gold">Upgrade to Premium</Link>}
                    <div className="navbar__dropdown-divider" />
                    <button className="navbar__dropdown-item navbar__dropdown-item--danger" onClick={handleLogout}>Sign out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/pricing"  className={`navbar__link ${active('/pricing')}`}>Pricing</Link>
              <Link to="/login"    className={`navbar__link ${active('/login')}`}>Sign in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
            </>
          )}
        </div>

        <button className="navbar__hamburger" onClick={() => setOpen(o => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
    </nav>
  )
}
