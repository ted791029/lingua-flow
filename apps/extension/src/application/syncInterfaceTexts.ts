import type { InterfaceTexts, InterfaceTextSource } from 'core'
import type { InterfaceTextStore } from './port/InterfaceTextStore'

/** 取得最新的介面文字並保留；取不到時是上次保留的內容，從未取得過時為 undefined（20261225-153802/UI-01）。 */
export async function syncInterfaceTexts(
  source: InterfaceTextSource,
  store: InterfaceTextStore,
): Promise<InterfaceTexts | undefined> {
  let texts: InterfaceTexts
  try {
    texts = await source.fetchTexts()
  } catch {
    return store.load()
  }
  // 存不進瀏覽器時只影響下次服務無法連線時的顯示
  await store.save(texts).catch(() => undefined)
  return texts
}
