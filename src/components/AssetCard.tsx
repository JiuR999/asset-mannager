import { Link } from 'react-router'
import { activeDays, dailyCost, fmtDaily, fmtMoney } from '../lib/cost'
import { useData } from '../store/data'
import { useTheme } from '../store/theme'
import type { Asset } from '../types'
import { PuppyBoneIcon } from './PuppyMascot'
import Thumb from './Thumb'
import { ArchiveItem } from './Archive'

export default function AssetCard({ asset, index = 0 }: { asset: Asset; index?: number }) {
  const cat = useData((s) => s.db.categories.find((c) => c.id === asset.categoryId))
  const theme = useTheme((s) => s.theme)
  const isPuppy = theme === 'puppy'
  const retired = !!asset.retiredAt
  if (theme === 'post') return <ArchiveItem asset={asset} category={cat?.name ?? '未分类'} />

  const onPointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  return (
    <Link
      to={`/asset/${asset.id}`}
      onPointerMove={onPointerMove}
      style={{ animationDelay: `${Math.min(index, 9) * 32}ms` }}
      className="paper-row spotlight-card stagger-item relative flex items-center gap-3 rounded-2xl bg-surface p-3 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:scale-[0.98]"
    >
      <Thumb asset={asset} className="relative z-10 size-12" />
      <div className="relative z-10 min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[15px] font-medium">{asset.name}</span>
          {retired && (
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-surface-2 px-1.5 py-0.5 text-[10px] text-ink-faint">
              {isPuppy && <PuppyBoneIcon className="size-2.5 text-accent" />}
              已退役
            </span>
          )}
        </div>
        <div className="mt-0.5 truncate text-xs text-ink-faint">
          {cat?.name ?? '未分类'} · {retired ? `服役 ${activeDays(asset)} 天` : `已用 ${activeDays(asset)} 天`}
        </div>
      </div>
      <div className="relative z-10 shrink-0 text-right">
        <div className={`flex items-center justify-end gap-0.5 text-[15px] font-semibold ${retired ? 'text-ink-faint' : 'text-accent-ink'}`}>
          <span>{fmtDaily(dailyCost(asset))}</span>
          {isPuppy && <span className="text-[11px] font-medium text-ink-faint">/天</span>}
        </div>
        <div className="text-xs text-ink-faint">{fmtMoney(asset.price)}</div>
      </div>
    </Link>
  )
}
