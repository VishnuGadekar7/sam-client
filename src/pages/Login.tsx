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
    <main className="page-shell">
      <section className="card" aria-labelledby="login-heading">
        <h1 id="login-heading">Welcome back</h1>
        <p className="subtitle">Log in to your Samiksha account.</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              {...register('email', {
                required: 'Email is required.',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address.',
                },
              })}
            />
            {errors.email && (
              <p className="field-error" id="login-email-error" role="alert">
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
              <p className="field-error" id="login-password-error" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>

          {errors.root?.server && (
            <p className="alert" role="alert">
              {errors.root.server.message}
            </p>
          )}

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="form-footer">
          New to Samiksha? <Link to="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  )
}
