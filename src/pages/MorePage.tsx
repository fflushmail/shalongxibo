import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useProgress } from '../contexts/ProgressContext'
import { VOCABULARY } from '../data/vocabulary'
import PromoBanner from '../components/PromoBanner'
import { useLanguage } from '../contexts/LanguageContext'
import {
  isDailyNotificationEnabled,
  setDailyNotificationEnabled,
  sendTestNotification,
} from '../services/notificationService'

// Update this URL when the bug-report WhatsApp group is ready
const BUG_REPORT_WHATSAPP = 'https://chat.whatsapp.com/CzP0TemXmRuGybBstuhmZg' // replace with bug-report group URL

export default function MorePage() {
  const navigate = useNavigate()
  const { user, isGuest } = useAuth()
  const { totalLearned } = useProgress()
  const { t, isChineseMode, uiFont, mode, setMode } = useLanguage()
  const [notifEnabled, setNotifEnabled] = useState(isDailyNotificationEnabled())
  const [testingNotif, setTestingNotif] = useState(false)
  const [testResult, setTestResult] = useState<string | null>(null)

  useEffect(() => {
    setNotifEnabled(isDailyNotificationEnabled())
  }, [])

  const handleToggle = async (val: boolean) => {
    setNotifEnabled(val)
    const success = await setDailyNotificationEnabled(val)
    if (!success && val) {
      setNotifEnabled(false)
      alert(t('notifAllowAlert'))
    }
  }

  const handleTestNotification = async () => {
    setTestingNotif(true)
    setTestResult(null)
    const ok = await sendTestNotification()
    setTestingNotif(false)
    if (ok) {
      setTestResult(t('notifTestSent'))
    } else {
      setTestResult(t('notifTestFailed'))
    }
    setTimeout(() => setTestResult(null), 4000)
  }

  const MENU_ITEMS = [
    ...(isChineseMode ? [] : [{
      id: 'tracing',
      icon: '✍️',
      label: t('menuTracing'),
      sublabel: 'Cursive Alphabet Tracing',
      color: 'from-amber-500 to-orange-600',
      onClick: () => navigate('/tracing'),
    }]),
    {
      id: 'alphabet',
      icon: '📖',
      label: isChineseMode ? t('menuPinyin') : t('menuAlphabet'),
      sublabel: isChineseMode ? 'Pinyin & Tones' : 'Hebrew Alphabet & Nikud',
      color: 'from-purple-500 to-purple-700',
      onClick: () => navigate(isChineseMode ? '/pinyin' : '/alphabet'),
    },
    {
      id: 'language',
      icon: '🌍',
      label: t('language'),
      sublabel: mode === 'learnChinese' ? t('langLearnChinese') : t('langLearnHebrew'),
      color: 'from-indigo-500 to-blue-700',
      onClick: () => setMode(mode === 'learnChinese' ? 'learnHebrew' : 'learnChinese'),
    },
    {
      id: 'dialogues',
      icon: '💬',
      label: t('menuDialogues'),
      sublabel: 'Daily Scenarios',
      color: 'from-sky-blue to-deep-blue',
      onClick: () => navigate('/dialogues'),
    },
    {
      id: 'community',
      icon: '🌐',
      label: t('menuCommunity'),
      sublabel: 'WeChat / WhatsApp Group',
      color: 'from-[#25D366] to-[#128C7E]',
      onClick: () => navigate('/community'),
    },
    {
      id: 'bug-report',
      icon: '🐛',
      label: t('menuBugReport'),
      sublabel: t('menuBugReportSub'),
      color: 'from-orange-400 to-red-500',
      onClick: () => window.open(BUG_REPORT_WHATSAPP, '_blank', 'noopener,noreferrer'),
    },
  ]

  return (
    <div className="min-h-full flex flex-col bg-sand">
      {/* Header */}
      <div className="bg-gradient-to-r from-deep-blue to-sky-blue px-5 page-header safe-top">
        <div className="flex items-center justify-between">
          <h1 className={`${uiFont} text-white font-black text-2xl`}>{t('moreTitle')}</h1>
          {/* Hybrid Auth Header Action */}
          {isGuest ? (
            <button
              onClick={() => navigate('/login')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gold text-deep-blue text-xs ${uiFont} font-bold shadow-xs active:scale-95 transition-all`}
            >
              <span>🔑</span>
              <span>{t('loginRegister')}</span>
            </button>
          ) : (
            <button
              onClick={() => navigate('/profile')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/20 text-white text-xs ${uiFont} active:scale-95 transition-all hover:bg-white/30`}
            >
              <span>👤</span>
              <span className="truncate max-w-[90px]">{user?.displayName === '学习者' ? t('defaultNickname') : user?.displayName}</span>
            </button>
          )}
        </div>
        <p className={`${uiFont} text-white/80 text-xs mt-1`}>
          {isGuest ? t('guestStatus') : t('helloUser', { name: user?.displayName === '学习者' ? t('defaultNickname') : (user?.displayName ?? '') })}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">

        {/* Dynamic Promo Banner (Firestore + Offline Fallback) */}
        <PromoBanner />

        {/* Stats mini card */}
        <div className="glass-card p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-deep-blue to-sky-blue flex items-center justify-center text-white font-black text-lg flex-shrink-0">
            {totalLearned}
          </div>
          <div>
            <p className={`${uiFont} font-bold text-gray-800`}>{t('learnedProgress', { a: totalLearned, b: VOCABULARY.length })}</p>
            <p className={`${uiFont} text-gray-400 text-sm`}>{t('percentComplete', { n: Math.round((totalLearned / VOCABULARY.length) * 100) })}</p>
          </div>
          <button onClick={() => navigate('/profile')} className={`ms-auto text-sky-blue text-sm ${uiFont} flex-shrink-0 font-bold`}>
            {t('viewProfile')}
          </button>
        </div>

        {/* Menu items */}
        {MENU_ITEMS.map(item => (
          <button
            key={item.id}
            id={`more-${item.id}-btn`}
            onClick={item.onClick}
            className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm
                       hover:shadow-md hover:bg-gray-50 active:scale-[0.98] transition-all text-start border border-gray-100"
          >
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-2xl flex-shrink-0 shadow-md`}>
              {item.icon}
            </div>
            <div>
              <p className={`${uiFont} font-bold text-gray-800`}>{item.label}</p>
              <p className="text-gray-400 text-sm">{item.sublabel}</p>
            </div>
            <span className="ms-auto text-gray-300 text-xl">{isChineseMode ? '‹' : '›'}</span>
          </button>
        ))}

        {/* Daily Notification Settings */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-blue flex items-center justify-center text-xl">
                🔔
              </div>
              <div>
                <p className={`${uiFont} font-bold text-gray-800 text-sm`}>{t('dailyWordPush')}</p>
                <p className={`${uiFont} text-gray-400 text-xs`}>{t('dailyWordPushDesc')}</p>
              </div>
            </div>
            <label dir="ltr" className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={notifEnabled}
                onChange={e => handleToggle(e.target.checked)}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-deep-blue"></div>
            </label>
          </div>

          {notifEnabled && (
            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
              <span className={`${uiFont} text-xs text-gray-400`}>{t('dailyPushOn')}</span>
              <button
                onClick={handleTestNotification}
                disabled={testingNotif}
                className={`text-xs text-sky-blue hover:text-deep-blue font-medium ${uiFont} bg-sky-50 px-3 py-1.5 rounded-lg active:scale-95 transition-all`}
              >
                {testingNotif ? t('sending') : t('sendTest')}
              </button>
            </div>
          )}

          {testResult && (
            <p className={`${uiFont} text-xs text-emerald-600 mt-2 bg-emerald-50 p-2 rounded-lg text-center`}>
              {testResult}
            </p>
          )}
        </div>

        {/* Community tip */}
        <div className="bg-green-50 border border-green-100 rounded-2xl p-4 flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">💡</span>
          <div>
            <p className={`${uiFont} font-bold text-gray-800 text-sm mb-1`}>{t('communityTipTitle')}</p>
            <p className={`${uiFont} text-gray-600 text-sm leading-relaxed`}>
              {t('communityTipBody')}
            </p>
            <button
              onClick={() => navigate('/community')}
              className={`mt-2 text-[#25D366] text-sm ${uiFont} font-semibold`}
            >
              {t('joinCommunity')}
            </button>
          </div>
        </div>

        {/* Milktea / Ko-fi */}
        <button
          onClick={() => navigate('/support')}
          id="milktea-btn"
          className="w-full rounded-2xl overflow-hidden active:scale-[0.98] transition-all hover:shadow-md"
        >
          <div className="bg-gradient-to-r from-[#FF5E78] to-[#FF8E53] p-4 flex items-center gap-4">
            <div className="text-3xl flex-shrink-0">🧋</div>
            <div className="flex-1 text-start">
              <p className={`font-black text-white ${uiFont}`}>{t('buyMeTea')}</p>
              <p className="text-white/80 text-sm">{t('buyMeTeaSub')}</p>
            </div>
            <span className="text-white/80 text-xl">{isChineseMode ? '‹' : '›'}</span>
          </div>
        </button>

        <p className={`text-center text-gray-300 text-xs ${uiFont} pb-2`}>
          {t('versionFooter')}
        </p>
      </div>
    </div>
  )
}
