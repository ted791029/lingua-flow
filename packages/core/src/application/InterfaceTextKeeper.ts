import { InterfaceTexts } from '../domain/InterfaceTexts'
import type { InterfaceTextSource } from './port/InterfaceTextSource'

/** 保留目前使用的介面文字：只在 {@link refresh} 取得最新的內容後整批換上，畫面不會混用兩種語言。 */
export class InterfaceTextKeeper {
  private readonly listeners = new Set<() => void>()

  constructor(
    private readonly source: InterfaceTextSource,
    private texts: InterfaceTexts = InterfaceTexts.builtIn(),
  ) {}

  /** 取得最新的介面文字並整批換上，回傳 true；取不到時維持目前的介面文字，回傳 false。 */
  async refresh(): Promise<boolean> {
    try {
      this.texts = await this.source.fetchTexts()
    } catch {
      return false
    }
    for (const listener of this.listeners) {
      listener()
    }
    return true
  }

  /** 目前使用的介面文字；從未取得過時是隨產品附上的繁體中文。 */
  readonly currentTexts = (): InterfaceTexts => this.texts

  /** 訂閱介面文字的改變；回傳取消訂閱的函式。 */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }
}
