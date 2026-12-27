import { createContext, useContext } from 'react'
import type { Pronunciation } from 'core'

const PronunciationContext = createContext<Pronunciation | null>(null)

/** 整個網站共用的發音；語音服務在組裝時給定。 */
export const PronunciationProvider = PronunciationContext.Provider

export function usePronunciation(): Pronunciation {
  const pronunciation = useContext(PronunciationContext)
  if (pronunciation === null) {
    throw new Error('畫面沒有放在 PronunciationProvider 中')
  }
  return pronunciation
}
