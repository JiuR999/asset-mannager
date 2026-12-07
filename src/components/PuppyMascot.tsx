import { useEffect, useState } from 'react'

const QUOTES = [
  '今天也很会过日子汪！',
  '宝贝们都在好好服役中~',
  '摸摸头，省钱力 +1！',
  '每件物品都超值汪~',
  '小白和小棕贴贴一起记账！',
]

/** 首页总览卡右上角：线条小白狗 × 小棕狗双犬 CP 贴贴互动 */
export function PeekingPuppy() {
  const [happy, setHappy] = useState(false)
  const [quoteIdx, setQuoteIdx] = useState(0)
  const [popKey, setPopKey] = useState(0)

  useEffect(() => {
    if (!happy) return
    const t = setTimeout(() => setHappy(false), 1800)
    return () => clearTimeout(t)
  }, [happy, popKey])

  const pet = () => {
    setHappy(true)
    setPopKey((k) => k + 1)
    setQuoteIdx((i) => (i + 1) % QUOTES.length)
  }

  return (
    <div className="relative select-none">
      {happy && (
        <div
          key={popKey}
          className="pointer-events-none absolute -top-9 right-1 z-20 whitespace-nowrap rounded-full border border-[#3b2d26]/20 bg-white px-2.5 py-1 text-[11px] font-medium text-[#3b2d26] shadow-sm animate-[stagger-fade-up_220ms_ease-out]"
        >
          {QUOTES[quoteIdx]}
        </div>
      )}

      {happy && (
        <svg
          key={`h-${popKey}`}
          viewBox="0 0 24 24"
          className="puppy-heart-pop pointer-events-none absolute -top-4 left-7 z-20 size-4 text-[#ff4d79]"
          fill="currentColor"
          aria-hidden
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      )}

      <button
        type="button"
        onClick={pet}
        aria-label="摸摸线条小狗"
        className="group relative block h-20 w-28 cursor-pointer transition-transform active:scale-95 focus:outline-none"
      >
        <svg viewBox="0 0 132 84" className="size-full overflow-visible drop-shadow-sm" aria-hidden>
          {/* 小棕狗（右侧靠左偏后） */}
          <g transform="translate(50, 4)">
            <path
              d="M54 54 C63 50, 67 40, 62 35"
              fill="none"
              stroke="#3b2d26"
              strokeWidth="3"
              strokeLinecap="round"
              className={happy ? 'puppy-tail-fast' : 'puppy-tail'}
            />
            <path
              d="M16 60 C13 43, 25 32, 39 32 C52 32, 60 43, 58 60 Z"
              fill="#f3d5b5"
              stroke="#3b2d26"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M22 23 C14 24, 11 36, 16 40 C20 43, 24 37, 24 31"
              fill="#e6be94"
              stroke="#3b2d26"
              strokeWidth="3"
              strokeLinecap="round"
              className="puppy-ear-left"
            />
            <path
              d="M52 23 C60 24, 63 36, 58 40 C54 43, 50 37, 50 31"
              fill="#e6be94"
              stroke="#3b2d26"
              strokeWidth="3"
              strokeLinecap="round"
              className="puppy-ear-right"
            />
            <ellipse cx="37" cy="29" rx="18" ry="15.5" fill="#f3d5b5" stroke="#3b2d26" strokeWidth="3" />
            <ellipse cx="26" cy="32" rx="3.4" ry="2" fill="#ffa8bc" opacity="0.85" />
            <ellipse cx="48" cy="32" rx="3.4" ry="2" fill="#ffa8bc" opacity="0.85" />
            {happy ? (
              <>
                <path d="M27 27 Q30 23.5 33 27" fill="none" stroke="#3b2d26" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M41 27 Q44 23.5 47 27" fill="none" stroke="#3b2d26" strokeWidth="2.4" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="30" cy="27" r="2.1" fill="#3b2d26" />
                <circle cx="44" cy="27" r="2.1" fill="#3b2d26" />
              </>
            )}
            <ellipse cx="37" cy="30.5" rx="2.1" ry="1.5" fill="#3b2d26" />
            <path d="M34 33.5 Q37 36 40 33.5" fill="none" stroke="#3b2d26" strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="26" cy="60" rx="5.5" ry="3.8" fill="#f3d5b5" stroke="#3b2d26" strokeWidth="2.8" />
            <ellipse cx="49" cy="60" rx="5.5" ry="3.8" fill="#f3d5b5" stroke="#3b2d26" strokeWidth="2.8" />
          </g>

          {/* 小白狗（左侧靠前贴贴） */}
          <g transform="translate(2, 2)">
            <path
              d="M14 58 C5 55, 2 45, 7 40"
              fill="none"
              stroke="#3b2d26"
              strokeWidth="3"
              strokeLinecap="round"
              className={happy ? 'puppy-tail-fast' : 'puppy-tail'}
            />
            <path
              d="M18 62 C15 44, 27 33, 42 33 C56 33, 64 44, 62 62 Z"
              fill="#ffffff"
              stroke="#3b2d26"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M24 24 C15 25, 12 37, 17 42 C21 45, 26 39, 26 33"
              fill="#ffffff"
              stroke="#3b2d26"
              strokeWidth="3"
              strokeLinecap="round"
              className="puppy-ear-left"
            />
            <path
              d="M55 24 C64 25, 67 37, 62 42 C58 45, 53 39, 53 33"
              fill="#ffffff"
              stroke="#3b2d26"
              strokeWidth="3"
              strokeLinecap="round"
              className="puppy-ear-right"
            />
            <ellipse cx="40" cy="30" rx="19" ry="16" fill="#ffffff" stroke="#3b2d26" strokeWidth="3" />
            <ellipse cx="28" cy="33" rx="3.6" ry="2.1" fill="#ffb3c6" opacity="0.9" />
            <ellipse cx="52" cy="33" rx="3.6" ry="2.1" fill="#ffb3c6" opacity="0.9" />
            {happy ? (
              <>
                <path d="M29 28 Q32 24.5 35 28" fill="none" stroke="#3b2d26" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M45 28 Q48 24.5 51 28" fill="none" stroke="#3b2d26" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M38 36 Q40 41 42 36 Z" fill="#ff7aa2" stroke="#3b2d26" strokeWidth="1.3" />
              </>
            ) : (
              <>
                <circle cx="32" cy="28" r="2.2" fill="#3b2d26" />
                <circle cx="48" cy="28" r="2.2" fill="#3b2d26" />
              </>
            )}
            <ellipse cx="40" cy="31.5" rx="2.2" ry="1.6" fill="#3b2d26" />
            <path d="M36.5 34.5 Q40 37 43.5 34.5" fill="none" stroke="#3b2d26" strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="28" cy="62" rx="5.8" ry="4" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.8" />
            <ellipse cx="52" cy="62" rx="5.8" ry="4" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.8" />
          </g>
        </svg>
      </button>
    </div>
  )
}

