import { useLayoutEffect, useRef, useState } from 'react'
import { useTheme } from '../store/theme'
import { PuppyPawIcon } from './PuppyMascot'

export interface TabOption<T extends string> {
  key: T
  label: string
}

/**
 * 物理弹簧分段滑块（Linear / iOS 风格）
 * 电子纸 Pro 下保留 .paper-tabs 书写线样式，不渲染背景胶囊
 */
export default function SlidingTabs<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: {
  options: readonly TabOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}) {
  const theme = useTheme((s) => s.theme)
  const motionEnhanced = useTheme((s) => s.motionEnhanced)
  const isPaperPro = theme === 'epaper-pro'
  const isPuppy = theme === 'puppy'
  const animated = motionEnhanced && theme !== 'epaper' && !isPaperPro

  const containerRef = useRef<HTMLDivElement>(null)
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null)

  const activeIdx = Math.max(0, options.findIndex((o) => o.key === value))

  useLayoutEffect(() => {
    const measure = () => {
      const wrap = containerRef.current
      const btn = btnRefs.current[activeIdx]
      if (!wrap || !btn || btn.offsetWidth === 0) return
      const wr = wrap.getBoundingClientRect()
      const br = btn.getBoundingClientRect()
      setPill({ left: br.left - wr.left, width: br.width })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (containerRef.current) ro.observe(containerRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [activeIdx, options.length])

  return (
    <div
      ref={containerRef}
      className={`paper-tabs relative flex gap-1 rounded-xl bg-surface-2 p-1 text-sm ${className}`}
    >
      {!isPaperPro && pill && (
        <span
          aria-hidden
          className={`tab-indicator pointer-events-none absolute bottom-1 top-1 rounded-lg bg-surface shadow-sm ${
            animated ? 'transition-[transform,width] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]' : ''
          }`}
          style={{
            width: pill.width,
            transform: `translate3d(${pill.left - 4}px, 0, 0)`,
          }}
        />
      )}

      {options.map((opt, idx) => {
        const active = opt.key === value
        return (
          <button
            key={opt.key}
            ref={(el) => {
              btnRefs.current[idx] = el
            }}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.key)}
            className={`relative z-10 flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
              active ? (isPaperPro ? 'bg-surface font-medium shadow-sm' : 'font-medium text-ink') : 'text-ink-soft'
            }`}
          >
            {isPuppy && active && <PuppyPawIcon className="size-4 -rotate-12" />}
            <span>{opt.label}</span>
          </button>
        )
      })}
    </div>
  )
}
