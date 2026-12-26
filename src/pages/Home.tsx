import { useMemo, useState, type ReactNode } from 'react'
import { LayoutGrid, List, ArrowDownWideNarrow, ChevronDown, CloudCheck, CloudOff, Search } from 'lucide-react'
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
import { Animal, Postcard } from '../components/Postcard'
import Avatar from '../components/Avatar'
import AccountSwitcher from '../components/AccountSwitcher'
import SlidingTabs from '../components/SlidingTabs'
import SwipeToDelete from '../components/SwipeToDelete'
import {
  EmptyPuppy,
  PuppyBoneIcon,
  PuppyMiniAvatar,
  PuppyPawIcon,
  PuppySummary,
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
  const isPost = theme === 'post'
  const view = useTheme(s => s.postView)
  const setView = useTheme(s => s.setPostView)
  const illustrated = isPuppy || isPost
  const Summary = isPost ? Postcard : PuppySummary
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
  const filtering = cat !== null || !!query.trim()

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
    <div className="archive-home mx-auto min-h-dvh max-w-2xl px-4 pb-28 pt-safe">
      {/* 顶栏（头像 / 文字块：点击或长按呼出账号切换） */}
      <header className="flex items-center justify-between pb-3 pt-5">
        <button
          onClick={() => setAccountOpen(true)}
          {...longPress}
          aria-label="切换账号"
          className="-ml-1 flex min-w-0 items-center gap-2.5 rounded-2xl p-1 text-left active:scale-[0.98]"
        >
          {isPost && !currentAccount?.avatar ? (
            <Animal index={0} className="w-12 -rotate-6" />
          ) : isPuppy && !currentAccount?.avatar ? (
            <PuppyMiniAvatar size={44} />
          ) : (
            <Avatar
              name={identity.name}
              avatar={currentAccount?.avatar}
              isOwner={identity.mode === 'owner'}
              size={40}
            />
          )}
          <div className="min-w-0">
            <h1 className="flex items-center gap-1 text-lg font-bold leading-tight">
              <span className="truncate">嗨，{identityName}</span>
              {illustrated && <ChevronDown className="shrink-0" size={15} />}
            </h1>
            <p className="flex items-center gap-1 text-xs text-ink-faint">
              彦豆小库
              {isPuppy && <PuppyBoneIcon className="w-4 -rotate-12 text-ink-soft" />}
            </p>
          </div>
        </button>
        <SyncBadge sync={sync} onRetry={retrySync} illustrated={illustrated} />
      </header>

      {/* 总览卡 */}
      {illustrated ? (
        <Summary label="日均成本" amount={fmtDaily(animatedDaily)}>
          <span>在用 <b>{active.length}</b> 件</span>
          <span>总值 <b>{fmtMoney(animatedValue)}</b></span>
        </Summary>
      ) : (
        <div className="relative rounded-2xl bg-gradient-to-br from-hero-from to-hero-to p-4 text-white shadow-md shadow-black/10">
          <p className="text-xs text-white/85">在用 {active.length} 件 · 合计 {fmtMoney(animatedValue)}</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">
            {fmtDaily(animatedDaily)}
            <span className="ml-1 text-sm font-normal text-white/85">/ 天</span>
          </p>
        </div>
      )}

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
      <div className="archive-tools mt-3 flex gap-2">
        <div className="paper-line flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-surface px-3 shadow-sm">
          <Search size={16} className="shrink-0 text-ink-faint" />
          <input
            aria-label="搜索资产"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={illustrated ? '搜索名称或备注' : '搜索资产'}
            className="min-w-0 w-full bg-transparent py-2.5 text-sm outline-none"
          />
        </div>
        <label className="relative flex">
          {illustrated && <ArrowDownWideNarrow size={16} className="pointer-events-none absolute left-3 self-center" />}
          <select
            aria-label="排序方式"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="paper-line rounded-xl bg-surface px-2 text-xs text-ink-soft shadow-sm outline-none"
          >
            <option value="daily">按日均</option>
            <option value="price">按金额</option>
            <option value="date">按日期</option>
          </select>
        </label>
        {isPost && (
          <button className="archive-switch" aria-label={view === 'boxes' ? '切换为清单' : '切换为收纳盒'}
            onClick={() => { setSwipedId(null); setView(view === 'boxes' ? 'list' : 'boxes') }}>
            {view === 'boxes' ? <List size={20} /> : <LayoutGrid size={19} />}
          </button>
        )}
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
      <div className={isPost ? 'archive-items' : 'mt-3 space-y-2.5'} data-view={isPost && list.length ? view : undefined}>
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
          <div className={`flex flex-col items-center gap-3 text-center ${illustrated ? 'py-6' : 'py-14'}`}>
            {isPost && <Animal index={filtering ? 7 : 8} className="w-28" />}
            {isPuppy && <EmptyPuppy retired={tab === 'retired' && !filtering} />}
            <p className="text-sm text-ink-faint">
              {illustrated && filtering ? '没有找到符合条件的资产' : tab === 'active' ? '还没有在用的资产' : '没有已退役的资产'}
            </p>
            {illustrated && filtering ? (
              <button
                className="rounded-full bg-accent-soft px-4 py-2 text-sm font-semibold text-accent-ink"
                onClick={() => {
                  setQuery('')
                  setCat(null)
                }}
              >
                清除筛选
              </button>
            ) : tab === 'active' && (
              <div className="relative mt-2">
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

function SyncBadge({ sync, onRetry, illustrated }: { sync: string; onRetry: () => void; illustrated: boolean }) {
  const pending = useData(s => s.pending)
  if (['offline', 'error', 'conflict'].includes(sync)) {
    return (
      <button
        onClick={onRetry}
        className="flex items-center gap-1 rounded-full bg-danger-soft px-2.5 py-1 text-xs text-danger"
      >
        <CloudOff size={13} /> {sync === 'conflict' ? '冲突·选择版本' : sync === 'offline' ? (pending ? '离线·待同步' : '离线缓存') : '同步失败·重试'}
      </button>
    )
  }
  return (
    <span className="flex shrink-0 items-center gap-1.5 text-xs text-ink-faint">
      {illustrated ? (
        <CloudCheck size={17} className={sync === 'saving' ? 'text-amber-700 animate-pulse' : 'text-[#508664]'} />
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
      aria-pressed={active}
      className={`paper-chip flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs transition ${
        active ? 'bg-accent text-white shadow-xs' : 'bg-surface text-ink-soft shadow-sm'
      }`}
    >
      {isPuppy && active && <PuppyPawIcon className="size-3" />}
      {children}
    </button>
  )
}
