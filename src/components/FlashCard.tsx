import { useState } from 'react'
import type { Word } from '../types'
import AudioPlayer from './AudioPlayer'
import { useProgress } from '../contexts/ProgressContext'
import { useLanguage } from '../contexts/LanguageContext'
import { TOPIC_META, cleanHanzi } from '../data/vocabulary'
import { topicLabel } from '../utils/topicLabel'

interface FlashCardProps {
  word: Word
  style?: React.CSSProperties
  isDragging?: boolean
  dragOffset?: number
}

export default function FlashCard({ word, style, isDragging, dragOffset = 0 }: FlashCardProps) {
  const [flipped, setFlipped] = useState(false)
  const { isLearned, markLearned, unmarkLearned } = useProgress()
  const { t, isChineseMode, uiFont } = useLanguage()
  const learned = isLearned(word.id)
  const topic = TOPIC_META[word.topic] || { emoji: '📝', label: word.topic, labelZh: word.topic, labelHe: word.topic, color: 'bg-gray-500' }
  const topicName = topicLabel(topic, isChineseMode, word.topic)

  const toggleLearned = (e: React.MouseEvent) => {
    e.stopPropagation()
    learned ? unmarkLearned(word.id) : markLearned(word.id)
  }

  // Swipe hint opacity based on drag (RTL flips left/right meanings to match bottom buttons)
  const skipOpacity = (isChineseMode ? dragOffset > 0 : dragOffset < 0)
    ? Math.min(Math.abs(dragOffset) / 80, 1)
    : 0
  const learnedOpacity = (isChineseMode ? dragOffset < 0 : dragOffset > 0)
    ? Math.min(Math.abs(dragOffset) / 80, 1)
    : 0

  const difficultyLabel = {
    beginner: t('diffBeginner'),
    intermediate: t('diffIntermediate'),
    advanced: t('diffAdvanced'),
  }[word.difficulty]
  const difficultyClass = {
    beginner: 'difficulty-beginner',
    intermediate: 'difficulty-intermediate',
    advanced: 'difficulty-advanced',
  }[word.difficulty]

  const hasPhonetic = word.hanziPhonetic && word.hanziPhonetic.trim().length > 1
  const displayHanzi = cleanHanzi(word.hanzi)
  const activeTip = isChineseMode ? word.explanationHe : word.explanation

  return (
    <div
      className="flip-card w-full cursor-pointer select-none"
      style={{ height: 500, ...style }}
      onClick={() => !isDragging && setFlipped(f => !f)}
    >
      {/* Swipe hints */}
      <div className="absolute inset-0 flex items-center justify-between px-6 pointer-events-none z-20">
        <div className={`swipe-hint-left px-3 py-1.5 bg-red-100 rounded-xl border-2 border-red-400 text-sm ${uiFont}`}
          style={{ opacity: skipOpacity }}>{t('cardSkip')}</div>
        <div className={`swipe-hint-right px-3 py-1.5 bg-emerald-100 rounded-xl border-2 border-emerald-400 text-sm ${uiFont}`}
          style={{ opacity: learnedOpacity }}>{t('cardLearnedSwipe')}</div>
      </div>

      <div className={`flip-card-inner ${flipped ? 'flipped' : ''}`}>

        {/* ═══════════ FRONT: Pronunciation / Target word side ═══════════ */}
        <div className="flip-card-front">
          <div className="w-full h-full rounded-3xl overflow-hidden shadow-2xl shadow-deep-blue/20 flex flex-col bg-white">

            {/* Image with target word overlay */}
            <div className="relative h-44 overflow-hidden bg-gradient-to-br from-deep-blue to-sky-blue flex-shrink-0">
              {word.imageUrl && (
                <img
                  src={word.imageUrl}
                  alt={isChineseMode ? word.hebrew : word.hanzi}
                  className="w-full h-full object-cover opacity-60 mix-blend-luminosity"
                  loading="lazy"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-deep-blue/80 via-transparent to-transparent" />

              {/* Badges */}
              <div className="absolute top-3 start-3 flex gap-2 flex-wrap">
                <span className={`topic-badge ${topic.color}`}>{topic.emoji} {topicName}</span>
                <span className={difficultyClass}>{difficultyLabel}</span>
              </div>

              {/* Star */}
              <button onClick={toggleLearned}
                className="absolute top-3 end-3 w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm
                           flex items-center justify-center text-xl transition-transform active:scale-90">
                {learned ? '⭐' : '☆'}
              </button>

              {/* Target word — on image */}
              <div className="absolute bottom-3 left-0 right-0 text-center px-4">
                {isChineseMode ? (
                  <p className="chinese text-4xl font-black text-white leading-none drop-shadow-lg">
                    {displayHanzi}
                  </p>
                ) : (
                  <p className="hebrew text-4xl font-black text-white leading-none drop-shadow-lg">
                    {word.hebrew}
                  </p>
                )}
              </div>
            </div>

            {/* MAIN CONTENT: Pronunciation */}
            <div className="flex-1 flex flex-col items-center justify-center px-5 py-3 gap-2">
              {isChineseMode ? (
                <>
                  <div className="bg-gold/10 border-2 border-gold/30 rounded-2xl px-5 py-3.5 w-full text-center">
                    <p className={`text-[11px] text-gold/80 ${uiFont} mb-1 font-bold`}>{t('cardPinyin')}</p>
                    <p dir="ltr" className="text-deep-blue font-black text-3xl leading-tight tracking-wide">{word.pinyin}</p>
                  </div>

                  {/* Chinese TTS Audio */}
                  <div className="flex items-center gap-3 mt-2">
                    <AudioPlayer ttsText={displayHanzi} size="lg" />
                    <p className={`${uiFont} text-gray-400 text-xs`}>{t('cardTapToListen')}</p>
                  </div>
                </>
              ) : (
                <>
                  {/* Romanization — main pronunciation */}
                  <p className="text-sky-blue font-bold text-2xl tracking-widest">{word.romanized}</p>

                  {/* Chinese Phonetic — how to say it in Chinese sounds */}
                  {hasPhonetic ? (
                    <div className="bg-gold/10 border-2 border-gold/30 rounded-2xl px-5 py-3 w-full text-center">
                      <p className="text-[10px] text-gold/70 chinese mb-1 tracking-widest uppercase">{t('cardPhoneticHint')}</p>
                      <p className="chinese text-deep-blue font-black text-3xl leading-tight">{word.hanziPhonetic}</p>
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-2xl px-5 py-3 w-full text-center">
                      <p className="text-[10px] text-gray-400 chinese mb-1">{t('cardRefPronunciation')}</p>
                      <p className="text-gray-500 text-xl font-semibold">{word.romanized}</p>
                    </div>
                  )}

                  {/* Audio */}
                  <div className="flex items-center gap-3 mt-1">
                    <AudioPlayer url={word.audioUrl} size="lg" />
                    <p className="chinese text-gray-400 text-xs">{t('cardTapToListen')}</p>
                  </div>
                </>
              )}
            </div>

            {/* Flip hint */}
            <div className="pb-4 text-center border-t border-gray-100 pt-3">
              <p className={`text-xs text-gray-400 ${uiFont}`}>{t('cardFlipToMeaning')}</p>
            </div>
          </div>
        </div>

        {/* ═══════════ BACK: Meaning side ═══════════ */}
        <div className="flip-card-back">
          <div className="w-full h-full rounded-3xl overflow-hidden shadow-2xl shadow-deep-blue/20 flex flex-col
                          bg-gradient-to-br from-deep-blue via-[#1a5ba0] to-sky-blue">

            {/* Header row */}
            <div className="flex items-center justify-between px-5 pt-5 pb-2">
              <div className="flex gap-2 flex-wrap">
                <span className={`topic-badge ${topic.color}`}>{topic.emoji}</span>
                <span className={difficultyClass}>{difficultyLabel}</span>
              </div>
              {isChineseMode ? (
                <AudioPlayer ttsText={displayHanzi} size="sm" />
              ) : (
                <AudioPlayer url={word.audioUrl} size="sm" />
              )}
            </div>

            {/* Small reminder */}
            <div className="px-6 text-center mb-1">
              {isChineseMode ? (
                <>
                  <p className="chinese text-2xl text-white/75 font-bold">{displayHanzi}</p>
                  <p dir="ltr" className="text-sky-blue/85 text-sm font-medium mt-0.5">{word.pinyin}</p>
                </>
              ) : (
                <>
                  <p className="hebrew text-2xl text-white/70 font-bold">{word.hebrew}</p>
                  <p className="text-sky-blue/80 text-sm">{word.romanized}</p>
                  {hasPhonetic && (
                    <p className="chinese text-gold/80 text-sm mt-0.5">{word.hanziPhonetic}</p>
                  )}
                </>
              )}
            </div>

            <div className="flex-1 flex flex-col items-center justify-center px-6 gap-4">
              {/* BIG translation = the answer */}
              <div className="text-center">
                <p className={`text-[11px] text-white/60 ${uiFont} mb-2`}>{t('cardMeaning')}</p>
                {isChineseMode ? (
                  <p className="hebrew text-5xl font-black text-white leading-tight text-center">
                    {word.hebrew}
                  </p>
                ) : (
                  <p className="chinese text-5xl font-black text-white leading-tight text-center">
                    {word.hanzi}
                  </p>
                )}
              </div>

              {/* Explanation */}
              {activeTip && activeTip.trim() && (
                <div className="bg-white/10 rounded-2xl px-4 py-3 w-full">
                  <p className={`text-xs text-gold mb-1 ${uiFont}`}>{t('cardTip')}</p>
                  <p className={`${uiFont} text-white/90 text-sm leading-relaxed`}>{activeTip}</p>
                </div>
              )}
            </div>

            {/* Mark learned */}
            <div className="p-4 flex justify-center">
              <button
                onClick={toggleLearned}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium ${uiFont} text-sm
                  transition-all active:scale-95 ${
                    learned
                      ? 'bg-gold text-white shadow-lg shadow-gold/30'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
              >
                {learned ? t('cardLearned') : t('cardMarkLearned')}
              </button>
            </div>

            <div className="pb-4 text-center">
              <p className={`text-xs text-white/40 ${uiFont}`}>{t('cardFlipBack')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
