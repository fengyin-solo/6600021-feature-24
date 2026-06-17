export interface BrailleChar {
  char: string
  dots: number[]  // 1-6 active dots
  unicode: string
}

export type LearnMode = 'charToBraille' | 'brailleToChar' | 'dictation'

export interface QuizHistoryItem {
  input: string
  userDots: number[]
  correctDots: number[]
  correct: boolean
  timestamp: number
}
