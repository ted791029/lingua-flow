import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { runBackendCommand } from './backendCommand'
import { environment, ROOT_DIR, type WorkerEnvironment } from './env'

const DICTIONARY_DIR = join(ROOT_DIR, 'tests', 'e2e', 'fixtures', 'dictionary')
export const ECDICT = join(DICTIONARY_DIR, 'ecdict.csv')
export const ECDICT_UPDATED = join(DICTIONARY_DIR, 'ecdict-updated.csv')
export const JAPANESE = join(DICTIONARY_DIR, 'ja-wiktextract.jsonl')

/** 執行辭典匯入命令，寫入 `target`（預設為目前 worker）的辭典；60 秒內沒結束或結束代碼不是 0 時失敗。 */
export async function importDictionary(
  language: string,
  source: string,
  target: WorkerEnvironment = environment,
): Promise<void> {
  if (!existsSync(source)) {
    throw new Error(`找不到小型辭典檔 ${source}`)
  }
  await runBackendCommand(
    [`--import-dictionary=${language}`, `--source=${source}`],
    0,
    target,
  )
}