/** 总览卡内部装饰底纹（告别纯色背景，营造可爱小狗手账卡片感） */
export function PuppyHeroPattern() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden>
      {/* 手绘虚线内框 */}
      <div className="absolute inset-2 rounded-xl border border-dashed border-white/40" />
      <svg className="size-full opacity-20" viewBox="0 0 360 120" preserveAspectRatio="xMidYMid slice">
        {/* 小爪印散布 */}
        <g transform="translate(26,18) rotate(-18)" fill="#ffffff">
          <ellipse cx="12" cy="15" rx="5" ry="4" />
          <circle cx="6" cy="10" r="2" />
          <circle cx="10" cy="7" r="2" />
          <circle cx="14" cy="7" r="2" />
          <circle cx="18" cy="10" r="2" />
        </g>
        <g transform="translate(155,74) rotate(14) scale(0.9)" fill="#ffffff">
          <ellipse cx="12" cy="15" rx="5" ry="4" />
          <circle cx="6" cy="10" r="2" />
          <circle cx="10" cy="7" r="2" />
          <circle cx="14" cy="7" r="2" />
          <circle cx="18" cy="10" r="2" />
        </g>
        <g transform="translate(310,66) rotate(-12) scale(1.05)" fill="#ffffff">
          <ellipse cx="12" cy="15" rx="5" ry="4" />
          <circle cx="6" cy="10" r="2" />
          <circle cx="10" cy="7" r="2" />
          <circle cx="14" cy="7" r="2" />
          <circle cx="18" cy="10" r="2" />
        </g>
        {/* 小骨头 */}
        <g transform="translate(215,16) rotate(-15)" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 8 C3 5, 0 9, 4 11 C0 13, 3 17, 6 14 L18 14 C21 17, 24 13, 20 11 C24 9, 21 5, 18 8 Z" />
        </g>
        {/* 小星星与小爱心 */}
        <circle cx="110" cy="22" r="2.2" fill="#ffffff" />
        <circle cx="275" cy="95" r="2" fill="#ffffff" />
        <path d="M126 92 C126 88, 120 88, 120 92 C120 96, 126 100, 126 100 C126 100, 132 96, 132 92 C132 88, 126 88, 126 92 Z" fill="#ffffff" />
      </svg>
    </div>
  )
}

