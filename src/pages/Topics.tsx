import { useNavigate } from 'react-router-dom'
import { VOCABULARY, TOPICS, TOPIC_META } from '../data/vocabulary'
import { EVERYDAY_PHRASES, loadMasteredPhraseIds } from '../data/everydayPhrases'
import { useProgress } from '../contexts/ProgressContext'
import { useLanguage } from '../contexts/LanguageContext'
import { topicLabel } from '../utils/topicLabel'

export default function Topics() {
  const navigate = useNavigate()
  const { learnedIds } = useProgress()
  const { t, isChineseMode, uiFont } = useLanguage()
  const everydayMasteredCount = loadMasteredPhraseIds().size

  return (
    <div className="min-h-full flex flex-col bg-sand">
      {/* Header */}
      <div className="bg-gradient-to-r from-deep-blue to-sky-blue px-5 pt-12 pb-6 safe-top">
        <h1 className={`${uiFont} text-white font-black text-2xl`}>{t('topicsTitle')}</h1>
        <p className={`${uiFont} text-white/70 text-sm mt-1`}>{t('topicsSub')}</p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        {/* All Words card */}
        <button
          id="topic-all-btn"
          onClick={() => navigate('/cards')}
          className="w-full glass-card p-4 mb-4 flex items-center gap-4 active:scale-[0.98] transition-all text-start"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-deep-blue to-sky-blue flex items-center justify-center text-2xl shadow-lg">
            📚
          </div>
          <div className="flex-1">
            <p className={`${uiFont} font-bold text-gray-800 text-lg`}>{t('allWords')}</p>
            <p className="text-gray-500 text-sm">{t('wordsCount', { n: VOCABULARY.length })}</p>
          </div>
          <div className="text-end">
            <p className="font-bold text-deep-blue text-sm">{learnedIds.size}</p>
            <p className={`text-gray-400 text-xs ${uiFont}`}>{t('learnedLabel')}</p>
          </div>
        </button>

        {/* Everyday Expressions Pack banner */}
        {!isChineseMode && (
          <button
            id="topic-everyday-phrases-btn"
            onClick={() => navigate('/phrases')}
            className="w-full bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 mb-4 flex items-center gap-4 shadow-sm active:scale-[0.98] transition-all text-start"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-2xl shadow-md flex-shrink-0">
              🗣️
            </div>
            <div className="flex-1 min-w-0">
              <p className={`${uiFont} font-bold text-[#0F172A] text-base leading-tight`}>
                {t('everydayTitle')}
              </p>
              <p className={`${uiFont} text-amber-800/80 text-xs mt-1 leading-snug`}>
                {t('everydayTopicBannerDesc')}
              </p>
            </div>
            <div className="text-end flex-shrink-0">
              <p className="font-bold text-amber-700 text-sm">
                {everydayMasteredCount}/{EVERYDAY_PHRASES.length}
              </p>
              <p className={`text-amber-700/70 text-[11px] ${uiFont}`}>{t('learnedLabel')}</p>
            </div>
          </button>
        )}

        {/* Topic grid */}
        <div className="grid grid-cols-1 gap-3">
          {TOPICS.map(topic => {
            const meta = TOPIC_META[topic] || { emoji: '📝', label: topic, labelZh: topic, labelHe: topic, color: 'bg-gray-500' }
            const topicWords = VOCABULARY.filter(w => w.topic === topic)
            const learnedCount = topicWords.filter(w => learnedIds.has(w.id)).length
            const pct = topicWords.length > 0 ? Math.round((learnedCount / topicWords.length) * 100) : 0

            return (
              <button
                key={topic}
                id={`topic-dir-${topic}-btn`}
                onClick={() => navigate(`/cards/${topic}`)}
                className="glass-card p-4 flex items-center gap-4 active:scale-[0.98] transition-all text-start"
              >
                <div className={`w-14 h-14 rounded-2xl ${meta.color} flex items-center justify-center text-2xl shadow-md flex-shrink-0`}>
                  {meta.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className={`${uiFont} font-bold text-gray-800`}>{topicLabel(meta, isChineseMode, topic)}</p>
                    <p className="text-gray-400 text-xs">{meta.label}</p>
                  </div>
                  {/* Mini progress bar */}
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-all ${pct === 100 ? 'bg-gold' : 'bg-sky-blue'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className={`text-gray-400 text-xs mt-1 ${uiFont}`}>
                    {t('wordsProgressShort', { a: learnedCount, b: topicWords.length, p: pct })}
                  </p>
                </div>
                <div className="flex-shrink-0 text-end">
                  {pct === 100 ? (
                    <span className="text-gold text-xl">⭐</span>
                  ) : (
                    <span className="text-gray-400 text-lg">{isChineseMode ? '‹' : '›'}</span>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* Legend */}
        <div className="mt-6 glass-card p-4">
          <p className={`${uiFont} font-medium text-gray-700 mb-3 text-sm`}>{t('difficultyLegend')}</p>
          <div className="flex gap-3">
            <span className="difficulty-beginner">{t('diffBeginner')}</span>
            <span className="difficulty-intermediate">{t('diffIntermediate')}</span>
            <span className="difficulty-advanced">{t('diffAdvanced')}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
