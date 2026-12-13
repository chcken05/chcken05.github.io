import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessages, saveLogin, signup } from '../api'
import FormErrors from '../components/FormErrors.jsx'
import usePageTitle from '../usePageTitle'
import Cover from './Cover.jsx'

export default function SignupPage({ onLogin }) {
  usePageTitle('Make an account')
  const [fields, setFields] = useState({ displayName: '', username: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState([])
  const [busy, setBusy] = useState(false)
  const set = (name) => (e) => setFields({ ...fields, [name]: e.target.value })

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setErrors([])
    try {
      const { token, user } = await signup(fields)
      saveLogin(token, user)
      onLogin(user, '/people') // new accounts start by finding people to follow
    } catch (err) {
      setErrors(errorMessages(err))
      setBusy(false)
    }
  }

  return (
    <Cover>
      <h2>Make an account</h2>
      <form onSubmit={submit} noValidate>
        <FormErrors errors={errors} />
        <label htmlFor="displayName">Your name</label>
        <input id="displayName" value={fields.displayName} onChange={set('displayName')} autoComplete="name" />
        <label htmlFor="username">Username</label>
        <input
          id="username"
          value={fields.username}
          onChange={set('username')}
          autoComplete="username"
          aria-describedby="username-help"
        />
        <p id="username-help" className="help">
          3 to 20 letters, numbers or _. It goes in your profile's address.
        </p>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={fields.password}
          onChange={set('password')}
          autoComplete="new-password"
          aria-describedby="password-help"
        />
        <p id="password-help" className="help">
          At least 8 characters.
        </p>
        <label htmlFor="confirmPassword">Password again</label>
        <input
          id="confirmPassword"
          type="password"
          value={fields.confirmPassword}
          onChange={set('confirmPassword')}
          autoComplete="new-password"
        />
        <button type="submit" className="button button-wide" disabled={busy}>
          Make my account
        </button>
      </form>
      <p className="cover-switch">
        Have an account? <Link to="/login">Log in</Link>
      </p>
    </Cover>
  )
}
