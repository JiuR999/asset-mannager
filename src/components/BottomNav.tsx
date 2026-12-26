import { Component, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ChartPie, House, Plus, Settings, type LucideIcon } from 'lucide-react'
import { LiquidGlassNav } from 'webgl-liquid-glass'
import { Animal } from './Postcard'
import { useUi } from '../store/ui'
import { useTheme } from '../store/theme'
import {
  PuppyButtonPeek,
  PuppyNavHome,
  PuppyNavSettings,
  PuppyNavStats,
} from './PuppyMascot'

const tabs = [
  { to: '/', label: '首页', icon: House },
  { to: '/stats', label: '统计', icon: ChartPie },
  { to: '/settings', label: '设置', icon: Settings },
] as { to: string; label: string; icon: LucideIcon }[]

export default function BottomNav() {
  const openForm = useUi((s) => s.openForm)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const navStyle = useTheme((s) => s.navStyle)
  const theme = useTheme((s) => s.theme)
  const isPuppy = theme === 'puppy'

  const activeIndex = tabs.findIndex((t) =>
    t.to === '/' ? pathname === '/' : pathname.startsWith(t.to),
  )
  const activeTo = tabs[activeIndex]?.to ?? '/'

  // 详情页/设置页沿用旧布局不显示导航；用 display 隐藏而非卸载，避免 WebGL 上下文反复重建
  const hidden = pathname.startsWith('/asset/') || pathname === '/settings'

  return (
    <div className="asset-dock" style={{ display: hidden ? 'none' : 'contents' }}>
      {isPuppy && <div className="puppy-nav-shade" aria-hidden />}
      {theme === 'post' && <div className="post-nav-shade" aria-hidden />}
      {navStyle === 'webgl' ? (
        <WebGLErrorBoundary fallback={<CssNav navigate={navigate} activeIndex={activeIndex} isPuppy={isPuppy} />}>
          <WebGLNav navigate={navigate} activeTo={activeTo} isPuppy={isPuppy} />
        </WebGLErrorBoundary>
      ) : (
        <CssNav navigate={navigate} activeIndex={activeIndex} isPuppy={isPuppy} />
      )}

      <button
        onClick={() => {
          openForm(null)
          navigate('/')
        }}
        aria-label="添加资产"
        className={`group puppy-btn-shadow fixed bottom-[calc(env(safe-area-inset-bottom)+1.25rem)] dock-add z-40 flex items-center justify-center rounded-full bg-gradient-to-br from-hero-from to-hero-to text-white shadow-lg shadow-black/20 transition hover:scale-105 active:scale-95 ${
          isPuppy ? 'puppy-add' : ''
        }`}
      >
        {isPuppy && <PuppyButtonPeek className="absolute -top-6" />}
        <Plus size={26} strokeWidth={2.5} className="transition-transform group-hover:rotate-90" />
      </button>
    </div>
  )
}

class WebGLErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function renderTabIcon(to: string, Fallback: LucideIcon, active: boolean, isPuppy: boolean) {
  if (!isPuppy) return <NavIcon to={to} icon={Fallback} active={active} />
  if (to === '/') return <PuppyNavHome active={active} />
  if (to === '/stats') return <PuppyNavStats active={active} />
  return <PuppyNavSettings active={active} />
}

function NavIcon({ to, icon: Icon, active }: { to: string; icon: LucideIcon; active: boolean }) {
  const post = useTheme(s => s.theme === 'post')
  if (!post) return <Icon size={20} strokeWidth={active ? 2.4 : 2} />
  return <Animal index={to === '/' ? 0 : to === '/stats' ? 1 : 2} className="size-8" />
}

function WebGLNav({
  navigate,
  activeTo,
  isPuppy,
}: {
  navigate: (to: string) => void
  activeTo: string
  isPuppy: boolean
}) {
  const items = useMemo(
    () =>
      tabs.map((t) => ({
        id: t.to,
        label: t.label,
        icon: renderTabIcon(t.to, t.icon, activeTo === t.to, isPuppy),
      })),
    [activeTo, isPuppy],
  )

  return (
    <LiquidGlassNav
      className="dock-glass"
      items={items}
      activeItem={activeTo}
      onItemChange={(id) => navigate(id)}
      activeColor="var(--accent-ink)"
      inactiveColor="var(--ink-faint)"
      style={{
        zIndex: 40,
        bottom: 'calc(20px + env(safe-area-inset-bottom))',
        transform: 'translateX(calc(-50% - var(--dock-reserve) / 2))',
        background: 'color-mix(in srgb, var(--surface) 65%, transparent)',
        boxShadow:
          '0 8px 32px rgba(15, 23, 42, 0.12), inset 0 0 0 1px color-mix(in srgb, var(--line) 85%, transparent)',
      }}
    />
  )
}

