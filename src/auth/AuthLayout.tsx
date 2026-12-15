import type { ReactNode } from 'react'

type AuthLayoutProps = {
  heading: string
  mode: 'login' | 'signup'
  children: ReactNode
}

export function AuthLayout({ heading, mode, children }: AuthLayoutProps) {
  return (
    <main className={`login-page auth-page--${mode}`}>
      <section className={`login-card auth-card--${mode}`} aria-labelledby={`${mode}-heading`}>
        <div className="login-form-panel">
          <div className="login-form">
            <div className="brand" aria-label="Samiksha">
              <span className="brand-mark" aria-hidden="true" />
              Samiksha
            </div>

            <h1 id={`${mode}-heading`}>{heading}</h1>
            {children}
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
