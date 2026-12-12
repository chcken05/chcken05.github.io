import { useEffect } from 'react'

// Sets the browser tab's title, e.g. "Hello, world · Blog Dashboard"
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Blog Dashboard` : 'Blog Dashboard'
  }, [title])
}
