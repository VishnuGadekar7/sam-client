import { Navigate, Outlet, Route, Routes } from 'react-router'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { useAuth } from './auth/useAuth'
import { Dashboard } from './pages/Dashboard'
import { Login } from './pages/Login'
import { SignUp } from './pages/SignUp'

function PublicOnlyRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <p>Loading...</p>
  }

  return user ? <Navigate to="/app" replace /> : <Outlet />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route element={<PublicOnlyRoute />}>
        <Route path="/signup" element={<SignUp />} />
        <Route path="/login" element={<Login />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<Dashboard />} />
      </Route>
      <Route path="*" element={<p>Page not found</p>} />
    </Routes>
  )
}

export default App
