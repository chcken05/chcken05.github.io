import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { errorMessages, login, saveLogin } from '../api.js'
import { usePageTitle } from '../usePageTitle.js'
import FormErrors from '../components/FormErrors.jsx'

function LoginPage({ onLogin }) {
  usePageTitle('Log in')
  const [searchParams] = useSearchParams()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState([])
  const [sending, setSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSending(true)
    setErrors([])
    try {
      const { token, user } = await login(username, password)
      saveLogin(token, user)
      onLogin(user)
    } catch (err) {
      setErrors(errorMessages(err))
      setSending(false)
    }
  }

  return (
    <div className="auth-page">
      <h1>Welcome back</h1>
      <p className="muted">Log in to read and send messages.</p>
      {searchParams.get('expired') && errors.length === 0 && (
        <p className="notice" role="status">Your login expired. Please log in again.</p>
      )}
      <form className="form" onSubmit={handleSubmit}>
        <FormErrors errors={errors} />
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <button type="submit" disabled={sending}>{sending ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="auth-switch">
        New here? <Link to="/signup">Create an account</Link>
      </p>
    </div>
  )
}

export default LoginPage
