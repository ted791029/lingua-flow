# LinguaFlow 的 Ⓓ 架構紀錄

## 第 1 輪

- 看的是：v4 `ood-linguaflow-history/主圖/v4-C後-第2輪.puml`
- 比對：v1 `ood-linguaflow-history/主圖/v1-起點-第0輪.puml`（起點，plan 20261218-234241 Ⓓ 的結果）
- 更新的原因：需求新增 S131–S180（20261221-205519-shadowing-mode：跟讀模式、錄音與語音辨識、比對、跟讀句數），OOA 存了 v2、Ⓑ 存了 v3、Ⓒ 後半套用 C5 存了 v4
- 範圍：和 v1 相比新增的類別 `ShadowingStatus`、`Shadowing`、`ShadowingScreen`、`ShadowingButton`、`ShadowingSentence`、`AnswerComparison`、`ShadowingCounter`、`ShadowingResult`、`Microphone`、`BrowserMicrophone`、`Recording`、`SpeechRecognizer`、`WebSpeechRecognizer`、`ShadowingRecord`、`ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory`、`SelfCheckReason`；改過的類別 `Website`、`PluginUi`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`LanguagePreference`、`Language`、`JapaneseTokenizer`、`ExplanationView`、`Word`、`VocabularyCollector`、`StudyTimeHistory`、`StatisticsPeriod`、`LinguaFlowService`、`BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`SubtitleSentence`、`DisplaySentence`、`AudioTrack`；上一輪沒修好的類別：無
- 產生：`ood-linguaflow-history/局部圖/v4-D-第1輪/`（設定檔 `architecture.json`、模組總覽 `模組/總覽.mmd` 與 18 張模組圖）

### 變因表

| 類別 | 因什麼而變（出處） | ① 設計需求哪一項會增刪它或它的同類 | ② 核心裡誰認得它 | 變化方式 | 模組 |
|---|---|---|---|---|---|
| `Shadowing`、`ShadowingSentence`、`ShadowingButton`、`Recording`、`SelfCheckReason` | 跟讀的流程：逐句停下、按鈕與按鍵、合併、錄音、改成自己核對（S131–S147、S150–S155、S162–S176） | 無。S180 要求跟讀流程不修改 | 核心本身 | 不變 | Level 0 核心概念模組：跟讀 |
| `AnswerComparison`、`ShadowingResult` | 比對的規則與一次對答案的結果（S137、S148、S149、S169–S171、S178） | 無。S180 要求比對不修改 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingCounter` | 判定這一句要不要計入（S156、S157、S176） | 無。S180 要求跟讀句數不修改 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `SpeechRecognizer`、`Microphone`、`ShadowingScreen` | 語音辨識、麥克風與跟讀畫面的抽象（S144、S148、S151、R40、R41、C5） | 無。S180、S91 改變時抽象維持不變 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingRecord`、`ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` | 跟讀句數的紀錄、暫存與補送、期間內與總句數（S158–S161、S175、S179、R44、R45） | 無。S180 要求跟讀句數不修改 | `ShadowingCounter` 認得 `ShadowingRecord`、`ShadowingSink` | 不變 | Level 0 核心概念模組：跟讀句數 |
| `ShadowingStatus` | 跟讀是否作用中的抽象（S135、S140、S141、R43） | 無 | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`ExplanationView`、`VocabularyCollector` 認得 | 不變 | Level 0 核心概念模組：設定與語言 |
| `LanguagePreference`、`Language`、`Word`、`JapaneseTokenizer` | 多了跟讀的使用者：使用條件、比對與讀音（S132、S148、S149、R59），自己的規則沒有改變 | 無。S89 抽換時抽象維持不變 | 各部分都認得 | 不變 | Level 0 核心概念模組：設定與語言 |
| `VocabularyCollector` | 跟讀作用中不提供加入（S141、R43） | 無。S92 要求各部分獨立 | 核心本身 | 不變 | Level 0 核心概念模組：單字庫 |
| `StatisticsPeriod`、`StudyTimeHistory` | 期間回答某一天在不在裡面；學習時間的算法不變（S156、S160、R45） | 無。S92 要求各部分獨立 | `ShadowingHistory` 認得 `StatisticsPeriod` | 不變 | Level 0 核心概念模組：學習時間 |
| `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`SubtitleScreen` | 跟讀作用中時藏住字幕、滑鼠不讓影片繼續、停下的時間不計（S135、S140–S142、S156、R43、R50、R56） | 無。S90、S91 改變時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Playback`、`CaptionFeed`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`SubtitleSentence`、`DisplaySentence`、`AudioTrack` | 多了跟讀的使用者：使用條件、從句子開頭播放、組成跟讀句（S132、S133、S137、S154、R51） | 無。S90 改變時維持不修改 | `Shadowing`、`ShadowingSentence` 也認得 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ExplanationView` | 跟讀作用中不能開啟面板，開啟跟讀時被關閉（S141、R43） | 無。S91 改變呈現時維持不修改 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `WebSpeechRecognizer` | 語音辨識的服務（S148、S151、C5；邊界類別） | S180：語音辨識的服務要能抽換 | 無（`Shadowing` 只認得 `SpeechRecognizer`） | 可增可刪 | Level 1 語音辨識插件 |
| `PluginUi` | 插件的畫面，加上跟讀開關、整排按鈕、結果與計時（S131、S136、S145、S147、R41；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得畫面抽象與 `ShadowingScreen`） | 可增可刪 | Level 3 插件畫面 |
| `Website` | 網站的頁面，首頁加上跟讀句數與總跟讀句數（S160、S161；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得 `PanelDisplay`、`ExplanationDisplay`） | 可增可刪 | Level 3 網站畫面 |
| `LinguaFlowService` | 本機服務，加上保存跟讀句數（S159、R44、R57；邊界類別） | S92、C-DOM-01：它依賴設定、單字庫、學習時間、跟讀句數四個部分，放進任一部分都會讓部分之間耦合 | 無（只認得 `StudyTimeStore`、`ServiceStatus`、`ShadowingStore`） | 不變 | Level 3 本機服務 |
| `BrowserMicrophone` | 使用者電腦的麥克風與瀏覽器的權限（S144、S151、S173、R40；邊界類別） | C-DOM-01：邊界類別不留在 Level 0；S180 只說語音辨識的服務會抽換，沒有點名麥克風 | 無（`Shadowing` 只認得 `Microphone`） | 不變 | Level 3 麥克風 |
| `Settings`、`MachineTranslator`、`Script` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：查詢解釋 |
| `VocabularyBook`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`PeriodUnit` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `CaptionSegment`、`CaptionSourceType`、`MarkScreen`、`ServiceStatus`、`WordTiming`、`ExplanationContext` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Selection`、`PanelDisplay`、`PointerPosition` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | S86：抽換或增加辭典來源 | — | 可增可刪 | Level 1 辭典插件 |
| `ClaudeAiService` | 沿用起點 | S87：抽換 AI 供應商 | — | 可增可刪 | Level 1 AI 解釋插件 |
| `ChromeTranslator` | 沿用起點 | S88：抽換翻譯服務 | — | 可增可刪 | Level 1 機器翻譯插件 |
| `KuromojiTokenizer` | 沿用起點 | S89：抽換斷詞工具 | — | 可增可刪 | Level 1 日文斷詞插件 |
| `YouTube` | 沿用起點 | S90：讀取方式隨 YouTube 改版而改變 | — | 可增可刪 | Level 1 YouTube 讀取插件 |

### 移除判斷點

| 刪除（需求會刪的類別） | 其他要改的程式碼 | 結果 |
|---|---|---|
| `WebSpeechRecognizer` | 沒有。`Shadowing` 只認得 `SpeechRecognizer`，比對、計入與跟讀句數只拿 `Recording` 聽到的文字 | 通過 |
| `PluginUi` | 沒有。`Shadowing` 只認得 `ShadowingScreen`（R41），其他核心類別只認得畫面抽象 | 通過 |
| `Website` | 沒有。核心只認得 `PanelDisplay`、`ExplanationDisplay`；跟讀句數由 `Website` 自己讀 `ShadowingHistory` | 通過 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | 通過 |
| `ClaudeAiService` | 沿用起點 | 通過 |
| `ChromeTranslator` | 沿用起點 | 通過 |
| `KuromojiTokenizer` | 沿用起點 | 通過 |
| `YouTube` | 沿用起點 | 通過 |

### 插件之間的依賴

| 插件之間的依賴 | 被依賴的類別穩定嗎？ | 方向 | 結果 |
|---|---|---|---|

### 單向依賴

- Level 0 沒有依賴任何插件或應用模組：語音辨識、麥克風、跟讀畫面與跟讀句數的保存都只認得抽象（R40、R41、R44）。
- 主體之間：跟讀指向設定與語言、插件的字幕與學習輔助、解釋檢視、跟讀句數；跟讀句數指向設定與語言、學習時間；字幕、解釋檢視、單字庫只認得設定與語言裡的 `ShadowingStatus`，沒有任何一個部分指回跟讀；其他方向和起點相同，沒有循環。
- 插件之間沒有依賴。

### 方針模擬

| 設計需求 | 主體 | 模組 | 新增或刪除的類別 | 要改的既有類別 |
|---|---|---|---|---|
| S180 語音辨識的服務抽換 | 跟讀流程、比對、跟讀句數 | Level 0 核心概念模組：跟讀 | 在語音辨識插件新增或刪除 `SpeechRecognizer` 的實作 | 沒有。Client 改組裝 |
| S89 日文斷詞工具抽換 | 點選單位、標色比對、讀音 | Level 0 核心概念模組：設定與語言 | 新增 `JapaneseTokenizer` 的實作；`AnswerComparison` 也由外部給定（R59） | 沒有。Client 改組裝 |
| S90 YouTube 讀取方式改變 | 字幕、滑鼠暫停、計時判定與跟讀 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `Playback`、`CaptionFeed` 的實作，包含跟讀用到的 `playFrom`、`currentTime` | 沒有。Client 改組裝 |
| S91 呈現與操作方式改變 | 各部分的業務規則 | Level 0 核心概念模組：跟讀 | 抽換 `PluginUi`、`Website`，新的畫面另外實作 `ShadowingScreen` | 沒有。業務類別只認得畫面抽象 |
| S92 各部分獨立 | 六個部分 | Level 0 核心概念模組：設定與語言 | 滿足它的關係：六個部分仍各是一個 Level 0，跟讀與跟讀句數另成兩個 Level 0，依賴由新的部分指向原本的部分 | 沒有 |
| S86 辭典的來源抽換或增加 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S87 AI 供應商抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S88 機器翻譯服務抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `Shadowing` → `BilingualSubtitle`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`AudioTrack`、`DisplaySentence`；`ShadowingSentence`、`ShadowingResult` → `DisplaySentence`、`SubtitleSentence`（跟讀依賴字幕部分的具體類別） | 跟讀以顯示句與字幕句為內容；方向單一，字幕不認得跟讀；前提是這些類別只修改內部規則、公開操作不變。這是依原則的推論，不是查到的原文 |
| `Shadowing` → `ExplanationView` | 開啟跟讀時要關閉面板（S141）；反方向經過 `ShadowingStatus`；前提是 `isOpen`、`close` 不變。這是依原則的推論，不是查到的原文 |
| `ShadowingCounter` → `ShadowingRecord` | 計入時建立一筆紀錄（S156、S159），和 `StudyTimer` → `StudyTimeRecord` 相同；方向單一 |
| `ShadowingHistory` → `StatisticsPeriod`（跟讀句數指向學習時間） | 首頁的跟讀句數隨查看的期間改變（S160），期間只有一份；學習時間不認得跟讀句數 |
| `LinguaFlowService` → `Settings`、`VocabularyBook`、`StudyTimeRecord`、`ShadowingRecord` | 本機服務保存四個部分的資料（S26、S79、S159），由應用模組指向核心 |
| `PluginUi`、`Website` 直接依賴核心的具體類別（這次多了 `Shadowing`、`ShadowingHistory` 等） | 應用模組指向核心；核心不認得它們 |
| `ExplanationQuery`、`AiService`、`ClaudeAiService` → `ExplanationContext` | 沿用起點 |
| 解釋檢視依賴具體類別：`ExplanationView` → `ExplanationQuery`、`DictionaryExplanation`、`AiExplanation`、`DisplaySentence`，`Selection` → `DisplaySentence` | 方向單一，這次沒有多出依賴的具體類別；前提是這些類別只修改內部規則、公開操作不變。這是依原則的推論，不是查到的原文 |
| `StudyTimer` → `StudyTimeRecord`（插件的字幕與學習輔助指向學習時間） | 方向單一；跟讀停下的時間不計入，暫記的規則不變（S156） |
| 多個部分直接用 `Language`、`Word` | 這次多了跟讀與跟讀句數兩個使用者；兩個類別只有語言比對與點選單位的規則，由設定與語言提供 |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 跟讀流程與比對要不要各自成一個 Level 0 | S180「抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則」 | 放在同一個模組：`Shadowing` 要叫 `AnswerComparison` 比對，`AnswerComparison` 又要讀 `ShadowingSentence` 的原文，分開會形成循環；兩者都不認得辨識服務，S180 仍然滿足 | 另成「比對」模組，`AnswerComparison` 改收詞的清單，不再認得 `ShadowingSentence` | Ⓑ |
| 跟讀句數要不要和跟讀分開 | S180「跟讀句數」、S179「與學習時間分開保存」 | 分開：紀錄、補送與統計由網站和本機服務使用，和跟讀的流程不是同一個變化 | 併進跟讀，網站與本機服務改為依賴跟讀模組 | Ⓓ |
| `ShadowingCounter` 放跟讀還是跟讀句數 | S156、S157 | 放在跟讀：判定要讀 `ShadowingSentence` 與 `Recording`，放進跟讀句數會和跟讀互相依賴；和計時判定 `StudyTimer` 放在字幕部分的做法相同 | 放進跟讀句數，兩個模組形成循環，要再抽出一層抽象 | Ⓓ |
| `ShadowingStatus` 放哪裡 | S135、S140、S141 | 放在設定與語言：字幕、解釋檢視與單字庫都要問，放在跟讀會讓這三個部分指回跟讀、形成循環 | 另成一個只有這個抽象的 Level 0 模組，設定檔與總覽多一個模組 | Ⓓ |
| `BrowserMicrophone` 放哪裡 | S144、S151；C-DOM-01 | 自成 Level 3 麥克風模組：它是邊界類別，不能留在 Level 0；S180 只說辨識服務會抽換，沒有說麥克風，所以不放進語音辨識插件 | 併進語音辨識插件，抽換辨識服務時麥克風的權限也要重寫 | Ⓓ |
| 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |

### 模組的結果

| 模組 | 類別 |
|---|---|
| Level 0 核心概念模組：設定與語言 | `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script`、`ShadowingStatus` |
| Level 0 核心概念模組：查詢解釋 | `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` |
| Level 0 核心概念模組：單字庫 | `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` |
| Level 0 核心概念模組：學習時間 | `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` |
| Level 0 核心概念模組：插件的字幕與學習輔助 | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext` |
| Level 0 核心概念模組：插件與網站共用的解釋檢視 | `ExplanationView`、`Selection`、`PanelDisplay`、`PointerPosition` |
| Level 0 核心概念模組：跟讀 | `Shadowing`、`ShadowingSentence`、`ShadowingResult`、`ShadowingButton`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SelfCheckReason`、`SpeechRecognizer`、`Microphone`、`ShadowingScreen` |
| Level 0 核心概念模組：跟讀句數 | `ShadowingRecord`、`ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` |
| Level 1 辭典插件 | `EcdictDictionary`、`WiktionaryDictionary` |
| Level 1 AI 解釋插件 | `ClaudeAiService` |
| Level 1 機器翻譯插件 | `ChromeTranslator` |
| Level 1 日文斷詞插件 | `KuromojiTokenizer` |
| Level 1 YouTube 讀取插件 | `YouTube` |
| Level 1 語音辨識插件 | `WebSpeechRecognizer` |
| Level 3 插件畫面 | `PluginUi` |
| Level 3 網站畫面 | `Website` |
| Level 3 本機服務 | `LinguaFlowService` |
| Level 3 麥克風 | `BrowserMicrophone` |
| Client（模組外，相當於 Main） | 組裝：建立插件與應用模組的類別，交給需要它們的類別；辭典匯入指令也是進入點，呼叫 `Dictionary.import` |

## 第 2 輪

- 看的是：v5 `ood-linguaflow-history/主圖/v5-修-第1輪.puml`
- 比對：v4 `ood-linguaflow-history/主圖/v4-C後-第2輪.puml`（Ⓓ 第 1 輪看的那一版）
- 更新的原因：憲法核對發現 Level 0 的跟讀留有按鍵、按鈕文字等呈現與操作方式（C-DOM-01、C-DREQ-01-6 即 S91），直接修 R60–R63 存了 v5
- 範圍：和 v4 相比新增的類別 `ShadowingAction`、`RecordingStatus`、`ShadowingCondition`、`TranslationStatus`；改過的類別 `PluginUi`、`BilingualSubtitle`、`Shadowing`、`ShadowingScreen`、`ShadowingButton`、`ShadowingSentence`、`ShadowingRecord`、`SelfCheckReason`；上一輪沒修好的類別：無
- 產生：`ood-linguaflow-history/局部圖/v5-D-第2輪/`（設定檔 `architecture.json`、模組總覽 `模組/總覽.mmd` 與 18 張模組圖）

### 變因表

| 類別 | 因什麼而變（出處） | ① 設計需求哪一項會增刪它或它的同類 | ② 核心裡誰認得它 | 變化方式 | 模組 |
|---|---|---|---|---|---|
| `Shadowing`、`ShadowingSentence`、`SelfCheckReason` | 跟讀的流程：逐句停下、目前可以做的操作、合併、錄音、改成自己核對（S131–S147、S150–S155、S162–S176、R60） | 無。S180、S91 改變時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingAction`、`RecordingStatus` | 影片因跟讀而停下時可以做的操作與錄音的狀態（S137–S139、S145、S152、R60） | 無。S91 改變呈現時維持不修改 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingCondition` | 跟讀的使用條件（S132、S143、R61） | 無。S91 改變呈現時維持不修改 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingScreen` | 跟讀畫面的抽象，只傳達狀態，不寫文字與位置（R41、R60–R63） | 無。S91 改變時抽象維持不變 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingRecord` | 計入跟讀句數的一句（S156、S158、S179） | 無。S180 要求跟讀句數不修改 | `ShadowingCounter` 認得 | 不變 | Level 0 核心概念模組：跟讀句數 |
| `BilingualSubtitle`、`TranslationStatus` | 字幕的顯示與字幕句的翻譯狀態（S135、S142、S165、S166、R50、R62） | 無。S88、S90、S91 改變時維持不修改 | `Shadowing` 認得 `BilingualSubtitle` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `PluginUi` | 插件的畫面，加上跟讀的按鍵、按鈕的文字與順序、說明文字、位置與格式（S131、S136–S139、S145、S147、S151、S152、R60–R63；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得畫面抽象與 `ShadowingScreen`） | 可增可刪 | Level 3 插件畫面 |
| `ShadowingButton` | 整排按鈕的一個：文字、按鍵與能不能按（S139、S145、S152、R52、R60） | S91：呈現與操作方式會改變 | 無（只有 `PluginUi` 認得） | 可增可刪 | Level 3 插件畫面 |
| `ShadowingResult`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SpeechRecognizer`、`Microphone` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：跟讀句數 |
| `ShadowingStatus`、`LanguagePreference`、`Language`、`Word`、`JapaneseTokenizer` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `VocabularyCollector` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StatisticsPeriod`、`StudyTimeHistory` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `HoverPause`、`VocabularyMarker`、`StudyTimer`、`SubtitleScreen` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Playback`、`CaptionFeed`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`SubtitleSentence`、`DisplaySentence`、`AudioTrack` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ExplanationView` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `WebSpeechRecognizer` | 沿用第 1 輪 | S180：語音辨識的服務要能抽換 | — | 可增可刪 | Level 1 語音辨識插件 |
| `Website` | 沿用第 1 輪 | S91：呈現與操作方式會改變 | — | 可增可刪 | Level 3 網站畫面 |
| `LinguaFlowService` | 沿用第 1 輪 | S92、C-DOM-01 | — | 不變 | Level 3 本機服務 |
| `BrowserMicrophone` | 沿用第 1 輪 | C-DOM-01：邊界類別不留在 Level 0；S180 沒有點名麥克風 | — | 不變 | Level 3 麥克風 |
| `Settings`、`MachineTranslator`、`Script` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：查詢解釋 |
| `VocabularyBook`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`PeriodUnit` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `CaptionSegment`、`CaptionSourceType`、`MarkScreen`、`ServiceStatus`、`WordTiming`、`ExplanationContext` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Selection`、`PanelDisplay`、`PointerPosition` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | S86：抽換或增加辭典來源 | — | 可增可刪 | Level 1 辭典插件 |
| `ClaudeAiService` | 沿用起點 | S87：抽換 AI 供應商 | — | 可增可刪 | Level 1 AI 解釋插件 |
| `ChromeTranslator` | 沿用起點 | S88：抽換翻譯服務 | — | 可增可刪 | Level 1 機器翻譯插件 |
| `KuromojiTokenizer` | 沿用起點 | S89：抽換斷詞工具 | — | 可增可刪 | Level 1 日文斷詞插件 |
| `YouTube` | 沿用起點 | S90：讀取方式隨 YouTube 改版而改變 | — | 可增可刪 | Level 1 YouTube 讀取插件 |

