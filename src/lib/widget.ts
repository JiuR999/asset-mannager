import { useData } from '../store/data'
import { useAuth } from '../store/auth'
import { android } from './backup'

function update() {
  const { status, repoReady, db } = useData.getState()
  if (status !== 'ready' || !repoReady || !useAuth.getState().identity) {
    window.prompt('asset-widget', '')
    return
  }
  const active = db.assets.filter(a => !a.retiredAt)
  const show = localStorage.getItem('widget-money') === 'yes'
  const mode = localStorage.getItem('widget-mode') ?? 'daily'
  const assets = show ? active.map(a => [a.purchaseDate, a.price, a.name.slice(0, 24)]) : []
  window.prompt('asset-widget', JSON.stringify({ show, mode, assets }))
}

if (android) {
  useData.subscribe((state, prev) => {
    if (state.db !== prev.db || state.status !== prev.status || state.pending !== prev.pending) update()
  })
  useAuth.subscribe(() => window.prompt('asset-widget', ''))
  window.addEventListener('widget-change', update)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update() })
  if (!useAuth.getState().identity) update()
}
