import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getDailyThreePhrases,
  loadMasteredPhraseIds,
} from '../data/everydayPhrases'
import { useLanguage } from '../contexts/LanguageContext'

export default function DailyThreeWidget() {
  const navigate = useNavigate()
  const { t, uiFont } = useLanguage()

  const phrases = useMemo(() => getDailyThreePhrases(), [])
  const masteredIds = useMemo(() => loadMasteredPhraseIds(), [])
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})

  const toggleReveal = (id: string) => {
    setRevealedIds(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-lg flex-shrink-0">
            ✨
          </div>
          <div className="min-w-0">
            <h3 className={`${uiFont} font-bold text-[#0F172A] text-sm leading-tight`}>
              {t('everydayDailyThreeTitle')}
            </h3>
            <p className={`${uiFont} text-[#64748B] text-[11px] truncate`}>
              {t('everydayDailyThreeSub')}
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/phrases')}
          className={`${uiFont} text-[#2563EB] text-xs font-bold hover:text-[#1D4ED8] transition-colors flex-shrink-0`}
        >
          {t('everydayViewAllLink')}
        </button>
      </div>

      {/* 3 Phrase rows */}
      <div className="divide-y divide-[#F1F5F9]">
        {phrases.map((phrase, idx) => {
          const isOpen = !!revealedIds[phrase.id]
          const isMastered = masteredIds.has(phrase.id)

          return (
            <button
              key={phrase.id}
              type="button"
              onClick={() => toggleReveal(phrase.id)}
              aria-expanded={isOpen}
              className="w-full px-4 py-3 text-start hover:bg-[#F8FAFC] active:bg-[#F1F5F9] transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 h-5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </span>
                  <span className={`${uiFont} font-bold text-[#0F172A] text-sm truncate`}>
                    {phrase.zh}
                  </span>
                  {isMastered && (
                    <span className="text-emerald-600 text-xs flex-shrink-0" aria-label={t('everydayMarkedMastered')}>
                      ✓
                    </span>
                  )}
                </div>
                <span
                  className={`${uiFont} text-[11px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 transition-colors ${
                    isOpen
                      ? 'bg-[#E2E8F0] text-[#475569]'
                      : 'bg-[#EFF6FF] text-[#2563EB]'
                  }`}
                >
                  {isOpen ? t('everydayTapHide') : t('everydayTapReveal')}
                </span>
              </div>

              {isOpen && (
                <div className="mt-2.5 ms-7 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5 animate-fade-in">
                  <p className="hebrew text-xl font-bold text-deep-blue text-right leading-relaxed">
                    {phrase.hebrew}
                  </p>
                  <div className="mt-1.5 flex items-center flex-wrap gap-2">
                    <span className="text-[#2563EB] text-xs font-semibold">
                      {phrase.romanized}
                    </span>
                    <span className="chinese text-amber-800 bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded-lg text-xs font-semibold">
                      {phrase.hanziPhonetic}
                    </span>
                  </div>
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Footer CTA */}
      <button
        type="button"
        onClick={() => navigate('/phrases?mode=review&set=daily')}
        id="daily-three-review-btn"
        className={`w-full py-3 text-center ${uiFont} bg-[#EFF6FF] hover:bg-[#DBEAFE] active:bg-[#BFDBFE]
                   text-[#1D4ED8] text-sm font-bold transition-colors border-t border-[#E2E8F0]`}
      >
        {t('everydayDailyThreeReviewBtn')}
      </button>
    </div>
  )
}
