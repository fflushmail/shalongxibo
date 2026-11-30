export interface Word {
  id: string
  hebrew: string
  romanized: string
  hanzi: string
  hanziPhonetic: string
  topic: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  audioUrl: string
  imageUrl: string
  explanation: string
  /** Pinyin of the Chinese meaning (learnChinese mode) */
  pinyin: string
  /** Hebrew tip for Hebrew speakers learning Chinese (learnChinese mode) */
  explanationHe: string
}

export type Topic =
  | 'greetings'
  | 'daily'
  | 'food'
  | 'work'
  | 'numbers'
  | 'slang'
  | 'shopping'
  | 'transportation'
  | 'health'
  | 'emergency'
  | 'directions'
  | 'rules'
  | 'verbs'
  | 'money'

export interface UserProgress {
  learnedIds: string[]
  lastUpdated: number
}
