import { useState } from 'react'
import { iconComp } from '../lib/icons'
import { useTheme } from '../store/theme'
import items from '../assets/puppy/items.webp'
import pencilItems from '../assets/post/items.webp'

// 按 items.webp 从左到右、从上到下排列，资产仍保存原来的图标名。
const stickers = [
  'smartphone', 'laptop', 'camera', 'headphones',
  'shirt', 'footprints', 'backpack', 'watch',
  'book-open', 'gamepad2', 'coffee', 'sofa',
  'cooking-pot', 'dumbbell', 'monitor', 'gift',
  'glasses', 'gem', 'sparkles', 'droplets',
  'scissors', 'bike', 'car', 'plane',
  'music', 'guitar', 'flower2', 'sprout',
  'baby', 'paw-print', 'package', 'heart',
  'tv', 'armchair', 'bed-double', 'lamp',
  'refrigerator', 'washing-machine', 'utensils', 'wine',
  'wallet', 'stethoscope', 'pill', 'other',
]
const columns = 4
const rows = stickers.length / columns

export default function AssetIcon({ name, size }: { name?: string | null; size: number }) {
  const theme = useTheme((s) => s.theme)
  const [failed, setFailed] = useState<string>()
  const sheet = theme === 'post' ? pencilItems : items
  const fallback = theme === 'post' ? 'package' : 'other'
  const index = theme === 'puppy' || theme === 'post' ? stickers.indexOf(name ?? fallback) : -1
  if (index === -1 || failed === sheet) {
    const Icon = iconComp(name ?? fallback)
    return <Icon size={size} />
  }
  return (
    <span
      className="relative block aspect-square max-w-full overflow-hidden"
      aria-hidden
      style={{ width: Math.round(size * 2) }}
    >
      <img src={sheet} alt="" draggable={false} decoding="async" onError={() => setFailed(sheet)}
        className="absolute max-w-none" style={{
          width: `${columns * 100}%`, height: `${rows * 100}%`,
          left: `${-(index % columns) * 100}%`, top: `${-Math.floor(index / columns) * 100}%`,
        }} />
    </span>
  )
}
