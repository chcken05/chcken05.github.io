import { useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from './Avatar.jsx'
import FollowButton from './FollowButton.jsx'

// A person in a list: avatar, name, bio, and (if given a status) a follow button
export default function UserRow({ user, status, children }) {
  const [followStatus, setFollowStatus] = useState(status)
  return (
    <li className="user-row">
      <Avatar user={user} size={48} />
      <div className="user-row-text">
        <Link to={`/u/${user.username}`} className="user-row-name">
          {user.displayName}
        </Link>
        <span className="user-row-handle">@{user.username}</span>
        {user.bio && <p className="user-row-bio">{user.bio}</p>}
      </div>
      <div className="user-row-actions">
        {followStatus && <FollowButton user={user} status={followStatus} onChange={setFollowStatus} />}
        {children}
      </div>
    </li>
  )
}
