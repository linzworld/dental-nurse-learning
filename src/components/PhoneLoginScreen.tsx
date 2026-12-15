import { useState } from 'react'
import { ArrowRight, Cloud, Settings2, Smartphone } from 'lucide-react'

interface PhoneLoginScreenProps {
  hasCloudSync: boolean
  onLogin: (phone: string) => void
  onOpenAdminSync: () => void
}

export function PhoneLoginScreen({
  hasCloudSync,
  onLogin,
  onOpenAdminSync,
}: PhoneLoginScreenProps) {
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const digits = phone.replace(/\D/g, '')
    if (digits.length !== 4) {
      setError('请输入 4 位数字的手机尾号（用于识别和同步你的个人学习记录）')
      return
    }
    setError('')
    onLogin(digits)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-teal-50/80 via-slate-50 to-slate-100 px-4 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <img src="./icon.svg" alt="牙护小站" className="h-14 w-14 rounded-2xl shadow-xs" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">欢迎来到牙护小站</h1>
          <p className="mt-1 text-xs text-slate-500">
            口腔护士上手攻略 · 备台演练 · 刷题错题本 · 图文笔记
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              输入手机尾号后四位登录
            </label>
            <div className="relative mt-1.5">
              <Smartphone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={4}
                required
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 4))
                  if (error) setError('')
                }}
                placeholder="请输入 4 位手机尾号"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pr-4 pl-10 text-sm font-medium tracking-widest outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
            {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-700 active:scale-[0.99]"
          >
            进入学习
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-5 flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
          <Cloud className={`h-3.5 w-3.5 ${hasCloudSync ? 'text-teal-600' : 'text-slate-400'}`} />
          <span>
            {hasCloudSync
              ? '已自动接入云端同步，换设备输同一手机尾号即可同步进度'
              : '当前为本地存储模式，学习记录自动保存在本机'}
          </span>
        </div>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={onOpenAdminSync}
            className="inline-flex items-center gap-1 text-[11px] text-slate-400 transition hover:text-teal-600"
          >
            <Settings2 className="h-3 w-3" />
            管理员云同步设置
          </button>
        </div>
      </div>
    </div>
  )
}
