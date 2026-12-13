import { useState } from 'react'
import { Link } from 'react-router-dom'
import { API_URL, deletePost, likePost } from '../api'
import { fullDate, plural, timeAgo } from '../format'
import Avatar from './Avatar.jsx'

function Heart({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"
        fill={filled ? 'var(--pink)' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// One post, as it looks in the feed, on a profile and on its own page
export default function PostCard({ post, me, onDeleted, onOpenPage = true }) {
  const [liked, setLiked] = useState(post.likedByMe)
  const [likeCount, setLikeCount] = useState(post.likeCount)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function toggleLike() {
    const next = !liked
    // Show it straight away; put it back if the server says no
    setLiked(next)
    setLikeCount((n) => n + (next ? 1 : -1))
    setError('')
    try {
      const result = await likePost(post.id, next)
      setLikeCount(result.likeCount)
    } catch (err) {
      setLiked(!next)
      setLikeCount((n) => n + (next ? -1 : 1))
      setError(err.message)
    }
  }

  async function remove() {
    if (!window.confirm('Delete this post? Its likes and comments go with it.')) return
    setBusy(true)
    try {
      await deletePost(post.id)
      onDeleted?.(post.id)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  const author = post.author
  return (
    <article className="post" aria-labelledby={`post-${post.id}-by`}>
      <header className="post-head">
        <Link to={`/u/${author.username}`} className="post-avatar" tabIndex={-1} aria-hidden="true">
          <Avatar user={author} />
        </Link>
        <div className="post-who">
          <Link to={`/u/${author.username}`} className="post-name" id={`post-${post.id}-by`}>
            {author.displayName}
          </Link>
          <span className="post-meta">
            @{author.username}
            {' · '}
            <Link to={`/posts/${post.id}`} className="post-time" title={fullDate(post.createdAt)}>
              <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
            </Link>
          </span>
        </div>
        {me.id === author.id && (
          <button type="button" className="button-text post-delete" onClick={remove} disabled={busy}>
            Delete
          </button>
        )}
      </header>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.imageUrl && (
        <figure className="post-photo">
          <img src={API_URL + post.imageUrl} alt={`Photo posted by ${author.displayName}`} loading="lazy" />
        </figure>
      )}

      <footer className="post-actions">
        <button
          type="button"
          className={liked ? 'like liked' : 'like'}
          onClick={toggleLike}
          aria-pressed={liked}
          aria-label={liked ? `Unlike. ${plural(likeCount, 'like')}` : `Like. ${plural(likeCount, 'like')}`}
        >
          <Heart filled={liked} />
          <span>{likeCount}</span>
        </button>
        {onOpenPage ? (
          <Link to={`/posts/${post.id}`} className="post-comments">
            {post.commentCount === 0 ? 'Comment' : plural(post.commentCount, 'comment')}
          </Link>
        ) : (
          <span className="post-comments-count">{plural(post.commentCount, 'comment')}</span>
        )}
        {error && <span className="small-error">{error}</span>}
      </footer>
    </article>
  )
}
