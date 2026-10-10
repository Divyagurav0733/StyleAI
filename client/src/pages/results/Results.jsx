import React from 'react'
import { useLocation, Link } from 'react-router-dom'
import { Radar } from 'react-chartjs-2'
import { Chart, RadialLinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js'
import axios from 'axios'
import toast from 'react-hot-toast'

Chart.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip)

const ScoreBar = ({ label, value }) => (
  <div className="score-bar-row">
    <div className="score-bar-meta"><span>{label}</span><strong>{Number(value).toFixed(1)} / 10</strong></div>
    <div className="score-bar-track"><div className="score-bar-fill" style={{ width: `${value * 10}%` }} /></div>
  </div>
)

const DC_LABELS = { perfect: 'Perfect match', good: 'Good match', partial: 'Partial match', poor: 'Does not match' }
const DC_COLORS = { perfect: 'var(--sage)', good: 'var(--sage)', partial: '#9a6b14', poor: 'var(--danger)' }
const FLAG_LABELS = { positive: 'Well done', warning: 'Caution', negative: 'Avoid' }
const ACCESSORY_KEYS = [
  { key: 'jewellery', label: 'Jewellery' },
  { key: 'footwear',  label: 'Footwear' },
  { key: 'clutch',    label: 'Clutch / bag' },
  { key: 'hair',      label: 'Hair' },
  { key: 'makeup',    label: 'Makeup' },
  { key: 'dupatta',   label: 'Dupatta' },
  { key: 'extras',    label: 'Extras' },
]

