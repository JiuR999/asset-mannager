import { create } from 'zustand'
import { api, ApiError } from '../lib/client'
import { blobToBase64, compressImage, imageFileName } from '../lib/image'
import { DEFAULT_CATEGORIES } from '../lib/icons'
import { useAuth } from './auth'
import { useAccounts } from './accounts'
import { cacheKey, paths, picture, read, write, type Snapshot } from '../lib/offline'
import { toast } from './toast'
import type { Asset, Category, Db, GuestUser, Identity } from '../types'

function emptyDb(): Db {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })),
    assets: [],
  }
}

/** 兼容旧数据：分类为空时填充默认分类 */
function ensureDefaults(db: Db): Db {
  if (db.categories?.length) return db
  return { ...db, categories: DEFAULT_CATEGORIES.map((c) => ({ ...c })) }
}

interface DataState {
  status: 'idle' | 'loading' | 'ready' | 'error'
  error: string | null
  /** 仓库是否已初始化 */
  repoReady: boolean
  /** 当前数据文件夹（空间）名 */
  space: string
  db: Db
  sha: string | null
  sync: 'synced' | 'saving' | 'error' | 'offline' | 'conflict'
  pending: boolean
  canUndo: boolean
  restore: (db: Db, pictures: Map<string, Blob>) => Promise<void>
  undo: () => Promise<void>
  load: (space?: string) => Promise<void>
  retrySync: () => Promise<void>
  initRepo: () => Promise<void>
  listSpaces: () => Promise<string[]>
  listUsers: () => Promise<{ repo: GuestUser[]; env: { name: string; code: string }[] }>
  saveUsers: (users: GuestUser[]) => Promise<void>
  saveAsset: (
    input: Partial<Asset> & {
      name: string
      price: number
      purchaseDate: string
      photoFile?: File | null
    },
  ) => Promise<Asset>
  removeAsset: (id: string) => Promise<void>
  upsertCategory: (c: Category) => Promise<void>
  removeCategory: (id: string) => Promise<void>
  /** 更新当前登录账号的头像指针（null = 移除），并同步本机账号缓存 */
  saveProfile: (avatar: Blob | null) => Promise<void>
  reset: () => void
}

async function persistDb(db: Db, sha: string | null, space: string): Promise<{ sha: string | null; db: Db }> {
  const payload: Db = { ...db, updatedAt: new Date().toISOString() }
  const res = await api<{ sha: string | null; data: Db }>(`/api/data?user=${encodeURIComponent(space)}`, {
    method: 'PUT',
    json: { data: payload, sha },
  })
  return { sha: res.sha, db: ensureDefaults(res.data) }
}

type Session = { key: string; identity: Identity; space: string; snapshot?: Snapshot; running?: Promise<void> }
let current: Session | undefined
let generation = 0
let writes = Promise.resolve()
function serialized<T>(job: () => Promise<T>) {
  const result = writes.then(job)
  writes = result.then(() => {}, () => {})
  return result
}

function active(s: Session) {
  return current === s && s.identity === useAuth.getState().identity
}

function session() {
  if (!current || !active(current) || !current.snapshot) throw new Error('请先加载账本')
  return current
}

async function publish(s: Session, snap: Snapshot, pictures?: Map<string, Blob>) {
  if (!active(s)) throw new Error('空间已切换')
  await write(s.key, snap, pictures)
  if (!active(s)) return
  s.snapshot = snap
  useData.setState({
    db: snap.db, sha: snap.sha, status: 'ready', repoReady: true,
    sync: navigator.onLine ? (snap.pending ? 'saving' : 'synced') : 'offline',
    pending: snap.pending, canUndo: !!snap.previous, error: null,
  })
  if (s.identity.name === s.space) useAccounts.getState().setAvatar(s.space, snap.db.profile?.avatar ?? null)
}

async function change(s: Session, edit: (db: Db) => Db, pictures = new Map<string, Blob>(), restore = false) {
  await serialized(async () => {
    const old = s.snapshot!
    const db = { ...edit(old.db), updatedAt: new Date().toISOString() }
    const refs = paths(db)
    const uploads = [...new Set([...old.uploads, ...pictures.keys()])].filter(p => refs.has(p))
    await publish(s, {
      ...old, db, uploads, pending: true,
      previous: restore ? { db: old.db, uploads: old.uploads } : old.previous,
    }, pictures)
  })
  void sync(s)
}

