import type { Db, Identity } from '../types'
import { paths, picture } from './offline'
import { blobToBase64, imageFileName } from './image'
import { todayStr } from './cost'

export const android = navigator.userAgent.includes('YandouAndroid/')
const limit = 64 * 1024 * 1024
const invalid = () => { throw new Error('备份格式不正确或文件已损坏') }
const text = (v: unknown): string => typeof v === 'string' ? v : invalid()
const required = (v: unknown) => text(v).trim() ? text(v) : invalid()
const optional = (v: unknown) => v == null ? null : text(v)
function date(v: unknown) {
  const str = text(v)
  if (!/^\d{4}-\d\d-\d\d$/.test(str) || !Number.isFinite(Date.parse(str)) ||
      new Date(str).toISOString().slice(0, 10) !== str) invalid()
  return str
}

function validate(raw: Db): Db {
  if (raw?.version !== 1 || !Array.isArray(raw.assets) || !Array.isArray(raw.categories)) invalid()
  const categories = raw.categories.map(c => ({ id: required(c.id), name: required(c.name), icon: required(c.icon) }))
  const ids = new Set(categories.map(c => c.id))
  const assets = raw.assets.map(a => {
    if (!Number.isFinite(a.price) || a.price < 0 || (a.categoryId != null && !ids.has(a.categoryId))) invalid()
    return {
      id: required(a.id), name: required(a.name), price: a.price, categoryId: optional(a.categoryId),
      purchaseDate: date(a.purchaseDate), retiredAt: a.retiredAt == null ? null : date(a.retiredAt),
      note: text(a.note ?? ''), icon: optional(a.icon), photo: optional(a.photo),
      createdAt: required(a.createdAt), updatedAt: required(a.updatedAt),
    }
  })
  if (ids.size !== categories.length || new Set(assets.map(a => a.id)).size !== assets.length) invalid()
  const db: Db = { version: 1, assets, categories, updatedAt: required(raw.updatedAt),
    profile: { avatar: optional(raw.profile?.avatar) } }
  if (JSON.stringify(db).length > 1_999_900) throw new Error('账本超过云端容量限制')
  for (const path of paths(db)) if (!/^images\/img_[a-f0-9]{12}\.(webp|jpg)$/.test(path)) invalid()
  return db
}

export async function decodeBackup(file: File) {
  if (file.size > limit) throw new Error('备份超过 64 MB')
  const raw = JSON.parse(await file.text())
  const full = raw?.format === 'yandou-1'
  const db = validate(full ? raw.db : raw)
  const pictures = new Map<string, Blob>()
  if (full) {
    for (const path of paths(db)) {
      const encoded = required(raw.images?.[path])
      if (encoded.length > 3_000_000) invalid()
      const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0))
      const blob = new Blob([bytes], { type: path.endsWith('.webp') ? 'image/webp' : 'image/jpeg' })
      if ('images/' + await imageFileName(blob) !== path) invalid()
      pictures.set(path, blob)
    }
  }
  return { db, pictures, source: full ? required(raw.space) : '旧版备份（仅图片路径）' }
}

export async function exportBackup(db: Db, space: string, identity: Identity, progress: (s: string) => void) {
  const images: Record<string, string> = {}
  const refs = paths(db)
  let size = 0
  for (const path of refs) {
    progress('正在备份图片 ' + (Object.keys(images).length + 1) + ' / ' + refs.size)
    images[path] = await blobToBase64(await picture(space, path, identity))
    size += images[path].length
    if (size > limit) throw new Error('备份超过 64 MB')
  }
  const json = JSON.stringify({ format: 'yandou-1', space, db, images })
  const blob = new Blob([json], { type: 'application/json' })
  if (blob.size > limit) throw new Error('备份超过 64 MB')
  const filename = 'assets-' + space + '-' + todayStr() + '.json'
  if (android) {
    for (let i = 0; i < json.length; i += 65536) {
      if (window.prompt(i ? 'backup-more' : 'backup-start', json.slice(i, i + 65536)) !== 'ok')
        throw new Error('无法导出备份')
    }
    window.prompt('export-json:' + filename, '')
    return
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}
