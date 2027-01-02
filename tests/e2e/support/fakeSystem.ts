// 網站讀到的作業系統：改掉 `navigator` 中判斷系統用的內容（specs/truth/features/frontend/dsl.md
// 句型「系統處於 {前置狀態}」「電腦不是 Windows」）。
import type { BrowserContext } from '@playwright/test'
import { BACKEND_URL } from './env'

export type FakeSystem = 'windows' | 'macos'

interface InstallOptions {
  readonly origin: string
  readonly system: FakeSystem
}

/** 在頁面中執行，不能引用外面的變數。 */
function install({ origin, system }: InstallOptions): void {
  if (window.location.origin !== origin) {
    return
  }
  const windows = system === 'windows'
  const userAgent = navigator.userAgent.replace(
    /\([^)]*\)/,
    windows
      ? '(Windows NT 10.0; Win64; x64)'
      : '(Macintosh; Intel Mac OS X 10_15_7)',
  )
  const define = (target: object, name: string, value: string) => {
    Object.defineProperty(target, name, {
      configurable: true,
      get: () => value,
    })
  }
  define(Navigator.prototype, 'userAgent', userAgent)
  define(Navigator.prototype, 'platform', windows ? 'Win32' : 'MacIntel')
  const uaData = (
    window as unknown as { NavigatorUAData?: { prototype: object } }
  ).NavigatorUAData
  if (uaData !== undefined) {
    define(uaData.prototype, 'platform', windows ? 'Windows' : 'macOS')
  }
}

/** 之後載入的網站分頁讀到這個作業系統；後加入的設定蓋掉先前的。 */
export async function installFakeSystem(
  context: BrowserContext,
  system: FakeSystem,
): Promise<void> {
  await context.addInitScript(install, { origin: BACKEND_URL, system })
}
