import { ListeningInterference } from './ListeningInterference'

/** 把顯示設定存進插件儲存空間的出口（20261218-234241/R-05）。 */
export interface DisplaySettingsMemory {
  writeShowTranslation(on: boolean): Promise<void>
  writeQuickSwitchEnabled(on: boolean): Promise<void>
  writeListeningInterference(
    listeningInterference: ListeningInterference,
  ): Promise<void>
  writeBlurLevel(blurLevel: number): Promise<void>
  writeNoiseVolume(noiseVolume: number): Promise<void>
}

/** 插件的顯示設定：只存在這台電腦的瀏覽器，不送到服務（20261218-234241/R-05）。 */
export class PluginDisplaySettings {
  /** 0～100；0 是原聲。 */
  private blurLevel = 50
  /** 0～100。 */
  private noiseVolume = 30
  private listeningInterference = ListeningInterference.OFF

  /** 從未操作過時，顯示字幕翻譯為開啟、快速切換與聽力干擾為關閉，模糊程度 50%、噪音音量 30%。 */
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

  getBlurLevel(): number {
    return this.blurLevel
  }

  setBlurLevel(blurLevel: number): void {
    this.blurLevel = blurLevel
  }

  getNoiseVolume(): number {
    return this.noiseVolume
  }

  setNoiseVolume(noiseVolume: number): void {
    this.noiseVolume = noiseVolume
  }

  getListeningInterference(): ListeningInterference {
    return this.listeningInterference
  }

  chooseInterference(listeningInterference: ListeningInterference): void {
    this.listeningInterference = listeningInterference
  }

  /** 套用儲存的選項；還沒有時由更新前的背景噪音開關換算，不寫入儲存空間。 */
  restoreInterference(
    stored: ListeningInterference | undefined,
    noiseEnabled: boolean | undefined,
  ): void {
    if (stored === undefined) {
      this.adoptNoiseSettings(noiseEnabled === true)
    } else {
      this.listeningInterference = stored
    }
  }

  /** 更新前背景噪音開著時是「噪音」，不看種類（20261225-154448/R-03）。 */
  private adoptNoiseSettings(noiseEnabled: boolean): void {
    this.listeningInterference = noiseEnabled
      ? ListeningInterference.NOISE
      : ListeningInterference.OFF
  }

  /** 使用者更換選項後存下；其他設定改變時不寫入選項。 */
  async rememberInterference(): Promise<void> {
    await this.memory?.writeListeningInterference(this.listeningInterference)
  }

  hasBlur(): boolean {
    return this.listeningInterference === ListeningInterference.BLUR
  }

  hasNoise(): boolean {
    return this.listeningInterference === ListeningInterference.NOISE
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

  /** 把聽力干擾的選項以外的值存下，所有分頁同步。 */
  async remember(): Promise<void> {
    await Promise.all([
      this.memory?.writeShowTranslation(this.shown),
      this.memory?.writeQuickSwitchEnabled(this.quickSwitchEnabled),
      this.memory?.writeBlurLevel(this.blurLevel),
      this.memory?.writeNoiseVolume(this.noiseVolume),
    ])
  }
}
