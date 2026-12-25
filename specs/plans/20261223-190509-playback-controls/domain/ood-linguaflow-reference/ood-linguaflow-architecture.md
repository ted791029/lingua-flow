# linguaflow 的 Ⓓ 架構紀錄

合併 main 之後的快照從 main 的主圖重新起算，所以這裡的第 1 輪以 main 為起點，重判合併前就有的類別。合併前那一輪的紀錄保留在 `合併前/ood-linguaflow-reference/ood-linguaflow-architecture.md`，編號是合併前的編號。

## 第 1 輪

- 看的是：v5 `ood-linguaflow-history/主圖/v5-C後-第5輪.puml`
- 比對：v1 `ood-linguaflow-history/主圖/v1-起點-第0輪.puml`（起點，合併的 main 的主圖，plan 20261221-205519-shadowing-mode 的最終版）
- 更新的原因：合併 main 後跟讀與快速切換共用 A、S、D（S222–S224）；v2 是合併的結果，OOA 存了 v3、Ⓑ 存了 v4、Ⓒ 後半存了 v5
- 範圍：和 v1 相比新增的類別 `KeyMode`、`QuickSwitchKeyMode`、`ShadowingKeyMode`、`Browser`、`QuickSwitchScreen`、`NoiseScreen`、`VideoVolume`、`NoiseOutput`、`BrowserNoiseOutput`、`ExplanationPanel`、`QuickSwitch`、`BackgroundNoise`、`NoiseType`；改過的類別 `PluginUi`、`YouTube`、`Playback`、`CaptionFeed`、`LanguagePreference`、`ExplanationView`、`VocabularyBook`、`VocabularyCollector`、`VocabularyEntry`、`BilingualSubtitle`、`HoverPause`、`StudyTimer`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`DisplaySentence`、`Shadowing`、`ShadowingButton`；上一輪沒修好的類別：無
- 產生：`ood-linguaflow-history/局部圖/v5-D-第1輪/`（設定檔 `architecture.json`、模組總覽 `模組/總覽.mmd` 與 19 張模組圖）

### 變因表

