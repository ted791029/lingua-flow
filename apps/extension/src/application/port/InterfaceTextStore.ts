import type { InterfaceTexts } from 'core'

/** 插件保留的介面文字：服務無法連線時使用。 */
export interface InterfaceTextStore {
  /** 上次取得的介面文字；從未取得過時為 undefined。 */
  load(): Promise<InterfaceTexts | undefined>
  /** 整批取代保留的內容。 */
  save(texts: InterfaceTexts): Promise<void>
}
