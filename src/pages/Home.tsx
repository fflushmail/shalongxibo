import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { VOCABULARY, TOPIC_META } from '../data/vocabulary'
import { getDailyDialogue } from '../data/dialogues'
import { useProgress } from '../contexts/ProgressContext'
import { useAuth } from '../contexts/AuthContext'
import AudioPlayer from '../components/AudioPlayer'
import PromoBanner from '../components/PromoBanner'
import DailyThreeWidget from '../components/DailyThreeWidget'
import { useLanguage } from '../contexts/LanguageContext'
import { topicLabel } from '../utils/topicLabel'

// ─── Daily notification logic ────────────────────────────────────────────────
const DAILY_NOTIF_KEY = 'shalong_last_notif_day'

async function requestAndShowDailyNotification(dialogue: ReturnType<typeof getDailyDialogue>) {
  if (!('Notification' in window)) return
  const todayStr = new Date().toISOString().slice(0, 10)
  if (localStorage.getItem(DAILY_NOTIF_KEY) === todayStr) return
  let permission = Notification.permission
  if (permission === 'default') permission = await Notification.requestPermission()
  if (permission === 'granted') {
    const line = dialogue.lines[0]
    new Notification('沙龙希伯 · 今日对话 🇮🇱', {
      body: `${line.hebrew}\n${line.romanized} — ${line.hanzi}`,
      icon: '/logo.png',
      badge: '/logo.png',
      tag: 'daily-dialogue',
    })
    localStorage.setItem(DAILY_NOTIF_KEY, todayStr)
  }
}

