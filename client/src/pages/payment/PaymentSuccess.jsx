import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function PaymentSuccess() {
  const { user } = useAuth()
  const first = user?.name?.split(' ')[0]
  return (
    <div className="success-wrap">
      <div className="success-card fade-up">
        <div className="success-seal">P</div>
        <span className="badge badge-gold" style={{ marginBottom: 16 }}>Premium active</span>
        <h2>Welcome to Premium{first ? `, ${first}` : ''}.</h2>
        <p>Your payment is confirmed. You now have unlimited outfit analyses and the full styling suite.</p>
        <div className="success-actions">
          <Link to="/analyse" className="btn btn-gold btn-lg">Start analysing</Link>
          <Link to="/profile" className="btn btn-outline btn-lg">View profile</Link>
        </div>
      </div>
    </div>
  )
}
