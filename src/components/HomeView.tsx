import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Images,
  NotebookPen,
  Sparkles,
} from 'lucide-react'
import { CATEGORIES, STUDY_ROADMAP } from '../data/seedContent'
import { VISUAL_GUIDES } from '../data/visualGuides'
import type { AppDataset, CategoryId, TabKey } from '../types/dental'
import type { GuideSubTab } from './GuideView'

interface HomeViewProps {
  dataset: AppDataset
  onNavigate: (tab: TabKey, categoryId?: CategoryId, guideSubTab?: GuideSubTab) => void
  onOpenAiImport: () => void
}

export function HomeView({ dataset, onNavigate, onOpenAiImport }: HomeViewProps) {
  const completedSteps = dataset.progress.completedStepIds.length
  const totalSteps = STUDY_ROADMAP.length
  const guidePercent = Math.round((completedSteps / totalSteps) * 100)

  const activeWrongCount = Object.values(dataset.wrongRecords).filter((r) => !r.mastered).length
  const accuracy =
    dataset.progress.answeredCount > 0
      ? Math.round((dataset.progress.correctCount / dataset.progress.answeredCount) * 100)
      : 0

  const nextStep =
    STUDY_ROADMAP.find((s) => !dataset.progress.completedStepIds.includes(s.id)) ??
    STUDY_ROADMAP[STUDY_ROADMAP.length - 1]

  return (
    <div className="space-y-6">
      {/* 顶部欢迎卡片 */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 via-teal-600 to-emerald-600 p-6 text-white shadow-sm">
        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              国内口腔诊所实操向 · 随时查备台与刷题
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">
              今天也要轻松上手诊室跟台
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-teal-50/90">
              按阶段看攻略、对照演练备台清单、碎片时间刷 5 道题，平时拍的器械照片和笔记都能直接存进来。
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('guide', undefined, 'visual')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-700 shadow-sm transition hover:bg-teal-50 active:scale-[0.98]"
            >
              <Images className="h-4 w-4" />
              看 8 张高清配台图谱
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500/40 px-4 py-2.5 text-sm font-medium text-white ring-1 ring-white/30 transition hover:bg-teal-500/60"
            >
              开始刷题
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenAiImport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500/30 px-3.5 py-2.5 text-sm font-medium text-white ring-1 ring-white/25 transition hover:bg-teal-500/50"
            >
              AI 素材导入
            </button>
          </div>
        </div>
      </section>

      {/* 核心数据概览 */}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('guide')}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition hover:border-teal-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">上手攻略进度</span>
            <Compass className="h-4 w-4 text-teal-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">{guidePercent}%</span>
            <span className="text-xs text-slate-400">
              {completedSteps}/{totalSteps} 项
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-500 transition-all"
              style={{ width: `${guidePercent}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('quiz')}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition hover:border-teal-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">刷题正确率</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">
              {dataset.progress.answeredCount > 0 ? `${accuracy}%` : '--'}
            </span>
            <span className="text-xs text-slate-400">
              已练 {dataset.progress.answeredCount} 题
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">题库共 {dataset.questions.length} 题</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('quiz')}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition hover:border-rose-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">待消灭错题</span>
            <AlertCircle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">{activeWrongCount}</span>
            <span className="text-xs text-slate-400">道错题</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {activeWrongCount > 0 ? '点此进入错题本重做' : '太棒了，当前无未掌握错题'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('notes')}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs transition hover:border-teal-300"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">笔记与实拍</span>
            <NotebookPen className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900">{dataset.notes.length}</span>
            <span className="text-xs text-slate-400">条记录</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">支持拍照上传与分类检索</p>
        </button>
      </section>

      {/* 高清配台图谱专题入口 */}
      <section className="rounded-2xl border border-teal-200/80 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
              <Images className="h-3.5 w-3.5" />
              全彩图文速记 · 点击放大细看
            </div>
            <h2 className="mt-1.5 text-base font-bold text-slate-900">
              口腔科配台高清图谱（{VISUAL_GUIDES.length} 张全收录）
            </h2>
            <p className="text-xs text-slate-500">
              全景记忆、四手站位基础盘、补牙、根管 ISO 色标、拔牙时间轴摆台、牙冠修复、洗牙跟吸、种植牙无菌分区
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('guide', undefined, 'visual')}
            className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
          >
            打开全部图谱
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {VISUAL_GUIDES.slice(0, 4).map((vg) => (
            <button
              key={vg.id}
              type="button"
              onClick={() => onNavigate('guide', undefined, 'visual')}
              className="group overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 text-left transition hover:border-teal-300 hover:shadow-xs"
            >
              <div className="aspect-video w-full overflow-hidden bg-slate-100">
                <img
                  src={vg.imageUrl}
                  alt={vg.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-2">
                <div className="line-clamp-1 text-xs font-semibold text-slate-800">{vg.title}</div>
                <div className="mt-0.5 line-clamp-1 text-[11px] text-teal-700">{vg.mnemonic}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 下一步推荐任务 + 快捷入口 */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-teal-200/70 bg-teal-50/50 p-5 md:col-span-2">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
              推荐下一步学习
            </span>
            <span className="text-xs text-teal-700">约 {nextStep.estimatedMinutes} 分钟</span>
          </div>
          <h2 className="mt-2.5 text-lg font-bold text-slate-900">{nextStep.title}</h2>
          <p className="mt-1 text-sm text-slate-600">{nextStep.summary}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigate('guide', undefined, 'roadmap')}
              className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-700"
            >
              查看完整攻略
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            {nextStep.relatedCategoryId && (
              <button
                type="button"
                onClick={() => onNavigate('knowledge', nextStep.relatedCategoryId)}
                className="inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-2 text-xs font-medium text-teal-800 ring-1 ring-teal-200 transition hover:bg-teal-50"
              >
                看对应项目知识点
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-5">
          <h3 className="text-sm font-semibold text-slate-800">诊室高频快捷入口</h3>
          <button
            type="button"
            onClick={() => onNavigate('tray')}
            className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-teal-50 hover:text-teal-800"
          >
            <span className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-teal-600" />
              备台清单演练（{dataset.trays.length} 套）
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('knowledge')}
            className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-teal-50 hover:text-teal-800"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-sky-600" />
              口腔项目操作卡片（{dataset.knowledge.length} 篇）
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('notes')}
            className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-teal-50 hover:text-teal-800"
          >
            <span className="flex items-center gap-2">
              <NotebookPen className="h-4 w-4 text-indigo-600" />
              上传今日照片 / 写笔记
            </span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      </section>

      {/* 牙科分类导航 */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">按牙科分类学习</h2>
          <button
            type="button"
            onClick={() => onNavigate('knowledge')}
            className="text-xs font-medium text-teal-700 hover:underline"
          >
            查看全部 →
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const knowCount = dataset.knowledge.filter((k) => k.categoryId === cat.id).length
            const trayCount = dataset.trays.filter((t) => t.categoryId === cat.id).length
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate('knowledge', cat.id)}
                className="group rounded-2xl border border-slate-200/80 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-sm"
              >
                <span
                  className={`inline-block rounded-lg border px-2 py-0.5 text-xs font-semibold ${cat.badgeBg}`}
                >
                  {cat.name}
                </span>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                  {cat.description}
                </p>
                <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
                  <span>{knowCount} 篇知识</span>
                  <span>·</span>
                  <span>{trayCount} 套备台</span>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
