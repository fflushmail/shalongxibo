import { useState, useCallback, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  EVERYDAY_PHRASES,
  PHRASE_SETS,
  getPhrasesForScope,
  loadMasteredPhraseIds,
  saveMasteredPhraseIds,
  type EverydayPhrase,
  type PhraseSetId,
} from '../data/everydayPhrases'
import { useLanguage } from '../contexts/LanguageContext'

type PageMode = 'browse' | 'review'
type ReviewScope = 'all' | 'daily' | PhraseSetId
type BrowseFilter = 'all' | PhraseSetId

const VALID_SET_IDS: Set<string> = new Set(PHRASE_SETS.map(s => s.id))

function parseMode(raw: string | null): PageMode {
  return raw === 'review' ? 'review' : 'browse'
}

function parseReviewScope(raw: string | null): ReviewScope {
  if (raw === 'daily') return 'daily'
  if (raw && VALID_SET_IDS.has(raw)) return raw as PhraseSetId
  return 'all'
}

function parseBrowseFilter(raw: string | null): BrowseFilter {
  if (raw && VALID_SET_IDS.has(raw)) return raw as PhraseSetId
  return 'all'
}

export default function EverydayPhrasesPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { t, isChineseMode, uiFont } = useLanguage()

  const mode = parseMode(searchParams.get('mode'))
  const browseFilter = parseBrowseFilter(searchParams.get('set'))
  const reviewScope = parseReviewScope(searchParams.get('set'))

  const [masteredIds, setMasteredIds] = useState<Set<string>>(() => loadMasteredPhraseIds())

  // Review session state
  const [queue, setQueue] = useState<EverydayPhrase[]>(() => getPhrasesForScope(reviewScope))
  const [totalInSession, setTotalInSession] = useState<number>(() => getPhrasesForScope(reviewScope).length)
  const [sessionGotIt, setSessionGotIt] = useState<Set<string>>(() => new Set())
  const [loopedIds, setLoopedIds] = useState<Set<string>>(() => new Set())
  const [stillLearningCount, setStillLearningCount] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [attemptTick, setAttemptTick] = useState(0)
  const [repeatedSameCard, setRepeatedSameCard] = useState(false)

  const setMetaById = useMemo(
    () => Object.fromEntries(PHRASE_SETS.map(s => [s.id, s])) as Record<PhraseSetId, (typeof PHRASE_SETS)[number]>,
    []
  )

  const startSession = useCallback((scope: ReviewScope) => {
    const cards = getPhrasesForScope(scope)
    setQueue(cards)
    setTotalInSession(cards.length)
    setSessionGotIt(new Set())
    setLoopedIds(new Set())
    setStillLearningCount(0)
    setRevealed(false)
    setAttemptTick(0)
    setRepeatedSameCard(false)
  }, [])

  // Re-initialize review queue whenever scope or mode switches into review
  useEffect(() => {
    if (mode === 'review') {
      startSession(reviewScope)
    }
  }, [mode, reviewScope, startSession])

  const updateParams = (nextMode: PageMode, nextSet: ReviewScope) => {
    const params: Record<string, string> = { mode: nextMode }
    if (nextSet !== 'all') params.set = nextSet
    setSearchParams(params, { replace: true })
  }

  const toggleMastered = (id: string) => {
    setMasteredIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      saveMasteredPhraseIds(next)
      return next
    })
  }

  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) navigate(-1)
    else navigate('/')
  }

  const handleGotIt = () => {
    const current = queue[0]
    if (!current) return

    setQueue(prev => prev.slice(1))
    setRepeatedSameCard(false)
    setSessionGotIt(prev => {
      const next = new Set(prev)
      next.add(current.id)
      return next
    })
    setMasteredIds(prev => {
      const next = new Set(prev)
      next.add(current.id)
      saveMasteredPhraseIds(next)
      return next
    })
    setRevealed(false)
    setAttemptTick(tick => tick + 1)
  }

  const handleStillLearning = () => {
    const current = queue[0]
    if (!current) return

    const rest = queue.slice(1)
    let nextQueue: EverydayPhrase[]
    if (rest.length === 0) {
      nextQueue = [current]
      setRepeatedSameCard(true)
    } else if (rest.length === 1) {
      nextQueue = [rest[0], current]
      setRepeatedSameCard(false)
    } else {
      nextQueue = [rest[0], rest[1], current, ...rest.slice(2)]
      setRepeatedSameCard(false)
    }

    setQueue(nextQueue)
    setLoopedIds(prev => {
      const next = new Set(prev)
      next.add(current.id)
      return next
    })
    setStillLearningCount(c => c + 1)
    setMasteredIds(prev => {
      if (!prev.has(current.id)) return prev
      const next = new Set(prev)
      next.delete(current.id)
      saveMasteredPhraseIds(next)
      return next
    })
    setRevealed(false)
    setAttemptTick(tick => tick + 1)
  }

  const visibleSets = browseFilter === 'all'
    ? PHRASE_SETS
    : PHRASE_SETS.filter(s => s.id === browseFilter)

  const currentCard = queue[0]
  const currentSetMeta = currentCard ? setMetaById[currentCard.setId] : null
  const sessionPct = totalInSession > 0 ? Math.round((sessionGotIt.size / totalInSession) * 100) : 0

  return (
    <div className="min-h-full flex flex-col bg-[#F8FAFC]">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-deep-blue to-sky-blue px-5 page-header safe-top">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="text-white/85 text-2xl w-8 active:scale-90 transition-transform flex-shrink-0"
            aria-label="返回"
          >
            {isChineseMode ? '›' : '‹'}
          </button>
          <div className="flex-1 min-w-0">
            <h1 className={`${uiFont} text-white font-black text-xl leading-tight truncate`}>
              🗣️ {t('everydayTitle')}
            </h1>
            <p className={`${uiFont} text-white/75 text-xs mt-0.5 truncate`}>
              {t('everydaySubtitle')}
            </p>
          </div>
          <span className={`${uiFont} bg-white/20 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex-shrink-0`}>
            {t('everydayMasteredBadge', { a: masteredIds.size, b: EVERYDAY_PHRASES.length })}
          </span>
        </div>

        {/* Mode Switcher */}
        <div className="mt-4 grid grid-cols-2 gap-1.5 bg-white/15 p-1 rounded-2xl">
          <button
            type="button"
            id="phrases-mode-browse"
            onClick={() => updateParams('browse', browseFilter)}
            className={`${uiFont} py-2 rounded-xl text-xs font-bold transition-all ${
              mode === 'browse'
                ? 'bg-white text-deep-blue shadow-sm'
                : 'text-white/90 hover:bg-white/10'
            }`}
          >
            {t('everydayTabBrowse')}
          </button>
          <button
            type="button"
            id="phrases-mode-review"
            onClick={() => updateParams('review', mode === 'browse' ? browseFilter : reviewScope)}
            className={`${uiFont} py-2 rounded-xl text-xs font-bold transition-all ${
              mode === 'review'
                ? 'bg-gold text-deep-blue shadow-sm'
                : 'text-white/90 hover:bg-white/10'
            }`}
          >
            {t('everydayTabReview')}
          </button>
        </div>
      </div>

      {/* ═══════════════ BROWSE MODE ═══════════════ */}
      {mode === 'browse' && (
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {/* Category Filter Pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => updateParams('browse', 'all')}
              className={`${uiFont} px-3.5 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 transition-all active:scale-95 ${
                browseFilter === 'all'
                  ? 'bg-deep-blue text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-sky-blue/40'
              }`}
            >
              {t('everydayScopeAll', { n: EVERYDAY_PHRASES.length })}
            </button>
            {PHRASE_SETS.map(set => (
              <button
                key={set.id}
                type="button"
                onClick={() => updateParams('browse', set.id)}
                className={`${uiFont} px-3.5 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 transition-all active:scale-95 ${
                  browseFilter === set.id
                    ? 'bg-deep-blue text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-sky-blue/40'
                }`}
              >
                {set.emoji} {set.titleZh}
              </button>
            ))}
          </div>

          {/* Quick Review CTA */}
          <button
            type="button"
            onClick={() => updateParams('review', browseFilter)}
            className={`w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold ${uiFont} text-sm shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2`}
          >
            <span>🧠</span>
            <span>{t('everydayPracticeAll')}</span>
          </button>

          {/* Grouped Phrase Sets */}
          {visibleSets.map(set => {
            const setPhrases = EVERYDAY_PHRASES.filter(p => p.setId === set.id)
            const setMastered = setPhrases.filter(p => masteredIds.has(p.id)).length

            return (
              <section key={set.id} className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-9 h-9 rounded-xl ${set.badgeBg} text-white flex items-center justify-center text-lg shadow-sm flex-shrink-0`}>
                      {set.emoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className={`${uiFont} font-bold text-[#0F172A] text-base truncate`}>
                          {set.titleZh}
                        </h2>
                        <span className="text-[11px] font-bold text-[#64748B] bg-white border border-[#E2E8F0] px-2 py-0.5 rounded-full flex-shrink-0">
                          {setMastered}/{setPhrases.length}
                        </span>
                      </div>
                      <p className={`${uiFont} text-xs text-[#64748B] truncate`}>{set.subtitleZh}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateParams('review', set.id)}
                    className={`${uiFont} text-xs font-bold text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] px-3 py-1.5 rounded-full flex-shrink-0 active:scale-95 transition-all`}
                  >
                    {t('everydayPracticeSet')}
                  </button>
                </div>

                <div className="space-y-2.5">
                  {setPhrases.map(phrase => {
                    const isMastered = masteredIds.has(phrase.id)
                    return (
                      <div
                        key={phrase.id}
                        className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className={`${uiFont} text-base font-bold text-[#0F172A] leading-snug`}>
                            {phrase.zh}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleMastered(phrase.id)}
                            className={`${uiFont} text-[11px] font-semibold px-2.5 py-1 rounded-full border flex-shrink-0 transition-all active:scale-95 ${
                              isMastered
                                ? 'bg-amber-50 border-amber-300 text-amber-800'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1]'
                            }`}
                          >
                            {isMastered ? t('everydayMarkedMastered') : t('everydayMarkMastered')}
                          </button>
                        </div>

                        <p className="hebrew text-2xl font-bold text-deep-blue text-right leading-relaxed my-2">
                          {phrase.hebrew}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mb-2.5">
                          <span className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1">
                            <span className={`${uiFont} text-[10px] font-semibold text-amber-700`}>
                              {t('everydayPhoneticLabel')}
                            </span>
                            <span className={`${uiFont} text-sm font-black text-[#0F172A]`}>
                              {phrase.hanziPhonetic}
                            </span>
                          </span>
                          <span className="text-sky-blue text-sm font-semibold">
                            {phrase.romanized}
                          </span>
                        </div>

                        <p className={`${uiFont} text-xs text-[#64748B] leading-relaxed bg-[#F8FAFC] rounded-xl px-3 py-2`}>
                          💡 {phrase.tipZh}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}

      {/* ═══════════════ ACTIVE RECALL REVIEW MODE ═══════════════ */}
      {mode === 'review' && (
        <div className="flex-1 flex flex-col px-4 py-4 overflow-y-auto">
          {/* Scope Selector Pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 flex-shrink-0">
            <button
              type="button"
              onClick={() => updateParams('review', 'daily')}
              className={`${uiFont} px-3.5 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 transition-all active:scale-95 ${
                reviewScope === 'daily'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-amber-300'
              }`}
            >
              {t('everydayScopeDaily')}
            </button>
            <button
              type="button"
              onClick={() => updateParams('review', 'all')}
              className={`${uiFont} px-3.5 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 transition-all active:scale-95 ${
                reviewScope === 'all'
                  ? 'bg-deep-blue text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-sky-blue/40'
              }`}
            >
              {t('everydayScopeAll', { n: EVERYDAY_PHRASES.length })}
            </button>
            {PHRASE_SETS.map(set => (
              <button
                key={set.id}
                type="button"
                onClick={() => updateParams('review', set.id)}
                className={`${uiFont} px-3.5 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 transition-all active:scale-95 ${
                  reviewScope === set.id
                    ? 'bg-deep-blue text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-sky-blue/40'
                }`}
              >
                {set.emoji} {set.titleZh}
              </button>
            ))}
          </div>

          {/* Session Progress */}
          <div className="mb-4 flex-shrink-0">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className={`${uiFont} font-bold text-[#0F172A]`}>
                {t('everydaySessionProgress', { a: sessionGotIt.size, b: totalInSession })}
              </span>
              <span className={`${uiFont} font-semibold text-[#64748B]`}>
                {t('everydayRemaining', { n: queue.length })}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-2 rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${sessionPct}%` }}
              />
            </div>
          </div>

          {/* Completion Screen */}
          {queue.length === 0 ? (
            <div className="my-auto bg-white border border-[#E2E8F0] rounded-3xl p-7 text-center shadow-lg animate-fade-in">
              <p className="text-5xl mb-3">🎉</p>
              <h2 className={`${uiFont} text-xl font-black text-deep-blue mb-1.5`}>
                {t('everydayDoneTitle')}
              </h2>
              <p className={`${uiFont} text-sm text-[#475569] mb-2`}>
                {t('everydayDoneSub', { n: totalInSession })}
              </p>
              {stillLearningCount > 0 && (
                <p className={`${uiFont} text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-5`}>
                  {t('everydayDoneLoopStat', { n: stillLearningCount })}
                </p>
              )}
              {stillLearningCount === 0 && <div className="mb-4" />}

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => startSession(reviewScope)}
                  className={`btn-primary ${uiFont} text-sm py-3 w-full`}
                >
                  {t('everydayReviewAgain')}
                </button>
                {reviewScope === 'daily' && (
                  <button
                    type="button"
                    onClick={() => updateParams('review', 'all')}
                    className={`btn-gold ${uiFont} text-sm py-3 w-full`}
                  >
                    {t('everydayPracticeAllCta')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => updateParams('browse', reviewScope === 'daily' ? 'all' : reviewScope)}
                  className={`w-full py-2.5 rounded-xl bg-[#F1F5F9] text-[#475569] font-semibold ${uiFont} text-sm hover:bg-[#E2E8F0] transition-colors`}
                >
                  {t('everydayBackToList')}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center gap-4">
              {/* Active Recall Card */}
              <div
                key={`${currentCard.id}-${attemptTick}`}
                onClick={() => { if (!revealed) setRevealed(true) }}
                role={!revealed ? 'button' : undefined}
                tabIndex={!revealed ? 0 : undefined}
                onKeyDown={e => {
                  if (!revealed && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault()
                    setRevealed(true)
                  }
                }}
                className={`bg-white border border-[#E2E8F0] rounded-3xl p-6 shadow-lg min-h-[340px] flex flex-col justify-between transition-all ${
                  !revealed ? 'cursor-pointer active:scale-[0.99]' : ''
                }`}
              >
                {/* Card top badges */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  {currentSetMeta && (
                    <span className={`${uiFont} inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${currentSetMeta.accentBg}`}>
                      <span>{currentSetMeta.emoji}</span>
                      <span>{currentSetMeta.titleZh}</span>
                    </span>
                  )}
                  {loopedIds.has(currentCard.id) && (
                    <span className={`${uiFont} text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200`}>
                      {t('everydayLoopBadge')}
                    </span>
                  )}
                </div>

                {/* Simplified Chinese Prompt */}
                <div className="my-5 text-center">
                  <p className={`${uiFont} text-xs text-[#64748B] mb-2`}>
                    {t('everydayRecallPrompt')}
                  </p>
                  <p className={`${uiFont} text-3xl font-black text-[#0F172A] leading-snug`}>
                    {currentCard.zh}
                  </p>
                  {!revealed && repeatedSameCard && (
                    <p className={`${uiFont} mt-3 inline-block text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full`}>
                      {t('everydayRetryLastHint')}
                    </p>
                  )}
                </div>

                {/* Hidden / Revealed Answer Area */}
                {!revealed ? (
                  <button
                    type="button"
                    id="everyday-reveal-btn"
                    onClick={e => {
                      e.stopPropagation()
                      setRevealed(true)
                    }}
                    className={`w-full py-3.5 px-4 rounded-2xl bg-[#EFF6FF] hover:bg-[#DBEAFE] active:scale-[0.98]
                               border border-[#BFDBFE] text-[#1D4ED8] font-bold ${uiFont} text-sm transition-all`}
                  >
                    {t('everydayRevealBtn')}
                  </button>
                ) : (
                  <div className="pt-4 border-t border-[#E2E8F0] space-y-3 animate-fade-in">
                    <p className="hebrew text-3xl sm:text-4xl font-black text-deep-blue text-center leading-relaxed">
                      {currentCard.hebrew}
                    </p>

                    <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-3.5 text-center">
                      <p className={`${uiFont} text-[10px] font-bold text-amber-700 mb-1`}>
                        {t('everydayPhoneticLabel')}
                      </p>
                      <p className={`${uiFont} text-xl font-black text-[#0F172A]`}>
                        {currentCard.hanziPhonetic}
                      </p>
                      <p className="text-sm font-semibold text-sky-blue mt-1">
                        <span className={`${uiFont} text-xs text-[#64748B] me-1.5`}>
                          {t('everydayRomanizedLabel')}
                        </span>
                        {currentCard.romanized}
                      </p>
                    </div>

                    <p className={`${uiFont} text-xs text-[#475569] bg-[#F8FAFC] rounded-xl px-3.5 py-2.5 leading-relaxed`}>
                      💡 {currentCard.tipZh}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons (visible after revealing) */}
              {revealed && (
                <div className="space-y-2 animate-fade-in">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      id="everyday-still-learning-btn"
                      onClick={handleStillLearning}
                      className={`py-3.5 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200
                                 font-bold ${uiFont} text-sm hover:bg-amber-100 active:scale-95 transition-all shadow-sm`}
                    >
                      {t('everydayBtnStillLearning')}
                    </button>
                    <button
                      type="button"
                      id="everyday-got-it-btn"
                      onClick={handleGotIt}
                      className={`py-3.5 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200
                                 font-bold ${uiFont} text-sm hover:bg-emerald-100 active:scale-95 transition-all shadow-sm`}
                    >
                      {t('everydayBtnGotIt')}
                    </button>
                  </div>
                  <p className={`${uiFont} text-center text-[11px] text-[#64748B]`}>
                    {t('everydayStillLearningHint')}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
