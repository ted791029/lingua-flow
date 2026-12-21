/** 把開關存進插件儲存空間的出口（R-08）。 */
export interface SwitchMemory {
  write(on: boolean): Promise<void>
}

/** 插件的開關：從未操作過為關閉；開關的狀態存在插件儲存空間，所有分頁同步（R-08）。 */
export class PluginSwitch {
  private enabled = false

  constructor(private readonly memory: SwitchMemory) {}

  isEnabled(): boolean {
    return this.enabled
  }

  /** 套用目前的狀態；啟動時與其他分頁改變時以它更新，不寫入儲存空間。 */
  apply(enabled: boolean): void {
    this.enabled = enabled
  }

  async turnOn(): Promise<void> {
    this.enabled = true
    await this.remember()
  }

  async turnOff(): Promise<void> {
    this.enabled = false
    await this.remember()
  }

  private async remember(): Promise<void> {
    await this.memory.write(this.enabled)
  }
}
