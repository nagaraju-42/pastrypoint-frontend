import http from './axiosConfig.js'

// GET /api/products                       → all active products
// GET /api/products?category=BREAD        → by category
// GET /api/products?search=croissant      → by name search
export function getProducts(params = {}) {
  return http.get('/products', { params })
}

// GET /api/products/:id
export function getProductById(id) {
  return http.get(`/products/${id}`)
}

// POST /api/products  — ADMIN or MANAGER only
// Body: { name, description, price, category, stockQuantity, imageUrl, available }
export function createProduct(data) {
  return http.post('/products', data)
}

// PUT /api/products/:id  — ADMIN or MANAGER only
export function updateProduct(id, data) {
  return http.put(`/products/${id}`, data)
}

// PATCH /api/products/:id/stock?quantity=10  — ADMIN, MANAGER, BAKER
export function updateStock(id, quantity) {
  return http.patch(`/products/${id}/stock`, null, { params: { quantity } })
}

// DELETE /api/products/:id  — ADMIN only (soft delete)
export function deleteProduct(id) {
  return http.delete(`/products/${id}`)
}
