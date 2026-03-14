import http from './axiosConfig.js'

// POST /api/orders
// Body: { customerName, customerPhone, paymentMethod (required),
//         items: [{ productId, quantity, specialInstructions }],
//         notes, discountPercent }
export function createOrder(data) {
  return http.post('/orders', data)
}

// GET /api/orders/:id
export function getOrderById(id) {
  return http.get(`/orders/${id}`)
}

// GET /api/orders/recent  → last 10 orders
export function getRecentOrders() {
  return http.get('/orders/recent')
}

// GET /api/orders/status/:status
// status = PENDING | PREPARING | READY | COMPLETED | CANCELLED
export function getOrdersByStatus(status) {
  return http.get(`/orders/status/${status}`)
}

// GET /api/orders/kitchen  → PENDING + PREPARING + READY combined
export function getKitchenOrders() {
  return http.get('/orders/kitchen')
}

// PATCH /api/orders/:id/status?status=PREPARING
export function updateOrderStatus(id, status) {
  return http.patch(`/orders/${id}/status`, null, { params: { status } })
}
