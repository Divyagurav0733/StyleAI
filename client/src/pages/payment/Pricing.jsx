import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'

const QR_IMAGE = '/payment-qr.jpeg'
const SUPPORT  = 'styleai.support@gmail.com'

const PLAN_DETAILS = {
  monthly: {
    featured: true,
    tag: 'Most popular',
    perks: ['Unlimited outfit analyses', 'Complete accessory guide', 'Dress code decoder', 'Priority processing', 'Weather-aware advice'],
  },
  annual: {
    featured: false,
    tag: 'Best value',
    perks: ['Everything in monthly', 'About ₹67 a month', 'Priority support'],
  },
}

const FAQS = [
  { q: 'What counts as one analysis?', a: 'One upload and one press of “Analyse outfits”. You can include 1 to 5 outfits in each analysis.' },
  { q: 'Does the free limit reset?', a: 'Yes. Your five free analyses reset every day at midnight IST.' },
  { q: 'How soon does Premium start?', a: 'After you submit your transaction ID we confirm the payment and activate Premium. This usually takes a few hours during the day.' },
  { q: 'Can I get a refund?', a: `Yes. Write to ${SUPPORT} within seven days of payment and we will refund the unused part.` },
  { q: 'Which UPI apps work?', a: 'Any UPI app: Google Pay, PhonePe, Paytm, BHIM, Amazon Pay, or your bank’s app.' },
]

