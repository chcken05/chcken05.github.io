// "2026-12-13T02:54:43.000Z" -> "Dec 13, 2026"
export function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}
