import { useRef, useState } from 'react'
import { Download, Upload, Undo2 } from 'lucide-react'
import { android, decodeBackup, exportBackup } from '../lib/backup'
import { useData } from '../store/data'
import { useAuth } from '../store/auth'
import WidgetSettings from './WidgetSettings'
import { toast } from '../store/toast'

export default function DataTools() {
  const { db, space, pending, error, canUndo, restore, undo, sync, retrySync } = useData()
  const identity = useAuth(s => s.identity)!
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState('')

  async function run(action: () => Promise<void>) {
    setBusy('正在处理…')
    try { await action() }
    catch (e) { toast(e instanceof Error && !(e instanceof SyntaxError || e instanceof TypeError) ? e.message : '文件无效，请检查备份', 'error') }
    finally { setBusy('') }
  }

  async function importFile(file: File) {
    const backup = await decodeBackup(file)
    if (useData.getState().db !== db || useAuth.getState().identity !== identity) throw new Error('账本已变化，请重选文件')
    if (!confirm('从「' + backup.source + '」恢复 ' + backup.db.assets.length + ' 件资产、' +
      backup.db.categories.length + ' 个分类、' + backup.pictures.size + ' 张图片？\n将替换「' + space +
      '」当前的 ' + db.assets.length + ' 件资产和头像，联网后同步到云端。仅保留最近一次替换前的快照。')) return
    await restore(backup.db, backup.pictures)
    toast('已恢复到本机')
  }

  return <section className="mt-3 space-y-3 rounded-2xl bg-surface p-4 text-sm shadow-sm">
    <h2 className="font-semibold">离线与备份</h2>
    <button className="text-accent-ink" onClick={retrySync} disabled={sync === 'saving'}>
      {sync === 'conflict' ? '云端有更新 · 选择版本' : sync === 'saving' ? '同步中…' :
        pending ? '本机有待上传修改 · 重试' : sync === 'synced' ? '已同步 · 刷新' : '本机缓存 · 重试同步'}
    </button>
    {sync === 'error' && <p className="text-xs text-danger">{error}</p>}
    <p className="text-xs leading-relaxed text-ink-faint">断网时可查看和编辑已缓存账本。重新联网后，打开对应空间自动同步。卸载前请确认已同步或导出备份。</p>
    <fieldset disabled={!!busy} className="space-y-3 text-ink-soft">
      <button className="flex items-center gap-2" onClick={() => run(() => exportBackup(db, space, identity, setBusy))}>
        <Download size={16}/>导出完整备份（含照片）</button>
      <input hidden ref={input} type="file" accept=".json,application/json" onChange={e => {
        const file = e.target.files?.[0]
        e.target.value = ''
        if (file) void run(() => importFile(file))
      }}/>
      <button className="flex items-center gap-2" onClick={() => input.current?.click()}><Upload size={16}/>从 JSON 恢复</button>
      {canUndo && <button className="flex items-center gap-2" onClick={() => {
        if (confirm('恢复到上次替换前的账本？此后的修改将丢失，并同步到云端。')) void run(undo)
      }}><Undo2 size={16}/>撤销上次替换</button>}
    </fieldset>
    <p className="text-xs leading-relaxed text-ink-faint">{busy || '备份为明文 JSON，最大 64 MB，请妥善保管。旧版文件仅含图片路径。'}</p>
    {android && <WidgetSettings />}
  </section>
}
