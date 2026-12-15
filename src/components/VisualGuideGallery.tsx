import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react'
import {
  VISUAL_GUIDES,
  VISUAL_GUIDE_GROUPS,
  type VisualGuideGroup,
  type VisualGuideItem,
} from '../data/visualGuides'
import type { CategoryId } from '../types/dental'

interface VisualGuideGalleryProps {
  onGoToCategory?: (categoryId: CategoryId) => void
}

export function VisualGuideGallery({ onGoToCategory }: VisualGuideGalleryProps) {
  const [selectedGroup, setSelectedGroup] = useState<VisualGuideGroup>('all')
  const [lightboxItem, setLightboxItem] = useState<VisualGuideItem | null>(null)

  const filtered =
    selectedGroup === 'all'
      ? VISUAL_GUIDES
      : VISUAL_GUIDES.filter((item) => item.group === selectedGroup)

  const currentIndex = lightboxItem
    ? filtered.findIndex((item) => item.id === lightboxItem.id)
    : -1

  useEffect(() => {
    if (!lightboxItem) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null)
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setLightboxItem(filtered[currentIndex - 1])
      } else if (e.key === 'ArrowRight' && currentIndex >= 0 && currentIndex < filtered.length - 1) {
        setLightboxItem(filtered[currentIndex + 1])
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxItem, currentIndex, filtered])

  return (
    <div className="space-y-5">
      {/* 顶部说明横幅 */}
      <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50/80 via-white to-emerald-50/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
              <Sparkles className="h-3.5 w-3.5" />
              全彩配台图解 · 点击任意图片可全屏放大
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900 sm:text-xl">
              口腔科高频治疗与手术配台高清图谱（8 张）
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              涵盖全局记忆框架、四手站位基础盘，以及临床占 85% 以上的 6 大高频配台项目，手机／平板横屏看更清晰。
            </p>
          </div>
        </div>

        {/* 分类筛选 */}
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          {VISUAL_GUIDE_GROUPS.map((g) => {
            const active = selectedGroup === g.id
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGroup(g.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                {g.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* 图谱卡片网格 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:border-teal-300 hover:shadow-sm"
          >
            {/* 可点击放大的高清图 */}
            <button
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group relative block aspect-video w-full overflow-hidden bg-slate-100 text-left focus:outline-none"
            >
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />
              <div className="absolute top-3 left-3 rounded-lg bg-slate-900/75 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
                图 {item.order} / {VISUAL_GUIDES.length}
              </div>
              <div className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-xs backdrop-blur-xs transition group-hover:bg-teal-600 group-hover:text-white">
                <ZoomIn className="h-3.5 w-3.5" />
                点图放大
              </div>
            </button>

            {/* 文字精要 */}
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
              <p className="mt-0.5 text-xs text-slate-500">{item.subtitle}</p>

              <div className="mt-3 rounded-xl border border-amber-200/70 bg-amber-50/70 px-3 py-2 text-xs font-semibold text-amber-900">
                {item.mnemonic}
              </div>

              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600">
                {item.keyPoints.map((pt, idx) => (
                  <li key={idx} className="flex gap-1.5">
                    <span className="font-bold text-teal-600">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              {onGoToCategory && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => onGoToCategory(item.categoryId)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                  >
                    查看对应详细文字步骤与易错点
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* 全屏高清灯箱 */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/92 p-3 sm:p-6"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 pb-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <div className="truncate text-sm font-bold sm:text-base">
                图 {lightboxItem.order}：{lightboxItem.title}
              </div>
              <div className="truncate text-xs text-teal-300">{lightboxItem.mnemonic}</div>
            </div>
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="shrink-0 rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
              aria-label="关闭大图"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {currentIndex > 0 && (
              <button
                type="button"
                onClick={() => setLightboxItem(filtered[currentIndex - 1])}
                className="absolute left-1 z-10 rounded-full bg-slate-900/75 p-2.5 text-white ring-1 ring-white/20 transition hover:bg-teal-600 sm:left-3"
                aria-label="上一张"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={lightboxItem.imageUrl}
              alt={lightboxItem.title}
              className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
            />

            {currentIndex >= 0 && currentIndex < filtered.length - 1 && (
              <button
                type="button"
                onClick={() => setLightboxItem(filtered[currentIndex + 1])}
                className="absolute right-1 z-10 rounded-full bg-slate-900/75 p-2.5 text-white ring-1 ring-white/20 transition hover:bg-teal-600 sm:right-3"
                aria-label="下一张"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          <div className="pt-2 text-center text-xs text-slate-400">
            第 {currentIndex + 1} / {filtered.length} 张 · 点击空白处或按 ESC 关闭 · 支持键盘 ← / → 切换
          </div>
        </div>
      )}
    </div>
  )
}
