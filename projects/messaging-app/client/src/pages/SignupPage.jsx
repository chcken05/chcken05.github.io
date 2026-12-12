import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessages, saveLogin, signup } from '../api.js'
import { usePageTitle } from '../usePageTitle.js'
import FormErrors from '../components/FormErrors.jsx'

function SignupPage({ onLogin }) {
  usePageTitle('Sign up')
  const [fields, setFields] = useState({ username: '', displayName: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState([])
  const [sending, setSending] = useState(false)

  // One change handler for every input: the input's "name" says which field to update
  function handleChange(event) {
    setFields({ ...fields, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSending(true)
    setErrors([])
    try {
      const { token, user } = await signup(fields)
      saveLogin(token, user)
      onLogin(user)
    } catch (err) {
      setErrors(errorMessages(err))
      setSending(false)
    }
  }

  return (
    <div className="auth-page">
      <h1>Create an account</h1>
      <p className="muted">Pick a username. People can find you by it or by your name.</p>
      <form className="form" onSubmit={handleSubmit}>
        <FormErrors errors={errors} />
        <label>
          Username
          <input name="username" value={fields.username} onChange={handleChange} autoComplete="username" minLength={3} maxLength={20} required />
          <span className="hint">3–20 characters: letters, numbers and _</span>
        </label>
        <label>
          Display name
          <input name="displayName" value={fields.displayName} onChange={handleChange} autoComplete="name" maxLength={40} required />
        </label>
        <label>
          Password
          <input type="password" name="password" value={fields.password} onChange={handleChange} autoComplete="new-password" minLength={8} required />
          <span className="hint">At least 8 characters</span>
        </label>
        <label>
          Confirm password
          <input type="password" name="confirmPassword" value={fields.confirmPassword} onChange={handleChange} autoComplete="new-password" required />
        </label>
        <button type="submit" disabled={sending}>{sending ? 'Creating account…' : 'Sign up'}</button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  )
}

export default SignupPage
