import type { AppDataset } from '../types/dental'

const STORAGE_PREFIX = 'dental_nurse_learning_v1'
const PHONE_KEY = 'dental_nurse_phone_v1'
const GIST_CONFIG_KEY = 'dental_nurse_gist_sync_v1'

export interface GistSyncConfig {
  gistId: string
  token: string
}

function getLocalStorageKey(phone: string): string {
  return `${STORAGE_PREFIX}_${phone || 'default'}`
}

function getGistFilename(phone: string): string {
  const clean = phone.replace(/\D/g, '')
  return clean ? `dental-user-${clean}.json` : 'dental-nurse-sync.json'
}

export function loadSavedPhone(): string {
  try {
    const saved = (localStorage.getItem(PHONE_KEY) ?? '').trim()
    if (/^\d{4}$/.test(saved)) return saved
    if (saved) {
      localStorage.removeItem(PHONE_KEY)
      localStorage.removeItem(getLocalStorageKey(saved))
    }
    return ''
  } catch {
    return ''
  }
}

export function savePhone(phone: string): void {
  if (!phone) {
    localStorage.removeItem(PHONE_KEY)
    return
  }
  localStorage.setItem(PHONE_KEY, phone.trim())
}

export function loadLocalDataset(phone: string): Partial<AppDataset> | null {
  try {
    const raw =
      localStorage.getItem(getLocalStorageKey(phone)) ??
      localStorage.getItem(STORAGE_PREFIX)
    if (!raw) return null
    return JSON.parse(raw) as Partial<AppDataset>
  } catch {
    return null
  }
}

export function saveLocalDataset(phone: string, dataset: AppDataset): void {
  try {
    localStorage.setItem(getLocalStorageKey(phone), JSON.stringify(dataset))
  } catch (err) {
    console.warn('本地存储空间不足，建议适当清理大图片或使用导出备份', err)
  }
}

export function loadGistConfig(): GistSyncConfig | null {
  try {
    const raw = localStorage.getItem(GIST_CONFIG_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<GistSyncConfig>
    if (parsed.gistId && parsed.token) {
      return { gistId: parsed.gistId.trim(), token: parsed.token.trim() }
    }
    return null
  } catch {
    return null
  }
}

export function saveGistConfig(config: GistSyncConfig | null): void {
  if (!config) {
    localStorage.removeItem(GIST_CONFIG_KEY)
    return
  }
  localStorage.setItem(
    GIST_CONFIG_KEY,
    JSON.stringify({ gistId: config.gistId.trim(), token: config.token.trim() })
  )
}

/**
 * 从 URL hash (#gist_sync=...) 解析专属绑定配置（hash 不会发送到服务端），存完立即清空地址栏
 */
export function tryConsumeSyncConfigFromHash(): GistSyncConfig | null {
  try {
    const hash = window.location.hash
    if (!hash.startsWith('#gist_sync=')) return null
    const encoded = hash.slice('#gist_sync='.length)
    const json = decodeURIComponent(atob(encoded))
    const parsed = JSON.parse(json) as Partial<GistSyncConfig>
    if (parsed.gistId && parsed.token) {
      const cfg = { gistId: parsed.gistId.trim(), token: parsed.token.trim() }
      saveGistConfig(cfg)
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
      return cfg
    }
  } catch {
    // 忽略无效 hash
  }
  return null
}

export function buildOneClickSyncUrl(config: GistSyncConfig): string {
  const payload = btoa(encodeURIComponent(JSON.stringify(config)))
  const base = window.location.origin + window.location.pathname
  return `${base}#gist_sync=${payload}`
}

export async function pullFromGist(
  config: GistSyncConfig,
  phone: string
): Promise<Partial<AppDataset> | null> {
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(config.gistId)}`, {
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github+json',
    },
  })
  if (!res.ok) {
    throw new Error(`拉取失败（HTTP ${res.status}），请检查 Gist ID 和同步口令`)
  }
  const data = (await res.json()) as {
    files?: Record<string, { content?: string; truncated?: boolean; raw_url?: string }>
  }
  const filename = getGistFilename(phone)
  const file = data.files?.[filename]
  if (!file) return null

  let content = file.content ?? ''
  if (file.truncated && file.raw_url) {
    const rawRes = await fetch(file.raw_url)
    if (rawRes.ok) content = await rawRes.text()
  }
  if (!content.trim() || content.trim() === '{}') return null
  return JSON.parse(content) as Partial<AppDataset>
}

export async function pushToGist(
  config: GistSyncConfig,
  phone: string,
  dataset: AppDataset
): Promise<void> {
  const filename = getGistFilename(phone)
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(config.gistId)}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      files: {
        [filename]: {
          content: JSON.stringify(dataset),
        },
      },
    }),
  })
  if (!res.ok) {
    throw new Error(`上传失败（HTTP ${res.status}），请检查 Token 是否具有 gist 写权限`)
  }
}

/**
 * 将图片压缩为轻量化 JPEG DataURL，兼顾手机拍照清晰度与 Gist 云同步体积
 */
export async function uploadOrEncodeImage(file: File, _unused?: string): Promise<string> {
  const compressedBlob = await compressImage(file, 960, 0.72)
  return blobToDataUrl(compressedBlob)
}

function compressImage(file: File, maxDimension: number, quality: number): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      let { width, height } = img
      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width)
          width = maxDimension
        } else {
          width = Math.round((width * maxDimension) / height)
          height = maxDimension
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(file)
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob((blob) => resolve(blob ?? file), 'image/jpeg', quality)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve(file)
    }
    img.src = url
  })
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}
