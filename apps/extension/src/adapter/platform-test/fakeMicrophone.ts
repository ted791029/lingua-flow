import type { Microphone } from '../../application/port/Microphone'
import { onTestCommand } from './testControl'

type Permission = 'granted' | 'denied' | 'prompt'

/**
 * 測試版的麥克風（20261221-205519/R-08）：以 `microphone` 控制權限回應、有沒有麥克風與拔除；
 * 狀態寫在 `html` 元素的 `data-linguaflow-microphone`，讓測試讀取尚未回應的權限要求與收音次數。
 */
export class FakeMicrophone implements Microphone {
  private permission: Permission = 'prompt'
  private available = true
  private capturing = false
  private startCount = 0
  private stopCount = 0
  private pending: ((granted: boolean) => void)[] = []
  private readonly unplugListeners = new Set<() => void>()

  async hasPermission(): Promise<boolean> {
    return this.permission === 'granted'
  }

  requestPermission(): Promise<boolean> {
    if (!this.available || this.permission === 'denied') {
      return Promise.resolve(false)
    }
    if (this.permission === 'granted') {
      return Promise.resolve(true)
    }
    return new Promise((resolve) => {
      this.pending.push(resolve)
      this.report()
    })
  }

  async isAvailable(): Promise<boolean> {
    return this.available
  }

  setPermission(permission: Permission): void {
    this.permission = permission
    if (permission !== 'prompt') {
      const pending = this.pending
      this.pending = []
      pending.forEach((resolve) => resolve(permission === 'granted'))
    }
    this.report()
  }

  setAvailable(available: boolean): void {
    this.available = available
    this.report()
  }

  /** 拔除麥克風：之後沒有可用的麥克風，正在收音時通知收音的一方。 */
  unplug(): void {
    this.available = false
    const listeners = this.capturing ? [...this.unplugListeners] : []
    this.endCapture()
    listeners.forEach((listener) => listener())
  }

  onUnplug(listener: () => void): void {
    this.unplugListeners.add(listener)
  }

  /** 取得收音；沒有麥克風或沒有權限時回傳 false。 */
  startCapture(): boolean {
    if (!this.available || this.permission !== 'granted') {
      return false
    }
    if (!this.capturing) {
      this.capturing = true
      this.startCount++
      this.report()
    }
    return true
  }

  endCapture(): void {
    if (this.capturing) {
      this.capturing = false
      this.stopCount++
    }
    this.report()
  }

  failureReason(): 'NO_MICROPHONE' | 'NO_PERMISSION' {
    return this.available ? 'NO_PERMISSION' : 'NO_MICROPHONE'
  }

  reset(): void {
    this.permission = 'prompt'
    this.available = true
    this.capturing = false
    this.startCount = 0
    this.stopCount = 0
    this.pending = []
    this.report()
  }

  private report(): void {
    if (typeof document === 'undefined') {
      return
    }
    document.documentElement.setAttribute(
      'data-linguaflow-microphone',
      JSON.stringify({
        permission: this.permission,
        available: this.available,
        pendingRequests: this.pending.length,
        capturing: this.capturing,
        startCount: this.startCount,
        stopCount: this.stopCount,
      }),
    )
  }
}

export const fakeMicrophone = new FakeMicrophone()

onTestCommand('microphone', (command) => {
  if (command.action === 'allow') {
    fakeMicrophone.setPermission('granted')
  } else if (command.action === 'deny') {
    fakeMicrophone.setPermission('denied')
  } else if (command.action === 'prompt') {
    fakeMicrophone.setPermission('prompt')
  } else if (command.action === 'available') {
    fakeMicrophone.setAvailable(command.value === true)
  } else if (command.action === 'unplug') {
    fakeMicrophone.unplug()
  } else if (command.action === 'reset') {
    fakeMicrophone.reset()
  }
})
