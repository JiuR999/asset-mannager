import { useMemo, useState, type ReactNode } from 'react'
import { CloudOff, Search } from 'lucide-react'
import { useAuth } from '../store/auth'
import { useAccounts } from '../store/accounts'
import { useData } from '../store/data'
import { useTheme } from '../store/theme'
import { toast } from '../store/toast'
import { useUi } from '../store/ui'
import { useCountUp } from '../lib/useCountUp'
import { useLongPress } from '../lib/useLongPress'
import { dailyCost, fmtDaily, fmtMoney, totalDaily } from '../lib/cost'
import AssetCard from '../components/AssetCard'
import Avatar from '../components/Avatar'
import AccountSwitcher from '../components/AccountSwitcher'
import SlidingTabs from '../components/SlidingTabs'
import SwipeToDelete from '../components/SwipeToDelete'
import {
  EmptyPuppy,
  PeekingPuppy,
  PuppyBoneIcon,
  PuppyButtonPeek,
  PuppyHeroPattern,
  PuppyPawIcon,
} from '../components/PuppyMascot'

type Tab = 'active' | 'retired'
type Sort = 'daily' | 'price' | 'date'

export default function Home() {
  const db = useData((s) => s.db)
  const identityName = useData((s) => s.space)
  const sync = useData((s) => s.sync)
  const retrySync = useData((s) => s.retrySync)
  const openForm = useUi((s) => s.openForm)
  const removeAsset = useData((s) => s.removeAsset)
  const theme = useTheme((s) => s.theme)
  const isPuppy = theme === 'puppy'
  const identity = useAuth((s) => s.identity)!
  const currentAccount = useAccounts((s) => s.accounts.find((a) => a.name === identity.name))

  const [tab, setTab] = useState<Tab>('active')
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('daily')
  const [swipedId, setSwipedId] = useState<string | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)
  const { didFire: _didFire, ...longPress } = useLongPress(() => setAccountOpen(true))

  const active = useMemo(() => db.assets.filter((a) => !a.retiredAt), [db.assets])
  const sumDaily = useMemo(() => totalDaily(db.assets), [db.assets])
  const sumValue = useMemo(() => active.reduce((s, a) => s + a.price, 0), [active])
  const animatedDaily = useCountUp(sumDaily)
  const animatedValue = useCountUp(sumValue)

  const list = useMemo(() => {
    let arr = db.assets.filter((a) => (tab === 'active' ? !a.retiredAt : !!a.retiredAt))
    if (cat !== null) arr = arr.filter((a) => a.categoryId === cat)
    const q = query.trim().toLowerCase()
    if (q) arr = arr.filter((a) => a.name.toLowerCase().includes(q) || a.note.toLowerCase().includes(q))
    arr = [...arr].sort((a, b) => {
      if (sort === 'daily') return dailyCost(b) - dailyCost(a)
      if (sort === 'price') return b.price - a.price
      return b.purchaseDate.localeCompare(a.purchaseDate)
    })
    return arr
  }, [db.assets, tab, cat, query, sort])

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 pb-28 pt-safe">
      {/* 顶栏（头像 / 文字块：点击或长按呼出账号切换） */}
      <header className="flex items-center justify-between pb-3 pt-5">
        <button
          onClick={() => setAccountOpen(true)}
          {...longPress}
          aria-label="切换账号"
          className="-ml-1 flex items-center gap-2.5 rounded-2xl p-1 text-left active:scale-[0.98]"
        >
          <Avatar
            name={identity.name}
            avatar={currentAccount?.avatar}
            isOwner={identity.mode === 'owner'}
            size={40}
          />
          <div>
            <h1 className="text-lg font-bold leading-tight">嗨，{identityName}</h1>
            <p className="flex items-center gap-1 text-xs text-ink-faint">
              彦豆小库
              {isPuppy && <PuppyBoneIcon className="size-3 text-accent" />}
            </p>
          </div>
        </button>
        <SyncBadge sync={sync} onRetry={retrySync} isPuppy={isPuppy} />
      </header>

      {/* 总览卡 */}
      <div
        className={`relative rounded-2xl bg-gradient-to-br from-hero-from to-hero-to p-4 text-white shadow-md shadow-black/10 ${
          isPuppy ? 'border-2 border-[#3b2d26]/18 shadow-[0_4px_0_rgba(59,45,38,0.1)]' : ''
        }`}
      >
        {isPuppy && <PuppyHeroPattern />}
        {isPuppy && (
          <div className="absolute -top-7 right-3 z-20">
            <PeekingPuppy />
          </div>
        )}
        <div className="relative z-10 flex items-end justify-between">
          <div>
            <p className="flex items-center gap-1 text-xs text-white/85">
              {isPuppy && <PuppyPawIcon className="size-3" />}
              <span>在用 {active.length} 件 · 合计 {fmtMoney(animatedValue)}</span>
            </p>
            <p className="mt-1 text-3xl font-bold tracking-tight">
              {fmtDaily(animatedDaily)}
              <span className="ml-1 text-sm font-normal text-white/85">/ 天</span>
            </p>
          </div>
        </div>
      </div>

      {/* 在用 / 已退役 */}
      <SlidingTabs
        className="mt-4"
        value={tab}
        onChange={(v) => {
          setTab(v)
          setSwipedId(null)
        }}
        options={[
          { key: 'active', label: `在用 (${active.length})` },
          { key: 'retired', label: `已退役 (${db.assets.length - active.length})` },
        ]}
      />

      {/* 搜索 + 排序 */}
      <div className="mt-3 flex gap-2">
        <div className="paper-line flex flex-1 items-center gap-2 rounded-xl bg-surface px-3 shadow-sm">
          {isPuppy ? (
            <PuppyPawIcon className="size-4 shrink-0 text-accent" />
          ) : (
            <Search size={16} className="shrink-0 text-ink-faint" />
          )}
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isPuppy ? '搜索小库里的宝贝汪~' : '搜索资产'}
            className="w-full bg-transparent py-2.5 text-sm outline-none"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="paper-line rounded-xl bg-surface px-2 text-xs text-ink-soft shadow-sm outline-none"
        >
          <option value="daily">按日均</option>
          <option value="price">按金额</option>
          <option value="date">按日期</option>
        </select>
      </div>

      {/* 分类筛选 */}
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
        <Chip active={cat === null} onClick={() => setCat(null)}>
          全部
        </Chip>
        {db.categories.map((c) => (
          <Chip key={c.id} active={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}>
            {c.name}
          </Chip>
        ))}
      </div>

      {/* 列表 */}
      <div className="mt-3 space-y-2.5">
        {list.map((a, idx) => (
          <SwipeToDelete
            key={a.id}
            id={a.id}
            openId={swipedId}
            onOpenChange={setSwipedId}
            onDelete={async () => {
              try {
                await removeAsset(a.id)
                setSwipedId(null)
                toast('已删除')
              } catch (e) {
                toast(e instanceof Error ? e.message : '删除失败', 'error')
                throw e
              }
            }}
          >
            <AssetCard asset={a} index={idx} />
          </SwipeToDelete>
        ))}
        {list.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-14 text-center">
            {isPuppy && <EmptyPuppy />}
            <p className="text-sm text-ink-faint">
              {tab === 'active' ? '还没有在用的资产' : '没有已退役的资产'}
            </p>
            {tab === 'active' && (
              <div className="relative mt-2">
                {isPuppy && <PuppyButtonPeek className="mx-auto -mb-1.5" />}
                <button
                  onClick={() => openForm(null)}
                  className="puppy-btn-shadow flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white"
                >
                  {isPuppy && <PuppyPawIcon className="size-3.5" />}
                  记录第一件资产
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {accountOpen && <AccountSwitcher onClose={() => setAccountOpen(false)} />}
    </div>
  )
}

function SyncBadge({ sync, onRetry, isPuppy }: { sync: string; onRetry: () => void; isPuppy: boolean }) {
  if (sync === 'error') {
    return (
      <button
        onClick={onRetry}
        className="flex items-center gap-1 rounded-full bg-danger-soft px-2.5 py-1 text-xs text-danger"
      >
        <CloudOff size={13} /> 同步失败·重试
      </button>
    )
  }
  return (
    <span className="flex items-center gap-1.5 text-xs text-ink-faint">
      {isPuppy ? (
        <PuppyPawIcon className={`size-3 ${sync === 'saving' ? 'text-amber-400 animate-pulse' : 'text-emerald-400'}`} />
      ) : (
        <span className={`size-1.5 rounded-full ${sync === 'saving' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
      )}
      {sync === 'saving' ? '同步中' : '已同步'}
    </span>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  const isPuppy = useTheme((s) => s.theme) === 'puppy'
  return (
    <button
      onClick={onClick}
      className={`paper-chip flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs transition ${
        active ? 'bg-accent text-white shadow-xs' : 'bg-surface text-ink-soft shadow-sm'
      }`}
    >
      {isPuppy && active && <PuppyPawIcon className="size-3" />}
      {children}
    </button>
  )
}
