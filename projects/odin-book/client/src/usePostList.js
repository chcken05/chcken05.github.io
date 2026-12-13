import { useCallback, useEffect, useState } from 'react'

// Loads posts 10 at a time. load(before) must return { posts, hasMore }.
// It loads once; a page that shows someone else's posts remounts (see the route's key).
export default function usePostList(load) {
  const [posts, setPosts] = useState(null)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    load().then(
      (page) => {
        if (!current) return
        setPosts(page.posts)
        setHasMore(page.hasMore)
      },
      (err) => current && setError(err.message),
    )
    return () => {
      current = false
    }
  }, [load])

  const loadMore = useCallback(async () => {
    setLoadingMore(true)
    try {
      const page = await load(posts[posts.length - 1].id)
      setPosts((list) => [...list, ...page.posts])
      setHasMore(page.hasMore)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingMore(false)
    }
  }, [load, posts])

  const add = (post) => setPosts((list) => [post, ...(list || [])])
  const remove = (id) => setPosts((list) => list.filter((p) => p.id !== id))

  return { posts, hasMore, loadingMore, error, loadMore, add, remove }
}
