import { useState } from 'react'
import { addComment } from '../api.js'

function CommentForm({ postId, onCommentAdded }) {
  const [name, setName] = useState('')
  const [body, setBody] = useState('')
  const [errors, setErrors] = useState([])
  const [sending, setSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSending(true)
    setErrors([])
    try {
      const comment = await addComment(postId, { name, body })
      onCommentAdded(comment)
      setBody('') // keep the name, in case they comment again
    } catch (err) {
      setErrors(err.errors?.length ? err.errors.map((e) => e.msg) : [err.message])
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h3>Leave a comment</h3>
      {errors.length > 0 && (
        <ul className="form-errors" role="alert">
          {errors.map((msg) => <li key={msg}>{msg}</li>)}
        </ul>
      )}
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} required />
      </label>
      <label>
        Comment
        <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} rows={4} required />
      </label>
      <button type="submit" disabled={sending}>
        {sending ? 'Posting…' : 'Post comment'}
      </button>
    </form>
  )
}

export default CommentForm
