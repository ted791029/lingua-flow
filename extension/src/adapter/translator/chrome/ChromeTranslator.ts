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

/** 以別名 `#translator` 取用；建置模式 `test` 時換成 adapter/platform-test/fakeTranslator.ts（R-17）。 */
export function createTranslator(): MachineTranslator {
  return new ChromeTranslator()
}
