import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { acceptRequest, getProfile, getUserPosts } from '../api'
import { plural } from '../format'
import Avatar from '../components/Avatar.jsx'
import FollowButton from '../components/FollowButton.jsx'
import PostList from '../components/PostList.jsx'
import usePageTitle from '../usePageTitle'
import usePostList from '../usePostList'

// A new ProfilePage for each username, so nothing from the last profile is left over
export default function ProfileRoute({ me }) {
  const { username } = useParams()
  return <ProfilePage key={username} username={username} me={me} />
}

function ProfilePage({ username, me }) {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  usePageTitle(profile?.displayName || 'Profile')

  const load = useCallback((before) => getUserPosts(username, before), [username])
  const list = usePostList(load)

  const reload = useCallback(() => getProfile(username).then(setProfile, (err) => setError(err.message)), [username])
  useEffect(() => {
    reload()
  }, [reload])

  if (error) {
    return (
      <div className="page narrow">
        <h1>Nobody here</h1>
        <p>There's no one called @{username}.</p>
        <Link to="/people">Find people</Link>
      </div>
    )
  }
  if (!profile) return <p className="page loading">Loading…</p>

  const isMe = profile.followStatus === 'self'
  return (
    <div className="page narrow">
      <header className="profile">
        <Avatar user={profile} size={96} />
        <div className="profile-text">
          <h1>{profile.displayName}</h1>
          <p className="profile-handle">@{profile.username}</p>
          {profile.bio && <p className="profile-bio">{profile.bio}</p>}
          <ul className="profile-counts">
            <li>{plural(profile.counts.posts, 'post')}</li>
            <li>
              <Link to={`/u/${profile.username}/followers`}>{plural(profile.counts.followers, 'follower')}</Link>
            </li>
            <li>
              <Link to={`/u/${profile.username}/following`}>{profile.counts.following} following</Link>
            </li>
          </ul>
          <div className="profile-actions">
            {isMe ? (
              !me.isGuest && (
                <Link to="/settings" className="button-outline">
                  Edit profile
                </Link>
              )
            ) : (
              <FollowButton user={profile} status={profile.followStatus} onChange={() => reload()} />
            )}
            {profile.followsYou === 'following' && <span className="tag">Follows you</span>}
          </div>
          {profile.followsYou === 'requested' && (
            <p className="profile-request">
              {profile.displayName} asked to follow you.{' '}
              <button
                type="button"
                className="button"
                onClick={() => acceptRequest(profile.username).then(reload, (err) => setError(err.message))}
              >
                Accept
              </button>
            </p>
          )}
        </div>
      </header>

      <h2 className="section-title">Posts</h2>
      <PostList
        list={list}
        me={me}
        empty={<p className="muted">{isMe ? "You haven't posted yet." : `${profile.displayName} hasn't posted yet.`}</p>}
      />
    </div>
  )
}
