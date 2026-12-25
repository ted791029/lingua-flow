import {
  InterfaceTexts,
  isInterfaceTextsContent,
  type InterfaceTextSource,
} from 'core'

/** 內容腳本請背景服務取得介面文字的訊息類型；和設定分開，字幕才不必等介面文字。 */
export const INTERFACE_TEXTS_MESSAGE = 'linguaflow:interface-texts'

/** 內容腳本端：請背景服務取得介面文字；背景服務取不到時回覆上次保留的內容，都沒有時失敗。 */
export class BackgroundInterfaceTextSource implements InterfaceTextSource {
  async fetchTexts(): Promise<InterfaceTexts> {
    const content: unknown = await chrome.runtime.sendMessage({
      type: INTERFACE_TEXTS_MESSAGE,
    })
    if (!isInterfaceTextsContent(content)) {
      throw new Error('沒有介面文字')
    }
    return new InterfaceTexts(content)
  }
}
