import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  ClipboardCheck,
  Cloud,
  CloudOff,
  Compass,
  HelpCircle,
  Home,
  LogOut,
  NotebookPen,
  Sparkles,
} from 'lucide-react'
import { GuideView, type GuideSubTab } from './components/GuideView'
import { HomeView } from './components/HomeView'
import { KnowledgeView } from './components/KnowledgeView'
import { NotesView } from './components/NotesView'
import { PhoneLoginScreen } from './components/PhoneLoginScreen'
import { QuizAndWrongView } from './components/QuizAndWrongView'
import { AiImportModal, CloudSyncModal } from './components/SyncAndImportModal'
import { TrayAndInstrumentView } from './components/TrayAndInstrumentView'
import { mergeWithSeedDataset } from './data/seedContent'
import {
  type GistSyncConfig,
  loadGistConfig,
  loadLocalDataset,
  loadSavedPhone,
  pullFromGist,
  pushToGist,
  saveGistConfig,
  saveLocalDataset,
  savePhone,
  tryConsumeSyncConfigFromHash,
} from './lib/storage'
import type {
  AiImportPack,
  AppDataset,
  CategoryId,
  InstrumentItem,
  KnowledgeItem,
  QuizQuestion,
  StudyNote,
  TabKey,
  TraySetup,
} from './types/dental'

const NAV_ITEMS: { key: TabKey; label: string; icon: typeof Home }[] = [
  { key: 'home', label: '首页', icon: Home },
  { key: 'guide', label: '攻略', icon: Compass },
  { key: 'knowledge', label: '分类', icon: BookOpen },
  { key: 'tray', label: '备台', icon: ClipboardCheck },
  { key: 'quiz', label: '刷题', icon: HelpCircle },
  { key: 'notes', label: '笔记', icon: NotebookPen },
]

const DEFAULT_GIST_ID = (import.meta.env.VITE_DEFAULT_GIST_ID as string | undefined) ?? ''

