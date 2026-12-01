import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AudioPlayer from '../components/AudioPlayer'
import { useLanguage } from '../contexts/LanguageContext'
import { speakChinese } from '../utils/tts'

type PinyinTab = 'tones' | 'letters'

interface ToneItem {
  num: string
  mark: string
  pitch: string
  title: string
  desc: string
  pinyin: string
  hanzi: string
  hebrew: string
  color: string
  badgeBg: string
  path: string
}

const TONES: ToneItem[] = [
  {
    num: '1',
    mark: 'ā',
    pitch: '55',
    title: 'טון ראשון — גבוה וישר',
    desc: 'נשאר גבוה ואחיד בלי לעלות או לרדת, כמו צליל מתמשך.',
    pinyin: 'mā',
    hanzi: '妈',
    hebrew: 'אמא',
    color: '#2563EB',
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    path: 'M 8 10 L 72 10',
  },
  {
    num: '2',
    mark: 'á',
    pitch: '35',
    title: 'טון שני — עולה',
    desc: 'מתחיל באמצע ועולה כלפי מעלה, כמו כששואלים בעברית "מה?!"',
    pinyin: 'má',
    hanzi: '麻',
    hebrew: 'שומשום / קנבוס',
    color: '#059669',
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    path: 'M 8 28 Q 38 22 72 8',
  },
  {
    num: '3',
    mark: 'ǎ',
    pitch: '214',
    title: 'טון שלישי — יורד ונמוך',
    desc: 'יורד נמוך ואז עולה מעט בסוף (בדיבור מהיר נשאר נמוך ועמוק).',
    pinyin: 'mǎ',
    hanzi: '马',
    hebrew: 'סוס',
    color: '#D97706',
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
    path: 'M 8 24 Q 32 42 72 14',
  },
  {
    num: '4',
    mark: 'à',
    pitch: '51',
    title: 'טון רביעי — יורד בחדות',
    desc: 'יורד מהר מגבוה לנמוך בחדות, כמו פקודה קצרה או "לא!" החלטי.',
    pinyin: 'mà',
    hanzi: '骂',
    hebrew: 'לנזוף / לקלל',
    color: '#DC2626',
    badgeBg: 'bg-red-50 text-red-700 border-red-200',
    path: 'M 8 8 Q 42 22 72 40',
  },
  {
    num: '0',
    mark: 'a',
    pitch: '·',
    title: 'טון ניטרלי — קצר וקליל',
    desc: 'בלי סימן טון מעל האות. נאמר קצר וחלש, בעיקר במילות יחס ושאלה.',
    pinyin: 'ma',
    hanzi: '吗',
    hebrew: 'האם? (מילת שאלה)',
    color: '#64748B',
    badgeBg: 'bg-gray-100 text-gray-700 border-gray-200',
    path: 'M 34 24 A 6 6 0 1 0 46 24 A 6 6 0 1 0 34 24',
  },
]

interface SoundRow {
  symbol: string
  hebrewApprox: string
  tip: string
  pinyin: string
  hanzi: string
  meaning: string
}

