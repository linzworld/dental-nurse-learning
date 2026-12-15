export type CategoryId =
  | 'basics'
  | 'endodontics'
  | 'periodontics'
  | 'prosthodontics'
  | 'surgery'
  | 'orthodontics'
  | 'pediatric_radiology'

export interface CategoryMeta {
  id: CategoryId
  name: string
  shortName: string
  description: string
  color: string
  badgeBg: string
}

export interface StudyStep {
  id: string
  stage: string
  stageOrder: number
  title: string
  summary: string
  tips: string[]
  relatedCategoryId?: CategoryId
  estimatedMinutes: number
}

export interface ProcedureStep {
  step: string
  nurseAction: string
}

export interface KnowledgeItem {
  id: string
  categoryId: CategoryId
  title: string
  subtitle?: string
  difficulty: '入门' | '常用' | '进阶'
  summary: string
  indications: string[]
  procedureSteps: ProcedureStep[]
  postOpCare: string[]
  pitfalls: string[]
  tags: string[]
  images?: string[]
  createdAt: string
  isCustom?: boolean
}

export type TrayItemGroup = '基础盘' | '专用器械' | '耗材与药品' | '防护与辅助'

export interface TrayItem {
  id: string
  name: string
  alias?: string
  group: TrayItemGroup
  usage: string
  required: boolean
  imageUrl?: string
}

export interface TraySetup {
  id: string
  categoryId: CategoryId
  title: string
  scenario: string
  items: TrayItem[]
  prepTips: string[]
  createdAt: string
  isCustom?: boolean
}

export interface InstrumentItem {
  id: string
  categoryId: CategoryId
  name: string
  alias?: string
  usage: string
  sterilization: string
  notes?: string
  imageUrl?: string
  createdAt: string
  isCustom?: boolean
}

export type QuestionType = 'single' | 'multiple' | 'boolean'

export interface QuizQuestion {
  id: string
  categoryId: CategoryId
  type: QuestionType
  question: string
  imageUrl?: string
  options: string[]
  answer: number[]
  explanation: string
  relatedPoint?: string
  difficulty: '入门' | '常用' | '进阶'
  isCustom?: boolean
}

export interface WrongRecord {
  questionId: string
  wrongCount: number
  correctStreak: number
  lastWrongAnswer: number[]
  lastAttemptAt: string
  mastered: boolean
  personalNote?: string
}

export interface StudyNote {
  id: string
  categoryId: CategoryId
  title: string
  content: string
  tags: string[]
  images: string[]
  linkedKnowledgeId?: string
  createdAt: string
  updatedAt: string
}

export interface UserProgress {
  completedStepIds: string[]
  bookmarkedKnowledgeIds: string[]
  bookmarkedQuestionIds: string[]
  answeredCount: number
  correctCount: number
  streakDays: number
  lastStudyDate: string
}

export interface AppDataset {
  knowledge: KnowledgeItem[]
  trays: TraySetup[]
  instruments: InstrumentItem[]
  questions: QuizQuestion[]
  wrongRecords: Record<string, WrongRecord>
  notes: StudyNote[]
  progress: UserProgress
}

export interface AiImportPack {
  knowledge?: Omit<KnowledgeItem, 'id' | 'createdAt' | 'isCustom'>[]
  trays?: Omit<TraySetup, 'id' | 'createdAt' | 'isCustom'>[]
  instruments?: Omit<InstrumentItem, 'id' | 'createdAt' | 'isCustom'>[]
  questions?: Omit<QuizQuestion, 'id' | 'isCustom'>[]
  notes?: Omit<StudyNote, 'id' | 'createdAt' | 'updatedAt'>[]
}

export type TabKey = 'home' | 'guide' | 'knowledge' | 'tray' | 'quiz' | 'notes'
