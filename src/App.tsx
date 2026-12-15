import { Navigate, Outlet, Route, Routes } from 'react-router'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { useAuth } from './auth/useAuth'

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
        <Route path="/signup" element={<p>Sign up</p>} />
        <Route path="/login" element={<p>Log in</p>} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<p>Dashboard</p>} />
      </Route>
      <Route path="*" element={<p>Page not found</p>} />
    </Routes>
  )
}

export default App
