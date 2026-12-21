import { execFile, execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT_DIR } from './env'

export const BACKEND_DIR = join(ROOT_DIR, 'apps', 'backend')
export const JAR = join(BACKEND_DIR, 'target', 'backend-0.0.1-SNAPSHOT.jar')

const DICTIONARY_DIR = join(ROOT_DIR, 'tests', 'e2e', 'fixtures', 'dictionary')
export const ECDICT = join(DICTIONARY_DIR, 'ecdict.csv')
export const ECDICT_UPDATED = join(DICTIONARY_DIR, 'ecdict-updated.csv')
export const JAPANESE = join(DICTIONARY_DIR, 'ja-wiktextract.jsonl')

/** 測試用的資料庫結構：測試設定檔在後端的測試資源中，不在可執行檔內，所以以命令列參數指定（clearUserData 清的就是這兩個結構）。 */
export const TEST_SCHEMA_ARGS = [
  '--spring.flyway.schemas=linguaflow_test,linguaflow_dict_test',
  '--spring.flyway.placeholders.user_schema=linguaflow_test',
  '--spring.flyway.placeholders.dict_schema=linguaflow_dict_test',
]

function arguments_(language: string, source: string): string[] {
  if (!existsSync(source)) {
    throw new Error(`找不到小型辭典檔 ${source}`)
  }
  return [
    '-jar',
    JAR,
    '--spring.profiles.active=test',
    ...TEST_SCHEMA_ARGS,
    // 一次性命令不需要網頁服務，也不能與測試中的後端搶連接埠
    '--server.port=0',
    `--import-dictionary=${language}`,
    `--source=${source}`,
  ]
}

/** 同步執行辭典匯入命令（globalSetup 使用）；後端的 application.yml 以相對於後端資料夾的路徑讀檔，所以在後端資料夾執行。 */
export function importDictionarySync(language: string, source: string): void {
  execFileSync('java', arguments_(language, source), {
    cwd: BACKEND_DIR,
    stdio: 'inherit',
    shell: false,
  })
}

/** 另開行程執行辭典匯入命令；60 秒內沒結束或結束代碼不是 0 時失敗。 */
export async function importDictionary(
  language: string,
  source: string,
): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    execFile(
      'java',
      arguments_(language, source),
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
