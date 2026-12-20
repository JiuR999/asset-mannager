import { useState } from 'react'
import { LayoutGrid } from 'lucide-react'
import { useData } from '../store/data'
import { activeDays, dailyCost, totalDaily } from '../lib/cost'
import type { Asset } from '../types'

const modes = { daily: '日均成本', price: '购入金额', recent: '最近购入', age: '使用时长' }
type Mode = keyof typeof modes
const money = (n: number) => '¥' + n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const score = (a: Asset, mode: Mode) => {
  switch (mode) {
    case 'age': return activeDays(a)
    case 'price': return a.price
    case 'recent': return Date.parse(a.purchaseDate)
    case 'daily': return dailyCost(a)
  }
}
function label(a: Asset, mode: Mode) {
  if (mode === 'age') return activeDays(a) + '天'
  if (mode === 'recent') return a.purchaseDate.slice(5)
  const n = score(a, mode)
  return '¥' + (n >= 10000 ? (n / 10000).toFixed(1) + '万' : n.toFixed(n >= 100 ? 0 : 2))
}

export default function WidgetSettings() {
  const [visible, setVisible] = useState(localStorage.getItem('widget-money') === 'yes')
  const [mode, setMode] = useState<Mode>(() => {
    const saved = localStorage.getItem('widget-mode')
    return saved && Object.hasOwn(modes, saved) ? saved as Mode : 'daily'
  })
  const [wide, setWide] = useState(true)
  const assets = useData(s => s.db.assets).filter(a => !a.retiredAt)
  const top = visible ? assets.sort((a,b) => score(b, mode) - score(a, mode)).slice(0, 3) : []
  const total = visible ? money(assets.reduce((sum, a) => sum + a.price, 0)) : '¥ ••••'
  const daily = visible ? money(totalDaily(assets)) : '¥ ••••'

  function change(key: string, value: string) {
    localStorage.setItem(key, value)
    window.dispatchEvent(new Event('widget-change'))
  }
  return <div className="space-y-3 border-t border-line pt-4">
    <h2 className="flex items-center gap-2 font-semibold"><LayoutGrid size={16}/>桌面小组件</h2>
    <div className="flex rounded-xl bg-surface-2 p-1">
      {[false,true].map(long => <button key={String(long)} aria-pressed={wide === long}
        onClick={() => setWide(long)}
        className={'flex-1 rounded-lg py-2 text-xs ' + (wide === long ? 'bg-surface font-semibold text-accent-ink shadow-sm' : 'text-ink-faint')}>
        {long ? '长款排行 4 × 2' : '方形概览 2 × 2'}
      </button>)}
    </div>
    <div className="flex min-h-40 items-center justify-center rounded-2xl bg-surface-2 p-2">
      <div className={'widget-sample ' + (wide ? 'wide' : '')}>
        <div className="flex min-w-0 flex-1 flex-col justify-evenly">
          <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
            <span className="shrink-0">总金额</span>
            <img className="min-w-0 max-w-[60%]" width="62" src="/widget-pups.svg" alt=""/>
          </div>
          <strong style={{ fontSize: 'min(24px, ' + (wide ? 84 : 174) / total.length + 'cqw)' }}>{total}</strong>
          <span className="self-start rounded-full bg-[#ffdc85] px-1.5 py-0.5 text-[10px] font-bold">日均成本</span>
          <strong style={{ fontSize: 'min(19px, ' + (wide ? 84 : 174) / daily.length + 'cqw)' }} className="text-[#196b5b]">{daily}</strong>
        </div>
        {wide && <div className="my-1 flex min-w-0 flex-[1.07] flex-col justify-around border-l border-[#a2754636] pl-2.5">
          <b className="truncate text-xs">{!visible ? '明细已隐藏' : !top.length ? '暂无在用资产' : modes[mode] + ' · TOP 3'}</b>
          {[0,1,2].map(i => <div key={i} className="flex items-center gap-1 text-[11px]">
            <b className="text-[10px] text-[#b45a29]">0{i + 1}</b>
            <span className="flex-1 truncate">{visible ? top[i]?.name : '••••'}</span>
            <b className="text-[#196b5b]">{top[i] ? label(top[i], mode) : '—'}</b>
          </div>)}
        </div>}
      </div>
    </div>
    {wide && <div className="grid grid-cols-2 gap-2">
      {(Object.keys(modes) as Mode[]).map(key => <button key={key} aria-pressed={mode === key}
        className={'rounded-xl border py-2 text-xs ' + (key === mode ? 'border-accent bg-accent-soft font-semibold text-accent-ink' : 'border-line text-ink-soft')}
        onClick={() => { setMode(key); change('widget-mode', key) }}>{modes[key]}</button>)}
    </div>}
    <label className="flex items-center justify-between">桌面显示金额和资产名称
      <input type="checkbox" className="size-5 accent-accent" checked={visible} onChange={e => {
        setVisible(e.target.checked)
        change('widget-money', e.target.checked ? 'yes' : 'no')
      }}/>
    </label>
    <p className="text-xs leading-relaxed text-ink-faint">长按桌面空白处 → 小组件 → 彦豆小库，可同时添加两款。仅统计当前空间的在用资产，所有长款共用所选排行。</p>
  </div>
}
