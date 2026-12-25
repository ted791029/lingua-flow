import type { InterfaceTexts } from '../../domain/InterfaceTexts'

/** 介面文字的來源：依目前的母語決定的介面文字。 */
export interface InterfaceTextSource {
  /** 取得最新的介面文字；取不到或內容不完整時拒絕。 */
  fetchTexts(): Promise<InterfaceTexts>
}
