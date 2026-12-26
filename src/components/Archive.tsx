import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArchiveRestore, Archive, Pencil } from 'lucide-react'
import { activeDays, dailyCost, fmtDaily, fmtMoney } from '../lib/cost'
import { useTheme } from '../store/theme'
import type { Asset } from '../types'
import Thumb from './Thumb'
import { Animal } from './Postcard'

const covers = import.meta.glob<string>('../assets/post/box*.webp', { eager: true, import: 'default' })
const papers = [
  { id: 'rabbit', title: '信笺', animal: '兔子' },
  { id: 'cat', title: '相簿', animal: '小猫' },
  { id: 'goose', title: '作业本', animal: '小鹅' },
] as const

// 用分类固定盒色，排序、搜索时不变色。
function boxArt(asset: Asset) {
  let hash = 0
  for (const c of String(asset.categoryId ?? asset.id)) hash = (hash * 31 + c.charCodeAt(0)) >>> 0
  return covers[`../assets/post/box${hash % 6}.webp`]
}

type Entry = { asset: Asset; category: string }

export function ArchiveItem({ asset, category }: Entry) {
  const boxes = useTheme(s => s.postView === 'boxes')
  const cover = boxes ? boxArt(asset) : undefined
  const [failed, setFailed] = useState<string>()
  const daily = fmtDaily(dailyCost(asset))
  const days = activeDays(asset)
  return (
    <Link to={`/asset/${asset.id}`} className="archive-entry" draggable={false}>
      <div className="archive-picture">
        {boxes && (cover && cover !== failed
          ? <img src={cover} alt="" draggable={false} className="archive-box" loading="lazy" decoding="async"
              onError={() => setFailed(cover)} />
          : <div aria-hidden className="archive-box rounded-xl bg-surface-2" />)}
        <Thumb asset={asset} className="archive-object" iconSize={52} />
      </div>
      <div className="archive-name">
        <strong>{asset.name}</strong>
        <span>{category} · {asset.retiredAt ? '服役' : '已用'} {days} 天</span>
      </div>
      <div className="archive-cost" data-long={daily.length > 8}>
        <span>{daily}<small> / 天</small></span>
        {!boxes && <span>{fmtMoney(asset.price)}</span>}
      </div>
    </Link>
  )
}

export function PaperChooser() {
  const paper = useTheme(s => s.postPaper)
  const choose = useTheme(s => s.setPostPaper)
  return (
    <div className="archive-chooser" role="group" aria-label="小动物排版">
      {papers.map(({ id, title, animal }, index) => (
        <button key={id} type="button" onClick={() => choose(id)} aria-pressed={paper === id} aria-label={animal + title}>
          <Animal index={index} className="size-10" />
          {title}
        </button>
      ))}
    </div>
  )
}

export function ArchivePage({ asset, category, onEdit, onRetire, onRestore }: Entry & {
  onEdit: () => void
  onRetire: () => void
  onRestore: () => void
}) {
  const paper = useTheme(s => s.postPaper)
  const preview = useRef<HTMLDialogElement>(null)
  const retired = !!asset.retiredAt
  const days = activeDays(asset)
  const index = Math.max(0, papers.findIndex(p => p.id === paper))
  const label = retired ? '已退役' : '在用'
  return (
    <main className="archive-desk" data-paper={paper}>
      <header>
        <span>物品档案</span>
        <button onClick={onEdit}><Pencil size={14} /> 编辑</button>
      </header>
      <article className="archive-sheet" aria-label={asset.name}>
        <div className="sheet-top">
          <span>{paper === 'goose' ? '物品登记表' : paper === 'cat' ? '我的收藏' : '彦豆小库'}</span>
          <span>{label}</span>
        </div>
        <div className="sheet-heading">
          <div className="sheet-id">
            <h1>{asset.name}</h1>
            <p>分类　{category}</p>
            <p>购于　<time>{asset.purchaseDate.replaceAll('-', '.')}</time></p>
          </div>
          {asset.photo ? (
            <button className="sheet-photo" aria-label="查看大图" onClick={() => preview.current?.showModal()}>
              <Thumb asset={asset} className="size-full" />
            </button>
          ) : (
            <div className="sheet-photo"><Thumb asset={asset} className="size-full" iconSize={92} /></div>
          )}
        </div>
        <div className="sheet-lines">
          <p>{retired ? '一共陪伴了' : '已经陪伴我'} <b>{days}</b> 天</p>
          <p>买入时花了 <b>{fmtMoney(asset.price)}</b></p>
          <p>平均每天 <strong>{fmtDaily(dailyCost(asset))}</strong></p>
          {asset.retiredAt && <p>退役于　<time>{asset.retiredAt.replaceAll('-', '.')}</time></p>}
          {asset.note ? <p className="sheet-note">{asset.note}</p> : <button onClick={onEdit} className="sheet-add-note">＋ 写点备注</button>}
        </div>
        <footer>
          <span>彦豆小库　/　{papers[index].title}</span>
          <Animal index={index + 6} className="sheet-friend" />
        </footer>
      </article>
      {asset.photo && (
        <dialog className="sheet-preview" aria-label="资产照片" ref={preview} onClick={() => preview.current?.close()}>
          <button aria-label="关闭大图"><Thumb asset={asset} className="sheet-full-image" /></button>
        </dialog>
      )}
      <PaperChooser />
      <button className="sheet-retire" onClick={retired ? onRestore : onRetire}>
        {retired ? <ArchiveRestore size={16} /> : <Archive size={16} />}
        {retired ? '恢复在用' : '标记退役'}
      </button>
    </main>
  )
}
