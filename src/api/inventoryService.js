import http from './axiosConfig.js'

// GET /api/inventory
export function getAllIngredients() {
  return http.get('/inventory')
}

// GET /api/inventory/low-stock
export function getLowStockIngredients() {
  return http.get('/inventory/low-stock')
}

// GET /api/inventory/:id
export function getIngredientById(id) {
  return http.get(`/inventory/${id}`)
}

// POST /api/inventory  — ADMIN or MANAGER only
// Body: { name, currentStock (BigDecimal), minimumStock (BigDecimal), unit, costPerUnit }
export function createIngredient(data) {
  return http.post('/inventory', data)
}

// PUT /api/inventory/:id  — ADMIN or MANAGER only
export function updateIngredient(id, data) {
  return http.put(`/inventory/${id}`, data)
}

// PATCH /api/inventory/:id/restock?quantity=10.5  — ADMIN, MANAGER, BAKER
export function restockIngredient(id, quantity) {
  return http.patch(`/inventory/${id}/restock`, null, { params: { quantity } })
}

// DELETE /api/inventory/:id  — ADMIN only (soft delete)
export function deleteIngredient(id) {
  return http.delete(`/inventory/${id}`)
}
