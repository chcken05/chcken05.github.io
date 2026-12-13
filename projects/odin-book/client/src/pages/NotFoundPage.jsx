import { Link } from 'react-router-dom'
import usePageTitle from '../usePageTitle'

export default function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <div className="page narrow">
      <h1>This page fell out of the zine</h1>
      <p>There's nothing at this address.</p>
      <Link to="/">Go to your feed</Link>
    </div>
  )
}
