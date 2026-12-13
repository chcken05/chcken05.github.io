import { useEffect } from 'react'

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Lost at Central` : 'Lost at Central'
  }, [title])
}
