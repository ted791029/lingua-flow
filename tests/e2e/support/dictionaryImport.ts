import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { environment, ROOT_DIR, type WorkerEnvironment } from './env'

export const BACKEND_DIR = join(ROOT_DIR, 'apps', 'backend')
export const JAR = join(BACKEND_DIR, 'target', 'backend-0.0.1-SNAPSHOT.jar')

const DICTIONARY_DIR = join(ROOT_DIR, 'tests', 'e2e', 'fixtures', 'dictionary')
export const ECDICT = join(DICTIONARY_DIR, 'ecdict.csv')
export const ECDICT_UPDATED = join(DICTIONARY_DIR, 'ecdict-updated.csv')
export const JAPANESE = join(DICTIONARY_DIR, 'ja-wiktextract.jsonl')

/** 同時有好幾個後端：限制各自的記憶體，JVM 預設的上限是整台電腦的四分之一。 */
export const JVM_ARGS = ['-Xmx384m', '-XX:+UseSerialGC']

/** 測試用的資料庫結構：測試設定檔在後端的測試資源中，不在可執行檔內，所以以命令列參數指定（clearUserData 清的就是這兩個結構）。 */
export function schemaArgs(target: WorkerEnvironment): string[] {
  return [
    `--spring.flyway.schemas=${target.userSchema},${target.dictSchema}`,
    `--spring.flyway.placeholders.user_schema=${target.userSchema}`,
    `--spring.flyway.placeholders.dict_schema=${target.dictSchema}`,
  ]
}

function arguments_(
  language: string,
  source: string,
  target: WorkerEnvironment,
): string[] {
  if (!existsSync(source)) {
    throw new Error(`找不到小型辭典檔 ${source}`)
  }
  return [
    ...JVM_ARGS,
    '-jar',
    JAR,
    '--spring.profiles.active=test',
    ...schemaArgs(target),
    // 一次性命令不需要網頁服務，也不能與測試中的後端搶連接埠
    '--server.port=0',
    `--import-dictionary=${language}`,
    `--source=${source}`,
  ]
}

/**
 * 另開行程執行辭典匯入命令，寫入 `target`（預設為目前 worker）的辭典；60 秒內沒結束或結束代碼不是 0 時失敗。
 * 後端的 application.yml 以相對於後端資料夾的路徑讀檔，所以在後端資料夾執行。
 */
export async function importDictionary(
  language: string,
  source: string,
  target: WorkerEnvironment = environment,
): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    execFile(
      'java',
      arguments_(language, source, target),
      { cwd: BACKEND_DIR, timeout: 60_000, encoding: 'utf8' },
      (error, _stdout, stderr) => {
        if (error) {
          reject(
            new Error(
              `辭典匯入命令失敗（${error.message}）：${String(stderr).slice(-500)}`,
            ),
          )
        } else {
          resolve()
        }
      },
    )
  })
}
