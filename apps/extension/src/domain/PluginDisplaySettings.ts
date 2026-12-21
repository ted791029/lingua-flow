/** 把「顯示字幕翻譯」存進插件儲存空間的出口（20261218-234241/R-05）。 */
export interface DisplaySettingsMemory {
  writeShowTranslation(on: boolean): Promise<void>
}

/** 插件的顯示設定：只存在這台電腦的瀏覽器，不送到服務（20261218-234241/R-05）。 */
export class PluginDisplaySettings {
  /** 從未操作過時為開啟。 */
  constructor(
    private shown = true,
    private readonly memory?: DisplaySettingsMemory,
  ) {}

  get showTranslation(): boolean {
    return this.shown
  }

  isTranslationShown(): boolean {
    return this.shown
  }

  /** 套用目前的值；其他分頁改變時也以它更新，不寫入儲存空間。 */
  setShowTranslation(on: boolean): void {
    this.shown = on
  }

  /** 把目前的值存下，所有分頁同步。 */
  async remember(): Promise<void> {
    await this.memory?.writeShowTranslation(this.shown)
  }
}
