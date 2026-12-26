import { useDemoSession } from '../context/useDemoSession'
import { Icon } from './Icon'

export function AuthScreen() {
  const { signIn } = useDemoSession()

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <div className="auth-brand">
          <span className="brand-mark">C</span>
          <span>CapitalFlow</span>
        </div>
        <div className="auth-story">
          <span className="eyebrow">ACCESS TO FINANCE MANAGEMENT</span>
          <h1>Turn funding readiness into a clear next step.</h1>
          <p>
            Manage clients, assessments, funders and applications in one secure,
            organisation-specific workspace.
          </p>
          <div className="auth-proof">
            <div>
              <strong>8</strong>
              <span>Connected modules</span>
            </div>
            <div>
              <strong>1</strong>
              <span>Secure workspace</span>
            </div>
          </div>
        </div>
      </section>
      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <div className="mobile-brand">
            <span className="brand-mark">C</span>
            <span>CapitalFlow</span>
          </div>
          <span className="demo-badge">DEMO AUTHENTICATION</span>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to your workspace</h2>
          <p>
            This demonstration accepts any values. It does not provide real
            authentication or security.
          </p>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              signIn()
            }}
          >
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              defaultValue="alex@northstaradvisory.co.ke"
            />
            <label htmlFor="password">Password</label>
            <div className="password-field">
              <input
                id="password"
                type="password"
                defaultValue="capitalflow"
              />
              <Icon name="lock" size={18} />
            </div>
            <div className="form-options">
              <label className="remember">
                <input type="checkbox" defaultChecked />
                <span>Remember me</span>
              </label>
              <button type="button" className="text-button">
                Forgot password?
              </button>
            </div>
            <button type="submit" className="primary-button auth-submit">
              Sign in <Icon name="arrow" size={18} />
            </button>
          </form>
          <p className="auth-footer">
            Demo-only flow. Real authentication and tenant security are not
            connected.
          </p>
        </div>
      </section>
    </main>
  )
}
