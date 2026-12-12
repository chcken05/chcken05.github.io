import { useEffect } from 'react'

// Sets the browser tab's title, e.g. "Hello, world · The Blog"
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · The Blog` : 'The Blog'
  }, [title])
}