export default function Pricing() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()

  const [config, setConfig]       = useState(null)
  const [selected, setSelected]   = useState('monthly')
  const [step, setStep]           = useState('plans')   // plans | pay | pending
  const [loading, setLoading]     = useState(false)
  const [txnId, setTxnId]         = useState('')
  const [copied, setCopied]       = useState(false)
  const [qrMissing, setQrMissing] = useState(false)
  const [openFaq, setOpenFaq]     = useState(null)

  useEffect(() => {
    axios.get('/api/payment/config')
      .then(r => setConfig(r.data))
      .catch(() => toast.error('Could not load payment details. Please refresh the page.'))
  }, [])

  const plans = config?.plans || []
  const plan  = plans.find(p => p.id === selected)

  const upiLink = plan && config
    ? `upi://pay?pa=${encodeURIComponent(config.upiId)}&pn=${encodeURIComponent(config.payeeName)}&am=${plan.price}&cu=INR&tn=${encodeURIComponent('StyleAI ' + plan.name)}`
    : '#'

  const copyUpiId = () => {
    if (!config) return
    navigator.clipboard.writeText(config.upiId).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSubmit = async () => {
    const ref = txnId.trim()
    if (!ref) { toast.error('Enter the UPI transaction ID'); return }
    setLoading(true)
    try {
      await axios.post('/api/payment/submit', { planId: selected, txnId: ref, amount: plan.price })
      toast.success('Payment submitted for review')
      setStep('pending')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit. Please try again.')
    } finally { setLoading(false) }
  }

  const checkStatus = async () => {
    setLoading(true)
    try {
      const { data } = await axios.get('/api/payment/status')
      if (data.isPremium) {
        updateUser({ isPremium: true, premiumPlan: data.premiumPlan, premiumExpiry: data.premiumExpiry })
        navigate('/payment-success')
      } else if (data.latest?.status === 'rejected') {
        toast.error('We could not confirm this payment. Please contact support with your transaction ID.')
      } else {
        toast('Still under review. We will activate Premium soon.')
      }
    } catch { toast.error('Could not check status') }
    finally { setLoading(false) }
  }

  /* ── Under review ── */
  if (step === 'pending' && plan) return (
    <div className="pay-wrap">
      <div className="pay-form pay-pending fade-up">
        <span className="eyebrow">Payment received</span>
        <h2>Thank you. We are confirming it.</h2>
        <p>
          Your payment of ₹{plan.price} is under review. Premium turns on as soon as it is confirmed, usually within a few hours.
        </p>
        <div><span className="ref">Transaction ID: {txnId.trim()}</span></div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" onClick={checkStatus} disabled={loading}>
            {loading ? 'Checking…' : 'Check status'}
          </button>
        </div>
        <p className="help-line">Questions? Write to <a href={`mailto:${SUPPORT}`}>{SUPPORT}</a></p>
      </div>
    </div>
  )

  /* ── Pay ── */
  if (step === 'pay' && plan && config) return (
    <div className="pay-wrap">
      <button className="btn btn-ghost pay-back" onClick={() => setStep('plans')}>Back to plans</button>
      <div className="pay-grid">
        <div className="pay-qr-card fade-up">
          <span className="eyebrow">Scan to pay</span>
          {qrMissing ? (
            <div className="qr-missing">The scanner image is not available. Pay using the UPI ID below.</div>
          ) : (
            <img src={QR_IMAGE} alt="UPI scanner" onError={() => setQrMissing(true)} />
          )}
          <div className="upi-box">
            <div className="upi-box__label">UPI ID</div>
            <div className="upi-box__id">{config.upiId}</div>
            <div className="upi-box__amount">Amount: ₹{plan.price} · {plan.name}</div>
            <button className="btn btn-outline btn-sm upi-box__copy" onClick={copyUpiId}>
              {copied ? 'Copied' : 'Copy UPI ID'}
            </button>
          </div>
          <a href={upiLink} className="btn btn-gold btn-lg btn-block" style={{ marginTop: 18 }}>
            Open UPI app to pay ₹{plan.price}
          </a>
        </div>

        <div className="pay-form fade-up">
          <ol className="pay-steps" style={{ marginBottom: 28 }}>
            <li><span className="n">1</span><div><strong>Pay ₹{plan.price}</strong><span>Scan the code or send to the UPI ID.</span></div></li>
            <li><span className="n">2</span><div><strong>Find the transaction ID</strong><span>In your UPI app, open the payment and copy the UPI reference or transaction ID.</span></div></li>
            <li><span className="n">3</span><div><strong>Submit it here</strong><span>Premium turns on once we confirm the payment.</span></div></li>
          </ol>
          <div className="form-group">
            <label className="form-label">UPI transaction ID</label>
            <input className="form-input" placeholder="For example 421234567890" value={txnId}
              onChange={e => setTxnId(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
          </div>
          <button className="btn btn-primary btn-lg btn-block" onClick={handleSubmit} disabled={loading || !txnId.trim()}>
            {loading ? 'Submitting…' : 'Submit payment'}
          </button>
          <p className="help-line">Having trouble? Write to <a href={`mailto:${SUPPORT}`}>{SUPPORT}</a></p>
        </div>
      </div>
    </div>
  )

  /* ── Plans ── */
  return (
    <div>
      <div className="container pricing-hero fade-up">
        <span className="eyebrow">Pricing</span>
        <h1>Simple plans. No surprises.</h1>
        <p>Start free with five analyses a day. Upgrade for unlimited access and the full styling suite.</p>
      </div>

      <div className="container">
        <div className="free-strip">
          <div><strong>Free, for everyone</strong><div className="muted" style={{ fontSize: '.9rem' }}>Five outfit analyses every day. No card needed.</div></div>
          {!user && <Link to="/register" className="btn btn-outline">Create free account</Link>}
          {user && !user.isPremium && <span className="badge badge-navy">You are on the free plan</span>}
          {user?.isPremium && <span className="badge badge-gold">Premium active</span>}
        </div>

        {!config ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <>
            <div style={{ textAlign: 'center' }}>
              <div className="plan-toggle">
                {plans.map(p => (
                  <button key={p.id} className={selected === p.id ? 'active' : ''} onClick={() => setSelected(p.id)}>
                    {p.name.replace('Premium ', '')}
                    {PLAN_DETAILS[p.id]?.tag && <span className="plan-save">{PLAN_DETAILS[p.id].tag}</span>}
                  </button>
                ))}
              </div>
            </div>

            {plan && (
              <div className="plan-wrap">
                <div className={`plan-card ${PLAN_DETAILS[selected]?.featured ? 'plan-card--featured' : ''} fade-up`}>
                  <span className="plan-tag">{PLAN_DETAILS[selected]?.tag}</span>
                  <h3>{plan.name}</h3>
                  <div className="plan-price">₹{plan.price}<small> {selected === 'annual' ? '/ year' : '/ month'}</small></div>
                  <div className="plan-note">{selected === 'annual' ? 'Billed once a year' : 'Billed monthly, cancel any time'}</div>
                  <ul>
                    {PLAN_DETAILS[selected]?.perks.map(f => <li key={f}>{f}</li>)}
                  </ul>
                  <button className={`btn btn-block btn-lg ${PLAN_DETAILS[selected]?.featured ? 'btn-gold' : 'btn-primary'}`}
                    onClick={() => { if (!user) { navigate('/register'); return } setStep('pay') }}>
                    {user ? `Continue with ${plan.name.replace('Premium ', '')}` : 'Create an account to subscribe'}
                  </button>
                  {!user && <p className="help-line" style={{ textAlign: 'center' }}>Already registered? <Link to="/login">Sign in</Link></p>}
                </div>

                <div className="pay-panel fade-up">
                  <span className="eyebrow">How payment works</span>
                  <h3>Pay with any UPI app</h3>
                  <div className="pay-panel__amount">₹{plan.price}</div>
                  <p className="pay-panel__sub">Scan the code or send to our UPI ID. Then enter the transaction ID so we can confirm it.</p>
                  <ol className="pay-steps">
                    <li><span className="n">1</span><div><strong>Pay the exact amount</strong><span>Use the scanner or UPI ID on the next step.</span></div></li>
                    <li><span className="n">2</span><div><strong>Submit the transaction ID</strong><span>Copy it from your UPI app’s payment history.</span></div></li>
                    <li><span className="n">3</span><div><strong>Premium turns on</strong><span>After we confirm the payment, usually within a few hours.</span></div></li>
                  </ol>
                </div>
              </div>
            )}
          </>
        )}

        <div className="faq">
          <h2>Questions</h2>
          {FAQS.map((f, i) => (
            <div key={i} className="faq-item">
              <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <span>{f.q}</span>
                <span className="mark">{openFaq === i ? '–' : '+'}</span>
              </button>
              {openFaq === i && <div className="faq-a">{f.a}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
