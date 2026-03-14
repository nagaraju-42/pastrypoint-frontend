import http from './axiosConfig.js'

// GET /api/dashboard/stats  — ADMIN or MANAGER only
// Response: DashboardStatsResponse {
//   todayRevenue, weekRevenue, monthRevenue,
//   todayOrders, weekOrders, pendingOrders, lowStockIngredients,
//   ordersByStatus: { "PENDING": 3, ... },
//   topProducts: [{ productName, quantitySold, revenue }],
//   dailyRevenue: [{ date, revenue, orderCount }]
// }
export function getDashboardStats() {
  return http.get('/dashboard/stats')
}
