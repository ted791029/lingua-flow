import {
  InterfaceTexts,
  isInterfaceTextsContent,
  type InterfaceTextSource,
} from 'core'
import { saveInterfaceTexts } from '../storage/interfaceTextsStore'

const REQUEST_TIMEOUT_MS = 10_000

/** 從服務取得依母語決定的介面文字，成功時整批取代這個瀏覽器保留的內容。 */
export class ServiceInterfaceTextSource implements InterfaceTextSource {
  async fetchTexts(): Promise<InterfaceTexts> {
    const response = await fetch('/api/interface-texts', {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    const content = (await response.json()) as unknown
    if (!response.ok || !isInterfaceTextsContent(content)) {
      throw new Error('無法取得介面文字')
    }
    const texts = new InterfaceTexts(content)
    saveInterfaceTexts(content)
    return texts
  }
}
