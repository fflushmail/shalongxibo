import { useState, useCallback, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSwipeable } from 'react-swipeable'
import { VOCABULARY, getWordsByTopic, TOPIC_META } from '../data/vocabulary'
import { useProgress } from '../contexts/ProgressContext'
import { useLanguage } from '../contexts/LanguageContext'
import { topicLabel } from '../utils/topicLabel'
import FlashCard from '../components/FlashCard'
import { stopAllAudio } from '../utils/audioManager'
import { stopSpeaking } from '../utils/tts'
import type { Word } from '../types'

export default function Flashcards() {
  const { topic } = useParams<{ topic?: string }>()
  const navigate = useNavigate()
  const { markLearned, isLearned } = useProgress()
  const { t, isChineseMode, uiFont } = useLanguage()

  const words: Word[] = topic ? getWordsByTopic(topic) : VOCABULARY
  const topicMeta = topic ? TOPIC_META[topic] : null

  const [index, setIndex] = useState(0)
  const [exitDir, setExitDir] = useState<'left' | 'right' | null>(null)
  const [dragX, setDragX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [filter, setFilter] = useState<'all' | 'unlearned'>('all')

  const filtered = filter === 'unlearned' ? words.filter(w => !isLearned(w.id)) : words
  const current = filtered[index]
  const progress = filtered.length > 0 ? (index / filtered.length) * 100 : 0

  const stopAudio = useCallback(() => {
    stopAllAudio()
    stopSpeaking()
  }, [])

  // Stop audio on unmount or card advance
  useEffect(() => {
    return () => {
      stopAudio()
    }
  }, [stopAudio])

  const advanceAction = useCallback((action: 'skip' | 'learned') => {
    if (!current) return
    stopAudio()

    if (action === 'learned') markLearned(current.id)
    const visualDir: 'left' | 'right' =
      action === 'skip'
        ? (isChineseMode ? 'right' : 'left')
        : (isChineseMode ? 'left' : 'right')
    setExitDir(visualDir)
    setTimeout(() => {
      setIndex(i => Math.min(i + 1, filtered.length))
      setExitDir(null)
      setDragX(0)
    }, 280)
  }, [current, markLearned, filtered.length, stopAudio, isChineseMode])

  const handlers = useSwipeable({
    onSwipedLeft: () => advanceAction(isChineseMode ? 'learned' : 'skip'),
    onSwipedRight: () => advanceAction(isChineseMode ? 'skip' : 'learned'),
    onSwiping: (e) => { setDragX(e.deltaX); setIsDragging(true) },
    onSwiped: () => { setIsDragging(false) },
    trackMouse: true,
    delta: 50,
  })

  // Reset index and stop audio when topic/filter changes
  useEffect(() => {
    stopAudio()
    setIndex(0)
  }, [topic, filter, stopAudio])

  const cardStyle: React.CSSProperties = exitDir
    ? {
        transform: exitDir === 'left'
          ? 'translateX(-130%) rotate(-20deg)'
          : 'translateX(130%) rotate(20deg)',
        opacity: 0,
        transition: 'transform 0.28s ease-in, opacity 0.25s ease-in',
      }
    : isDragging
    ? {
        transform: `translateX(${dragX}px) rotate(${dragX * 0.04}deg)`,
        transition: 'none',
      }
    : {}

  const done = index >= filtered.length

  const TOPICS_LIST = [
    { key: 'all', label: t('filterAll') },
    ...(['greetings', 'daily', 'food', 'work', 'slang', 'numbers', 'verbs', 'health', 'shopping', 'transportation', 'directions'] as const).map(key => ({
      key,
      label: topicLabel(TOPIC_META[key], isChineseMode, key),
    })),
  ]

  return (
    <div className="min-h-full flex flex-col bg-sand">
      {/* 1. Top Header Banner */}
      <div className="bg-gradient-to-r from-deep-blue to-sky-blue px-5 page-header safe-top">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => { stopAudio(); navigate(-1) }}
            className="text-white/80 text-2xl w-8 active:scale-90 transition-transform"
          >
            {isChineseMode ? '›' : '‹'}
          </button>
          <div className="flex-1 min-w-0">
            <h1 className={`${uiFont} text-white font-bold text-lg leading-tight truncate`}>
              {topicMeta ? `${topicMeta.emoji} ${topicLabel(topicMeta, isChineseMode, topic)}` : t('cardsAllTitle')}
            </h1>
            <p className="text-white/60 text-xs">{t('cardsCount', { n: filtered.length })}</p>
          </div>
          <button
            onClick={() => setFilter(f => f === 'all' ? 'unlearned' : 'all')}
            className={`text-xs px-3 py-1.5 rounded-full ${uiFont} transition-all flex-shrink-0 ${
              filter === 'unlearned' ? 'bg-gold text-white shadow-sm' : 'bg-white/20 text-white hover:bg-white/30'
            }`}
          >
            {filter === 'all' ? t('filterAll') : t('filterUnlearned')}
          </button>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-white/20 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-gold h-1.5 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between items-center text-white/60 text-[11px] mt-1">
          <span>{topicMeta ? topicMeta.label : 'Flashcards'}</span>
          <span>{Math.min(index + 1, filtered.length)} / {filtered.length}</span>
        </div>
      </div>

      {/* 2. Category Selection Bar directly beneath Header Banner in document flow */}
      <div className="bg-sand border-b border-gray-200/70 py-2.5 px-4 shadow-sm z-10 flex-shrink-0">
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">
          {TOPICS_LIST.map(item => {
            const isActive = (topic || 'all') === item.key
            return (
              <button
                key={item.key}
                onClick={() => {
                  stopAudio()
                  navigate(item.key === 'all' ? '/cards' : `/cards/${item.key}`)
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${uiFont} transition-all flex-shrink-0 active:scale-95 ${
                  isActive
                    ? 'bg-deep-blue text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-sky-blue/40'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* 3. Main Vocabulary Flashcard Area positioned immediately below category bar */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-2 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="glass-card p-8 text-center max-w-xs mx-auto">
            <p className="text-5xl mb-3">🎉</p>
            <p className={`${uiFont} font-bold text-gray-800 text-lg mb-1`}>{t('cardsEmptyTitle')}</p>
            <p className={`${uiFont} text-gray-500 text-sm mb-5`}>{t('cardsEmptySub')}</p>
            <button onClick={() => setFilter('all')} className={`btn-primary ${uiFont} text-sm py-2 px-6`}>
              {t('cardsShowAll')}
            </button>
          </div>
        ) : done ? (
          <div className="glass-card p-8 text-center max-w-xs mx-auto animate-fade-in">
            <p className="text-6xl mb-3">⭐</p>
            <p className={`${uiFont} font-black text-deep-blue text-2xl mb-1`}>{t('cardsDoneTitle')}</p>
            <p className={`${uiFont} text-gray-600 text-sm mb-6`}>{t('cardsDoneSub')}</p>
            <div className="flex flex-col gap-2.5 w-full">
              <button onClick={() => setIndex(0)} className={`btn-primary ${uiFont} text-sm py-2.5`}>
                {t('cardsRestart')}
              </button>
              <button onClick={() => { stopAudio(); navigate('/quiz') }} className={`btn-gold ${uiFont} text-sm py-2.5`}>
                {t('cardsGoQuiz')}
              </button>
            </div>
          </div>
        ) : (
          <div
            {...handlers}
            className="w-full relative flex items-center justify-center my-auto"
            style={{ touchAction: 'pan-y' }}
          >
            {/* Key = current.id ensures card resets to front side on word change */}
            <FlashCard
              key={current.id}
              word={current}
              style={cardStyle}
              isDragging={isDragging}
              dragOffset={dragX}
            />
          </div>
        )}
      </div>

      {/* 4. Action Buttons at bottom of card deck */}
      {!done && filtered.length > 0 && (
        <div className="px-5 pt-1 pb-3 flex gap-3 flex-shrink-0">
          <button
            onClick={() => advanceAction('skip')}
            id="skip-card-btn"
            className={`flex-1 py-3.5 rounded-2xl bg-red-50 text-red-500 font-bold ${uiFont} text-sm
                       border border-red-100 active:scale-95 hover:bg-red-100 transition-all flex items-center justify-center gap-1.5 shadow-sm`}
          >
            <span>✕</span>
            <span>{t('btnSkip')}</span>
          </button>
          <button
            onClick={() => advanceAction('learned')}
            id="learned-card-btn"
            className={`flex-1 py-3.5 rounded-2xl bg-emerald-50 text-emerald-600 font-bold ${uiFont} text-sm
                       border border-emerald-100 active:scale-95 hover:bg-emerald-100 transition-all flex items-center justify-center gap-1.5 shadow-sm`}
          >
            <span>✓</span>
            <span>{t('btnLearned')}</span>
          </button>
        </div>
      )}
    </div>
  )
}