### 移除判斷點

| 刪除（需求會刪的類別） | 其他要改的程式碼 | 結果 |
|---|---|---|
| `PluginUi`、`ShadowingButton` | 沒有。`Shadowing` 只認得 `ShadowingScreen`、`ShadowingAction` 與 `RecordingStatus`，不認得按鈕、按鍵與文字（R60–R63） | 通過 |
| `WebSpeechRecognizer` | 沿用第 1 輪 | 通過 |
| `Website` | 沿用第 1 輪 | 通過 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | 通過 |
| `ClaudeAiService` | 沿用起點 | 通過 |
| `ChromeTranslator` | 沿用起點 | 通過 |
| `KuromojiTokenizer` | 沿用起點 | 通過 |
| `YouTube` | 沿用起點 | 通過 |

### 插件之間的依賴

| 插件之間的依賴 | 被依賴的類別穩定嗎？ | 方向 | 結果 |
|---|---|---|---|

### 單向依賴

- Level 0 沒有依賴任何插件或應用模組；`ShadowingButton` 移到插件畫面後，由插件畫面指向跟讀的 `ShadowingAction`、`RecordingStatus`、`ShadowingCondition` 與字幕的 `TranslationStatus`（R60–R62）。
- 主體之間的方向和第 1 輪相同，沒有任何一個部分指回跟讀，沒有循環。
- 插件之間沒有依賴。

