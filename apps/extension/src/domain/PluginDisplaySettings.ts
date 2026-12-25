import { NoiseType } from './NoiseType'

/** 把顯示設定存進插件儲存空間的出口（20261218-234241/R-05）。 */
export interface DisplaySettingsMemory {
  writeShowTranslation(on: boolean): Promise<void>
  writeQuickSwitchEnabled(on: boolean): Promise<void>
  writeNoiseEnabled(on: boolean): Promise<void>
  writeNoiseType(noiseType: NoiseType): Promise<void>
  writeNoiseVolume(noiseVolume: number): Promise<void>
}

/** 插件的顯示設定：只存在這台電腦的瀏覽器，不送到服務（20261218-234241/R-05）。 */
export class PluginDisplaySettings {
  private noiseEnabled = false
  private noiseType = NoiseType.WHITE_NOISE
  /** 0～100。 */
  private noiseVolume = 30

  /** 從未操作過時，顯示字幕翻譯為開啟、快速切換與背景噪音為關閉，種類白噪音、噪音音量 30%。 */
  constructor(
    private shown = true,
    private readonly memory?: DisplaySettingsMemory,
    private quickSwitchEnabled = false,
  ) {}

  isQuickSwitchEnabled(): boolean {
    return this.quickSwitchEnabled
  }

  /** 套用目前的值，不寫入儲存空間。 */
  setQuickSwitchEnabled(enabled: boolean): void {
    this.quickSwitchEnabled = enabled
  }

  isNoiseEnabled(): boolean {
    return this.noiseEnabled
  }

  setNoiseEnabled(enabled: boolean): void {
    this.noiseEnabled = enabled
  }

  getNoiseType(): NoiseType {
    return this.noiseType
  }

  chooseNoiseType(noiseType: NoiseType): void {
    this.noiseType = noiseType
  }

  getNoiseVolume(): number {
    return this.noiseVolume
  }

  setNoiseVolume(noiseVolume: number): void {
    this.noiseVolume = noiseVolume
  }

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
    await Promise.all([
      this.memory?.writeShowTranslation(this.shown),
      this.memory?.writeQuickSwitchEnabled(this.quickSwitchEnabled),
      this.memory?.writeNoiseEnabled(this.noiseEnabled),
      this.memory?.writeNoiseType(this.noiseType),
      this.memory?.writeNoiseVolume(this.noiseVolume),
    ])
  }
}
