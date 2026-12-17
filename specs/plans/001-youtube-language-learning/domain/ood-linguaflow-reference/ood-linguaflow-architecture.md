# linguaflow 的 Ⓓ 架構紀錄

## 第 1 輪

- 看的是：v3 `ood-linguaflow-history/主圖/v3-C後-第1輪.puml`
- 產生：`ood-linguaflow-history/局部圖/v3-D-第1輪/`（設定檔 `architecture.json`、模組總覽 `模組/總覽.mmd` 與 14 張模組圖）

### 變因表

| 類別                                                                                                                                                                                                                                                      | 因什麼而變（出處）                                                               | ① 設計需求哪一項會增刪它或它的同類                                                  | ② 核心裡誰認得它                                                | 變化方式 | 模組                                           |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------- | -------- | ---------------------------------------------- |
| `LanguagePreference`、`Settings`、`Language`                                                                                                                                                                                                              | 母語、學習語言與語言比對（S1、S11、S28）                                         | 無。S92 要求各部分獨立                                                              | 核心本身                                                        | 不變     | Level 0 核心概念模組：設定與語言               |
| `Word`、`MachineTranslator`、`JapaneseTokenizer`                                                                                                                                                                                                          | 點選單位與翻譯、斷詞的抽象，字幕、查詢解釋、單字庫共用（S19、C3、C4）            | 無。S88、S89 抽換時抽象維持不變                                                     | `SubtitleSentence`、`ExplanationQuery`、`VocabularyBook` 等認得 | 不變     | Level 0 核心概念模組：設定與語言               |
| `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay`                                                                                                                                             | 查詢解釋的規則、資料與抽象（S20–S26）                                            | 無。S86、S87 抽換時維持不修改                                                       | 核心本身                                                        | 不變     | Level 0 核心概念模組：查詢解釋                 |
| `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus`                                                            | 單字庫的規則、資料與抽象（S29–S47、S57）                                         | 無。S92 要求各部分獨立                                                              | 核心本身                                                        | 不變     | Level 0 核心概念模組：單字庫                   |
| `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StatisticsPeriod`、`PeriodUnit`                                                                                                                                                 | 時間紀錄、補送與統計（S52–S56）                                                  | 無。S92 要求各部分獨立                                                              | 核心本身                                                        | 不變     | Level 0 核心概念模組：學習時間                 |
| `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus` | 斷句合併、滑鼠暫停、計時判定、標色比對的規則與它們要用的抽象（S2–S19、S48–S51）  | 無。S90、S91 改變時維持不修改                                                       | 核心本身                                                        | 不變     | Level 0 核心概念模組：插件的字幕與學習輔助     |
| `ExplanationView`、`Selection`、`PanelDisplay`                                                                                                                                                                                                            | 插件與網站共用的解釋檢視規則（S18、S45、S65、S66）                               | 無。S91 改變呈現時維持不修改                                                        | 核心本身                                                        | 不變     | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `EcdictDictionary`、`WiktionaryDictionary`                                                                                                                                                                                                                | 辭典來源（S21）                                                                  | S86：抽換或增加辭典來源                                                             | 無（`ExplanationQuery` 只認得 `Dictionary`）                    | 可增可刪 | Level 1 辭典插件                               |
| `ClaudeAiService`                                                                                                                                                                                                                                         | AI 供應商（S20）                                                                 | S87：抽換 AI 供應商                                                                 | 無（只認得 `AiService`）                                        | 可增可刪 | Level 1 AI 解釋插件                            |
| `ChromeTranslator`                                                                                                                                                                                                                                        | 機器翻譯服務（S1）                                                               | S88：抽換翻譯服務                                                                   | 無（只認得 `MachineTranslator`）                                | 可增可刪 | Level 1 機器翻譯插件                           |
| `KuromojiTokenizer`                                                                                                                                                                                                                                       | 斷詞工具（S19）                                                                  | S89：抽換斷詞工具                                                                   | 無（只認得 `JapaneseTokenizer`）                                | 可增可刪 | Level 1 日文斷詞插件                           |
| `YouTube`                                                                                                                                                                                                                                                 | 讀取播放器、字幕與音軌的方式（S5；邊界類別）                                     | S90：讀取方式隨 YouTube 改版而改變                                                  | 無（只認得 `Playback`、`CaptionFeed`）                          | 可增可刪 | Level 1 YouTube 讀取插件                       |
| `PluginUi`                                                                                                                                                                                                                                                | 插件的畫面與滑鼠操作（邊界類別）                                                 | S91：呈現與操作方式會改變                                                           | 無（只認得畫面抽象）                                            | 可增可刪 | Level 3 插件畫面                               |
| `Website`                                                                                                                                                                                                                                                 | 網站的頁面與操作（邊界類別）                                                     | S91：呈現與操作方式會改變                                                           | 無（只認得 `PanelDisplay`、`ExplanationDisplay`）               | 可增可刪 | Level 3 網站畫面                               |
| `LinguaFlowService`                                                                                                                                                                                                                                       | 保存設定、單字庫與學習時間的本機服務（S79；邊界類別，C-DOM-01 不得留在 Level 0） | S92、C-DOM-01：它依賴設定、單字庫、學習時間三個部分，放進任一部分都會讓部分之間耦合 | 無（只認得 `StudyTimeStore`、`ServiceStatus`）                  | 不變     | Level 3 本機服務                               |

