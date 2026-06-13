import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getMedicines, getCategories } from '../api'
import MedicineCard from '../components/MedicineCard'
import './Medicines.css'

export default function Medicines() {
  const [medicines, setMedicines] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCat = searchParams.get('category') || ''

  useEffect(() => {
    getCategories().then(r => setCategories(r.data.results || r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = { available: 'true' }
    if (selectedCat) params.category = selectedCat
    if (search) params.search = search
    getMedicines(params)
      .then(r => setMedicines(r.data.results || r.data))
      .catch(() => setMedicines([]))
      .finally(() => setLoading(false))
  }, [selectedCat, search])

  const handleSearch = (e) => {
    e.preventDefault()
    // Search is already reactive via state
  }

  return (
    <div className="medicines-page">
      <div className="container">
        <div className="medicines-header">
          <div>
            <h1 className="page-title">All Medicines</h1>
            <p className="page-subtitle">{medicines.length} products available</p>
          </div>
          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search medicines..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
        </div>

        <div className="medicines-layout">
          {/* Sidebar */}
          <aside className="sidebar card">
            <h3>Categories</h3>
            <ul className="cat-list">
              <li>
                <button
                  className={!selectedCat ? 'active' : ''}
                  onClick={() => setSearchParams({})}
                >
                  All Medicines
                </button>
              </li>
              {categories.map(cat => (
                <li key={cat.id}>
                  <button
                    className={selectedCat === String(cat.id) ? 'active' : ''}
                    onClick={() => setSearchParams({ category: cat.id })}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          {/* Grid */}
          <main>
            {loading ? (
              <div className="loading-grid">
                {[...Array(8)].map((_, i) => <div key={i} className="skeleton-card" />)}
              </div>
            ) : medicines.length > 0 ? (
              <div className="medicine-grid">
                {medicines.map(med => <MedicineCard key={med.id} medicine={med} />)}
              </div>
            ) : (
              <div className="empty-state card">
                <span>🔍</span>
                <p>No medicines found.</p>
                <button className="btn btn-outline" onClick={() => { setSearch(''); setSearchParams({}) }}>
                  Clear Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
