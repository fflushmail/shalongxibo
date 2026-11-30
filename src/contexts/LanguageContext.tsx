import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'
import { zh } from '../i18n/zh'
import { he } from '../i18n/he'

/**
 * learnHebrew  → UI in Chinese, learning Hebrew (original app)
 * learnChinese → UI in Hebrew (RTL), learning Chinese
 */
export type LearningMode = 'learnHebrew' | 'learnChinese'
export type TranslationKey = keyof typeof zh

const STORAGE_KEY = 'pengyou_mode'
const DICTS: Record<LearningMode, Record<TranslationKey, string>> = { learnHebrew: zh, learnChinese: he }

interface LanguageContextValue {
  mode: LearningMode
  setMode: (m: LearningMode) => void
  isChineseMode: boolean
  dir: 'rtl' | 'ltr'
  /** CSS font class for UI text in the current language */
  uiFont: 'chinese' | 'hebrew-ui'
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function readInitial(): LearningMode {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'learnHebrew' || v === 'learnChinese') return v
  } catch { /* ignore */ }
  return 'learnHebrew'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<LearningMode>(readInitial)
  const isChineseMode = mode === 'learnChinese'
  const dir = isChineseMode ? 'rtl' : 'ltr'

  const setMode = useCallback((m: LearningMode) => {
    setModeState(m)
    try { localStorage.setItem(STORAGE_KEY, m) } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    document.documentElement.dir = dir
    document.documentElement.lang = isChineseMode ? 'he' : 'zh-CN'
  }, [dir, isChineseMode])

  const t = useCallback((key: TranslationKey, vars?: Record<string, string | number>) => {
    let s = DICTS[mode][key] ?? zh[key] ?? String(key)
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v))
    return s
  }, [mode])

  return (
    <LanguageContext.Provider value={{ mode, setMode, isChineseMode, dir, uiFont: isChineseMode ? 'hebrew-ui' : 'chinese', t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
