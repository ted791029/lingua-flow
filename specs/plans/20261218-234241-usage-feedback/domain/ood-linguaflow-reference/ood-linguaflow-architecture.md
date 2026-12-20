# linguaflow 的 Ⓓ 架構紀錄

## 第 1 輪

- 看的是：v3 `ood-linguaflow-history/主圖/v3-B-第1輪.puml`
- 比對：v1 `ood-linguaflow-history/主圖/v1-起點-第0輪.puml`（起點，plan 20261125-220826 Ⓓ 的結果）
- 更新的原因：需求新增 S93–S124（20261218-234241-usage-feedback：字幕句與顯示句、插件顯示設定、解釋面板自動關閉、加入單字的規則、單字庫分頁、辭典匯入），OOA 存了 v2、Ⓑ 存了 v3，Ⓒ 沒有衝突
- 範圍：和 v1 相比新增的類別 `PointerPosition`、`PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext`、`Script`；改過的類別 `Website`、`PluginUi`、`SubtitleScreen`、`VocabularyActionDisplay`、`PanelDisplay`、`ExplanationDisplay`、`Language`、`MachineTranslator`、`Dictionary`、`EcdictDictionary`、`WiktionaryDictionary`、`AiService`、`ClaudeAiService`、`ExplanationView`、`ExplanationQuery`、`Selection`、`Word`、`VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ServiceStatus`、`BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`；上一輪沒修好的類別：無
- 產生：`ood-linguaflow-history/局部圖/v3-D-第1輪/`（設定檔 `architecture.json`、模組總覽 `模組/總覽.mmd` 與 14 張模組圖）

### 變因表

| 類別 | 因什麼而變（出處） | ① 設計需求哪一項會增刪它或它的同類 | ② 核心裡誰認得它 | 變化方式 | 模組 |
|---|---|---|---|---|---|
| `Language`、`Script` | 語言比對與每條顯示句每行字數依文字（S11、S93、Q15） | 無。S92 要求各部分獨立 | `SubtitleSentence`、`VocabularyEntry` 等認得 | 不變 | Level 0 核心概念模組：設定與語言 |
| `Word`、`MachineTranslator` | 點選單位與翻譯的抽象，字幕以字幕句為單位翻譯（S19、S95、C3） | 無。S88 抽換時抽象維持不變 | `SubtitleSentence`、`DisplaySentence`、`ExplanationQuery` 等認得 | 不變 | Level 0 核心概念模組：設定與語言 |
| `ExplanationQuery`、`Dictionary`、`AiService`、`ExplanationDisplay` | 查詢解釋與請 AI 的規則與抽象，請 AI 附上下文、辭典匯入（S20–S26、S103、S109） | 無。S86、S87 抽換時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：查詢解釋 |
| `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`VocabularyActionDisplay` | 加入區只有兩個按鈕、例句改存顯示句、切換時的例句規則（S100–S102、S116） | 無。S92 要求各部分獨立 | 核心本身 | 不變 | Level 0 核心概念模組：單字庫 |
| `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`SubtitleScreen`、`ServiceStatus` | 切成字幕句與顯示句、自動關閉後的暫停、橫跨顯示句的標色、服務啟動中（S93–S99、S114、S119） | 無。S90、S91 改變時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `DisplaySentence`、`WordTiming`、`ExplanationContext` | 顯示句、字的時間與請 AI 的上下文，都由字幕句組成（S93、S94、S103、S121、S122） | 無。S92 要求各部分獨立 | `BilingualSubtitle`、`SubtitleSentence` 認得；`ExplanationQuery`、`ExplanationView` 也認得 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `PluginDisplaySettings` | 插件的「顯示字幕翻譯」，只存在插件（S104–S106、S118） | 無。S92 要求各部分獨立 | `BilingualSubtitle` 認得 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ExplanationView`、`Selection`、`PanelDisplay`、`PointerPosition` | 解釋檢視的拖曳選取、自動關閉與面板、滑鼠位置的抽象（S96–S99、S102、R25、R26） | 無。S91 改變呈現時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `EcdictDictionary`、`WiktionaryDictionary` | 辭典來源與各自的匯入（S21、S109、R28） | S86：抽換或增加辭典來源 | 無（`ExplanationQuery` 只認得 `Dictionary`） | 可增可刪 | Level 1 辭典插件 |
| `ClaudeAiService` | AI 供應商，依顯示句與上下文解釋（S20、S103） | S87：抽換 AI 供應商 | 無（只認得 `AiService`） | 可增可刪 | Level 1 AI 解釋插件 |
| `PluginUi` | 插件的畫面與滑鼠操作，加上設定按鈕與面板、拖曳選取、滑鼠位置（S96、S97、S104；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得畫面抽象與 `PointerPosition`） | 可增可刪 | Level 3 插件畫面 |
| `Website` | 網站的頁面與操作，加上單字庫分頁（S107、S108；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得 `PanelDisplay`、`ExplanationDisplay`） | 可增可刪 | Level 3 網站畫面 |
| `LanguagePreference`、`Settings` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `JapaneseTokenizer` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `DictionaryExplanation`、`AiExplanation` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：查詢解釋 |
| `ExampleSentence`、`VocabularySize`、`MarkedWords`、`EntryType`、`MasteryStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StatisticsPeriod`、`PeriodUnit` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `StudyTimer`、`PluginSwitch`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`MarkScreen` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ChromeTranslator` | 沿用起點 | S88：抽換翻譯服務 | — | 可增可刪 | Level 1 機器翻譯插件 |
| `KuromojiTokenizer` | 沿用起點 | S89：抽換斷詞工具 | — | 可增可刪 | Level 1 日文斷詞插件 |
| `YouTube` | 沿用起點 | S90：讀取方式隨 YouTube 改版而改變 | — | 可增可刪 | Level 1 YouTube 讀取插件 |
| `LinguaFlowService` | 沿用起點 | S92、C-DOM-01：它依賴設定、單字庫、學習時間三個部分，放進任一部分都會讓部分之間耦合 | — | 不變 | Level 3 本機服務 |

