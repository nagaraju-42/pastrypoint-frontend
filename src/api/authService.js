import http from './axiosConfig.js'

// POST /api/auth/login
// Body: { username, password }
// Response: ApiResponse<AuthResponse>
//   AuthResponse: { token, tokenType, userId, username, fullName, role }
export function login(username, password) {
  return http.post('/auth/login', { username, password })
}

// POST /api/auth/register
// Body: { username, password, email, fullName, role }
// Response: ApiResponse<AuthResponse>
export function register(data) {
  return http.post('/auth/register', data)
}
