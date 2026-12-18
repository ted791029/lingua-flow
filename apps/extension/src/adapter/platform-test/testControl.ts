// 測試版插件的控制通道：測試在頁面以 `linguaflow-test` 事件（detail 為 JSON 字串）控制內容腳本中的假模組，
// 在背景服務以 `globalThis.__linguaflowTest(command)` 控制背景服務中的假模組。只存在於測試版（R-17）。

export interface TestCommand {
  readonly target: string
  readonly action: string
  readonly [key: string]: unknown
}

type Handler = (command: TestCommand) => void

const handlers = new Map<string, Handler>()
let listening = false

function dispatch(command: TestCommand): void {
  handlers.get(command.target)?.(command)
}

function listen(): void {
  if (listening) {
    return
  }
  listening = true
  const scope = globalThis as {
    __linguaflowTest?: (command: TestCommand) => void
  }
  scope.__linguaflowTest = dispatch
  if (typeof document !== 'undefined') {
    document.addEventListener('linguaflow-test', (event) => {
      const detail = (event as CustomEvent<unknown>).detail
      if (typeof detail === 'string') {
        dispatch(JSON.parse(detail) as TestCommand)
      }
    })
  }
}

export function onTestCommand(target: string, handler: Handler): void {
  listen()
  handlers.set(target, handler)
}
