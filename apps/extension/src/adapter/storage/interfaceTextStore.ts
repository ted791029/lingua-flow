import { InterfaceTexts, isInterfaceTextsContent } from 'core'
import type { InterfaceTextStore } from '../../application/port/InterfaceTextStore'

const KEY = 'interface-texts'

/** 介面文字保留在插件的儲存空間，各分頁共用。 */
export class ChromeInterfaceTextStore implements InterfaceTextStore {
  async load(): Promise<InterfaceTexts | undefined> {
    const content: unknown = (await chrome.storage.local.get(KEY))[KEY]
    return isInterfaceTextsContent(content)
      ? new InterfaceTexts(content)
      : undefined
  }

  async save(texts: InterfaceTexts): Promise<void> {
    await chrome.storage.local.set({ [KEY]: texts.toContent() })
  }
}