const PILL =
  'relative pointer-events-auto touch-pan-y mb-5 flex w-full items-center gap-1 rounded-full border border-line bg-surface/80 p-1.5 shadow-xl shadow-black/10 backdrop-blur-xl'

function CssNav({
  navigate,
  activeIndex,
  isPuppy,
}: {
  navigate: (to: string) => void
  activeIndex: number
  isPuppy: boolean
}) {
  const parentRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [geom, setGeom] = useState<{ left: number; width: number; step: number } | null>(null)

  const [drag, setDrag] = useState(0)
  const [dragging, setDragging] = useState(false)

  const startXRef = useRef<number | null>(null)
  const dragRef = useRef(0)
  const activatedRef = useRef(false)
  const didDragRef = useRef(false)

  useLayoutEffect(() => {
    const measure = () => {
      const parent = parentRef.current
      const a = itemRefs.current[0]
      const b = itemRefs.current[1]
      if (!parent || !a || !b) return
      if (parent.offsetWidth === 0 || a.offsetWidth === 0) return
      const pa = parent.getBoundingClientRect()
      const ra = a.getBoundingClientRect()
      const rb = b.getBoundingClientRect()
      setGeom({ left: ra.left - pa.left - parent.clientLeft, width: ra.width, step: rb.left - ra.left })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (parentRef.current) ro.observe(parentRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const clampDrag = (dx: number): number => {
    if (!geom) return 0
    const maxD = activeIndex === 0 ? 0 : geom.step
    const minD = activeIndex === tabs.length - 1 ? 0 : -geom.step
    return Math.max(minD, Math.min(maxD, dx))
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') return
    startXRef.current = e.clientX
    activatedRef.current = false
    didDragRef.current = false
    dragRef.current = 0
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (startXRef.current == null) return
    const dx = e.clientX - startXRef.current
    if (!activatedRef.current && Math.abs(dx) > 6) {
      activatedRef.current = true
      setDragging(true)
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (activatedRef.current) {
      const clamped = clampDrag(dx)
      dragRef.current = clamped
      setDrag(clamped)
    }
  }

  const endDrag = () => {
    if (startXRef.current == null) return
    startXRef.current = null
    if (!activatedRef.current) return
    activatedRef.current = false
    setDragging(false)
    setDrag(0)
    const step = geom?.step ?? 0
    let target = activeIndex
    if (step > 0) {
      if (dragRef.current <= -step / 2) target = activeIndex + 1
      else if (dragRef.current >= step / 2) target = activeIndex - 1
    }
    target = Math.max(0, Math.min(tabs.length - 1, target))
    dragRef.current = 0
    if (target !== activeIndex) {
      didDragRef.current = true
      navigate(tabs[target].to)
    }
  }

  const stretch = geom && dragging ? 1 + Math.min(Math.abs(drag) / geom.step, 1) * 0.4 : 1

  return (
    <nav className={`dock-nav pb-safe pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center ${isPuppy ? 'puppy-nav' : ''}`}>
      <div
        ref={parentRef}
        className={`${PILL} ${dragging ? 'select-none' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => {
          if (dragging) endDrag()
        }}
      >
      {geom && (
        <span
          className={`nav-blob absolute bottom-1.5 top-1.5 rounded-full ${dragging ? '' : 'nav-blob-settle'}`}
          style={{
            left: geom.left,
            width: geom.width,
            transform: `translateX(${activeIndex * geom.step + drag}px) scaleX(${stretch})`,
          }}
        />
      )}
      {tabs.map((t, i) => {
        const active = i === activeIndex
        return (
          <button
            key={t.to}
            ref={(el) => {
              itemRefs.current[i] = el
            }}
            type="button"
            aria-label={t.label}
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              if (didDragRef.current) return
              navigate(t.to)
            }}
            className={`relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[11px] transition-colors ${
              active ? 'text-accent-ink' : 'text-ink-faint'
            }`}
          >
            <span className={`transition-transform duration-200 ${active && isPuppy ? 'scale-110' : ''}`}>
              {renderTabIcon(t.to, t.icon, active, isPuppy)}
            </span>
            {t.label}
          </button>
        )
      })}
      </div>
    </nav>
  )
}
