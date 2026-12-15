import { useState } from 'react'
import {
  Check,
  Cloud,
  CloudOff,
  Link2,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { buildOneClickSyncUrl, type GistSyncConfig } from '../lib/storage'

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
