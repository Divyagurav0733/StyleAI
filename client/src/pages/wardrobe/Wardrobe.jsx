import React, { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'

export default function Wardrobe() {
  const [items, setItems]     = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/wardrobe')
      .then(r => setItems(r.data || []))
      .catch(() => toast.error('Could not load your wardrobe'))
      .finally(() => setLoading(false))
  }, [])

  const handleDelete = async id => {
    try {
      await axios.delete(`/api/wardrobe/${id}`)
      setItems(list => list.filter(item => item._id !== id))
      toast.success('Removed from wardrobe')
    } catch { toast.error('Could not remove this outfit') }
  }

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <span className="eyebrow">Saved looks</span>
          <h1>Your wardrobe</h1>
          <p>{items.length > 0 ? `${items.length} saved outfit${items.length !== 1 ? 's' : ''}` : 'Keep your best-rated looks here for reference.'}</p>
        </div>
      </div>

      <div className="container wardrobe-body">
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : items.length === 0 ? (
          <div className="wardrobe-empty fade-up">
            <h3>Nothing saved yet</h3>
            <p>After an analysis, choose “Save to wardrobe” to keep the winning outfit here.</p>
            <Link to="/analyse" className="btn btn-primary btn-lg">Analyse an outfit</Link>
          </div>
        ) : (
          <div className="wardrobe-grid">
            {items.map(item => (
              <div key={item._id} className="wardrobe-card fade-up">
                {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="wardrobe-card__img" />}
                <div className="wardrobe-card__body">
                  <div className="wardrobe-card__name">{item.name}</div>
                  {item.occasion && <span className="badge badge-navy">{item.occasion}</span>}
                  {item.score > 0 && <div className="wardrobe-card__score">Score {Number(item.score).toFixed(1)} / 10</div>}
                </div>
                <div className="wardrobe-card__foot">
                  <button className="wardrobe-card__del" onClick={() => handleDelete(item._id)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
