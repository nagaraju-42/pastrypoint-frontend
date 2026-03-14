import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import Sidebar, { useSidebar } from './Sidebar.jsx'

function LayoutShell() {
  const { width } = useSidebar()
  return (
    <main style={{
      marginLeft:width, flex:1, minHeight:'100vh',
      background:'linear-gradient(135deg, #FDF6EC 0%, #F5E6CC 50%, #EDD9B0 100%)',
      position:'relative',
      transition:'margin-left 0.3s cubic-bezier(.4,0,.2,1)',
    }}>
      {/* Subtle background pattern */}
      <div style={{
        position:'fixed', inset:0, marginLeft:width, pointerEvents:'none', zIndex:0,
        backgroundImage:`radial-gradient(circle at 20% 20%, rgba(217,119,6,0.04) 0%, transparent 50%),
          radial-gradient(circle at 80% 80%, rgba(194,133,106,0.05) 0%, transparent 50%)`,
        transition:'margin-left 0.3s cubic-bezier(.4,0,.2,1)',
      }} />
      <div style={{ position:'relative', zIndex:1 }}>
        <Outlet />
      </div>
    </main>
  )
}

export default function ProtectedRoute({ roles, children }) {
  const { user, can } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !can(...roles)) return <Navigate to="/pos" replace />
  if (children) return children
  return (
    <div style={{ display:'flex' }}>
      <Sidebar />
      <LayoutShell />
    </div>
  )
}
