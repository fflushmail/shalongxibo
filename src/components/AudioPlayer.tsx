import { useRef, useState, useCallback, useEffect } from 'react'
import { registerActiveAudio, stopAllAudio } from '../utils/audioManager'
import { speakChinese, stopSpeaking } from '../utils/tts'
import { useLanguage } from '../contexts/LanguageContext'

interface AudioPlayerProps {
  url?: string
  /** When provided, plays Chinese TTS via browser speechSynthesis instead of an audio URL. */
  ttsText?: string
  size?: 'sm' | 'md' | 'lg'
}

// Convert github.com raw URLs to raw.githubusercontent.com (CORS-friendly)
function normalizeAudioUrl(url: string): string {
  if (!url) return url
  return url
    .replace(
      /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/raw\/refs\/heads\/([^/]+)\//,
      'https://raw.githubusercontent.com/$1/$2/refs/heads/$3/'
    )
    .replace(
      /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/raw\/(?!refs)([^/]+)\//,
      'https://raw.githubusercontent.com/$1/$2/$3/'
    )
}

export default function AudioPlayer({ url = '', ttsText, size = 'md' }: AudioPlayerProps) {
  const { t } = useLanguage()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const mountedRef = useRef(true)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const fixedUrl = normalizeAudioUrl(url)

  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-11 h-11 text-base',
    lg: 'w-14 h-14 text-xl',
  }

  // Cleanup on unmount: immediately pause and reset
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (audioRef.current) {
        try {
          audioRef.current.pause()
          audioRef.current.currentTime = 0
        } catch {
          // ignore
        }
        audioRef.current = null
      }
      if (ttsText) stopSpeaking()
    }
  }, [ttsText])

  // Cleanup when url or ttsText changes
  useEffect(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      } catch {
        // ignore
      }
      audioRef.current = null
    }
    setPlaying(false)
    setError(false)
  }, [fixedUrl, ttsText])

  const play = useCallback(async () => {
    if (ttsText) {
      setError(false)
      if (playing) {
        stopSpeaking()
        setPlaying(false)
        return
      }
      setPlaying(true)
      await speakChinese(ttsText)
      if (mountedRef.current) setPlaying(false)
      return
    }

    if (!fixedUrl) return
    setError(false)

    // Stop any currently playing audio on this instance
    if (audioRef.current && playing) {
      try {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      } catch {
        // ignore
      }
      setPlaying(false)
      return
    }

    // Stop all other audio playing in the app
    stopAllAudio()
    stopSpeaking()

    // Create fresh Audio instance
    const audio = new Audio(fixedUrl)
    audioRef.current = audio
    registerActiveAudio(audio)

    audio.onended = () => {
      setPlaying(false)
    }
    audio.onerror = () => {
      setPlaying(false)
      setError(true)
    }

    try {
      await audio.play()
      setPlaying(true)
    } catch (err) {
      console.warn('Audio play failed:', fixedUrl, err)
      setError(true)
      setPlaying(false)
    }
  }, [fixedUrl, ttsText, playing])

  if (!ttsText && !fixedUrl) return null

  return (
    <button
      onClick={(e) => { e.stopPropagation(); play() }}
      className={`relative ${sizeClasses[size]} rounded-full flex items-center justify-center
        transition-all duration-200 active:scale-90 focus:outline-none flex-shrink-0
        ${error
          ? 'bg-red-100 text-red-400 cursor-not-allowed'
          : playing
          ? 'bg-sky-blue text-white shadow-lg shadow-sky-blue/40'
          : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
        }`}
      aria-label={t('playAudio')}
      title={error ? t('audioLoadFailed') : t('playAudio')}
    >
      {playing ? (
        <span className="flex items-center justify-center gap-0.5">
          <span className="w-1 h-3 bg-white rounded-full animate-pulse" />
          <span className="w-1 h-4 bg-white rounded-full animate-pulse delay-75" />
          <span className="w-1 h-2 bg-white rounded-full animate-pulse delay-150" />
        </span>
      ) : error ? (
        <span className="text-xs">⚠️</span>
      ) : (
        <span>🔊</span>
      )}
    </button>
  )
}
