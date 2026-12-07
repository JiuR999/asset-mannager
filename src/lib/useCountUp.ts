import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../store/theme'

/**
 * 丝滑数字滚动 Hook（Apple Wallet / Stripe 风格）
 * 在电子纸主题或关闭高级动效时直接返回目标值
 */
export function useCountUp(target: number, duration = 480): number {
  const theme = useTheme((s) => s.theme)
  const motionEnhanced = useTheme((s) => s.motionEnhanced)
  const disabled = !motionEnhanced || theme === 'epaper' || theme === 'epaper-pro'

  const [display, setDisplay] = useState(target)
  const fromRef = useRef(target)

  useEffect(() => {
    if (disabled) {
      fromRef.current = target
      setDisplay(target)
      return
    }

    const from = fromRef.current
    if (Math.abs(target - from) < 0.001) {
      setDisplay(target)
      return
    }

    let raf = 0
    const start = performance.now()
    const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const current = from + (target - from) * easeOutExpo(p)
      setDisplay(current)
      if (p < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        fromRef.current = target
      }
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      fromRef.current = target
    }
  }, [target, duration, disabled])

  return disabled ? target : display
}
