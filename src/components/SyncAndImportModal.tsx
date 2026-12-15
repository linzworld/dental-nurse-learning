import { useState } from 'react'
import {
  Check,
  Cloud,
  CloudOff,
  Copy,
  Download,
  Link2,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { buildOneClickSyncUrl, type GistSyncConfig } from '../lib/storage'
import type { AiImportPack, AppDataset } from '../types/dental'

interface AiImportModalProps {
  dataset: AppDataset
  onImport: (pack: AiImportPack) => { addedCount: number }
  onClose: () => void
}

const AI_PROMPT_TEMPLATE = `请把我发给你的牙科笔记/照片整理成下面这个 JSON 格式（仅输出合法 JSON，不要额外解释），categoryId 只能选：basics, endodontics, periodontics, prosthodontics, surgery, orthodontics, pediatric_radiology：

{
  "knowledge": [
    {
      "categoryId": "endodontics",
      "title": "项目名称",
      "subtitle": "可选英文名",
      "difficulty": "常用",
      "summary": "一句话总结",
      "indications": ["适应症1"],
      "procedureSteps": [{ "step": "医生步骤", "nurseAction": "护士配合要点" }],
      "postOpCare": ["术后医嘱1"],
      "pitfalls": ["易错点1"],
      "tags": ["标签1"]
    }
  ],
  "trays": [
    {
      "categoryId": "endodontics",
      "title": "备台名称",
      "scenario": "适用场景",
      "items": [
        { "id": "item-1", "name": "器械名", "group": "专用器械", "usage": "用途", "required": true }
      ],
      "prepTips": ["备台提醒"]
    }
  ],
  "questions": [
    {
      "categoryId": "endodontics",
      "type": "single",
      "question": "题干",
      "options": ["选项A", "选项B", "选项C", "选项D"],
      "answer": [0],
      "explanation": "答案解析",
      "difficulty": "常用"
    }
  ]
}`

export function AiImportModal({ dataset, onImport, onClose }: AiImportModalProps) {
  const [jsonText, setJsonText] = useState('')
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [copied, setCopied] = useState(false)

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(AI_PROMPT_TEMPLATE)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleImport = () => {
    setError('')
    setSuccessMsg('')
    try {
      const cleaned = jsonText
        .trim()
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
      const parsed = JSON.parse(cleaned) as AiImportPack
      const res = onImport(parsed)
      if (res.addedCount === 0) {
        setError('JSON 格式正确，但未检测到可导入的 knowledge / trays / instruments / questions / notes 字段。')
        return
      }
      setSuccessMsg(`成功导入 ${res.addedCount} 条学习内容！已自动保存并同步。`)
      setJsonText('')
    } catch {
      setError('JSON 解析失败，请检查粘贴的内容是否为完整的 JSON 对象。')
    }
  }

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dental-nurse-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">AI 素材批量导入 & 数据备份</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3.5 text-xs leading-relaxed text-teal-900">
            <p className="font-semibold">推荐使用流程：</p>
            <p className="mt-1">
              1. 她把诊室照片或手写笔记发给你 → 2. 复制下方提示词连同素材发给 AI → 3. 把 AI 生成的 JSON 粘贴到下面，一键批量变成知识点、备台清单和刷题题库！
            </p>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? '已复制 AI 提示词模板' : '一键复制 AI 整理提示词'}
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              粘贴 AI 生成的 JSON 内容包
            </label>
            <textarea
              rows={8}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder='{"knowledge": [...], "trays": [...], "questions": [...]}'
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs outline-none focus:border-teal-500 focus:bg-white"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">{error}</div>
          )}
          {successMsg && (
            <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
              {successMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              导出全部数据 JSON 备份
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                关闭
              </button>
              <button
                type="button"
                disabled={!jsonText.trim()}
                onClick={handleImport}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-40"
              >
                <Upload className="h-4 w-4" />
                立即导入
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface CloudSyncModalProps {
  gistConfig: GistSyncConfig | null
  defaultGistId?: string
  syncStatus: 'local' | 'syncing' | 'synced' | 'error'
  syncError?: string
  lastSyncTime?: string
  onSaveConfig: (config: GistSyncConfig) => Promise<void>
  onClearConfig: () => void
  onPullNow: () => Promise<void>
  onPushNow: () => Promise<void>
  onClose: () => void
}

export function CloudSyncModal({
  gistConfig,
  defaultGistId = '',
  syncStatus,
  syncError,
  lastSyncTime,
  onSaveConfig,
  onClearConfig,
  onPullNow,
  onPushNow,
  onClose,
}: CloudSyncModalProps) {
  const [gistId, setGistId] = useState(gistConfig?.gistId ?? defaultGistId)
  const [token, setToken] = useState(gistConfig?.token ?? '')
  const [saving, setSaving] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!gistId.trim() || !token.trim()) return
    setSaving(true)
    try {
      await onSaveConfig({ gistId: gistId.trim(), token: token.trim() })
    } finally {
      setSaving(false)
    }
  }

  const handleCopyShareLink = async () => {
    if (!gistConfig) return
    const url = buildOneClickSyncUrl(gistConfig)
    await navigator.clipboard.writeText(url)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2500)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            {gistConfig ? (
              <Cloud className="h-5 w-5 text-teal-600" />
            ) : (
              <CloudOff className="h-5 w-5 text-slate-400" />
            )}
            <h2 className="text-base font-bold text-slate-900">云端同步（私有 GitHub Gist）</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {gistConfig ? (
            <>
              <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs text-teal-900">
                <div className="font-semibold">已连接私有云端存档</div>
                <div className="mt-1 font-mono text-[11px] text-teal-700">
                  Gist ID: {gistConfig.gistId}
                </div>
                <div className="mt-1.5 text-teal-800">
                  当前状态：
                  {syncStatus === 'syncing'
                    ? '正在同步...'
                    : syncStatus === 'synced'
                      ? `已同步${lastSyncTime ? `（${lastSyncTime}）` : ''}`
                      : syncStatus === 'error'
                        ? '同步异常'
                        : '就绪'}
                </div>
                {syncError && <div className="mt-1.5 text-rose-600">{syncError}</div>}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => void onPullNow()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  从云端拉取最新
                </button>
                <button
                  type="button"
                  onClick={() => void onPushNow()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  <Upload className="h-3.5 w-3.5" />
                  立即上传云端
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                <div className="font-semibold text-slate-800">发给她的手机免配置绑定：</div>
                <p className="mt-1 leading-relaxed">
                  复制下方专属绑定链接发给她（微信/私聊发，不要发到公开群），她在手机点开就会自动连上同一个云端存档，以后刷题、错题、笔记全自动同步。
                </p>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                  {copiedLink ? '已复制手机一键绑定链接' : '复制手机一键绑定链接'}
                </button>
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onClearConfig()
                    setToken('')
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  解绑当前设备云同步
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleConnect} className="space-y-3.5">
              <div className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                未绑定时数据保存在本机浏览器；填入私有 Gist ID 和 GitHub 同步口令（仅需{' '}
                <code className="rounded bg-slate-200 px-1">gist</code> 权限）即可开启手机与电脑实时云同步。
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">私有 Gist ID *</label>
                <input
                  required
                  value={gistId}
                  onChange={(e) => setGistId(e.target.value)}
                  placeholder="例如：a1b2c3d4e5f6..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  GitHub 同步口令（仅保存在本机浏览器，不上传代码库）*
                </label>
                <input
                  type="password"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="ghp_... 或 github_pat_..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs outline-none focus:border-teal-500"
                />
              </div>

              {syncError && (
                <div className="rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700">{syncError}</div>
              )}

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
              >
                {saving ? '正在连接并拉取云端...' : '保存并开启云同步'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
