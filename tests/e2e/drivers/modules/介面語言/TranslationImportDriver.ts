import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { runBackendCommand } from '../../../support/backendCommand'
import { ROOT_DIR } from '../../../support/env'
import { languageTag } from '../../shared/languages'

const TRANSLATIONS_DIR = join(
  ROOT_DIR,
  'tests',
  'test-data',
  'interface-translations',
)

/** 匯入成功與失敗時命令的結束代碼。 */
const SUCCEEDED = 0
const FAILED = 1

/** 執行測試中後端的介面翻譯匯入命令；後端不重新啟動。 */
async function importTranslation(
  language: string,
  file: string,
  exitCode: number,
): Promise<void> {
  const source = join(TRANSLATIONS_DIR, file)
  if (!existsSync(source)) {
    throw new Error(`找不到翻譯檔 ${source}`)
  }
  await runBackendCommand(
    [`--import-translation=${languageTag(language)}`, `--source=${source}`],
    exitCode,
  )
}

export async function importCompleteTranslation(
  language: string,
): Promise<void> {
  await importTranslation(language, `${languageTag(language)}.json`, SUCCEEDED)
}

/** 翻譯檔缺少的選單文字 → 檔名的結尾。 */
const MISSING_FILES: ReadonlyMap<string, string> = new Map([
  ['單字庫', 'missing-vocabulary'],
])

export async function importTranslationWithout(
  menuText: string,
  language: string,
): Promise<void> {
  const suffix = MISSING_FILES.get(menuText)
  if (suffix === undefined) {
    throw new Error(`沒有缺少這段選單文字的翻譯檔：${menuText}`)
  }
  await importTranslation(
    language,
    `${languageTag(language)}-${suffix}.json`,
    SUCCEEDED,
  )
}

export async function importMalformedTranslation(
  language: string,
): Promise<void> {
  await importTranslation(
    language,
    `${languageTag(language)}-malformed.json`,
    FAILED,
  )
}

/** 少了語言名稱位置的段落（用語表的說法）→ 檔名的結尾。 */
const MISSING_LANGUAGE_NAME_FILES: ReadonlyMap<string, string> = new Map([
  ['母語已改為○○', 'missing-language-name'],
])

export async function importTranslationWithoutLanguageName(
  section: string,
  language: string,
): Promise<void> {
  const suffix = MISSING_LANGUAGE_NAME_FILES.get(section)
  if (suffix === undefined) {
    throw new Error(`沒有這個段落少了語言名稱位置的翻譯檔：${section}`)
  }
  await importTranslation(
    language,
    `${languageTag(language)}-${suffix}.json`,
    FAILED,
  )
}
