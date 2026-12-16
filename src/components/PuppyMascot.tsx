import { useEffect, useState, type ReactNode } from 'react'
import coins from '../assets/puppy/coins.webp'
import hug from '../assets/puppy/hug.webp'
import ledger from '../assets/puppy/ledger.webp'
import rest from '../assets/puppy/rest.webp'
import search from '../assets/puppy/search.webp'

const QUOTES = ['摸摸头，贴贴！', '小金库有人看着啦', '今天也一起记账吧', '给你一颗小星星！']

/** 两张图共用固定画幅，摸头切换时不会推挤数字或表单。 */
export function PuppyFriends({ welcome = false }: { welcome?: boolean }) {
  const [taps, setTaps] = useState(0)
  const [happy, setHappy] = useState(false)

  useEffect(() => {
    if (!taps) return
    const timer = setTimeout(() => setHappy(false), 1800)
    return () => clearTimeout(timer)
  }, [taps])

  return (
    <button
      type="button"
      aria-label="摸摸线条小狗"
      className="puppy-friends relative block w-full select-none"
      onClick={() => {
        setTaps((count) => count + 1)
        setHappy(true)
      }}
    >
      <img src={welcome ? hug : coins} alt="" draggable={false} className={happy ? 'opacity-0' : ''} />
      <img src={welcome ? coins : hug} alt="" draggable={false} className={happy ? '' : 'opacity-0'} />
      <span role="status" className="pointer-events-none">
        {happy && <span key={taps} className="puppy-speech">{QUOTES[(taps - 1) % QUOTES.length]}</span>}
      </span>
    </button>
  )
}

export function PuppySummary({ label, amount, stats = false, children }: {
  label: string
  amount: string
  stats?: boolean
  children: ReactNode
}) {
  return (
    <section className="puppy-summary rounded-3xl" aria-label={label}>
      <div className="relative min-w-0">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <PuppyPawIcon className="size-4 -rotate-12" />
          {label}
        </h2>
        <p className="puppy-amount" data-compact={amount.length > 8}>{amount}</p>
        <div className="puppy-totals relative text-xs font-medium sm:text-sm">{children}</div>
      </div>
      <div className="puppy-art">
        {stats ? <img src={ledger} alt="" className="w-4/5 max-w-36" /> : <PuppyFriends />}
      </div>
    </section>
  )
}

export function EmptyPuppy({ retired = false }: { retired?: boolean }) {
  return <img src={retired ? rest : search} alt="" className="h-24 w-32 object-contain" />
}

/** 小尺寸图标保留圆头、垂耳、椭圆鼻和两道腮红。 */
function PuppyFace({ sad = false }: { sad?: boolean }) {
  return (
    <g stroke="#38271e" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <path fill="#fff" d="M9 21C7 30 15 35 26 34S43 30 41 21C49 23 51 15 42 10Q40 6 36 6C31 1 20 1 14 6Q9 6 7 10C-2 16 2 24 9 21Z" />
      <path fill="none" d="M9 21Q12 19 13 15M41 21Q39 20 37 15" />
      <g fill="#38271e" stroke="none">
        <circle cx="18.5" cy="18" r="1.7" />
        <circle cx="31.5" cy="18" r="1.7" />
        <ellipse cx="25" cy="20" rx="4.3" ry="2.8" />
      </g>
      <path d={sad ? 'M22 27Q25 23 28 27' : 'M22 25Q25 29 28 25'} fill="none" strokeWidth="2.2" />
      <path d="M15 22L14 24M36 22L35 24" stroke="#f49182" strokeWidth="3" />
    </g>
  )
}

