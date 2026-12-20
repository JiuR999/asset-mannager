import { Check, Sparkles, X } from 'lucide-react'

interface UpdateDialogProps {
  version: string
  notes: string[]
  apkUrl?: string
  onRefresh: () => void
  onLater: () => void
}

export default function UpdateDialog({ version, notes, apkUrl, onRefresh, onLater }: UpdateDialogProps) {
  const content = notes.length > 0 ? notes : ['优化应用体验与稳定性', '修复已知问题，建议重新打开应用完成更新']
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-ink/35 px-5 py-8 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="update-title">
      <div className="w-full max-w-sm overflow-hidden rounded-[2rem] border border-white/60 bg-surface shadow-2xl">
        <div className="relative overflow-hidden bg-gradient-to-br from-hero-from to-hero-to px-6 pb-7 pt-8 text-white">
          <div className="absolute -right-8 -top-10 size-32 rounded-full bg-white/15" />
          <div className="relative flex items-center gap-2 text-sm font-medium text-white/85"><Sparkles size={16} /> 新版本已准备好</div>
          <h2 id="update-title" className="relative mt-2 text-2xl font-bold">彦豆小库 {version}</h2>
          <p className="relative mt-1 text-xs text-white/75">感谢使用，打开后即可体验这次更新</p>
          <button onClick={onLater} aria-label="稍后再说" className="absolute right-4 top-4 rounded-full p-2 text-white/80 hover:bg-white/15"><X size={18} /></button>
        </div>
        <div className="p-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint">更新内容</p>
          <ul className="space-y-3">
            {content.map((item, index) => <li key={`${item}-${index}`} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft"><Check size={17} className="mt-0.5 shrink-0 text-accent" />{item}</li>)}
          </ul>
          <div className="mt-6 flex gap-2">
            <button onClick={onLater} className="flex-1 rounded-2xl border border-line bg-surface-2 py-3 text-sm font-medium text-ink-soft">稍后再说</button>
            {apkUrl ? (
              <a href={apkUrl} download className="flex-1 rounded-2xl bg-accent py-3 text-center text-sm font-semibold text-white shadow-sm">下载更新</a>
            ) : (
              <button onClick={onRefresh} className="flex-1 rounded-2xl bg-accent py-3 text-sm font-semibold text-white shadow-sm">立即刷新</button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
