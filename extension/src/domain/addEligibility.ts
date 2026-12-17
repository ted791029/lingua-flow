import { matchKey, type VocabularyItem, type VocabularyType } from 'core'
import { isSameLanguage } from './captionTrack'

/** 不能加入的原因。 */
export type AddReason =
  | { readonly kind: 'noSettings' }
  | { readonly kind: 'noLearningLanguage' }
  | { readonly kind: 'notLearningLanguage'; readonly language: string }
  | { readonly kind: 'autoTranslated' }

/** 解釋面板的加入區（UI-03「加入區的內容」）。 */
export interface AddArea {
  readonly reasons: readonly AddReason[]
  /** 選取的內容在單字庫中的項目；不是學習語言或沒有學習語言時為 null。 */
  readonly entry: VocabularyItem | null
  /** 提供「以記憶中加入」「以已熟練加入」。 */
  readonly canAdd: boolean
  /** 提供「以記憶中再次加入」「以已熟練再次加入」。 */
  readonly canReadd: boolean
  /** 提供切換為另一種狀態。 */
  readonly canToggle: boolean
}

/** 設定與單字庫的狀況（面板判定加入區用）。 */
export type LibraryState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'none' }
  | {
      readonly kind: 'ready'
      readonly learningLanguage: string | null
      readonly items: readonly VocabularyItem[]
    }

export function findEntry(
  items: readonly VocabularyItem[],
  text: string,
  type: VocabularyType,
): VocabularyItem | null {
  const key = matchKey(text)
  return (
    items.find((item) => item.type === type && matchKey(item.text) === key) ??
    null
  )
}

const NOTHING = {
  entry: null,
  canAdd: false,
  canReadd: false,
  canToggle: false,
} as const

export function addAreaOf(
  library: LibraryState,
  selection: {
    readonly text: string
    readonly type: VocabularyType
    readonly language: string
  },
  autoTranslated: boolean,
): AddArea {
  if (library.kind === 'loading') {
    return { reasons: [], ...NOTHING }
  }
  if (library.kind === 'none') {
    return { reasons: [{ kind: 'noSettings' }], ...NOTHING }
  }
  const auto: AddReason[] = autoTranslated ? [{ kind: 'autoTranslated' }] : []
  if (library.learningLanguage === null) {
    return { reasons: [{ kind: 'noLearningLanguage' }, ...auto], ...NOTHING }
  }
  if (!isSameLanguage(selection.language, library.learningLanguage)) {
    return {
      reasons: [
        { kind: 'notLearningLanguage', language: selection.language },
        ...auto,
      ],
      ...NOTHING,
    }
  }
  const entry = findEntry(library.items, selection.text, selection.type)
  return {
    reasons: auto,
    entry,
    canAdd: !autoTranslated && entry === null,
    canReadd: !autoTranslated && entry !== null,
    canToggle: entry !== null,
  }
}
