import { stopAllAudio } from './audioManager'

let cachedVoice: SpeechSynthesisVoice | null | undefined

function pickVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice !== undefined && cachedVoice !== null) return cachedVoice
  const voices = window.speechSynthesis?.getVoices() ?? []
  cachedVoice =
    voices.find(v => v.lang === 'zh-CN') ||
    voices.find(v => v.lang.toLowerCase().startsWith('zh')) ||
    null
  return cachedVoice
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => { cachedVoice = undefined; pickVoice() }
}

export function isTTSSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/** Speak Chinese text with the browser's built-in TTS (zh-CN). */
export function speakChinese(text: string, rate = 0.8): Promise<void> {
  return new Promise(resolve => {
    if (!isTTSSupported() || !text) return resolve()
    stopAllAudio()
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-CN'
    u.rate = rate
    const v = pickVoice()
    if (v) u.voice = v
    u.onend = () => resolve()
    u.onerror = () => resolve()
    window.speechSynthesis.speak(u)
  })
}

export function stopSpeaking() {
  if (isTTSSupported()) window.speechSynthesis.cancel()
}
