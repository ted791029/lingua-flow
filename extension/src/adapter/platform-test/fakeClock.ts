import type { Clock } from '../../application/port/Clock'
import { onTestCommand } from './testControl'

interface Timer {
  readonly id: number
  dueAt: number
  readonly intervalMs: number | null
  readonly callback: () => void
}

/** 測試版的時鐘：時間只在測試下達 `clock.set`、`clock.advance` 時前進，到期的計時器依序觸發。 */
export class FakeClock implements Clock {
  private current: number
  private nextId = 1
  private readonly timers = new Map<number, Timer>()

  constructor(startAt: number) {
    this.current = startAt
  }

  now(): number {
    return this.current
  }

  setTimeout(callback: () => void, delayMs: number): () => void {
    return this.schedule(callback, delayMs, null)
  }

  setInterval(callback: () => void, intervalMs: number): () => void {
    return this.schedule(callback, intervalMs, Math.max(1, intervalMs))
  }

  /** 設定現在時間；已排程的計時器保持原本剩下的時間（隨時間一起平移）。 */
  set(epochMs: number): void {
    const delta = epochMs - this.current
    for (const timer of this.timers.values()) {
      timer.dueAt += delta
    }
    this.current = epochMs
  }

  advance(ms: number): void {
    const target = this.current + ms
    for (;;) {
      const due = [...this.timers.values()]
        .filter((timer) => timer.dueAt <= target)
        .sort((a, b) => a.dueAt - b.dueAt || a.id - b.id)[0]
      if (due === undefined) {
        break
      }
      this.current = Math.max(this.current, due.dueAt)
      if (due.intervalMs === null) {
        this.timers.delete(due.id)
      } else {
        due.dueAt += due.intervalMs
      }
      due.callback()
    }
    this.current = target
  }

  private schedule(
    callback: () => void,
    delayMs: number,
    intervalMs: number | null,
  ): () => void {
    const id = this.nextId++
    this.timers.set(id, {
      id,
      dueAt: this.current + Math.max(0, delayMs),
      intervalMs,
      callback,
    })
    return () => {
      this.timers.delete(id)
    }
  }
}

/** 同一個執行位置的假模組共用同一個時鐘。 */
export const fakeClock = new FakeClock(Date.now())

onTestCommand('clock', (command) => {
  if (command.action === 'set' && typeof command.epochMs === 'number') {
    fakeClock.set(command.epochMs)
  } else if (command.action === 'advance' && typeof command.ms === 'number') {
    fakeClock.advance(command.ms)
  }
})
