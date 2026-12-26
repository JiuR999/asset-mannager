import { android } from './backup'

declare const __APP_VERSION__: string

const VERSION_KEY = 'yandou-app-version'
export interface RemoteUpdateManifest {
  version: string
  notes?: string[]
  apkUrl?: string
}

export async function checkRemoteUpdate(current = appVersion()): Promise<RemoteUpdateManifest | null> {
  try {
    const response = await fetch(`/update.json?v=${encodeURIComponent(current)}`, { cache: 'no-store' })
    if (!response.ok) return null
    const remote = (await response.json()) as RemoteUpdateManifest
    if (!remote.version || compareVersions(remote.version, current) <= 0) return null
    return remote
  } catch {
    return null
  }
}

function compareVersions(a: string, b: string) {
  const left = a.split('.').map(Number)
  const right = b.split('.').map(Number)
  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0)
    if (diff) return diff
  }
  return 0
}

/** 按版本号填写更新内容。发布新版本时只需增加一个键即可。 */
export const UPDATE_NOTES_BY_VERSION: Record<string, string[]> = {
  // '0.4.0': ['新增可爱字体预览', '优化电子纸 Pro 主题'],
}

export function updateNotesFor(version: string) {
  return UPDATE_NOTES_BY_VERSION[version] ?? []
}

export function appVersion() {
  return __APP_VERSION__
}

/**
 * Remembers the version bundled in this device. This works for APK/static builds
 * without a version API or a server-side dependency.
 */
export function consumeLocalVersionChange() {
  const current = appVersion()
  const previous = localStorage.getItem(VERSION_KEY)
  localStorage.setItem(VERSION_KEY, current)
  return previous && previous !== current ? { previous, current } : null
}

export function registerUpdateWatcher(onUpdate: (version: string) => void) {
  if (!('serviceWorker' in navigator)) return () => undefined
  if (android) {
    // APK 自带静态资源。清理旧安装的网页更新脚本，保留账号、离线账本和照片。
    navigator.serviceWorker.getRegistration('/').then(registration => {
      const worker = registration?.active ?? registration?.waiting ?? registration?.installing
      if (worker && new URL(worker.scriptURL).pathname === '/sw.js') return registration?.unregister()
    }).catch(() => undefined)
    return () => undefined
  }

  let disposed = false
  let registration: ServiceWorkerRegistration | undefined
  const check = () => registration?.update().catch(() => undefined)
  const onMessage = (event: MessageEvent) => {
    if (event.data?.type === 'APP_UPDATE_READY' && !disposed) onUpdate(appVersion())
  }
  navigator.serviceWorker.addEventListener('message', onMessage)

  navigator.serviceWorker.register(`/sw.js?v=${encodeURIComponent(appVersion())}`).then((next) => {
    registration = next
    // Ask the browser to revalidate the worker when the app returns to foreground.
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    check()
  }).catch(() => undefined)

  return () => {
    disposed = true
    navigator.serviceWorker.removeEventListener('message', onMessage)
    document.removeEventListener('visibilitychange', check)
    window.removeEventListener('focus', check)
  }
}
