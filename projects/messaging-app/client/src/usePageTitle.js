import { useEffect } from 'react'

// Sets the browser tab's title, e.g. "Ben Cruz · Chatterbox"
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Chatterbox` : 'Chatterbox'
  }, [title])
}