export default function Results() {
  const { state } = useLocation()
  const result    = state?.result
  const previews  = state?.previews || []

  if (!result || !result.winner) return (
    <div className="container center" style={{ padding: '120px 0' }}>
      <span className="eyebrow">No report yet</span>
      <h2>There is no report to show</h2>
      <p className="muted">Upload your outfits to create one.</p>
      <Link to="/analyse" className="btn btn-primary btn-lg">Analyse outfits</Link>
    </div>
  )

  const { winner, rankings, dressCodeDecoder, weatherAdvice, funFact } = result
  const scores    = winner.scores || {}
  const winnerImg = previews[winner.index] || previews[0]
  const dcMatch   = winner.dressCodeVerdict?.match

  const radarData = {
    labels: ['Occasion', 'Colour', 'Style', 'Formality', 'Cultural', 'Body type'],
    datasets: [{
      data: [scores.occasionFit || 0, scores.colourHarmony || 0, scores.styleMatch || 0,
             scores.formalityLevel || 0, scores.culturalFit || 0, scores.bodyTypeMatch || 0],
      backgroundColor: 'rgba(125,29,46,0.12)',
      borderColor: '#7d1d2e', borderWidth: 2,
      pointBackgroundColor: '#c08a2e', pointRadius: 3.5, pointHoverRadius: 5,
    }],
  }
  const radarOptions = {
    scales: { r: {
      min: 0, max: 10, ticks: { display: false, stepSize: 2 },
      grid: { color: 'rgba(29,25,21,0.08)' },
      angleLines: { color: 'rgba(29,25,21,0.08)' },
      pointLabels: { font: { size: 11, family: 'Inter' }, color: '#776d60' },
    }},
    plugins: { legend: { display: false } },
  }

  const saveToWardrobe = async () => {
    if (!winnerImg) { toast.error('No image to save'); return }
    try {
      const blob = await (await fetch(winnerImg)).blob()
      const fd = new FormData()
      fd.append('image', blob, 'outfit.jpg')
      fd.append('name', winner.name || 'Winning outfit')
      fd.append('occasion', result.occasion || '')
      fd.append('score', winner.overallScore)
      await axios.post('/api/wardrobe', fd)
      toast.success('Saved to your wardrobe')
    } catch { toast.error('Could not save this outfit. Please try again.') }
  }

  return (
    <div className="results-page">
      <div className="results-bar">
        <div className="container results-bar__inner">
          <Link to="/analyse" className="btn btn-ghost">New analysis</Link>
          <div className="results-bar__actions">
            <button className="btn btn-outline btn-sm" onClick={saveToWardrobe}>Save to wardrobe</button>
            <Link to="/analyse" className="btn btn-primary btn-sm">Analyse again</Link>
          </div>
        </div>
      </div>

      <div className="container results-body">
        {/* Winner */}
        <div className="winner-card fade-up">
          <div className="winner-card__left">
            {winnerImg
              ? <img src={winnerImg} alt="Winning outfit" className="winner-card__img" />
              : <div className="winner-card__ph">No photo</div>}
            <span className="winner-card__ribbon">Best outfit · {result.occasion}</span>
            <div className="winner-card__score-box">
              <strong>{Number(winner.overallScore).toFixed(1)}</strong>
              <span>out of 10</span>
            </div>
          </div>
          <div className="winner-card__right">
            <div className="winner-label">Winner</div>
            <div className="winner-card__name">{winner.name}</div>
            {winner.outfitDetails && (
              <div style={{ marginBottom: 18 }}>
                {winner.outfitDetails.type && <span className="badge badge-maroon">{winner.outfitDetails.type}</span>}
                {winner.outfitDetails.formality && <span className="badge badge-navy">{winner.outfitDetails.formality}</span>}
                {winner.outfitDetails.colours?.slice(0, 3).map(c => <span key={c} className="badge badge-navy">{c}</span>)}
              </div>
            )}
            <div className="winner-label">Why it works</div>
            <p className="winner-why">{winner.whyWinner}</p>

            <div className="radar-row">
              <div className="radar-wrap"><Radar data={radarData} options={radarOptions} /></div>
              <div className="score-bars">
                <ScoreBar label="Occasion fit"   value={scores.occasionFit    || 0} />
                <ScoreBar label="Colour harmony" value={scores.colourHarmony  || 0} />
                <ScoreBar label="Style match"    value={scores.styleMatch     || 0} />
                <ScoreBar label="Formality"      value={scores.formalityLevel || 0} />
                <ScoreBar label="Cultural fit"   value={scores.culturalFit    || 0} />
                <ScoreBar label="Body balance"   value={scores.bodyTypeMatch  || 0} />
              </div>
            </div>
          </div>
        </div>

        {/* Dress code */}
        {dcMatch && (
          <div className="r-card">
            <div className="r-card__title">Dress code check</div>
            <div className="dc-status" style={{ color: DC_COLORS[dcMatch] || 'var(--ink)' }}>{DC_LABELS[dcMatch] || dcMatch}</div>
            <p className="muted" style={{ margin: 0 }}>{winner.dressCodeVerdict?.explanation}</p>
            {dressCodeDecoder?.indianContext && <div className="dc-note">{dressCodeDecoder.indianContext}</div>}
          </div>
        )}

        {/* Cultural flags */}
        {winner.culturalFlags?.length > 0 && (
          <div className="r-card">
            <div className="r-card__title">Cultural guidance</div>
            <div className="flags-list">
              {winner.culturalFlags.map((f, i) => (
                <div key={i} className={`flag-item flag-item--${f.type}`}>
                  <strong>{FLAG_LABELS[f.type] || 'Note'}</strong>
                  {f.message}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Accessories */}
        {winner.accessories && (
          <div className="r-card">
            <div className="r-card__title">Complete the look</div>
            <div className="acc-grid">
              {ACCESSORY_KEYS
                .filter(a => winner.accessories[a.key]?.length > 0)
                .map(a => (
                  <div key={a.key} className="acc-item">
                    <div className="acc-item__label">{a.label}</div>
                    <ul>{winner.accessories[a.key].map((t, i) => <li key={i}>{t}</li>)}</ul>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Tips */}
        {winner.improvementTips?.length > 0 && (
          <div className="r-card">
            <div className="r-card__title">Ways to improve</div>
            <div className="tips-list">
              {winner.improvementTips.map((tip, i) => (
                <div key={i} className="tip-row">
                  <div className="tip-num">{i + 1}</div>
                  <p>{tip}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Weather */}
        {weatherAdvice && (
          <div className="r-card weather-r-card">
            <div className="r-card__title">Weather advice</div>
            <p style={{ margin: 0 }}>{weatherAdvice}</p>
          </div>
        )}

        {/* Rankings */}
        {rankings?.length > 1 && (
          <div className="r-card">
            <div className="r-card__title">All outfits, ranked</div>
            {rankings.map((r, i) => {
              const img = previews[r.index]
              return (
                <div key={i} className={`rank-row ${r.index === winner.index ? 'rank-row--winner' : ''}`}>
                  <div className="rank-pos">{i + 1}</div>
                  {img ? <img src={img} alt={r.name} className="rank-img" /> : <div className="rank-img" />}
                  <div>
                    <div className="rank-name">{r.name}</div>
                    <div className="rank-brief">{r.brief}</div>
                    {r.bestFor && <div className="rank-best">Better for: {r.bestFor}</div>}
                  </div>
                  <div className="rank-score">{Number(r.score).toFixed(1)}<span> /10</span></div>
                </div>
              )
            })}
          </div>
        )}

        {funFact && <div className="fun-fact">{funFact}</div>}

        <div className="results-cta">
          <Link to="/analyse" className="btn btn-primary btn-lg">Analyse new outfits</Link>
          <Link to="/wardrobe" className="btn btn-outline btn-lg">Open wardrobe</Link>
        </div>
      </div>
    </div>
  )
}
