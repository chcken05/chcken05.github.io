import { useEffect, useRef, useState } from 'react'
import { createPost, errorMessages } from '../api'
import FormErrors from './FormErrors.jsx'

const MAX_PHOTO = 2 * 1024 * 1024

// "What are you up to?" A text box, an optional photo, and Post.
export default function Composer({ onPosted }) {
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState('')
  const [errors, setErrors] = useState([])
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  // A small preview of the chosen photo. Its object URL is freed when it's replaced or the page closes.
  const previewUrl = useRef('')
  function showPreview(file) {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current)
    previewUrl.current = file ? URL.createObjectURL(file) : ''
    setPreview(previewUrl.current)
  }
  useEffect(() => () => URL.revokeObjectURL(previewUrl.current), [])

  function choosePhoto(event) {
    const file = event.target.files[0]
    setErrors([])
    if (file && file.size > MAX_PHOTO) {
      setErrors(['Photos can be up to 2 MB.'])
      event.target.value = ''
      return
    }
    setPhoto(file || null)
    showPreview(file)
  }

  function removePhoto() {
    setPhoto(null)
    showPreview(null)
    fileRef.current.value = ''
  }

  async function submit(event) {
    event.preventDefault()
    if (!text.trim() && !photo) return setErrors(['Write something or add a photo.'])
    const form = new FormData()
    form.append('text', text)
    if (photo) form.append('image', photo)
    setBusy(true)
    setErrors([])
    try {
      const post = await createPost(form)
      setText('')
      removePhoto()
      onPosted(post)
    } catch (err) {
      setErrors(errorMessages(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="composer" onSubmit={submit}>
      <label htmlFor="composer-text" className="visually-hidden">
        Write a post
      </label>
      <textarea
        id="composer-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What are you up to?"
        rows={3}
        maxLength={1000}
      />
      {preview && (
        <div className="composer-preview">
          <img src={preview} alt="The photo you chose" />
          <button type="button" className="button-text" onClick={removePhoto}>
            Remove photo
          </button>
        </div>
      )}
      <FormErrors errors={errors} />
      <div className="composer-bar">
        <label className="button-outline file-label">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={choosePhoto} />
          {photo ? 'Change photo' : 'Add a photo'}
        </label>
        <span className="composer-count" aria-live="polite">
          {text.length > 800 ? `${1000 - text.length} left` : ''}
        </span>
        <button type="submit" className="button" disabled={busy}>
          {busy ? 'Posting…' : 'Post'}
        </button>
      </div>
    </form>
  )
}
