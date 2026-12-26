# linguaflow 的 Ⓓ 架構紀錄

這個 plan 的快照從 `specs/truth/domain/` 的主圖重新起算，所以這裡的第 1 輪以它為起點。更早的判斷在 plan 20261223-190509-playback-controls 的架構紀錄。

## 第 1 輪

- 看的是：v4 `ood-linguaflow-history/主圖/v4-C後-第6輪.puml`
- 比對：v1 `ood-linguaflow-history/主圖/v1-起點-第0輪.puml`（起點，plan 20261223-190509-playback-controls 的最終版）
- 更新的原因：需求新增聽力干擾（S225–S258）；OOA 存了 v2、Ⓑ 存了 v3、Ⓒ 後半存了 v4
- 範圍：和 v1 相比新增的類別 `BlurScreen`、`VideoSound`、`BrowserVideoSound`、`ShadowingSwitch`、`VideoBlur`、`ListeningInterference`；改過的類別 `PluginUi`、`Browser`、`NoiseOutput`、`BrowserNoiseOutput`、`Playback`、`BackgroundNoise`、`PluginSwitch`、`PluginDisplaySettings`、`Shadowing`；移除的類別 `NoiseType`；上一輪沒修好的類別：無
- 產生：`ood-linguaflow-history/局部圖/v4-D-第1輪/`（設定檔 `architecture.json`、模組總覽 `模組/總覽.mmd` 與 19 張模組圖）

### 變因表

