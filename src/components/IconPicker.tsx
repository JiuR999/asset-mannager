import { Check } from 'lucide-react'
import { ICON_KEYS } from '../lib/icons'
import AssetIcon from './AssetIcon'

interface Props {
  value: string | null
  onChange: (key: string) => void
}

export default function IconPicker({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-6 gap-2">
      {ICON_KEYS.map((key) => {
        const selected = value === key
        return (
          <button
            key={key}
            type="button"
            aria-label={key}
            aria-pressed={selected}
            onClick={() => onChange(key)}
            className={`relative flex aspect-square items-center justify-center rounded-xl border transition ${
              selected ? 'border-accent bg-accent-soft text-accent-ink' : 'border-line bg-surface text-ink-soft'
            }`}
          >
            <AssetIcon name={key} size={20} />
            {selected && (
              <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-accent text-white">
                <Check size={10} strokeWidth={3} />
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