| 類別 | 因什麼而變（出處） | ① 設計需求哪一項會增刪它或它的同類 | ② 核心裡誰認得它 | 變化方式 | 模組 |
|---|---|---|---|---|---|
| `QuickSwitch`、`QuickSwitchScreen`、`ExplanationPanel` | 切換到上一句、本句、下一句的規則，以及它對畫面與解釋面板的要求；合併後不再判斷輸入裝置與跟讀（S181–S187、S190、S191、S201、S202、R76、R77、R93） | 無。S91 改變呈現與操作方式時維持不修改 | 核心本身；`BilingualSubtitle` 認得 `QuickSwitch` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `BackgroundNoise`、`NoiseType`、`NoiseScreen`、`NoiseOutput` | 噪音何時播放、停止、大小與失敗的處理，噪音的種類，以及對畫面與發聲的要求（S192–S199、S214、S217、R76、R79、R80、C11） | 無。種類由 S192 列出固定四種，沒有句子說會增刪 | 核心本身；`PluginDisplaySettings` 認得 `NoiseType` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `VideoVolume`、`Playback`、`CaptionFeed` | 業務規則對影片播放、音量與字幕的要求（S182、S183、S195、R5、R76） | 無。S90 讀取方式改變時維持不修改 | `QuickSwitch`、`BackgroundNoise`、`BilingualSubtitle`、`HoverPause`、`Shadowing` 等認得 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `BilingualSubtitle`、`SubtitleTrack`、`DisplaySentence` | 提早播放時不顯示前一句、依播放位置找本句、第一個字說出的時間（S182、S183、R82、R83、R85） | 無。S92 要求各部分獨立 | `QuickSwitch`、`Shadowing` 認得 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `HoverPause`、`StudyTimer`、`PluginSwitch`、`PluginDisplaySettings` | 切換視同手動播放、重聽的時間照常計時、插件開關與快速切換、背景噪音的設定（S188、S189、S192、S200、S209、S215、R75） | 無。S92 要求各部分獨立 | `QuickSwitch`、`BackgroundNoise`、`Shadowing` 認得 `PluginSwitch` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ExplanationView` | 解釋檢視的規則；多了由快速切換關閉面板（S187、S207、R77） | 無。S91 改變呈現時維持不修改 | `Shadowing` 認得；字幕與學習輔助只認得 `ExplanationPanel` | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `VocabularyCollector` | 加入與切換單字的流程；規則由服務端的單字庫執行，不再有線指向 `VocabularyBook`、`VocabularyEntry`、`LanguagePreference`（S35、S38、S187、R92） | 無。S92 要求各部分獨立 | 核心本身 | 不變 | Level 0 核心概念模組：單字庫 |
| `VocabularyBook`、`VocabularyEntry` | 單字庫與項目的規則，只由服務端使用；這次只少了 `VocabularyCollector` 的線（S29–S47、R92） | 無。S92 要求各部分獨立 | 核心本身 | 不變 | Level 0 核心概念模組：單字庫 |
| `LanguagePreference` | 母語與學習語言；這次只少了 `VocabularyCollector` 的線（S26、R92） | 無 | 核心本身 | 不變 | Level 0 核心概念模組：設定與語言 |
| `Shadowing` | 跟讀的流程；這次只在附註補上開啟與關閉時傳達開關狀態，並多了 `ShadowingKeyMode` 的線（S131、S139、R94、C12） | 無。S180、S91 改變時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：跟讀 |
| `YouTube` | 讀取播放、字幕，加上音量與靜音（S182、S195、R76；邊界類別） | S90：讀取方式隨 YouTube 改版而改變 | 無（只認得 `Playback`、`CaptionFeed`、`VideoVolume`） | 可增可刪 | Level 1 YouTube 讀取插件 |
| `PluginUi`、`ShadowingButton`、`KeyMode`、`QuickSwitchKeyMode`、`ShadowingKeyMode` | 插件的畫面與操作，加上切換提示、設定面板的新項目與無法播放的訊息；按鍵由誰處理依跟讀開啟或關閉而不同，按鍵屬於操作方式（S139、S181、S189、S191、S192、S199、S222、R60、R86、R93、C12；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得畫面抽象） | 可增可刪 | Level 3 插件畫面 |
| `BrowserNoiseOutput`、`Browser` | 以瀏覽器的功能發出噪音（S193、S214、C11；邊界類別） | S92、C-DOM-01：沒有句子說發出聲音的方式會抽換；它是邊界類別，不得留在 Level 0 | 無（`BackgroundNoise` 只認得 `NoiseOutput`） | 不變 | Level 3 瀏覽器的聲音輸出 |
| `Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script`、`ShadowingStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：查詢解釋 |
| `VocabularyCandidate`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `VocabularyMarker`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`WordTiming`、`ExplanationContext`、`TranslationStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Selection`、`PanelDisplay`、`PointerPosition` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `ShadowingSentence`、`ShadowingResult`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SelfCheckReason`、`SpeechRecognizer`、`Microphone`、`ShadowingScreen`、`ShadowingAction`、`RecordingStatus`、`ShadowingCondition` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingRecord`、`ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：跟讀句數 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | S86：抽換或增加辭典來源 | — | 可增可刪 | Level 1 辭典插件 |
| `ClaudeAiService`、`AnthropicClient` | 沿用起點 | S87：抽換 AI 供應商 | — | 可增可刪 | Level 1 AI 解釋插件 |
| `ChromeTranslator`、`Translator` | 沿用起點 | S88：抽換翻譯服務 | — | 可增可刪 | Level 1 機器翻譯插件 |
| `KuromojiTokenizer`、`Kuromoji` | 沿用起點 | S89：抽換斷詞工具 | — | 可增可刪 | Level 1 日文斷詞插件 |
| `WebSpeechRecognizer`、`SpeechRecognition` | 沿用起點 | S180：抽換語音辨識的服務 | — | 可增可刪 | Level 1 語音辨識插件 |
| `Website` | 沿用起點 | S91：呈現與操作方式會改變 | — | 可增可刪 | Level 3 網站畫面 |
| `LinguaFlowService` | 沿用起點 | S92、C-DOM-01：它牽涉四個部分，放進任一部分都會讓部分之間耦合 | — | 不變 | Level 3 本機服務 |
| `BrowserMicrophone`、`MediaDevices` | 沿用起點 | S180、C-DOM-01：外部服務不留在 Level 0；S180 只說語音辨識的服務會抽換 | — | 不變 | Level 3 麥克風 |

### 移除判斷點

| 刪除（需求會刪的類別） | 其他要改的程式碼 | 結果 |
|---|---|---|
| `PluginUi`、`ShadowingButton`、`KeyMode`、`QuickSwitchKeyMode`、`ShadowingKeyMode` | 沒有。`QuickSwitch` 只認得 `QuickSwitchScreen`，`Shadowing` 只認得 `ShadowingScreen`，都不認得按鍵與按鍵模式 | 通過 |
| `YouTube` | 沒有。`QuickSwitch`、`BackgroundNoise` 只認得 `Playback`、`CaptionFeed`、`VideoVolume`；新的讀取方式多實作一個 `VideoVolume` | 通過 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | 通過 |
| `ClaudeAiService`、`AnthropicClient` | 沿用起點 | 通過 |
| `ChromeTranslator`、`Translator` | 沿用起點 | 通過 |
| `KuromojiTokenizer`、`Kuromoji` | 沿用起點 | 通過 |
| `WebSpeechRecognizer`、`SpeechRecognition` | 沿用起點 | 通過 |
| `Website` | 沿用起點 | 通過 |

### 插件之間的依賴

| 插件之間的依賴 | 被依賴的類別穩定嗎？ | 方向 | 結果 |
|---|---|---|---|
| `WebSpeechRecognizer` → `MediaDevices`（收音時取得麥克風的音軌，只寫在附註） | 沿用起點 | 可增可刪（S180）→ 不變 | 通過 |

### 單向依賴

- Level 0 沒有依賴任何插件或應用模組：影片、畫面、解釋面板與發出聲音都經過抽象；`QuickSwitch` 與 `Shadowing` 都不認得按鍵模式，也互不認得。附註裡提到的「YouTube」指影片或它的音量、字幕，不是對 `YouTube` 類別的依賴；`QuickSwitch.isTriggerable` 的附註提到 `PluginUi.pressKey`，只說明輸入裝置在哪裡判斷，`QuickSwitch` 不呼叫它。
- 主體之間：跟讀指向字幕與學習輔助、解釋檢視、設定與語言、跟讀句數；字幕與學習輔助不指向跟讀，合併時加的 `ShadowingSwitch` 已拿掉（R93）；沒有循環。
- 插件畫面內 `KeyMode` 的兩個具體狀態指向 `QuickSwitch` 與 `Shadowing`，方向由應用模組指向核心。
- 插件之間只有語音辨識插件指向麥克風模組的一條，沿用起點。

### 方針模擬

| 設計需求 | 主體 | 模組 | 新增或刪除的類別 | 要改的既有類別 |
|---|---|---|---|---|
| S86 辭典的來源抽換或增加 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S87 AI 供應商抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S88 機器翻譯服務抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S89 日文斷詞工具抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S90 YouTube 讀取方式改變 | 字幕、快速切換、背景噪音、計時與跟讀 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `YouTube`，新的類別實作 `Playback`、`CaptionFeed`、`VideoVolume` | 沒有。Client 改組裝 |
| S91 呈現與操作方式改變 | 各部分的業務規則 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `PluginUi`、`ShadowingButton`、`KeyMode` 與它的具體狀態、`Website` | 沒有。業務類別只認得畫面抽象 |
| S92 各部分獨立 | 六個部分與跟讀 | Level 0 核心概念模組：插件的字幕與學習輔助 | 滿足它的關係：快速切換與跟讀各自獨立，誰處理按鍵由插件畫面的按鍵模式決定 | 沒有 |
| S180 語音辨識的服務抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `ShadowingKeyMode` → `PluginUi`，`PluginUi` → `KeyMode` | 停下時要執行畫面上目前的按鈕，按鈕由 `PluginUi` 決定（S139）；兩端在同一個模組，`PluginUi` 只認得抽象的 `KeyMode` |
| `QuickSwitchKeyMode` → `QuickSwitch`，`ShadowingKeyMode` → `Shadowing` | 按鍵模式的職責就是把按鍵轉達給處理它的規則；應用模組指向核心 |
| `ExplanationView` 實作 `ExplanationPanel`，又依賴 `DisplaySentence`；`Selection` → `DisplaySentence` | 都是解釋檢視指向插件的字幕與學習輔助，方向單一；前提是 `DisplaySentence` 的公開操作只增加、既有的不變。這是依原則的推論，不是查到的原文 |
| `QuickSwitch` → `HoverPause`、`SubtitleTrack`、`PluginSwitch`、`PluginDisplaySettings`，`BackgroundNoise` → `PluginSwitch`、`PluginDisplaySettings` | 都在同一個模組內，方向單一 |
| `BrowserNoiseOutput` → `Browser` | 轉接第三方功能必須認得它；瀏覽器的功能改變時只改 `BrowserNoiseOutput`（C11） |
| `PluginUi` 直接依賴核心的具體類別，這次多了 `BackgroundNoise` | 應用模組指向核心；核心只認得 `QuickSwitchScreen`、`NoiseScreen` |
| `Shadowing` → `BilingualSubtitle`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`DisplaySentence`、`ExplanationView` | 沿用起點；這次這些類別的公開操作只增加，沒有改既有的 |
| `StudyTimer` → `StudyTimeRecord`（插件的字幕與學習輔助指向學習時間） | 沿用起點；這次只改 `StudyTimer` 的附註 |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| `KeyMode` 與它的具體狀態放哪裡 | S139、S181、S222；C-DOM-01；S91 | 放在 Level 3 插件畫面：按鍵屬於操作方式（R60），網站沒有這些按鍵 | 放進 Level 0 時，字幕與跟讀兩個部分要多一個共用的模組，業務規則會認得按鍵 | Ⓓ |
| 快速切換與背景噪音放哪個部分 | S92 點名六個部分，沒有背景噪音；S218「在既有的『顯示字幕翻譯』之外，新增…」 | 都放在插件的字幕與學習輔助：設定、插件開關、播放狀態都在這裡，也沒有句子要求背景噪音獨立 | 背景噪音另成一個 Level 0 模組，它和 `PluginDisplaySettings` 會跨部分，要先拆出噪音設定才不會互相依賴 | Ⓓ |
| `BrowserNoiseOutput`、`Browser` 放哪裡 | S193「播放選定的噪音」、S214「瀏覽器在使用者操作頁面之前不准發出聲音時」；C-DOM-01 | 自成 Level 3 瀏覽器的聲音輸出模組：它們是邊界類別，不能留在 Level 0；沒有句子說發聲方式會抽換，不列為 Level 1 插件，比照本機服務 | 列為 Level 1 插件，模組標題與變化方式改變，依賴方向不變；併入插件畫面，畫面與發聲會一起改 | Ⓓ |
| `ExplanationPanel` 放哪個部分 | S187「必須先關閉面板再切換」；S92 | 放在使用它的插件的字幕與學習輔助：放進解釋檢視會讓兩個部分互相依賴 | 放進解釋檢視，形成循環 | Ⓓ |
| 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |

### 模組的結果

| 模組 | 類別 |
|---|---|
| Level 0 核心概念模組：設定與語言 | `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script`、`ShadowingStatus` |
| Level 0 核心概念模組：查詢解釋 | `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` |
| Level 0 核心概念模組：單字庫 | `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` |
| Level 0 核心概念模組：學習時間 | `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` |
| Level 0 核心概念模組：插件的字幕與學習輔助 | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext`、`TranslationStatus`、`QuickSwitch`、`QuickSwitchScreen`、`ExplanationPanel`、`BackgroundNoise`、`NoiseType`、`NoiseScreen`、`VideoVolume`、`NoiseOutput` |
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
| Level 3 瀏覽器的聲音輸出 | `BrowserNoiseOutput`、`Browser` |
| Client（模組外，相當於 Main） | 組裝：建立插件與應用模組的類別，交給需要它們的類別；建立兩種按鍵模式、互相給定後把 `QuickSwitchKeyMode` 交給 `PluginUi`（C12）；建立 `BrowserNoiseOutput` 交給 `BackgroundNoise`（C11），把 `ExplanationView` 以 `ExplanationPanel` 交給 `QuickSwitch`；辭典匯入指令也是進入點，呼叫 `Dictionary.import` |
