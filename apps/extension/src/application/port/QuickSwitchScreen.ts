/** 快速切換的提示內容。 */
export type SwitchHint =
  | 'previous'
  | 'replay'
  | 'next'
  | 'alreadyFirst'
  | 'alreadyLast'
  | 'notReached'
  | 'noSentences'

/** 快速切換的提示顯示在畫面上。插件的 PluginUi 實作。 */
export interface QuickSwitchScreen {
  /** 短暫顯示提示；前一則還在時換成新的。 */
  showSwitchHint(message: SwitchHint): void
}
