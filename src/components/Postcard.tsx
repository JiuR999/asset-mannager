import { useEffect, useState, type ReactNode } from 'react'
import { Bird, Cat, Rabbit } from 'lucide-react'

const friends = import.meta.glob<string>('../assets/post/friend*.webp', { eager: true, import: 'default' })

export function Animal({ index, className = '' }: { index: number; className?: string }) {
  const src = friends[`../assets/post/friend${index}.webp`]
  const [failed, setFailed] = useState<string>()
  if (!src || failed === src) {
    const Icon = [Rabbit, Cat, Bird][index % 3]
    return <Icon aria-hidden className={`shrink-0 ${className}`} />
  }
  return <img src={src} alt="" draggable={false} decoding="async" onError={() => setFailed(src)}
    className={`object-contain shrink-0 select-none ${className}`} />
}

const messages = ['叮咚，来信啦！', '今天也辛苦啦', '寄你一颗星！']

export function Postcard({ label, amount, stats = false, children }: {
  label: string
  amount: string
  stats?: boolean
  children: ReactNode
}) {
  const [taps, setTaps] = useState(0)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!taps) return
    const id = window.setTimeout(() => setOpen(false), 2000)
    return () => window.clearTimeout(id)
  }, [taps])

  return (
    <section className="postcard rounded-2xl" aria-label={label}>
      <div className="post-copy">
        <h2>{label}</h2>
        <p className="post-amount" style={{ fontSize: `clamp(1.05rem, ${Math.min(23, 155 / amount.length)}cqw, 3rem)` }}>
          <span>{amount}</span>
        </p>
        <div className="post-totals">{children}</div>
      </div>
      <button type="button" className="post-mascot" aria-label={stats ? '收取小猫的来信' : '收取兔子邮差的来信'}
        onClick={() => { setTaps(n => n + 1); setOpen(true) }}>
        <Animal index={stats ? (open ? 7 : 4) : (open ? 6 : 3)} className="size-full" />
        <span role="status">{open && <span className="post-message">{messages[(taps - 1) % messages.length]}</span>}</span>
      </button>
    </section>
  )
}
