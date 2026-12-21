import { useCallback, useEffect, useRef } from 'react'
import { ExplanationQuery, ExplanationView, Selection } from 'core'
import {
  EntryDictionaryLookup,
  ServiceAiExplainer,
} from '../../adapter/api/entryExplanation'
import type { VocabularyEntry } from '../../adapter/api/vocabularyApi'
import { ChromeTranslator } from '../../adapter/translator/chrome/ChromeTranslator'
import type { Website } from '../Website'

/** 整個網站共用一個，已建立的翻譯器可以重用。 */
const translator = new ChromeTranslator()

/** 單字庫一筆內容的解釋：兩個分頁合計同一時間只展開一筆，展開另一筆或收起時先前的結果捨棄。 */
export function useEntryExplanation(
  website: Website,
  nativeLanguage: string | null,
) {
  const current = useRef<ExplanationView | null>(null)

  const close = useCallback(() => {
    current.current?.close()
    current.current = null
  }, [])

  // 離開單字庫頁時，還沒回來的結果捨棄
  useEffect(() => close, [close])

  const open = (entry: VocabularyEntry) => {
    close()
    current.current = new ExplanationView({
      query: new ExplanationQuery({
        dictionary: new EntryDictionaryLookup(entry.id),
        translator,
        aiExplainer: new ServiceAiExplainer(),
      }),
      display: website,
      nativeLanguage: () => ({ kind: 'ready', nativeLanguage }),
    })
    current.current.lookUp(
      new Selection({
        text: entry.text,
        type: entry.type,
        language: entry.language,
        sentence: entry.examples[0]?.original ?? '',
      }),
    )
  }

  return {
    open,
    close,
    retryLookUp: () => current.current?.retryLookUp(),
    askAi: (sentence: string) => {
      website.showAiSentence(sentence)
      current.current?.askAi(sentence)
    },
  }
}
