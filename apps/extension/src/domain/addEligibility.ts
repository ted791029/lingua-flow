import {
  matchKey,
  type AddUnavailableReason,
  type VocabularyEntry,
  type VocabularyItem,
  type VocabularyType,
} from 'core'
import { isSameLanguage } from './captionTrack'

/** 選取的內容能做的操作（UI-03「加入區的內容」）。 */
export interface AddArea {
  /** 不能加入的原因；沒有時為空陣列。 */
  readonly reasons: readonly AddUnavailableReason[]
  /** 選取的內容在單字庫中的項目；不是學習語言或沒有學習語言時為 null。 */
  readonly entry: VocabularyItem | null
}

/** 設定的取得狀況（判定加入區用）。 */
export type LearningLanguageState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'none' }
  | { readonly kind: 'ready'; readonly learningLanguage: string | null }

function findEntry(
  entries: readonly VocabularyEntry[],
  text: string,
  type: VocabularyType,
): VocabularyItem | null {
  const key = matchKey(text)
  return (
    entries.find(
      ({ item }) => item.type === type && matchKey(item.text) === key,
    )?.item ?? null
  )
}

/** 已在單字庫時切換狀態，不在單字庫而沒有不能加入的原因時加入。 */
export function canChooseStatus(area: AddArea): boolean {
  return area.entry !== null || area.reasons.length === 0
}

/** 判定加入區；設定還在取得中時為 null。`entries` 為學習語言的單字庫。 */
export function addAreaOf(
  state: LearningLanguageState,
  entries: readonly VocabularyEntry[],
  selection: {
    readonly text: string
    readonly type: VocabularyType
    readonly language: string
  },
  autoTranslated: boolean,
): AddArea | null {
  if (state.kind === 'loading') {
    return null
  }
  if (state.kind === 'none') {
    return { reasons: [{ kind: 'noSettings' }], entry: null }
  }
  const auto: AddUnavailableReason[] = autoTranslated
    ? [{ kind: 'autoTranslated' }]
    : []
  if (state.learningLanguage === null) {
    return { reasons: [{ kind: 'noLearningLanguage' }, ...auto], entry: null }
  }
  if (!isSameLanguage(selection.language, state.learningLanguage)) {
    return {
      reasons: [
        { kind: 'notLearningLanguage', language: selection.language },
        ...auto,
      ],
      entry: null,
    }
  }
  return {
    reasons: auto,
    entry: findEntry(entries, selection.text, selection.type),
  }
}