### 方針模擬

| 設計需求 | 主體 | 模組 | 新增或刪除的類別 | 要改的既有類別 |
|---|---|---|---|---|
| S91 呈現與操作方式改變 | 各部分的業務規則 | Level 0 核心概念模組：跟讀 | 換按鍵、改按鈕文字或順序、改說明文字、錄音時間的位置或格式，只改插件畫面的 `PluginUi`、`ShadowingButton`；換成新的畫面時另外實作 `ShadowingScreen` | 沒有。`Shadowing` 只回答可以做的操作與狀態 |
| S180 語音辨識的服務抽換 | 跟讀流程、比對、跟讀句數 | Level 0 核心概念模組：跟讀 | 在語音辨識插件新增或刪除 `SpeechRecognizer` 的實作 | 沒有。Client 改組裝 |
| S88 機器翻譯服務抽換 | 字幕、查詢解釋 | Level 0 核心概念模組：設定與語言 | 新增 `MachineTranslator` 的實作；`TranslationStatus` 不隨服務改變 | 沒有。Client 改組裝 |
| S90 YouTube 讀取方式改變 | 字幕、滑鼠暫停、計時判定與跟讀 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `Playback`、`CaptionFeed` 的實作，包含跟讀用到的 `playFrom`、`currentTime` | 沒有。Client 改組裝 |
| S92 各部分獨立 | 六個部分 | Level 0 核心概念模組：設定與語言 | 滿足它的關係：六個部分仍各是一個 Level 0，依賴由跟讀與跟讀句數指向原本的部分 | 沒有 |
| S89 日文斷詞工具抽換 | 沿用第 1 輪 | 沿用第 1 輪 | 沿用第 1 輪 | 沒有 |
| S86 辭典的來源抽換或增加 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S87 AI 供應商抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `Shadowing` → `BilingualSubtitle`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`AudioTrack`、`DisplaySentence`；`ShadowingSentence`、`ShadowingResult` → `DisplaySentence`、`SubtitleSentence`（跟讀依賴字幕部分的具體類別） | 跟讀以顯示句與字幕句為內容；方向單一，字幕不認得跟讀；前提是這些類別只修改內部規則、公開操作不變。這是依原則的推論，不是查到的原文 |
| `Shadowing` → `ExplanationView` | 開啟跟讀時要關閉面板（S141）；反方向經過 `ShadowingStatus`；前提是 `isOpen`、`close` 不變。這是依原則的推論，不是查到的原文 |
| `ShadowingCounter` → `ShadowingRecord` | 計入時建立一筆紀錄（S156、S159），和 `StudyTimer` → `StudyTimeRecord` 相同；方向單一 |
| `ShadowingHistory` → `StatisticsPeriod`（跟讀句數指向學習時間） | 沿用第 1 輪 |
| `LinguaFlowService` → `Settings`、`VocabularyBook`、`StudyTimeRecord`、`ShadowingRecord` | 本機服務保存四個部分的資料（S26、S79、S159），由應用模組指向核心 |
| `PluginUi`、`Website` 直接依賴核心的具體類別與列舉（這次多了 `ShadowingAction`、`RecordingStatus`、`ShadowingCondition`、`TranslationStatus`） | 應用模組指向核心；核心不認得它們；跟讀多一種操作時，畫面本來就要多一個按鈕 |
| `ExplanationQuery`、`AiService`、`ClaudeAiService` → `ExplanationContext` | 沿用起點 |
| 解釋檢視依賴具體類別：`ExplanationView` → `ExplanationQuery`、`DictionaryExplanation`、`AiExplanation`、`DisplaySentence`，`Selection` → `DisplaySentence` | 沿用第 1 輪 |
| `StudyTimer` → `StudyTimeRecord`（插件的字幕與學習輔助指向學習時間） | 沿用第 1 輪 |
| 多個部分直接用 `Language`、`Word` | 沿用第 1 輪 |
| `BilingualSubtitle` 決定平常字幕的提示文字，交給既有的 `SubtitleScreen.showNotice`；`PluginUi.showTranslationStatus` 另有一份相同的文字（Q6） | 平常字幕的提示是前兩個 plan 已有的設計，這次不動；跟讀的部分已改成 `TranslationStatus`（R62），平常字幕之後也能改用同一個列舉 |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 跟讀流程與比對要不要各自成一個 Level 0 | S180「抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則」 | 放在同一個模組：`Shadowing` 要叫 `AnswerComparison` 比對，`AnswerComparison` 又要讀 `ShadowingSentence` 的原文，分開會形成循環；兩者都不認得辨識服務，S180 仍然滿足 | 另成「比對」模組，`AnswerComparison` 改收詞的清單，不再認得 `ShadowingSentence` | Ⓑ |
| 跟讀句數要不要和跟讀分開 | S180「跟讀句數」、S179「與學習時間分開保存」 | 分開：紀錄、補送與統計由網站和本機服務使用，和跟讀的流程不是同一個變化 | 併進跟讀，網站與本機服務改為依賴跟讀模組 | Ⓓ |
| `ShadowingCounter` 放跟讀還是跟讀句數 | S156、S157 | 放在跟讀：判定要讀 `ShadowingSentence` 與 `Recording`，放進跟讀句數會和跟讀互相依賴；和計時判定 `StudyTimer` 放在字幕部分的做法相同 | 放進跟讀句數，兩個模組形成循環，要再抽出一層抽象 | Ⓓ |
| `ShadowingStatus` 放哪裡 | S135、S140、S141 | 放在設定與語言：字幕、解釋檢視與單字庫都要問，放在跟讀會讓這三個部分指回跟讀、形成循環 | 另成一個只有這個抽象的 Level 0 模組，設定檔與總覽多一個模組 | Ⓓ |
| `BrowserMicrophone` 放哪裡 | S144、S151；C-DOM-01 | 自成 Level 3 麥克風模組：它是邊界類別，不能留在 Level 0；S180 只說辨識服務會抽換，沒有說麥克風，所以不放進語音辨識插件 | 併進語音辨識插件，抽換辨識服務時麥克風的權限也要重寫 | Ⓓ |
| 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| 跟讀的操作怎麼交給畫面 | S139、S145、S152、S91 | 以列舉 `ShadowingAction` 回答目前可以做的操作，錄音的狀態另用 `RecordingStatus`：畫面自己決定五個按鈕、文字與按鍵，錄音的開始與停止要不要是同一個按鈕也由畫面決定 | 每個操作各一個能不能執行的查詢，`Shadowing` 多六個查詢，畫面逐一詢問 | Ⓑ |
| `ShadowingButton` 放哪裡 | S145、S152；C-DOM-01 | 放在 Level 3 插件畫面：文字、按鍵與順序只屬於呈現與操作方式，網站沒有跟讀 | 併進 `PluginUi`，少一個類別，五個按鈕的資料散在畫面的操作裡 | Ⓓ |

### 模組的結果

| 模組 | 類別 |
|---|---|
| Level 0 核心概念模組：設定與語言 | `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script`、`ShadowingStatus` |
| Level 0 核心概念模組：查詢解釋 | `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` |
| Level 0 核心概念模組：單字庫 | `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` |
| Level 0 核心概念模組：學習時間 | `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` |
| Level 0 核心概念模組：插件的字幕與學習輔助 | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext`、`TranslationStatus` |
| Level 0 核心概念模組：插件與網站共用的解釋檢視 | `ExplanationView`、`Selection`、`PanelDisplay`、`PointerPosition` |
| Level 0 核心概念模組：跟讀 | `Shadowing`、`ShadowingSentence`、`ShadowingResult`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SelfCheckReason`、`SpeechRecognizer`、`Microphone`、`ShadowingScreen`、`ShadowingAction`、`RecordingStatus`、`ShadowingCondition` |
| Level 0 核心概念模組：跟讀句數 | `ShadowingRecord`、`ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` |
| Level 1 辭典插件 | `EcdictDictionary`、`WiktionaryDictionary` |
| Level 1 AI 解釋插件 | `ClaudeAiService` |
| Level 1 機器翻譯插件 | `ChromeTranslator` |
| Level 1 日文斷詞插件 | `KuromojiTokenizer` |
| Level 1 YouTube 讀取插件 | `YouTube` |
| Level 1 語音辨識插件 | `WebSpeechRecognizer` |
| Level 3 插件畫面 | `PluginUi`、`ShadowingButton` |
| Level 3 網站畫面 | `Website` |
| Level 3 本機服務 | `LinguaFlowService` |
| Level 3 麥克風 | `BrowserMicrophone` |
| Client（模組外，相當於 Main） | 組裝：建立插件與應用模組的類別，交給需要它們的類別；辭典匯入指令也是進入點，呼叫 `Dictionary.import` |

## 第 3 輪