/** 登录页：小白狗 × 小棕狗双犬贴贴头像 */
export function PuppyCoupleAvatar() {
  const [boop, setBoop] = useState(false)

  return (
    <button
      type="button"
      onClick={() => {
        setBoop(true)
        setTimeout(() => setBoop(false), 900)
      }}
      aria-label="线条小狗头像"
      className="group relative flex size-24 items-center justify-center rounded-3xl border-2 border-[#3b2d26]/20 bg-gradient-to-br from-hero-from to-hero-to shadow-[0_5px_0_rgba(59,45,38,0.12)] transition-transform active:scale-95"
    >
      <svg viewBox="0 0 88 72" className="size-20 overflow-visible" aria-hidden>
        {/* 小棕狗 */}
        <g transform="translate(34, 8)">
          <path d="M12 16 C6 17, 5 26, 9 29 C12 31, 14 26, 14 22" fill="#e6be94" stroke="#3b2d26" strokeWidth="2.5" strokeLinecap="round" className="puppy-ear-left" />
          <path d="M36 16 C42 17, 43 26, 39 29 C36 31, 34 26, 34 22" fill="#e6be94" stroke="#3b2d26" strokeWidth="2.5" strokeLinecap="round" className="puppy-ear-right" />
          <ellipse cx="24" cy="24" rx="15" ry="13" fill="#f3d5b5" stroke="#3b2d26" strokeWidth="2.5" />
          <ellipse cx="16" cy="27" rx="2.8" ry="1.6" fill="#ffa8bc" />
          <ellipse cx="32" cy="27" rx="2.8" ry="1.6" fill="#ffa8bc" />
          {boop ? (
            <>
              <path d="M16 23 Q18.5 20 21 23" fill="none" stroke="#3b2d26" strokeWidth="2" strokeLinecap="round" />
              <path d="M27 23 Q29.5 20 32 23" fill="none" stroke="#3b2d26" strokeWidth="2" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="19" cy="23" r="1.8" fill="#3b2d26" />
              <circle cx="29" cy="23" r="1.8" fill="#3b2d26" />
            </>
          )}
          <ellipse cx="24" cy="25.5" rx="1.8" ry="1.3" fill="#3b2d26" />
          <path d="M21.5 28 Q24 30 26.5 28" fill="none" stroke="#3b2d26" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* 小白狗 */}
        <g transform="translate(4, 14)">
          <path d="M12 16 C6 17, 5 26, 9 29 C12 31, 14 26, 14 22" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.5" strokeLinecap="round" className="puppy-ear-left" />
          <path d="M36 16 C42 17, 43 26, 39 29 C36 31, 34 26, 34 22" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.5" strokeLinecap="round" className="puppy-ear-right" />
          <ellipse cx="24" cy="24" rx="15" ry="13" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.5" />
          <ellipse cx="16" cy="27" rx="2.8" ry="1.6" fill="#ffb3c6" />
          <ellipse cx="32" cy="27" rx="2.8" ry="1.6" fill="#ffb3c6" />
          {boop ? (
            <>
              <path d="M16 23 Q18.5 20 21 23" fill="none" stroke="#3b2d26" strokeWidth="2" strokeLinecap="round" />
              <path d="M27 23 Q29.5 20 32 23" fill="none" stroke="#3b2d26" strokeWidth="2" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="19" cy="23" r="1.8" fill="#3b2d26" />
              <circle cx="29" cy="23" r="1.8" fill="#3b2d26" />
            </>
          )}
          <ellipse cx="24" cy="25.5" rx="1.8" ry="1.3" fill="#3b2d26" />
          <path d="M21.5 28 Q24 30 26.5 28" fill="none" stroke="#3b2d26" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* 中间小爱心 */}
        <path
          d="M44 12 C44 8, 38 8, 38 12 C38 16, 44 20, 44 20 C44 20, 50 16, 50 12 C50 8, 44 8, 44 12 Z"
          fill="#ff4d79"
          stroke="#ffffff"
          strokeWidth="1.5"
        />
      </svg>
    </button>
  )
}