| 類別 | 因什麼而變（出處） | ① 設計需求哪一項會增刪它或它的同類 | ② 核心裡誰認得它 | 變化方式 | 模組 |
|---|---|---|---|---|---|
| `VideoBlur`、`VideoSound`、`BlurScreen` | 影片的聲音何時模糊、何時是原聲、無法模糊時的處理，以及它對影片聲音與畫面的要求（S225–S228、S238、S239、R96、R98、C13） | 無。沒有句子說干擾會增刪或模糊的方式會抽換 | 核心本身 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `BackgroundNoise`、`NoiseOutput` | 噪音何時播放、停止、大小與失敗的處理，以及對發聲的要求；種類只剩一種（S229、S231、S239、R99、C11） | 無 | 核心本身 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ListeningInterference`、`PluginDisplaySettings` | 聽力干擾的選項與插件的設定，含沿用舊設定（S225、S232、S235、R100、R103） | 無。選項由 S235 列出固定四種 | `VideoBlur`、`BackgroundNoise` 認得 `PluginDisplaySettings` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ShadowingSwitch` | 高斯模糊與背景噪音要知道跟讀是否開啟（S239、R97） | 無。S92 要求各部分獨立 | `VideoBlur`、`BackgroundNoise` 認得 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `PluginSwitch`、`Playback` | 插件開關與影片播放的查詢；這次多了 `VideoBlur` 的線（S228、S238） | 無。S90 讀取方式改變時維持不修改 | `VideoBlur`、`BackgroundNoise`、`Shadowing` 等認得 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Shadowing` | 跟讀的流程；這次多了是否開啟的查詢（S239、R97） | 無。S180、S91 改變時維持不修改 | 核心本身；字幕與學習輔助只認得 `ShadowingSwitch` | 不變 | Level 0 核心概念模組：跟讀 |
| `PluginUi` | 插件的畫面與操作，加上聽力干擾的選項、無法模糊的訊息與跟讀開啟時的說明（S228、S235、S239、R101、R102；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得畫面抽象） | 可增可刪 | Level 3 插件畫面 |
| `BrowserNoiseOutput`、`BrowserVideoSound`、`Browser` | 以瀏覽器的功能發出噪音、模糊影片的聲音（S193、S214、S225、S246、C11、C13；邊界類別） | S92、C-DOM-01：沒有句子說處理聲音的方式會抽換；它是邊界類別，不得留在 Level 0 | 無（`BackgroundNoise` 只認得 `NoiseOutput`，`VideoBlur` 只認得 `VideoSound`） | 不變 | Level 3 瀏覽器的聲音輸出 |
| `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script`、`ShadowingStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：查詢解釋 |
| `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`DisplaySentence`、`WordTiming`、`ExplanationContext`、`TranslationStatus`、`QuickSwitch`、`QuickSwitchScreen`、`ExplanationPanel`、`NoiseScreen`、`VideoVolume` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ExplanationView`、`Selection`、`PanelDisplay`、`PointerPosition` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `ShadowingSentence`、`ShadowingResult`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SelfCheckReason`、`SpeechRecognizer`、`Microphone`、`ShadowingScreen`、`ShadowingAction`、`RecordingStatus`、`ShadowingCondition` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingRecord`、`ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：跟讀句數 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | S86：抽換或增加辭典來源 | — | 可增可刪 | Level 1 辭典插件 |
| `ClaudeAiService`、`AnthropicClient` | 沿用起點 | S87：抽換 AI 供應商 | — | 可增可刪 | Level 1 AI 解釋插件 |
| `ChromeTranslator`、`Translator` | 沿用起點 | S88：抽換翻譯服務 | — | 可增可刪 | Level 1 機器翻譯插件 |
| `KuromojiTokenizer`、`Kuromoji` | 沿用起點 | S89：抽換斷詞工具 | — | 可增可刪 | Level 1 日文斷詞插件 |
| `YouTube` | 沿用起點 | S90：讀取方式隨 YouTube 改版而改變 | — | 可增可刪 | Level 1 YouTube 讀取插件 |
| `WebSpeechRecognizer`、`SpeechRecognition` | 沿用起點 | S180：抽換語音辨識的服務 | — | 可增可刪 | Level 1 語音辨識插件 |
| `ShadowingButton`、`KeyMode`、`QuickSwitchKeyMode`、`ShadowingKeyMode` | 沿用起點 | S91：呈現與操作方式會改變 | — | 可增可刪 | Level 3 插件畫面 |
| `Website` | 沿用起點 | S91：呈現與操作方式會改變 | — | 可增可刪 | Level 3 網站畫面 |
| `LinguaFlowService` | 沿用起點 | S92、C-DOM-01：它牽涉多個部分，放進任一部分都會讓部分之間耦合 | — | 不變 | Level 3 本機服務 |
| `BrowserMicrophone`、`MediaDevices` | 沿用起點 | S180、C-DOM-01：外部服務不留在 Level 0；S180 只說語音辨識的服務會抽換 | — | 不變 | Level 3 麥克風 |

### 移除判斷點

| 刪除（需求會刪的類別） | 其他要改的程式碼 | 結果 |
|---|---|---|
| `PluginUi` | 沒有。`VideoBlur` 只認得 `BlurScreen`，`BackgroundNoise` 只認得 `NoiseScreen`；新的畫面要轉達選項、開關、廣告、跟讀與影片的改變（R102） | 通過 |
| `ShadowingButton`、`KeyMode`、`QuickSwitchKeyMode`、`ShadowingKeyMode` | 沿用起點 | 通過 |
| `YouTube` | 沿用起點 | 通過 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | 通過 |
| `ClaudeAiService`、`AnthropicClient` | 沿用起點 | 通過 |
| `ChromeTranslator`、`Translator` | 沿用起點 | 通過 |
| `KuromojiTokenizer`、`Kuromoji` | 沿用起點 | 通過 |
| `WebSpeechRecognizer`、`SpeechRecognition` | 沿用起點 | 通過 |
| `Website` | 沿用起點 | 通過 |

### 插件之間的依賴

| 插件之間的依賴 | 被依賴的類別穩定嗎？ | 方向 | 結果 |
|---|---|---|---|
| `WebSpeechRecognizer` → `MediaDevices`（收音時取得麥克風的音軌，只寫在附註） | 沿用起點 | 沿用起點 | 通過 |

### 單向依賴

- Level 0 沒有依賴任何插件或應用模組：影片的聲音、無法模糊的訊息都經過抽象。附註裡提到的「YouTube」指影片或它的音量，不是對 `YouTube` 類別的依賴。
- 主體之間：跟讀指向字幕與學習輔助（這次多了實作 `ShadowingSwitch`），字幕與學習輔助不指向跟讀；沒有循環。
- 插件之間只有語音辨識插件指向麥克風模組的一條，沿用起點。

### 方針模擬

| 設計需求 | 主體 | 模組 | 新增或刪除的類別 | 要改的既有類別 |
|---|---|---|---|---|
| S86 辭典的來源抽換或增加 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S87 AI 供應商抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S88 機器翻譯服務抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S89 日文斷詞工具抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S90 YouTube 讀取方式改變 | 字幕、快速切換、背景噪音、高斯模糊、計時與跟讀 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `YouTube`，新的類別實作 `Playback`、`CaptionFeed`、`VideoVolume` | 沒有。Client 改組裝 |
| S91 呈現與操作方式改變 | 各部分的業務規則 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `PluginUi`、`ShadowingButton`、`KeyMode` 與它的具體狀態、`Website`；新的畫面多實作 `BlurScreen` | 沒有。業務類別只認得畫面抽象 |
| S92 各部分獨立 | 六個部分與跟讀 | Level 0 核心概念模組：插件的字幕與學習輔助 | 滿足它的關係：高斯模糊與背景噪音只認得自己部分的 `ShadowingSwitch`，由 `Shadowing` 實作 | 沒有 |
| S180 語音辨識的服務抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `VideoBlur` → `PluginDisplaySettings`、`PluginSwitch`、`Playback`，`BackgroundNoise` → `PluginDisplaySettings`、`PluginSwitch`、`Playback`、`VideoVolume` | 都在同一個模組內，方向單一；兩者互不認得 |
| `BrowserVideoSound`、`BrowserNoiseOutput` → `Browser` | 轉接第三方功能必須認得它；瀏覽器的功能改變時只改這兩個 Adapter（C11、C13） |
| `BrowserVideoSound` 要取得頁面上目前的影片，影片由 `YouTube` 所在的頁面提供 | 主圖不畫這條線：取得影片的方式由 Client 在組裝時給定，YouTube 改版時和 `YouTube` 一起改組裝。這是依原則的推論，不是查到的原文 |
| `PluginUi` 直接依賴核心的具體類別，這次多了 `VideoBlur` | 應用模組指向核心；核心只認得 `BlurScreen` |
| `Shadowing` 實作 `ShadowingSwitch`，又依賴 `BilingualSubtitle`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`DisplaySentence`、`ExplanationView` | 都是跟讀指向字幕與學習輔助、解釋檢視，方向單一（R97） |
| `ShadowingKeyMode` → `PluginUi`，`PluginUi` → `KeyMode` | 兩端在同一個模組，`PluginUi` 只認得抽象的 `KeyMode`（C12）；這次沒有改按鍵 |
| `QuickSwitchKeyMode` → `QuickSwitch`，`ShadowingKeyMode` → `Shadowing` | 應用模組指向核心；`Shadowing` 這次只增加查詢，沒有改既有的操作 |
| `QuickSwitch` → `HoverPause`、`SubtitleTrack`、`PluginSwitch`、`PluginDisplaySettings` | 都在同一個模組內，方向單一 |
| `ExplanationView` 實作 `ExplanationPanel`，又依賴 `DisplaySentence`；`Selection` → `DisplaySentence` | 沿用起點 |
| `StudyTimer` → `StudyTimeRecord`（插件的字幕與學習輔助指向學習時間） | 沿用起點 |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 高斯模糊放哪個部分 | S92 點名六個部分，沒有聽力干擾；S235 把它列為插件的設定 | 和背景噪音一起放在插件的字幕與學習輔助：選項、插件開關與播放狀態都在這裡，也沒有句子要求聽力干擾獨立 | 聽力干擾另成一個 Level 0 模組，要先把選項與噪音音量從 `PluginDisplaySettings` 拆出，才不會跨部分互相依賴 | Ⓓ |
| `BrowserVideoSound` 放哪裡 | S225「讓影片的聲音只留下低沉的部分」；C-DOM-01 | 放進既有的 Level 3 瀏覽器的聲音輸出：它和 `BrowserNoiseOutput` 都轉接同一個 `Browser`，沒有句子說方式會抽換 | 放進 YouTube 讀取插件時，讀取方式改變會連帶動到模糊的作法，插件也要依賴 `Browser` | Ⓓ |
| `ShadowingSwitch` 放哪個部分 | S239「跟讀開啟時」；S92 | 放在使用它的插件的字幕與學習輔助：放進跟讀會讓兩個部分互相依賴 | 放進跟讀，形成循環；放進設定與語言時和 `ShadowingStatus` 並列，依賴方向也成立 | Ⓓ |
| 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |

### 模組的結果

| 模組 | 類別 |
|---|---|
| Level 0 核心概念模組：設定與語言 | `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script`、`ShadowingStatus` |
| Level 0 核心概念模組：查詢解釋 | `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` |
| Level 0 核心概念模組：單字庫 | `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` |
| Level 0 核心概念模組：學習時間 | `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` |
| Level 0 核心概念模組：插件的字幕與學習輔助 | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext`、`TranslationStatus`、`QuickSwitch`、`QuickSwitchScreen`、`ExplanationPanel`、`BackgroundNoise`、`ListeningInterference`、`NoiseScreen`、`VideoVolume`、`NoiseOutput`、`VideoBlur`、`BlurScreen`、`VideoSound`、`ShadowingSwitch` |
| Level 0 核心概念模組：插件與網站共用的解釋檢視 | `ExplanationView`、`Selection`、`PanelDisplay`、`PointerPosition` |
| Level 0 核心概念模組：跟讀 | `Shadowing`、`ShadowingSentence`、`ShadowingResult`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SelfCheckReason`、`SpeechRecognizer`、`Microphone`、`ShadowingScreen`、`ShadowingAction`、`RecordingStatus`、`ShadowingCondition` |
| Level 0 核心概念模組：跟讀句數 | `ShadowingRecord`、`ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` |
| Level 1 辭典插件 | `EcdictDictionary`、`WiktionaryDictionary` |
| Level 1 AI 解釋插件 | `ClaudeAiService`、`AnthropicClient` |
| Level 1 機器翻譯插件 | `ChromeTranslator`、`Translator` |
| Level 1 日文斷詞插件 | `KuromojiTokenizer`、`Kuromoji` |
| Level 1 YouTube 讀取插件 | `YouTube` |
| Level 1 語音辨識插件 | `WebSpeechRecognizer`、`SpeechRecognition` |
| Level 3 插件畫面 | `PluginUi`、`ShadowingButton`、`KeyMode`、`QuickSwitchKeyMode`、`ShadowingKeyMode` |
| Level 3 網站畫面 | `Website` |
| Level 3 本機服務 | `LinguaFlowService` |
| Level 3 麥克風 | `BrowserMicrophone`、`MediaDevices` |
| Level 3 瀏覽器的聲音輸出 | `BrowserNoiseOutput`、`BrowserVideoSound`、`Browser` |
| Client（模組外，相當於 Main） | 組裝：建立插件與應用模組的類別，交給需要它們的類別；建立 `BrowserVideoSound` 交給 `VideoBlur`（C13），建立 `BrowserNoiseOutput` 交給 `BackgroundNoise`（C11），把 `Shadowing` 以 `ShadowingSwitch` 交給 `VideoBlur` 與 `BackgroundNoise`；建立兩種按鍵模式、互相給定後把 `QuickSwitchKeyMode` 交給 `PluginUi`（C12）；把 `ExplanationView` 以 `ExplanationPanel` 交給 `QuickSwitch`；辭典匯入指令也是進入點，呼叫 `Dictionary.import` |
