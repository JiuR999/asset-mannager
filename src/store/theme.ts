import type { PaperBg } from '../lib/paperBg'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeId =
  | 'normal'
  | 'glass'
  | 'liquid'
  | 'swiss'
  | 'biophilic'
  | 'softmed'
  | 'epaper'
  | 'epaper-pro'
  | 'puppy'
  | 'post'

/** 底部导航实现：css = 纯 CSS 弹簧拖拽版，webgl = 液态玻璃高光版 */
export type NavStyle = 'css' | 'webgl'

export const FONTS = [
  { id: 'system', label: '默认（跟随手机）', sample: '手机系统字体' },
  { id: 'zcool-kuaile', label: '站酷快乐体', sample: '今天元气满满' },
  { id: 'lxgw-wenkai', label: '霞鹜文楷', sample: '把日子写成诗' },
  { id: 'kn-maiyuan', label: '荆南麦圆体', sample: '奶油小泡芙' },
  { id: 'yozai', label: '悠哉字体', sample: '午后慢慢散步' },
  { id: 'xiaolai', label: '小赖字体', sample: '晴天日记本' },
  { id: 'zcool-xiaowei', label: '站酷小薇体', sample: '花间一封信' },
  { id: 'maoken-assorted-lite', label: '猫啃什锦黑 Lite', sample: '草莓涂鸦贴纸' },
] as const

export type FontId = (typeof FONTS)[number]['id']

interface ThemeState {
  theme: ThemeId
  postView: 'boxes' | 'list'
  postPaper: 'rabbit' | 'cat' | 'goose'
  setPostView: (postView: ThemeState['postView']) => void
  setPostPaper: (postPaper: ThemeState['postPaper']) => void
  /** 「普通 / 玻璃拟态 / 液态玻璃 / 线条小狗」主题的自定义主色（null = 各自默认色） */
  customAccent: string | null
  /** 「电子纸 Pro」的纸张背景（null = 跟随主题默认米白） */
  paperBg: PaperBg
  navStyle: NavStyle
  /** 全局圆角缩放倍数（1 = 主题默认） */
  radiusScale: number
  /** 高级交互动效开关（数字滚动、聚光灯、物理滑块、粒子反馈等） */
  motionEnhanced: boolean
  font: FontId
  setTheme: (theme: ThemeId) => void
  setCustomAccent: (hex: string | null) => void
  setPaperBg: (paperBg: PaperBg) => void
  setNavStyle: (navStyle: NavStyle) => void
  setRadiusScale: (radiusScale: number) => void
  setMotionEnhanced: (motionEnhanced: boolean) => void
  setFont: (font: FontId) => void
}

export const useTheme = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'puppy',
      postView: 'boxes',
      postPaper: 'goose',
      setPostView: (postView) => set({ postView }),
      setPostPaper: (postPaper) => set({ postPaper }),
      customAccent: null,
      paperBg: null,
      navStyle: 'css',
      radiusScale: 1,
      motionEnhanced: true,
      font: 'system',
      setTheme: (theme) => set({ theme, radiusScale: 1 }),
      setCustomAccent: (customAccent) => set({ customAccent }),
      setPaperBg: (paperBg) => set({ paperBg }),
      setNavStyle: (navStyle) => set({ navStyle }),
      setRadiusScale: (radiusScale) => set({ radiusScale }),
      setMotionEnhanced: (motionEnhanced) => set({ motionEnhanced }),
      setFont: (font) => set({ font }),
    }),
    {
      name: 'asset-theme',
      version: 1,
      migrate: (persisted) => {
        const saved = persisted as Partial<ThemeState>
        // 已下架的字体恢复为默认值，其他外观偏好保持不变。
        const font = FONTS.find((f) => f.id === saved.font)?.id ?? 'system'
        return { ...saved, font }
      },
    },
  ),
)