### 移除判斷點

| 刪除（需求會刪的類別） | 其他要改的程式碼 | 結果 |
|---|---|---|
| `EcdictDictionary`、`WiktionaryDictionary` | 沒有。`ExplanationQuery` 只認得 `Dictionary`，匯入指令只呼叫 `Dictionary.import` | 通過 |
| `ClaudeAiService` | 沒有。`ExplanationQuery` 只認得 `AiService`；`ClaudeAiService` 依賴 `ExplanationContext`，方向由插件指向核心 | 通過 |
| `PluginUi` | 沒有。`ExplanationView` 改成只認得 `PointerPosition`、`PanelDisplay`（R25、R26），其他核心類別只認得畫面抽象 | 通過 |
| `Website` | 沒有。核心只認得 `PanelDisplay`、`ExplanationDisplay` | 通過 |
| `ChromeTranslator` | 沿用起點 | 通過 |
| `KuromojiTokenizer` | 沿用起點 | 通過 |
| `YouTube` | 沿用起點 | 通過 |

### 插件之間的依賴

| 插件之間的依賴 | 被依賴的類別穩定嗎？ | 方向 | 結果 |
|---|---|---|---|

### 單向依賴

- Level 0 沒有依賴任何插件或應用模組；`ExplanationView` 原本依賴的 `PluginUi` 已由 Ⓑ 的 R25 改成 `PointerPosition` 抽象。
- 主體之間：查詢解釋、單字庫、學習時間指向設定與語言；查詢解釋另指向插件的字幕與學習輔助（`ExplanationQuery`、`AiService` → `ExplanationContext`）；插件的字幕與學習輔助指向設定與語言、單字庫、學習時間；解釋檢視指向設定與語言、查詢解釋、插件的字幕與學習輔助；沒有循環。
- 插件之間沒有依賴。

### 方針模擬

