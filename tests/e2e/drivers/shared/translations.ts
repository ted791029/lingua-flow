import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { E2E_DIR } from '../../support/env'

const TRANSLATIONS = JSON.parse(
  readFileSync(join(E2E_DIR, 'fixtures', 'translations.json'), 'utf8'),
) as Record<string, Record<string, string>>

/**
 * 插件測試版的翻譯器依 `tests/e2e/fixtures/translations.json` 給出的翻譯；沒有列出的句子固定翻成「原文（語言標籤）」，
 * 與 apps/extension/src/adapter/platform-test/fakeTranslator.ts 相同。
 */
export function expectedTranslation(text: string, targetTag: string): string {
  return TRANSLATIONS[targetTag]?.[text] ?? `${text}（${targetTag}）`
}
