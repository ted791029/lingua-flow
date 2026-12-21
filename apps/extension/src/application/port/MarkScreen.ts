import type { MasteryStatus } from 'core'
import type { HighlightRange } from '../../domain/highlightMatcher'

/** 字幕上單字與片語的標示：以單字庫的狀態標色。插件的 PluginUi 實作。 */
export interface MarkScreen {
  /** 標示目前顯示句中的一處；`text` 為單字庫項目的文字，`range` 為它在片段清單中的範圍。 */
  mark(text: string, masteryStatus: MasteryStatus, range: HighlightRange): void
}