- 看的是：v6 `ood-linguaflow-history/主圖/v6-修-第2輪.puml`
- 比對：v5 `ood-linguaflow-history/主圖/v5-修-第1輪.puml`（Ⓓ 第 2 輪看的那一版）
- 更新的原因：使用者決定按「下一句」遇到沒有對白的字幕時播過去，直接修 R64 存了 v6（只改 `Shadowing.goToNext`、`Shadowing.userPlayed` 的附註）
- 範圍：和 v5 相比沒有新增或刪除的類別、成員與線；改過的類別 `Shadowing`（只改附註）；上一輪沒修好的類別：無
- 產生：`ood-linguaflow-history/局部圖/v6-D-第3輪/`（設定檔 `architecture.json`、模組總覽 `模組/總覽.mmd` 與 18 張模組圖；和第 2 輪相同）

### 變因表

| 類別 | 因什麼而變（出處） | ① 設計需求哪一項會增刪它或它的同類 | ② 核心裡誰認得它 | 變化方式 | 模組 |
|---|---|---|---|---|---|
| `Shadowing`、`ShadowingSentence`、`SelfCheckReason` | 跟讀的流程：逐句停下、到下一句時從停下處接著播放、目前可以做的操作、合併、錄音、改成自己核對（S131–S147、S150–S155、S162–S176、R60、R64） | 無。S180、S91 改變時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingAction`、`RecordingStatus` | 影片因跟讀而停下時可以做的操作與錄音的狀態（S137–S139、S145、S152、R60） | 無。S91 改變呈現時維持不修改 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingCondition` | 跟讀的使用條件（S132、S143、R61） | 無。S91 改變呈現時維持不修改 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingScreen` | 跟讀畫面的抽象，只傳達狀態，不寫文字與位置（R41、R60–R63） | 無。S91 改變時抽象維持不變 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingRecord` | 計入跟讀句數的一句（S156、S158、S179） | 無。S180 要求跟讀句數不修改 | `ShadowingCounter` 認得 | 不變 | Level 0 核心概念模組：跟讀句數 |
| `BilingualSubtitle`、`TranslationStatus` | 字幕的顯示與字幕句的翻譯狀態（S135、S142、S165、S166、R50、R62） | 無。S88、S90、S91 改變時維持不修改 | `Shadowing` 認得 `BilingualSubtitle` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `PluginUi` | 插件的畫面，加上跟讀的按鍵、按鈕的文字與順序、說明文字、位置與格式（S131、S136–S139、S145、S147、S151、S152、R60–R63；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得畫面抽象與 `ShadowingScreen`） | 可增可刪 | Level 3 插件畫面 |
| `ShadowingButton` | 整排按鈕的一個：文字、按鍵與能不能按（S139、S145、S152、R52、R60） | S91：呈現與操作方式會改變 | 無（只有 `PluginUi` 認得） | 可增可刪 | Level 3 插件畫面 |
| `ShadowingResult`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SpeechRecognizer`、`Microphone` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：跟讀句數 |
| `ShadowingStatus`、`LanguagePreference`、`Language`、`Word`、`JapaneseTokenizer` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `VocabularyCollector` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StatisticsPeriod`、`StudyTimeHistory` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `HoverPause`、`VocabularyMarker`、`StudyTimer`、`SubtitleScreen` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Playback`、`CaptionFeed`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`SubtitleSentence`、`DisplaySentence`、`AudioTrack` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ExplanationView` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `WebSpeechRecognizer` | 沿用第 1 輪 | S180：語音辨識的服務要能抽換 | — | 可增可刪 | Level 1 語音辨識插件 |
| `Website` | 沿用第 1 輪 | S91：呈現與操作方式會改變 | — | 可增可刪 | Level 3 網站畫面 |
| `LinguaFlowService` | 沿用第 1 輪 | S92、C-DOM-01 | — | 不變 | Level 3 本機服務 |
| `BrowserMicrophone` | 沿用第 1 輪 | C-DOM-01：邊界類別不留在 Level 0；S180 沒有點名麥克風 | — | 不變 | Level 3 麥克風 |
| `Settings`、`MachineTranslator`、`Script` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：查詢解釋 |
| `VocabularyBook`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`PeriodUnit` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `CaptionSegment`、`CaptionSourceType`、`MarkScreen`、`ServiceStatus`、`WordTiming`、`ExplanationContext` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Selection`、`PanelDisplay`、`PointerPosition` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | S86：抽換或增加辭典來源 | — | 可增可刪 | Level 1 辭典插件 |
| `ClaudeAiService` | 沿用起點 | S87：抽換 AI 供應商 | — | 可增可刪 | Level 1 AI 解釋插件 |
| `ChromeTranslator` | 沿用起點 | S88：抽換翻譯服務 | — | 可增可刪 | Level 1 機器翻譯插件 |
| `KuromojiTokenizer` | 沿用起點 | S89：抽換斷詞工具 | — | 可增可刪 | Level 1 日文斷詞插件 |
| `YouTube` | 沿用起點 | S90：讀取方式隨 YouTube 改版而改變 | — | 可增可刪 | Level 1 YouTube 讀取插件 |

### 移除判斷點

| 刪除（需求會刪的類別） | 其他要改的程式碼 | 結果 |
|---|---|---|
| `PluginUi`、`ShadowingButton` | 沒有。`Shadowing` 只認得 `ShadowingScreen`、`ShadowingAction` 與 `RecordingStatus`，不認得按鈕、按鍵與文字（R60–R63） | 通過 |
| `WebSpeechRecognizer` | 沿用第 1 輪 | 通過 |
| `Website` | 沿用第 1 輪 | 通過 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | 通過 |
| `ClaudeAiService` | 沿用起點 | 通過 |
| `ChromeTranslator` | 沿用起點 | 通過 |
| `KuromojiTokenizer` | 沿用起點 | 通過 |
| `YouTube` | 沿用起點 | 通過 |

### 插件之間的依賴

| 插件之間的依賴 | 被依賴的類別穩定嗎？ | 方向 | 結果 |
|---|---|---|---|

### 單向依賴

- 和第 2 輪相同：R64 只改附註，`goToNext` 改用既有的 `Playback.resume`，`Shadowing ..> Playback` 本來就有，沒有新增依賴。
- Level 0 沒有依賴任何插件或應用模組，沒有循環，插件之間沒有依賴。

### 方針模擬

| 設計需求 | 主體 | 模組 | 新增或刪除的類別 | 要改的既有類別 |
|---|---|---|---|---|
| S91 呈現與操作方式改變 | 各部分的業務規則 | Level 0 核心概念模組：跟讀 | 換按鍵、改按鈕文字或順序、改說明文字、錄音時間的位置或格式，只改插件畫面的 `PluginUi`、`ShadowingButton`；換成新的畫面時另外實作 `ShadowingScreen` | 沒有。`Shadowing` 只回答可以做的操作與狀態 |
| S180 語音辨識的服務抽換 | 跟讀流程、比對、跟讀句數 | Level 0 核心概念模組：跟讀 | 在語音辨識插件新增或刪除 `SpeechRecognizer` 的實作 | 沒有。Client 改組裝 |
| S88 機器翻譯服務抽換 | 字幕、查詢解釋 | Level 0 核心概念模組：設定與語言 | 新增 `MachineTranslator` 的實作；`TranslationStatus` 不隨服務改變 | 沒有。Client 改組裝 |
| S90 YouTube 讀取方式改變 | 字幕、滑鼠暫停、計時判定與跟讀 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `Playback`、`CaptionFeed` 的實作，包含跟讀用到的 `playFrom`、`currentTime` | 沒有。Client 改組裝 |
| S92 各部分獨立 | 六個部分 | Level 0 核心概念模組：設定與語言 | 滿足它的關係：六個部分仍各是一個 Level 0，依賴由跟讀與跟讀句數指向原本的部分 | 沒有 |
| S89 日文斷詞工具抽換 | 沿用第 1 輪 | 沿用第 1 輪 | 沿用第 1 輪 | 沒有 |
| S86 辭典的來源抽換或增加 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S87 AI 供應商抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `Shadowing` → `BilingualSubtitle`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`AudioTrack`、`DisplaySentence`；`ShadowingSentence`、`ShadowingResult` → `DisplaySentence`、`SubtitleSentence`（跟讀依賴字幕部分的具體類別） | 跟讀以顯示句與字幕句為內容；方向單一，字幕不認得跟讀；前提是這些類別只修改內部規則、公開操作不變。這是依原則的推論，不是查到的原文 |
| `Shadowing` → `ExplanationView` | 開啟跟讀時要關閉面板（S141）；反方向經過 `ShadowingStatus`；前提是 `isOpen`、`close` 不變。這是依原則的推論，不是查到的原文 |
| `ShadowingCounter` → `ShadowingRecord` | 計入時建立一筆紀錄（S156、S159），和 `StudyTimer` → `StudyTimeRecord` 相同；方向單一 |
| `ShadowingHistory` → `StatisticsPeriod`（跟讀句數指向學習時間） | 沿用第 1 輪 |
| `LinguaFlowService` → `Settings`、`VocabularyBook`、`StudyTimeRecord`、`ShadowingRecord` | 本機服務保存四個部分的資料（S26、S79、S159），由應用模組指向核心 |
| `PluginUi`、`Website` 直接依賴核心的具體類別與列舉（這次多了 `ShadowingAction`、`RecordingStatus`、`ShadowingCondition`、`TranslationStatus`） | 應用模組指向核心；核心不認得它們；跟讀多一種操作時，畫面本來就要多一個按鈕 |
| `ExplanationQuery`、`AiService`、`ClaudeAiService` → `ExplanationContext` | 沿用起點 |
| 解釋檢視依賴具體類別：`ExplanationView` → `ExplanationQuery`、`DictionaryExplanation`、`AiExplanation`、`DisplaySentence`，`Selection` → `DisplaySentence` | 沿用第 1 輪 |
| `StudyTimer` → `StudyTimeRecord`（插件的字幕與學習輔助指向學習時間） | 沿用第 1 輪 |
| 多個部分直接用 `Language`、`Word` | 沿用第 1 輪 |
| `BilingualSubtitle` 決定平常字幕的提示文字，交給既有的 `SubtitleScreen.showNotice`；`PluginUi.showTranslationStatus` 另有一份相同的文字（Q6） | 平常字幕的提示是前兩個 plan 已有的設計，這次不動；跟讀的部分已改成 `TranslationStatus`（R62），平常字幕之後也能改用同一個列舉 |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 跟讀流程與比對要不要各自成一個 Level 0 | S180「抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則」 | 放在同一個模組：`Shadowing` 要叫 `AnswerComparison` 比對，`AnswerComparison` 又要讀 `ShadowingSentence` 的原文，分開會形成循環；兩者都不認得辨識服務，S180 仍然滿足 | 另成「比對」模組，`AnswerComparison` 改收詞的清單，不再認得 `ShadowingSentence` | Ⓑ |
| 跟讀句數要不要和跟讀分開 | S180「跟讀句數」、S179「與學習時間分開保存」 | 分開：紀錄、補送與統計由網站和本機服務使用，和跟讀的流程不是同一個變化 | 併進跟讀，網站與本機服務改為依賴跟讀模組 | Ⓓ |
| `ShadowingCounter` 放跟讀還是跟讀句數 | S156、S157 | 放在跟讀：判定要讀 `ShadowingSentence` 與 `Recording`，放進跟讀句數會和跟讀互相依賴；和計時判定 `StudyTimer` 放在字幕部分的做法相同 | 放進跟讀句數，兩個模組形成循環，要再抽出一層抽象 | Ⓓ |
| `ShadowingStatus` 放哪裡 | S135、S140、S141 | 放在設定與語言：字幕、解釋檢視與單字庫都要問，放在跟讀會讓這三個部分指回跟讀、形成循環 | 另成一個只有這個抽象的 Level 0 模組，設定檔與總覽多一個模組 | Ⓓ |
| `BrowserMicrophone` 放哪裡 | S144、S151；C-DOM-01 | 自成 Level 3 麥克風模組：它是邊界類別，不能留在 Level 0；S180 只說辨識服務會抽換，沒有說麥克風，所以不放進語音辨識插件 | 併進語音辨識插件，抽換辨識服務時麥克風的權限也要重寫 | Ⓓ |
| 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| 跟讀的操作怎麼交給畫面 | S139、S145、S152、S91 | 以列舉 `ShadowingAction` 回答目前可以做的操作，錄音的狀態另用 `RecordingStatus`：畫面自己決定五個按鈕、文字與按鍵，錄音的開始與停止要不要是同一個按鈕也由畫面決定 | 每個操作各一個能不能執行的查詢，`Shadowing` 多六個查詢，畫面逐一詢問 | Ⓑ |
| `ShadowingButton` 放哪裡 | S145、S152；C-DOM-01 | 放在 Level 3 插件畫面：文字、按鍵與順序只屬於呈現與操作方式，網站沒有跟讀 | 併進 `PluginUi`，少一個類別，五個按鈕的資料散在畫面的操作裡 | Ⓓ |

### 模組的結果

| 模組 | 類別 |
|---|---|
| Level 0 核心概念模組：設定與語言 | `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script`、`ShadowingStatus` |
| Level 0 核心概念模組：查詢解釋 | `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` |
| Level 0 核心概念模組：單字庫 | `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` |
| Level 0 核心概念模組：學習時間 | `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` |
| Level 0 核心概念模組：插件的字幕與學習輔助 | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext`、`TranslationStatus` |
| Level 0 核心概念模組：插件與網站共用的解釋檢視 | `ExplanationView`、`Selection`、`PanelDisplay`、`PointerPosition` |
| Level 0 核心概念模組：跟讀 | `Shadowing`、`ShadowingSentence`、`ShadowingResult`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SelfCheckReason`、`SpeechRecognizer`、`Microphone`、`ShadowingScreen`、`ShadowingAction`、`RecordingStatus`、`ShadowingCondition` |
| Level 0 核心概念模組：跟讀句數 | `ShadowingRecord`、`ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` |
| Level 1 辭典插件 | `EcdictDictionary`、`WiktionaryDictionary` |
| Level 1 AI 解釋插件 | `ClaudeAiService` |
| Level 1 機器翻譯插件 | `ChromeTranslator` |
| Level 1 日文斷詞插件 | `KuromojiTokenizer` |
| Level 1 YouTube 讀取插件 | `YouTube` |
| Level 1 語音辨識插件 | `WebSpeechRecognizer` |
| Level 3 插件畫面 | `PluginUi`、`ShadowingButton` |
| Level 3 網站畫面 | `Website` |
| Level 3 本機服務 | `LinguaFlowService` |
| Level 3 麥克風 | `BrowserMicrophone` |
| Client（模組外，相當於 Main） | 組裝：建立插件與應用模組的類別，交給需要它們的類別；辭典匯入指令也是進入點，呼叫 `Dictionary.import` |

## 第 4 輪

- 看的是：v7 `ood-linguaflow-history/主圖/v7-修-第3輪.puml`
- 比對：v6 `ood-linguaflow-history/主圖/v6-修-第2輪.puml`（Ⓓ 第 3 輪看的那一版）
- 更新的原因：需求原文 FR-009（S138）、邊界-1（S162）改寫成 R64 的讀法，`Shadowing.goToNext` 附註改成指向新的原文；核對 AC-17 時補上 R65（再次播放時藏住提示、可以做的操作與結果），存了 v7
- 範圍：和 v6 相比沒有新增或刪除的類別、成員與線；改過的類別 `Shadowing`（只改附註）；上一輪沒修好的類別：無
- 產生：`ood-linguaflow-history/局部圖/v7-D-第4輪/`（設定檔 `architecture.json`、模組總覽 `模組/總覽.mmd` 與 18 張模組圖；和第 3 輪相同）

### 變因表

| 類別 | 因什麼而變（出處） | ① 設計需求哪一項會增刪它或它的同類 | ② 核心裡誰認得它 | 變化方式 | 模組 |
|---|---|---|---|---|---|
| `Shadowing`、`ShadowingSentence`、`SelfCheckReason` | 跟讀的流程：逐句停下、到下一句時從停下處接著播放、目前可以做的操作、合併、錄音、改成自己核對（S131–S147、S150–S155、S162–S176、R60、R64） | 無。S180、S91 改變時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingAction`、`RecordingStatus` | 影片因跟讀而停下時可以做的操作與錄音的狀態（S137–S139、S145、S152、R60） | 無。S91 改變呈現時維持不修改 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingCondition` | 跟讀的使用條件（S132、S143、R61） | 無。S91 改變呈現時維持不修改 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingScreen` | 跟讀畫面的抽象，只傳達狀態，不寫文字與位置（R41、R60–R63） | 無。S91 改變時抽象維持不變 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingRecord` | 計入跟讀句數的一句（S156、S158、S179） | 無。S180 要求跟讀句數不修改 | `ShadowingCounter` 認得 | 不變 | Level 0 核心概念模組：跟讀句數 |
| `BilingualSubtitle`、`TranslationStatus` | 字幕的顯示與字幕句的翻譯狀態（S135、S142、S165、S166、R50、R62） | 無。S88、S90、S91 改變時維持不修改 | `Shadowing` 認得 `BilingualSubtitle` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `PluginUi` | 插件的畫面，加上跟讀的按鍵、按鈕的文字與順序、說明文字、位置與格式（S131、S136–S139、S145、S147、S151、S152、R60–R63；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得畫面抽象與 `ShadowingScreen`） | 可增可刪 | Level 3 插件畫面 |
| `ShadowingButton` | 整排按鈕的一個：文字、按鍵與能不能按（S139、S145、S152、R52、R60） | S91：呈現與操作方式會改變 | 無（只有 `PluginUi` 認得） | 可增可刪 | Level 3 插件畫面 |
| `ShadowingResult`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SpeechRecognizer`、`Microphone` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：跟讀句數 |
| `ShadowingStatus`、`LanguagePreference`、`Language`、`Word`、`JapaneseTokenizer` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `VocabularyCollector` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StatisticsPeriod`、`StudyTimeHistory` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `HoverPause`、`VocabularyMarker`、`StudyTimer`、`SubtitleScreen` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Playback`、`CaptionFeed`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`SubtitleSentence`、`DisplaySentence`、`AudioTrack` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ExplanationView` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `WebSpeechRecognizer` | 沿用第 1 輪 | S180：語音辨識的服務要能抽換 | — | 可增可刪 | Level 1 語音辨識插件 |
| `Website` | 沿用第 1 輪 | S91：呈現與操作方式會改變 | — | 可增可刪 | Level 3 網站畫面 |
| `LinguaFlowService` | 沿用第 1 輪 | S92、C-DOM-01 | — | 不變 | Level 3 本機服務 |
| `BrowserMicrophone` | 沿用第 1 輪 | C-DOM-01：邊界類別不留在 Level 0；S180 沒有點名麥克風 | — | 不變 | Level 3 麥克風 |
| `Settings`、`MachineTranslator`、`Script` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：查詢解釋 |
| `VocabularyBook`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`PeriodUnit` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `CaptionSegment`、`CaptionSourceType`、`MarkScreen`、`ServiceStatus`、`WordTiming`、`ExplanationContext` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Selection`、`PanelDisplay`、`PointerPosition` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | S86：抽換或增加辭典來源 | — | 可增可刪 | Level 1 辭典插件 |
| `ClaudeAiService` | 沿用起點 | S87：抽換 AI 供應商 | — | 可增可刪 | Level 1 AI 解釋插件 |
| `ChromeTranslator` | 沿用起點 | S88：抽換翻譯服務 | — | 可增可刪 | Level 1 機器翻譯插件 |
| `KuromojiTokenizer` | 沿用起點 | S89：抽換斷詞工具 | — | 可增可刪 | Level 1 日文斷詞插件 |
| `YouTube` | 沿用起點 | S90：讀取方式隨 YouTube 改版而改變 | — | 可增可刪 | Level 1 YouTube 讀取插件 |

