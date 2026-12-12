// Today: "3:45 PM". Earlier: "Dec 12, 3:45 PM".
export function formatTime(isoString) {
  const date = new Date(isoString)
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  if (date.toDateString() === new Date().toDateString()) return time
  return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${time}`
}
