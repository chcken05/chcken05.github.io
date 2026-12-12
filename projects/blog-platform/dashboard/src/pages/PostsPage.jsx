import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPosts, updatePost } from '../api.js'
import { formatDate } from '../formatDate.js'
import { usePageTitle } from '../usePageTitle.js'
import LoadError from '../components/LoadError.jsx'

const READER_URL = import.meta.env.VITE_READER_URL || 'http://localhost:5174'

function PostsPage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('') // the list couldn't load at all
  const [error, setError] = useState('') // a publish button failed
  usePageTitle('Your posts')
  const [busyId, setBusyId] = useState(null) // the post whose button is working

  useEffect(() => {
    getPosts()
      .then(setPosts)
      .catch((err) => setLoadError(err.message))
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
  if (loadError) return <LoadError message={loadError} />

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
        <Link to="/posts/new" className="button">+ New post</Link>
      </div>

      {error && <p className="form-errors" role="alert">{error}</p>}
      {posts.length === 0 && <p className="status">No posts yet. Write your first one!</p>}

      <ul className="post-list">
        {posts.map((post) => (
          <li key={post.id} className="post-row">
            <div className="post-row-main">
              <span className={post.published ? 'badge badge-published' : 'badge'}>
                {post.published ? 'Published' : 'Draft'}
              </span>
              <h2>
                <Link to={`/posts/${post.id}/edit`}>{post.title}</Link>
              </h2>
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
              <Link to={`/posts/${post.id}/edit`}>Edit</Link>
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
