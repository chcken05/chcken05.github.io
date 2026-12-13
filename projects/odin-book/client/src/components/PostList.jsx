import PostCard from './PostCard.jsx'

export default function PostList({ list, me, empty }) {
  const { posts, hasMore, loadingMore, error, loadMore, remove } = list
  if (error && !posts) return <p className="load-error">{error}</p>
  if (!posts) return <p className="loading">Loading posts…</p>
  if (posts.length === 0) return empty
  return (
    <>
      <ol className="post-list">
        {posts.map((post) => (
          <li key={post.id}>
            <PostCard post={post} me={me} onDeleted={remove} />
          </li>
        ))}
      </ol>
      {error && <p className="load-error">{error}</p>}
      {hasMore && (
        <button type="button" className="button-outline load-more" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? 'Loading…' : 'Show older posts'}
        </button>
      )}
    </>
  )
}
