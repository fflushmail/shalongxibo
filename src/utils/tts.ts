import { registerActiveAudio, stopAllAudio } from './audioManager'

let cachedVoice: SpeechSynthesisVoice | null | undefined
let activeUtterance: SpeechSynthesisUtterance | null = null
let playbackToken = 0
let activeCancel: (() => void) | null = null
const blobUrlCache = new Map<string, string>()

function pickVoice(): SpeechSynthesisVoice | null {
  if (cachedVoice !== undefined && cachedVoice !== null) return cachedVoice
  const voices = window.speechSynthesis?.getVoices() ?? []
  const norm = (lang: string) => lang.toLowerCase().replace(/_/g, '-')
  cachedVoice =
    voices.find(v => norm(v.lang) === 'zh-cn') ||
    voices.find(v => norm(v.lang).startsWith('zh')) ||
    null
  return cachedVoice
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = undefined
    pickVoice()
  }
}

export function isTTSSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

/** Split multi-variant/multi-example Chinese text into clean playable segments. */
export function splitChineseSegments(text: string): string[] {
  return text
    .split(/[/\s]+/)
    .map(part => part.replace(/[()（）.…·,，。!！?？]/g, '').trim())
    .filter(Boolean)
}

function waitMs(ms: number, token: number): Promise<boolean> {
  return new Promise(resolve => {
    const timer = setTimeout(() => {
      activeCancel = null
      resolve(token === playbackToken)
    }, ms)
    activeCancel = () => {
      clearTimeout(timer)
      resolve(false)
    }
  })
}

async function getCachedApiTtsUrl(segment: string): Promise<string | null> {
  const existing = blobUrlCache.get(segment)
  if (existing) return existing
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 4500)
    const res = await fetch(`/api/tts?q=${encodeURIComponent(segment)}`, { signal: controller.signal })
    clearTimeout(timeout)
    if (!res.ok) return null
    const ct = res.headers.get('content-type') || ''
    if (!ct.includes('audio') && !ct.includes('mpeg') && !ct.includes('octet-stream')) return null
    const blob = await res.blob()
    if (blob.size <= 200) return null
    const objectUrl = URL.createObjectURL(blob)
    blobUrlCache.set(segment, objectUrl)
    return objectUrl
  } catch {
    return null
  }
}

function playAudioUrl(url: string, token: number): Promise<boolean> {
  return new Promise(resolve => {
    if (token !== playbackToken) return resolve(false)
    const audio = new Audio(url)
    let settled = false
    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      clearTimeout(safetyTimer)
      activeCancel = null
      resolve(ok)
    }
    const safetyTimer = setTimeout(() => {
      try { audio.pause() } catch { /* ignore */ }
      finish(false)
    }, 10000)

    activeCancel = () => {
      try {
        audio.pause()
        audio.currentTime = 0
      } catch { /* ignore */ }
      finish(false)
    }

    registerActiveAudio(audio)
    audio.onended = () => finish(true)
    audio.onerror = () => finish(false)
    audio.play().catch(() => finish(false))
  })
}

async function ensureVoices(token: number): Promise<SpeechSynthesisVoice | null> {
  const immediate = pickVoice()
  if (immediate || !isTTSSupported()) return immediate
  const existing = window.speechSynthesis.getVoices()
  if (existing.length > 0) return immediate

  await new Promise<void>(resolve => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      clearTimeout(timer)
      resolve()
    }
    const timer = setTimeout(finish, 300)
    const synth = window.speechSynthesis
    const prev = synth.onvoiceschanged
    synth.onvoiceschanged = (ev) => {
      cachedVoice = undefined
      pickVoice()
      if (typeof prev === 'function') prev.call(synth, ev)
      finish()
    }
  })
  return token === playbackToken ? pickVoice() : null
}

async function speakWithSynthesis(segment: string, rate: number, token: number): Promise<boolean> {
  if (!isTTSSupported() || token !== playbackToken) return false
  const synth = window.speechSynthesis
  if (synth.speaking || synth.pending) {
    synth.cancel()
    const alive = await waitMs(60, token)
    if (!alive) return false
  }
  if (synth.paused) synth.resume()

  const voice = await ensureVoices(token)
  if (token !== playbackToken) return false

  return new Promise(resolve => {
    let settled = false
    const finish = (ok: boolean) => {
      if (settled) return
      settled = true
      clearTimeout(safetyTimer)
      activeUtterance = null
      activeCancel = null
      resolve(ok)
    }

    const u = new SpeechSynthesisUtterance(segment)
    u.lang = 'zh-CN'
    u.rate = rate
    if (voice) u.voice = voice
    activeUtterance = u

    const safetyTimer = setTimeout(() => {
      try { synth.cancel() } catch { /* ignore */ }
      finish(true)
    }, Math.max(4000, segment.length * 900))

    activeCancel = () => {
      try { synth.cancel() } catch { /* ignore */ }
      finish(false)
    }

    u.onend = () => finish(true)
    u.onerror = () => finish(false)
    synth.speak(u)
  })
}

async function playSegment(segment: string, rate: number, token: number): Promise<boolean> {
  if (token !== playbackToken) return false

  // Tier 1: Same-origin Vercel /api/tts proxy (cached MP3 blob)
  const apiUrl = await getCachedApiTtsUrl(segment)
  if (token !== playbackToken) return false
  if (apiUrl) {
    const ok = await playAudioUrl(apiUrl, token)
    if (ok || token !== playbackToken) return ok
  }

  // Tier 2: Direct Youdao MP3 fallback (useful in Vite dev or Capacitor APK)
  const youdaoUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(segment)}&le=zh`
  const youdaoOk = await playAudioUrl(youdaoUrl, token)
  if (youdaoOk || token !== playbackToken) return youdaoOk

  // Tier 3: Hardened browser speechSynthesis offline fallback
  return speakWithSynthesis(segment, rate, token)
}

/** Speak Chinese text completely (multi-word strings played sequentially). */
export async function speakChinese(text: string, rate = 0.9): Promise<void> {
  if (!text) return
  stopSpeaking()
  stopAllAudio()

  const token = ++playbackToken
  const segments = splitChineseSegments(text)
  const list = segments.length > 0 ? segments : [text.trim()]

  for (let i = 0; i < list.length; i++) {
    if (token !== playbackToken) return
    await playSegment(list[i], rate, token)
    if (token !== playbackToken) return
    if (i < list.length - 1) {
      const alive = await waitMs(320, token)
      if (!alive) return
    }
  }
}

export function stopSpeaking() {
  playbackToken++
  if (activeCancel) {
    const cancel = activeCancel
    activeCancel = null
    cancel()
  }
  activeUtterance = null
  if (isTTSSupported()) {
    try { window.speechSynthesis.cancel() } catch { /* ignore */ }
  }
}
