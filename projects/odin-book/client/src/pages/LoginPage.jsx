import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { errorMessages, login, loginAsGuest, saveLogin } from '../api'
import FormErrors from '../components/FormErrors.jsx'
import usePageTitle from '../usePageTitle'
import Cover from './Cover.jsx'

export default function LoginPage({ onLogin }) {
  usePageTitle('Log in')
  const [params] = useSearchParams()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState(params.get('expired') ? ['Your login expired. Please log in again.'] : [])
  const [busy, setBusy] = useState(false)

  async function finish(promise) {
    setBusy(true)
    setErrors([])
    try {
      const { token, user } = await promise
      saveLogin(token, user)
      onLogin(user)
    } catch (err) {
      setErrors(errorMessages(err))
      setBusy(false)
    }
  }

  return (
    <Cover>
      <h2>Log in</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          finish(login(username, password))
        }}
        noValidate
      >
        <FormErrors errors={errors} />
        <label htmlFor="username">Username</label>
        <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
        <button type="submit" className="button button-wide" disabled={busy}>
          Log in
        </button>
      </form>
      <div className="or">
        <span>or</span>
      </div>
      <button type="button" className="button-outline button-wide" onClick={() => finish(loginAsGuest())} disabled={busy}>
        Try it as a guest
      </button>
      <p className="cover-switch">
        New here? <Link to="/signup">Make an account</Link>
      </p>
    </Cover>
  )
}
