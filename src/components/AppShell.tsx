import { Link, NavLink, Outlet, useNavigate } from 'react-router'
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
      <aside className="app-sidebar">
        <Link className="app-brand" to="/app" aria-label="Samiksha home">
          <span className="app-brand-mark" aria-hidden="true" />
          <span>
            <strong>Samiksha</strong>
            <small>Social gifting</small>
          </span>
        </Link>

        <nav className="app-nav" aria-label="Primary navigation">
          <NavLink
            to="/app"
            end
            className={({ isActive }) =>
              `app-nav-link${isActive ? ' is-active' : ''}`
            }
          >
            <span className="app-nav-icon app-nav-icon--wishes" aria-hidden="true" />
            My Wishes
          </NavLink>
          <NavLink
            to="/app/profile"
            className={({ isActive }) =>
              `app-nav-link${isActive ? ' is-active' : ''}`
            }
          >
            <span className="app-nav-icon app-nav-icon--profile" aria-hidden="true" />
            Profile
          </NavLink>
          <NavLink className="app-nav-link app-nav-drop" to="/app/wishes/new">
            <span className="app-nav-icon" aria-hidden="true">+</span>
            Drop a wish
          </NavLink>
        </nav>

        <div className="sidebar-account">
          <div className="sidebar-avatar" aria-hidden="true">
            {user?.full_name.slice(0, 1).toUpperCase()}
          </div>
          <div className="sidebar-account-copy">
            <strong>{user?.full_name}</strong>
            <span>{user?.email}</span>
          </div>
          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
            aria-label="Log out"
          >
            Log out
          </button>
        </div>
      </aside>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
