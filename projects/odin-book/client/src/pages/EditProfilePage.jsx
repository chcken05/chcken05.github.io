import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { errorMessages, saveUser, updateProfile } from '../api'
import Avatar from '../components/Avatar.jsx'
import FormErrors from '../components/FormErrors.jsx'
import usePageTitle from '../usePageTitle'

const COLORS = [
  ['#4a6d96', 'Slate blue'],
  ['#1f6f73', 'Teal'],
  ['#7a2f3b', 'Wine'],
  ['#5f6b3a', 'Olive'],
  ['#6b3fa0', 'Purple'],
  ['#a3461f', 'Rust'],
  ['#2b2b2e', 'Charcoal'],
  ['#8a3b6e', 'Plum'],
]

export default function EditProfilePage({ me, onSaved }) {
  usePageTitle('Edit profile')
  const navigate = useNavigate()
  const [fields, setFields] = useState({ displayName: me.displayName, bio: me.bio, avatarColor: me.avatarColor })
  const [errors, setErrors] = useState([])
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setErrors([])
    try {
      const user = await updateProfile(fields)
      saveUser(user)
      onSaved(user)
      navigate(`/u/${user.username}`)
    } catch (err) {
      setErrors(errorMessages(err))
      setBusy(false)
    }
  }

  return (
    <div className="page narrow">
      <h1>Edit profile</h1>
      {me.isGuest && <p className="notice">The guest profile can't be changed. Make your own account to have one.</p>}
      <form className="settings" onSubmit={submit} noValidate>
        <FormErrors errors={errors} />
        <div className="settings-preview">
          <Avatar user={{ ...me, ...fields, displayName: fields.displayName || me.displayName }} size={72} />
        </div>
        <label htmlFor="displayName">Name</label>
        <input
          id="displayName"
          value={fields.displayName}
          onChange={(e) => setFields({ ...fields, displayName: e.target.value })}
          maxLength={40}
        />
        <label htmlFor="bio">Bio</label>
        <textarea
          id="bio"
          value={fields.bio}
          onChange={(e) => setFields({ ...fields, bio: e.target.value })}
          rows={3}
          maxLength={160}
          aria-describedby="bio-help"
        />
        <p id="bio-help" className="help">
          Up to 160 characters. {160 - fields.bio.length} left.
        </p>
        <fieldset className="swatches">
          <legend>Circle color</legend>
          {COLORS.map(([color, name]) => (
            <label key={color} className="swatch" style={{ '--swatch': color }}>
              <input
                type="radio"
                name="avatarColor"
                value={color}
                checked={fields.avatarColor === color}
                onChange={() => setFields({ ...fields, avatarColor: color })}
              />
              <span className="visually-hidden">{name}</span>
            </label>
          ))}
        </fieldset>
        <div className="settings-actions">
          <button type="submit" className="button" disabled={busy || me.isGuest}>
            Save
          </button>
          <button type="button" className="button-outline" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
