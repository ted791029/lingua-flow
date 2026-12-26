import type { LanguageSettings, VocabularyItem } from 'core'
import type { ListeningInterference } from '../../domain/ListeningInterference'

/** 設定（契約的 Settings）：母語與當前學習語言，尚未設定或選擇時為 null。 */
export type SettingsData = LanguageSettings

/** 取得設定的結果。 */
export type SettingsResult =
  | {
      readonly status: 'ok'
      readonly settings: SettingsData
      readonly vocabulary: readonly VocabularyItem[]
    }
  /** 服務無法連線或發生錯誤；`settings` 是最近一次取得的內容，從未取得過時沒有。 */
  | {
      readonly status: 'unreachable' | 'error'
      readonly settings?: SettingsData
      readonly vocabulary?: readonly VocabularyItem[]
    }

/** 設定與單字庫在插件儲存空間的快取（R-14）：無法連線時使用上次的內容。 */
export interface SettingsStore {
  load(): Promise<
    | {
        readonly settings: SettingsData
        readonly vocabulary: readonly VocabularyItem[]
      }
    | undefined
  >
  save(
    settings: SettingsData,
    vocabulary: readonly VocabularyItem[],
  ): Promise<void>
}

/** 開關在插件儲存空間的狀態（R-08）；從未操作過為關閉。 */
export interface SwitchStore {
  read(): Promise<boolean>
  write(on: boolean): Promise<void>
  /** 其他分頁改變了開關。 */
  onChange(listener: (on: boolean) => void): void
}

/** 取得設定的 port：內容腳本經背景服務取得。 */
export interface SettingsSync {
  sync(): Promise<SettingsResult>
}

/** 插件顯示設定在插件儲存空間的狀態（20261218-234241/R-05）；「顯示字幕翻譯」從未操作過為開啟。 */
export interface DisplaySettingsStore {
  readShowTranslation(): Promise<boolean>
  writeShowTranslation(on: boolean): Promise<void>
  /** 其他分頁改變了「顯示字幕翻譯」。 */
  onShowTranslationChange(listener: (on: boolean) => void): void
  /** 「快速切換」的開關；從未操作過為關閉。 */
  readQuickSwitchEnabled(): Promise<boolean>
  writeQuickSwitchEnabled(on: boolean): Promise<void>
  onQuickSwitchChange(listener: (on: boolean) => void): void
  /** 聽力干擾的設定；只回傳儲存空間中有的項目。 */
  readInterferenceSettings(): Promise<StoredInterferenceSettings>
  /** 寫入選項，並刪除更新前的背景噪音開關與種類。 */
  writeListeningInterference(
    listeningInterference: ListeningInterference,
  ): Promise<void>
  writeBlurLevel(blurLevel: number): Promise<void>
  writeNoiseVolume(noiseVolume: number): Promise<void>
  onInterferenceSettingsChange(
    listener: (changed: Partial<InterferenceSettings>) => void,
  ): void
}

export interface InterferenceSettings {
  readonly interference: ListeningInterference
  /** 模糊程度 0～100。 */
  readonly blurLevel: number
  /** 噪音音量 0～100。 */
  readonly volume: number
}

export interface StoredInterferenceSettings extends Partial<InterferenceSettings> {
  /** 更新前的背景噪音開關。 */
  readonly noiseEnabled?: boolean
}