### 移除判斷點

| 刪除（需求會刪的類別） | 其他要改的程式碼 | 結果 |
|---|---|---|
| `PluginUi`、`ShadowingButton` | 沒有。`Shadowing` 只認得 `ShadowingScreen`、`ShadowingAction` 與 `RecordingStatus`，不認得按鈕、按鍵與文字（R60–R63） | 通過 |
| `WebSpeechRecognizer` | 沿用第 1 輪 | 通過 |
| `Website` | 沿用第 1 輪 | 通過 |
| `EcdictDictionary`、`WiktionaryDictionary` | 沿用起點 | 通過 |
| `ClaudeAiService` | 沿用起點 | 通過 |
| `ChromeTranslator` | 沿用起點 | 通過 |
| `KuromojiTokenizer` | 沿用起點 | 通過 |
| `YouTube` | 沿用起點 | 通過 |

### 插件之間的依賴

| 插件之間的依賴 | 被依賴的類別穩定嗎？ | 方向 | 結果 |
|---|---|---|---|

### 單向依賴

- 和第 3 輪相同：這次只改附註；R65 用的 `ShadowingScreen.hideShadowing` 與 `Shadowing ..> ShadowingScreen` 本來就有，沒有新增依賴。
- Level 0 沒有依賴任何插件或應用模組，沒有循環，插件之間沒有依賴。

### 方針模擬

