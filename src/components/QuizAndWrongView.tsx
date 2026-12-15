import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Bookmark,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Plus,
  RotateCcw,
  Shuffle,
  X,
  XCircle,
} from 'lucide-react'
import { CATEGORIES, CATEGORY_MAP } from '../data/seedContent'
import { uploadOrEncodeImage } from '../lib/storage'
import type { CategoryId, QuestionType, QuizQuestion, WrongRecord } from '../types/dental'

interface QuizAndWrongViewProps {
  questions: QuizQuestion[]
  wrongRecords: Record<string, WrongRecord>
  bookmarkedQuestionIds: string[]
  userId?: string
  onRecordAnswer: (questionId: string, selected: number[], isCorrect: boolean) => void
  onToggleMastered: (questionId: string, mastered: boolean) => void
  onUpdateWrongNote: (questionId: string, note: string) => void
  onToggleBookmarkQuestion: (questionId: string) => void
  onAddQuestion: (q: Omit<QuizQuestion, 'id' | 'isCustom'>) => void
}

export function QuizAndWrongView({
  questions,
  wrongRecords,
  bookmarkedQuestionIds,
  userId,
  onRecordAnswer,
  onToggleMastered,
  onUpdateWrongNote,
  onToggleBookmarkQuestion,
  onAddQuestion,
}: QuizAndWrongViewProps) {
  const [subTab, setSubTab] = useState<'practice' | 'wrong'>('practice')
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all')
  const [wrongFilter, setWrongFilter] = useState<'active' | 'mastered' | 'bookmarked'>('active')

  // 刷题会话状态
  const [sessionIds, setSessionIds] = useState<string[] | null>(null)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selectedOptions, setSelectedOptions] = useState<number[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [sessionStats, setSessionStats] = useState({ total: 0, correct: 0 })

  // 新增题目弹窗
  const [showAddModal, setShowAddModal] = useState(false)
  const [qCategory, setQCategory] = useState<CategoryId>('endodontics')
  const [qType, setQType] = useState<QuestionType>('single')
  const [qDifficulty, setQDifficulty] = useState<'入门' | '常用' | '进阶'>('常用')
  const [qText, setQText] = useState('')
  const [qOptionsRaw, setQOptionsRaw] = useState('')
  const [qAnswerInput, setQAnswerInput] = useState('A')
  const [qExplanation, setQExplanation] = useState('')
  const [qImageUrl, setQImageUrl] = useState<string | undefined>(undefined)
  const [uploading, setUploading] = useState(false)

  const activeWrongList = useMemo(
    () =>
      questions.filter((q) => {
        const rec = wrongRecords[q.id]
        return rec && !rec.mastered
      }),
    [questions, wrongRecords]
  )

  const masteredWrongList = useMemo(
    () =>
      questions.filter((q) => {
        const rec = wrongRecords[q.id]
        return rec && rec.mastered
      }),
    [questions, wrongRecords]
  )

  const bookmarkedList = useMemo(
    () => questions.filter((q) => bookmarkedQuestionIds.includes(q.id)),
    [questions, bookmarkedQuestionIds]
  )

  const filteredQuestions = useMemo(() => {
    if (sessionIds) {
      const map = new Map(questions.map((q) => [q.id, q]))
      return sessionIds.map((id) => map.get(id)).filter((q): q is QuizQuestion => Boolean(q))
    }
    return questions.filter(
      (q) => categoryFilter === 'all' || q.categoryId === categoryFilter
    )
  }, [questions, categoryFilter, sessionIds])

  const currentQuestion = filteredQuestions[currentIdx] ?? filteredQuestions[0]

  const resetQuestionState = (nextIdx: number) => {
    setCurrentIdx(nextIdx)
    setSelectedOptions([])
    setSubmitted(false)
  }

  const startPracticeWithIds = (ids: string[]) => {
    if (ids.length === 0) return
    setSessionIds(ids)
    setSessionStats({ total: 0, correct: 0 })
    resetQuestionState(0)
    setSubTab('practice')
  }

  const handleShuffle = () => {
    const base = questions
      .filter((q) => categoryFilter === 'all' || q.categoryId === categoryFilter)
      .map((q) => q.id)
    for (let i = base.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[base[i], base[j]] = [base[j], base[i]]
    }
    startPracticeWithIds(base)
  }

  const toggleOption = (idx: number) => {
    if (submitted || !currentQuestion) return
    if (currentQuestion.type === 'multiple') {
      setSelectedOptions((prev) =>
        prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx].sort()
      )
    } else {
      setSelectedOptions([idx])
    }
  }

  const handleSubmitAnswer = () => {
    if (!currentQuestion || selectedOptions.length === 0 || submitted) return
    const expected = [...currentQuestion.answer].sort().join(',')
    const actual = [...selectedOptions].sort().join(',')
    const isCorrect = expected === actual

    setSubmitted(true)
    setSessionStats((prev) => ({
      total: prev.total + 1,
      correct: prev.correct + (isCorrect ? 1 : 0),
    }))
    onRecordAnswer(currentQuestion.id, selectedOptions, isCorrect)
  }

  const handleUploadQImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadOrEncodeImage(file, userId)
      setQImageUrl(url)
    } finally {
      setUploading(false)
    }
  }

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault()
    if (!qText.trim()) return

    const options =
      qType === 'boolean'
        ? ['正确', '错误']
        : qOptionsRaw
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)

    if (options.length < 2) return

    const letters = qAnswerInput
      .toUpperCase()
      .replace(/[^A-F]/g, '')
      .split('')
    const answerIndices = Array.from(
      new Set(
        letters
          .map((ch) => ch.charCodeAt(0) - 65)
          .filter((idx) => idx >= 0 && idx < options.length)
      )
    )

    onAddQuestion({
      categoryId: qCategory,
      type: qType,
      question: qText.trim(),
      imageUrl: qImageUrl,
      options,
      answer: answerIndices.length > 0 ? answerIndices : [0],
      explanation: qExplanation.trim() || '结合诊室实操规范记忆该知识点。',
      difficulty: qDifficulty,
    })

    setQText('')
    setQOptionsRaw('')
    setQAnswerInput('A')
    setQExplanation('')
    setQImageUrl(undefined)
    setShowAddModal(false)
  }

  const isCurrentCorrect =
    submitted &&
    currentQuestion &&
    [...currentQuestion.answer].sort().join(',') === [...selectedOptions].sort().join(',')

  const displayWrongList =
    wrongFilter === 'active'
      ? activeWrongList
      : wrongFilter === 'mastered'
        ? masteredWrongList
        : bookmarkedList

  return (
    <div className="space-y-5">
      {/* 顶部切换栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setSubTab('practice')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              subTab === 'practice'
                ? 'bg-white text-teal-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="h-4 w-4" />
            刷题练习
          </button>
          <button
            type="button"
            onClick={() => setSubTab('wrong')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              subTab === 'wrong'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <AlertCircle className="h-4 w-4" />
            错题本 ({activeWrongList.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          录一道新题
        </button>
      </div>

      {/* 刷题视图 */}
      {subTab === 'practice' && (
        <div className="space-y-4">
          {/* 分类与乱序控制 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => {
                  setSessionIds(null)
                  setCategoryFilter('all')
                  resetQuestionState(0)
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  !sessionIds && categoryFilter === 'all'
                    ? 'bg-teal-600 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200'
                }`}
              >
                全部题目 ({questions.length})
              </button>
              {CATEGORIES.map((c) => {
                const count = questions.filter((q) => q.categoryId === c.id).length
                if (count === 0) return null
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSessionIds(null)
                      setCategoryFilter(c.id)
                      resetQuestionState(0)
                    }}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      !sessionIds && categoryFilter === c.id
                        ? 'bg-teal-600 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200'
                    }`}
                  >
                    {c.shortName} ({count})
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Shuffle className="h-3.5 w-3.5" />
                随机抽题
              </button>
              {activeWrongList.length > 0 && (
                <button
                  type="button"
                  onClick={() => startPracticeWithIds(activeWrongList.map((q) => q.id))}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  专刷错题 ({activeWrongList.length})
                </button>
              )}
            </div>
          </div>

          {!currentQuestion ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              当前分类下还没有题目，点击右上角“录一道新题”或用 AI 批量导入题库。
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
              {/* 题目元信息 */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-teal-700">
                    第 {Math.min(currentIdx + 1, filteredQuestions.length)} /{' '}
                    {filteredQuestions.length} 题
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {currentQuestion.type === 'single'
                      ? '单选题'
                      : currentQuestion.type === 'multiple'
                        ? '多选题'
                        : '判断题'}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                      CATEGORY_MAP[currentQuestion.categoryId]?.badgeBg ?? ''
                    }`}
                  >
                    {CATEGORY_MAP[currentQuestion.categoryId]?.shortName}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {sessionStats.total > 0 && (
                    <span className="text-xs text-slate-400">
                      本次已答 {sessionStats.total} 题 · 对 {sessionStats.correct} 题
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleBookmarkQuestion(currentQuestion.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-amber-500"
                    aria-label="收藏本题"
                  >
                    <Bookmark
                      className={`h-4 w-4 ${
                        bookmarkedQuestionIds.includes(currentQuestion.id)
                          ? 'fill-amber-500 text-amber-500'
                          : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* 题干与图片 */}
              <h2 className="mt-4 text-base leading-relaxed font-bold text-slate-900 sm:text-lg">
                {currentQuestion.question}
              </h2>
              {currentQuestion.imageUrl && (
                <img
                  src={currentQuestion.imageUrl}
                  alt="题目插图"
                  className="mt-3 max-h-64 rounded-xl border border-slate-200 object-contain"
                />
              )}

              {/* 选项列表 */}
              <div className="mt-4 space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx)
                  const chosen = selectedOptions.includes(idx)
                  const isCorrectOpt = currentQuestion.answer.includes(idx)

                  let styleClass =
                    'border-slate-200 bg-white text-slate-800 hover:border-teal-300 hover:bg-teal-50/40'
                  if (!submitted && chosen) {
                    styleClass = 'border-teal-600 bg-teal-50 text-teal-900 ring-1 ring-teal-600'
                  } else if (submitted && isCorrectOpt) {
                    styleClass = 'border-emerald-500 bg-emerald-50 text-emerald-900'
                  } else if (submitted && chosen && !isCorrectOpt) {
                    styleClass = 'border-rose-400 bg-rose-50 text-rose-900'
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={submitted}
                      onClick={() => toggleOption(idx)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition ${styleClass}`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          chosen
                            ? 'bg-teal-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="flex-1 leading-relaxed">{opt}</span>
                      {submitted && isCorrectOpt && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      )}
                      {submitted && chosen && !isCorrectOpt && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* 提交与翻页按钮 */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => resetQuestionState(Math.max(0, currentIdx - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  上一题
                </button>

                {!submitted ? (
                  <button
                    type="button"
                    disabled={selectedOptions.length === 0}
                    onClick={handleSubmitAnswer}
                    className="rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700 disabled:opacity-40"
                  >
                    确认提交
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (currentIdx < filteredQuestions.length - 1) {
                        resetQuestionState(currentIdx + 1)
                      } else {
                        resetQuestionState(0)
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700"
                  >
                    {currentIdx < filteredQuestions.length - 1 ? '下一题' : '重新刷本组'}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* 解析卡片 */}
              {submitted && (
                <div
                  className={`mt-5 rounded-xl border p-4 ${
                    isCurrentCorrect
                      ? 'border-emerald-200 bg-emerald-50/60'
                      : 'border-rose-200 bg-rose-50/60'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {isCurrentCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span className="text-emerald-800">回答正确！</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-rose-600" />
                        <span className="text-rose-800">
                          答错了，已自动收入错题本（正确答案：
                          {currentQuestion.answer.map((i) => String.fromCharCode(65 + i)).join('、')}
                          ）
                        </span>
                      </>
                    )}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    解析：{currentQuestion.explanation}
                  </p>
                  {currentQuestion.relatedPoint && (
                    <div className="mt-2 text-[11px] font-medium text-slate-500">
                      关联考点：{currentQuestion.relatedPoint}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 错题本视图 */}
      {subTab === 'wrong' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setWrongFilter('active')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  wrongFilter === 'active'
                    ? 'bg-rose-600 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200'
                }`}
              >
                待消灭 ({activeWrongList.length})
              </button>
              <button
                type="button"
                onClick={() => setWrongFilter('mastered')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  wrongFilter === 'mastered'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200'
                }`}
              >
                已掌握 ({masteredWrongList.length})
              </button>
              <button
                type="button"
                onClick={() => setWrongFilter('bookmarked')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  wrongFilter === 'bookmarked'
                    ? 'bg-amber-500 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200'
                }`}
              >
                收藏难题 ({bookmarkedList.length})
              </button>
            </div>

            {displayWrongList.length > 0 && (
              <button
                type="button"
                onClick={() => startPracticeWithIds(displayWrongList.map((q) => q.id))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                重做当前列表 ({displayWrongList.length} 题)
              </button>
            )}
          </div>

          {displayWrongList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              {wrongFilter === 'active'
                ? '目前没有待复习的错题！去刷几道题检验一下吧。'
                : wrongFilter === 'mastered'
                  ? '还没有标记为“已掌握”的错题。'
                  : '还没有收藏的题目，刷题时点击右上角书签即可收藏。'}
            </div>
          ) : (
            <div className="space-y-3">
              {displayWrongList.map((q) => {
                const rec = wrongRecords[q.id]
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                            CATEGORY_MAP[q.categoryId]?.badgeBg ?? ''
                          }`}
                        >
                          {CATEGORY_MAP[q.categoryId]?.shortName}
                        </span>
                        {rec && (
                          <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                            累计错 {rec.wrongCount} 次
                          </span>
                        )}
                      </div>
                      {rec && (
                        <button
                          type="button"
                          onClick={() => onToggleMastered(q.id, !rec.mastered)}
                          className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                            rec.mastered
                              ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {rec.mastered ? '移回待复习' : '标记已掌握'}
                        </button>
                      )}
                    </div>

                    <h3 className="mt-2.5 text-sm font-bold text-slate-900 sm:text-base">
                      {q.question}
                    </h3>
                    <div className="mt-2 space-y-1 text-xs text-slate-600">
                      {q.options.map((opt, idx) => {
                        const isAns = q.answer.includes(idx)
                        return (
                          <div
                            key={idx}
                            className={`rounded-lg px-2.5 py-1.5 ${
                              isAns ? 'bg-emerald-50 font-semibold text-emerald-800' : ''
                            }`}
                          >
                            {String.fromCharCode(65 + idx)}. {opt}
                          </div>
                        )
                      })}
                    </div>

                    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                      <span className="font-semibold text-slate-800">解析：</span>
                      {q.explanation}
                    </div>

                    {rec && (
                      <div className="mt-3">
                        <input
                          type="text"
                          value={rec.personalNote ?? ''}
                          onChange={(e) => onUpdateWrongNote(q.id, e.target.value)}
                          placeholder="记一句自己的错题反思（自动保存）..."
                          className="w-full rounded-xl border border-slate-200 bg-amber-50/40 px-3 py-2 text-xs outline-none focus:border-teal-500"
                        />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* 录题弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">手动录入新试题</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateQuestion} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">分类</label>
                  <select
                    value={qCategory}
                    onChange={(e) => setQCategory(e.target.value as CategoryId)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-teal-500"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.shortName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">题型</label>
                  <select
                    value={qType}
                    onChange={(e) => setQType(e.target.value as QuestionType)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-teal-500"
                  >
                    <option value="single">单选题</option>
                    <option value="multiple">多选题</option>
                    <option value="boolean">判断题</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">难度</label>
                  <select
                    value={qDifficulty}
                    onChange={(e) => setQDifficulty(e.target.value as '入门' | '常用' | '进阶')}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-teal-500"
                  >
                    <option value="入门">入门</option>
                    <option value="常用">常用</option>
                    <option value="进阶">进阶</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">题干 *</label>
                <textarea
                  required
                  rows={2}
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder="输入题目内容（例如：图中这件器械的名称和用途是？）"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">题目配图（看图识器械可选）</label>
                <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 hover:border-teal-400">
                  <Camera className="h-4 w-4 text-teal-600" />
                  {uploading ? '处理图片中...' : '点击上传题目图片'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadQImage}
                    className="hidden"
                  />
                </label>
                {qImageUrl && (
                  <img
                    src={qImageUrl}
                    alt="题目预览"
                    className="mt-2 h-28 w-full rounded-xl object-contain"
                  />
                )}
              </div>

              {qType !== 'boolean' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    选项 *（每行一个选项，按 A/B/C/D 顺序）
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={qOptionsRaw}
                    onChange={(e) => setQOptionsRaw(e.target.value)}
                    placeholder={'排龈器\n根管口探针\n树脂充填器\n牙龈分离器'}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  正确答案（填字母，如单选填 B，多选填 ABC，判断 A=正确 / B=错误）
                </label>
                <input
                  required
                  value={qAnswerInput}
                  onChange={(e) => setQAnswerInput(e.target.value)}
                  placeholder="A"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">题目解析</label>
                <textarea
                  rows={2}
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  placeholder="解释为什么选这个答案..."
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
                  disabled={uploading}
                  className="rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  保存题目
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