/** 设置页：线条小狗主题预览迷你头像 */
export function PuppyMiniAvatar({ bg = '#ffe5ec' }: { bg?: string }) {
  return (
    <span
      className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#3b2d26]/20"
      style={{ background: bg }}
      aria-hidden
    >
      <svg viewBox="0 0 28 28" className="size-5">
        <path d="M7 11 C4 12, 3.5 17, 6 18.5 C7.5 19.5, 8.5 17, 8.5 15" fill="#ffffff" stroke="#3b2d26" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M21 11 C24 12, 24.5 17, 22 18.5 C20.5 19.5, 19.5 17, 19.5 15" fill="#ffffff" stroke="#3b2d26" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="14" cy="14.5" rx="7.5" ry="6.5" fill="#ffffff" stroke="#3b2d26" strokeWidth="1.8" />
        <circle cx="11.3" cy="13.8" r="1.1" fill="#3b2d26" />
        <circle cx="16.7" cy="13.8" r="1.1" fill="#3b2d26" />
        <ellipse cx="14" cy="15.5" rx="1.1" ry="0.8" fill="#3b2d26" />
        <ellipse cx="9.6" cy="15.8" rx="1.4" ry="0.9" fill="#ffb3c6" />
        <ellipse cx="18.4" cy="15.8" rx="1.4" ry="0.9" fill="#ffb3c6" />
      </svg>
    </span>
  )
}

/** 底部导航栏：小狗窝首页图标 */
export function PuppyNavHome({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* 小狗屋轮廓 */}
      <path d="M3 10.5 L12 3.5 L21 10.5" />
      <path d="M5.5 9.5 V19.5 A1.5 1.5 0 0 0 7 21 H17 A1.5 1.5 0 0 0 18.5 19.5 V9.5" />
      {/* 屋里探出圆圆小狗头 */}
      <circle cx="12" cy="15.5" r="3.6" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.14 : 0} />
      <circle cx="10.8" cy="15" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="13.2" cy="15" r="0.6" fill="currentColor" stroke="none" />
      <path d="M11.3 16.7 Q12 17.3 12.7 16.7" strokeWidth="1.4" />
    </svg>
  )
}

