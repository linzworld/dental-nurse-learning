import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Plus,
  Search,
  Stethoscope,
  X,
  ZoomIn,
} from 'lucide-react'
import { CATEGORIES, CATEGORY_MAP } from '../data/seedContent'
import type { CategoryId, KnowledgeItem } from '../types/dental'

interface KnowledgeViewProps {
  items: KnowledgeItem[]
  bookmarkedIds: string[]
  initialCategory?: CategoryId | 'all'
  onToggleBookmark: (id: string) => void
  onAddKnowledge: (item: Omit<KnowledgeItem, 'id' | 'createdAt' | 'isCustom'>) => void
}

export function KnowledgeView({
  items,
  bookmarkedIds,
  initialCategory = 'all',
  onToggleBookmark,
  onAddKnowledge,
}: KnowledgeViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>(initialCategory)
  const [search, setSearch] = useState('')
  const [onlyBookmarked, setOnlyBookmarked] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [previewImage, setPreviewImage] = useState<{ src: string; title: string } | null>(null)

  // 新增表单状态
  const [formCategory, setFormCategory] = useState<CategoryId>('endodontics')
  const [formTitle, setFormTitle] = useState('')
  const [formSubtitle, setFormSubtitle] = useState('')
  const [formDifficulty, setFormDifficulty] = useState<'入门' | '常用' | '进阶'>('常用')
  const [formSummary, setFormSummary] = useState('')
  const [formStepsText, setFormStepsText] = useState('')
  const [formPitfallsText, setFormPitfallsText] = useState('')
  const [formPostOpText, setFormPostOpText] = useState('')
  const [formTags, setFormTags] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) return false
      if (onlyBookmarked && !bookmarkedIds.includes(item.id)) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        (item.subtitle ?? '').toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [items, selectedCategory, search, onlyBookmarked, bookmarkedIds])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formTitle.trim() || !formSummary.trim()) return

    const procedureSteps = formStepsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [step, nurseAction] = line.split(/[：:]/).map((s) => s.trim())
        return {
          step: step || line,
          nurseAction: nurseAction || '按诊室规范配合医生操作并做好强弱吸与器械传递。',
        }
      })

    onAddKnowledge({
      categoryId: formCategory,
      title: formTitle.trim(),
      subtitle: formSubtitle.trim() || undefined,
      difficulty: formDifficulty,
      summary: formSummary.trim(),
      indications: [],
      procedureSteps,
      postOpCare: formPostOpText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      pitfalls: formPitfallsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      tags: formTags
        .split(/[,，\s]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    })

    setFormTitle('')
    setFormSubtitle('')
    setFormSummary('')
    setFormStepsText('')
    setFormPitfallsText('')
    setFormPostOpText('')
    setFormTags('')
    setShowAddModal(false)
  }

  return (
    <div className="space-y-5">
      {/* 顶部标题与新增 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">牙科分类知识库</h1>
          <p className="text-sm text-slate-500">
            每个项目拆解为“医生步骤 vs 护士配合 + 术后医嘱 + 高频易错点”
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          新增知识点
        </button>
      </div>

      {/* 搜索 + 收藏过滤 */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索项目、缩写（如 RCT、MOD、排龈、硅橡胶）..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyBookmarked((v) => !v)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
            onlyBookmarked
              ? 'border-amber-300 bg-amber-50 text-amber-800'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${onlyBookmarked ? 'fill-amber-500 text-amber-500' : ''}`} />
          仅看收藏（{bookmarkedIds.length}）
        </button>
      </div>

      {/* 分类标签栏 */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            selectedCategory === 'all'
              ? 'bg-teal-600 text-white'
              : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
          }`}
        >
          全部 ({items.length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = items.filter((i) => i.categoryId === cat.id).length
          const active = selectedCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-teal-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat.shortName} ({count})
            </button>
          )
        })}
      </div>

      {/* 知识卡片列表 */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          没有找到匹配的知识点，换个关键词或点击右上角“新增知识点”录入。
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const cat = CATEGORY_MAP[item.categoryId]
            const isOpen = expandedId === item.id
            const isBookmarked = bookmarkedIds.includes(item.id)

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:border-teal-200"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setExpandedId(isOpen ? null : item.id)
                    }
                  }}
                  className="flex cursor-pointer items-start justify-between gap-3 p-4 sm:p-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {cat && (
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cat.badgeBg}`}
                        >
                          {cat.shortName}
                        </span>
                      )}
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {item.difficulty}
                      </span>
                      {item.isCustom && (
                        <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">
                          自定义
                        </span>
                      )}
                      {item.images && item.images.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          <ImageIcon className="h-3 w-3" />
                          含图解
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 text-base font-bold text-slate-900 sm:text-lg">
                      {item.title}
                    </h2>
                    {item.subtitle && (
                      <p className="text-xs font-medium text-slate-400">{item.subtitle}</p>
                    )}
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.summary}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onToggleBookmark(item.id)
                      }}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-amber-500"
                      aria-label="收藏知识点"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${isBookmarked ? 'fill-amber-500 text-amber-500' : ''}`}
                      />
                    </button>
                    <div className="rounded-lg p-1.5 text-slate-400">
                      {isOpen ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-4 border-t border-slate-100 bg-slate-50/50 p-4 sm:p-5">
                    {item.images && item.images.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-teal-700 uppercase">
                          <ImageIcon className="h-3.5 w-3.5" />
                          配台高清图解（点击放大）
                        </h3>
                        <div className="grid grid-cols-1 gap-3">
                          {item.images.map((src, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setPreviewImage({ src, title: item.title })}
                              className="group relative block overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xs transition hover:border-teal-300"
                            >
                              <img
                                src={src}
                                alt={item.title}
                                loading="lazy"
                                className="w-full object-contain"
                              />
                              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs transition group-hover:bg-teal-600">
                                <ZoomIn className="h-3.5 w-3.5" />
                                点击全屏查看
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.indications.length > 0 && (
                      <div>
                        <h3 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                          常见适应症 / 基础要点
                        </h3>
                        <ul className="mt-1.5 space-y-1 text-sm text-slate-700">
                          {item.indications.map((ind, idx) => (
                            <li key={idx}>• {ind}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {item.procedureSteps.length > 0 && (
                      <div>
                        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide text-teal-700 uppercase">
                          <Stethoscope className="h-3.5 w-3.5" />
                          操作步骤与护士配合要点
                        </h3>
                        <div className="space-y-2">
                          {item.procedureSteps.map((ps, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-slate-200/80 bg-white p-3"
                            >
                              <div className="text-sm font-semibold text-slate-900">{ps.step}</div>
                              <div className="mt-1 text-xs leading-relaxed text-teal-800">
                                护士配合：{ps.nurseAction}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.postOpCare.length > 0 && (
                      <div className="rounded-xl border border-sky-200/70 bg-sky-50/50 p-3.5">
                        <h3 className="text-xs font-bold text-sky-800">术后医嘱与宣教</h3>
                        <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-sky-900/90">
                          {item.postOpCare.map((c, idx) => (
                            <li key={idx}>• {c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {item.pitfalls.length > 0 && (
                      <div className="rounded-xl border border-rose-200/70 bg-rose-50/60 p-3.5">
                        <h3 className="flex items-center gap-1.5 text-xs font-bold text-rose-800">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          高频易错点与避坑提醒
                        </h3>
                        <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-rose-900/90">
                          {item.pitfalls.map((p, idx) => (
                            <li key={idx}>• {p}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-white px-2.5 py-0.5 text-[11px] text-slate-500 ring-1 ring-slate-200"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}

      {/* 知识图解全屏预览 */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/92 p-3 sm:p-6"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 pb-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="truncate text-sm font-bold sm:text-base">{previewImage.title}</div>
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="shrink-0 rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
              aria-label="关闭大图"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div
            className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={previewImage.src}
              alt={previewImage.title}
              className="max-h-full max-w-full rounded-xl object-contain shadow-2xl"
            />
          </div>
        </div>
      )}

      {/* 新增知识点弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">新增口腔知识点</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">所属分类</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as CategoryId)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">掌握难度</label>
                  <select
                    value={formDifficulty}
                    onChange={(e) => setFormDifficulty(e.target.value as '入门' | '常用' | '进阶')}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                  >
                    <option value="入门">入门</option>
                    <option value="常用">常用</option>
                    <option value="进阶">进阶</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">标题 *</label>
                <input
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="例如：正畸托槽粘接配合"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">副标题 / 英文缩写</label>
                <input
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  placeholder="例如：Bracket Bonding"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">一句话总结 *</label>
                <textarea
                  required
                  rows={2}
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  placeholder="简述这个项目的目标和核心概念..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  操作步骤与配合（每行一条，用冒号隔开“步骤：护士配合”）
                </label>
                <textarea
                  rows={3}
                  value={formStepsText}
                  onChange={(e) => setFormStepsText(e.target.value)}
                  placeholder={'酸蚀牙面：递酸蚀剂并计时 30 秒，准备强吸冲洗\n涂布底涂剂：递小毛刷与光固化灯'}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  易错点 / 避坑（每行一条）
                </label>
                <textarea
                  rows={2}
                  value={formPitfallsText}
                  onChange={(e) => setFormPitfallsText(e.target.value)}
                  placeholder="例如：粘接前必须彻底隔湿吹干，牙面呈白垩色"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  术后医嘱（每行一条）
                </label>
                <textarea
                  rows={2}
                  value={formPostOpText}
                  onChange={(e) => setFormPostOpText(e.target.value)}
                  placeholder="例如：粘完托槽 24 小时内吃软食，避免啃硬苹果"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">标签（逗号分隔）</label>
                <input
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  placeholder="正畸, 托槽, 隔湿"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700"
                >
                  保存知识点
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
