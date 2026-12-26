import { useMemo, useState, type ReactNode } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { activeDays, dailyCost, fmtDaily, fmtMoney } from '../lib/cost'
import { chartPalette } from '../lib/color'
import { useCountUp } from '../lib/useCountUp'
import { useData } from '../store/data'
import { useTheme } from '../store/theme'
import SlidingTabs from '../components/SlidingTabs'
import { EmptyPuppy, PuppyBoneMedal, PuppySummary } from '../components/PuppyMascot'
import Thumb from '../components/Thumb'
import { Animal, Postcard } from '../components/Postcard'
type Scope = 'all' | 'active' | 'retired'

export default function Stats() {
  const db = useData((s) => s.db)
  const theme = useTheme((s) => s.theme)
  const isPuppy = theme === 'puppy'
  const illustrated = isPuppy || theme === 'post'
  const Summary = isPuppy ? PuppySummary : Postcard
  const customAccent = useTheme((s) => s.customAccent)
  const [scope, setScope] = useState<Scope>('all')
  const [year, setYear] = useState<string>('recent')

  const colors = useMemo(() => chartPalette(theme, customAccent), [theme, customAccent])

  const filtered = useMemo(
    () =>
      db.assets.filter((a) =>
        scope === 'all' ? true : scope === 'active' ? !a.retiredAt : !!a.retiredAt,
      ),
    [db.assets, scope],
  )

  const totalSpend = filtered.reduce((s, a) => s + a.price, 0)
  const activeCount = db.assets.filter((a) => !a.retiredAt).length
  const retiredList = db.assets.filter((a) => a.retiredAt)
  const nowDaily = db.assets.filter((a) => !a.retiredAt).reduce((s, a) => s + dailyCost(a), 0)
  const animatedSpend = useCountUp(totalSpend)
  const animatedDaily = useCountUp(nowDaily)
  const spendLabel = `总花费（${scope === 'all' ? '全部' : scope === 'active' ? '在用' : '已退役'}）`
  const avgService = retiredList.length
    ? Math.round(retiredList.reduce((s, a) => s + activeDays(a), 0) / retiredList.length)
    : 0

  const years = useMemo(() => {
    const ys = new Set(db.assets.map((a) => a.purchaseDate.slice(0, 4)))
    return [...ys].sort().reverse()
  }, [db.assets])

  const monthly = useMemo(() => {
    const map = new Map<string, number>()
    let keys: string[]
    if (year === 'recent') {
      const now = new Date()
      keys = Array.from({ length: 12 }, (_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1)
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      })
    } else {
      keys = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`)
    }
    for (const a of filtered) {
      const k = a.purchaseDate.slice(0, 7)
      if (keys.includes(k)) map.set(k, (map.get(k) ?? 0) + a.price)
    }
    return keys.map((k) => ({ month: `${Number(k.slice(5, 7))}月`, amount: map.get(k) ?? 0 }))
  }, [filtered, year])

  const byCategory = useMemo(() => {
    const map = new Map<string, number>()
    for (const a of filtered) {
      const key = a.categoryId ?? 'none'
      map.set(key, (map.get(key) ?? 0) + a.price)
    }
    return [...map.entries()]
      .map(([id, value]) => {
        const c = db.categories.find((x) => x.id === id)
        return { name: c?.name ?? '未分类', value }
      })
      .sort((a, b) => b.value - a.value)
  }, [filtered, db.categories])

  const top = useMemo(() => {
    const arr = [...filtered]
    if (scope === 'retired') {
      return arr.sort((a, b) => activeDays(b) - activeDays(a)).slice(0, 5)
    }
    return arr.sort((a, b) => dailyCost(b) - dailyCost(a)).slice(0, 5)
  }, [filtered, scope])

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 pb-28 pt-safe">
      <header className="pb-4 pt-5">
        <h1 className="text-lg font-bold">统计</h1>
      </header>

      {/* 范围切换 */}
      <SlidingTabs
        value={scope}
        onChange={setScope}
        options={[
          { key: 'all', label: '全部' },
          { key: 'active', label: '在用' },
          { key: 'retired', label: '已退役' },
        ]}
      />

      {/* 汇总卡 */}
      {illustrated ? (
        <div className="mt-3 mb-4">
          <Summary label={spendLabel} amount={fmtMoney(animatedSpend)} stats>
            <span>共 <b>{filtered.length}</b> 件</span>
            {scope === 'retired' ? (
              retiredList.length > 0 && <span>平均服役 <b>{avgService}</b> 天</span>
            ) : (
              <span>{scope === 'all' && `在用 ${activeCount} 件 · `}<b>{fmtDaily(animatedDaily)}</b>/天</span>
            )}
          </Summary>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-accent-soft p-4">
            <p className="text-[11px] text-ink-soft">{spendLabel}</p>
            <p className="mt-1 text-xl font-bold text-accent-ink">{fmtMoney(animatedSpend)}</p>
            <p className="text-[11px] text-ink-faint">{filtered.length} 件资产</p>
          </div>
          <div className="relative rounded-2xl bg-surface p-4 shadow-sm">
            <p className="text-[11px] text-ink-faint">每天合计消耗</p>
            <p className="mt-1 text-xl font-bold text-ink">{fmtDaily(animatedDaily)}</p>
            <p className="text-[11px] text-ink-faint">在用 {activeCount} 件</p>
          </div>
        </div>
      )}

      {retiredList.length > 0 && (!illustrated || scope === 'all') && (
        <div className="mt-2.5 rounded-2xl bg-surface-2 p-4 text-xs leading-relaxed text-ink-soft">
          已退役 <span className="font-semibold text-ink">{retiredList.length}</span> 件 · 总价值{' '}
          <span className="font-semibold text-ink">{fmtMoney(retiredList.reduce((s, a) => s + a.price, 0))}</span> ·
          平均服役 <span className="font-semibold text-ink">{avgService}</span> 天
        </div>
      )}

      {/* 月度趋势 */}
      <Section title="花费趋势">
        <div className="mb-3 flex justify-end">
          <select
            aria-label="花费趋势时段"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="rounded-lg bg-surface-2 px-2 py-1 text-xs text-ink-soft outline-none"
          >
            <option value="recent">近 12 个月</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y} 年
              </option>
            ))}
          </select>
        </div>
        {illustrated && monthly.every((m) => m.amount === 0) ? (
          <div className="clear-both flex flex-col items-center gap-2 py-6 text-sm text-ink-faint">
            {isPuppy ? <EmptyPuppy retired={scope === 'retired'} /> : <Animal index={7} className="w-24" />}
            这段时间没有花费记录
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthly} margin={{ top: illustrated ? 8 : 4, right: 4, left: 4, bottom: 0 }}>
              {illustrated && <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 4" />}
              <XAxis
                dataKey="month"
                tick={{ fontSize: 10, fill: illustrated ? 'var(--ink-faint)' : '#a3a3a3' }}
                axisLine={false}
                tickLine={false}
                interval={illustrated ? 0 : 'preserveStartEnd'}
                tickFormatter={illustrated ? (month: string) => month.replace('月', '').padStart(2, '0') : undefined}
              />
              <YAxis hide={!illustrated} width={42} tick={{ fontSize: 10, fill: 'var(--ink-faint)' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(0,0,0,0.03)' }}
                formatter={(v) => [fmtMoney(Number(v)), '花费']}
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: 12 }}
              />
              <Bar dataKey="amount" fill="var(--accent)" stroke={illustrated ? 'var(--accent-ink)' : 'none'} radius={[6, 6, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Section>

      {/* 分类占比 */}
      {byCategory.length > 0 && (
        <Section title="分类占比">
          <div className={`flex items-center ${illustrated ? 'flex-col sm:flex-row' : ''}`}>
            <div className={illustrated ? 'relative w-full sm:w-[45%]' : 'relative w-[45%]'}>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={byCategory}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="60%"
                    outerRadius="92%"
                    paddingAngle={5}
                    cornerRadius={10}
                    stroke="none"
                  >
                    {byCategory.map((_, i) => (
                      <Cell key={i} fill={colors[i % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v, n) => [fmtMoney(Number(v)), n as string]}
                    contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] text-ink-faint">总花费</span>
                <span className={`font-bold text-ink ${illustrated && fmtMoney(totalSpend).length > 10 ? 'max-w-20 text-center text-xs wrap-anywhere' : 'text-sm'}`}>{fmtMoney(totalSpend)}</span>
              </div>
            </div>
            <div className={`flex-1 space-y-1.5 pl-2 ${illustrated ? 'w-full min-w-0' : ''}`}>
              {byCategory.slice(0, 7).map((c, i) => (
                <div key={c.name} className="flex items-center gap-2 text-xs">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: colors[i % colors.length] }} />
                  <span className="flex-1 truncate text-ink-soft">{c.name}</span>
                  <span className="text-ink-faint">{Math.round((c.value / (totalSpend || 1)) * 100)}%</span>
                  <span className="min-w-16 text-right font-medium text-ink">{fmtMoney(c.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </Section>
      )}

      {/* TOP 5 */}
      {top.length > 0 && (
        <Section title={scope === 'retired' ? '服役最久 TOP 5' : '日均成本 TOP 5'}>
          <div className="space-y-2">
            {top.map((a, i) => (
              <div key={a.id} className="paper-row flex items-center gap-3 rounded-2xl bg-surface p-3 shadow-sm">
                {isPuppy && i < 3 ? (
                  <PuppyBoneMedal rank={i} />
                ) : (
                  <span className="w-4 text-center text-sm font-bold text-ink-faint">{i + 1}</span>
                )}
                <Thumb asset={a} className="size-10" iconSize={18} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{a.name}</p>
                  <p className="text-[11px] text-ink-faint">
                    {scope === 'retired' ? `服役 ${activeDays(a)} 天` : `已用 ${activeDays(a)} 天`} · {fmtMoney(a.price)}
                  </p>
                </div>
                {scope !== 'retired' && <span className="text-sm font-semibold text-accent-ink">{fmtDaily(dailyCost(a))}/天</span>}
                {scope === 'retired' && <span className="text-sm font-semibold text-ink-soft">{activeDays(a)} 天</span>}
              </div>
            ))}
          </div>
        </Section>
      )}

    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="stats-section mt-5 rounded-2xl bg-surface p-4 shadow-sm">
      <h2 className="mb-3 text-sm font-semibold text-ink">{title}</h2>
      {children}
    </div>
  )
}
