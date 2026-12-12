import { useState } from 'react'
import { deleteComment, updateComment } from '../api.js'
import { formatDate } from '../formatDate.js'

// One comment under a post. The author can edit it in place or delete it.
function CommentItem({ comment, onUpdated, onDeleted }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(comment.name)
  const [body, setBody] = useState(comment.body)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSave(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const updated = await updateComment(comment.id, { name, body })
      onUpdated(updated)
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function handleCancel() {
    setName(comment.name)
    setBody(comment.body)
    setError('')
    setEditing(false)
  }

  async function handleDelete() {
    if (!window.confirm(`Delete the comment by ${comment.name}?`)) return
    setBusy(true)
    setError('')
    try {
      await deleteComment(comment.id)
      onDeleted(comment.id)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  if (editing) {
    return (
      <li className="comment">
        <form className="comment-edit" onSubmit={handleSave}>
          {error && <p className="form-errors" role="alert">{error}</p>}
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} required />
          </label>
          <label>
            Comment
            <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} rows={3} required />
          </label>
          <div className="actions">
            <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
            <button type="button" className="button-secondary" onClick={handleCancel}>Cancel</button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className="comment">
      {error && <p className="form-errors" role="alert">{error}</p>}
      <p className="meta">
        <strong>{comment.name}</strong> · {formatDate(comment.createdAt)}
      </p>
      <p className="comment-body">{comment.body}</p>
      <div className="actions">
        <button type="button" className="button-secondary button-small" onClick={() => setEditing(true)} disabled={busy} aria-label={`Edit comment by ${comment.name}`}>
          Edit
        </button>
        <button type="button" className="button-danger button-small" onClick={handleDelete} disabled={busy} aria-label={`Delete comment by ${comment.name}`}>
          Delete
        </button>
      </div>
    </li>
  )
}

export default CommentItem
