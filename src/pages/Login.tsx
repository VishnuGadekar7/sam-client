import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { logIn, type LoginInput } from '../api/auth'
import { ApiError } from '../api/client'
import { AuthLayout } from '../auth/AuthLayout'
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
    <AuthLayout heading="Welcome back" mode="login">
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

        <button
          className="primary-button"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Logging in...' : 'Sign in'}
        </button>
      </form>

      <p className="form-footer">
        Don&apos;t have an account?{' '}
        <Link className="auth-switch-link" to="/signup">
          Sign up <span aria-hidden="true">→</span>
        </Link>
      </p>
    </AuthLayout>
  )
}