/** 底部导航栏：小骨头统计饼图图标 */
export function PuppyNavStats({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 12A9 9 0 1 1 12 3" />
      <path d="M21 12A9 9 0 0 0 12 3V12Z" fill={active ? 'currentColor' : 'none'} fillOpacity={active ? 0.18 : 0} />
      {/* 左下角迷你小爪点 */}
      <circle cx="8.8" cy="14.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="7.4" cy="12.2" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="9.8" cy="11.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** 底部导航栏：小爪印设置图标 */
export function PuppyNavSettings({ active }: { active?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* 柔和花朵/齿轮轮廓 */}
      <circle cx="12" cy="12" r="8.5" strokeDasharray="3 2.5" />
      {/* 中央迷你爪印 */}
      <ellipse cx="12" cy="13.5" rx="2.4" ry="2" fill={active ? 'currentColor' : 'none'} />
      <circle cx="9.2" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="9" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14.8" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

/** 统计页汇总卡片角落：戴小眼镜的算账小狗 */
export function PuppyStatsBuddy() {
  return (
    <svg viewBox="0 0 56 44" className="pointer-events-none h-10 w-13 overflow-visible" aria-hidden>
      <path d="M12 14 C7 15, 5 24, 9 26 C11 28, 14 24, 14 20" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M44 14 C49 15, 51 24, 47 26 C45 28, 42 24, 42 20" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="28" cy="21" rx="16" ry="13.5" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.2" />
      {/* 小眼镜 */}
      <circle cx="21.5" cy="19.5" r="4.2" fill="none" stroke="#3b2d26" strokeWidth="1.8" />
      <circle cx="34.5" cy="19.5" r="4.2" fill="none" stroke="#3b2d26" strokeWidth="1.8" />
      <line x1="25.7" y1="19.5" x2="30.3" y2="19.5" stroke="#3b2d26" strokeWidth="1.8" />
      <circle cx="21.5" cy="19.5" r="1.4" fill="#3b2d26" />
      <circle cx="34.5" cy="19.5" r="1.4" fill="#3b2d26" />
      <ellipse cx="28" cy="23.5" rx="1.6" ry="1.1" fill="#3b2d26" />
      <ellipse cx="16.5" cy="24.5" rx="2.5" ry="1.4" fill="#ffb3c6" />
      <ellipse cx="39.5" cy="24.5" rx="2.5" ry="1.4" fill="#ffb3c6" />
    </svg>
  )
}

/** 统计页 TOP 3 骨头奖牌 */
export function PuppyBoneMedal({ rank }: { rank: number }) {
  const fill = rank === 0 ? '#fcd34d' : rank === 1 ? '#e2e8f0' : '#fdba74'
  return (
    <span className="relative flex size-6 shrink-0 items-center justify-center" title={`第 ${rank + 1} 名`}>
      <svg viewBox="0 0 28 20" className="size-6" aria-hidden>
        <path
          d="M7 5 C4 2, 1 6, 4.5 9.5 C1 13, 4 17, 7 14 L21 14 C24 17, 27 13, 23.5 9.5 C27 6, 24 2, 21 5 Z"
          fill={fill}
          stroke="#3b2d26"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      <span className="absolute text-[10px] font-bold text-[#3b2d26]">{rank + 1}</span>
    </span>
  )
}

/** 详情页：退役总结「辛苦啦」小狗手绘印章 */
export function PuppyRetiredStamp() {
  return (
    <svg viewBox="0 0 60 60" className="size-13 shrink-0 -rotate-12 opacity-85" aria-hidden>
      <circle cx="30" cy="30" r="26" fill="none" stroke="#ff7aa2" strokeWidth="2.2" strokeDasharray="4 2.5" />
      <circle cx="30" cy="30" r="21" fill="none" stroke="#ff7aa2" strokeWidth="1.2" />
      <g transform="translate(18, 12)" fill="#ff7aa2">
        <ellipse cx="12" cy="14" rx="4.5" ry="3.5" />
        <circle cx="7" cy="9.5" r="1.7" />
        <circle cx="10.5" cy="7" r="1.7" />
        <circle cx="14" cy="7" r="1.7" />
        <circle cx="17" cy="9.5" r="1.7" />
      </g>
      <text x="30" y="45" textAnchor="middle" fontSize="8.5" fontWeight="bold" fill="#ff7aa2">辛苦啦</text>
    </svg>
  )
}

/** 迷你小骨头图标（用于退役标签、标题点缀） */
export function PuppyBoneIcon({ className = 'size-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 18" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden>
      <path d="M7 4 C4 1.5, 1.5 5.5, 4.5 9 C1.5 12.5, 4 16.5, 7 14 L21 14 C24 16.5, 26.5 12.5, 23.5 9 C26.5 5.5, 24 1.5, 21 4 Z" />
    </svg>
  )
}

/** 按钮顶部探头的小狗（用于主操作按钮与空状态 CTA） */
export function PuppyButtonPeek({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 32"
      className={`pointer-events-none h-7 w-14 overflow-visible ${className}`}
      aria-hidden
    >
      <path
        d="M16 14 C9 15, 7 24, 12 27 C15 29, 18 24, 18 20"
        fill="#ffffff"
        stroke="#3b2d26"
        strokeWidth="2.8"
        strokeLinecap="round"
        className="puppy-ear-left"
      />
      <path
        d="M48 14 C55 15, 57 24, 52 27 C49 29, 46 24, 46 20"
        fill="#ffffff"
        stroke="#3b2d26"
        strokeWidth="2.8"
        strokeLinecap="round"
        className="puppy-ear-right"
      />
      <path
        d="M16 28 C16 13, 24 7, 32 7 C40 7, 48 13, 48 28 Z"
        fill="#ffffff"
        stroke="#3b2d26"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <ellipse cx="22" cy="21" rx="2.8" ry="1.6" fill="#ffb3c6" />
      <ellipse cx="42" cy="21" rx="2.8" ry="1.6" fill="#ffb3c6" />
      <circle cx="25" cy="18" r="2" fill="#3b2d26" />
      <circle cx="39" cy="18" r="2" fill="#3b2d26" />
      <ellipse cx="32" cy="20.5" rx="2" ry="1.4" fill="#3b2d26" />
      <path d="M29.5 23.5 Q32 25.5 34.5 23.5" fill="none" stroke="#3b2d26" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="21" cy="28.5" rx="4.2" ry="2.8" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.4" />
      <ellipse cx="43" cy="28.5" rx="4.2" ry="2.8" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.4" />
    </svg>
  )
}

/** 悬浮按钮顶部的线条小狗垂耳装饰 */
export function PuppyFabEars() {
  return (
    <svg
      viewBox="0 0 64 26"
      className="pointer-events-none absolute -top-3.5 left-1/2 h-6 w-14 -translate-x-1/2 overflow-visible"
      aria-hidden
    >
      <path
        d="M18 18 C11 6, 4 12, 7 21 C9 25, 15 23, 18 18 Z"
        fill="#ffffff"
        stroke="#3b2d26"
        strokeWidth="2.8"
        strokeLinejoin="round"
        className="puppy-ear-left"
      />
      <path
        d="M46 18 C53 6, 60 12, 57 21 C55 25, 49 23, 46 18 Z"
        fill="#ffffff"
        stroke="#3b2d26"
        strokeWidth="2.8"
        strokeLinejoin="round"
        className="puppy-ear-right"
      />
    </svg>
  )
}

/** 迷你矢量小狗爪印（用于分类胶囊、按钮内嵌、底部装饰） */
export function PuppyPawIcon({ className = 'size-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <ellipse cx="12" cy="15.5" rx="5.2" ry="4.2" />
      <circle cx="6.2" cy="10.2" r="2" />
      <circle cx="10" cy="7.2" r="2" />
      <circle cx="14.4" cy="7.2" r="2" />
      <circle cx="18" cy="10.2" r="2" />
    </svg>
  )
}

/** 滑动删除底槽：委屈小狗 / 小骨头图标 */
export function PuppyDeleteIcon({ confirm = false }: { confirm?: boolean }) {
  return (
    <svg viewBox="0 0 36 36" className="size-7 overflow-visible" aria-hidden>
      <path
        d="M8 14 C4 15, 3 22, 6 24 C8 25, 10 22, 10 19"
        fill="#ffffff"
        stroke="#3b2d26"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M28 14 C32 15, 33 22, 30 24 C28 25, 26 22, 26 19"
        fill="#ffffff"
        stroke="#3b2d26"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="18" r="10" fill="#ffffff" stroke="#3b2d26" strokeWidth="2.2" />
      {confirm ? (
        <>
          <path d="M13 15 L16 17 L13 19" fill="none" stroke="#3b2d26" strokeWidth="2" strokeLinecap="round" />
          <path d="M23 15 L20 17 L23 19" fill="none" stroke="#3b2d26" strokeWidth="2" strokeLinecap="round" />
          <path d="M15 23 Q18 20.5 21 23" fill="none" stroke="#3b2d26" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="14.5" cy="17" r="1.4" fill="#3b2d26" />
          <circle cx="21.5" cy="17" r="1.4" fill="#3b2d26" />
          <ellipse cx="18" cy="19.5" rx="1.6" ry="1.1" fill="#3b2d26" />
          <path d="M16 22 Q18 20.8 20 22" fill="none" stroke="#3b2d26" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

/** 空状态：歪头找宝贝的线条小狗 */
export function EmptyPuppy() {
  return (
    <svg viewBox="0 0 140 112" className="h-28 w-36 overflow-visible" aria-hidden>
      <line x1="22" y1="98" x2="118" y2="98" stroke="#edd9c8" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6" />
      <g transform="rotate(-5 70 55)">
        <path
          d="M94 74 C106 70, 110 58, 104 52"
          fill="none"
          stroke="#3b2d26"
          strokeWidth="3.2"
          strokeLinecap="round"
          className="puppy-tail"
        />
        <path
          d="M46 92 C42 66, 56 54, 72 54 C88 54, 98 66, 94 92 Z"
          fill="#ffffff"
          stroke="#3b2d26"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M50 32 C38 33, 33 49, 40 55 C45 58, 51 50, 52 43"
          fill="#ffffff"
          stroke="#3b2d26"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M88 32 C100 33, 105 49, 98 55 C93 58, 87 50, 86 43"
          fill="#ffffff"
          stroke="#3b2d26"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <ellipse cx="69" cy="40" rx="22" ry="19" fill="#ffffff" stroke="#3b2d26" strokeWidth="3.2" />
        <ellipse cx="55" cy="44" rx="4" ry="2.2" fill="#ffb3c6" />
        <ellipse cx="83" cy="44" rx="4" ry="2.2" fill="#ffb3c6" />
        <circle cx="59" cy="38" r="2.4" fill="#3b2d26" />
        <circle cx="79" cy="38" r="2.4" fill="#3b2d26" />
        <ellipse cx="69" cy="42" rx="2.4" ry="1.8" fill="#3b2d26" />
        <path d="M66 46 Q69 48.5 72 46" fill="none" stroke="#3b2d26" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <path d="M26 96 L31 82 L51 82 L56 96 Z" fill="#ffe5ec" stroke="#3b2d26" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M35 74 L47 74" stroke="#ff7aa2" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="2 4" />
      <text x="102" y="34" fontSize="18" fontWeight="bold" fill="#ff7aa2">?</text>
    </svg>
  )
}

/** 线条小狗主题加载动画：三连小爪印交替跳动 */
export function PuppyLoader() {
  return (
    <div className="flex items-center gap-2 text-accent" aria-label="加载中">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-flex"
          style={{ animation: `paw-step 0.9s ease-in-out ${i * 0.18}s infinite` }}
        >
          <PuppyPawIcon className="size-5" />
        </span>
      ))}
    </div>
  )
}
