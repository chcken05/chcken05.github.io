import { Link } from 'react-router-dom'
import { usePageTitle } from '../usePageTitle.js'

function NotFound() {
  usePageTitle('Page not found')
  return (
    <div className="status">
      <h1 className="page-title">Page not found</h1>
      <p>That post doesn't exist, or it isn't published.</p>
      <Link to="/">← Back to all posts</Link>
    </div>
  )
}

export default NotFound
