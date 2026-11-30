import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage, type TranslationKey } from '../contexts/LanguageContext'

type Tab = 'signin' | 'signup'

export default function Login() {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, firebaseUser, loading: authLoading } = useAuth()
  const { t, uiFont, mode, setMode, isChineseMode } = useLanguage()
  const navigate = useNavigate()

  const [tab, setTab] = useState<Tab>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (firebaseUser && !authLoading) {
      navigate('/', { replace: true })
    }
  }, [firebaseUser, authLoading, navigate])

  if (authLoading) {
    return (
      <div className="min-h-full flex items-center justify-center bg-sand">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-sky-blue border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className={`${uiFont} text-gray-500`}>{t('loading')}</p>
        </div>
      </div>
    )
  }

  const errorMessage = (code: string, fallback: string) => {
    if (!code.startsWith('auth/')) return fallback
    const translated = t(code as TranslationKey)
    return translated !== code ? translated : fallback
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (tab === 'signin') {
        await signInWithEmail(email, password)
      } else {
        await signUpWithEmail(email, password)
      }
    } catch (err: unknown) {
      const code = (err as { code?: string }).code || ''
      setError(errorMessage(code, t('loginFailed', { code: code || t('loginFailedGeneric') })))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    setError('')
    setLoading(true)
    try {
      await signInWithGoogle()
    } catch (err: unknown) {
      const code = (err as { code?: string }).code || ''
      setError(errorMessage(code, t('loginGoogleFailed')))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-full flex flex-col bg-gradient-to-b from-deep-blue to-sky-blue/30 overflow-y-auto">
      {/* Hero top */}
      <div className="pt-12 pb-6 px-6 text-center safe-top relative">
        <button
          onClick={() => navigate(-1)}
          className="absolute top-12 start-5 text-white/80 text-2xl w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
        >
          {isChineseMode ? '›' : '‹'}
        </button>

        {/* Language / learning-mode switcher */}
        <div
          id="login-language-switch"
          role="radiogroup"
          aria-label="Language"
          className="absolute top-12 end-5 flex bg-white/15 backdrop-blur-md rounded-full p-1 border border-white/20 shadow-lg"
        >
          {([
            { m: 'learnHebrew' as const, flag: '🇨🇳', label: '中文', font: 'chinese' },
            { m: 'learnChinese' as const, flag: '🇮🇱', label: 'עברית', font: 'hebrew-ui' },
          ]).map(opt => (
            <button
              key={opt.m}
              id={`lang-${opt.m}`}
              role="radio"
              aria-checked={mode === opt.m}
              onClick={() => { setMode(opt.m); setError('') }}
              className={`${opt.font} text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-300 ${
                mode === opt.m ? 'bg-white text-deep-blue shadow-md scale-105' : 'text-white/80 hover:text-white'
              }`}
            >
              <span className="me-1">{opt.flag}</span>{opt.label}
            </button>
          ))}
        </div>

        <img src="/logo.png" alt={t('appName')} className="w-20 h-20 rounded-3xl shadow-2xl mx-auto mb-3 mt-6" />
        <h1 className={`${uiFont} text-white font-black text-2xl mb-0.5`}>{t('appName')}</h1>
        <p className="text-white/60 text-xs font-mono">{t('appSubtitle')}</p>
        <p className={`${uiFont} text-white/80 text-xs mt-1.5`}>{t('loginTagline')}</p>
      </div>

      {/* Form Card */}
      <div className="flex-1 bg-sand rounded-t-[2rem] px-6 pt-6 pb-10 shadow-2xl">
        {/* Tab toggle */}
        <div className="bg-gray-200/80 rounded-2xl p-1 flex mb-5">
          {(['signin', 'signup'] as Tab[]).map(t2 => (
            <button
              key={t2}
              id={`auth-tab-${t2}`}
              onClick={() => { setTab(t2); setError('') }}
              className={`flex-1 py-2.5 rounded-xl text-sm ${uiFont} font-bold transition-all ${
                tab === t2 ? 'bg-white text-deep-blue shadow-md' : 'text-gray-500'
              }`}
            >
              {t2 === 'signin' ? t('loginTabSignin') : t('loginTabSignup')}
            </button>
          ))}
        </div>

        {/* Google button */}
        <button
          id="google-signin-btn"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full mb-4 py-3.5 rounded-2xl bg-white shadow-sm border border-gray-200
                     flex items-center justify-center gap-3 font-semibold text-gray-700
                     active:scale-95 transition-all hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span className={uiFont}>{t('loginGoogle')}</span>
        </button>

        <div className="relative mb-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className={`bg-sand px-3 text-gray-400 ${uiFont}`}>{t('loginOrEmail')}</span>
          </div>
        </div>

        {/* Email/Password form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className={`${uiFont} text-xs font-semibold text-gray-600 mb-1 block`}>{t('loginEmail')}</label>
            <input
              id="email-input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="your@email.com"
              className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-sky-blue
                         outline-none bg-white text-gray-800 transition-colors text-sm"
            />
          </div>
          <div>
            <label className={`${uiFont} text-xs font-semibold text-gray-600 mb-1 block`}>{t('loginPassword')}</label>
            <input
              id="password-input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
              placeholder="••••••••"
              minLength={6}
              className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-sky-blue
                         outline-none bg-white text-gray-800 transition-colors text-sm"
            />
            {tab === 'signup' && (
              <p className={`${uiFont} text-gray-400 text-[11px] mt-1 ms-1`}>{t('loginPasswordHint')}</p>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
              <span className="text-red-500 text-sm flex-shrink-0">⚠️</span>
              <p className={`${uiFont} text-red-600 text-xs leading-normal`}>{error}</p>
            </div>
          )}

          <button
            id="submit-auth-btn"
            type="submit"
            disabled={loading}
            className={`btn-primary w-full ${uiFont} disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 py-3.5`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {t('loginProcessing')}
              </>
            ) : tab === 'signin' ? t('loginSubmitSignin') : t('loginSubmitSignup')}
          </button>
        </form>

        {/* Guest continue */}
        <div className="mt-5 text-center">
          <button
            id="guest-continue-btn"
            onClick={() => navigate('/')}
            className={`${uiFont} text-sky-blue font-semibold text-xs underline active:text-deep-blue`}
          >
            {t('loginGuest')}
          </button>
        </div>
      </div>
    </div>
  )
}
