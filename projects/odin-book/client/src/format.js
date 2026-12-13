// "just now", "5m", "3h", "2d", then a date like "Dec 2"
export function timeAgo(iso) {
  const seconds = (Date.now() - new Date(iso)) / 1000
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`
  if (seconds < 7 * 86400) return `${Math.floor(seconds / 86400)}d`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// The full date and time, for the title of a timestamp
export function fullDate(iso) {
  return new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
}

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