| 設計需求 | 主體 | 模組 | 新增或刪除的類別 | 要改的既有類別 |
|---|---|---|---|---|
| S91 呈現與操作方式改變 | 各部分的業務規則 | Level 0 核心概念模組：跟讀 | 換按鍵、改按鈕文字或順序、改說明文字、錄音時間的位置或格式，只改插件畫面的 `PluginUi`、`ShadowingButton`；換成新的畫面時另外實作 `ShadowingScreen` | 沒有。`Shadowing` 只回答可以做的操作與狀態 |
| S180 語音辨識的服務抽換 | 跟讀流程、比對、跟讀句數 | Level 0 核心概念模組：跟讀 | 在語音辨識插件新增或刪除 `SpeechRecognizer` 的實作 | 沒有。Client 改組裝 |
| S88 機器翻譯服務抽換 | 字幕、查詢解釋 | Level 0 核心概念模組：設定與語言 | 新增 `MachineTranslator` 的實作；`TranslationStatus` 不隨服務改變 | 沒有。Client 改組裝 |
| S90 YouTube 讀取方式改變 | 字幕、滑鼠暫停、計時判定與跟讀 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `Playback`、`CaptionFeed` 的實作，包含跟讀用到的 `playFrom`、`currentTime` | 沒有。Client 改組裝 |
| S92 各部分獨立 | 六個部分 | Level 0 核心概念模組：設定與語言 | 滿足它的關係：六個部分仍各是一個 Level 0，依賴由跟讀與跟讀句數指向原本的部分 | 沒有 |
| S89 日文斷詞工具抽換 | 沿用第 1 輪 | 沿用第 1 輪 | 沿用第 1 輪 | 沒有 |
| S86 辭典的來源抽換或增加 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |
| S87 AI 供應商抽換 | 沿用起點 | 沿用起點 | 沿用起點 | 沒有 |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `Shadowing` → `BilingualSubtitle`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`AudioTrack`、`DisplaySentence`；`ShadowingSentence`、`ShadowingResult` → `DisplaySentence`、`SubtitleSentence`（跟讀依賴字幕部分的具體類別） | 跟讀以顯示句與字幕句為內容；方向單一，字幕不認得跟讀；前提是這些類別只修改內部規則、公開操作不變。這是依原則的推論，不是查到的原文 |
| `Shadowing` → `ExplanationView` | 開啟跟讀時要關閉面板（S141）；反方向經過 `ShadowingStatus`；前提是 `isOpen`、`close` 不變。這是依原則的推論，不是查到的原文 |
| `ShadowingCounter` → `ShadowingRecord` | 計入時建立一筆紀錄（S156、S159），和 `StudyTimer` → `StudyTimeRecord` 相同；方向單一 |
| `ShadowingHistory` → `StatisticsPeriod`（跟讀句數指向學習時間） | 沿用第 1 輪 |
| `LinguaFlowService` → `Settings`、`VocabularyBook`、`StudyTimeRecord`、`ShadowingRecord` | 本機服務保存四個部分的資料（S26、S79、S159），由應用模組指向核心 |
| `PluginUi`、`Website` 直接依賴核心的具體類別與列舉（這次多了 `ShadowingAction`、`RecordingStatus`、`ShadowingCondition`、`TranslationStatus`） | 應用模組指向核心；核心不認得它們；跟讀多一種操作時，畫面本來就要多一個按鈕 |
| `ExplanationQuery`、`AiService`、`ClaudeAiService` → `ExplanationContext` | 沿用起點 |
| 解釋檢視依賴具體類別：`ExplanationView` → `ExplanationQuery`、`DictionaryExplanation`、`AiExplanation`、`DisplaySentence`，`Selection` → `DisplaySentence` | 沿用第 1 輪 |
| `StudyTimer` → `StudyTimeRecord`（插件的字幕與學習輔助指向學習時間） | 沿用第 1 輪 |
| 多個部分直接用 `Language`、`Word` | 沿用第 1 輪 |
| `BilingualSubtitle` 決定平常字幕的提示文字，交給既有的 `SubtitleScreen.showNotice`；`PluginUi.showTranslationStatus` 另有一份相同的文字（Q6） | 平常字幕的提示是前兩個 plan 已有的設計，這次不動；跟讀的部分已改成 `TranslationStatus`（R62），平常字幕之後也能改用同一個列舉 |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 跟讀流程與比對要不要各自成一個 Level 0 | S180「抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則」 | 放在同一個模組：`Shadowing` 要叫 `AnswerComparison` 比對，`AnswerComparison` 又要讀 `ShadowingSentence` 的原文，分開會形成循環；兩者都不認得辨識服務，S180 仍然滿足 | 另成「比對」模組，`AnswerComparison` 改收詞的清單，不再認得 `ShadowingSentence` | Ⓑ |
| 跟讀句數要不要和跟讀分開 | S180「跟讀句數」、S179「與學習時間分開保存」 | 分開：紀錄、補送與統計由網站和本機服務使用，和跟讀的流程不是同一個變化 | 併進跟讀，網站與本機服務改為依賴跟讀模組 | Ⓓ |
| `ShadowingCounter` 放跟讀還是跟讀句數 | S156、S157 | 放在跟讀：判定要讀 `ShadowingSentence` 與 `Recording`，放進跟讀句數會和跟讀互相依賴；和計時判定 `StudyTimer` 放在字幕部分的做法相同 | 放進跟讀句數，兩個模組形成循環，要再抽出一層抽象 | Ⓓ |
| `ShadowingStatus` 放哪裡 | S135、S140、S141 | 放在設定與語言：字幕、解釋檢視與單字庫都要問，放在跟讀會讓這三個部分指回跟讀、形成循環 | 另成一個只有這個抽象的 Level 0 模組，設定檔與總覽多一個模組 | Ⓓ |
| `BrowserMicrophone` 放哪裡 | S144、S151；C-DOM-01 | 自成 Level 3 麥克風模組：它是邊界類別，不能留在 Level 0；S180 只說辨識服務會抽換，沒有說麥克風，所以不放進語音辨識插件 | 併進語音辨識插件，抽換辨識服務時麥克風的權限也要重寫 | Ⓓ |
| 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| 跟讀的操作怎麼交給畫面 | S139、S145、S152、S91 | 以列舉 `ShadowingAction` 回答目前可以做的操作，錄音的狀態另用 `RecordingStatus`：畫面自己決定五個按鈕、文字與按鍵，錄音的開始與停止要不要是同一個按鈕也由畫面決定 | 每個操作各一個能不能執行的查詢，`Shadowing` 多六個查詢，畫面逐一詢問 | Ⓑ |
| `ShadowingButton` 放哪裡 | S145、S152；C-DOM-01 | 放在 Level 3 插件畫面：文字、按鍵與順序只屬於呈現與操作方式，網站沒有跟讀 | 併進 `PluginUi`，少一個類別，五個按鈕的資料散在畫面的操作裡 | Ⓓ |

### 模組的結果

| 模組 | 類別 |
|---|---|
| Level 0 核心概念模組：設定與語言 | `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script`、`ShadowingStatus` |
| Level 0 核心概念模組：查詢解釋 | `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` |
| Level 0 核心概念模組：單字庫 | `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` |
| Level 0 核心概念模組：學習時間 | `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` |
| Level 0 核心概念模組：插件的字幕與學習輔助 | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext`、`TranslationStatus` |
| Level 0 核心概念模組：插件與網站共用的解釋檢視 | `ExplanationView`、`Selection`、`PanelDisplay`、`PointerPosition` |
| Level 0 核心概念模組：跟讀 | `Shadowing`、`ShadowingSentence`、`ShadowingResult`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SelfCheckReason`、`SpeechRecognizer`、`Microphone`、`ShadowingScreen`、`ShadowingAction`、`RecordingStatus`、`ShadowingCondition` |
| Level 0 核心概念模組：跟讀句數 | `ShadowingRecord`、`ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` |
| Level 1 辭典插件 | `EcdictDictionary`、`WiktionaryDictionary` |
| Level 1 AI 解釋插件 | `ClaudeAiService` |
| Level 1 機器翻譯插件 | `ChromeTranslator` |
| Level 1 日文斷詞插件 | `KuromojiTokenizer` |
| Level 1 YouTube 讀取插件 | `YouTube` |
| Level 1 語音辨識插件 | `WebSpeechRecognizer` |
| Level 3 插件畫面 | `PluginUi`、`ShadowingButton` |
| Level 3 網站畫面 | `Website` |
| Level 3 本機服務 | `LinguaFlowService` |
| Level 3 麥克風 | `BrowserMicrophone` |
| Client（模組外，相當於 Main） | 組裝：建立插件與應用模組的類別，交給需要它們的類別；辭典匯入指令也是進入點，呼叫 `Dictionary.import` |

## 第 5 輪

- 看的是：v10 `ood-linguaflow-history/主圖/v10-C後-第3輪.puml`
- 比對：v7 `ood-linguaflow-history/主圖/v7-修-第3輪.puml`（Ⓓ 第 4 輪看的那一版）
- 更新的原因：使用者要求對主圖每個模式重新確認（2026-12-23）：直接修 R71 拿掉 C1 存了 v9，Ⓒ 後半把 C2–C5 改成 Adapter（C6–C9）、麥克風新標 C10 並補上五個第三方類別存了 v10；v8 的直接修 R66–R70（只移除線與改操作簽名）當時沒有跑 Ⓓ，一併重判
- 範圍：和 v7 相比新增的類別 `AnthropicClient`、`Translator`、`Kuromoji`、`SpeechRecognition`、`MediaDevices`；改過的類別 `Shadowing`、`ShadowingSentence`、`AnswerComparison`、`SpeechRecognizer`、`Microphone`、`ShadowingRecord`、`ShadowingHistory`、`MachineTranslator`、`JapaneseTokenizer`、`Word`、`Settings`、`ExplanationQuery`、`Dictionary`、`AiService`、`VocabularyBook`、`BilingualSubtitle`、`VocabularyMarker`、`SubtitleSentence`、`DisplaySentence`、`CaptionSegment`、`EcdictDictionary`、`WiktionaryDictionary`、`ClaudeAiService`、`ChromeTranslator`、`KuromojiTokenizer`、`WebSpeechRecognizer`、`BrowserMicrophone`、`Website`、`LinguaFlowService`；上一輪沒修好的類別：無
- 產生：`ood-linguaflow-history/局部圖/v10-D-第5輪/`（設定檔 `architecture.json`、模組總覽 `模組/總覽.mmd` 與 18 張模組圖）

### 變因表

