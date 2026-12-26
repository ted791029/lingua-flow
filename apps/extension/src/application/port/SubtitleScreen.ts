import type { InterferenceSettings } from './SettingsStore'
import type { Word } from 'core'
import type { HighlightRange } from '../../domain/highlightMatcher'
import type { TextSegment } from '../../domain/textSegment'

/** 字幕的提示：沒有打開 YouTube 字幕，或目前的字幕軌沒有內容。 */
export type SubtitleNotice = 'captionsOff' | 'noContent'

/** 服務無法連線（未啟動）或連得上但發生錯誤時的提示（UI-01）。 */
export type ServiceNotice = 'unreachable' | 'error'

/** 翻譯列的呈現。 */
export type TranslationView =
  | { readonly kind: 'none' }
  | { readonly kind: 'text'; readonly text: string; readonly language: string }
  | { readonly kind: 'preparing' }
  /** 瀏覽器要求使用者先操作頁面，才能開始準備翻譯。 */
  | { readonly kind: 'awaitingGesture' }
  | {
      readonly kind: 'unavailable'
      readonly sourceLanguage: string
      readonly nativeLanguage: string
    }
  | { readonly kind: 'failed' }
  | { readonly kind: 'noNative' }

/** 畫面上的一條顯示句。 */
export interface ShownSentence {
  readonly language: string
  /** 同一句兩條顯示句之間的空檔：沒有原文，只有翻譯列。 */
  readonly gap?: boolean
  readonly original: string
  /** 原文切成的詞與標點；日文分詞還沒完成時為 null，先顯示未分詞的原文。 */
  readonly segments: readonly TextSegment[] | null
  /** 每個片段各一個詞（含空白與標點），順序與片段相同；滑鼠下的詞就是其中一個，日文分詞還沒完成時為空。 */
  readonly parts: readonly Word[]
  /** 解釋面板選取的詞在片段清單中的範圍；沒有開啟面板時為 null。 */
  readonly selected: Pick<HighlightRange, 'first' | 'last'> | null
}

/** 影片頁的字幕畫面：開關、雙語字幕、提示、服務未啟動與設定無法讀取。插件的 PluginUi 實作。 */
export interface SubtitleScreen {
  showSwitch(enabled: boolean): void
  /** 顯示目前的顯示句與翻譯列，並清掉先前的標示；目前沒有字幕時 `sentence` 為 null。 */
  showSubtitle(
    sentence: ShownSentence | null,
    translation: TranslationView,
  ): void
  /** 字幕的提示；null 為收起。 */
  showNotice(notice: SubtitleNotice | null): void
  /** 服務無法使用的提示；null 為收起。 */
  showServiceNotRunning(reason: ServiceNotice | null): void
  /** 藏住畫面上的原文與翻譯（跟讀作用中）。 */
  hideSubtitle(): void
  /** 目前顯示句的翻譯列改為提示無法讀取設定。 */
  showSettingsUnreadable(): void
  /** 「顯示字幕翻譯」改變：已打開的設定面板跟著更新。 */
  showTranslationSetting(showTranslation: boolean): void
  /** 「快速切換」改變：已打開的設定面板跟著更新。 */
  showInterferenceSettings(changed: Partial<InterferenceSettings>): void
  showQuickSwitchSetting(enabled: boolean): void
  /** 插件已有目前字幕軌的內容時，取代 YouTube 原本的字幕。 */
  replaceOriginalCaption(replaced: boolean): void
}