| 設計需求 | 主體 | 模組 | 新增或刪除的類別 | 要改的既有類別 |
|---|---|---|---|---|
| S86 辭典的來源抽換或增加 | 查詢解釋、單字庫 | Level 0 核心概念模組：查詢解釋 | 在辭典插件新增或刪除 `Dictionary` 的實作，連同它的 `import`、`isImported` | 沒有。Client 改組裝 |
| S87 AI 供應商抽換 | 查詢解釋 | Level 0 核心概念模組：查詢解釋 | 新增 `AiService` 的實作，讀 `ExplanationContext` | 沒有。Client 改組裝 |
| S88 機器翻譯服務抽換 | 字幕、查詢解釋 | Level 0 核心概念模組：設定與語言 | 新增 `MachineTranslator` 的實作 | 沒有。Client 改組裝 |
| S89 日文斷詞工具抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S90 YouTube 讀取方式改變 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S91 呈現與操作方式改變 | 各部分的業務規則 | Level 0 核心概念模組：插件與網站共用的解釋檢視 | 抽換 `PluginUi`、`Website`，新的畫面實作 `SubtitleScreen`、`PanelDisplay`、`PointerPosition` 等抽象 | 沒有。業務類別只認得畫面抽象 |
| S92 各部分獨立 | 六個部分 | Level 0 核心概念模組：設定與語言 | 滿足它的關係：六個部分各是一個 Level 0；這次新增的查詢解釋 → 插件的字幕與學習輔助仍是單向，沒有循環 | 沒有 |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `ExplanationQuery`、`AiService`、`ClaudeAiService` → `ExplanationContext`（查詢解釋與 AI 解釋插件指向插件的字幕與學習輔助） | 上下文由字幕句組成，只有插件的字幕有；方向單一；前提是 `ExplanationContext.getSentences` 的公開操作不變。這是依原則的推論，不是查到的原文 |
| 解釋檢視依賴具體類別：`ExplanationView` → `ExplanationQuery`、`DictionaryExplanation`、`AiExplanation`、`DisplaySentence`，`Selection` → `DisplaySentence` | 方向單一；前提是這些類別只修改內部規則、公開操作不變。這是依原則的推論，不是查到的原文 |
| `StudyTimer` → `StudyTimeRecord`（插件的字幕與學習輔助指向學習時間） | 沿用起點 |
| 多個部分直接用 `Language`、`Word` | 沿用起點 |
| `LinguaFlowService` → `Settings`、`VocabularyBook`、`StudyTimeRecord` | 沿用起點 |
| `PluginUi`、`Website` 直接依賴核心的具體類別 | 應用模組指向核心；核心不認得它們（`PluginUi` 另實作 `PointerPosition`） |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| `LinguaFlowService` 放哪裡 | S79「保存設定、單字庫與學習時間的本機服務」；C-DOM-01 | 自成 Level 3 本機服務模組：它是邊界類別，不是業務概念、資料、規則或抽象 | 併入某個 Level 0 模組會違反 C-DOM-01 | Ⓓ |
| `MachineTranslator`、`JapaneseTokenizer`、`Word` 放哪個部分 | S88、S89、S92 | 放在設定與語言：字幕、查詢解釋、單字庫共用，放在任一使用者的部分會讓部分之間多出依賴或循環 | 各自另成一個 Level 0 模組，設定檔與總覽多兩個模組 | Ⓓ |
| `ExplanationContext` 放哪個部分 | S103「附上它所屬的字幕句與前後各一個字幕句作為上下文」 | 放在插件的字幕與學習輔助：它由顯示句與字幕句組成，由 `BilingualSubtitle` 建立；放進查詢解釋會讓查詢解釋與插件的字幕與學習輔助互相依賴 | 放進查詢解釋，兩個部分形成循環，要再抽一層上下文的抽象 | Ⓓ |
| `PluginDisplaySettings` 放哪個部分 | S106「這個設定只在插件，不得出現在網站」 | 放在插件的字幕與學習輔助，和 `PluginSwitch` 一起；放進設定與語言會讓網站共用的設定多出插件專用的設定 | 放進設定與語言，`BilingualSubtitle` 改依賴那個部分 | Ⓓ |

### 模組的結果

| 模組 | 類別 |
|---|---|
| Level 0 核心概念模組：設定與語言 | `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script` |
| Level 0 核心概念模組：查詢解釋 | `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` |
| Level 0 核心概念模組：單字庫 | `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` |
| Level 0 核心概念模組：學習時間 | `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StatisticsPeriod`、`PeriodUnit` |
| Level 0 核心概念模組：插件的字幕與學習輔助 | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext` |
| Level 0 核心概念模組：插件與網站共用的解釋檢視 | `ExplanationView`、`Selection`、`PanelDisplay`、`PointerPosition` |
| Level 1 辭典插件 | `EcdictDictionary`、`WiktionaryDictionary` |
| Level 1 AI 解釋插件 | `ClaudeAiService` |
| Level 1 機器翻譯插件 | `ChromeTranslator` |
| Level 1 日文斷詞插件 | `KuromojiTokenizer` |
| Level 1 YouTube 讀取插件 | `YouTube` |
| Level 3 插件畫面 | `PluginUi` |
| Level 3 網站畫面 | `Website` |
| Level 3 本機服務 | `LinguaFlowService` |
| Client（模組外，相當於 Main） | 組裝：建立插件與應用模組的類別，交給需要它們的類別；辭典匯入指令也是進入點，呼叫 `Dictionary.import` |
