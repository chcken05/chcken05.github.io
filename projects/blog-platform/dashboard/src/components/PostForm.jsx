import { useState } from 'react'

// The form for a new post and for editing one.
// "post" holds the starting values; onSave gets the new values and must return a promise.
function PostForm({ post, onSave, saveLabel }) {
  const [title, setTitle] = useState(post.title)
  const [body, setBody] = useState(post.body)
  const [published, setPublished] = useState(post.published)
  const [errors, setErrors] = useState([])
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setErrors([])
    try {
      await onSave({ title, body, published })
    } catch (err) {
      setErrors(err.errors?.length ? err.errors.map((e) => e.msg) : [err.message])
      setSaving(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      {errors.length > 0 && (
        <ul className="form-errors" role="alert">
          {errors.map((msg) => <li key={msg}>{msg}</li>)}
        </ul>
      )}
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} required />
      </label>
      <label>
        Text
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={14} required />
        <span className="hint">Leave an empty line between paragraphs.</span>
      </label>
      <label className="checkbox">
        <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
        Published (readers can see it on the blog)
      </label>
      <button type="submit" disabled={saving}>
        {saving ? 'Saving…' : saveLabel}
      </button>
    </form>
  )
}

export default PostForm
