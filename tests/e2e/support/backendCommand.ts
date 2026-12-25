import { execFile } from 'node:child_process'
import { join } from 'node:path'
import { environment, ROOT_DIR, type WorkerEnvironment } from './env'

export const BACKEND_DIR = join(ROOT_DIR, 'apps', 'backend')
export const JAR = join(BACKEND_DIR, 'target', 'backend-0.0.1-SNAPSHOT.jar')

/** 同時有好幾個後端：限制各自的記憶體，JVM 預設的上限是整台電腦的四分之一。 */
export const JVM_ARGS = ['-Xmx384m', '-XX:+UseSerialGC']

/** 一次性命令執行的上限（毫秒）。 */
const COMMAND_TIMEOUT_MS = 60_000

/** 測試用的資料庫結構：測試設定檔在後端的測試資源中，不在可執行檔內，所以以命令列參數指定（clearUserData 清的就是這兩個結構）。 */
export function schemaArgs(target: WorkerEnvironment): string[] {
  return [
    `--spring.flyway.schemas=${target.userSchema},${target.dictSchema}`,
    `--spring.flyway.placeholders.user_schema=${target.userSchema}`,
    `--spring.flyway.placeholders.dict_schema=${target.dictSchema}`,
  ]
}

/**
 * 另開行程以後端的可執行檔執行一次性命令，寫入 `target`（預設為目前 worker）的資料庫結構；
 * 60 秒內沒結束或結束代碼不是 `exitCode` 時失敗。
 * 後端的 application.yml 以相對於後端資料夾的路徑讀檔，所以在後端資料夾執行。
 */
export async function runBackendCommand(
  command: readonly string[],
  exitCode = 0,
  target: WorkerEnvironment = environment,
): Promise<void> {
  const args = [
    ...JVM_ARGS,
    '-jar',
    JAR,
    '--spring.profiles.active=test',
    ...schemaArgs(target),
    // 一次性命令不需要網頁服務，也不能與測試中的後端搶連接埠
    '--server.port=0',
    ...command,
  ]
  await new Promise<void>((resolve, reject) => {
    execFile(
      'java',
      args,
      { cwd: BACKEND_DIR, timeout: COMMAND_TIMEOUT_MS, encoding: 'utf8' },
      (error, _stdout, stderr) => {
        const actual = error === null ? 0 : error.code
        if (actual === exitCode) {
          resolve()
        } else {
          reject(
            new Error(
              `命令 ${command.join(' ')} 的結束代碼應為 ${exitCode}，實際為 ${String(actual)}（${error?.message ?? ''}）：${stderr.slice(-500)}`,
            ),
          )
        }
      },
    )
  })
}