export function PuppyMiniAvatar({ size }: { size: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full border-2 border-[#38271e]"
      style={{ background: 'var(--puppy-fill)', width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 50 36" className="w-[92%] -rotate-6"><PuppyFace /></svg>
    </span>
  )
}

export function PuppyButtonPeek({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 50 38" className={`pointer-events-none w-12 ${className}`} aria-hidden>
      <PuppyFace />
      <path d="M7 33C7 26 18 26 18 33C18 38 7 38 7 33ZM32 33C32 26 43 26 43 33C43 38 32 38 32 33Z" fill="white" stroke="#38271e" strokeWidth="2.5" />
    </svg>
  )
}

export function PuppyDeleteIcon({ confirm = false }: { confirm?: boolean }) {
  return (
    <svg viewBox="0 0 50 36" className="h-7 w-8" aria-hidden>
      <PuppyFace sad />
      {confirm && <path d="M18 20Q14 24 18 25Q22 24 18 20" fill="#8ed6ee" />}
    </svg>
  )
}

const navLine = {
  viewBox: '0 0 28 28', className: 'size-6', stroke: 'currentColor', strokeWidth: 2.1,
  strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none', 'aria-hidden': true,
} as const

export function PuppyNavHome({ active }: { active: boolean }) {
  return (
    <svg {...navLine}>
      <path d="M4.5 12V22Q4.5 24 7 24H21Q23 24 23 22V12" fill={active ? 'white' : 'none'} />
      <path d="M2 13L12 4Q14 2 16 4L26 13" />
      <path d="M10 24V19C10 13 18 13 18 19V24" fill={active ? '#f4bb77' : 'none'} />
      <path d="M13.8 11h.4" strokeWidth="3" />
    </svg>
  )
}

export function PuppyNavStats({ active }: { active: boolean }) {
  return (
    <svg {...navLine}>
      <rect x="3" y="14" width="6" height="10" rx="2" fill={active ? '#ffb4a1' : 'none'} />
      <rect x="11" y="5" width="6" height="19" rx="2" fill={active ? 'white' : 'none'} />
      <rect x="19" y="10" width="6" height="14" rx="2" fill={active ? '#b3cd99' : 'none'} />
    </svg>
  )
}

export function PuppyNavSettings({ active }: { active: boolean }) {
  return (
    <svg {...navLine}>
      <path d="M10 6C10 0 18 0 18 6C23 3 28 10 23 14C28 18 23 25 18 22C18 28 10 28 10 22C5 25 0 18 5 14C0 10 5 3 10 6Z" fill={active ? 'white' : 'none'} />
      <circle cx="14" cy="14" r="4" fill={active ? 'var(--accent)' : 'none'} />
    </svg>
  )
}

export function PuppyBoneIcon({ className = 'size-3.5', fill = 'white' }: { className?: string; fill?: string }) {
  return (
    <svg viewBox="0 0 28 18" className={className} fill={fill} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <path d="M8 5C5 0 0 5 4 9C0 13 5 18 8 13H20C23 18 28 13 24 9C28 5 23 0 20 5Z" />
    </svg>
  )
}

export function PuppyPawIcon({ className = 'size-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <ellipse cx="3.6" cy="10.2" rx="2.4" ry="3.3" transform="rotate(-25 3.6 10.2)" />
      <ellipse cx="9" cy="5.6" rx="2.5" ry="3.5" />
      <ellipse cx="15.5" cy="5.6" rx="2.5" ry="3.5" />
      <ellipse cx="20.7" cy="10.2" rx="2.4" ry="3.3" transform="rotate(25 20.7 10.2)" />
      <path d="M12 10C9 10 8 13 6 15C2 20 6 23 10 21Q12 20 14 21C18 23 22 20 18 15C16 13 15 10 12 10Z" />
    </svg>
  )
}

export function PuppyBoneMedal({ rank }: { rank: number }) {
  return (
    <span className="relative grid w-8 shrink-0 place-items-center" title={`第 ${rank + 1} 名`}>
      <PuppyBoneIcon className="w-full text-ink" fill={['#ffdf82', '#e0e3eb', '#fac493'][rank]} />
      <span className="absolute text-[10px] font-bold text-ink">{rank + 1}</span>
    </span>
  )
}

export function PuppyLoader() {
  return (
    <div className="flex items-center gap-2 text-accent-ink" aria-label="加载中" role="status">
      {[0, 1, 2].map((i) => (
        <span key={i} className="puppy-step" style={{ animationDelay: `${i * 0.18}s` }}>
          <PuppyPawIcon className="size-5" />
        </span>
      ))}
    </div>
  )
}
