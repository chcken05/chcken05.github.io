import { Link } from 'react-router-dom'
import usePageTitle from '../usePageTitle'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <div className="page narrow">
      <h1>Wrong platform</h1>
      <p>There's no page at this address.</p>
      <p>
        <Link to="/">Back to the station</Link>
      </p>
    </div>
  )
}
