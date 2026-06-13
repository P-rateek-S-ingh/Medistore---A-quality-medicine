import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getOrders, getDashboardStats, updateOrderStatus, deleteOrder,
  getContacts, markContactRead, deleteContact,
  getMedicines, createMedicine, updateMedicine, deleteMedicine,
  getCategories, createCategory, updateCategory, deleteCategory,
  logoutAdmin
} from '../api'
import './Dashboard.css'

const STATUS_OPTIONS = ['pending', 'confirmed', 'ready', 'delivered', 'cancelled']
const STATUS_COLORS = {
  pending: { bg: '#fef3c7', color: '#92400e', dot: '#f59e0b' },
  confirmed: { bg: '#dbeafe', color: '#1e40af', dot: '#3b82f6' },
  ready: { bg: '#d1fae5', color: '#065f46', dot: '#10b981' },
  delivered: { bg: '#ede9fe', color: '#4c1d95', dot: '#8b5cf6' },
  cancelled: { bg: '#fee2e2', color: '#991b1b', dot: '#ef4444' },
}

function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || {}
  return (
    <span className="status-badge" style={{ background: c.bg, color: c.color }}>
      <span className="status-dot" style={{ background: c.dot }} />
      {status}
    </span>
  )
}

// ── Modal wrapper ──────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

// ── Medicine Form ──────────────────────────────────────────────────────────
function MedicineForm({ categories, initial, onSave, onClose }) {
  const blank = { name: '', brand: '', category: '', description: '', price: '', stock: '', requires_prescription: false, is_available: true, image: null }
  const [form, setForm] = useState(initial ? { ...initial, image: null } : blank)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = e => {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'image' && v) fd.append('image', v)
        else if (k !== 'image') fd.append(k, v)
      })
      if (initial) await updateMedicine(initial.id, fd)
      else await createMedicine(fd)
      onSave()
    } catch (err) {
      setError(err.response?.data ? JSON.stringify(err.response.data) : 'Failed to save.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      {error && <div className="form-error">{error}</div>}
      <div className="form-row-2">
        <div className="fg"><label>Medicine Name *</label><input name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Paracetamol 500mg" /></div>
        <div className="fg"><label>Brand</label><input name="brand" value={form.brand} onChange={handleChange} placeholder="e.g. Calpol" /></div>
      </div>
      <div className="form-row-2">
        <div className="fg">
          <label>Category</label>
          <select name="category" value={form.category} onChange={handleChange}>
            <option value="">-- Select --</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="fg"><label>Price (₹) *</label><input type="number" name="price" value={form.price} onChange={handleChange} required step="0.01" placeholder="0.00" /></div>
      </div>
      <div className="form-row-2">
        <div className="fg"><label>Stock *</label><input type="number" name="stock" value={form.stock} onChange={handleChange} required placeholder="0" /></div>
        <div className="fg"><label>Image</label><input type="file" name="image" accept="image/*" onChange={e => setForm(f => ({ ...f, image: e.target.files[0] }))} /></div>
      </div>
      <div className="fg full"><label>Description</label><textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Brief description..." /></div>
      <div className="form-checks">
        <label className="check-label"><input type="checkbox" name="requires_prescription" checked={form.requires_prescription} onChange={handleChange} /> Requires Prescription</label>
        <label className="check-label"><input type="checkbox" name="is_available" checked={form.is_available} onChange={handleChange} /> Available for Sale</label>
      </div>
      <div className="form-actions">
        <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-save" disabled={loading}>{loading ? 'Saving…' : initial ? '✓ Update Medicine' : '+ Add Medicine'}</button>
      </div>
    </form>
  )
}

