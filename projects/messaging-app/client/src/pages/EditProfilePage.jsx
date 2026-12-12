import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { errorMessages, saveUser, updateProfile } from '../api.js'
import { avatarColors } from '../avatarColors.js'
import { usePageTitle } from '../usePageTitle.js'
import Avatar from '../components/Avatar.jsx'
import FormErrors from '../components/FormErrors.jsx'

const BIO_MAX = 200

function EditProfilePage({ user, onUserUpdated }) {
  usePageTitle('Edit profile')
  const navigate = useNavigate()
  const [displayName, setDisplayName] = useState(user.displayName)
  const [bio, setBio] = useState(user.bio)
  const [avatarColor, setAvatarColor] = useState(user.avatarColor)
  const [errors, setErrors] = useState([])
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setErrors([])
    try {
      const updated = await updateProfile({ displayName, bio, avatarColor })
      saveUser(updated) // so a page refresh shows the new name too
      onUserUpdated(updated)
      navigate(`/users/${updated.username}`)
    } catch (err) {
      setErrors(errorMessages(err))
      setSaving(false)
    }
  }

  // What the avatar will look like with the current choices
  const preview = { displayName: displayName.trim() || user.displayName, avatarColor }

  return (
    <div className="page">
      <Link to={`/users/${user.username}`} className="back-link">← Your profile</Link>
      <h1>Edit profile</h1>
      <form className="form" onSubmit={handleSubmit}>
        <FormErrors errors={errors} />
        <div className="avatar-preview">
          <Avatar user={preview} size={72} />
          <span className="muted">@{user.username}</span>
        </div>
        <label>
          Display name
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={40} required />
        </label>
        <label>
          Bio
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={BIO_MAX} rows={3} />
          <span className="hint">{bio.length} / {BIO_MAX}</span>
        </label>
        <fieldset className="color-picker">
          <legend>Avatar color</legend>
          {avatarColors.map((color) => (
            <label key={color.value} className="swatch" title={color.name}>
              <input
                type="radio"
                name="avatarColor"
                value={color.value}
                checked={avatarColor === color.value}
                onChange={() => setAvatarColor(color.value)}
              />
              <span style={{ background: color.value }} aria-hidden="true" />
              <span className="visually-hidden">{color.name}</span>
            </label>
          ))}
        </fieldset>
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
      </form>
    </div>
  )
}

export default EditProfilePage
