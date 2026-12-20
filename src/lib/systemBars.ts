import { android } from './backup'

declare global {
  interface Window { setYandouInset?: (pixels: number) => void }
}

const root = document.documentElement
if (android) {
  window.setYandouInset = pixels => {
    root.style.setProperty('--status-height', Math.ceil(pixels / window.devicePixelRatio) + 'px')
    root.dataset.immersive = ''
  }
  window.addEventListener('pageshow', applySystemBars)
}

export function applySystemBars() {
  if (!android) return
  const bg = getComputedStyle(root).getPropertyValue('--bg').trim()
  const inset = window.prompt('system-bars', bg)
  if (inset && /^\d+$/.test(inset)) window.setYandouInset?.(Number(inset))
}
