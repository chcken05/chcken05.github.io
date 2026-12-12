import { useEffect, useState } from 'react'
import { getPosts, updatePost } from '../api.js'
import { formatDate } from '../formatDate.js'

const READER_URL = import.meta.env.VITE_READER_URL || 'http://localhost:5174'

function PostsPage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null) // the post whose button is working

  useEffect(() => {
    getPosts()
      .then(setPosts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function togglePublished(post) {
    setBusyId(post.id)
    setError('')
    try {
      const updated = await updatePost(post.id, {
        title: post.title,
        body: post.body,
        published: !post.published,
      })
      // Swap the changed post into the list (keep its comment count)
      setPosts(posts.map((p) => (p.id === post.id ? { ...p, ...updated } : p)))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <p className="status">Loading your posts…</p>

  const publishedCount = posts.filter((post) => post.published).length

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Your posts</h1>
          <p className="muted">
            {posts.length} {posts.length === 1 ? 'post' : 'posts'} · {publishedCount} published
          </p>
        </div>
      </div>

      {error && <p className="form-errors" role="alert">{error}</p>}
      {posts.length === 0 && !error && <p className="status">No posts yet.</p>}

      <ul className="post-list">
        {posts.map((post) => (
          <li key={post.id} className="post-row">
            <div className="post-row-main">
              <span className={post.published ? 'badge badge-published' : 'badge'}>
                {post.published ? 'Published' : 'Draft'}
              </span>
              <h2>{post.title}</h2>
              <p className="meta">
                {post.published ? `Published ${formatDate(post.publishedAt)}` : `Created ${formatDate(post.createdAt)}`}
                {' · '}
                {post._count.comments} {post._count.comments === 1 ? 'comment' : 'comments'}
              </p>
            </div>
            <div className="post-row-actions">
              {post.published && (
                <a href={`${READER_URL}/posts/${post.id}`} target="_blank" rel="noreferrer">
                  View on blog ↗
                </a>
              )}
              <button
                type="button"
                className="button-secondary"
                onClick={() => togglePublished(post)}
                disabled={busyId === post.id}
              >
                {post.published ? 'Unpublish' : 'Publish'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default PostsPage
