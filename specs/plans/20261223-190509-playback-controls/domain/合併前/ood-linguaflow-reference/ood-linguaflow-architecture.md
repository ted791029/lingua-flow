# linguaflow 的 Ⓓ 架構紀錄

## 第 1 輪

- 看的是：v4 `ood-linguaflow-history/主圖/v4-C後-第1輪.puml`
- 比對：v1 `ood-linguaflow-history/主圖/v1-起點-第0輪.puml`（起點，plan 20261218-234241-usage-feedback 的最終版）
- 更新的原因：需求新增 S131–S168（20261223-190509-playback-controls：快速切換與背景噪音），OOA 存了 v2、Ⓑ 存了 v3、Ⓒ 後半存了 v4
- 範圍：和 v1 相比新增的類別 `Browser`、`QuickSwitchScreen`、`NoiseScreen`、`VideoVolume`、`NoiseOutput`、`BrowserNoiseOutput`、`ExplanationPanel`、`QuickSwitch`、`BackgroundNoise`、`NoiseType`；改過的類別 `PluginUi`、`YouTube`、`Playback`、`CaptionFeed`、`ExplanationView`、`VocabularyCollector`、`BilingualSubtitle`、`HoverPause`、`StudyTimer`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`DisplaySentence`；上一輪沒修好的類別：無
- 產生：`ood-linguaflow-history/局部圖/v4-D-第1輪/`（設定檔 `architecture.json`、模組總覽 `模組/總覽.mmd` 與 15 張模組圖）

### 變因表

