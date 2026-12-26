import './lib/widget'
import { Component, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// 例如统计页的异步脚本加载失败时，仍允许用户回到首页。
class AppBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main role="alert" className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <p>页面加载失败，请重试</p>
        <button className="rounded-full bg-ink px-5 py-2 text-bg" onClick={() => location.reload()}>重新加载</button>
        <a href="/" className="text-accent underline">返回首页</a>
      </main>
    )
  }
}

// 不用 StrictMode：开发态双挂载会让 webgl-liquid-glass 在同一 canvas 上二次 getContext
// （loseContext 后上下文不可恢复），着色器编译报 "Shader compile: null"
createRoot(document.getElementById('root')!).render(<AppBoundary><App /></AppBoundary>)
