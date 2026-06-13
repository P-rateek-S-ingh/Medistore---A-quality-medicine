import React from 'react'
import { useCart } from '../context/CartContext'
import './MedicineCard.css'

export default function MedicineCard({ medicine }) {
  const { addToCart, cart } = useCart()
  const inCart = cart.find(i => i.id === medicine.id)

  return (
    <div className="med-card card">
      <div className="med-img">
        {medicine.image_url
          ? <img src={medicine.image_url} alt={medicine.name} />
          : <div className="med-img-placeholder">💊</div>
        }
        {medicine.requires_prescription && (
          <span className="rx-tag">Rx Required</span>
        )}
      </div>

      <div className="med-body">
        <div className="med-category">{medicine.category_name || 'General'}</div>
        <h3 className="med-name">{medicine.name}</h3>
        {medicine.brand && <p className="med-brand">{medicine.brand}</p>}
        {medicine.description && (
          <p className="med-desc">{medicine.description.slice(0, 80)}{medicine.description.length > 80 ? '…' : ''}</p>
        )}
        <div className="med-footer">
          <span className="med-price">₹{parseFloat(medicine.price).toFixed(2)}</span>
          {medicine.stock > 0
            ? (
              <button
                className={`btn ${inCart ? 'btn-outline' : 'btn-primary'} btn-sm`}
                onClick={() => addToCart(medicine)}
              >
                {inCart ? '✓ Added' : '+ Add to Cart'}
              </button>
            )
            : <span className="out-of-stock">Out of Stock</span>
          }
        </div>
      </div>
    </div>
  )
}
