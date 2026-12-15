import { Link, Outlet, useNavigate } from 'react-router'
import { logOut } from '../api/auth'
import { useAuth } from '../auth/useAuth'

export function AppShell() {
  const navigate = useNavigate()
  const { user, setUser } = useAuth()

  async function handleLogout() {
    await logOut()
    setUser(null)
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link className="app-brand" to="/app">
          Samiksha
        </Link>
        <nav aria-label="Primary navigation">
          <Link to="/app">My wishes</Link>
          <Link to="/app/profile">Profile</Link>
          <button type="button" className="text-button" onClick={handleLogout}>
            Log out
          </button>
        </nav>
      </header>
      <main className="app-main">
        <div className="app-user">{user?.full_name}</div>
        <Outlet />
      </main>
    </div>
  )
}
