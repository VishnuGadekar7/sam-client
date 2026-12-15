import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { signUp, type SignUpInput } from '../api/auth'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'

export function SignUp() {
  const navigate = useNavigate()
  const { setUser } = useAuth()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>()

  async function onSubmit(input: SignUpInput) {
    try {
      const user = await signUp(input)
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
      <section className="card" aria-labelledby="signup-heading">
        <h1 id="signup-heading">Create your account</h1>
        <p className="subtitle">Start gifting with Samiksha.</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="field">
            <label htmlFor="full-name">Full name</label>
            <input
              id="full-name"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(errors.full_name)}
              aria-describedby={
                errors.full_name ? 'full-name-error' : undefined
              }
              {...register('full_name', {
                required: 'Full name is required.',
              })}
            />
            {errors.full_name && (
              <p className="field-error" id="full-name-error" role="alert">
                {errors.full_name.message}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="signup-email">Email</label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'signup-email-error' : undefined}
              {...register('email', {
                required: 'Email is required.',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address.',
                },
              })}
            />
            {errors.email && (
              <p className="field-error" id="signup-email-error" role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? 'signup-password-error' : undefined
              }
              {...register('password', {
                required: 'Password is required.',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters.',
                },
              })}
            />
            {errors.password && (
              <p
                className="field-error"
                id="signup-password-error"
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

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="form-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  )
}
