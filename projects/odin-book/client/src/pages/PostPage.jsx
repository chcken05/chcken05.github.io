import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { addComment, deleteComment, errorMessages, getPost } from '../api'
import { fullDate, timeAgo } from '../format'
import Avatar from '../components/Avatar.jsx'
import FormErrors from '../components/FormErrors.jsx'
import PostCard from '../components/PostCard.jsx'
import usePageTitle from '../usePageTitle'

export default function PostPage({ me }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [error, setError] = useState('')
  const [text, setText] = useState('')
  const [errors, setErrors] = useState([])
  const [busy, setBusy] = useState(false)
  usePageTitle(post ? `Post by ${post.author.displayName}` : 'Post')

  useEffect(() => {
    let current = true
    getPost(id).then((p) => current && setPost(p), (err) => current && setError(err.message))
    return () => {
      current = false
    }
  }, [id])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setErrors([])
    try {
      const comment = await addComment(post.id, text)
      setPost({ ...post, comments: [...post.comments, comment], commentCount: post.commentCount + 1 })
      setText('')
    } catch (err) {
      setErrors(errorMessages(err))
    } finally {
      setBusy(false)
    }
  }

  async function removeComment(commentId) {
    if (!window.confirm('Delete this comment?')) return
    try {
      await deleteComment(commentId)
      setPost({ ...post, comments: post.comments.filter((c) => c.id !== commentId), commentCount: post.commentCount - 1 })
    } catch (err) {
      setErrors([err.message])
    }
  }

  if (error) {
    return (
      <div className="page narrow">
        <h1>Post not found</h1>
        <p>It may have been deleted.</p>
        <Link to="/">Back to your feed</Link>
      </div>
    )
  }
  if (!post) return <p className="page loading">Loading…</p>

  return (
    <div className="page narrow">
      <h1 className="visually-hidden">Post by {post.author.displayName}</h1>
      <PostCard post={post} me={me} onDeleted={() => navigate('/')} onOpenPage={false} />

      <section className="comments" aria-labelledby="comments-title">
        <h2 id="comments-title">Comments</h2>
        {post.comments.length === 0 && <p className="muted">No comments yet. Say something nice.</p>}
        <ol className="comment-list">
          {post.comments.map((c) => (
            <li key={c.id} className="comment">
              <Avatar user={c.author} size={36} />
              <div className="comment-body">
                <p className="comment-head">
                  <Link to={`/u/${c.author.username}`} className="comment-name">
                    {c.author.displayName}
                  </Link>{' '}
                  <time dateTime={c.createdAt} title={fullDate(c.createdAt)} className="muted">
                    {timeAgo(c.createdAt)}
                  </time>
                </p>
                <p className="comment-text">{c.text}</p>
              </div>
              {(c.author.id === me.id || post.author.id === me.id) && (
                <button type="button" className="button-text" onClick={() => removeComment(c.id)}>
                  Delete<span className="visually-hidden"> comment by {c.author.displayName}</span>
                </button>
              )}
            </li>
          ))}
        </ol>
        <form className="comment-form" onSubmit={submit}>
          <FormErrors errors={errors} />
          <label htmlFor="comment-text">Add a comment</label>
          <textarea id="comment-text" value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={500} />
          <button type="submit" className="button" disabled={busy || !text.trim()}>
            Comment
          </button>
        </form>
      </section>
    </div>
  )
}
