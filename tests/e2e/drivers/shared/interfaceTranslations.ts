import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT_DIR } from '../../support/env'

/** 一份翻譯檔：代號對應的文字。 */
export type InterfaceTranslation = Readonly<Record<string, string>>

const BUILT_IN_DIR = join(
  ROOT_DIR,
  'packages',
  'core',
  'shared',
  'translations',
)

/** 5 份內建翻譯檔（`packages/core/shared/translations/`），以語言標籤為鍵。 */
export const BUILT_IN_TRANSLATIONS: ReadonlyMap<string, InterfaceTranslation> =
  new Map(
    readdirSync(BUILT_IN_DIR)
      .filter((file) => file.endsWith('.json'))
      .map((file) => [
        file.slice(0, -'.json'.length),
        JSON.parse(
          readFileSync(join(BUILT_IN_DIR, file), 'utf8'),
        ) as InterfaceTranslation,
      ]),
  )

/** 這個語言的內建翻譯檔。 */
export function builtInTranslation(tag: string): InterfaceTranslation {
  const translation = BUILT_IN_TRANSLATIONS.get(tag)
  if (translation === undefined) {
    throw new Error(`沒有這個語言的內建翻譯檔：${tag}`)
  }
  return translation
}

/** 內建翻譯檔中，`codes` 之一的文字等於 `text` 的那一份與它的代號。 */
export function findBuiltInText<Code extends string>(
  text: string,
  codes: readonly Code[],
): { readonly code: Code; readonly translation: InterfaceTranslation } {
  for (const translation of BUILT_IN_TRANSLATIONS.values()) {
    const code = codes.find((candidate) => translation[candidate] === text)
    if (code !== undefined) {
      return { code, translation }
    }
  }
  throw new Error(`內建翻譯檔沒有這段文字：${text}`)
}
