import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Trash2 } from 'lucide-react'
import { useTheme } from '../store/theme'
import { PuppyDeleteIcon } from './PuppyMascot'

const ACTION_WIDTH = 82

/**
 * 资产列表左滑删除容器
 * - 支持触摸/指针横向左滑展开，竖向滚动零干扰
 * - 列表级单开协调（openId 控制）
 * - 二次点击防误触确认 + 平滑折叠退场
 */
export default function SwipeToDelete({
  id,
  openId,
  onOpenChange,
  onDelete,
  children,
}: {
  id: string
  openId: string | null
  onOpenChange: (id: string | null) => void
  onDelete: () => Promise<void> | void
  children: ReactNode
}) {
  const theme = useTheme((s) => s.theme)
  const isPuppy = theme === 'puppy'
  const isEpaper = theme === 'epaper' || theme === 'epaper-pro'

  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [removing, setRemoving] = useState(false)

  const startRef = useRef<{ x: number; y: number; base: number } | null>(null)
  const lockedAxisRef = useRef<'x' | 'y' | null>(null)
  const didSwipeRef = useRef(false)

  const isOpen = openId === id

  useEffect(() => {
    if (!isOpen && !dragging) {
      setOffset(0)
      setConfirming(false)
    }
  }, [isOpen, dragging])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (removing || e.button > 0) return
    startRef.current = { x: e.clientX, y: e.clientY, base: isOpen ? -ACTION_WIDTH : 0 }
    lockedAxisRef.current = null
    didSwipeRef.current = false
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!startRef.current || removing) return
    const dx = e.clientX - startRef.current.x
    const dy = e.clientY - startRef.current.y

    if (!lockedAxisRef.current) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        lockedAxisRef.current = 'y'
        startRef.current = null
        return
      }
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        lockedAxisRef.current = 'x'
        didSwipeRef.current = true
        setDragging(true)
        e.currentTarget.setPointerCapture(e.pointerId)
      }
    }

    if (lockedAxisRef.current === 'x') {
      const raw = startRef.current.base + dx
      // 橡皮筋阻尼：向右不超过 0，向左超过 ACTION_WIDTH 后衰减
      const clamped =
        raw > 0
          ? 0
          : raw < -ACTION_WIDTH
            ? -ACTION_WIDTH + (raw + ACTION_WIDTH) * 0.28
            : raw
      setOffset(clamped)
    }
  }

  const finishSwipe = () => {
    if (!startRef.current && !dragging) return
    startRef.current = null
    lockedAxisRef.current = null
    setDragging(false)

    if (offset <= -ACTION_WIDTH * 0.45) {
      setOffset(-ACTION_WIDTH)
      onOpenChange(id)
    } else {
      setOffset(0)
      if (isOpen) onOpenChange(null)
    }
  }

  const onClickCapture = (e: React.MouseEvent) => {
    if (didSwipeRef.current) {
      e.preventDefault()
      e.stopPropagation()
      didSwipeRef.current = false
      return
    }
    if (isOpen) {
      e.preventDefault()
      e.stopPropagation()
      onOpenChange(null)
    }
  }

  const handleDeleteClick = async () => {
    if (!confirming) {
      setConfirming(true)
      return
    }
    setRemoving(true)
    try {
      await onDelete()
    } catch {
      setRemoving(false)
      setConfirming(false)
    }
  }

  const revealWidth = removing ? ACTION_WIDTH : Math.min(ACTION_WIDTH, Math.max(0, -offset))
  const showAction = revealWidth > 2 || removing

  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${
        removing && !isEpaper ? 'max-h-0 opacity-0 transition-all duration-250 ease-out' : theme === 'post' ? 'opacity-100' : 'max-h-40 opacity-100'
      }`}
    >
      {/* 右侧滑出删除按钮：仅在滑动展开时按进度显露，未滑动时完全隐藏避免透出红底 */}
      <div
        aria-hidden={!showAction}
        className={`absolute inset-y-0 right-0 flex items-stretch justify-end overflow-hidden ${
          showAction ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{ width: revealWidth }}
      >
        <button
          type="button"
          tabIndex={showAction ? 0 : -1}
          onClick={handleDeleteClick}
          style={{ width: ACTION_WIDTH }}
          className={`flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-r-2xl px-2 text-xs font-medium text-white transition-colors ${
            confirming
              ? 'bg-danger'
              : isPuppy
                ? 'bg-danger-soft text-danger! hover:bg-[#ffd1c9]'
                : 'bg-danger/90 hover:bg-danger'
          }`}
        >
          {isPuppy ? <PuppyDeleteIcon confirm={confirming} /> : <Trash2 size={16} />}
          <span className="text-[11px]">{confirming ? '确认删除' : '删除'}</span>
        </button>
      </div>

      {/* 前景资产卡片 */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishSwipe}
        onPointerCancel={finishSwipe}
        onClickCapture={onClickCapture}
        style={{
          transform: `translate3d(${offset}px, 0, 0)`,
          touchAction: 'pan-y',
        }}
        className={`relative z-10 ${
          dragging || isEpaper ? '' : 'transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]'
        }`}
      >
        {children}
      </div>
    </div>
  )
}
