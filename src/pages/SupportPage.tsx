import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext'

export default function SupportPage() {
  const navigate = useNavigate()
  const { t, isChineseMode, uiFont } = useLanguage()

  return (
    <div className="min-h-full flex flex-col bg-sand">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#FF5E78] to-[#FF8E53] px-5 page-header safe-top">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-white/80 text-2xl">{isChineseMode ? '›' : '‹'}</button>
          <div>
            <h1 className={`${uiFont} text-white font-black text-2xl`}>{t('supportTitle')}</h1>
            <p className={`${uiFont} text-white/70 text-sm`}>{t('supportSubtitle')}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-8">
        {/* Explanation */}
        <div className="px-5 py-4 space-y-3">
          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <p className={`${uiFont} text-gray-800 font-bold text-base mb-2`}>
              {t('supportFreeTitle')}
            </p>
            <p className={`${uiFont} text-gray-600 text-sm leading-relaxed`}>
              {t('supportFreeBody')}
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
            <p className={`${uiFont} text-amber-800 text-sm leading-relaxed`}>
              {t('supportKofiNote')}
            </p>
          </div>
        </div>

        {/* Ko-fi iframe */}
        <div className="px-5">
          <div className="rounded-2xl overflow-hidden shadow-lg border border-gray-100">
            <iframe
              id="kofiframe"
              src="https://ko-fi.com/ailixibo/?hidefeed=true&widget=true&embed=true&preview=true"
              style={{
                border: 'none',
                width: '100%',
                padding: '4px',
                background: '#f9f9f9',
              }}
              height="712"
              title="ailixibo"
            />
          </div>
        </div>

        {/* Footer note */}
        <div className="px-5 pt-4">
          <p className={`${uiFont} text-gray-400 text-xs text-center`}>
            {t('supportFooter')}
          </p>
        </div>
      </div>
    </div>
  )
}
