import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useProgress } from '../contexts/ProgressContext'
import { VOCABULARY } from '../data/vocabulary'
import PromoBanner from '../components/PromoBanner'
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
      alert('请在手机系统设置中允许"沙龙希伯"发送通知')
    }
  }

  const handleTestNotification = async () => {
    setTestingNotif(true)
    setTestResult(null)
    const ok = await sendTestNotification()
    setTestingNotif(false)
    if (ok) {
      setTestResult('测试通知已发送！请查看通知栏')
    } else {
      setTestResult('未能发送，请检查系统通知权限')
    }
    setTimeout(() => setTestResult(null), 4000)
  }

  const MENU_ITEMS = [
    {
      id: 'tracing',
      icon: '✍️',
      label: '手写体临摹练习',
      sublabel: 'Cursive Alphabet Tracing',
      color: 'from-amber-500 to-orange-600',
      onClick: () => navigate('/tracing'),
    },
    {
      id: 'alphabet',
      icon: '📖',
      label: '希伯来字母表',
      sublabel: 'Hebrew Alphabet & Nikud',
      color: 'from-purple-500 to-purple-700',
      onClick: () => navigate('/alphabet'),
    },
    {
      id: 'dialogues',
      icon: '💬',
      label: '实用情景对话',
      sublabel: 'Daily Scenarios',
      color: 'from-sky-blue to-deep-blue',
      onClick: () => navigate('/dialogues'),
    },
    {
      id: 'community',
      icon: '🌐',
      label: '学习社区社群',
      sublabel: 'WeChat / WhatsApp Group',
      color: 'from-[#25D366] to-[#128C7E]',
      onClick: () => navigate('/community'),
    },
    {
      id: 'bug-report',
      icon: '🐛',
      label: '反馈问题 / Bug',
      sublabel: '发现 Bug？告诉我们！',
      color: 'from-orange-400 to-red-500',
      onClick: () => window.open(BUG_REPORT_WHATSAPP, '_blank', 'noopener,noreferrer'),
    },
  ]

  return (
    <div className="min-h-full flex flex-col bg-sand">
      {/* Header */}
      <div className="bg-gradient-to-r from-deep-blue to-sky-blue px-5 page-header safe-top">
        <div className="flex items-center justify-between">
          <h1 className="chinese text-white font-black text-2xl">☰ 更多</h1>
          {/* Hybrid Auth Header Action */}
          {isGuest ? (
            <button
              onClick={() => navigate('/login')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gold text-deep-blue text-xs chinese font-bold shadow-xs active:scale-95 transition-all"
            >
              <span>🔑</span>
              <span>登录 / 注册</span>
            </button>
          ) : (
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/20 text-white text-xs chinese active:scale-95 transition-all hover:bg-white/30"
            >
              <span>👤</span>
              <span className="truncate max-w-[90px]">{user?.displayName}</span>
            </button>
          )}
        </div>
        <p className="chinese text-white/80 text-xs mt-1">
          {isGuest ? '当前以游客身份学习 · 登录可同步数据' : `你好，${user?.displayName} 👋`}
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
            <p className="chinese font-bold text-gray-800">已学 {totalLearned} / {VOCABULARY.length} 词</p>
            <p className="chinese text-gray-400 text-sm">{Math.round((totalLearned / VOCABULARY.length) * 100)}% 完成</p>
          </div>
          <button onClick={() => navigate('/profile')} className="ml-auto text-sky-blue text-sm chinese flex-shrink-0 font-bold">
            查看档案 →
          </button>
        </div>

        {/* Menu items */}
        {MENU_ITEMS.map(item => (
          <button
            key={item.id}
            id={`more-${item.id}-btn`}
            onClick={item.onClick}
            className="w-full flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm
                       hover:shadow-md hover:bg-gray-50 active:scale-[0.98] transition-all text-left border border-gray-100"
          >
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-2xl flex-shrink-0 shadow-md`}>
              {item.icon}
            </div>
            <div>
              <p className="chinese font-bold text-gray-800">{item.label}</p>
              <p className="text-gray-400 text-sm">{item.sublabel}</p>
            </div>
            <span className="ml-auto text-gray-300 text-xl">›</span>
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
                <p className="chinese font-bold text-gray-800 text-sm">每日新单词推送</p>
                <p className="chinese text-gray-400 text-xs">每天上午 09:00 推送一个实用希伯来单词</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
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
              <span className="chinese text-xs text-gray-400">已开启每日推送</span>
              <button
                onClick={handleTestNotification}
                disabled={testingNotif}
                className="text-xs text-sky-blue hover:text-deep-blue font-medium chinese bg-sky-50 px-3 py-1.5 rounded-lg active:scale-95 transition-all"
              >
                {testingNotif ? '发送中...' : '测试发送一条'}
              </button>
            </div>
          )}

          {testResult && (
            <p className="chinese text-xs text-emerald-600 mt-2 bg-emerald-50 p-2 rounded-lg text-center">
              {testResult}
            </p>
          )}
        </div>

        {/* Community tip */}
        <div className="bg-green-50 border border-green-100 rounded-2xl p-4 flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">💡</span>
          <div>
            <p className="chinese font-bold text-gray-800 text-sm mb-1">想建议新词汇或加入社群？</p>
            <p className="chinese text-gray-600 text-sm leading-relaxed">
              在我们的微信/WhatsApp 学习群里提问交流！
              群里有在以同胞和希伯来语母语者答疑！
            </p>
            <button
              onClick={() => navigate('/community')}
              className="mt-2 text-[#25D366] text-sm chinese font-semibold"
            >
              加入学习社群 →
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
            <div className="flex-1 text-left">
              <p className="font-black text-white chinese">请我喝杯奶茶</p>
              <p className="text-white/80 text-sm">支持沙龙希伯继续免费更新！</p>
            </div>
            <span className="text-white/80 text-xl">›</span>
          </div>
        </button>

        <p className="text-center text-gray-300 text-xs chinese pb-2">
          沙龙希伯 v1.0 · 为在以色列的中国朋友而制作 🇮🇱🇨🇳
        </p>
      </div>
    </div>
  )
}
