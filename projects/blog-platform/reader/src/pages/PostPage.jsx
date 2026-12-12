import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getPost } from '../api.js'
import { formatDate } from '../formatDate.js'
import { usePageTitle } from '../usePageTitle.js'
import LoadError from '../components/LoadError.jsx'
import CommentForm from '../components/CommentForm.jsx'
import NotFound from './NotFound.jsx'

function PostPage() {
  const { postId } = useParams()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  usePageTitle(post?.title)

  useEffect(() => {
    getPost(postId)
      .then(setPost)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [postId])

  // Show a new comment right away, without loading the whole post again
  function handleCommentAdded(comment) {
    setPost({ ...post, comments: [...post.comments, comment] })
  }

  if (loading) return <p className="status">Loading post…</p>
  if (error?.status === 404) return <NotFound />
  if (error) return <LoadError message={error.message} />

  return (
    <article>
      <Link to="/" className="back-link">← All posts</Link>
      <h1 className="page-title">{post.title}</h1>
      <p className="meta">
        By {post.author.username} · {formatDate(post.publishedAt)}
      </p>
      <div className="post-body">
        {/* A blank line in the text starts a new paragraph */}
        {post.body.split(/\n\s*\n/).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>

      <section className="comments" aria-labelledby="comments-heading">
        <h2 id="comments-heading">
          Comments ({post.comments.length})
        </h2>
        {post.comments.length === 0 && <p className="muted">No comments yet. Be the first!</p>}
        <ul className="comment-list">
          {post.comments.map((comment) => (
            <li key={comment.id} className="comment">
              <p className="meta">
                <strong>{comment.name}</strong> · {formatDate(comment.createdAt)}
              </p>
              <p className="comment-body">{comment.body}</p>
            </li>
          ))}
        </ul>
        <CommentForm postId={post.id} onCommentAdded={handleCommentAdded} />
      </section>
    </article>
  )
}

export default PostPage