| 類別 | 因什麼而變（出處） | ① 設計需求哪一項會增刪它或它的同類 | ② 核心裡誰認得它 | 變化方式 | 模組 |
|---|---|---|---|---|---|
| `Shadowing`、`ShadowingSentence` | 跟讀的流程：逐句停下、可以做的操作、合併、錄音、改成自己核對（S131–S147、S150–S155、S162–S176、R60、R64、R65）；這次只換成 C9、C10 的 Client 標籤 | 無。S180、S91 改變時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：跟讀 |
| `AnswerComparison` | 比對的規則，只收送文字與位置（S148、S149、S154、R68、C8） | 無。S180 要求比對不修改 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `SpeechRecognizer`、`Microphone` | 語音辨識與麥克風的目標介面（S144、S148、S151、C9、C10） | 無。S180 抽換辨識服務時介面維持不變 | `Shadowing` 認得 | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingRecord`、`ShadowingHistory` | 跟讀句數的紀錄與期間內、總句數；句數由服務計數後回傳（S156、S158、S160、S161、S179、R67） | 無。S180 要求跟讀句數不修改 | `ShadowingCounter` 認得 `ShadowingRecord` | 不變 | Level 0 核心概念模組：跟讀句數 |
| `MachineTranslator`、`JapaneseTokenizer`、`Word` | 翻譯與斷詞的目標介面、點選單位，各部分共用（S19、S40、C7、C8） | 無。S88、S89 抽換時介面維持不變 | `BilingualSubtitle`、`ExplanationQuery`、`SubtitleSentence`、`VocabularyBook`、`AnswerComparison` 認得 | 不變 | Level 0 核心概念模組：設定與語言 |
| `Settings` | 母語與學習語言的設定；設定由服務保管，`LinguaFlowService` 不再有線指向它（S26、S79、R66） | 無 | 核心本身 | 不變 | Level 0 核心概念模組：設定與語言 |
| `ExplanationQuery`、`Dictionary`、`AiService` | 查詢解釋的規則、辭典的介面與 AI 解釋的目標介面（S20–S26、R71、C6、C7） | 無。S86、S87 抽換時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：查詢解釋 |
| `VocabularyBook` | 單字庫的規則（S29–S47、C8）；`LinguaFlowService`、`Website` 不再有線指向它（R66） | 無。S92 要求各部分獨立 | 核心本身 | 不變 | Level 0 核心概念模組：單字庫 |
| `BilingualSubtitle`、`VocabularyMarker` | 字幕的顯示與標色比對；標色不再用斷詞工具（S5、S36、S135、S142、R69、C7） | 無。S88、S89、S90、S91 改變時維持不修改 | `Shadowing` 認得 `BilingualSubtitle` | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `SubtitleSentence`、`DisplaySentence`、`CaptionSegment` | 字幕句的切詞、顯示句與字幕段（S19、S94、R70、C8） | 無。S89、S90 改變時維持不修改 | 核心本身 | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `EcdictDictionary`、`WiktionaryDictionary` | 辭典來源：匯入時讀來源資料，查詢時只讀已匯入的內容（S21、S109、R71） | S86：抽換或增加辭典來源 | 無（`ExplanationQuery` 只認得 `Dictionary`） | 可增可刪 | Level 1 辭典插件 |
| `ClaudeAiService`、`AnthropicClient` | AI 供應商的轉接與它的 SDK（S20、S103、C6；`AnthropicClient` 是邊界類別） | S87：抽換 AI 供應商，兩個類別一起增刪 | 無（只認得 `AiService`） | 可增可刪 | Level 1 AI 解釋插件 |
| `ChromeTranslator`、`Translator` | 機器翻譯服務的轉接與瀏覽器內建的翻譯（S1、S10、C7；`Translator` 是邊界類別） | S88：抽換翻譯服務，兩個類別一起增刪 | 無（只認得 `MachineTranslator`） | 可增可刪 | Level 1 機器翻譯插件 |
| `KuromojiTokenizer`、`Kuromoji` | 斷詞工具的轉接與第三方的斷詞工具（S19、S40、C8；`Kuromoji` 是邊界類別） | S89：抽換斷詞工具，兩個類別一起增刪 | 無（只認得 `JapaneseTokenizer`） | 可增可刪 | Level 1 日文斷詞插件 |
| `WebSpeechRecognizer`、`SpeechRecognition` | 語音辨識服務的轉接與瀏覽器內建的語音辨識（S148、S151、C9；`SpeechRecognition` 是邊界類別） | S180：抽換語音辨識的服務，兩個類別一起增刪 | 無（`Shadowing` 只認得 `SpeechRecognizer`） | 可增可刪 | Level 1 語音辨識插件 |
| `BrowserMicrophone`、`MediaDevices` | 麥克風的轉接與瀏覽器的麥克風（S144、S151、C10；`MediaDevices` 是邊界類別） | C-DOM-01：外部服務不留在 Level 0；S180 只說語音辨識的服務會抽換，沒有點名麥克風 | 無（`Shadowing` 只認得 `Microphone`） | 不變 | Level 3 麥克風 |
| `Website` | 網站的頁面與操作；不再有線指向 `VocabularyBook`（S26、S40、R66；邊界類別） | S91：呈現與操作方式會改變 | 無（只認得 `PanelDisplay`、`ExplanationDisplay`） | 可增可刪 | Level 3 網站畫面 |
| `LinguaFlowService` | 本機服務，保存設定、單字庫、學習時間與跟讀句數；設定與單字庫只由服務保管（S79、S159、R66；邊界類別） | S92、C-DOM-01：它牽涉四個部分，放進任一部分都會讓部分之間耦合 | 無（只認得 `StudyTimeStore`、`ServiceStatus`、`ShadowingStore`） | 不變 | Level 3 本機服務 |
| `SelfCheckReason`、`ShadowingAction`、`RecordingStatus`、`ShadowingCondition`、`ShadowingScreen` | 沿用第 4 輪 | — | — | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingResult`、`ShadowingCounter`、`Recording` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：跟讀 |
| `ShadowingSink`、`ShadowingStore`、`UnsentShadowing` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：跟讀句數 |
| `TranslationStatus` | 沿用第 4 輪 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `PluginUi`、`ShadowingButton` | 沿用第 4 輪 | S91：呈現與操作方式會改變 | — | 可增可刪 | Level 3 插件畫面 |
| `ShadowingStatus`、`LanguagePreference`、`Language` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `VocabularyCollector` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StatisticsPeriod`、`StudyTimeHistory` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `HoverPause`、`StudyTimer`、`SubtitleScreen`、`Playback`、`CaptionFeed`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`AudioTrack` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `ExplanationView` | 沿用第 1 輪 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `Script` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：設定與語言 |
| `DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：查詢解釋 |
| `VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：單字庫 |
| `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`PeriodUnit` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：學習時間 |
| `CaptionSourceType`、`MarkScreen`、`ServiceStatus`、`WordTiming`、`ExplanationContext` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件的字幕與學習輔助 |
| `Selection`、`PanelDisplay`、`PointerPosition` | 沿用起點 | — | — | 不變 | Level 0 核心概念模組：插件與網站共用的解釋檢視 |
| `YouTube` | 沿用起點 | S90：讀取方式隨 YouTube 改版而改變 | — | 可增可刪 | Level 1 YouTube 讀取插件 |

### 移除判斷點

| 刪除（需求會刪的類別） | 其他要改的程式碼 | 結果 |
|---|---|---|
| `EcdictDictionary`、`WiktionaryDictionary` | 沒有。`ExplanationQuery` 只認得 `Dictionary` | 通過 |
| `ClaudeAiService`、`AnthropicClient` | 沒有。`ExplanationQuery` 只認得 `AiService` | 通過 |
| `ChromeTranslator`、`Translator` | 沒有。`BilingualSubtitle`、`ExplanationQuery` 只認得 `MachineTranslator` | 通過 |
| `KuromojiTokenizer`、`Kuromoji` | 沒有。`SubtitleSentence`、`VocabularyBook`、`AnswerComparison` 只認得 `JapaneseTokenizer` | 通過 |
| `WebSpeechRecognizer`、`SpeechRecognition` | 沒有。`Shadowing` 只認得 `SpeechRecognizer`；`MediaDevices` 不認得它們 | 通過 |
| `Website` | 沒有。核心只認得 `PanelDisplay`、`ExplanationDisplay` | 通過 |
| `PluginUi`、`ShadowingButton` | 沿用第 4 輪 | 通過 |
| `YouTube` | 沿用起點 | 通過 |

### 插件之間的依賴

| 插件之間的依賴 | 被依賴的類別穩定嗎？ | 方向 | 結果 |
|---|---|---|---|
| `WebSpeechRecognizer` → `MediaDevices`（收音時取得麥克風的音軌，只寫在附註） | 穩定：它是瀏覽器的標準介面，S180 只說辨識服務會抽換，沒有需求會增刪麥克風 | 可增可刪（S180）→ 不變 | 通過 |

### 單向依賴

- Level 0 沒有依賴任何插件或應用模組：業務規則仍只認得 `AiService`、`MachineTranslator`、`JapaneseTokenizer`、`SpeechRecognizer`、`Microphone`、`Dictionary`，五個第三方類別都只由插件與麥克風模組認得。
- 主體之間的依賴方向不變，沒有循環；R66 移除 `LinguaFlowService` 對 `Settings`、`VocabularyBook` 的線後，本機服務不再依賴設定與語言、單字庫兩個模組。
- 插件之間多了語音辨識插件指向麥克風模組的一條（`WebSpeechRecognizer` → `MediaDevices`），方向單一，沒有循環。

### 方針模擬

