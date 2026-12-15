import { useState } from 'react'
import {
  Camera,
  CheckCircle2,
  Circle,
  ClipboardList,
  Eye,
  EyeOff,
  Lightbulb,
  Plus,
  RotateCcw,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react'
import { CATEGORIES, CATEGORY_MAP } from '../data/seedContent'
import { uploadOrEncodeImage } from '../lib/storage'
import type { CategoryId, InstrumentItem, TrayItemGroup, TraySetup } from '../types/dental'

interface TrayAndInstrumentViewProps {
  trays: TraySetup[]
  instruments: InstrumentItem[]
  userId?: string
  onAddTray: (tray: Omit<TraySetup, 'id' | 'createdAt' | 'isCustom'>) => void
  onAddInstrument: (item: Omit<InstrumentItem, 'id' | 'createdAt' | 'isCustom'>) => void
}

const TRAY_GROUPS: TrayItemGroup[] = ['基础盘', '专用器械', '耗材与药品', '防护与辅助']

export function TrayAndInstrumentView({
  trays,
  instruments,
  userId,
  onAddTray,
  onAddInstrument,
}: TrayAndInstrumentViewProps) {
  const [subTab, setSubTab] = useState<'tray' | 'instrument'>('tray')
  const [selectedTrayId, setSelectedTrayId] = useState<string>(trays[0]?.id ?? '')
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({})
  const [quizMaskMode, setQuizMaskMode] = useState(false)
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})

  const [instrumentCat, setInstrumentCat] = useState<CategoryId | 'all'>('all')
  const [showAddTrayModal, setShowAddTrayModal] = useState(false)
  const [showAddInsModal, setShowAddInsModal] = useState(false)

  // 新增备台状态
  const [trayTitle, setTrayTitle] = useState('')
  const [trayCategory, setTrayCategory] = useState<CategoryId>('endodontics')
  const [trayScenario, setTrayScenario] = useState('')
  const [trayItemsRaw, setTrayItemsRaw] = useState('')
  const [trayTipsRaw, setTrayTipsRaw] = useState('')

  // 新增器械状态
  const [insName, setInsName] = useState('')
  const [insAlias, setInsAlias] = useState('')
  const [insCategory, setInsCategory] = useState<CategoryId>('endodontics')
  const [insUsage, setInsUsage] = useState('')
  const [insSterilization, setInsSterilization] = useState('高压蒸汽灭菌（一人一用一灭菌）')
  const [insNotes, setInsNotes] = useState('')
  const [insImage, setInsImage] = useState<string | undefined>(undefined)
  const [uploading, setUploading] = useState(false)

  const currentTray = trays.find((t) => t.id === selectedTrayId) ?? trays[0]
  const checkedCount = currentTray
    ? currentTray.items.filter((i) => checkedMap[`${currentTray.id}:${i.id}`]).length
    : 0
  const totalItems = currentTray?.items.length ?? 0

  const toggleItem = (itemId: string) => {
    if (!currentTray) return
    const key = `${currentTray.id}:${itemId}`
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const resetCurrentTray = () => {
    if (!currentTray) return
    setCheckedMap((prev) => {
      const next = { ...prev }
      for (const item of currentTray.items) {
        delete next[`${currentTray.id}:${item.id}`]
      }
      return next
    })
    setRevealedIds({})
  }

  const handleCreateTray = (e: React.FormEvent) => {
    e.preventDefault()
    if (!trayTitle.trim() || !trayItemsRaw.trim()) return

    const items = trayItemsRaw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const [name, usage] = line.split(/[：:]/).map((s) => s.trim())
        return {
          id: `custom-${Date.now()}-${idx}`,
          name: name || line,
          group: '专用器械' as TrayItemGroup,
          usage: usage || '按诊室常规准备',
          required: true,
        }
      })

    onAddTray({
      categoryId: trayCategory,
      title: trayTitle.trim(),
      scenario: trayScenario.trim() || '日常诊室跟台备物',
      items,
      prepTips: trayTipsRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    })
    setTrayTitle('')
    setTrayScenario('')
    setTrayItemsRaw('')
    setTrayTipsRaw('')
    setShowAddTrayModal(false)
  }

  const handleInsImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadOrEncodeImage(file, userId)
      setInsImage(url)
    } finally {
      setUploading(false)
    }
  }

  const handleCreateInstrument = (e: React.FormEvent) => {
    e.preventDefault()
    if (!insName.trim() || !insUsage.trim()) return
    onAddInstrument({
      categoryId: insCategory,
      name: insName.trim(),
      alias: insAlias.trim() || undefined,
      usage: insUsage.trim(),
      sterilization: insSterilization.trim() || '按诊室院感规范处理',
      notes: insNotes.trim() || undefined,
      imageUrl: insImage,
    })
    setInsName('')
    setInsAlias('')
    setInsUsage('')
    setInsNotes('')
    setInsImage(undefined)
    setShowAddInsModal(false)
  }

  const filteredInstruments = instruments.filter(
    (ins) => instrumentCat === 'all' || ins.categoryId === instrumentCat
  )

  return (
    <div className="space-y-5">
      {/* 顶部切换栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setSubTab('tray')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              subTab === 'tray'
                ? 'bg-white text-teal-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            备台清单演练
          </button>
          <button
            type="button"
            onClick={() => setSubTab('instrument')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              subTab === 'instrument'
                ? 'bg-white text-teal-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wrench className="h-4 w-4" />
            器械图鉴 ({instruments.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            subTab === 'tray' ? setShowAddTrayModal(true) : setShowAddInsModal(true)
          }
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          <Plus className="h-4 w-4" />
          {subTab === 'tray' ? '新增备台清单' : '上传器械实拍'}
        </button>
      </div>

      {/* 子视图 1：备台清单 */}
      {subTab === 'tray' && currentTray && (
        <div className="space-y-4">
          {/* 备台项目选择器 */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {trays.map((tray) => {
              const active = tray.id === currentTray.id
              return (
                <button
                  key={tray.id}
                  type="button"
                  onClick={() => {
                    setSelectedTrayId(tray.id)
                    setRevealedIds({})
                  }}
                  className={`shrink-0 rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${
                    active
                      ? 'border-teal-600 bg-teal-600 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300'
                  }`}
                >
                  {tray.title}
                </button>
              )
            })}
          </div>

          {/* 当前备台头部 */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                      CATEGORY_MAP[currentTray.categoryId]?.badgeBg ?? ''
                    }`}
                  >
                    {CATEGORY_MAP[currentTray.categoryId]?.shortName}
                  </span>
                  <span className="text-xs text-slate-400">
                    已核对 {checkedCount}/{totalItems} 项
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-slate-900">{currentTray.title}</h2>
                <p className="mt-0.5 text-sm text-slate-500">{currentTray.scenario}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setQuizMaskMode((v) => !v)
                    setRevealedIds({})
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    quizMaskMode
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {quizMaskMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {quizMaskMode ? '退出遮挡背诵' : '遮挡背诵模式'}
                </button>
                <button
                  type="button"
                  onClick={resetCurrentTray}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  重置
                </button>
              </div>
            </div>

            {quizMaskMode && (
              <div className="mt-3 rounded-xl bg-indigo-50/70 px-3.5 py-2 text-xs text-indigo-800">
                已开启自测遮挡模式：看下方“用途”回想应该备什么器械，点击蓝色遮挡条即可核对答案！
              </div>
            )}

            {/* 按分组列出备台物品 */}
            <div className="mt-5 space-y-4">
              {TRAY_GROUPS.map((group) => {
                const groupItems = currentTray.items.filter((i) => i.group === group)
                if (groupItems.length === 0) return null
                return (
                  <div key={group}>
                    <h3 className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
                      {group}
                    </h3>
                    <div className="space-y-2">
                      {groupItems.map((item) => {
                        const checked = Boolean(checkedMap[`${currentTray.id}:${item.id}`])
                        const masked = quizMaskMode && !revealedIds[item.id]
                        return (
                          <div
                            key={item.id}
                            className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
                              checked
                                ? 'border-emerald-200 bg-emerald-50/40'
                                : 'border-slate-200/80 bg-slate-50/40'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => toggleItem(item.id)}
                              className="mt-0.5 shrink-0"
                            >
                              {checked ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                              ) : (
                                <Circle className="h-5 w-5 text-slate-300 hover:text-teal-500" />
                              )}
                            </button>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                {masked ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedIds((p) => ({ ...p, [item.id]: true }))
                                    }
                                    className="rounded-lg bg-indigo-100 px-3 py-0.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-200"
                                  >
                                    点击显示器械/耗材名称
                                  </button>
                                ) : (
                                  <span
                                    className={`text-sm font-semibold ${
                                      checked ? 'text-slate-500 line-through' : 'text-slate-900'
                                    }`}
                                  >
                                    {item.name}
                                  </span>
                                )}
                                {!masked && item.alias && (
                                  <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[11px] text-slate-600">
                                    {item.alias}
                                  </span>
                                )}
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                    item.required
                                      ? 'bg-rose-50 text-rose-600'
                                      : 'bg-slate-100 text-slate-500'
                                  }`}
                                >
                                  {item.required ? '必配' : '按需'}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-600">用途：{item.usage}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            {currentTray.prepTips.length > 0 && (
              <div className="mt-5 rounded-xl border border-amber-200/70 bg-amber-50/60 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800">
                  <Lightbulb className="h-4 w-4" />
                  备台老手提醒
                </div>
                <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-amber-900/90">
                  {currentTray.prepTips.map((tip, idx) => (
                    <li key={idx}>• {tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 子视图 2：器械图鉴 */}
      {subTab === 'instrument' && (
        <div className="space-y-4">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setInstrumentCat('all')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                instrumentCat === 'all'
                  ? 'bg-teal-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200'
              }`}
            >
              全部器械 ({instruments.length})
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setInstrumentCat(c.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  instrumentCat === c.id
                    ? 'bg-teal-600 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200'
                }`}
              >
                {c.shortName}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {filteredInstruments.map((ins) => {
              const cat = CATEGORY_MAP[ins.categoryId]
              return (
                <div
                  key={ins.id}
                  className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
                >
                  {ins.imageUrl && (
                    <div className="aspect-video w-full overflow-hidden bg-slate-100">
                      <img
                        src={ins.imageUrl}
                        alt={ins.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {cat && (
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cat.badgeBg}`}
                        >
                          {cat.shortName}
                        </span>
                      )}
                      {ins.alias && (
                        <span className="text-xs font-medium text-slate-400">{ins.alias}</span>
                      )}
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900">{ins.name}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{ins.usage}</p>
                    <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-teal-50/60 p-2.5 text-xs text-teal-800">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                      <span>消毒灭菌：{ins.sterilization}</span>
                    </div>
                    {ins.notes && (
                      <p className="mt-2 text-xs text-slate-500">小贴士：{ins.notes}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 新增备台弹窗 */}
      {showAddTrayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">新增自定义备台清单</h2>
              <button
                type="button"
                onClick={() => setShowAddTrayModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTray} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">备台名称 *</label>
                <input
                  required
                  value={trayTitle}
                  onChange={(e) => setTrayTitle(e.target.value)}
                  placeholder="例如：种植一期手术备台"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">分类</label>
                <select
                  value={trayCategory}
                  onChange={(e) => setTrayCategory(e.target.value as CategoryId)}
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
                <label className="block text-xs font-semibold text-slate-700">适用场景</label>
                <input
                  value={trayScenario}
                  onChange={(e) => setTrayScenario(e.target.value)}
                  placeholder="例如：单颗后牙常规种植手术"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  物品清单 *（每行一项，可用冒号附用途）
                </label>
                <textarea
                  required
                  rows={5}
                  value={trayItemsRaw}
                  onChange={(e) => setTrayItemsRaw(e.target.value)}
                  placeholder={'种植机与一次性冲洗管：控制转速与冷却\n种植工具盒：逐级备洞\n无菌生理盐水（冰镇）：术中降温冲洗'}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">备台提醒（每行一条）</label>
                <textarea
                  rows={2}
                  value={trayTipsRaw}
                  onChange={(e) => setTrayTipsRaw(e.target.value)}
                  placeholder="例如：提前核对植体品牌、直径与长度"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddTrayModal(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700"
                >
                  保存备台
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 新增器械实拍弹窗 */}
      {showAddInsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">添加器械 / 耗材图鉴</h2>
              <button
                type="button"
                onClick={() => setShowAddInsModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateInstrument} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">实拍照片（可选）</label>
                <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-4 text-xs font-medium text-slate-600 hover:border-teal-400">
                  <Camera className="h-4 w-4 text-teal-600" />
                  {uploading ? '正在压缩/上传图片...' : '点击拍照或从相册选择照片'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleInsImageChange}
                    className="hidden"
                  />
                </label>
                {insImage && (
                  <img
                    src={insImage}
                    alt="预览"
                    className="mt-2 h-36 w-full rounded-xl object-cover"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">器械名称 *</label>
                  <input
                    required
                    value={insName}
                    onChange={(e) => setInsName(e.target.value)}
                    placeholder="例如：DG16 根管口探针"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">分类</label>
                  <select
                    value={insCategory}
                    onChange={(e) => setInsCategory(e.target.value as CategoryId)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">别名 / 英文名</label>
                <input
                  value={insAlias}
                  onChange={(e) => setInsAlias(e.target.value)}
                  placeholder="例如：Endo Explorer"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">核心用途 *</label>
                <textarea
                  required
                  rows={2}
                  value={insUsage}
                  onChange={(e) => setInsUsage(e.target.value)}
                  placeholder="说明医生什么时候会要这件器械..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">消毒 / 灭菌方式</label>
                <input
                  value={insSterilization}
                  onChange={(e) => setInsSterilization(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">个人记忆小贴士</label>
                <input
                  value={insNotes}
                  onChange={(e) => setInsNotes(e.target.value)}
                  placeholder="例如：两端很细，辨认时看弯曲角度"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddInsModal(false)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="rounded-xl bg-teal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
                >
                  保存到图鉴
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
