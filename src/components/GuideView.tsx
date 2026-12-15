import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, Circle, Clock, Compass, Images, Lightbulb } from 'lucide-react'
import { STUDY_ROADMAP } from '../data/seedContent'
import { VISUAL_GUIDES } from '../data/visualGuides'
import type { CategoryId } from '../types/dental'
import { VisualGuideGallery } from './VisualGuideGallery'

export type GuideSubTab = 'visual' | 'roadmap'

interface GuideViewProps {
  completedStepIds: string[]
  initialSubTab?: GuideSubTab
  onToggleStep: (stepId: string) => void
  onGoToCategory: (categoryId: CategoryId) => void
}

const PERMANENT_TEETH_NAMES: Record<number, string> = {
  1: '中切牙（大门牙）',
  2: '侧切牙',
  3: '尖牙（虎牙）',
  4: '第一前磨牙',
  5: '第二前磨牙',
  6: '第一磨牙（六龄齿）',
  7: '第二磨牙',
  8: '第三磨牙（智齿）',
}

const QUADRANT_INFO: Record<number, { label: string; isPrimary: boolean }> = {
  1: { label: '右上（患者右侧）', isPrimary: false },
  2: { label: '左上（患者左侧）', isPrimary: false },
  3: { label: '左下（患者左侧）', isPrimary: false },
  4: { label: '右下（患者右侧）', isPrimary: false },
}

export function GuideView({
  completedStepIds,
  initialSubTab = 'visual',
  onToggleStep,
  onGoToCategory,
}: GuideViewProps) {
  const [subTab, setSubTab] = useState<GuideSubTab>(initialSubTab)
  const [selectedTooth, setSelectedTooth] = useState<string>('26')

  useEffect(() => {
    setSubTab(initialSubTab)
  }, [initialSubTab])

  const progressPct = Math.round((completedStepIds.length / STUDY_ROADMAP.length) * 100)

  const stages = Array.from(new Set(STUDY_ROADMAP.map((s) => s.stage)))

  const selectedQuadrant = Number(selectedTooth[0])
  const selectedNum = Number(selectedTooth[1])

  return (
    <div className="space-y-6">
      {/* 子模式切换：高清配台图谱 vs 上手攻略 */}
      <div className="inline-flex w-full rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xs sm:w-auto">
        <button
          type="button"
          onClick={() => setSubTab('visual')}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition sm:flex-initial ${
            subTab === 'visual'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Images className="h-4 w-4" />
          高清配台图谱（{VISUAL_GUIDES.length} 张）
        </button>
        <button
          type="button"
          onClick={() => setSubTab('roadmap')}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition sm:flex-initial ${
            subTab === 'roadmap'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Compass className="h-4 w-4" />
          上手攻略 & FDI 牙位
        </button>
      </div>

      {subTab === 'visual' ? (
        <VisualGuideGallery onGoToCategory={onGoToCategory} />
      ) : (
        <>
          {/* 顶部进度卡片 */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-slate-900">口腔护士新手上手攻略</h1>
            <p className="mt-1 text-sm text-slate-500">
              按 4 个阶段循序渐进掌握诊室常规，每学完一项就打勾记录进度。
            </p>
          </div>
          <div className="rounded-xl bg-teal-50 px-3.5 py-2 text-right">
            <div className="text-lg font-bold text-teal-700">{progressPct}%</div>
            <div className="text-xs text-teal-600">
              已完成 {completedStepIds.length}/{STUDY_ROADMAP.length}
            </div>
          </div>
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-teal-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* FDI 牙位互动速查小工具 */}
      <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50/60 to-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">FDI 恒牙牙位交互速查</h2>
            <p className="text-xs text-slate-500">
              医生面对患者视角（左边是患者右侧 1、4 象限；右边是患者左侧 2、3 象限），点任意数字秒查牙名
            </p>
          </div>
          <div className="rounded-xl bg-teal-600 px-3.5 py-1.5 text-sm font-semibold text-white">
            {selectedTooth} = {QUADRANT_INFO[selectedQuadrant]?.label.slice(0, 2)}
            {PERMANENT_TEETH_NAMES[selectedNum]}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {/* 上颌 */}
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
              <span>1 象限 · 右上（医生左手侧）</span>
              <span>中线 →</span>
            </div>
            <div className="grid grid-cols-8 gap-1">
              {[8, 7, 6, 5, 4, 3, 2, 1].map((n) => {
                const code = `1${n}`
                const active = selectedTooth === code
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedTooth(code)}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-teal-50'
                    }`}
                  >
                    {code}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
              <span>← 中线</span>
              <span>2 象限 · 左上（医生右手侧）</span>
            </div>
            <div className="grid grid-cols-8 gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
                const code = `2${n}`
                const active = selectedTooth === code
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedTooth(code)}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-teal-50'
                    }`}
                  >
                    {code}
                  </button>
                )
              })}
            </div>
          </div>

          {/* 下颌 */}
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
              <span>4 象限 · 右下（医生左手侧）</span>
              <span>中线 →</span>
            </div>
            <div className="grid grid-cols-8 gap-1">
              {[8, 7, 6, 5, 4, 3, 2, 1].map((n) => {
                const code = `4${n}`
                const active = selectedTooth === code
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedTooth(code)}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-teal-50'
                    }`}
                  >
                    {code}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
              <span>← 中线</span>
              <span>3 象限 · 左下（医生右手侧）</span>
            </div>
            <div className="grid grid-cols-8 gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
                const code = `3${n}`
                const active = selectedTooth === code
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedTooth(code)}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 hover:bg-teal-50'
                    }`}
                  >
                    {code}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 分阶段攻略列表 */}
      <div className="space-y-5">
        {stages.map((stage) => {
          const items = STUDY_ROADMAP.filter((s) => s.stage === stage)
          return (
            <div key={stage} className="space-y-3">
              <h2 className="text-sm font-bold text-teal-800">{stage}</h2>
              <div className="space-y-3">
                {items.map((step) => {
                  const done = completedStepIds.includes(step.id)
                  return (
                    <div
                      key={step.id}
                      className={`rounded-2xl border p-4 transition ${
                        done
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-slate-200/80 bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleStep(step.id)}
                          className="mt-0.5 shrink-0 text-teal-600 transition hover:scale-105"
                          aria-label={done ? '标记为未完成' : '标记为已完成'}
                        >
                          {done ? (
                            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                          ) : (
                            <Circle className="h-6 w-6 text-slate-300 hover:text-teal-500" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3
                              className={`text-base font-bold ${
                                done ? 'text-slate-500 line-through' : 'text-slate-900'
                              }`}
                            >
                              {step.title}
                            </h3>
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                              <Clock className="h-3.5 w-3.5" />
                              约 {step.estimatedMinutes} 分钟
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-slate-600">{step.summary}</p>
                          <div className="mt-3 rounded-xl bg-slate-50/90 p-3">
                            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                              <Lightbulb className="h-3.5 w-3.5" />
                              实操重点
                            </div>
                            <ul className="space-y-1 text-xs leading-relaxed text-slate-600">
                              {step.tips.map((tip, idx) => (
                                <li key={idx}>• {tip}</li>
                              ))}
                            </ul>
                          </div>
                          {step.relatedCategoryId && (
                            <button
                              type="button"
                              onClick={() => onGoToCategory(step.relatedCategoryId!)}
                              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
                            >
                              前往对应知识分类学习
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
        </>
      )}
    </div>
  )
}
