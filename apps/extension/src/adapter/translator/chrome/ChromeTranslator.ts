import type {
  MachineTranslation,
  MachineTranslationRequest,
  MachineTranslator,
} from 'core'

interface BrowserTranslator {
  translate(text: string): Promise<string>
}

interface BrowserTranslatorFactory {
  availability(options: {
    sourceLanguage: string
    targetLanguage: string
  }): Promise<'unavailable' | 'downloadable' | 'downloading' | 'available'>
  create(options: {
    sourceLanguage: string
    targetLanguage: string
  }): Promise<BrowserTranslator>
}

/** Chrome 的翻譯器只認得挪威文的 no，不認得 nb 與 nn。 */
function translatorLanguage(tag: string): string {
  return tag.replace(/^(nb|nn)(?=-|$)/i, 'no')
}

/** 語言模型還沒下載時，Chrome 要求使用者操作過頁面才能建立翻譯器，否則以這個錯誤拒絕（R-10）。 */
const GESTURE_REQUIRED_ERROR = 'NotAllowedError'

/** `null` 是這個瀏覽器不能翻譯這組語言；`failed` 是建立翻譯器時發生錯誤（下次再試）。 */
type Creation = BrowserTranslator | 'awaitingGesture' | 'failed' | null

/** 以 Chrome 內建的 `Translator` 在瀏覽器內翻譯，並以「來源語言＋目標語言」為單位重用翻譯器。 */
export class ChromeTranslator implements MachineTranslator {
  private readonly translators = new Map<string, Promise<Creation>>()

  async translate(
    request: MachineTranslationRequest,
  ): Promise<MachineTranslation> {
    const translator = await this.translatorFor(
      request.sourceLanguage,
      request.targetLanguage,
    )
    if (translator === null) {
      return { status: 'unavailable' }
    }
    if (translator === 'awaitingGesture') {
      return { status: 'awaitingGesture' }
    }
    if (translator === 'failed') {
      return { status: 'failed' }
    }
    try {
      return {
        status: 'translated',
        text: await translator.translate(request.text),
      }
    } catch {
      return { status: 'failed' }
    }
  }

  /** 這組語言在這個瀏覽器是否可以翻譯：只查可用狀態，不建立翻譯器（不觸發語言模型下載）。 */
  async canTranslate(
    sourceLanguage: string,
    targetLanguage: string,
  ): Promise<boolean> {
    const factory = (globalThis as { Translator?: BrowserTranslatorFactory })
      .Translator
    if (factory === undefined) {
      return false
    }
    try {
      return (
        (await factory.availability({
          sourceLanguage: translatorLanguage(sourceLanguage),
          targetLanguage: translatorLanguage(targetLanguage),
        })) !== 'unavailable'
      )
    } catch {
      return false
    }
  }

  private translatorFor(
    sourceLanguage: string,
    targetLanguage: string,
  ): Promise<Creation> {
    const key = `${sourceLanguage}>${targetLanguage}`
    const cached = this.translators.get(key)
    if (cached !== undefined) {
      return cached
    }
    const created = this.createTranslator(sourceLanguage, targetLanguage).then(
      (translator) => {
        if (
          translator === null ||
          translator === 'awaitingGesture' ||
          translator === 'failed'
        ) {
          this.translators.delete(key)
        }
        return translator
      },
    )
    this.translators.set(key, created)
    return created
  }

  private async createTranslator(
    sourceLanguage: string,
    targetLanguage: string,
  ): Promise<Creation> {
    const factory = (globalThis as { Translator?: BrowserTranslatorFactory })
      .Translator
    if (factory === undefined) {
      return null
    }
    try {
      const options = {
        sourceLanguage: translatorLanguage(sourceLanguage),
        targetLanguage: translatorLanguage(targetLanguage),
      }
      if ((await factory.availability(options)) === 'unavailable') {
        return null
      }
      return await factory.create(options)
    } catch (error) {
      return error instanceof DOMException &&
        error.name === GESTURE_REQUIRED_ERROR
        ? 'awaitingGesture'
        : 'failed'
    }
  }
}

/** 以別名 `#translator` 取用；建置模式 `test` 時換成 adapter/platform-test/fakeTranslator.ts（R-17）。 */
export function createTranslator(): MachineTranslator {
  return new ChromeTranslator()
}