### 移除判斷點

| 刪除（需求會刪的類別）                     | 其他要改的程式碼                                      | 結果 |
| ------------------------------------------ | ----------------------------------------------------- | ---- |
| `EcdictDictionary`、`WiktionaryDictionary` | 沒有。`ExplanationQuery` 只認得 `Dictionary`          | 通過 |
| `ClaudeAiService`                          | 沒有。`ExplanationQuery` 只認得 `AiService`           | 通過 |
| `ChromeTranslator`                         | 沒有。只認得 `MachineTranslator`                      | 通過 |
| `KuromojiTokenizer`                        | 沒有。只認得 `JapaneseTokenizer`                      | 通過 |
| `YouTube`                                  | 沒有。只認得 `Playback`、`CaptionFeed`                | 通過 |
| `PluginUi`                                 | 沒有。核心只認得畫面抽象                              | 通過 |
| `Website`                                  | 沒有。核心只認得 `PanelDisplay`、`ExplanationDisplay` | 通過 |

### 插件之間的依賴

| 插件之間的依賴 | 被依賴的類別穩定嗎？ | 方向 | 結果 |
| -------------- | -------------------- | ---- | ---- |

### 單向依賴

- Level 0 沒有依賴任何插件或應用模組。
- 主體之間：查詢解釋、單字庫、學習時間指向設定與語言；插件的字幕與學習輔助指向設定與語言、單字庫、學習時間；解釋檢視指向設定與語言、查詢解釋、插件的字幕與學習輔助；沒有循環。
- 插件之間沒有依賴。

### 方針模擬

| 設計需求                 | 主體                 | 模組                                       | 新增或刪除的類別                                         | 要改的既有類別               |
| ------------------------ | -------------------- | ------------------------------------------ | -------------------------------------------------------- | ---------------------------- |
| S86 辭典的來源抽換或增加 | 查詢解釋、單字庫     | Level 0 核心概念模組：查詢解釋             | 在辭典插件新增或刪除 `Dictionary` 的實作                 | 沒有。Client 改組裝          |
| S87 AI 供應商抽換        | 查詢解釋             | Level 0 核心概念模組：查詢解釋             | 新增 `AiService` 的實作                                  | 沒有。Client 改組裝          |
| S88 機器翻譯服務抽換     | 字幕、查詢解釋       | Level 0 核心概念模組：設定與語言           | 新增 `MachineTranslator` 的實作                          | 沒有。Client 改組裝          |
| S89 日文斷詞工具抽換     | 字幕、單字庫         | Level 0 核心概念模組：設定與語言           | 新增 `JapaneseTokenizer` 的實作                          | 沒有。Client 改組裝          |
| S90 YouTube 讀取方式改變 | 插件的字幕與學習輔助 | Level 0 核心概念模組：插件的字幕與學習輔助 | 新增 `Playback`、`CaptionFeed` 的實作                    | 沒有。Client 改組裝          |
| S91 呈現與操作方式改變   | 各部分的業務規則     | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `PluginUi`、`Website`                               | 沒有。業務類別只認得畫面抽象 |
| S92 各部分獨立           | 六個部分             | Level 0 核心概念模組：設定與語言           | 滿足它的關係：六個部分各是一個 Level 0，依賴單向沒有循環 | 沒有                         |