async function runSync(s: Session, manual: boolean) {
  if (!active(s)) return
  const url = '/api/data?user=' + encodeURIComponent(s.space)
  try {
    if (!navigator.onLine) throw new TypeError('网络不可用')
    useData.setState({ sync: 'saving' })
    const remote = await api<{ repo: boolean; sha: string | null; data: Db | null }>(url)
    if (!active(s)) return
    if (!remote.repo) {
      if (s.snapshot) throw new Error('云端仓库不可用，已保留本机数据')
      useData.setState({ status: 'ready', repoReady: false })
      return
    }
    if ((!remote.data && remote.sha) || (remote.data && (remote.data.version !== 1 ||
        !Array.isArray(remote.data.assets) || !Array.isArray(remote.data.categories)))) {
      throw new Error('云端账本无法解析，已暂停同步')
    }
    let sha = remote.sha
    await serialized(async () => {
      if (!active(s) || s.snapshot?.pending) return
      if (s.snapshot && remote.data && sha && s.snapshot.sha === sha) {
        useData.setState({ sync: 'synced', error: null })
        return
      }
      if (s.snapshot && !remote.data) throw new Error('云端账本为空，已保留本机数据')
      await publish(s, { ...s.snapshot, db: remote.data ? ensureDefaults(remote.data) : emptyDb(),
        sha, uploads: [], pending: !remote.data })
    })
    if (!active(s) || !s.snapshot) return
    if (s.snapshot.pending && sha !== s.snapshot.sha) {
      if (!manual) {
        useData.setState({ sync: 'conflict' })
        return
      }
      if (!confirm('云端也有更新。确定用本机账本覆盖云端？取消后可选择加载云端版本。')) {
        if (remote.data && confirm('改用云端版本？本机版将保存为可撤销的快照。')) {
          await serialized(() => publish(s, { db: ensureDefaults(remote.data!), sha, uploads: [], pending: false,
            previous: { db: s.snapshot!.db, uploads: s.snapshot!.uploads } }))
        } else useData.setState({ sync: 'conflict' })
        return
      }
    }
    // Edits made during a request remain pending and use the acknowledged SHA.
    while (active(s) && s.snapshot.pending) {
      const sent = s.snapshot
      for (const path of sent.uploads) {
        const blob = await read<Blob>(s.key + '/' + path)
        if (!blob) throw new Error('找不到待上传图片')
        const content = await blobToBase64(blob)
        if (!active(s)) return
        await api('/api/image?user=' + encodeURIComponent(s.space), {
          method: 'POST', json: { name: path.slice(7), content },
        })
      }
      if (!active(s)) return
      const result = await persistDb(sent.db, sha, s.space)
      sha = result.sha
      await serialized(async () => {
        if (!active(s)) return
        const latest = s.snapshot!
        await publish(s, latest === sent
          ? { ...sent, sha, db: result.db, uploads: [], pending: false }
          : { ...latest, sha, uploads: latest.uploads.filter(p => !sent.uploads.includes(p)) })
      })
    }
    if (!active(s)) return
    const snapshot = s.snapshot
    void (async () => {
      for (const path of paths(snapshot.db)) {
        if (!active(s) || !navigator.onLine || s.snapshot !== snapshot) break
        await picture(s.space, path, s.identity).catch(() => {})
      }
    })()
  } catch (e) {
    if (!active(s)) return
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
      useData.getState().reset()
      useAccounts.getState().remove(s.identity.name)
      useAuth.getState().logout()
      toast('登录已失效，请重新登录', 'error')
      return
    }
    const offline = !navigator.onLine || e instanceof TypeError || (e instanceof DOMException && e.name === 'TimeoutError')
    useData.setState({ status: s.snapshot ? 'ready' : 'error', sync: offline ? 'offline' : 'error',
      error: offline ? '没有网络，请联网完成首次加载' : e instanceof Error ? e.message : '同步失败' })
  }
}

function sync(s: Session, manual = false) {
  s.running ??= runSync(s, manual).finally(() => { s.running = undefined })
  return s.running
}