const TRICKY_INITIALS: SoundRow[] = [
  { symbol: 'c', hebrewApprox: 'צ (עם אוויר)', tip: 'כמו צ׳ בשם "צליל", עם דחיפת אוויר החוצה.', pinyin: 'cài', hanzi: '菜', meaning: 'ירק / מנה' },
  { symbol: 'z', hebrewApprox: 'דז (רכה)', tip: 'כמו דז במילה "דזל" או צ בלי אוויר.', pinyin: 'zài', hanzi: '在', meaning: 'ב- / נמצא' },
  { symbol: 's', hebrewApprox: 'ס', tip: 'כמו ס רגילה בעברית.', pinyin: 'sān', hanzi: '三', meaning: 'שלוש' },
  { symbol: 'ch', hebrewApprox: 'צ׳ (לשון אחורה + אוויר)', tip: 'קצה הלשון מתקפל אחורה לכיוון החך, עם אוויר.', pinyin: 'chī', hanzi: '吃', meaning: 'לאכול' },
  { symbol: 'zh', hebrewApprox: 'ג׳ (לשון אחורה)', tip: 'כמו J באנגלית (ג׳), אבל עם הלשון מקופלת אחורה.', pinyin: 'zhōng', hanzi: '中', meaning: 'אמצע / סין' },
  { symbol: 'sh', hebrewApprox: 'ש (לשון אחורה)', tip: 'כמו ש כבדה עם לשון מקופלת אחורה.', pinyin: 'shì', hanzi: '是', meaning: 'כן / להיות' },
  { symbol: 'r', hebrewApprox: 'בין ר׳ לז׳', tip: 'הלשון מקופלת אחורה כמו ב-sh, עם קול רוטט.', pinyin: 'rén', hanzi: '人', meaning: 'אדם' },
  { symbol: 'q', hebrewApprox: 'צ׳ רכה (בחיוך + אוויר)', tip: 'כמו "צ׳י" כשמחייכים, הלשון שטוחה וקדמית.', pinyin: 'qī', hanzi: '七', meaning: 'שבע' },
  { symbol: 'j', hebrewApprox: 'ג׳ רכה (בחיוך)', tip: 'כמו "ג׳י" עדינה כשהשפתיים מחייכות, בלי אוויר.', pinyin: 'jiā', hanzi: '家', meaning: 'בית / משפחה' },
  { symbol: 'x', hebrewApprox: 'ש רכה (בחיוך)', tip: 'בין ס ל-ש, רכה וקלילה עם חיוך בשפתיים.', pinyin: 'xièxie', hanzi: '谢谢', meaning: 'תודה' },
]

const ASPIRATION_PAIRS: SoundRow[] = [
  { symbol: 'b / p', hebrewApprox: 'בּ~פּ (רכה) / פּ (עם אוויר)', tip: 'b נשמעת כמו פּ ללא אוויר; p עם נשיפת אוויר חזקה.', pinyin: 'bàba · píngguǒ', hanzi: '爸爸 苹果', meaning: 'אבא · תפוח' },
  { symbol: 'd / t', hebrewApprox: 'ד~ט (רכה) / ט (עם אוויר)', tip: 'd רכה וללא אוויר; t עם דחיפת אוויר.', pinyin: 'dà · tā', hanzi: '大 他', meaning: 'גדול · הוא' },
  { symbol: 'g / k', hebrewApprox: 'ג~ק (רכה) / ק (עם אוויר)', tip: 'g ללא אוויר; k כמו כּ/ק עם הרבה אוויר.', pinyin: 'gēge · kāfēi', hanzi: '哥哥 咖啡', meaning: 'אח גדול · קפה' },
  { symbol: 'h', hebrewApprox: 'ח גרונית רכה', tip: 'קרובה ל-ח בעברית! יתרון גדול לדוברי עברית.', pinyin: 'hǎo', hanzi: '好', meaning: 'טוב' },
]

const VOWELS: SoundRow[] = [
  { symbol: 'a', hebrewApprox: 'אַ', tip: 'פתח רחב ופתוח.', pinyin: 'bàba', hanzi: '爸爸', meaning: 'אבא' },
  { symbol: 'o', hebrewApprox: 'אוֹ', tip: 'חולם עגול, שפתיים מעוגלות.', pinyin: 'wǒ', hanzi: '我', meaning: 'אני' },
  { symbol: 'e', hebrewApprox: 'אֶה עמוקה', tip: 'סגול עמוק ממרכז הגרון (לא "אי" של אנגלית).', pinyin: 'hē', hanzi: '喝', meaning: 'לשתות' },
  { symbol: 'i', hebrewApprox: 'אִי (או קצרה)', tip: 'בדרך כלל אִי. אחרי z/c/s/zh/ch/sh/r נשמעת קצרה וסתומה.', pinyin: 'nǐ · shì', hanzi: '你 是', meaning: 'אתה · כן' },
  { symbol: 'u', hebrewApprox: 'אוּ', tip: 'שורוק עגול, שפתיים קדימה.', pinyin: 'bù', hanzi: '不', meaning: 'לא' },
  { symbol: 'ü', hebrewApprox: 'אוּ מעוגלת קדמית', tip: 'מבטאים אִי עם שפתיים עגולות של אוּ. אחרי j/q/x נכתבת u.', pinyin: 'lǜ · qù', hanzi: '绿 去', meaning: 'ירוק · ללכת' },
  { symbol: 'ao / ai', hebrewApprox: 'אַו / אַי', tip: 'תנועות משולבות ברורות וקלות לדוברי עברית.', pinyin: 'hǎo · ài', hanzi: '好 爱', meaning: 'טוב · אהבה' },
  { symbol: 'ei / ian / ong', hebrewApprox: 'אֵי / יֶן / אוֹנג', tip: 'שימו לב: ian נשמע "יֶן" ולא "יאן"!', pinyin: 'lèi · tiān · zhōng', hanzi: '累 天 中', meaning: 'עייף · יום · אמצע' },
]

