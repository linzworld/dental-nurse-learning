import type { CategoryId } from '../types/dental'

export type VisualGuideGroup = 'all' | 'basics' | 'endodontics' | 'surgery' | 'prostho_perio'

export interface VisualGuideItem {
  id: string
  order: number
  group: Exclude<VisualGuideGroup, 'all'>
  categoryId: CategoryId
  title: string
  subtitle: string
  mnemonic: string
  imageUrl: string
  keyPoints: string[]
}

export const VISUAL_GUIDE_GROUPS: { id: VisualGuideGroup; label: string }[] = [
  { id: 'all', label: '全部图谱 (8)' },
  { id: 'basics', label: '全局与基础 (2)' },
  { id: 'endodontics', label: '牙体牙髓 (2)' },
  { id: 'surgery', label: '外科与种植 (2)' },
  { id: 'prostho_perio', label: '修复与牙周 (2)' },
]

export const VISUAL_GUIDES: VisualGuideItem[] = [
  {
    id: 'vg-01-overview',
    order: 1,
    group: 'basics',
    categoryId: 'basics',
    title: '口腔科常见治疗与手术全景图谱',
    subtitle: '用“修房子”逻辑，由浅入深一眼看懂 6 大模块',
    mnemonic: '六字真言：防、补、抽、刮、排、拔种',
    imageUrl: './guides/01-dental-overview-map.jpg',
    keyPoints: [
      '牙齿 = 房子，牙周/牙槽骨 = 地基，口腔颌面 = 院子。',
      '很多手术本质是常规治疗的“切开升级版”：根管→根尖手术、刮治→翻瓣术、正畸→正颌、种牙→植骨/上颌窦提升。',
      '先区分易混词：正畸调牙、正颌调骨；牙冠戴头盔、贴面贴瓷砖、嵌体拼乐高。',
    ],
  },
  {
    id: 'vg-02-basic-tray',
    order: 2,
    group: 'basics',
    categoryId: 'basics',
    title: '四手操作时钟站位与万能基础盘',
    subtitle: '诊室配台基本功：站位分区 + 标配器械摆放',
    mnemonic: '左手递器械/拉钩，右手吸唾/照灯，从左到右按序摆台',
    imageUrl: './guides/02-basic-tray-four-handed.jpg',
    keyPoints: [
      '时钟站位：医生 9–12 点位，护士 2–4 点位，器械传递区在 4–7 点位（患者胸前／下颌下方）。',
      '万能基础盘标配：口镜、探针、镊子、三用枪、强弱吸唾管、棉卷／纱布／咬合纸。',
      '严禁在患者眼睛正上方传递锐利器械，用完即收，保持台面整洁。',
    ],
  },
  {
    id: 'vg-03-filling',
    order: 3,
    group: 'endodontics',
    categoryId: 'endodontics',
    title: '补牙（树脂充填）7 步全流程与配台速查',
    subtitle: '门诊最高频常规操作，练就四手配合节奏感',
    mnemonic: '补牙口诀：磨 → 酸 → 粘 → 照 → 填 → 照 → 调',
    imageUrl: './guides/03-filling-workflow.jpg',
    keyPoints: [
      '酸蚀冲洗阶段，强吸与水枪同步紧跟，防止酸蚀剂流向咽喉引起呛咳。',
      '涂粘接剂与分层填树脂后，及时举光固化灯对准牙面照足秒数并注意护眼。',
      '收尾阶段主动备好咬合纸（查咬合高点）和抛光碟／抛光条。',
    ],
  },
  {
    id: 'vg-04-rct',
    order: 4,
    group: 'endodontics',
    categoryId: 'endodontics',
    title: '根管治疗（抽神经）全流程与 ISO 色标速记',
    subtitle: '2~3 次就诊全流程 + 根管挫／纸尖／牙胶尖通用颜色规律',
    mnemonic: 'ISO 色标口诀：白、黄、红、蓝、绿、黑（15 → 40 号）',
    imageUrl: './guides/04-root-canal-iso-guide.jpg',
    keyPoints: [
      'ISO 颜色编码全系通用：白 15、黄 20、红 25、蓝 30、绿 35、黑 40，从小到大记牢即可秒递。',
      '冲洗液（次氯酸钠、生理盐水、EDTA）必须清晰标识、严禁混用，防次氯酸钠滴漏。',
      '根测仪唇钩提前挂好，充填前配合调拌根管糊剂并备齐对应色号纸尖与牙胶尖。',
    ],
  },
  {
    id: 'vg-05-extraction',
    order: 5,
    group: 'surgery',
    categoryId: 'surgery',
    title: '拔牙与阻生智齿手术：时间轴摆台与配台要点',
    subtitle: '外科器械从左到右按使用顺序摆台 + 拉钩吸唾配合',
    mnemonic: '外科摆台口诀：麻 → 切 → 分 → 挺 → 钳 → 刮 → 缝',
    imageUrl: './guides/05-extraction-tray-setup.jpg',
    keyPoints: [
      '按步骤从左到右摆齐：局麻针 → 分离器/刀片 → 骨膜剥离器 → 外科手机裂钻 → 牙挺 → 牙钳 → 刮匙 → 持针器缝线剪刀 → 止血纱布。',
      '外科配台灵魂是“左手拉钩护嘴角/舌头 + 右手强吸保视野”，分牙去骨时猛吸防误吸。',
      '牙齿拔出后吸唾头避开牙槽窝深处，防止吸掉刚形成的保护性血凝块。',
    ],
  },
  {
    id: 'vg-06-crown',
    order: 6,
    group: 'prostho_perio',
    categoryId: 'prosthodontics',
    title: '牙冠／嵌体修复：双次就诊流程与取模粘接配台',
    subtitle: '第 1 次备牙取模戴临冠 + 第 2 次试戴调拌粘接清余胶',
    mnemonic: '修复双次口诀：备排取临 / 拆试粘清调',
    imageUrl: './guides/06-crown-restoration-workflow.jpg',
    keyPoints: [
      '第 1 次就诊关键在“精准取模抢时间”：硅橡胶／藻酸盐调拌快、匀、无气泡，按时递出。',
      '第 2 次就诊关键在“粘接抢时间 + 清余胶”：调好树脂／水门汀装入冠内立刻递给医生。',
      '粘接固化后第一时间递探针和牙线，彻底清理牙缝与龈沟内溢出的多余粘接剂。',
    ],
  },
  {
    id: 'vg-07-scaling',
    order: 7,
    group: 'prostho_perio',
    categoryId: 'periodontics',
    title: '牙周基础治疗：洗牙 vs 龈下刮治与跟吸技巧',
    subtitle: '解剖位置对比 + 强弱吸防呛水实战站位',
    mnemonic: '强吸紧跟工作尖挡水雾，弱吸放口底排积水',
    imageUrl: './guides/07-periodontal-scaling-guide.jpg',
    keyPoints: [
      '洗牙（龈上洁治）清除牙龈上方结石并抛光；龈下刮治深入牙周袋清除牙根面深层结石。',
      '超声洁治水雾极大，强吸头斜面距工作尖约 1 cm 紧跟挡雾，弱吸轻勾口底防呛咳。',
      '龈下刮治提前备好双氧水／生理盐水冲洗针和牙周局部药膏（如派丽奥）。',
    ],
  },
  {
    id: 'vg-08-implant',
    order: 8,
    group: 'surgery',
    categoryId: 'surgery',
    title: '种植牙一期手术：无菌分区与逐级备洞配台图解',
    subtitle: '器械护士 vs 巡回护士无菌边界 + 种植工具盒逐级扩孔',
    mnemonic: '无菌铁律不越界，钻针由细到粗逐级递',
    imageUrl: './guides/08-implant-surgery-setup.jpg',
    keyPoints: [
      '严格区分无菌区（器械护士负责递钻针、拉钩、吸引）与有菌区（巡回护士负责调种植机转速扭矩、拆包装）。',
      '熟悉种植工具盒钻针直径刻度（如 2.0→2.8→3.5→4.0 mm），按医生指令逐级递出并保持生理盐水冷却。',
      '植入种植体时配合巡回护士切低转速/控扭矩，如骨量不足提前备好骨粉、骨膜及缝合包。',
    ],
  },
]