export function App() {
  const [phone, setPhone] = useState<string>(() => loadSavedPhone())
  const [activeTab, setActiveTab] = useState<TabKey>('home')
  const [guideSubTab, setGuideSubTab] = useState<GuideSubTab>('visual')
  const [knowledgeInitCategory, setKnowledgeInitCategory] = useState<CategoryId | 'all'>('all')
  const [dataset, setDataset] = useState<AppDataset>(() =>
    mergeWithSeedDataset(loadLocalDataset(loadSavedPhone()))
  )
  const [showAiImport, setShowAiImport] = useState(false)
  const [showCloudModal, setShowCloudModal] = useState(false)

  const [gistConfig, setGistConfig] = useState<GistSyncConfig | null>(() => {
    const fromHash = tryConsumeSyncConfigFromHash()
    return fromHash ?? loadGistConfig()
  })
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>(
    gistConfig ? 'synced' : 'local'
  )
  const [syncError, setSyncError] = useState<string | undefined>(undefined)
  const [lastSyncTime, setLastSyncTime] = useState<string | undefined>(undefined)

  const cloudSyncTimer = useRef<number | null>(null)
  const skipNextCloudSave = useRef(false)

  const pullCloud = useCallback(async (cfg: GistSyncConfig, targetPhone: string) => {
    if (!targetPhone) return
    setSyncStatus('syncing')
    setSyncError(undefined)
    try {
      const cloud = await pullFromGist(cfg, targetPhone)
      if (cloud && Object.keys(cloud).length > 0) {
        skipNextCloudSave.current = true
        const merged = mergeWithSeedDataset(cloud)
        setDataset(merged)
        saveLocalDataset(targetPhone, merged)
      }
      setSyncStatus('synced')
      setLastSyncTime(new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }))
    } catch (err: unknown) {
      setSyncStatus('error')
      setSyncError(err instanceof Error ? err.message : '拉取云端数据失败')
    }
  }, [])

  // 登录或已绑定 Gist 时自动拉取该手机号对应的最新云端存档
  useEffect(() => {
    if (!gistConfig || !phone) return
    void pullCloud(gistConfig, phone)
  }, [gistConfig, phone, pullCloud])

  // 本地自动保存 + 已绑定 Gist 时防抖自动上传云端
  useEffect(() => {
    if (!phone) return
    saveLocalDataset(phone, dataset)

    if (!gistConfig) return
    if (skipNextCloudSave.current) {
      skipNextCloudSave.current = false
      return
    }

    if (cloudSyncTimer.current) {
      window.clearTimeout(cloudSyncTimer.current)
    }
    setSyncStatus('syncing')
    cloudSyncTimer.current = window.setTimeout(async () => {
      try {
        await pushToGist(gistConfig, phone, dataset)
        setSyncStatus('synced')
        setSyncError(undefined)
        setLastSyncTime(
          new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        )
      } catch (err: unknown) {
        setSyncStatus('error')
        setSyncError(err instanceof Error ? err.message : '上传云端失败')
      }
    }, 1200)

    return () => {
      if (cloudSyncTimer.current) window.clearTimeout(cloudSyncTimer.current)
    }
  }, [dataset, gistConfig, phone])

  const handlePhoneLogin = (nextPhone: string) => {
    savePhone(nextPhone)
    setPhone(nextPhone)
    skipNextCloudSave.current = true
    setDataset(mergeWithSeedDataset(loadLocalDataset(nextPhone)))
  }

  const handlePhoneLogout = () => {
    savePhone('')
    setPhone('')
  }

  const handleSaveGistConfig = async (cfg: GistSyncConfig) => {
    setSyncError(undefined)
    saveGistConfig(cfg)
    setGistConfig(cfg)
    if (phone) {
      await pullCloud(cfg, phone)
    }
  }

  const handleClearGistConfig = () => {
    saveGistConfig(null)
    setGistConfig(null)
    setSyncStatus('local')
    setSyncError(undefined)
  }

  const handlePushNow = async () => {
    if (!gistConfig || !phone) return
    setSyncStatus('syncing')
    setSyncError(undefined)
    try {
      await pushToGist(gistConfig, phone, dataset)
      setSyncStatus('synced')
      setLastSyncTime(new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }))
    } catch (err: unknown) {
      setSyncStatus('error')
      setSyncError(err instanceof Error ? err.message : '上传云端失败')
    }
  }

  const handleNavigate = (tab: TabKey, categoryId?: CategoryId, nextGuideSubTab?: GuideSubTab) => {
    if (tab === 'knowledge') {
      setKnowledgeInitCategory(categoryId ?? 'all')
    }
    if (tab === 'guide' && nextGuideSubTab) {
      setGuideSubTab(nextGuideSubTab)
    }
    setActiveTab(tab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleToggleStep = (stepId: string) => {
    setDataset((prev) => {
      const exists = prev.progress.completedStepIds.includes(stepId)
      const completedStepIds = exists
        ? prev.progress.completedStepIds.filter((id) => id !== stepId)
        : [...prev.progress.completedStepIds, stepId]
      return { ...prev, progress: { ...prev.progress, completedStepIds } }
    })
  }

  const handleToggleBookmarkKnowledge = (id: string) => {
    setDataset((prev) => {
      const exists = prev.progress.bookmarkedKnowledgeIds.includes(id)
      const bookmarkedKnowledgeIds = exists
        ? prev.progress.bookmarkedKnowledgeIds.filter((x) => x !== id)
        : [...prev.progress.bookmarkedKnowledgeIds, id]
      return { ...prev, progress: { ...prev.progress, bookmarkedKnowledgeIds } }
    })
  }

  const handleAddKnowledge = (item: Omit<KnowledgeItem, 'id' | 'createdAt' | 'isCustom'>) => {
    const created: KnowledgeItem = {
      ...item,
      id: `know-custom-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isCustom: true,
    }
    setDataset((prev) => ({ ...prev, knowledge: [created, ...prev.knowledge] }))
  }

  const handleAddTray = (tray: Omit<TraySetup, 'id' | 'createdAt' | 'isCustom'>) => {
    const created: TraySetup = {
      ...tray,
      id: `tray-custom-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isCustom: true,
    }
    setDataset((prev) => ({ ...prev, trays: [created, ...prev.trays] }))
  }

  const handleAddInstrument = (ins: Omit<InstrumentItem, 'id' | 'createdAt' | 'isCustom'>) => {
    const created: InstrumentItem = {
      ...ins,
      id: `ins-custom-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isCustom: true,
    }
    setDataset((prev) => ({ ...prev, instruments: [created, ...prev.instruments] }))
  }

  const handleRecordAnswer = (questionId: string, selected: number[], isCorrect: boolean) => {
    setDataset((prev) => {
      const nextWrong = { ...prev.wrongRecords }
      const existing = nextWrong[questionId]

      if (!isCorrect) {
        nextWrong[questionId] = {
          questionId,
          wrongCount: (existing?.wrongCount ?? 0) + 1,
          correctStreak: 0,
          lastWrongAnswer: selected,
          lastAttemptAt: new Date().toISOString(),
          mastered: false,
          personalNote: existing?.personalNote,
        }
      } else if (existing) {
        const nextStreak = existing.correctStreak + 1
        nextWrong[questionId] = {
          ...existing,
          correctStreak: nextStreak,
          lastAttemptAt: new Date().toISOString(),
          mastered: nextStreak >= 2 ? true : existing.mastered,
        }
      }

      return {
        ...prev,
        wrongRecords: nextWrong,
        progress: {
          ...prev.progress,
          answeredCount: prev.progress.answeredCount + 1,
          correctCount: prev.progress.correctCount + (isCorrect ? 1 : 0),
          lastStudyDate: new Date().toISOString().slice(0, 10),
        },
      }
    })
  }

  const handleToggleMastered = (questionId: string, mastered: boolean) => {
    setDataset((prev) => {
      const rec = prev.wrongRecords[questionId]
      if (!rec) return prev
      return {
        ...prev,
        wrongRecords: {
          ...prev.wrongRecords,
          [questionId]: { ...rec, mastered },
        },
      }
    })
  }

  const handleUpdateWrongNote = (questionId: string, personalNote: string) => {
    setDataset((prev) => {
      const rec = prev.wrongRecords[questionId]
      if (!rec) return prev
      return {
        ...prev,
        wrongRecords: {
          ...prev.wrongRecords,
          [questionId]: { ...rec, personalNote },
        },
      }
    })
  }

  const handleToggleBookmarkQuestion = (questionId: string) => {
    setDataset((prev) => {
      const exists = prev.progress.bookmarkedQuestionIds.includes(questionId)
      const bookmarkedQuestionIds = exists
        ? prev.progress.bookmarkedQuestionIds.filter((id) => id !== questionId)
        : [...prev.progress.bookmarkedQuestionIds, questionId]
      return { ...prev, progress: { ...prev.progress, bookmarkedQuestionIds } }
    })
  }

  const handleAddQuestion = (q: Omit<QuizQuestion, 'id' | 'isCustom'>) => {
    const created: QuizQuestion = {
      ...q,
      id: `q-custom-${Date.now()}`,
      isCustom: true,
    }
    setDataset((prev) => ({ ...prev, questions: [created, ...prev.questions] }))
  }

  const handleAddNote = (note: Omit<StudyNote, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString()
    const created: StudyNote = {
      ...note,
      id: `note-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    }
    setDataset((prev) => ({ ...prev, notes: [created, ...prev.notes] }))
  }

  const handleDeleteNote = (noteId: string) => {
    setDataset((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }))
  }

  const handleAiImport = (pack: AiImportPack) => {
    const now = new Date().toISOString()
    const newKnowledge: KnowledgeItem[] = (pack.knowledge ?? []).map((k, idx) => ({
      ...k,
      id: `know-ai-${Date.now()}-${idx}`,
      createdAt: now,
      isCustom: true,
    }))
    const newTrays: TraySetup[] = (pack.trays ?? []).map((t, idx) => ({
      ...t,
      id: `tray-ai-${Date.now()}-${idx}`,
      createdAt: now,
      isCustom: true,
    }))
    const newInstruments: InstrumentItem[] = (pack.instruments ?? []).map((ins, idx) => ({
      ...ins,
      id: `ins-ai-${Date.now()}-${idx}`,
      createdAt: now,
      isCustom: true,
    }))
    const newQuestions: QuizQuestion[] = (pack.questions ?? []).map((q, idx) => ({
      ...q,
      id: `q-ai-${Date.now()}-${idx}`,
      isCustom: true,
    }))
    const newNotes: StudyNote[] = (pack.notes ?? []).map((n, idx) => ({
      ...n,
      id: `note-ai-${Date.now()}-${idx}`,
      createdAt: now,
      updatedAt: now,
    }))

    const addedCount =
      newKnowledge.length +
      newTrays.length +
      newInstruments.length +
      newQuestions.length +
      newNotes.length

    if (addedCount > 0) {
      setDataset((prev) => ({
        ...prev,
        knowledge: [...newKnowledge, ...prev.knowledge],
        trays: [...newTrays, ...prev.trays],
        instruments: [...newInstruments, ...prev.instruments],
        questions: [...newQuestions, ...prev.questions],
        notes: [...newNotes, ...prev.notes],
      }))
    }
    return { addedCount }
  }

  const activeWrongCount = Object.values(dataset.wrongRecords).filter((r) => !r.mastered).length
  const maskedPhone =
    phone.length === 4
      ? `尾号 ${phone}`
      : phone.length >= 7
        ? `${phone.slice(0, 3)}****${phone.slice(-4)}`
        : phone

  if (!phone) {
    return (
      <>
        <PhoneLoginScreen
          hasCloudSync={Boolean(gistConfig)}
          onLogin={handlePhoneLogin}
          onOpenAdminSync={() => setShowCloudModal(true)}
        />
        {showCloudModal && (
          <CloudSyncModal
            gistConfig={gistConfig}
            defaultGistId={DEFAULT_GIST_ID}
            syncStatus={syncStatus}
            syncError={syncError}
            lastSyncTime={lastSyncTime}
            onSaveConfig={handleSaveGistConfig}
            onClearConfig={handleClearGistConfig}
            onPullNow={async () => {
              if (gistConfig && phone) await pullCloud(gistConfig, phone)
            }}
            onPushNow={handlePushNow}
            onClose={() => setShowCloudModal(false)}
          />
        )}
      </>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 md:pb-10">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <img src="./icon.svg" alt="牙护小站" className="h-8 w-8 rounded-lg" />
            <div>
              <div className="text-sm leading-tight font-bold text-slate-900">牙护小站</div>
              <div className="text-[11px] leading-tight text-slate-400">口腔护士学习助手</div>
            </div>
          </button>

          {/* 桌面端主导航 */}
          <nav className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
              const active = activeTab === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleNavigate(key)}
                  className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'bg-teal-50 font-semibold text-teal-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                  {key === 'quiz' && activeWrongCount > 0 && (
                    <span className="ml-0.5 rounded-full bg-rose-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                      {activeWrongCount}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* 右侧功能按钮 */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowAiImport(true)}
              className="inline-flex items-center gap-1 rounded-xl bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">AI 导入</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCloudModal(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
              title="同步状态与设置"
            >
              {gistConfig ? (
                <Cloud className="h-3.5 w-3.5 text-teal-600" />
              ) : (
                <CloudOff className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span className="hidden sm:inline">
                {maskedPhone}
                {gistConfig && syncStatus === 'syncing' ? ' · 同步中' : ''}
              </span>
            </button>
            <button
              type="button"
              onClick={handlePhoneLogout}
              className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              title="切换手机号"
              aria-label="切换手机号"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 主内容区域 */}
      <main className="mx-auto max-w-5xl px-4 py-5 sm:py-6">
        {activeTab === 'home' && (
          <HomeView
            dataset={dataset}
            onNavigate={handleNavigate}
            onOpenAiImport={() => setShowAiImport(true)}
          />
        )}
        {activeTab === 'guide' && (
          <GuideView
            completedStepIds={dataset.progress.completedStepIds}
            initialSubTab={guideSubTab}
            onToggleStep={handleToggleStep}
            onGoToCategory={(catId) => handleNavigate('knowledge', catId)}
          />
        )}
        {activeTab === 'knowledge' && (
          <KnowledgeView
            key={knowledgeInitCategory}
            items={dataset.knowledge}
            bookmarkedIds={dataset.progress.bookmarkedKnowledgeIds}
            initialCategory={knowledgeInitCategory}
            onToggleBookmark={handleToggleBookmarkKnowledge}
            onAddKnowledge={handleAddKnowledge}
          />
        )}
        {activeTab === 'tray' && (
          <TrayAndInstrumentView
            trays={dataset.trays}
            instruments={dataset.instruments}
            onAddTray={handleAddTray}
            onAddInstrument={handleAddInstrument}
          />
        )}
        {activeTab === 'quiz' && (
          <QuizAndWrongView
            questions={dataset.questions}
            wrongRecords={dataset.wrongRecords}
            bookmarkedQuestionIds={dataset.progress.bookmarkedQuestionIds}
            onRecordAnswer={handleRecordAnswer}
            onToggleMastered={handleToggleMastered}
            onUpdateWrongNote={handleUpdateWrongNote}
            onToggleBookmarkQuestion={handleToggleBookmarkQuestion}
            onAddQuestion={handleAddQuestion}
          />
        )}
        {activeTab === 'notes' && (
          <NotesView
            notes={dataset.notes}
            onAddNote={handleAddNote}
            onDeleteNote={handleDeleteNote}
          />
        )}
      </main>

      {/* 手机端底部固定导航栏 */}
      <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-6">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleNavigate(key)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition ${
                  active ? 'text-teal-600' : 'text-slate-500'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                <span>{label}</span>
                {key === 'quiz' && activeWrongCount > 0 && (
                  <span className="absolute top-1 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                    {activeWrongCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </nav>

      {/* 弹窗 */}
      {showAiImport && (
        <AiImportModal
          dataset={dataset}
          onImport={handleAiImport}
          onClose={() => setShowAiImport(false)}
        />
      )}
      {showCloudModal && (
        <CloudSyncModal
          gistConfig={gistConfig}
          defaultGistId={DEFAULT_GIST_ID}
          syncStatus={syncStatus}
          syncError={syncError}
          lastSyncTime={lastSyncTime}
          onSaveConfig={handleSaveGistConfig}
          onClearConfig={handleClearGistConfig}
          onPullNow={async () => {
            if (gistConfig && phone) await pullCloud(gistConfig, phone)
          }}
          onPushNow={handlePushNow}
          onClose={() => setShowCloudModal(false)}
        />
      )}
    </div>
  )
}

export default App