function SoundSection({ title, subtitle, rows }: { title: string; subtitle: string; rows: SoundRow[] }) {
  return (
    <div className="space-y-2.5">
      <div>
        <h2 className="hebrew-ui font-black text-gray-800 text-base">{title}</h2>
        <p className="hebrew-ui text-gray-500 text-xs">{subtitle}</p>
      </div>
      <div className="space-y-2">
        {rows.map(r => (
          <div
            key={r.symbol}
            onClick={() => speakChinese(r.hanzi)}
            className="bg-white rounded-2xl p-3.5 shadow-sm border border-gray-100 flex items-center gap-3 cursor-pointer hover:border-sky-blue/40 active:scale-[0.99] transition-all"
          >
            <div className="pinyin min-w-[3.25rem] h-12 px-2 rounded-xl bg-deep-blue/10 text-deep-blue font-bold text-lg flex items-center justify-center flex-shrink-0">
              {r.symbol}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="hebrew-ui font-bold text-deep-blue text-sm">{r.hebrewApprox}</span>
                <span className="text-xs text-gray-400">·</span>
                <span className="chinese font-bold text-gray-800 text-sm">{r.hanzi}</span>
                <span className="pinyin text-sky-blue font-bold text-xs">{r.pinyin}</span>
                <span className="hebrew-ui text-gray-500 text-xs">({r.meaning})</span>
              </div>
              <p className="hebrew-ui text-gray-500 text-xs mt-1 leading-relaxed">{r.tip}</p>
            </div>
            <AudioPlayer ttsText={r.hanzi} size="sm" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function PinyinPage() {
  const navigate = useNavigate()
  const { t, isChineseMode, uiFont } = useLanguage()
  const [tab, setTab] = useState<PinyinTab>('tones')

  return (
    <div dir="rtl" className="min-h-full flex flex-col bg-sand">
      {/* Header */}
      <div className="bg-gradient-to-r from-deep-blue to-sky-blue px-5 pt-12 pb-5 safe-top">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate(-1)}
            className="text-white/80 text-2xl w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
          >
            {isChineseMode ? '›' : '‹'}
          </button>
          <div>
            <h1 className={`${uiFont} text-white font-black text-2xl`}>{t('pinyinTitle')}</h1>
            <p className="text-white/75 text-xs">{t('pinyinSubtitle')}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white/20 rounded-2xl p-1 flex gap-1">
          {([
            { id: 'tones' as PinyinTab, label: t('pinyinTabTones') },
            { id: 'letters' as PinyinTab, label: t('pinyinTabLetters') },
          ]).map(item => (
            <button
              key={item.id}
              id={`pinyin-tab-${item.id}`}
              onClick={() => setTab(item.id)}
              className={`flex-1 py-2 rounded-xl text-sm hebrew-ui font-bold transition-all ${
                tab === item.id ? 'bg-white text-deep-blue shadow-md' : 'text-white/85 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5">
        {tab === 'tones' ? (
          <>
            {/* Intro */}
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <p className="hebrew-ui font-bold text-deep-blue text-sm mb-1">💡 למה הטונים כל כך חשובים בסינית?</p>
              <p className="hebrew-ui text-gray-600 text-xs leading-relaxed">
                בסינית גובה הצליל משנה את המשמעות של המילה לגמרי! אותה הברה בדיוק (<span className="pinyin font-bold text-deep-blue">ma</span>) יכולה להיות "אמא", "סוס" או "שאלה" — הכול תלוי בטון. לחצו על כל כרטיס כדי לשמוע:
              </p>
            </div>

            {/* Tone Cards */}
            <div className="space-y-3">
              {TONES.map(tone => (
                <div
                  key={tone.num}
                  onClick={() => speakChinese(tone.hanzi)}
                  className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:border-sky-blue/40 active:scale-[0.99] transition-all"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`px-2.5 py-1 rounded-xl border text-xs font-black flex-shrink-0 ${tone.badgeBg}`}>
                        {tone.num === '0' ? 'ניטרלי' : `טון ${tone.num}`}
                      </span>
                      <div className="min-w-0">
                        <p className="hebrew-ui font-black text-gray-800 text-sm">{tone.title}</p>
                        <p className="hebrew-ui text-gray-500 text-xs mt-0.5 leading-snug">{tone.desc}</p>
                      </div>
                    </div>
                    <AudioPlayer ttsText={tone.hanzi} size="md" />
                  </div>

                  {/* Contour + Example */}
                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="chinese text-3xl font-black text-deep-blue">{tone.hanzi}</span>
                      <div>
                        <p className="pinyin font-bold text-lg text-sky-blue leading-none">{tone.pinyin}</p>
                        <p className="hebrew-ui text-xs text-gray-600 mt-1">{tone.hebrew}</p>
                      </div>
                    </div>
                    <svg viewBox="0 0 80 48" className="w-20 h-12 bg-sand rounded-xl p-1 flex-shrink-0" aria-hidden="true">
                      <line x1="6" y1="10" x2="74" y2="10" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                      <line x1="6" y1="24" x2="74" y2="24" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                      <line x1="6" y1="38" x2="74" y2="38" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                      <path
                        d={tone.path}
                        fill={tone.num === '0' ? tone.color : 'none'}
                        stroke={tone.color}
                        strokeWidth={tone.num === '0' ? '0' : '4'}
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              ))}
            </div>

            {/* Tone Sandhi Tips */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2.5">
              <p className="hebrew-ui font-black text-amber-900 text-sm">✨ טיפ חשוב לדיבור טבעי (שינוי טונים)</p>
              <div className="flex items-center justify-between gap-3 bg-white/80 rounded-xl p-3">
                <div>
                  <p className="hebrew-ui text-xs font-bold text-gray-800">שני טונים שלישיים ברצף:</p>
                  <p className="hebrew-ui text-xs text-gray-600 mt-0.5">
                    הראשון הופך לטון שני! למשל <span className="chinese font-bold">你好</span>:
                    <span className="pinyin font-normal text-deep-blue mx-1">nǐ hǎo → ní hǎo</span>
                  </p>
                </div>
                <AudioPlayer ttsText="你好" size="sm" />
              </div>
              <p className="hebrew-ui text-xs text-amber-900/90 leading-relaxed">
                • המילה <strong>不 (<span className="pinyin font-bold">bù</span>, לא)</strong> הופכת ל-<span className="pinyin font-bold">bú</span> לפני טון רביעי (למשל <span className="pinyin font-normal">bú shì 不是</span>).
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <p className="hebrew-ui font-bold text-deep-blue text-sm mb-1">🔤 איך קוראים אותיות לטיניות בפיניין?</p>
              <p className="hebrew-ui text-gray-600 text-xs leading-relaxed">
                פיניין משתמש באותיות אנגלית, אבל חלקן נשמעות אחרת לגמרי מאנגלית! לחצו על כל שורה כדי לשמוע דוגמה חיה.
              </p>
            </div>

            <SoundSection
              title='אותיות "מפתיעות" (חובה להכיר!)'
              subtitle="אלו האותיות שגורמות לרוב הטעויות כשקוראים כמו באנגלית"
              rows={TRICKY_INITIALS}
            />

            <SoundSection
              title="זוגות עם ובלי אוויר (נשיפה)"
              subtitle="שימו יד מול הפה — באותיות הימניות מרגישים משב אוויר"
              rows={ASPIRATION_PAIRS}
            />

            <SoundSection
              title="תנועות וצירופים נפוצים"
              subtitle="איך נשמעות התנועות בפיניין"
              rows={VOWELS}
            />
          </>
        )}
      </div>
    </div>
  )
}
