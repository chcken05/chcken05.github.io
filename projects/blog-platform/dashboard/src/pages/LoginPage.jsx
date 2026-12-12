import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { login, saveLogin } from '../api.js'
import { usePageTitle } from '../usePageTitle.js'

function LoginPage({ onLogin }) {
  const [searchParams] = useSearchParams()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  usePageTitle('Log in')

  async function handleSubmit(event) {
    event.preventDefault()
    setSending(true)
    setError('')
    try {
      const { token, user } = await login(username, password)
      saveLogin(token, user)
      onLogin(user)
    } catch (err) {
      setError(err.message)
      setSending(false)
    }
  }

  return (
    <div className="login">
      <h1 className="page-title">Log in</h1>
      <p className="muted">Only the blog's author can write and publish posts.</p>
      {searchParams.get('expired') && !error && (
        <p className="notice" role="status">Your login expired. Please log in again.</p>
      )}
      <form className="form" onSubmit={handleSubmit}>
        {error && <p className="form-errors" role="alert">{error}</p>}
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <button type="submit" disabled={sending}>
          {sending ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </div>
  )
}

export default LoginPage
