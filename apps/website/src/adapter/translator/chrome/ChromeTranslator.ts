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

/** 以 Chrome 內建的 `Translator` 在瀏覽器內翻譯，並以「來源語言＋目標語言」為單位重用翻譯器。 */
export class ChromeTranslator implements MachineTranslator {
  private readonly translators = new Map<
    string,
    Promise<BrowserTranslator | null>
  >()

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
    try {
      return {
        status: 'translated',
        text: await translator.translate(request.text),
      }
    } catch {
      return { status: 'unavailable' }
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
        (await factory.availability({ sourceLanguage, targetLanguage })) !==
        'unavailable'
      )
    } catch {
      return false
    }
  }

  private translatorFor(
    sourceLanguage: string,
    targetLanguage: string,
  ): Promise<BrowserTranslator | null> {
    const key = `${sourceLanguage}>${targetLanguage}`
    const cached = this.translators.get(key)
    if (cached !== undefined) {
      return cached
    }
    const created = this.createTranslator(sourceLanguage, targetLanguage).then(
      (translator) => {
        if (translator === null) {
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
  ): Promise<BrowserTranslator | null> {
    const factory = (globalThis as { Translator?: BrowserTranslatorFactory })
      .Translator
    if (factory === undefined) {
      return null
    }
    try {
      const options = { sourceLanguage, targetLanguage }
      if ((await factory.availability(options)) === 'unavailable') {
        return null
      }
      return await factory.create(options)
    } catch {
      return null
    }
  }
}
