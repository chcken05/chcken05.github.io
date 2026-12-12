import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deletePost, getPost, updatePost } from '../api.js'
import PostForm from '../components/PostForm.jsx'
import CommentItem from '../components/CommentItem.jsx'
import LoadError from '../components/LoadError.jsx'
import { usePageTitle } from '../usePageTitle.js'

function EditPostPage() {
  const { postId } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  usePageTitle(post ? `Edit: ${post.title}` : 'Edit post')

  useEffect(() => {
    getPost(postId)
      .then(setPost)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [postId])

  async function handleSave(values) {
    await updatePost(postId, values)
    navigate('/')
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${post.title}" and all its comments? This can't be undone.`)) return
    setDeleting(true)
    setError('')
    try {
      await deletePost(postId)
      navigate('/')
    } catch (err) {
      setError(err.message)
      setDeleting(false)
    }
  }

  function handleCommentUpdated(updated) {
    setPost({ ...post, comments: post.comments.map((c) => (c.id === updated.id ? updated : c)) })
  }

  function handleCommentDeleted(commentId) {
    setPost({ ...post, comments: post.comments.filter((c) => c.id !== commentId) })
  }

  if (loading) return <p className="status">Loading post…</p>
  if (!post) {
    if (error === 'Post not found') {
      return (
        <div className="status">
          <p role="alert">That post doesn't exist.</p>
          <Link to="/">← Back to your posts</Link>
        </div>
      )
    }
    return <LoadError message={error} />
  }

  return (
    <>
      <Link to="/" className="back-link">← Your posts</Link>
      <div className="page-head">
        <h1 className="page-title">Edit post</h1>
        <button type="button" className="button-danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Deleting…' : 'Delete post'}
        </button>
      </div>
      {error && <p className="form-errors" role="alert">{error}</p>}

      {/* key: start the form fresh if a different post loads */}
      <PostForm key={post.id} post={post} onSave={handleSave} saveLabel="Save changes" />

      <section className="comments" aria-labelledby="comments-heading">
        <h2 id="comments-heading">Comments ({post.comments.length})</h2>
        {post.comments.length === 0 && <p className="muted">No comments on this post yet.</p>}
        <ul className="comment-list">
          {post.comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onUpdated={handleCommentUpdated}
              onDeleted={handleCommentDeleted}
            />
          ))}
        </ul>
      </section>
    </>
  )
}

export default EditPostPage