export const useData = create<DataState>((set, get) => ({
  status: 'idle', error: null, repoReady: true, space: '', db: emptyDb(), sha: null,
  sync: 'synced', pending: false, canUndo: false,

  load: async (space) => {
    const name = space ?? get().space
    const identity = useAuth.getState().identity
    if (!name || !identity) return
    const id = ++generation
    current = undefined
    set({ status: 'loading', space: name, error: null, pending: false, canUndo: false })
    try {
      const key = await cacheKey(identity, name)
      await writes
      const snapshot = await read<Snapshot>(key)
      if (generation !== id || identity !== useAuth.getState().identity) return
      const s = current = { key, identity, space: name, snapshot }
      if (snapshot) {
        set({ status: 'ready', repoReady: true, db: snapshot.db, sha: snapshot.sha,
          pending: snapshot.pending, canUndo: !!snapshot.previous, sync: 'offline' })
        if (name === identity.name) useAccounts.getState().setAvatar(name, snapshot.db.profile?.avatar ?? null)
      }
      await sync(s)
    } catch {
      if (generation === id) set({ status: 'error', error: '无法读取本机存储，请检查可用空间' })
    }
  },
  retrySync: async () => { if (current) await sync(current, true) },
  restore: async (db, pictures) => change(session(), () => db, pictures, true),
  undo: async () => {
    const s = session()
    await serialized(async () => {
      const old = s.snapshot!
      if (!old.previous) throw new Error('没有可恢复的快照')
      await publish(s, { ...old.previous, sha: old.sha, pending: true })
    })
    void sync(s)
  },
  initRepo: async () => {
    const { space } = get()
    await api('/api/init', { method: 'POST', json: { user: space } })
    await get().load(space)
  },

  listSpaces: () => api<{ spaces: string[] }>('/api/spaces').then((r) => r.spaces),

  listUsers: () =>
    api<{ repo: GuestUser[]; env: { name: string; code: string }[] }>('/api/users'),

  saveUsers: (users) => api('/api/users', { method: 'PUT', json: { users } }),

  saveAsset: async (input) => {
    const s = session()
    const pictures = new Map<string, Blob>()
    let photo = input.photo ?? null
    if (input.photoFile) {
      const blob = await compressImage(input.photoFile)
      photo = 'images/' + await imageFileName(blob)
      pictures.set(photo, blob)
    }
    const now = new Date().toISOString()
    const db = s.snapshot!.db
    const existing = input.id ? db.assets.find((a) => a.id === input.id) : undefined
    const asset: Asset = {
      id: existing?.id ?? crypto.randomUUID(),
      name: input.name,
      categoryId: input.categoryId ?? null,
      icon: input.icon ?? null,
      photo,
      price: input.price,
      purchaseDate: input.purchaseDate,
      note: input.note ?? '',
      retiredAt: input.retiredAt === undefined ? existing?.retiredAt ?? null : input.retiredAt,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }

    await change(s, db => ({ ...db, assets: existing
      ? db.assets.map(a => a.id === asset.id ? asset : a) : [asset, ...db.assets] }), pictures)
    return asset
  },
  removeAsset: id => change(session(), db => ({ ...db, assets: db.assets.filter(a => a.id !== id) })),
  upsertCategory: c => change(session(), db => ({ ...db, categories: db.categories.some(x => x.id === c.id)
    ? db.categories.map(x => x.id === c.id ? c : x) : [...db.categories, c] })),
  removeCategory: id => change(session(), db => {
    if (db.assets.some(a => a.categoryId === id)) throw new Error('该分类下仍有资产，无法删除')
    return { ...db, categories: db.categories.filter(c => c.id !== id) }
  }),
  saveProfile: async avatar => {
    const s = session()
    const path = avatar ? 'images/' + await imageFileName(avatar) : null
    if (s.space !== s.identity.name) {
      // Editing the owner's profile while viewing another ledger must not change that ledger.
      const owner = s.identity.name
      const key = await cacheKey(s.identity, owner)
      const own = await read<Snapshot>(key)
      if (!own || own.pending || !navigator.onLine) throw new Error('请切回自己的空间修改头像')
      if (avatar && path) {
        const content = await blobToBase64(avatar)
        if (!active(s)) return
        await api('/api/image?user=' + encodeURIComponent(owner), {
          method: 'POST', json: { name: path.slice(7), content },
        })
      }
      if (!active(s)) return
      const result = await persistDb({ ...own.db, profile: { avatar: path } }, own.sha, owner)
      if (!active(s)) return
      await write(key, { ...own, ...result }, avatar && path ? new Map([[path, avatar]]) : undefined)
      useAccounts.getState().setAvatar(owner, path)
      return
    }
    await change(s, db => ({ ...db, profile: { ...db.profile, avatar: path } }),
      avatar && path ? new Map([[path, avatar]]) : undefined)
  },
  reset: () => {
    generation++
    current = undefined
    set({ status: 'idle', error: null, repoReady: true, space: '', db: emptyDb(), sha: null,
      sync: 'synced', pending: false, canUndo: false })
  },
}))

window.addEventListener('offline', () => {
  if (current?.snapshot) useData.setState({ sync: 'offline' })
})
function reconnect() {
  if (current && active(current) && navigator.onLine && !document.hidden) void sync(current)
}
window.addEventListener('online', reconnect)
document.addEventListener('visibilitychange', reconnect)
window.setInterval(() => {
  if (['offline', 'error'].includes(useData.getState().sync)) reconnect()
}, 60000)
