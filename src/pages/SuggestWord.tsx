import { useState } from 'react'
import { useLanguage } from '../contexts/LanguageContext'

export default function SuggestWord() {
  const { t, uiFont } = useLanguage()
  const [chineseWord, setChineseWord] = useState('')
  const [context, setContext] = useState('')
  const [submitterName, setSubmitterName] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chineseWord.trim()) {
      setError(t('suggestErrorEmpty'))
      return
    }
    setError('')

    const subject = encodeURIComponent(`${t('appName')} · ${chineseWord}`)
    const body = encodeURIComponent(
`Word suggestion (${t('appName')}):

Word: ${chineseWord}
Context: ${context || '-'}
Submitted by: ${submitterName || 'Anonymous'}`
    )

    window.location.href = `mailto:elianahaddad12@gmail.com?subject=${subject}&body=${body}`
    setSubmitted(true)
  }

  const reset = () => {
    setChineseWord(''); setContext(''); setSubmitterName(''); setSubmitted(false)
  }

  if (submitted) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center px-6 bg-sand text-center">
        <div className="text-6xl mb-4">📧</div>
        <h2 className={`${uiFont} font-black text-deep-blue text-2xl mb-3`}>{t('suggestThanksTitle')}</h2>
        <p className={`${uiFont} text-gray-500 mb-2 leading-relaxed`}>
          {t('suggestThanksBody')}
        </p>
        <p className={`${uiFont} text-gray-400 text-sm mb-8`}>
          {t('suggestThanksSub')}
        </p>
        <button onClick={reset} className={`btn-primary ${uiFont} w-full max-w-xs`}>
          {t('suggestAnotherBtn')}
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-full flex flex-col bg-sand">
      {/* Header */}
      <div className="bg-gradient-to-r from-deep-blue to-sky-blue px-5 pt-12 pb-6 safe-top">
        <h1 className={`${uiFont} text-white font-black text-2xl`}>{t('suggestTitle')}</h1>
        <p className={`${uiFont} text-white/70 text-sm mt-1`}>{t('suggestSubtitle')}</p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 pb-10 flex flex-col items-center">

        {/* Simple illustration */}
        <div className="text-7xl mb-4 mt-2">🗣️</div>

        <div className="glass-card p-5 mb-6 w-full">
          <p className={`${uiFont} text-gray-700 text-base leading-relaxed text-center`}>
            {t('suggestIntro')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 w-full">

          {/* MAIN: Word */}
          <div>
            <label className={`${uiFont} text-base font-bold text-gray-700 mb-2 block text-center`}>
              {t('suggestWordLabel')} <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={chineseWord}
              onChange={e => setChineseWord(e.target.value)}
              required
              autoFocus
              placeholder={t('suggestWordPlaceholder')}
              className={`w-full px-5 py-4 rounded-2xl border-2 border-gray-100 focus:border-sky-blue
                         outline-none bg-white text-gray-800 transition-colors ${uiFont} text-xl text-center`}
            />
            <p className={`${uiFont} text-gray-400 text-xs text-center mt-2`}>
              {t('suggestWordHint')}
            </p>
          </div>

          {/* Optional: Context */}
          <div>
            <label className={`${uiFont} text-sm font-medium text-gray-600 mb-2 block`}>
              {t('suggestContextLabel')}
            </label>
            <textarea
              value={context}
              onChange={e => setContext(e.target.value)}
              placeholder={t('suggestContextPlaceholder')}
              rows={3}
              className={`w-full px-4 py-3 rounded-2xl border-2 border-gray-100 focus:border-sky-blue
                         outline-none bg-white text-gray-700 transition-colors ${uiFont} resize-none text-sm`}
            />
          </div>

          {/* Optional: Name */}
          <div>
            <label className={`${uiFont} text-sm font-medium text-gray-600 mb-2 block`}>
              {t('suggestNameLabel')}
            </label>
            <input
              type="text"
              value={submitterName}
              onChange={e => setSubmitterName(e.target.value)}
              placeholder={t('suggestNamePlaceholder')}
              className={`w-full px-4 py-3 rounded-2xl border-2 border-gray-100 focus:border-sky-blue
                         outline-none bg-white text-gray-700 transition-colors ${uiFont}`}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
              <p className={`${uiFont} text-red-600 text-sm`}>⚠️ {error}</p>
            </div>
          )}

          <button
            type="submit"
            id="submit-suggestion-btn"
            className={`btn-primary w-full ${uiFont} text-lg py-4`}
          >
            {t('suggestSubmitBtn')}
          </button>

          <p className={`${uiFont} text-gray-300 text-xs text-center`}>
            {t('suggestFooterHint')}
          </p>
        </form>
      </div>
    </div>
  )
}
