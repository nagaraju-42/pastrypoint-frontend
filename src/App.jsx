import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider  } from './context/AuthContext.jsx'
import { CartProvider  } from './context/CartContext.jsx'
import { ToastContainer } from './components/common/Toast.jsx'
import ProtectedRoute from './components/layout/ProtectedRoute.jsx'

import Login     from './pages/Auth/Login.jsx'
import Register  from './pages/Auth/Register.jsx'
import Dashboard from './pages/Dashboard/index.jsx'
import POS       from './pages/POS/index.jsx'
import Kitchen   from './pages/Kitchen/index.jsx'
import Inventory from './pages/Inventory/index.jsx'
import Products  from './pages/Products/index.jsx'
import Orders    from './pages/Orders/index.jsx'
import CustomerHome     from './pages/CustomerOrder/CustomerHome.jsx'
import CustomerOrder    from './pages/CustomerOrder/index.jsx'
import CustomerLogin    from './pages/CustomerOrder/CustomerLogin.jsx'
import CustomerRegister from './pages/CustomerOrder/CustomerRegister.jsx'
import Confirmation     from './pages/CustomerOrder/Confirmation.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ToastContainer />
          <Routes>
            <Route path="/login"    element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* ── Public Customer Portal ── */}
            <Route path="/"                          element={<CustomerHome />} />
            <Route path="/customer/login"            element={<CustomerLogin />} />
            <Route path="/customer/register"         element={<CustomerRegister />} />
            <Route path="/order"                     element={<CustomerOrder />} />
            <Route path="/order/confirmation/:id"    element={<Confirmation />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/pos"       element={<ProtectedRoute roles={['ADMIN','MANAGER','CASHIER']}><POS /></ProtectedRoute>} />
              <Route path="/kitchen"   element={<ProtectedRoute roles={['ADMIN','MANAGER','BAKER','CASHIER']}><Kitchen /></ProtectedRoute>} />
              <Route path="/inventory" element={<ProtectedRoute roles={['ADMIN','MANAGER','BAKER']}><Inventory /></ProtectedRoute>} />
              <Route path="/products"  element={<ProtectedRoute roles={['ADMIN','MANAGER']}><Products /></ProtectedRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute roles={['ADMIN','MANAGER']}><Dashboard /></ProtectedRoute>} />
              <Route path="/orders"    element={<ProtectedRoute roles={['ADMIN','MANAGER','CASHIER']}><Orders /></ProtectedRoute>} />
            </Route>

            <Route path="*"  element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
