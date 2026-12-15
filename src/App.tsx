import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router'
import { AppShell } from './components/AppShell'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { useAuth } from './auth/useAuth'
import { Dashboard } from './pages/Dashboard'
import { Login } from './pages/Login'
import { Profile } from './pages/Profile'
import { PublicProfile } from './pages/PublicProfile'
import { PublicWish } from './pages/PublicWish'
import { SignUp } from './pages/SignUp'
import { WishCreate } from './pages/WishCreate'
import { WishDetail } from './pages/WishDetail'
import { WishEdit } from './pages/WishEdit'

function PublicOnlyRoute() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <p>Loading...</p>
  }

  return user ? <Navigate to="/app" replace /> : <Outlet />
}

function AuthRoute() {
  const location = useLocation()

  return (
    <div className="auth-route" key={location.pathname}>
      <Outlet />
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app" replace />} />
      <Route element={<PublicOnlyRoute />}>
        <Route element={<AuthRoute />}>
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/app" element={<Dashboard />} />
          <Route path="/app/profile" element={<Profile />} />
          <Route path="/app/wishes/new" element={<WishCreate />} />
          <Route path="/app/wishes/:id" element={<WishDetail />} />
          <Route path="/app/wishes/:id/edit" element={<WishEdit />} />
        </Route>
      </Route>
      <Route path="/w/:id" element={<PublicWish />} />
      <Route path="/u/:handle" element={<PublicProfile />} />
      <Route path="*" element={<p>Page not found</p>} />
    </Routes>
  )
}

export default App