// ── Category Form ──────────────────────────────────────────────────────────
function CategoryForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || { name: '', description: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (initial) await updateCategory(initial.id, form)
      else await createCategory(form)
      onSave()
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <div className="fg full"><label>Category Name *</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="e.g. Antibiotics" /></div>
      <div className="fg full"><label>Description</label><textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} placeholder="Optional description..." /></div>
      <div className="form-actions">
        <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-save" disabled={loading}>{loading ? 'Saving…' : initial ? '✓ Update' : '+ Add Category'}</button>
      </div>
    </form>
  )
}

// ── Main Dashboard ─────────────────────────────────────────────────────────
export default function Dashboard() {
  const [tab, setTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [contacts, setContacts] = useState([])
  const [medicines, setMedicines] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [activeFilter, setActiveFilter] = useState('all')
  const [modal, setModal] = useState(null) // { type: 'addMed'|'editMed'|'addCat'|'editCat', data? }
  const [medSearch, setMedSearch] = useState('')
  const navigate = useNavigate()

  const adminUser = sessionStorage.getItem('medistore_user') || 'Admin'
  const filteredOrders = activeFilter === 'all' ? orders : orders.filter(o => o.status === activeFilter)
  const filteredMeds = medSearch ? medicines.filter(m => m.name.toLowerCase().includes(medSearch.toLowerCase()) || (m.brand || '').toLowerCase().includes(medSearch.toLowerCase())) : medicines
  const prevOrderCount = React.useRef(0)
  const prevMessageCount = React.useRef(0)

  const checkNewOrders = (newOrders, newContacts) => {
    const newPendingCount = newOrders.filter(o => o.status === 'pending').length
    const newUnreadCount = newContacts.filter(c => !c.is_read).length

    if (Notification.permission === 'granted') {
      // New order notification
      if (prevOrderCount.current > 0 && newPendingCount > prevOrderCount.current) {
        const diff = newPendingCount - prevOrderCount.current
        new Notification('🛒 MediStore — New Order!', {
          body: `You have ${diff} new order${diff > 1 ? 's' : ''} waiting.`,
          icon: '/favicon.ico'
        })
      }

      // New message notification
      if (prevMessageCount.current > 0 && newUnreadCount > prevMessageCount.current) {
        const diff = newUnreadCount - prevMessageCount.current
        new Notification('✉️ MediStore — New Message!', {
          body: `You have ${diff} new message${diff > 1 ? 's' : ''}.`,
          icon: '/favicon.ico'
        })
      }
    }

    prevOrderCount.current = newPendingCount
    prevMessageCount.current = newUnreadCount
  }

  const load = () => {
    setLoading(true)
    Promise.all([getDashboardStats(), getOrders(), getContacts(), getMedicines({}), getCategories()])
      .then(([s, o, c, m, cat]) => {
        const orderList = o.data.results || o.data
        setStats(s.data)
        setOrders(orderList)
        setContacts(c.data.results || c.data)
        setMedicines(m.data.results || m.data)
        setCategories(cat.data.results || cat.data)
        checkNewOrders(orderList, c.data.results || c.data)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (sessionStorage.getItem('medistore_admin') !== 'true') { navigate('/admin-login'); return }
    if (Notification.permission === 'default') Notification.requestPermission()
  }, [])

  useEffect(() => {
    load()
    const interval = setInterval(load, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleStatusChange = async (orderId, newStatus) => {
    await updateOrderStatus(orderId, newStatus)
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o))
    if (selectedOrder?.id === orderId) setSelectedOrder(prev => ({ ...prev, status: newStatus }))
  }

  const handleDeleteOrder = async (orderId) => {
    if (!window.confirm('Delete this order?')) return
    await deleteOrder(orderId)
    setOrders(prev => prev.filter(o => o.id !== orderId))
    if (selectedOrder?.id === orderId) setSelectedOrder(null)
  }

  const handleDeleteContact = async (id) => {
    if (!window.confirm('Delete this message?')) return
    await deleteContact(id)
    setContacts(prev => prev.filter(c => c.id !== id))
  }

  const handleMarkRead = async (id) => {
    await markContactRead(id)
    setContacts(prev => prev.map(c => c.id === id ? { ...c, is_read: true } : c))
  }

  const handleDeleteMedicine = async (id) => {
    if (!window.confirm('Delete this medicine?')) return
    await deleteMedicine(id)
    setMedicines(prev => prev.filter(m => m.id !== id))
  }

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category? Medicines in it will become uncategorised.')) return
    await deleteCategory(id)
    setCategories(prev => prev.filter(c => c.id !== id))
  }

  const handleLogout = async () => {
    try { await logoutAdmin() } catch { }
    sessionStorage.clear()
    navigate('/')
  }

  const handlePrint = (order) => {
    const printWindow = window.open('', '_blank', 'width=800,height=600')
    printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Bill - Order #${order.id}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; max-width: 650px; margin: auto; color: #111; }
        h1 { font-size: 1.6rem; margin-bottom: 4px; }
        p { margin: 2px 0; color: #555; }
        .divider { border: none; border-top: 1px dashed #ccc; margin: 16px 0; }
        .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; margin: 12px 0; }
        .meta div { font-size: 0.95rem; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; }
        th { background: #f3f4f6; padding: 10px; text-align: left; font-size: 0.9rem; }
        td { padding: 9px 10px; border-bottom: 1px solid #eee; font-size: 0.9rem; }
        .total-row { font-size: 1.1rem; font-weight: bold; display: flex; justify-content: space-between; padding: 12px 0; }
        .footer { text-align: center; color: #888; margin-top: 24px; font-size: 0.9rem; }
        .print-btn { display: block; margin: 24px auto 0; padding: 10px 32px; background: #2563eb; color: white; border: none; border-radius: 8px; font-size: 1rem; cursor: pointer; }
        @media print { .print-btn { display: none; } }
      </style>
    </head>
    <body>
      <h1>⚕ MediStore</h1>
      <p>123 Medical Street, City — 400001</p>
      <p>📞 +91 98765 43210</p>
      <hr class="divider" />
      <div class="meta">
        <div><strong>Order #:</strong> ${order.id}</div>
        <div><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString('en-IN')}</div>
        <div><strong>Customer:</strong> ${order.customer_name}</div>
        <div><strong>Phone:</strong> ${order.customer_phone}</div>
        <div style="grid-column:1/-1"><strong>Address:</strong> ${order.customer_address}</div>
        <div><strong>Payment:</strong> Cash on Delivery</div>
      </div>
      <hr class="divider" />
      <table>
        <thead>
          <tr><th>#</th><th>Medicine</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
        </thead>
        <tbody>
          ${order.items?.map((item, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${item.medicine_name}</td>
              <td>${item.quantity}</td>
              <td>₹${parseFloat(item.unit_price).toFixed(2)}</td>
              <td>₹${(item.quantity * parseFloat(item.unit_price)).toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <hr class="divider" />
      <div class="total-row"><span>Total Amount</span><span>₹${parseFloat(order.total_amount).toFixed(2)}</span></div>
      ${order.notes ? `<p><strong>Notes:</strong> ${order.notes}</p>` : ''}
      <hr class="divider" />
      <div class="footer">Thank you for your purchase! 💊</div>
      <button class="print-btn" onclick="window.print()">🖨️ Print Bill</button>
    </body>
    </html>
  `)
    printWindow.document.close()
    printWindow.focus()
  }

  const pendingCount = orders.filter(o => o.status === 'pending').length
  const unreadCount = contacts.filter(c => !c.is_read).length

  const navItems = [
    { id: 'overview', icon: '📊', label: 'Overview' },
    { id: 'orders', icon: '📦', label: 'Orders', badge: pendingCount },
    { id: 'medicines', icon: '💊', label: 'Medicines' },
    { id: 'categories', icon: '🏷️', label: 'Categories' },
    { id: 'messages', icon: '✉️', label: 'Messages', badge: unreadCount },
  ]

  // ── Print view ──────────────────────────────────────────────────────────


  return (
    <div className="dash-shell">
      {/* Modal */}
      {modal?.type === 'addMed' && (
        <Modal title="Add New Medicine" onClose={() => setModal(null)}>
          <MedicineForm categories={categories} onSave={() => { load(); setModal(null) }} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'editMed' && (
        <Modal title="Edit Medicine" onClose={() => setModal(null)}>
          <MedicineForm categories={categories} initial={modal.data} onSave={() => { load(); setModal(null) }} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'addCat' && (
        <Modal title="Add Category" onClose={() => setModal(null)}>
          <CategoryForm onSave={() => { load(); setModal(null) }} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'editCat' && (
        <Modal title="Edit Category" onClose={() => setModal(null)}>
          <CategoryForm initial={modal.data} onSave={() => { load(); setModal(null) }} onClose={() => setModal(null)} />
        </Modal>
      )}

      {/* Sidebar */}
      <aside className={`dash-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-brand">
          <span className="brand-icon">⚕</span>
          {sidebarOpen && <span className="brand-name">MediStore</span>}
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <button key={item.id} className={`nav-item ${tab === item.id ? 'active' : ''}`} onClick={() => setTab(item.id)}>
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && <span className="nav-label">{item.label}</span>}
              {item.badge > 0 && (
                <span className={`nav-badge ${!sidebarOpen ? 'badge-dot' : ''}`}>{sidebarOpen ? item.badge : ''}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          {sidebarOpen && <div className="sidebar-user">👤 {adminUser}</div>}
          <button className="nav-item logout-btn" onClick={handleLogout}>
            <span className="nav-icon">🚪</span>
            {sidebarOpen && <span className="nav-label">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="dash-main">
        <header className="dash-topbar">
          <div className="topbar-left">
            <button className="toggle-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? '◀' : '▶'}</button>
            <div className="topbar-title">
              <h2>{navItems.find(n => n.id === tab)?.label}</h2>
              <span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>
          <div className="topbar-right">
            <button className="refresh-btn" onClick={load} title="Refresh">↻</button>
            <div className="admin-avatar">{adminUser[0].toUpperCase()}</div>
          </div>
        </header>

        <div className="dash-content">

          {/* ── OVERVIEW ── */}
          {tab === 'overview' && (
            <div className="overview">
              <div className="stats-row">
                {[
                  { label: 'Total Orders', val: stats?.total_orders ?? '–', icon: '📦', color: '#3b82f6' },
                  { label: 'Pending Orders', val: stats?.pending_orders ?? '–', icon: '⏳', color: '#f59e0b' },
                  { label: "Today's Orders", val: stats?.today_orders ?? '–', icon: '📅', color: '#10b981' },
                  { label: 'Weekly Revenue', val: stats ? `₹${stats.weekly_revenue.toFixed(0)}` : '–', icon: '💰', color: '#8b5cf6' },
                  { label: 'Total Medicines', val: medicines.length, icon: '💊', color: '#ec4899' },
                  { label: 'Categories', val: categories.length, icon: '🏷️', color: '#14b8a6' },
                ].map(s => (
                  <div key={s.label} className="stat-card" style={{ '--accent': s.color }}>
                    <div className="stat-top"><span className="stat-icon">{s.icon}</span><span className="stat-val">{s.val}</span></div>
                    <div className="stat-label">{s.label}</div>
                    <div className="stat-bar" />
                  </div>
                ))}
              </div>

              <div className="overview-grid">
                <div className="dash-card">
                  <div className="card-header">
                    <h3>Recent Orders</h3>
                    <button className="btn-link" onClick={() => setTab('orders')}>View All →</button>
                  </div>
                  <table className="dash-table">
                    <thead><tr><th>#</th><th>Customer</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                      {orders.slice(0, 6).map(o => (
                        <tr key={o.id} className="clickable-row">
                          <td className="order-id-cell" onClick={() => { setSelectedOrder(o); setTab('orders') }}>#{o.id}</td>
                          <td onClick={() => { setSelectedOrder(o); setTab('orders') }}><strong>{o.customer_name}</strong><br /><small>{o.customer_phone}</small></td>
                          <td className="amount-cell" onClick={() => { setSelectedOrder(o); setTab('orders') }}>₹{parseFloat(o.total_amount).toFixed(2)}</td>
                          <td onClick={() => { setSelectedOrder(o); setTab('orders') }}><StatusBadge status={o.status} /></td>
                          <td className="action-cell">
                            <button className="icon-btn print-btn" onClick={() => handlePrint(o)}>🖨️</button>
                            <button className="icon-btn delete-btn" onClick={() => handleDeleteOrder(o.id)}>🗑️</button>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && <tr><td colSpan={5} className="empty-row">No orders yet.</td></tr>}
                    </tbody>
                  </table>
                </div>

                <div className="dash-card">
                  <div className="card-header">
                    <h3>Quick Actions</h3>
                  </div>
                  <div className="quick-actions">
                    <button className="qa-btn" onClick={() => setModal({ type: 'addMed' })}>
                      <span>💊</span><span>Add Medicine</span>
                    </button>
                    <button className="qa-btn" onClick={() => setModal({ type: 'addCat' })}>
                      <span>🏷️</span><span>Add Category</span>
                    </button>
                    <button className="qa-btn" onClick={() => setTab('orders')}>
                      <span>📦</span><span>View Orders</span>
                    </button>
                    <button className="qa-btn" onClick={() => setTab('messages')}>
                      <span>✉️</span><span>Messages {unreadCount > 0 && `(${unreadCount})`}</span>
                    </button>
                  </div>
                </div>
              </div>

              {unreadCount > 0 && (
                <div className="dash-card">
                  <div className="card-header">
                    <h3>Unread Messages <span className="badge-pill">{unreadCount}</span></h3>
                    <button className="btn-link" onClick={() => setTab('messages')}>View All →</button>
                  </div>
                  {contacts.filter(c => !c.is_read).slice(0, 3).map(msg => (
                    <div key={msg.id} className="msg-preview">
                      <div className="msg-from"><strong>{msg.name}</strong><span>{msg.email}</span></div>
                      <p>{msg.message.slice(0, 120)}{msg.message.length > 120 ? '…' : ''}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── ORDERS ── */}
          {tab === 'orders' && (
            <div className="orders-view">
              <div className="filter-bar">
                {['all', ...STATUS_OPTIONS].map(s => {
                  const count = s === 'all' ? orders.length : orders.filter(o => o.status === s).length
                  return (
                    <button key={s} className={`filter-chip ${activeFilter === s ? 'active' : ''}`} onClick={() => setActiveFilter(s)}>
                      {s.charAt(0).toUpperCase() + s.slice(1)} ({count})
                    </button>
                  )
                })}
              </div>
              <div className="orders-layout">
                <div className="orders-list">
                  {loading && <p className="loading-text">Loading…</p>}
                  {!loading && filteredOrders.map(order => (
                    <div key={order.id} className={`order-card ${selectedOrder?.id === order.id ? 'selected' : ''}`} onClick={() => setSelectedOrder(order)}>
                      <div className="order-card-top"><span className="order-num">#{order.id}</span><StatusBadge status={order.status} /></div>
                      <div className="order-card-mid"><strong>{order.customer_name}</strong><span className="order-phone">📞 {order.customer_phone}</span></div>
                      <div className="order-card-bot"><span className="order-amount">₹{parseFloat(order.total_amount).toFixed(2)}</span><span className="order-date">{new Date(order.created_at).toLocaleDateString('en-IN')}</span></div>
                      <div className="order-card-actions" onClick={e => e.stopPropagation()}>
                        <button className="icon-btn print-btn" onClick={() => handlePrint(order)}>🖨️ Print</button>
                        <button className="icon-btn delete-btn" onClick={() => handleDeleteOrder(order.id)}>🗑️ Delete</button>
                      </div>
                    </div>
                  ))}
                  {!loading && filteredOrders.length === 0 && <p className="empty-hint">No orders for this filter.</p>}
                </div>

                {selectedOrder ? (
                  <div className="order-detail-panel dash-card">
                    <div className="detail-head">
                      <h3>Order #{selectedOrder.id}</h3>
                      <div className="detail-head-actions">
                        <button className="action-pill print-pill" onClick={() => handlePrint(selectedOrder)}>🖨️ Print</button>
                        <button className="action-pill delete-pill" onClick={() => handleDeleteOrder(selectedOrder.id)}>🗑️ Delete</button>
                        <button className="close-btn" onClick={() => setSelectedOrder(null)}>✕</button>
                      </div>
                    </div>
                    <div className="detail-block">
                      <h4>Customer Info</h4>
                      <div className="info-grid">
                        <span>Name</span><span>{selectedOrder.customer_name}</span>
                        <span>Phone</span><span>{selectedOrder.customer_phone}</span>
                        {selectedOrder.customer_email && <><span>Email</span><span>{selectedOrder.customer_email}</span></>}
                        <span>Address</span><span>{selectedOrder.customer_address}</span>
                        <span>Payment</span><span>💵 Cash on Delivery</span>
                      </div>
                    </div>
                    <div className="detail-block">
                      <h4>Order Items</h4>
                      <div className="items-list">
                        {selectedOrder.items?.map((item, i) => (
                          <div key={i} className="detail-item-row">
                            <span className="item-name">{item.medicine_name}</span>
                            <span className="item-qty">× {item.quantity}</span>
                            <span className="item-price">₹{(item.quantity * parseFloat(item.unit_price)).toFixed(2)}</span>
                          </div>
                        ))}
                        <div className="items-total"><span>Total</span><span>₹{parseFloat(selectedOrder.total_amount).toFixed(2)}</span></div>
                      </div>
                    </div>
                    {selectedOrder.notes && <div className="detail-block"><h4>Notes</h4><p className="notes-text">{selectedOrder.notes}</p></div>}
                    <div className="detail-block">
                      <h4>Update Status</h4>
                      <div className="status-grid">
                        {STATUS_OPTIONS.map(s => (
                          <button key={s} className={`status-option ${selectedOrder.status === s ? 'current' : ''}`}
                            style={{ background: selectedOrder.status === s ? STATUS_COLORS[s].bg : '', color: selectedOrder.status === s ? STATUS_COLORS[s].color : '', borderColor: selectedOrder.status === s ? STATUS_COLORS[s].dot : '' }}
                            onClick={() => handleStatusChange(selectedOrder.id, s)}>
                            <span className="status-dot" style={{ background: STATUS_COLORS[s].dot }} />
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="no-selection dash-card"><span>📋</span><p>Select an order to view details</p></div>
                )}
              </div>
            </div>
          )}

          {/* ── MEDICINES ── */}
          {tab === 'medicines' && (
            <div className="medicines-tab">
              <div className="tab-toolbar">
                <input className="search-input" placeholder="🔍 Search medicines…" value={medSearch} onChange={e => setMedSearch(e.target.value)} />
                <button className="btn-add" onClick={() => setModal({ type: 'addMed' })}>+ Add Medicine</button>
              </div>
              <div className="dash-card">
                <table className="dash-table">
                  <thead>
                    <tr><th>Name</th><th>Brand</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Rx</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {loading && <tr><td colSpan={8} className="empty-row">Loading…</td></tr>}
                    {!loading && filteredMeds.map(m => (
                      <tr key={m.id}>
                        <td><strong>{m.name}</strong></td>
                        <td>{m.brand || '—'}</td>
                        <td>{m.category_name || '—'}</td>
                        <td className="amount-cell">₹{parseFloat(m.price).toFixed(2)}</td>
                        <td><span className={`stock-badge ${m.stock === 0 ? 'out' : m.stock < 10 ? 'low' : 'ok'}`}>{m.stock}</span></td>
                        <td><span className={`avail-badge ${m.is_available ? 'yes' : 'no'}`}>{m.is_available ? 'Available' : 'Hidden'}</span></td>
                        <td>{m.requires_prescription ? <span className="rx-chip">Rx</span> : '—'}</td>
                        <td className="action-cell">
                          <button className="icon-btn edit-btn" onClick={() => setModal({ type: 'editMed', data: m })}>✏️</button>
                          <button className="icon-btn delete-btn" onClick={() => handleDeleteMedicine(m.id)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                    {!loading && filteredMeds.length === 0 && <tr><td colSpan={8} className="empty-row">No medicines found.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── CATEGORIES ── */}
          {tab === 'categories' && (
            <div className="categories-tab">
              <div className="tab-toolbar">
                <span className="tab-count">{categories.length} categories</span>
                <button className="btn-add" onClick={() => setModal({ type: 'addCat' })}>+ Add Category</button>
              </div>
              <div className="cat-grid">
                {loading && <p className="loading-text">Loading…</p>}
                {!loading && categories.map(cat => {
                  const medCount = medicines.filter(m => m.category === cat.id).length
                  return (
                    <div key={cat.id} className="cat-admin-card dash-card">
                      <div className="cat-card-top">
                        <span className="cat-big-icon">🏷️</span>
                        <div className="cat-card-actions">
                          <button className="icon-btn edit-btn" onClick={() => setModal({ type: 'editCat', data: cat })}>✏️</button>
                          <button className="icon-btn delete-btn" onClick={() => handleDeleteCategory(cat.id)}>🗑️</button>
                        </div>
                      </div>
                      <h4>{cat.name}</h4>
                      {cat.description && <p className="cat-desc">{cat.description}</p>}
                      <div className="cat-meta">{medCount} medicine{medCount !== 1 ? 's' : ''}</div>
                    </div>
                  )
                })}
                {!loading && categories.length === 0 && <p className="empty-hint">No categories yet. Add one to get started.</p>}
              </div>
            </div>
          )}

          {/* ── MESSAGES ── */}
          {tab === 'messages' && (
            <div className="messages-view">
              <div className="msg-stats">
                <span>Total: <strong>{contacts.length}</strong></span>
                <span>Unread: <strong style={{ color: 'var(--green-mid)' }}>{unreadCount}</strong></span>
              </div>
              {loading && <p className="loading-text">Loading…</p>}
              {!loading && contacts.map(msg => (
                <div key={msg.id} className={`msg-card dash-card ${!msg.is_read ? 'unread' : ''}`}>
                  <div className="msg-card-header">
                    <div className="msg-sender">
                      <div className="sender-avatar">{msg.name[0].toUpperCase()}</div>
                      <div>
                        <strong>{msg.name}</strong>
                        {!msg.is_read && <span className="new-tag">New</span>}
                        <div className="msg-contact-info">
                          <span>✉️ {msg.email}</span>
                          {msg.phone && <span>📞 {msg.phone}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="msg-meta-right">
                      <span className="msg-date">{new Date(msg.created_at).toLocaleDateString('en-IN')}</span>
                      <div className="msg-actions">
                        {!msg.is_read && <button className="mark-read-btn" onClick={() => handleMarkRead(msg.id)}>✓ Mark Read</button>}
                        <button className="delete-msg-btn" onClick={() => handleDeleteContact(msg.id)}>🗑️ Delete</button>
                      </div>
                    </div>
                  </div>
                  <p className="msg-text">{msg.message}</p>
                </div>
              ))}
              {!loading && contacts.length === 0 && (
                <div className="empty-state dash-card"><span>📭</span><p>No messages yet.</p></div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
