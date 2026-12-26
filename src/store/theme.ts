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

/** 本机可用的字体组合，避免依赖远程字体服务。 */
export type FontId = 'system' | 'zcool-kuaile' | 'long-cang' | 'lxgw-wenkai'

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
    { name: 'asset-theme' },
  ),
)
