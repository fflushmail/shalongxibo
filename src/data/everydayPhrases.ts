export const EVERYDAY_MASTERED_KEY = 'shalong_everyday_mastered'

export type PhraseSetId = 'greetings' | 'reactions' | 'food-shopping'

export interface PhraseSetMeta {
  id: PhraseSetId
  emoji: string
  titleZh: string
  subtitleZh: string
  titleHe: string
  badgeBg: string
  accentBg: string
}

export interface EverydayPhrase {
  id: string
  setId: PhraseSetId
  hebrew: string
  romanized: string
  hanziPhonetic: string
  zh: string
  tipZh: string
}

export const PHRASE_SETS: PhraseSetMeta[] = [
  {
    id: 'greetings',
    emoji: '👋',
    titleZh: '基础问候与礼貌',
    subtitleZh: '见面打招呼与日常礼貌用语',
    titleHe: 'ברכות ונימוסים',
    badgeBg: 'bg-emerald-500',
    accentBg: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  },
  {
    id: 'reactions',
    emoji: '⚡',
    titleZh: '高频口语反应',
    subtitleZh: '聊天插话、回应和万能口头禅',
    titleHe: 'תגובות יומיומיות',
    badgeBg: 'bg-amber-500',
    accentBg: 'bg-amber-50 border-amber-200 text-amber-700',
  },
  {
    id: 'food-shopping',
    emoji: '☕',
    titleZh: '点餐与购物',
    subtitleZh: '咖啡馆、餐厅与超市实用句',
    titleHe: 'אוכל וקניות',
    badgeBg: 'bg-sky-500',
    accentBg: 'bg-sky-50 border-sky-200 text-sky-700',
  },
]

