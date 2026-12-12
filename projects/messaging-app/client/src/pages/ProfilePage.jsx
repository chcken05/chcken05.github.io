import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getUser } from '../api.js'
import { usePageTitle } from '../usePageTitle.js'
import Avatar from '../components/Avatar.jsx'

function formatJoined(isoString) {
  return new Date(isoString).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// Anyone's profile. On your own profile there's an "Edit profile" button instead of "Message".
function Profile({ user, username }) {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  usePageTitle(profile?.displayName || 'Profile')

  useEffect(() => {
    getUser(username)
      .then(setProfile)
      .catch((err) => setError(err.message))
  }, [username])

  if (error) {
    return (
      <div className="empty-state">
        <p role="alert">{error === 'User not found' ? 'That user doesn’t exist.' : error}</p>
        <Link to="/">← Back to chats</Link>
      </div>
    )
  }
  if (!profile) return <p className="empty-state muted">Loading profile…</p>

  const isMe = profile.id === user.id

  return (
    <div className="page">
      <div className="profile-card">
        <Avatar user={profile} size={96} />
        <h1>{profile.displayName}</h1>
        <p className="muted">@{profile.username} · Joined {formatJoined(profile.createdAt)}</p>
        <p className={profile.bio ? 'profile-bio' : 'profile-bio muted'}>
          {profile.bio || (isMe ? 'You haven’t written a bio yet.' : 'No bio yet.')}
        </p>
        {isMe ? (
          <Link to="/settings/profile" className="button">Edit profile</Link>
        ) : (
          <Link to={`/chats/${profile.username}`} className="button">Message</Link>
        )}
      </div>
    </div>
  )
}

// key={username}: going to another person's profile starts fresh
function ProfilePage({ user }) {
  const { username } = useParams()
  return <Profile key={username} user={user} username={username} />
}

export default ProfilePage