| 設計需求 | 主體 | 模組 | 新增或刪除的類別 | 要改的既有類別 |
|---|---|---|---|---|
| S86 辭典的來源抽換或增加 | 查詢解釋、單字庫 | Level 0 核心概念模組：查詢解釋 | 在辭典插件新增或刪除 `Dictionary` 的實作 | 沒有。Client 改組裝 |
| S87 AI 供應商抽換 | 查詢解釋 | Level 0 核心概念模組：查詢解釋 | 新增 `AiService` 的 Adapter 與那一家的第三方類別，刪除 `ClaudeAiService`、`AnthropicClient` | 沒有。Client 改組裝 |
| S88 機器翻譯服務抽換 | 字幕、查詢解釋 | Level 0 核心概念模組：設定與語言 | 新增 `MachineTranslator` 的 Adapter 與那個服務的第三方類別，刪除 `ChromeTranslator`、`Translator` | 沒有。Client 改組裝 |
| S89 日文斷詞工具抽換 | 點選單位、標色比對、讀音 | Level 0 核心概念模組：設定與語言 | 新增 `JapaneseTokenizer` 的 Adapter 與那個工具的第三方類別，刪除 `KuromojiTokenizer`、`Kuromoji` | 沒有。Client 改組裝 |
| S90 YouTube 讀取方式改變 | 字幕、滑鼠暫停、計時判定與跟讀 | Level 0 核心概念模組：插件的字幕與學習輔助 | 抽換 `Playback`、`CaptionFeed` 的實作 | 沒有。Client 改組裝 |
| S91 呈現與操作方式改變 | 各部分的業務規則 | Level 0 核心概念模組：跟讀 | 只改或抽換 `PluginUi`、`ShadowingButton`、`Website` | 沒有。業務類別只認得畫面抽象 |
| S92 各部分獨立 | 六個部分 | Level 0 核心概念模組：設定與語言 | 滿足它的關係：六個部分仍各是一個 Level 0，部分之間的依賴方向不變 | 沒有 |
| S180 語音辨識的服務抽換 | 跟讀流程、比對、跟讀句數 | Level 0 核心概念模組：跟讀 | 新增 `SpeechRecognizer` 的 Adapter 與那個服務的第三方類別，刪除 `WebSpeechRecognizer`、`SpeechRecognition` | 沒有。Client 改組裝 |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| 每個 Adapter 認得它轉接的第三方具體類別：`ClaudeAiService` → `AnthropicClient`、`ChromeTranslator` → `Translator`、`KuromojiTokenizer` → `Kuromoji`、`WebSpeechRecognizer` → `SpeechRecognition`、`BrowserMicrophone` → `MediaDevices` | Adapter 的職責就是認得第三方；兩端在同一個模組，第三方改版時只改這個模組 |
| `WebSpeechRecognizer` → `MediaDevices`（語音辨識插件指向麥克風模組） | 辨識要用麥克風的音軌；前提是瀏覽器的麥克風介面不變。這是依原則的推論，不是查到的原文 |
| `Shadowing` → `BilingualSubtitle`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`AudioTrack`、`DisplaySentence`；`ShadowingSentence`、`ShadowingResult` → `DisplaySentence`、`SubtitleSentence`（跟讀依賴字幕部分的具體類別） | 跟讀以顯示句與字幕句為內容；方向單一，字幕不認得跟讀；前提是這些類別只修改內部規則、公開操作不變。這是依原則的推論，不是查到的原文 |
| `Shadowing` → `ExplanationView` | 開啟跟讀時要關閉面板（S141）；反方向經過 `ShadowingStatus`；前提是 `isOpen`、`close` 不變。這是依原則的推論，不是查到的原文 |
| `ShadowingCounter` → `ShadowingRecord` | 計入時建立一筆紀錄（S156、S159），和 `StudyTimer` → `StudyTimeRecord` 相同；方向單一 |
| `ShadowingHistory` → `StatisticsPeriod`（跟讀句數指向學習時間） | 首頁的跟讀句數隨查看的期間改變（S160），期間只有一份；學習時間不認得跟讀句數 |
| `LinguaFlowService` → `StudyTimeRecord`、`ShadowingRecord` | 本機服務保存學習時間與跟讀句數（S79、S159），由應用模組指向核心；設定與單字庫的線已由 R66 移除 |
| `PluginUi`、`Website` 直接依賴核心的具體類別與列舉 | 應用模組指向核心；核心不認得它們 |
| `ExplanationQuery`、`AiService`、`ClaudeAiService` → `ExplanationContext` | 請 AI 解釋要附上上下文（S103），方向單一，字幕不認得查詢解釋 |
| 解釋檢視依賴具體類別：`ExplanationView` → `ExplanationQuery`、`DictionaryExplanation`、`AiExplanation`、`DisplaySentence`，`Selection` → `DisplaySentence` | 方向單一；前提是這些類別只修改內部規則、公開操作不變。這是依原則的推論，不是查到的原文 |
| `StudyTimer` → `StudyTimeRecord`（插件的字幕與學習輔助指向學習時間） | 沿用第 1 輪 |
| 多個部分直接用 `Language`、`Word` | 語言與單字是各部分共用的概念，放在設定與語言；`AnswerComparison` 不再用 `Word`（R68） |
| `BilingualSubtitle` 決定平常字幕的提示文字，交給既有的 `SubtitleScreen.showNotice`；`PluginUi.showTranslationStatus` 另有一份相同的文字（Q6） | 平常字幕的提示是前兩個 plan 已有的設計，這次不動；跟讀的部分已改成 `TranslationStatus`（R62），平常字幕之後也能改用同一個列舉 |

### 直接修

| R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 跟讀流程與比對要不要各自成一個 Level 0 | S180「抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則」 | 放在同一個模組：兩者都是 S180 要維持不修改的規則，沒有句子要求比對單獨交付或抽換；R68 之後 `AnswerComparison` 只收送文字與位置，分開已不會形成循環，但多一個模組沒有需求依據 | 另成「比對」模組，設定檔與總覽多一個模組，跟讀多一條依賴線 | Ⓓ |
| 跟讀句數要不要和跟讀分開 | S180「跟讀句數」、S179「與學習時間分開保存」 | 分開：紀錄、補送與統計由網站和本機服務使用，和跟讀的流程不是同一個變化 | 併進跟讀，網站與本機服務改為依賴跟讀模組 | Ⓓ |
| `ShadowingCounter` 放跟讀還是跟讀句數 | S156、S157 | 放在跟讀：判定要讀 `ShadowingSentence` 與 `Recording`，放進跟讀句數會和跟讀互相依賴；和計時判定 `StudyTimer` 放在字幕部分的做法相同 | 放進跟讀句數，兩個模組形成循環，要再抽出一層抽象 | Ⓓ |
| `ShadowingStatus` 放哪裡 | S135、S140、S141 | 放在設定與語言：字幕、解釋檢視與單字庫都要問，放在跟讀會讓這三個部分指回跟讀、形成循環 | 另成一個只有這個抽象的 Level 0 模組，設定檔與總覽多一個模組 | Ⓓ |
| `BrowserMicrophone`、`MediaDevices` 放哪裡 | S144、S151；C-DOM-01 | 自成 Level 3 麥克風模組：它們是外部的麥克風與它的轉接，不能留在 Level 0；S180 只說辨識服務會抽換，沒有說麥克風，所以不放進語音辨識插件 | 併進語音辨識插件，抽換辨識服務時麥克風的權限也要重寫 | Ⓓ |
| 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| 跟讀的操作怎麼交給畫面 | S139、S145、S152、S91 | 以列舉 `ShadowingAction` 回答目前可以做的操作，錄音的狀態另用 `RecordingStatus`：畫面自己決定五個按鈕、文字與按鍵，錄音的開始與停止要不要是同一個按鈕也由畫面決定 | 每個操作各一個能不能執行的查詢，`Shadowing` 多六個查詢，畫面逐一詢問 | Ⓑ |
| `ShadowingButton` 放哪裡 | S145、S152；C-DOM-01 | 放在 Level 3 插件畫面：文字、按鍵與順序只屬於呈現與操作方式，網站沒有跟讀 | 併進 `PluginUi`，少一個類別，五個按鈕的資料散在畫面的操作裡 | Ⓓ |
| 五個第三方類別（Adaptee）放哪裡 | S86–S89、S180；C-DOM-01 | 和轉接它的類別放在同一個模組：換一家供應商時兩個類別一起增刪，除了它的 Adapter 沒有別的類別用到（`MediaDevices` 例外，見下一列） | 第三方另成一個模組，每個插件都多一條依賴線，抽換一家供應商要動兩個模組 | Ⓓ |
| `WebSpeechRecognizer` 收音時用到 `MediaDevices` 要不要拆開 | S144、S148 | 不拆：只在模組圖畫標 [Ⓓ] 的灰線，主圖不加線；`MediaDevices` 是瀏覽器的標準介面，沒有需求會增刪它，依賴朝向穩定的一方，也沒有循環 | `SpeechRecognizer.recognize` 改收音軌，由 `Shadowing` 向 `Microphone` 取得後交給它，兩個目標介面都要多操作或參數，程式也要改 | Ⓒ 後半 |

### 模組的結果

| 模組 | 類別 |
|---|---|
| Level 0 核心概念模組：設定與語言 | `LanguagePreference`、`Settings`、`Language`、`Word`、`MachineTranslator`、`JapaneseTokenizer`、`Script`、`ShadowingStatus` |
| Level 0 核心概念模組：查詢解釋 | `ExplanationQuery`、`Dictionary`、`AiService`、`DictionaryExplanation`、`AiExplanation`、`ExplanationDisplay` |
| Level 0 核心概念模組：單字庫 | `VocabularyBook`、`VocabularyCollector`、`VocabularyCandidate`、`VocabularyEntry`、`ExampleSentence`、`VocabularySize`、`MarkedWords`、`VocabularyActionDisplay`、`EntryType`、`MasteryStatus` |
| Level 0 核心概念模組：學習時間 | `StudyTimeSink`、`StudyTimeStore`、`UnsentStudyTime`、`StudyTimeRecord`、`StudyTimeHistory`、`StatisticsPeriod`、`PeriodUnit` |
| Level 0 核心概念模組：插件的字幕與學習輔助 | `BilingualSubtitle`、`HoverPause`、`VocabularyMarker`、`StudyTimer`、`PluginSwitch`、`SubtitleTrack`、`SubtitleSentence`、`CaptionSegment`、`AudioTrack`、`CaptionSourceType`、`Playback`、`CaptionFeed`、`SubtitleScreen`、`MarkScreen`、`ServiceStatus`、`PluginDisplaySettings`、`DisplaySentence`、`WordTiming`、`ExplanationContext`、`TranslationStatus` |
| Level 0 核心概念模組：插件與網站共用的解釋檢視 | `ExplanationView`、`Selection`、`PanelDisplay`、`PointerPosition` |
| Level 0 核心概念模組：跟讀 | `Shadowing`、`ShadowingSentence`、`ShadowingResult`、`ShadowingCounter`、`AnswerComparison`、`Recording`、`SelfCheckReason`、`SpeechRecognizer`、`Microphone`、`ShadowingScreen`、`ShadowingAction`、`RecordingStatus`、`ShadowingCondition` |
| Level 0 核心概念模組：跟讀句數 | `ShadowingRecord`、`ShadowingSink`、`ShadowingStore`、`UnsentShadowing`、`ShadowingHistory` |
| Level 1 辭典插件 | `EcdictDictionary`、`WiktionaryDictionary` |
| Level 1 AI 解釋插件 | `ClaudeAiService`、`AnthropicClient` |
| Level 1 機器翻譯插件 | `ChromeTranslator`、`Translator` |
| Level 1 日文斷詞插件 | `KuromojiTokenizer`、`Kuromoji` |
| Level 1 YouTube 讀取插件 | `YouTube` |
| Level 1 語音辨識插件 | `WebSpeechRecognizer`、`SpeechRecognition` |
| Level 3 插件畫面 | `PluginUi`、`ShadowingButton` |
| Level 3 網站畫面 | `Website` |
| Level 3 本機服務 | `LinguaFlowService` |
| Level 3 麥克風 | `BrowserMicrophone`、`MediaDevices` |
| Client（模組外，相當於 Main） | 組裝：建立插件與應用模組的類別，交給需要它們的類別；辭典匯入指令也是進入點，呼叫 `Dictionary.import` |
