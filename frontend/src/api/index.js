import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach token to every request automatically
api.interceptors.request.use(config => {
  const token = sessionStorage.getItem('medistore_token')
  if (token) config.headers.Authorization = `Token ${token}`
  return config
})

// Medicines
export const getMedicines = (params) => api.get('/medicines/', { params })
export const getMedicine = (id) => api.get(`/medicines/${id}/`)
export const createMedicine = (data) => api.post('/medicines/', data, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const updateMedicine = (id, data) => api.patch(`/medicines/${id}/`, data, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const deleteMedicine = (id) => api.delete(`/medicines/${id}/`)

// Categories
export const getCategories = () => api.get('/categories/')
export const createCategory = (data) => api.post('/categories/', data)
export const updateCategory = (id, data) => api.patch(`/categories/${id}/`, data)
export const deleteCategory = (id) => api.delete(`/categories/${id}/`)

// Orders
export const getOrders = () => api.get('/orders/')
export const createOrder = (data) => api.post('/orders/', data)
export const updateOrderStatus = (id, status) =>
  api.patch(`/orders/${id}/update_status/`, { status })
export const deleteOrder = (id) => api.delete(`/orders/${id}/`)
export const getDashboardStats = () => api.get('/orders/dashboard_stats/')

// Contacts
export const getContacts = () => api.get('/contacts/')
export const createContact = (data) => api.post('/contacts/', data)
export const markContactRead = (id) => api.patch(`/contacts/${id}/mark_read/`)
export const deleteContact = (id) => api.delete(`/contacts/${id}/`)

// Auth
export const loginAdmin = (data) => api.post('/auth/login/', data)
export const logoutAdmin = () => api.post('/auth/logout/')
export const checkAuth = () => api.get('/auth/check/')

export default api
