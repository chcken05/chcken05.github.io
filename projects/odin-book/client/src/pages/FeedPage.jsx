import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getFeed, getUsers } from '../api'
import Composer from '../components/Composer.jsx'
import PostList from '../components/PostList.jsx'
import UserRow from '../components/UserRow.jsx'
import usePageTitle from '../usePageTitle'
import usePostList from '../usePostList'

export default function FeedPage({ me }) {
  usePageTitle('Feed')
  const list = usePostList(getFeed)
  const [suggestions, setSuggestions] = useState([])

  // A few people you don't follow yet
  useEffect(() => {
    getUsers().then((users) => setSuggestions(users.filter((u) => u.followStatus === 'none').slice(0, 4)), () => {})
  }, [])

  return (
    <div className="page feed-layout">
      <div className="feed-main">
        <h1 className="visually-hidden">Your feed</h1>
        <Composer onPosted={list.add} />
        <PostList
          list={list}
          me={me}
          empty={
            <div className="empty">
              <p>Your feed is empty for now. Posts from you and the people you follow show up here.</p>
              <Link to="/people" className="button">
                Find people to follow
              </Link>
            </div>
          }
        />
      </div>
      {suggestions.length > 0 && (
        <aside className="feed-side" aria-labelledby="suggest-title">
          <h2 id="suggest-title">People you might know</h2>
          <ul className="user-list compact">
            {suggestions.map((u) => (
              <UserRow key={u.id} user={u} status={u.followStatus} />
            ))}
          </ul>
          <Link to="/people">See everyone</Link>
        </aside>
      )}
    </div>
  )
}
