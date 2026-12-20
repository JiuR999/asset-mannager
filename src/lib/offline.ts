import type { Db, Identity } from '../types'
import { useAuth } from '../store/auth'
import { imageUrl } from './client'

export interface Snapshot {
  db: Db
  sha: string | null
  pending: boolean
  uploads: string[]
  previous?: { db: Db; uploads: string[] }
}

// A visitor name alone is not proof of a previous, successful sign-in.
export async function cacheKey(identity: Identity, space: string) {
  const scope = identity.mode === 'visitor' ? identity.token : identity.name
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(scope))
  return [identity.mode, Array.from(new Uint8Array(digest)).join('.'), space].join(':')
}

let connection: Promise<IDBDatabase> | undefined
async function storage() {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('yandou-offline', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('cache')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return connection
}

export async function read<T>(key: string): Promise<T | undefined> {
  const db = await storage()
  return new Promise((resolve, reject) => {
    const req = db.transaction('cache').objectStore('cache').get(key)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

// Resolve only once both the ledger and all new pictures are durable.
export async function write(key: string, snapshot?: Snapshot, pictures = new Map<string, Blob>()) {
  const db = await storage()
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction('cache', 'readwrite')
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(new Error('本机保存失败，请检查剩余空间'))
    const store = tx.objectStore('cache')
    if (snapshot) store.put(snapshot, key)
    for (const [path, blob] of pictures) store.put(blob, key + '/' + path)
  })
}

export function paths(db: Db) {
  return new Set([...db.assets.map(a => a.photo), db.profile?.avatar].filter((p): p is string => !!p))
}

export async function picture(space: string, path: string, identity: Identity) {
  const key = await cacheKey(identity, space)
  const cached = await read<Blob>(key + '/' + path)
  if (cached) return cached
  if (identity !== useAuth.getState().identity) throw new Error('账号已切换')
  const r = await fetch(imageUrl(path, space), {
    headers: { authorization: 'Bearer ' + identity.token },
    signal: AbortSignal.timeout(30000),
  })
  if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw new Error('缺少照片，请联网后重试：' + path)
  const blob = await r.blob()
  await write(key, undefined, new Map([[path, blob]]))
  return blob
}