| 類別 | 因什麼而變（出處） | ① 設計需求哪一項會增刪它或它的同類 | ② 核心裡誰認得它 | 變化方式 | 模組 |
|---|---|---|---|---|---|
| `QuickSwitch`、`QuickSwitchScreen`、`ExplanationPanel` | 切換到上一句、本句、下一句的規則，以及它對畫面與解釋面板的要求（S131–S137、S140、S141、S151、S152、R40、R41） | 無。S91 改變呈現與操作方式時維持不修改 | 核心本身；`BilingualSubtitle` 認得 `QuickSwitch` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `BackgroundNoise`、`NoiseType`、`NoiseScreen`、`NoiseOutput` | 噪音何時播放、停止、大小與失敗的處理，噪音的種類，以及對畫面與發聲的要求（S142–S149、S164、S167、R40、R43、R44、C5） | 無。種類由 S142 列出固定四種，沒有句子說會增刪 | 核心本身；`PluginDisplaySettings` 認得 `NoiseType` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `VideoVolume`、`Playback`、`CaptionFeed` | 業務規則對影片播放、音量與字幕的要求（S132、S133、S145、R5、R40） | 無。S90 讀取方式改變時維持不修改 | `QuickSwitch`、`BackgroundNoise`、`BilingualSubtitle`、`HoverPause`、`StudyTimer` 等認得 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `BilingualSubtitle`、`SubtitleTrack`、`DisplaySentence` | 提早播放時不顯示前一句、依播放位置找本句、第一個字說出的時間（S132、S133、R46、R47、R49） | 無。S92 要求各部分獨立 | `QuickSwitch` 認得 `SubtitleTrack`、`DisplaySentence` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `HoverPause`、`StudyTimer`、`PluginSwitch`、`PluginDisplaySettings` | 切換視同手動播放、重聽的時間照常計時、插件開關與快速切換、背景噪音的設定（S138、S139、S142、S150、S159、S165、R39） | 無。S92 要求各部分獨立 | `QuickSwitch`、`BackgroundNoise` 認得 `PluginSwitch`、`PluginDisplaySettings` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ExplanationView` | 解釋檢視的規則；多了由快速切換關閉面板（S137、S157、R41） | 無。S91 改變呈現時維持不修改 | 核心本身；字幕與學習輔助只認得 `ExplanationPanel` | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `VocabularyCollector` | 加入單字的規則；快速切換時已送出的加入沿用既有規則（S137） | 無。S92 要求各部分獨立 | 核心本身 | 不變 | Level 0 核心概念模組：單字庫 |
| `YouTube` | 讀取播放、字幕，加上音量與靜音（S132、S145、R40；邊界類別） | S90：讀取方式隨 YouTube 改版而改變 | 無（只認得 `Playback`、`CaptionFeed`、`VideoVolume`） | 可增可刪 | Level 1 YouTube 讀取插件 |
| `PluginUi` | 插件的畫面與操作，加上按鍵、切換提示、設定面板的新項目與無法播放的訊息（S131、S139、S141、S142、S149、R50；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得畫面抽象） | 可增可刪 | Level 3 插件畫面 |
| `BrowserNoiseOutput`、`Browser` | 以瀏覽器的功能發出噪音（S143、S164、C5；邊界類別） | S92、C-DOM-01：沒有句子說發出聲音的方式會抽換；它是邊界類別，不得留在 Level 0 | 無（`BackgroundNoise` 只認得 `NoiseOutput`） | 不變 | Level 3 瀏覽器的聲音輸出 |
| `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：查詢解釋 |
| `VocabularyBook`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `VocabularyMarker`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`WordTiming`、`ExplanationContext` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Selection`、`PanelDisplay`、`PointerPosition` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | S86：抽換或增加辭典來源 | — | 可增可刪 | Level 1 辭典插件 |
| `ClaudeAiService` | 沿用起點 | S87：抽換 AI 供應商 | — | 可增可刪 | Level 1 AI 解釋插件 |
| `ChromeTranslator` | 沿用起點 | S88：抽換翻譯服務 | — | 可增可刪 | Level 1 機器翻譯插件 |
| `KuromojiTokenizer` | 沿用起點 | S89：抽換斷詞工具 | — | 可增可刪 | Level 1 日文斷詞插件 |
| `Website` | 沿用起點 | S91：呈現與操作方式會改變 | — | 可增可刪 | Level 3 網站畫面 |
| `LinguaFlowService` | 沿用起點 | S92、C-DOM-01：它依賴設定、單字庫、學習時間三個部分，放進任一部分都會讓部分之間耦合 | — | 不變 | Level 3 本機服務 |

### 移除判斷點

| 刪除（需求會刪的類別） | 其他要改的程式碼 | 結果 |
|---|---|---|
| `YouTube` | 沒有。`QuickSwitch`、`BackgroundNoise` 只認得 `Playback`、`CaptionFeed`、`VideoVolume`；新的讀取方式多實作一個 `VideoVolume` | 通過 |
| `PluginUi` | 沒有。`QuickSwitch` 只認得 `QuickSwitchScreen`，`BackgroundNoise` 只認得 `NoiseScreen`，其他核心類別只認得既有的畫面抽象 | 通過 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | 通過 |
| `ClaudeAiService` | 沿用起點 | 通過 |
| `ChromeTranslator` | 沿用起點 | 通過 |
| `KuromojiTokenizer` | 沿用起點 | 通過 |
| `Website` | 沿用起點 | 通過 |

### 插件之間的依賴

| 插件之間的依賴 | 被依賴的類別穩定嗎？ | 方向 | 結果 |
|---|---|---|---|

### 單向依賴

- Level 0 沒有依賴任何插件或應用模組：影片、畫面、解釋面板與發出聲音都經過 `Playback`、`VideoVolume`、`CaptionFeed`、`QuickSwitchScreen`、`NoiseScreen`、`ExplanationPanel`、`NoiseOutput`。附註裡提到的「YouTube」指影片或它的音量、字幕，不是對 `YouTube` 類別的依賴。
- 主體之間：查詢解釋、單字庫、學習時間指向設定與語言；查詢解釋另指向插件的字幕與學習輔助；插件的字幕與學習輔助指向設定與語言、單字庫、學習時間；解釋檢視指向設定與語言、查詢解釋、插件的字幕與學習輔助（這次多了實作 `ExplanationPanel`，方向相同）；沒有循環。
- 插件之間沒有依賴；應用模組之間也沒有依賴，`PluginUi` 不認得 `BrowserNoiseOutput`。

### 方針模擬

| 設計需求 | 主體 | 模組 | 新增或刪除的類別 | 要改的既有類別 |
|---|---|---|---|---|
| S86 辭典的來源抽換或增加 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S87 AI 供應商抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S88 機器翻譯服務抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S89 日文斷詞工具抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S90 YouTube 讀取方式改變 | 字幕、快速切換、背景噪音、計時 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `YouTube`，新的類別實作 `Playback`、`CaptionFeed`、`VideoVolume` | 沒有。Client 改組裝 |
| S91 呈現與操作方式改變 | 各部分的業務規則 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `PluginUi`、`Website`，新的插件畫面多實作 `QuickSwitchScreen`、`NoiseScreen` | 沒有。業務類別只認得畫面抽象 |
| S92 各部分獨立 | 六個部分 | Level 0 核心概念模組：插件的字幕與學習輔助 | 滿足它的關係：六個部分仍各是一個 Level 0；快速切換要關閉解釋面板，由解釋檢視實作 `ExplanationPanel`，兩個部分沒有互相依賴 | 沒有 |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `ExplanationView` 實作 `ExplanationPanel`，又依賴 `DisplaySentence`、`ExplanationContext`；`Selection` → `DisplaySentence` | 都是解釋檢視指向插件的字幕與學習輔助，方向單一；前提是 `DisplaySentence` 的公開操作只增加、既有的不變。這是依原則的推論，不是查到的原文 |
| `QuickSwitch` → `HoverPause`、`SubtitleTrack`、`PluginSwitch`、`PluginDisplaySettings`，`BackgroundNoise` → `PluginSwitch`、`PluginDisplaySettings` | 都在同一個模組內，方向單一 |
| `BrowserNoiseOutput` → `Browser` | 轉接第三方功能必須認得它；瀏覽器的功能改變時只改 `BrowserNoiseOutput`（C5） |
| `PluginUi` 直接依賴核心的具體類別，這次多了 `QuickSwitch`、`BackgroundNoise` | 應用模組指向核心；核心只認得 `QuickSwitchScreen`、`NoiseScreen` |
| `StudyTimer` → `StudyTimeRecord`（插件的字幕與學習輔助指向學習時間） | 方向單一；這次只改 `StudyTimer` 的附註，依賴沒有變 |
| `ExplanationQuery`、`AiService`、`ClaudeAiService` → `ExplanationContext` | 沿用起點 |
| 多個部分直接用 `Language`、`Word` | 沿用起點 |
| `LinguaFlowService` → `Settings`、`VocabularyBook`、`StudyTimeRecord` | 沿用起點 |
| `Website` 直接依賴核心的具體類別 | 沿用起點 |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 快速切換與背景噪音放哪個部分 | S92 點名六個部分，沒有背景噪音；S168「在既有的『顯示字幕翻譯』之外，新增…」 | 都放在插件的字幕與學習輔助：設定、插件開關、播放狀態都在這裡，也沒有句子要求背景噪音獨立 | 背景噪音另成一個 Level 0 模組，它和 `PluginDisplaySettings` 會跨部分，要先拆出噪音設定才不會互相依賴 | Ⓓ |
| `BrowserNoiseOutput`、`Browser` 放哪裡 | S143「播放選定的噪音」、S164「瀏覽器在使用者操作頁面之前不准發出聲音時」；C-DOM-01 | 自成 Level 3 瀏覽器的聲音輸出模組：它們是邊界類別，不能留在 Level 0；沒有句子說發聲方式會抽換，不列為 Level 1 插件，比照本機服務 | 列為 Level 1 插件，模組標題與變化方式改變，依賴方向不變；併入插件畫面，畫面與發聲會一起改 | Ⓓ |
| `ExplanationPanel` 放哪個部分 | S137「必須先關閉面板再切換」；S92 | 放在使用它的插件的字幕與學習輔助：放進解釋檢視會讓兩個部分互相依賴 | 放進解釋檢視，形成循環 | Ⓓ |
| 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |

### 模組的結果

| 模組 | 類別 |
|---|---|
| Level 0 核心概念模組：設定與語言 | `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script` |
| Level 0 核心概念模組：查詢解釋 | `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` |
| Level 0 核心概念模組：單字庫 | `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` |
| Level 0 核心概念模組：學習時間 | `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` |
| Level 0 核心概念模組：插件的字幕與學習輔助 | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext`、`QuickSwitch`、`QuickSwitchScreen`、`ExplanationPanel`、`BackgroundNoise`、`NoiseType`、`NoiseScreen`、`VideoVolume`、`NoiseOutput` |
| Level 0 核心概念模組：插件與網站共用的解釋檢視 | `ExplanationView`、`Selection`、`PanelDisplay`、`PointerPosition` |
| Level 1 辭典插件 | `EcdictDictionary`、`WiktionaryDictionary` |
| Level 1 AI 解釋插件 | `ClaudeAiService` |
| Level 1 機器翻譯插件 | `ChromeTranslator` |
| Level 1 日文斷詞插件 | `KuromojiTokenizer` |
| Level 1 YouTube 讀取插件 | `YouTube` |
| Level 3 插件畫面 | `PluginUi` |
| Level 3 網站畫面 | `Website` |
| Level 3 本機服務 | `LinguaFlowService` |
| Level 3 瀏覽器的聲音輸出 | `BrowserNoiseOutput`、`Browser` |
| Client（模組外，相當於 Main） | 組裝：建立插件與應用模組的類別，交給需要它們的類別；建立 `BrowserNoiseOutput` 交給 `BackgroundNoise`（C5），把 `ExplanationView` 以 `ExplanationPanel` 交給 `QuickSwitch`；辭典匯入指令也是進入點，呼叫 `Dictionary.import` |
