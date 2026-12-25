import {
  InterfaceTexts,
  isInterfaceTextsContent,
  type InterfaceTextsContent,
} from 'core'

const KEY = 'linguaflow.interfaceTexts'

/** 上次取得的介面文字；從未取得過、讀不到或內容不完整時是隨產品附上的繁體中文。 */
export function storedInterfaceTexts(): InterfaceTexts {
  try {
    const content = JSON.parse(localStorage.getItem(KEY) ?? 'null') as unknown
    if (isInterfaceTextsContent(content)) {
      return new InterfaceTexts(content)
    }
  } catch {
    // 瀏覽器不允許使用儲存空間或內容損壞：當作從未取得過
  }
  return InterfaceTexts.builtIn()
}

export function saveInterfaceTexts(content: InterfaceTextsContent): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(content))
  } catch {
    // 存不進瀏覽器時只影響下次服務無法連線時的顯示
  }
}
