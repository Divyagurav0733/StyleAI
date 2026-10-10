import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const FEATURES = [
  { n: '01', title: 'Skin-tone colour matching', desc: 'Every outfit is scored for how well its colours suit your undertone, not just whether they look good in general.' },
  { n: '02', title: 'Body-aware silhouettes',    desc: 'Cuts, necklines and proportions are judged against your body type, with specific tips you can act on.' },
  { n: '03', title: 'Occasion and dress code',   desc: 'Tell us the venue, time and dress code. We check whether each outfit actually fits the event.' },
  { n: '04', title: 'Cultural and weather sense', desc: 'Festive, religious and formal norms are checked, and fabric advice follows today’s weather in your city.' },
]

const STEPS = [
  { t: 'Upload your outfits', d: 'Add up to five photos. We optimise them on your phone so results come back quickly.' },
  { t: 'Add the occasion',    d: 'Choose the event and add the dress code, time and venue if you know them.' },
  { t: 'Read your report',    d: 'See the winning outfit, scores, accessories, improvements and a ranking of every look.' },
]

export default function Landing() {
  const { user } = useAuth()
  const primary = user ? '/analyse' : '/register'

  return (
    <div>
      <section className="hero">
        <div className="container hero__grid">
          <div className="fade-up">
            <span className="eyebrow">Personal styling, decoded</span>
            <h1 className="hero__heading">
              Know what to wear,<br /><em>before</em> you step out.
            </h1>
            <p className="hero__sub">
              Upload your outfits and get a clear, honest report: which look wins, why it suits you,
              what to add and what to change. Built for Indian occasions and everyday dressing.
            </p>
            <div className="row">
              <Link to={primary} className="btn btn-primary btn-lg">Analyse my outfits</Link>
              <Link to="/pricing" className="btn btn-outline btn-lg">See plans</Link>
            </div>
            <div className="hero__stats">
              <div className="hero__stat"><strong>5</strong><span>free analyses every day</span></div>
              <div className="hero__stat"><strong>6</strong><span>style scores per outfit</span></div>
              <div className="hero__stat"><strong>10–25 s</strong><span>typical time to a report</span></div>
            </div>
          </div>

          <div className="fade-up" style={{ animationDelay: '.15s' }}>
            <div className="report-card">
              <div className="report-card__top">
                <span className="report-card__occasion">Wedding · Reception</span>
                <span className="badge badge-gold">Winner</span>
              </div>
              <div className="report-card__score">8.7<small> /10</small></div>
              <div className="report-card__name">Emerald silk kurta set</div>
              <div className="report-card__bars">
                {[['Colour harmony', 92], ['Occasion fit', 88], ['Body balance', 81]].map(([l, v]) => (
                  <div className="bar" key={l}>
                    <div className="bar-top"><span>{l}</span><span>{v}%</span></div>
                    <div className="score-bar-track"><div className="score-bar-fill" style={{ width: `${v}%` }} /></div>
                  </div>
                ))}
              </div>
              <div className="report-card__quote">
                “Gold accessories bring out your warm undertone. Swap the flat sandals for embellished heels.”
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">What you get</span>
            <h2>Advice that is specific to you</h2>
            <p>Generic style tips do not account for your skin, shape or the room you are walking into. Ours do.</p>
          </div>
          <div className="grid-4">
            {FEATURES.map(f => (
              <div className="feature-card" key={f.n}>
                <div className="feature-card__num">{f.n}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How it works</span>
            <h2>From photos to a decision in three steps</h2>
          </div>
          <div className="grid-3">
            {STEPS.map((s, i) => (
              <div className="step" key={s.t}>
                <div className="step__n">{i + 1}</div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Plans</span>
            <h2>Start free. Upgrade when you are ready.</h2>
            <p>Five analyses a day, every day, free. Premium removes the limit and unlocks the full styling suite.</p>
          </div>
          <div className="grid-2" style={{ maxWidth: 820, margin: '0 auto' }}>
            <div className="feature-card plan-teaser">
              <h3>Free</h3>
              <div className="price">₹0</div>
              <ul>
                <li>5 analyses per day</li>
                <li>Winner, scores and tips</li>
                <li>Basic wardrobe</li>
              </ul>
              <Link to="/register" className="btn btn-outline btn-block">Start free</Link>
            </div>
            <div className="feature-card plan-teaser plan-teaser--featured">
              <h3>Premium</h3>
              <div className="price">₹99<small> / month</small></div>
              <ul>
                <li>Unlimited analyses</li>
                <li>Complete accessory guide</li>
                <li>Dress code decoder</li>
                <li>Priority processing</li>
              </ul>
              <Link to="/pricing" className="btn btn-gold btn-block">See Premium</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <h2>Dress with confidence, every time.</h2>
            <p>Your next outfit deserves more than guesswork. Upload a photo and see how it really measures up.</p>
            <Link to={primary} className="btn btn-gold btn-lg">{user ? 'Analyse an outfit' : 'Create a free account'}</Link>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div>
            <div className="site-footer__logo">Style<span>AI</span></div>
            <p>Personal fashion styling for every occasion.</p>
          </div>
          <p>© 2026 StyleAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