export default function Home() {
  const navigate = useNavigate()
  const { totalLearned, streak } = useProgress()
  const { user, isGuest } = useAuth()
  const { t, isChineseMode, uiFont } = useLanguage()
  const total = VOCABULARY.length
  const pct = Math.round((totalLearned / total) * 100)
  const featuredTopics = ['greetings', 'slang', 'work', 'food']
  const dailyDialogue = getDailyDialogue()

  useEffect(() => {
    const timer = setTimeout(() => requestAndShowDailyNotification(dailyDialogue), 1500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-full bg-[#F8FAFC] overflow-y-auto">

      {/* ── Top bar ── */}
      <div className="px-5 page-header flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt={t('appName')} className="w-11 h-11 rounded-2xl shadow-md" />
          <div>
            <h1 className={`font-bold text-[#0F172A] text-lg leading-none ${uiFont}`}>{t('appName')}</h1>
            <p className="text-[#64748B] text-xs mt-0.5 font-mono">{isChineseMode ? 'Pengyou · 学中文' : 'Shalom Xibo'}</p>
          </div>
        </div>

        {/* Hybrid Auth Header Action */}
        {isGuest ? (
          <button
            onClick={() => navigate('/login')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-deep-blue text-white
                       text-xs ${uiFont} font-bold shadow-sm hover:bg-sky-blue active:scale-95 transition-all`}
          >
            <span>🔑</span>
            <span>{t('loginRegister')}</span>
          </button>
        ) : (
          <button
            onClick={() => navigate('/profile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E2E8F0]
                       text-[#0F172A] text-xs ${uiFont} font-bold shadow-sm
                       hover:bg-[#EFF6FF] hover:border-[#2563EB]/30 active:scale-95 transition-all`}
          >
            <span>👤</span>
            <span className="truncate max-w-[80px]">{user?.displayName === '学习者' ? t('defaultNickname') : user?.displayName}</span>
          </button>
        )}
      </div>

      {/* ── Hero tagline & Streak ── */}
      <div className="px-5 pb-4">
        <div className="flex items-center justify-between">
          <h2 className={`text-[#0F172A] text-2xl font-black leading-tight ${uiFont}`}>
            {t('homeTaglineL1')}<br />
            <span className="text-[#D97706]">{t('homeTaglineL2')}</span>
          </h2>
          <div className="bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-2xl text-center shadow-xs">
            <span className={`text-xs text-amber-700 font-bold ${uiFont} block`}>{t('streakLabel')}</span>
            <span className="text-base font-black text-amber-800">{t('streakDays', { n: streak })}</span>
          </div>
        </div>
        <p className={`text-[#64748B] text-xs ${uiFont} mt-1.5`}>{t('homeSubtitle')}</p>
      </div>

      {/* ── Dynamic Promo Banner (Firestore + Offline Fallback) ── */}
      <div className="px-5 pb-5">
        <PromoBanner />
      </div>

      {/* ── Step 1: Foundational Alphabet & Cursive Tracing Module ── */}
      <div className="px-5 pb-5">
        <div className="bg-gradient-to-br from-deep-blue to-sky-blue text-white rounded-3xl p-5 shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 text-9xl opacity-10 font-serif leading-none pointer-events-none">
            {isChineseMode ? '拼' : 'א'}
          </div>
          
          <div className="flex items-center gap-2 mb-2">
            <span className={`bg-gold text-deep-blue text-xs font-black px-2.5 py-0.5 rounded-full ${uiFont} shadow-xs`}>
              {t('step1Badge')}
            </span>
            {totalLearned === 0 && (
              <span className={`bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full ${uiFont} animate-pulse`}>
                {t('beginnerPick')}
              </span>
            )}
          </div>

          <h3 className={`${uiFont} font-black text-xl text-white mb-1`}>
            {t('step1Title')}
          </h3>
          <p className={`${uiFont} text-white/80 text-xs leading-relaxed mb-4`}>
            {t('step1Desc')}
          </p>

          <div className={`grid ${isChineseMode ? 'grid-cols-1' : 'grid-cols-2'} gap-2.5`}>
            <button
              onClick={() => navigate(isChineseMode ? '/pinyin' : '/alphabet')}
              id="step1-alphabet-btn"
              className={`py-2.5 px-3 rounded-2xl bg-white text-deep-blue font-bold ${uiFont} text-xs
                         shadow-md hover:bg-amber-50 active:scale-95 transition-all flex items-center justify-center gap-1.5`}
            >
              <span>📖</span>
              <span>{isChineseMode ? t('menuPinyin') : t('alphabetTable')}</span>
            </button>
            {!isChineseMode && (
            <button
              onClick={() => navigate('/tracing')}
              id="step1-tracing-btn"
              className={`py-2.5 px-3 rounded-2xl bg-gold text-deep-blue font-black ${uiFont} text-xs
                         shadow-md hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5`}
            >
              <span>✍️</span>
              <span>{t('cursiveTracing')}</span>
            </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Learning Progress Card ── */}
      <div className="px-5 pb-5">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-4 flex items-center gap-4">
          <div className="relative w-16 h-16 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#E2E8F0" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke="#2563EB" strokeWidth="3"
                strokeDasharray={`${pct} ${100 - pct}`}
                strokeLinecap="round"
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[#0F172A] font-black text-base leading-none">{pct}%</span>
            </div>
          </div>
          <div className="flex-1">
            <p className={`text-[#0F172A] font-bold text-base ${uiFont}`}>{t('wordsProgress', { a: totalLearned, b: total })}</p>
            <p className={`text-[#64748B] text-xs ${uiFont}`}>{t('masteredProgress')}</p>
            {isGuest && (
              <button
                onClick={() => navigate('/login')}
                className={`mt-1 text-[#2563EB] text-xs ${uiFont} underline block`}
              >
                {t('loginToSync')}
              </button>
            )}
          </div>
          <button
            onClick={() => navigate('/cards')}
            className={`px-3.5 py-2 rounded-xl bg-[#EFF6FF] text-[#2563EB] text-xs ${uiFont} font-bold
                       hover:bg-[#DBEAFE] active:scale-95 transition-all flex-shrink-0`}
          >
            {t('continueLearning')}
          </button>
        </div>
      </div>

      {/* ── Step 2 & 3: Quick Learning Modules ── */}
      <div className="px-5 pb-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className={`${uiFont} font-bold text-[#0F172A] text-sm`}>{t('practiceAndQuiz')}</h3>
        </div>
        <div className={`grid ${isChineseMode ? 'grid-cols-3' : 'grid-cols-4'} gap-2`}>
          {/* Alphabet Tracing */}
          {!isChineseMode && <button
            onClick={() => navigate('/tracing')}
            id="start-tracing-btn"
            className="bg-[#FEF3C7] border border-[#FDE68A] rounded-2xl p-3 flex flex-col items-center gap-1.5
                       hover:bg-[#FDE68A] active:scale-95 transition-all group text-center"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">✍️</span>
            <span className={`${uiFont} text-[11px] font-bold text-[#92400E] leading-tight`}>{t('cursiveShort')}</span>
            <span className="text-[#92400E]/70 text-[9px]">Tracing</span>
          </button>}

          {/* Flashcards */}
          <button
            onClick={() => navigate('/cards')}
            id="start-flashcards-btn"
            className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-2xl p-3 flex flex-col items-center gap-1.5
                       hover:bg-[#DBEAFE] active:scale-95 transition-all group text-center"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">🃏</span>
            <span className={`${uiFont} text-[11px] font-bold text-[#1D4ED8] leading-tight`}>{t('flashcardsShort')}</span>
            <span className="text-[#64748B] text-[9px]">Cards</span>
          </button>

          {/* Quiz */}
          <button
            onClick={() => navigate('/quiz')}
            id="start-quiz-btn"
            className="bg-[#FAF5FF] border border-[#DDD6FE] rounded-2xl p-3 flex flex-col items-center gap-1.5
                       hover:bg-[#EDE9FE] active:scale-95 transition-all group text-center"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">🧠</span>
            <span className={`${uiFont} text-[11px] font-bold text-[#6D28D9] leading-tight`}>{t('quizShort')}</span>
            <span className="text-[#64748B] text-[9px]">Quiz</span>
          </button>

          {/* Games */}
          <button
            onClick={() => navigate('/games')}
            id="start-games-btn"
            className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-3 flex flex-col items-center gap-1.5
                       hover:bg-[#D1FAE5] active:scale-95 transition-all group text-center"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">🎮</span>
            <span className={`${uiFont} text-[11px] font-bold text-[#065F46] leading-tight`}>{t('gamesShort')}</span>
            <span className="text-[#64748B] text-[9px]">Games</span>
          </button>
        </div>
      </div>

      {/* ── Daily 3 Everyday Phrases Spotlight ── */}
      {!isChineseMode && (
        <div className="px-5 pb-5">
          <DailyThreeWidget />
        </div>
      )}

      {/* ── Hot Topics ── */}
      <div className="px-5 pb-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className={`${uiFont} font-bold text-[#0F172A] text-base`}>{t('hotTopics')}</h3>
          <button onClick={() => navigate('/topics')}
            className={`text-[#2563EB] text-xs font-bold ${uiFont} hover:text-[#1D4ED8] transition-colors`}>
            {t('allTopics')}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {featuredTopics.map(topic => {
            const meta = TOPIC_META[topic] || { emoji: '📝', labelZh: topic, color: 'bg-gray-500' }
            const count = VOCABULARY.filter(w => w.topic === topic).length
            return (
              <button
                key={topic}
                id={`topic-${topic}-btn`}
                onClick={() => navigate(`/cards/${topic}`)}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-3.5 flex items-center gap-3
                           hover:border-[#93C5FD] hover:shadow-sm hover:bg-[#F8FAFC]
                           active:scale-95 transition-all text-start"
              >
                <div className={`w-10 h-10 rounded-xl ${meta.color} flex items-center justify-center text-xl shadow-sm flex-shrink-0`}>
                  {meta.emoji}
                </div>
                <div>
                  <p className={`${uiFont} font-semibold text-[#0F172A] text-sm`}>{topicLabel(meta, isChineseMode, topic)}</p>
                  <p className="text-[#64748B] text-xs">{t('wordsCount', { n: count })}</p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Daily Dialogue Card ── */}
      <div className="px-5 pb-8">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden">
          {/* Header */}
          <div className="px-4 pt-4 pb-3 flex items-center justify-between border-b border-[#F1F5F9]">
            <div className="flex items-center gap-2">
              <span className="text-xl">{dailyDialogue.scenarioEmoji}</span>
              <div>
                <p className="chinese font-bold text-[#0F172A] text-sm">{dailyDialogue.titleZh}</p>
                <p className="text-[#64748B] text-xs">{t('dailyDialogueSub')}</p>
              </div>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem(DAILY_NOTIF_KEY)
                requestAndShowDailyNotification(dailyDialogue)
              }}
              className="w-8 h-8 rounded-full bg-[#F1F5F9] flex items-center justify-center text-base
                         hover:bg-[#E2E8F0] active:scale-90 transition-all"
              title={t('enableDailyNotif')}
            >
              🔔
            </button>
          </div>

          {/* First dialogue line preview */}
          <div className="px-4 py-3 bg-[#F8FAFC]">
            <p className="hebrew text-xl text-[#0F172A] font-bold leading-relaxed text-right mb-1">
              {dailyDialogue.lines[0].hebrew}
            </p>
            <p className="text-[#2563EB] text-sm italic mb-0.5">{dailyDialogue.lines[0].romanized}</p>
            {dailyDialogue.lines[0].hanziPhonetic && (
              <p className="chinese text-[#D97706] text-sm mb-0.5">{dailyDialogue.lines[0].hanziPhonetic}</p>
            )}
            <p className="chinese text-[#0F172A] font-semibold text-base">{dailyDialogue.lines[0].hanzi}</p>
            {dailyDialogue.lines[0].audioUrl && (
              <div className="mt-2">
                <AudioPlayer url={dailyDialogue.lines[0].audioUrl} size="sm" />
              </div>
            )}
          </div>

          {/* CTA */}
          <button
            onClick={() => navigate('/dialogues')}
            className={`w-full py-3 text-center ${uiFont} text-[#2563EB] text-sm font-medium
                       hover:bg-[#EFF6FF] active:bg-[#DBEAFE] transition-colors border-t border-[#F1F5F9]`}
          >
            {t('viewFullDialogue')}
          </button>
        </div>
      </div>
    </div>
  )
}
