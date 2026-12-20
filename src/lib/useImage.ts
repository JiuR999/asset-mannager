import { useEffect, useState } from 'react'
import { useAuth } from '../store/auth'
import { picture } from './offline'

export function useImageUrl(path: string | null | undefined, space: string): string | null {
  const identity = useAuth(s => s.identity)
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    setUrl(null)
    if (!path || !identity) return
    let alive = true
    let objectUrl: string | undefined
    const load = () => {
      if (objectUrl) return
      picture(space, path, identity).then(blob => {
        if (!alive || objectUrl) return
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      }).catch(() => {})
    }
    load()
    window.addEventListener('online', load)
    return () => {
      alive = false
      window.removeEventListener('online', load)
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [identity, path, space])
  return url
}
