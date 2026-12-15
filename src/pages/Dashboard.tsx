import { useState } from 'react'
import { useNavigate } from 'react-router'
import { logOut } from '../api/auth'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'

export function Dashboard() {
  const navigate = useNavigate()
  const { user, setUser } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleLogOut() {
    setIsLoggingOut(true)
    setErrorMessage('')

    try {
      await logOut()
      setUser(null)
      navigate('/login', { replace: true })
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Something went wrong. Please try again.',
      )
      setIsLoggingOut(false)
    }
  }

  return (
    <main className="page-shell">
      <section className="card" aria-labelledby="dashboard-heading">
        <h1 id="dashboard-heading">Welcome, {user?.full_name}</h1>
        <p>You are signed in as {user?.email}</p>

        {errorMessage && (
          <p className="alert" role="alert">
            {errorMessage}
          </p>
        )}

        <button
          className="secondary-button"
          type="button"
          disabled={isLoggingOut}
          onClick={handleLogOut}
        >
          {isLoggingOut ? 'Logging out...' : 'Log out'}
        </button>
      </section>
    </main>
  )
}