### 仍存在的耦合

| 耦合                                                                                                                                     | 為什麼還在                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 解釋檢視依賴具體類別：`ExplanationView` → `ExplanationQuery`、`DictionaryExplanation`、`AiExplanation`，`Selection` → `SubtitleSentence` | 方向單一；前提是這些類別只修改內部規則、公開操作不變。這是依原則的推論，不是查到的原文 |
| `StudyTimer` → `StudyTimeRecord`（插件的字幕與學習輔助指向學習時間）                                                                     | 紀錄是兩部分交換的資料                                                                 |
| 多個部分直接用 `Language`、`Word`                                                                                                        | 值型別，放在最底層的設定與語言                                                         |
| `LinguaFlowService` → `Settings`、`VocabularyBook`、`StudyTimeRecord`                                                                    | 本機服務保存這些資料，方向由應用模組指向核心                                           |
| `PluginUi`、`Website` 直接依賴核心的具體類別                                                                                             | 應用模組指向核心；核心不認得它們                                                       |

### 直接修

| R#  | 問題 | 怎麼修 | 依據 |
| --- | ---- | ------ | ---- |

### 設計決定

| 要決定的事                                                  | 原文                                                  | 決定與理由                                                                                 | 另一種做法會改什麼                                | 回到哪一步 |
| ----------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------- | ---------- |
| 把 Client 的組裝抽成 Level 2 門面模組                       | 無                                                    | 不分出：沒有直接要求簡化使用方式的句子                                                     | 新增門面模組與門面類別，總覽多依賴線              | Ⓓ          |
| `LinguaFlowService` 放哪裡                                  | S79「保存設定、單字庫與學習時間的本機服務」；C-DOM-01 | 自成 Level 3 本機服務模組：它是邊界類別，不是業務概念、資料、規則或抽象                    | 併入某個 Level 0 模組會違反 C-DOM-01              | Ⓓ          |
| `MachineTranslator`、`JapaneseTokenizer`、`Word` 放哪個部分 | S88、S89、S92                                         | 放在設定與語言：字幕、查詢解釋、單字庫共用，放在任一使用者的部分會讓部分之間多出依賴或循環 | 各自另成一個 Level 0 模組，設定檔與總覽多兩個模組 | Ⓓ          |

### 模組的結果

| 模組                                           | 類別                                                                                                                                                                                                                                                      |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Level 0 核心概念模組：設定與語言               | `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`                                                                                                                                                            |
| Level 0 核心概念模組：查詢解釋                 | `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay`                                                                                                                                             |
| Level 0 核心概念模組：單字庫                   | `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus`                                                            |
| Level 0 核心概念模組：學習時間                 | `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StatisticsPeriod`、`PeriodUnit`                                                                                                                                                 |
| Level 0 核心概念模組：插件的字幕與學習輔助     | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus` |
| Level 0 核心概念模組：插件與網站共用的解釋檢視 | `ExplanationView`、`Selection`、`PanelDisplay`                                                                                                                                                                                                            |
| Level 1 辭典插件                               | `EcdictDictionary`、`WiktionaryDictionary`                                                                                                                                                                                                                |
| Level 1 AI 解釋插件                            | `ClaudeAiService`                                                                                                                                                                                                                                         |
| Level 1 機器翻譯插件                           | `ChromeTranslator`                                                                                                                                                                                                                                        |
| Level 1 日文斷詞插件                           | `KuromojiTokenizer`                                                                                                                                                                                                                                       |
| Level 1 YouTube 讀取插件                       | `YouTube`                                                                                                                                                                                                                                                 |
| Level 3 插件畫面                               | `PluginUi`                                                                                                                                                                                                                                                |
| Level 3 網站畫面                               | `Website`                                                                                                                                                                                                                                                 |
| Level 3 本機服務                               | `LinguaFlowService`                                                                                                                                                                                                                                       |
| Client（模組外，相當於 Main）                  | 組裝：建立插件與應用模組的類別，交給需要它們的類別                                                                                                                                                                                                        |
