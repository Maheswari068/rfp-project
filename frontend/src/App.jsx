
import { useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:8000'

function App() {
  const [email, setEmail] = useState('admin@sedin.example')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [token, setToken] = useState('')
  const [user, setUser] = useState(null)
  const [activePage, setActivePage] = useState('RFPs')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Login failed')
      }

      const accessToken = data.access_token

      const profileResponse = await fetch(`${API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })

      const profile = await profileResponse.json()

      if (!profileResponse.ok) {
        throw new Error(profile.detail || 'Unable to load profile')
      }

      setToken(accessToken)
      setUser(profile)
      setActivePage('RFPs')
      setPassword('')
    } catch (err) {
      setError(err.message || 'Unable to connect to server')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
    } catch (err) {
      console.error('Logout request failed:', err)
    } finally {
      setToken('')
      setUser(null)
      setPassword('')
      setError('')
      setActivePage('RFPs')
    }
  }

  if (token && user) {
    return (
      <div className="app-layout">
        <header className="topbar">
          <div className="topbar-logo">Signal<span>78</span></div>

          <nav className="main-nav">
            {['RFPs', 'Brain', 'Files'].map((page) => (
              <button
                key={page}
                className={`nav-link ${activePage === page ? 'active' : ''}`}
                onClick={() => setActivePage(page)}
              >
                {page}
              </button>
            ))}
          </nav>

          <div className="user-section">
            <span className="user-name">{user.name}</span>
            <button className="logout-btn" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          {activePage === 'RFPs' && (
            <section>
              <h1>RFPs</h1>
              <p>Welcome, {user.name}.</p>
              <p>Your RFP workspace is ready.</p>
            </section>
          )}

          {activePage === 'Brain' && (
            <section className="coming-soon">
              <h1>Brain</h1>
              <p>Coming soon</p>
            </section>
          )}

          {activePage === 'Files' && (
            <section className="coming-soon">
              <h1>Files</h1>
              <p>Coming soon</p>
            </section>
          )}
        </main>
      </div>
    )
  }

  return (
    <main className="login">
      <section className="login-container">
        <form
          id="loginForm"
          className="lcard glass"
          onSubmit={handleSubmit}
        >
          <div className="llogo">
            s<span className="logo-i">
              ı
              <span className="logo-i-dot"></span>
            </span>gnal

            <div className="n">
              <span><b>78</b></span>
            </div>
          </div>

          <h1>Sign in to Signal78</h1>

          <label className="fl" htmlFor="email">Email</label>

          <div className="in">
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label className="fl" htmlFor="password">Password</label>

          <div className="in">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              className="eye"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <svg width="19" height="19" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round"
                  aria-hidden="true">
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                  <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9 7-.2 1.1-1 2.4-2.2 3.5" />
                  <path d="M6.2 6.2C3.9 7.6 2.3 9.8 2 12c.5 2.5 4 7 10 7 1.1 0 2.1-.2 3-.5" />
                </svg>
              ) : (
                <svg width="19" height="19" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="1.8"
                  strokeLinecap="round" strokeLinejoin="round"
                  aria-hidden="true">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          {error && (
            <p className="error-message" role="alert">{error}</p>
          )}

          <button className="btn dark" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default App