export const EVERYDAY_PHRASES: EverydayPhrase[] = [
  // 基础问候与礼貌 (6)
  {
    id: 'ep-boker-tov',
    setId: 'greetings',
    hebrew: 'בּוֹקֶר טוֹב',
    romanized: 'Boker tov',
    hanziPhonetic: '波克尔 托夫',
    zh: '早上好',
    tipZh: '早上见面、进店或打招呼时都可以说。',
  },
  {
    id: 'ep-ma-nishma',
    setId: 'greetings',
    hebrew: 'מָה נִשְׁמַע?',
    romanized: 'Ma nishma?',
    hanziPhonetic: '玛 尼什玛？',
    zh: '最近怎么样？',
    tipZh: '以色列最常用的打招呼方式，相当于“你好吗/最近咋样”。',
  },
  {
    id: 'ep-hakol-beseder',
    setId: 'greetings',
    hebrew: 'הַכֹּל בְּסֵדֶר',
    romanized: 'Hakol beseder',
    hanziPhonetic: '哈科尔 贝赛德',
    zh: '一切都好 / 没问题',
    tipZh: '别人问你近况，或者安慰对方“没事”时都能用。',
  },
  {
    id: 'ep-toda-raba',
    setId: 'greetings',
    hebrew: 'תּוֹדָה רַבָּה',
    romanized: 'Toda raba',
    hanziPhonetic: '托达 拉巴',
    zh: '非常感谢',
    tipZh: '比单独说“תּוֹדָה（谢谢）”更有礼貌。',
  },
  {
    id: 'ep-sliha',
    setId: 'greetings',
    hebrew: 'סְלִיחָה',
    romanized: 'Sliha',
    hanziPhonetic: '斯利哈',
    zh: '不好意思 / 请问 / 对不起',
    tipZh: '既可以道歉，也可以在问路、叫服务员时当“请问”用。',
  },
  {
    id: 'ep-bevakasha',
    setId: 'greetings',
    hebrew: 'בְּבַקָּשָׁה',
    romanized: 'Bevakasha',
    hanziPhonetic: '贝瓦卡沙',
    zh: '请 / 不客气',
    tipZh: '请求别人时表示“请”，别人道谢时回复表示“不客气”。',
  },

  // 高频口语反应 (6)
  {
    id: 'ep-beemet',
    setId: 'reactions',
    hebrew: 'בֶּאֱמֶת?',
    romanized: "Be'emet?",
    hanziPhonetic: '贝埃梅特？',
    zh: '真的吗？',
    tipZh: '聊天时表达惊讶或确认，日常对话超高频。',
  },
  {
    id: 'ep-ein-beaya',
    setId: 'reactions',
    hebrew: 'אֵין בְּעָיָה',
    romanized: 'Ein beaya',
    hanziPhonetic: '艾因 贝阿亚',
    zh: '没问题',
    tipZh: '答应别人请求或回复“不好意思”时常说。',
  },
  {
    id: 'ep-rega',
    setId: 'reactions',
    hebrew: 'רֶגַע',
    romanized: 'Rega',
    hanziPhonetic: '雷嘎',
    zh: '等一下',
    tipZh: '想让对方稍等片刻时说，也可以说“רֶגַע אֶחָד（等一秒）”。',
  },
  {
    id: 'ep-sababa',
    setId: 'reactions',
    hebrew: 'סַבָּבָּה',
    romanized: 'Sababa',
    hanziPhonetic: '萨巴巴',
    zh: '好的 / 没问题 / 太棒了',
    tipZh: '以色列国民口头禅，朋友间表示同意、满意都说这个。',
  },
  {
    id: 'ep-yalla',
    setId: 'reactions',
    hebrew: 'יַאלְלָה',
    romanized: 'Yalla',
    hanziPhonetic: '雅拉',
    zh: '走吧 / 快点 / 那就这样',
    tipZh: '催人出发、鼓励加油，或挂电话前说“好啦拜拜”都常用。',
  },
  {
    id: 'ep-ani-lo-mevin',
    setId: 'reactions',
    hebrew: 'אֲנִי לֹא מֵבִין',
    romanized: 'Ani lo mevin',
    hanziPhonetic: '阿尼 罗 梅文',
    zh: '我不明白 / 我听不懂',
    tipZh: '男生说 מֵבִין (mevin)，女生说 מְבִינָה (mevina)。',
  },

  // 点餐与购物 (6)
  {
    id: 'ep-efshar-kafe',
    setId: 'food-shopping',
    hebrew: 'אֶפְשָׁר קָפֶה בְּבַקָּשָׁה?',
    romanized: 'Efshar kafe, bevakasha?',
    hanziPhonetic: '埃夫沙尔 卡费，贝瓦卡沙？',
    zh: '可以来一杯咖啡吗？',
    tipZh: '“אֶפְשָׁר（可以吗）+ 东西”是点餐最万能的句型。',
  },
  {
    id: 'ep-efshar-mayim',
    setId: 'food-shopping',
    hebrew: 'אֶפְשָׁר מַיִם בְּבַקָּשָׁה?',
    romanized: 'Efshar mayim, bevakasha?',
    hanziPhonetic: '埃夫沙尔 玛伊姆，贝瓦卡沙？',
    zh: '请问可以给我点水吗？',
    tipZh: '在餐厅或咖啡馆要免费饮用水时非常实用。',
  },
  {
    id: 'ep-kama-ze-ole',
    setId: 'food-shopping',
    hebrew: 'כַּמָּה זֶה עוֹלֶה?',
    romanized: 'Kama ze ole?',
    hanziPhonetic: '卡玛 泽 奥雷？',
    zh: '这个多少钱？',
    tipZh: '市场、便利店、小摊问价必备句。',
  },
  {
    id: 'ep-bli-sukar',
    setId: 'food-shopping',
    hebrew: 'בְּלִי סֻכָּר',
    romanized: 'Bli sukar',
    hanziPhonetic: '布利 苏卡尔',
    zh: '不要糖',
    tipZh: '“בְּלִי（不要）”后面可以换成任何忌口，比如不要香菜、不要辣。',
  },
  {
    id: 'ep-heshbon-bevakasha',
    setId: 'food-shopping',
    hebrew: 'חֶשְׁבּוֹן בְּבַקָּשָׁה',
    romanized: 'Heshbon, bevakasha',
    hanziPhonetic: '赫什邦，贝瓦卡沙',
    zh: '请结账 / 买单',
    tipZh: '吃完饭向服务员示意结账时直接说这句。',
  },
  {
    id: 'ep-ze-taim-meod',
    setId: 'food-shopping',
    hebrew: 'זֶה טָעִים מְאוֹד',
    romanized: "Ze ta'im me'od",
    hanziPhonetic: '泽 塔伊姆 梅奥德',
    zh: '这个非常好吃',
    tipZh: '夸赞餐厅菜品或朋友做的饭，以色列人听了会很开心！',
  },
]

export function getDailyThreePhrases(date: Date = new Date()): EverydayPhrase[] {
  const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const dayIndex = Math.floor(localMidnight.getTime() / 86400000)

  return PHRASE_SETS.map((set, idx) => {
    const setPhrases = EVERYDAY_PHRASES.filter(p => p.setId === set.id)
    return setPhrases[((dayIndex + idx) % setPhrases.length + setPhrases.length) % setPhrases.length]
  })
}

export function getPhrasesForScope(scope: 'all' | 'daily' | PhraseSetId): EverydayPhrase[] {
  if (scope === 'daily') return getDailyThreePhrases()
  if (scope === 'all') return EVERYDAY_PHRASES
  return EVERYDAY_PHRASES.filter(p => p.setId === scope)
}

export function loadMasteredPhraseIds(): Set<string> {
  try {
    const saved = localStorage.getItem(EVERYDAY_MASTERED_KEY)
    if (!saved) return new Set()
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? new Set(parsed.filter((x): x is string => typeof x === 'string')) : new Set()
  } catch {
    return new Set()
  }
}

export function saveMasteredPhraseIds(ids: Set<string>): void {
  try {
    localStorage.setItem(EVERYDAY_MASTERED_KEY, JSON.stringify([...ids]))
  } catch {
    // ignore storage errors
  }
}
