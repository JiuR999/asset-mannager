import { iconComp } from '../lib/icons'
import { useTheme } from '../store/theme'
import items from '../assets/puppy/items.webp'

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
  const puppy = useTheme((s) => s.theme === 'puppy')
  const index = puppy ? stickers.indexOf(name ?? 'other') : -1
  if (index === -1) {
    const Icon = iconComp(name)
    return <Icon size={size} />
  }
  return (
    <span
      className="block aspect-square max-w-full"
      aria-hidden
      style={{
        width: Math.round(size * 2),
        backgroundImage: `url(${items})`,
        backgroundSize: `${columns * 100}% ${rows * 100}%`,
        backgroundPositionX: `${(index % columns) * 100 / (columns - 1)}%`,
        backgroundPositionY: `${Math.floor(index / columns) * 100 / (rows - 1)}%`,
      }}
    />
  )
}
