import { useEffect, useRef } from 'react'
import { useTheme } from '../store/theme'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  rot: number
  vRot: number
  color: string
  kind: 'circle' | 'rect' | 'heart'
}

type BurstListener = (x: number, y: number) => void
const listeners = new Set<BurstListener>()

/** 在指定屏幕坐标触发轻量粒子庆祝动画 */
export function triggerBurst(x?: number, y?: number) {
  const cx = x ?? window.innerWidth / 2
  const cy = y ?? window.innerHeight * 0.45
  listeners.forEach((fn) => fn(cx, cy))
}

/** 全局 Canvas 粒子层（挂载于 App 根节点） */
export default function ParticleBurst() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef<number>(0)
  const theme = useTheme((s) => s.theme)
  const motionEnhanced = useTheme((s) => s.motionEnhanced)

  useEffect(() => {
    const disabled = !motionEnhanced || theme === 'epaper' || theme === 'epaper-pro'

    const spawn = (x: number, y: number) => {
      if (disabled || ((theme === 'puppy' || theme === 'post') && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return
      const isPuppy = theme === 'puppy'
      const palette = isPuppy
        ? ['#f58e85', '#ffcf58', '#8bb899', '#f5aa67', '#9abfdf']
        : theme === 'post' ? ['#f3755e', '#ffda68', '#365bab', '#84b8fa']
        : ['#0ea5e9', '#38bdf8', '#6366f1', '#10b981', '#f59e0b']

      const count = 20
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4
        const speed = 2.6 + Math.random() * 4.2
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          size: isPuppy ? 6 + Math.random() * 4 : 4 + Math.random() * 4,
          alpha: 1,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          color: palette[i % palette.length],
          kind: isPuppy ? (i % 2 === 0 ? 'heart' : 'circle') : i % 2 === 0 ? 'rect' : 'circle',
        })
      }

      if (!rafRef.current) loop()
    }

    const loop = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const dpr = window.devicePixelRatio || 1
      const w = window.innerWidth
      const h = window.innerHeight
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr
        canvas.height = h * dpr
      }
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const next: Particle[] = []
      for (const p of particlesRef.current) {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.16
        p.vx *= 0.98
        p.rot += p.vRot
        p.alpha -= 0.024
        if (p.alpha <= 0) continue

        ctx.save()
        ctx.globalAlpha = Math.max(0, p.alpha)
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = p.color

        if (p.kind === 'heart') {
          const s = p.size * 0.55
          ctx.beginPath()
          ctx.moveTo(0, s)
          ctx.bezierCurveTo(-s * 1.4, -s * 0.3, -s * 0.6, -s * 1.5, 0, -s * 0.4)
          ctx.bezierCurveTo(s * 0.6, -s * 1.5, s * 1.4, -s * 0.3, 0, s)
          ctx.fill()
        } else if (p.kind === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66)
        } else {
          ctx.beginPath()
          ctx.arc(0, 0, p.size / 2.2, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
        next.push(p)
      }

      particlesRef.current = next
      if (next.length > 0) {
        rafRef.current = requestAnimationFrame(loop)
      } else {
        rafRef.current = 0
      }
    }

    listeners.add(spawn)
    return () => {
      listeners.delete(spawn)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
  }, [theme, motionEnhanced])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      aria-hidden
    />
  )
}
