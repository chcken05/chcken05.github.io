import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPosts } from '../api.js'
import { formatDate } from '../formatDate.js'
import { usePageTitle } from '../usePageTitle.js'
import LoadError from '../components/LoadError.jsx'

// The first part of a post, for the list
function excerpt(text, maxLength = 180) {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trimEnd() + '…'
}

function PostList() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  usePageTitle('')

  useEffect(() => {
    getPosts()
      .then(setPosts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="status">Loading posts…</p>
  if (error) return <LoadError message={error} />
  if (posts.length === 0) return <p className="status">No posts yet. Check back soon.</p>

  return (
    <>
      <h1 className="page-title">Latest posts</h1>
      <ul className="post-list">
        {posts.map((post) => (
          <li key={post.id} className="post-card">
            <h2>
              <Link to={`/posts/${post.id}`}>{post.title}</Link>
            </h2>
            <p className="meta">
              {formatDate(post.publishedAt)} · {post._count.comments}{' '}
              {post._count.comments === 1 ? 'comment' : 'comments'}
            </p>
            <p>{excerpt(post.body)}</p>
          </li>
        ))}
      </ul>
    </>
  )
}

export default PostList
