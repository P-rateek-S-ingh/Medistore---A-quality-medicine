import React, { useState } from 'react'
import { useCart } from '../context/CartContext'
import { createOrder } from '../api'
import './Cart.css'

export default function Cart() {
  const { cart, removeFromCart, updateQty, clearCart, totalPrice } = useCart()
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', notes: '' })
  const [step, setStep] = useState('cart') // cart | checkout | success
  const [loading, setLoading] = useState(false)
  const [orderId, setOrderId] = useState(null)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        customer_name: form.name,
        customer_phone: form.phone,
        customer_email: form.email,
        customer_address: form.address,
        notes: form.notes,
        payment_method: 'cash',
        total_amount: totalPrice.toFixed(2),
        items: cart.map(i => ({
          medicine: i.id,
          medicine_name: i.name,
          quantity: i.qty,
          unit_price: i.price,
        }))
      }
      const res = await createOrder(payload)
      setOrderId(res.data.id)
      clearCart()
      setStep('success')
    } catch (err) {
      alert('Failed to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (step === 'success') {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="success-card card">
            <div className="success-icon">✅</div>
            <h2>Order Placed!</h2>
            <p>Your order <strong>#{orderId}</strong> has been received.</p>
            <p>Payment is <strong>Cash on Delivery</strong>. We'll contact you at <strong>{form.phone}</strong> to confirm.</p>
            <a href="/" className="btn btn-primary" style={{ marginTop: 16 }}>Back to Home</a>
          </div>
        </div>
      </div>
    )
  }

  if (cart.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="empty-cart card">
            <span>🛒</span>
            <h2>Your cart is empty</h2>
            <p>Add some medicines to get started.</p>
            <a href="/medicines" className="btn btn-primary">Browse Medicines</a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="page-title">Your Cart</h1>

        <div className="cart-layout">
          {/* Cart Items */}
          <div className="cart-items">
            {cart.map(item => (
              <div key={item.id} className="cart-item card">
                <div className="item-info">
                  <h4>{item.name}</h4>
                  <p>₹{parseFloat(item.price).toFixed(2)} each</p>
                </div>
                <div className="item-controls">
                  <div className="qty-control">
                    <button onClick={() => updateQty(item.id, item.qty - 1)}>−</button>
                    <span>{item.qty}</span>
                    <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                  </div>
                  <span className="item-subtotal">₹{(item.qty * parseFloat(item.price)).toFixed(2)}</span>
                  <button className="remove-btn" onClick={() => removeFromCart(item.id)}>🗑</button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary + Checkout */}
          <div className="cart-summary">
            <div className="card summary-card">
              <h3>Order Summary</h3>
              <div className="summary-rows">
                {cart.map(item => (
                  <div key={item.id} className="summary-row">
                    <span>{item.name} × {item.qty}</span>
                    <span>₹{(item.qty * parseFloat(item.price)).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="summary-total">
                <strong>Total</strong>
                <strong>₹{totalPrice.toFixed(2)}</strong>
              </div>
              <div className="payment-note">💵 Payment: Cash on Delivery</div>

              {step === 'cart' && (
                <button className="btn btn-primary checkout-btn" onClick={() => setStep('checkout')}>
                  Proceed to Checkout →
                </button>
              )}
            </div>

            {step === 'checkout' && (
              <form className="card checkout-form" onSubmit={handlePlaceOrder}>
                <h3>Your Details</h3>
                <div className="form-group">
                  <label>Full Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} required placeholder="Your name" />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input name="phone" value={form.phone} onChange={handleChange} required placeholder="+91 ..." />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Optional" />
                </div>
                <div className="form-group">
                  <label>Delivery Address *</label>
                  <textarea name="address" value={form.address} onChange={handleChange} required rows={3} placeholder="Full address..." />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea name="notes" value={form.notes} onChange={handleChange} rows={2} placeholder="Any special instructions..." />
                </div>
                <button type="submit" className="btn btn-primary checkout-btn" disabled={loading}>
                  {loading ? 'Placing Order...' : '✓ Place Order'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setStep('cart')} style={{ marginTop: 8 }}>
                  ← Back to Cart
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
