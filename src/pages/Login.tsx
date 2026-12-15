import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { logIn, type LoginInput } from '../api/auth'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'

export function Login() {
  const navigate = useNavigate()
  const { setUser } = useAuth()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>()

  async function onSubmit(input: LoginInput) {
    try {
      const user = await logIn(input)
      setUser(user)
      navigate('/app', { replace: true })
    } catch (error) {
      setError('root.server', {
        message:
          error instanceof ApiError
            ? error.message
            : 'Something went wrong. Please try again.',
      })
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-heading">
        <div className="login-form-panel">
          <div className="login-form">
            <div className="brand" aria-label="Samiksha">
              <span className="brand-mark" aria-hidden="true" />
              Samiksha
            </div>

            <h1 id="login-heading">Welcome back</h1>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="field">
                <label htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? 'login-email-error' : undefined
                  }
                  {...register('email', {
                    required: 'Email is required.',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Enter a valid email address.',
                    },
                  })}
                />
                {errors.email && (
                  <p
                    className="field-error"
                    id="login-email-error"
                    role="alert"
                  >
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? 'login-password-error' : undefined
                  }
                  {...register('password', {
                    required: 'Password is required.',
                  })}
                />
                {errors.password && (
                  <p
                    className="field-error"
                    id="login-password-error"
                    role="alert"
                  >
                    {errors.password.message}
                  </p>
                )}
              </div>

              {errors.root?.server && (
                <p className="alert" role="alert">
                  {errors.root.server.message}
                </p>
              )}

              <button
                className="primary-button"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Logging in...' : 'Sign in'}
              </button>
            </form>

            <p className="form-footer">
              Don&apos;t have an account? <Link to="/signup">Sign up</Link>
            </p>
          </div>
        </div>

        <aside className="login-feature-panel" aria-label="Samiksha features">
          <div className="feature-heading">
            <p>Give wishes a home.</p>
            <p>Make every gift meaningful.</p>
          </div>

          <div className="phone-preview" aria-hidden="true">
            <div className="phone-top">
              <span>Samiksha</span>
              <span className="phone-avatar" />
            </div>
            <div className="phone-amount">$2,840</div>
            <div className="phone-label">Gift balance</div>
            <div className="phone-chart">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>

          <ul className="feature-list">
            <li>Share wishes with the people who matter</li>
            <li>Track every gift and contribution</li>
            <li>Keep celebrations simple and personal</li>
            <li>Celebrate milestones together</li>
          </ul>
        </aside>
      </section>
    </main>
  )
}
