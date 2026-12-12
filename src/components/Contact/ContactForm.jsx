import { useRef, useState } from 'react'
import { contact, person } from '../../data/content'
import Icon from '../Icon/Icon'
import styles from './ContactForm.module.css'

const ENDPOINT = 'https://api.web3forms.com/submit'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const empty = { name: '', email: '', company: '', message: '', botcheck: '' }

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Enter your name.'
  if (!values.email.trim()) errors.email = 'Enter your email address.'
  else if (!EMAIL_RE.test(values.email.trim()))
    errors.email = 'Enter a valid email address, like name@company.com.'
  if (!values.message.trim()) errors.message = 'Write a short message.'
  else if (values.message.trim().length < 10)
    errors.message = 'Your message needs at least 10 characters.'
  return errors
}

export default function ContactForm({ accessKey }) {
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | success | error
  const [announcement, setAnnouncement] = useState('')
  const formRef = useRef(null)

  const onChange = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    if (errors[name]) setErrors((err) => ({ ...err, [name]: undefined }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    const fields = Object.keys(found)
    if (fields.length) {
      setAnnouncement(
        `${fields.length === 1 ? 'One field needs' : `${fields.length} fields need`} attention. ${Object.values(found).join(' ')}`,
      )
      formRef.current?.elements[fields[0]]?.focus()
      return
    }

    // Honeypot: real people never fill this hidden field.
    if (values.botcheck) {
      setStatus('success')
      return
    }

    setStatus('sending')
    setAnnouncement('Sending your message.')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `Portfolio message from ${values.name.trim()}`,
          from_name: 'Portfolio contact form',
          name: values.name.trim(),
          email: values.email.trim(),
          company: values.company.trim() || '—',
          message: values.message.trim(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.success === false) throw new Error(data.message || 'Request failed')
      setStatus('success')
      setAnnouncement(contact.success)
    } catch {
      setStatus('error')
      setAnnouncement(`${contact.failure} ${person.email}.`)
    }
  }

  if (status === 'success') {
    return (
      <div className={styles.success} role="status">
        <span className={styles.check} aria-hidden="true">
          <Icon name="check" size={22} />
        </span>
        <p>{contact.success}</p>
      </div>
    )
  }

  const field = (name, label, { type = 'text', optional = false, autoComplete, multiline } = {}) => {
    const errorId = `${name}-error`
    const props = {
      id: name,
      name,
      value: values[name],
      onChange,
      autoComplete,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? errorId : undefined,
      className: styles.input,
    }
    return (
      <div className={styles.field}>
        <label htmlFor={name} className={styles.label}>
          {label}
          {optional && <span className={styles.optional}> (optional)</span>}
        </label>
        {multiline ? <textarea rows={6} {...props} /> : <input type={type} {...props} />}
        {errors[name] && (
          <p id={errorId} className={styles.error}>
            {errors[name]}
          </p>
        )}
      </div>
    )
  }

  const sending = status === 'sending'

  return (
    <form ref={formRef} className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.row}>
        {field('name', 'Name', { autoComplete: 'name' })}
        {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
      </div>
      {field('company', 'Company', { optional: true, autoComplete: 'organization' })}
      {field('message', 'Message', { multiline: true })}

      {/* Honeypot field, hidden from people and screen readers */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="botcheck">Leave this field empty</label>
        <input
          id="botcheck"
          name="botcheck"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.botcheck}
          onChange={onChange}
        />
      </div>

      <button type="submit" className={`btn btn-primary ${styles.submit}`} disabled={sending}>
        {sending ? 'Sending…' : 'Send message'}
      </button>

      {status === 'error' && (
        <p className={styles.failure}>
          {contact.failure}{' '}
          <a href={`mailto:${person.email}`}>{person.email}</a>.
        </p>
      )}

      <p className="visually-hidden" aria-live="assertive">
        {announcement}
      </p>
    </form>
  )
}
