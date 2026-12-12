// "Ana Reyes" -> "AR", "ben" -> "B"
function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

// A colored circle with the user's initials (instead of a profile picture)
function Avatar({ user, size = 40 }) {
  return (
    <span
      className="avatar"
      style={{ background: user.avatarColor, width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {getInitials(user.displayName)}
    </span>
  )
}

export default Avatar
