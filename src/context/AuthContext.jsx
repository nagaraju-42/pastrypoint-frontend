import { createContext, useContext, useState, useCallback } from 'react'
import { login as apiLogin } from '../api/authService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('pp_user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  // Returns { ok: true } or { ok: false, error: '...' }
  const login = useCallback(async (username, password) => {
    try {
      const { data } = await apiLogin(username, password)
      // ApiResponse<AuthResponse> → data.data has: token, userId, username, fullName, role
      const authData = data.data
      localStorage.setItem('pp_token', authData.token)
      localStorage.setItem('pp_user', JSON.stringify(authData))
      setUser(authData)
      return { ok: true }
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Invalid username or password'
      return { ok: false, error: msg }
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('pp_token')
    localStorage.removeItem('pp_user')
    setUser(null)
  }, [])

  // Check if logged-in user has one of the given roles
  // Usage: can('ADMIN', 'MANAGER')
  const can = useCallback(
    (...roles) => user != null && roles.includes(user.role),
    [user]
  )

  return (
    <AuthContext.Provider value={{ user, login, logout, can }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
