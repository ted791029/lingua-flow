# linguaflow 審查摘要

- 最終版：v10，主圖 [ood-linguaflow.puml](../ood-linguaflow.puml)（快照 [v10-C後-第3輪.puml](../ood-linguaflow-history/主圖/v10-C後-第3輪.puml)）
- 模組圖：[總覽.mmd](../模組/總覽.mmd)、[L0-核心概念/單字庫.mmd](../模組/L0-核心概念/單字庫.mmd)、[L0-核心概念/學習時間.mmd](../模組/L0-核心概念/學習時間.mmd)、[L0-核心概念/插件的字幕與學習輔助.mmd](../模組/L0-核心概念/插件的字幕與學習輔助.mmd)、[L0-核心概念/查詢解釋.mmd](../模組/L0-核心概念/查詢解釋.mmd)、[L0-核心概念/解釋檢視.mmd](../模組/L0-核心概念/解釋檢視.mmd)、[L0-核心概念/設定與語言.mmd](../模組/L0-核心概念/設定與語言.mmd)、[L0-核心概念/跟讀.mmd](../模組/L0-核心概念/跟讀.mmd)、[L0-核心概念/跟讀句數.mmd](../模組/L0-核心概念/跟讀句數.mmd)、[L1-插件/AI 解釋插件.mmd](../模組/L1-插件/AI 解釋插件.mmd)、[L1-插件/YouTube 讀取插件.mmd](../模組/L1-插件/YouTube 讀取插件.mmd)、[L1-插件/日文斷詞插件.mmd](../模組/L1-插件/日文斷詞插件.mmd)、[L1-插件/機器翻譯插件.mmd](../模組/L1-插件/機器翻譯插件.mmd)、[L1-插件/語音辨識插件.mmd](../模組/L1-插件/語音辨識插件.mmd)、[L1-插件/辭典插件.mmd](../模組/L1-插件/辭典插件.mmd)、[L3-應用/插件畫面.mmd](../模組/L3-應用/插件畫面.mmd)、[L3-應用/本機服務.mmd](../模組/L3-應用/本機服務.mmd)、[L3-應用/網站畫面.mmd](../模組/L3-應用/網站畫面.mmd)、[L3-應用/麥克風.mmd](../模組/L3-應用/麥克風.mmd)
- 依據：[ood-linguaflow-loop.md](ood-linguaflow-loop.md)、[ood-linguaflow-forces.md](ood-linguaflow-forces.md)、[ood-linguaflow-refine.md](ood-linguaflow-refine.md)、[ood-linguaflow-form.md](ood-linguaflow-form.md)、[ood-linguaflow-architecture.md](ood-linguaflow-architecture.md)

## 一、套了哪些模式

### 衝突 1 辭典來源（第 1 輪）→ Strategy（Ⓑ 已是這個結構）

- 衝突點：`Dictionary`（結構）
- Problem：已由 Ⓑ 的 R4 化解

| Force | 分類 | 出處 |
|---|---|---|
| 在〈查辭典 explain〉中可抽換多種行為之一，好比〈查英文辭典〉,〈查日文辭典〉…（不同種行為），且未來會持續擴充新的行為。 | 行為變動性（原始型） | S21；設計需求 S86 |
| 擴充新的〈辭典來源〉時，不必修改既有的〈查詢解釋 ExplanationQuery〉 | 擴充性 | 設計需求 S86 |

### 衝突 2 AI 解釋服務（第 1 輪）→ Strategy（Ⓑ 已是這個結構）

- 衝突點：`AiService`（結構）
- Problem：已由 Ⓑ 的 R4 化解

| Force | 分類 | 出處 |
|---|---|---|
| 在〈請 AI 解釋 explain〉中可抽換多種行為之一，好比〈目前的 AI 供應商〉,〈另一家 AI 供應商〉…（不同種行為），且未來會持續擴充新的行為。 | 行為變動性（原始型） | S20；設計需求 S87 |
| 擴充新的〈AI 供應商〉時，不必修改既有的〈查詢解釋 ExplanationQuery〉 | 擴充性 | 設計需求 S87 |

### 衝突 3 機器翻譯服務（第 1 輪）→ Strategy（Ⓑ 已是這個結構）

- 衝突點：`MachineTranslator`（結構）
- Problem：已由 Ⓑ 的 R4 化解

| Force | 分類 | 出處 |
|---|---|---|
| 在〈機器翻譯 translate〉中可抽換多種行為之一，好比〈目前的翻譯服務〉,〈另一個翻譯服務〉…（不同種行為），且未來會持續擴充新的行為。 | 行為變動性（原始型） | S1；設計需求 S88 |
| 擴充新的〈翻譯服務〉時，不必修改既有的〈字幕與查詢解釋〉 | 擴充性 | 設計需求 S88 |

### 衝突 4 日文斷詞工具（第 1 輪）→ Strategy（Ⓑ 已是這個結構）

- 衝突點：`JapaneseTokenizer`（結構）
- Problem：已由 Ⓑ 的 R4 化解

| Force | 分類 | 出處 |
|---|---|---|
| 在〈日文斷詞 tokenize〉中可抽換多種行為之一，好比〈目前的斷詞工具〉,〈另一個斷詞工具〉…（不同種行為），且未來會持續擴充新的行為。 | 行為變動性（原始型） | S19；設計需求 S89 |
| 擴充新的〈斷詞工具〉時，不必修改既有的〈字幕句 SubtitleSentence〉 | 擴充性 | 設計需求 S89 |

### 衝突 5 語音辨識服務（第 3 輪）→ Strategy（Ⓑ 已是這個結構）

- 衝突點：`SpeechRecognizer`（結構）
- Problem：已由 Ⓑ 的 R40 化解

| Force | 分類 | 出處 |
|---|---|---|
| 在〈辨識 recognize〉中可抽換多種行為之一，好比〈目前的辨識服務〉,〈另一套辨識服務〉…（不同種行為），且未來會持續擴充新的行為。 | 行為變動性（原始型） | S148、S151；設計需求 S180 |
| 擴充新的〈辨識服務〉時，不必修改既有的〈跟讀流程 Shadowing〉 | 擴充性 | 設計需求 S180 |

### 衝突 6 AI 解釋服務（第 4 輪）→ Adapter（Ⓑ 已有目標與 Adapter，主圖還沒有 Adaptee）

- 衝突點：`AiService`（結構）
- Problem：已由 Ⓑ 的 R4 化解

| Force | 分類 | 出處 |
|---|---|---|
| 由於〈Claude API 的 Java SDK〉是第三方的依賴，不允許〈查詢解釋 ExplanationQuery〉修改其原始碼，使得〈Claude API 的 Java SDK〉不相容、無法實作〈AI 解釋服務 AiService〉介面 | 相容性 | S20、S103；20261125-220826/R-07（SDK 收一則 Messages 請求：模型、effort、max_tokens、系統提示與使用者訊息，回一則帶 stop_reason 與文字內容的訊息；我們要給選取的內容、原句、上下文與語言，拿回一份以母語寫的 AiExplanation 或失敗） |
| 希望重複利用〈Claude API 的 Java SDK〉（某另一介面）的〈依訊息產生說明文字〉，來實現〈查詢解釋 ExplanationQuery〉的意圖 | 重複利用性 | S20（只有使用者要求時才請 AI 依原句以母語解釋）；S87（提供 AI 解釋的服務、AI 供應商） |
| 不能修改〈AI 解釋服務 AiService〉介面 | 透明度 | 設計需求 S87（抽換時不能修改查詢解釋與其他業務規則；介面一改，呼叫它的查詢解釋就要跟著改） |

### 衝突 7 機器翻譯服務（第 4 輪）→ Adapter（Ⓑ 已有目標與 Adapter，主圖還沒有 Adaptee）

- 衝突點：`MachineTranslator`（結構）
- Problem：已由 Ⓑ 的 R4 化解

| Force | 分類 | 出處 |
|---|---|---|
| 由於〈Chrome 內建的 Translator〉是第三方的依賴，不允許〈字幕 BilingualSubtitle、查詢解釋 ExplanationQuery〉修改其原始碼，使得〈Chrome 內建的 Translator〉不相容、無法實作〈機器翻譯服務 MachineTranslator〉介面 | 相容性 | S1、S10、S21；20261125-220826/R-10（Translator 要先查 availability()，再替每一組「來源語言＋目標語言」建立一個翻譯器，需要下載時還要等使用者操作；我們要一次給文字、來源語言與目標語言就拿到譯文，並直接回答能不能翻成母語） |
| 希望重複利用〈Chrome 內建的 Translator〉（某另一介面）的〈翻譯文字〉，來實現〈字幕 BilingualSubtitle、查詢解釋 ExplanationQuery〉的意圖 | 重複利用性 | S5（同時顯示原文與母語翻譯）、S21（先顯示選取內容的母語機器翻譯）；S88（機器翻譯的服務） |
| 不能修改〈機器翻譯服務 MachineTranslator〉介面 | 透明度 | 設計需求 S88（抽換時不能修改字幕、查詢解釋與其他業務規則；介面一改，呼叫它的字幕與查詢解釋就要跟著改） |

### 衝突 8 日文斷詞工具（第 4 輪）→ Adapter（Ⓑ 已是這個結構，只少被轉接的第三方工具）

- 衝突點：`JapaneseTokenizer`（結構）
- Problem：已由 Ⓑ 的 R4 化解：`SubtitleSentence` 只認得 `JapaneseTokenizer`，轉換寫在 `KuromojiTokenizer`；主圖把 `KuromojiTokenizer` 當成外部工具本身，還沒有畫出被轉接的第三方工具

| Force | 分類 | 出處 |
|---|---|---|
| 由於〈斷詞工具 kuromoji〉是第三方的依賴，不允許〈字幕句 SubtitleSentence〉修改其原始碼，使得〈斷詞工具 kuromoji〉不相容、無法實作〈日文斷詞 JapaneseTokenizer〉介面 | 相容性 | S19、S40；20261125-220826/R-12（kuromoji 給 行き／まし／た 三個詞素並附詞性；我們要「行きました」一個有完整意思的詞）、20261125-220826/R-21（kuromoji 給每個詞的片假名讀音；我們要整段文字的平假名讀音） |
| 希望重複利用〈斷詞工具 kuromoji〉（某另一介面）的〈斷詞與讀音〉，來實現〈字幕句 SubtitleSentence〉的意圖 | 重複利用性 | S19（以有完整意思的詞為點選單位）、S40（依字面推得讀音）；設計需求 S89（日文由斷詞工具切詞） |
| 不能修改〈日文斷詞 JapaneseTokenizer〉介面 | 透明度 | 設計需求 S89（抽換時不能修改點選單位、標色比對、讀音與其他業務規則） |

### 衝突 9 語音辨識服務（第 4 輪）→ Adapter（Ⓑ 已有目標介面與轉接的類別）

- 衝突點：`SpeechRecognizer`、`WebSpeechRecognizer`（結構）
- Problem：已由 Ⓑ 的 R40 化解：`Shadowing` 只認得 `SpeechRecognizer`，瀏覽器的語音辨識和它不合之處由 `WebSpeechRecognizer` 承接；主圖上還沒有畫出被轉接的瀏覽器語音辨識

| Force | 分類 | 出處 |
|---|---|---|
| 由於〈瀏覽器的語音辨識〉是第三方的依賴，不允許〈跟讀 Shadowing〉修改其原始碼，使得〈瀏覽器的語音辨識〉不相容、無法實作〈語音辨識服務 SpeechRecognizer〉介面 | 相容性 | S148、S151；20261221-205519/R-01、20261221-205519/R-02、20261221-205519/R-03（對方給：以辨識語言標籤與麥克風音軌開始辨識，傳回分段的已確定與未確定結果，連不上時傳回錯誤代碼，不支援的語言不會報錯；我們要：交給它當前學習語言就得到聽到的內容，並知道支不支援這個語言、連不連得上） |
| 希望重複利用〈瀏覽器的語音辨識〉（某另一介面）的〈把聲音辨識成文字〉，來實現〈跟讀 Shadowing〉的意圖 | 重複利用性 | S148（必須以當前學習語言辨識，並顯示它聽到的內容）、S151（連不上辨識服務時改成自己核對：辨識由外部的服務提供） |
| 不能修改〈語音辨識服務 SpeechRecognizer〉介面 | 透明度 | 設計需求 S180（抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則；跟讀流程用的就是這個介面） |

### 衝突 10 麥克風的權限（第 4 輪）→ Adapter（Ⓑ 已有目標與 Adapter，主圖還沒有 Adaptee）

- 衝突點：`Microphone`、`BrowserMicrophone`（結構）
- Problem：已由 Ⓑ 的 R40 化解

| Force | 分類 | 出處 |
|---|---|---|
| 由於〈瀏覽器的麥克風〉是第三方的依賴，不允許〈跟讀 Shadowing〉修改其原始碼，使得〈瀏覽器的麥克風〉不相容、無法實作〈麥克風 Microphone〉介面 | 相容性 | S144、S151；20261221-205519/R-01（對方給：呼叫 `getUserMedia({ audio: true })` 時要求權限，允許時給音軌，不允許時丟出 `NotAllowedError`，沒有麥克風或無法使用時丟出 `NotFoundError`、`NotReadableError`；我們要：是否允許、有沒有麥克風兩個是或否的答案） |
| 希望重複利用〈瀏覽器的麥克風〉（某另一介面）的〈要求麥克風權限〉，來實現〈跟讀 Shadowing〉的意圖 | 重複利用性 | S144（必須由瀏覽器要求麥克風權限，允許後直接開始錄音） |

## 二、沒修好的問題

| 步驟 | 問題 | 在哪裡 | 試過什麼 |
|---|---|---|---|
| 流程紀錄 | spec 的 NFR-005（對答案後原文與翻譯先顯示，標示與聽到的內容逾時就視為這一句連不上辨識服務）沒有收進 需求.md，主圖沒有承接逾時的規則 | `Shadowing.showAnswer`、自己核對原因 `RECOGNIZER_UNREACHABLE` | 沒有補，需求.md 不在這次可以修改的範圍；要承接時先補需求句，再由 Ⓑ 加上逾時的操作 |
| 流程紀錄 | 查詢日文辭典時由斷詞工具取得原形（20261125-220826/R-06），主圖沒有畫 `ExplanationQuery` 對 `JapaneseTokenizer` 的線與取得原形的操作 | `ExplanationQuery.lookUp`、`JapaneseTokenizer` | 沒有補：這次限定只改模式標籤與第三方類別，既有的操作與線不變；要補時由 Ⓑ 加上操作與線，`ExplanationQuery` 再補標 C8 的 Client |

## 三、直接修了什麼

初步精煉之後當場修的改動；Ⓑ 自己的改動見精煉紀錄的改動表。

| 步驟 | R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|---|
| Ⓒ 後半 | R59 | `AnswerComparison ..> JapaneseTokenizer` 只畫成依賴，看不出斷詞工具由誰給定；其他使用斷詞工具的 `SubtitleSentence`、`VocabularyMarker`、`VocabularyBook` 都由外部在建立時給定 | 改成 `AnswerComparison --> JapaneseTokenizer`，附註寫明由外部在建立時給定 | 依賴反轉；斷詞工具可抽換（設計需求 S89）、日文依讀音比對（S149、S170） |
| 驗收 | R60 | 憲法核對發現跟讀的按鍵、按鈕文字與順序、輸入裝置的判斷都在 Level 0：`Shadowing.pressKey`、`buttons`、`recordingButtonLabel` 與類別 `ShadowingButton`；換一個按鍵或改按鈕文字都要改 `Shadowing` | 按鍵對應與輸入判斷移到 `PluginUi.pressShadowingKey`，文字與順序移到 `PluginUi.shadowingButtons`，`ShadowingButton` 移到插件畫面模組；`Shadowing` 改用列舉 `ShadowingAction`、`RecordingStatus` 與 `availableActions`、`isPausedByShadowing`、`recordingStatus`、`isAnswerShown` 回答；`PluginUi.shadowingKeyHeld` 記下按住不放的按鍵是不是已由跟讀處理，按住 `Space` 重播後影片不會又被 YouTube 暫停；`ShadowingScreen.showShadowingButtons` 改成 `showShadowingActions`。驗收核對表 AC-01 的 `buttons`、`pressKey`、`showShadowingButtons` 由這些操作取代，重新走過 AC-01、AC-02、AC-04～AC-07 的按鈕、文字與能不能按，都走得通（AC-02 只剩原本的矛盾） | C-DOM-01、C-DREQ-01-6（S91）；S137–S139、S145、S152 |
| 驗收 | R61 | `Shadowing.unavailableReason` 回傳說明文字，`showShadowingUnavailable`、`showShadowingSuspended` 收的也是文字 | 改成列舉 `ShadowingCondition`（六個使用條件，依原文順序），文字由 `PluginUi` 決定；AC-03、AC-13 的說明文字寫在 `PluginUi.showShadowingUnavailable` | C-DREQ-01-6（S91）；S132、S143、Q1 |
| 驗收 | R62 | 這次新增的 `BilingualSubtitle.translationNotice` 回傳提示文字，`showTranslationNotice` 收的也是文字 | 改成 `BilingualSubtitle.translationStatus` 與列舉 `TranslationStatus`，`ShadowingScreen.showTranslationStatus`；文字由 `PluginUi` 決定。平常字幕的提示是前兩個 plan 已有的設計，不動 | C-DREQ-01-6（S91）；S165、S166、Q6 |
| 驗收 | R63 | `ShadowingScreen` 與 `Shadowing` 的附註寫了提示與說明的文字、紅點與計時的位置和格式、底線標示 | 附註移到 `PluginUi` 的對應操作；`ShadowingScreen` 只寫要傳達什麼，`Shadowing` 只寫規則 | C-DREQ-01-6（S91）；S131、S136、S147、S148、S150、S151 |
| 驗收 | R64 | AC-02 與 S138（FR-009）矛盾：S138 寫按「下一句」從下一句的開頭播放，會跳過前面的「[Music]」；AC-02 寫按「下一句」後影片播完「[Music]」、仍在播放。使用者決定照 AC-02 播過去 | `Shadowing.goToNext` 改成從目前停下的位置接著往後播放（`playback.resume()`），經過沒有對白的字幕不停下、也不算一句，播完下一個有對白的跟讀句才停下；同樣讀法的 `Shadowing.userPlayed`（S162「從下一句開始播放」）一起改。OOA 紀錄 S138、S162 重跑 1 補上侷限。類別、成員與依賴都沒有改。之後需求原文由 clarify-over-specs 改寫成同樣的讀法（FR-009、邊界-1），OOA 紀錄 S138、S162 重跑 2 換成新原文，`goToNext` 附註改成指向新的 FR-009 | S133、S138、S162；FR-003、故事 1 情境 9、AC-02；使用者決定；需求原文改寫 |
| 驗收 | R65 | 核對新加的 AC-17 時發現：重播、下一句、合併下一句、直接播放與拖動進度條讓影片從跟讀停下處再次播放時，沒有操作藏住提示與可以做的操作（`replay` 只藏住結果），AC-17「畫面沒有顯示跟讀的提示、按鈕與結果」走不通 | `Shadowing.replay`、`goToNext`、`mergeNext`、`userPlayed`、`userSeeked` 的附註加上開始播放時執行既有的 `shadowingScreen.hideShadowing()`，下次因跟讀停下時由 `stopAtSentenceEnd` 重新顯示；類別、成員與依賴都沒有改 | S136、S145、S152；Q3、AC-17 |
| 驗收 | R66 | `LinguaFlowService` 對 `Settings`、`VocabularyBook`，`Website` 對 `VocabularyBook` 的線，程式中不存在：設定與單字庫的規則在服務端，插件與網站只能以 API 取得內容（技術項） | 移除 [S79-L1]、[S79-L2]、[S40-L1、R7] 三條線，`LinguaFlowService` 附註寫明由服務保管；網站列出、刪除項目與詞彙量仍由服務端的 `VocabularyBook` 執行，操作不變 | plan.md 的結構決策；S26、S40、S79 |
| 驗收 | R67 | `ShadowingHistory` 對 `ShadowingRecord` 的關聯不成立：契約 `ShadowingSummary` 只回傳期間句數與總句數，前端拿不到逐筆紀錄（技術項） | 移除 [S161-L1]，附註寫明只拿得到各期間的句數；`totalCount`、`countIn` 不變 | `ShadowingSummary` 契約；S160、S161 |
| 驗收 | R68 | `AnswerComparison` 收 `ShadowingSentence`、回傳 `Word`，但比對在背景服務執行，內容腳本以訊息收送，只能傳文字與位置（技術項） | `unrecognizedWords` 改成收各條原文、聽到的內容與語言，回傳沒辨識到的位置，由 `Shadowing.showAnswer` 換成本句的單字；移除對 `Word`、`ShadowingSentence` 的線。重新走過對答案的驗收，標示的結果不變 | research.md 的 R-04；S148、S149、S154 |
| 驗收 | R69 | `VocabularyMarker` 對 `JapaneseTokenizer` 的線找不到需要它的行為：S19 的切詞由 `SubtitleSentence` 負責，標色只比對已切好的詞（技術項） | 移除這條線、建立時給定斷詞工具的附註與 C4 Context 標記；`SubtitleSentence`、`VocabularyBook`、`AnswerComparison` 對 `JapaneseTokenizer` 的線不變，抽換斷詞工具時標色仍不用改 | S19、S36、S89 |
| 驗收 | R70 | `DisplaySentence` 對 `CaptionSegment` 的線找不到需要它的行為：依所在字幕段推算的時間由 `SubtitleTrack` 接起各段後算出，顯示句建立時已有開始與結束時間（技術項） | 移除 [S94-L3]；`SubtitleTrack` 對 `CaptionSegment` 的線與 `DisplaySentence` 對 `WordTiming` 的線不變 | S94；20261218-234241/FR-026 |
| 驗收 | R71 | 使用者要求對主圖每個模式重新確認（2026-12-23）：`Dictionary` 標成 C1 Strategy，但換一套辭典來源後使用者感覺不出不同，不是不同種行為；查詢時只讀已匯入的內容，沒有用到第三方，也不是 Adapter（技術項） | 拿掉 `Dictionary`、`EcdictDictionary`、`WiktionaryDictionary`、`ExplanationQuery` 的 C1 角色、顏色與線、附註上的 C1，保留 R4 的介面讓來源能抽換；附註寫明只讀已匯入的內容。C1 沒有模式可以承接，不屬於套用 Form，先單獨修並存成 v9。類別、操作與線都沒有改 | 察覺判準 Rule 20、21；S20、S21、S86；20261125-220826/R-05；察覺紀錄第 4 輪 |
| 驗收 | R72 | `AiService`、`MachineTranslator`、`JapaneseTokenizer`、`SpeechRecognizer` 標成 C2–C5 Strategy，但換供應商後使用者感覺不出不同；執行時會用到第三方，而且它給的和我們要的不合（技術項） | 改成 Adapter，衝突編號接續為 C6–C9：目標、Adapter、Client 換標籤，新增第三方類別 `AnthropicClient`、`Translator`、`Kuromoji`、`SpeechRecognition` 與四條 Adapter 指向它們的線，Adapter 的附註改寫成委派；線上保留 C2–C5 供追溯。詳見對照表第 3 輪，存成 v10 | 察覺判準 Rule 20、21；S87–S89、S180；20261125-220826/R-07、R-10、R-12、R-21；20261221-205519/R-01、R-03；察覺紀錄第 4 輪 |
| 驗收 | R73 | `Microphone`、`BrowserMicrophone` 沒有標出模式：瀏覽器給的是音軌或錯誤，跟讀要的是有沒有允許、有沒有麥克風（技術項） | 新標 C10 Adapter，`BrowserMicrophone` 補列介面已有的三個操作與委派的附註，新增第三方類別 `MediaDevices` 與一條線；`Shadowing ..> Microphone` 維持原樣。詳見對照表第 3 輪，存成 v10 | 察覺判準 Rule 21；S144、S151；20261221-205519/R-01；察覺紀錄第 4 輪 |

## 四、驗收核對

| 情境 | 走到哪些元素 | 結果 |
|---|---|---|
| AC-01 | `Shadowing.turnOn` → `ShadowingSentence.startTime` → `Playback.playFrom` → `BilingualSubtitle.refresh` → `stopAtSentenceEnd` → `buttons` → `ShadowingScreen.showShadowingButtons` → `pressKey` → `showAnswer`、`replay`、`goToNext` → `turnOff` | R50、R52：播到一半打開時沒有操作讓字幕立刻藏住，關閉後也沒有操作恢復；重播、對答案、跳過這句的文字與能不能按沒有畫面操作承接 |
| AC-02 | `BilingualSubtitle.displaySentences` → `ShadowingSentence.absorbShortSentences` → `stopAtSentenceEnd` → `showAnswer` → `ShadowingResult`、`DisplaySentence.hasDialogue`；`goToNext` → `Playback.resume` → `stopAtSentenceEnd` | 走得通（R64 依使用者決定改過後：按「下一句」從停下處接著播放，播過「[Music]」，停在「Thank you.」；原本 S138 的讀法和 AC-02 矛盾） |
| AC-03 | `ShadowingStatus.isActive` → `ExplanationView.pointerMoved`、`HoverPause.pointerLeft`；`Shadowing.conditionsChanged` → `suspend` → `showShadowingSuspended` → `resume` → `replay` | R53：條件改變時沒有操作承接，也沒有畫面操作說明暫停作用的原因 |
| AC-04 | `startRecording` → `Microphone.requestPermission` → `SpeechRecognizer.recognize` → `Recording` → `ShadowingScreen.showRecordingTime` → `stopRecording` → `showAnswer` → `AnswerComparison.unrecognizedWords` → `ShadowingResult.isUnrecognized` | R48、R54、R55：錄音的內容與時間沒有操作寫入，停止錄音時沒有停止辨識，結果分不出是哪一個字 |
| AC-05 | `startRecording`、`stopRecording` → `Recording.isTimeUp`、`hasHeardContent` → `showNothingHeard` | 走得通（R48 改過後） |
| AC-06 | `startRecording` → `showSelfCheckReason` → `showAnswer`；`recordingInterrupted` → 再次 `startRecording` | R54：辨識服務中斷時沒有操作承接，只有麥克風中斷有 |
| AC-07、AC-14 | `mergeNext` → `ShadowingSentence.merge` → `Playback.playFrom` → `stopAtSentenceEnd`；`replay` → `showAnswer` → `ShadowingSentence.translations` | 走得通（R51、R55 改過後） |
| AC-08 | `mergeNext`、`goToNext` → `showAnswer` | 走得通 |
| AC-09 | `showAnswer` → `ShadowingCounter.count` → `ShadowingSink.add`；`Website` → `ShadowingHistory.countIn`、`totalCount`、`StatisticsPeriod.totalMinutes`、`previous`；`StudyTimer.count` | 走得通（R45、R46 改過後） |
| AC-10 | `ShadowingCounter.count` → `ShadowingSentence.isCounted`、`markCounted` → `replay`、`mergeNext` | 走得通（R46、R48 改過後） |
| AC-11 | `UnsentShadowing.add` → `resend` → `ShadowingStore.saveShadowing` → `ShadowingHistory.countIn` | R57：同一天的兩句語言與日期都相同，重送時分不出是不是同一筆 |
| AC-12 | `absorbShortSentences` → `DisplaySentence.getWords`；`AnswerComparison.unrecognizedWords` → `JapaneseTokenizer` | R47：`Language.isSameWording` 拿不到斷詞工具 |
| AC-13 | `Shadowing.conditionsChanged` → `unavailableReason` → `showShadowingUnavailable`、`showShadowingSwitch` | R53：跟讀關閉時條件改變，沒有操作讓「跟讀」變成不能按或恢復可以按 |

## 五、預設表

需求問題的預設（設計的事不進預設表，見第六節）。

| Q# | 發現於 | 原文 | 狀態 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|
| Q1 | OOA | S132 | 已解決 | 同時有好幾個條件不成立時，只說明原文條件順序中最前面的一個（使用者確認照預設） | — | — |
| Q2 | OOA | S134 | 已解決 | 短句後面接著沒有對白的字幕（例如「[Music]」）時不併入也不計單字數，往後找下一條有對白的顯示句，間隔也算到那一條（使用者確認照預設） | — | — |
| Q3 | OOA | S136 | 已解決 | 顯示結果後按「重播」，播完再次停下時才出現提示與按鈕（使用者確認照預設） | — | — |
| Q4 | OOA | S157 | 已解決 | 合併的句子計入後，拖到合併範圍內的另一句不算離開，再對答案不重複計入（使用者確認照預設） | — | — |
| Q5 | OOA | S173、S176 | 已解決 | 念到一半麥克風或辨識服務中斷時，不比對已聽到的內容，只顯示原文與翻譯；仍計入跟讀句數（使用者確認照預設） | — | — |
| Q6 | Ⓑ | S137、S165、S166 | 已解決 | 對答案時翻譯失敗或無法翻成母語，和平常的字幕相同，只顯示原文與「翻譯失敗」或「無法翻譯這個語言」（使用者確認照預設） | — | — |

## 六、沒套的候選與設計決定

衝突表上有、對照表沒有套成的衝突，察覺紀錄沒套的候選，以及精煉紀錄、對照表、架構紀錄的設計決定；設計決定由各步依判準決定，不是待確認的問題。

| 步驟 | 輪 | 類型 | 候選或要決定的事 | 原文 | 理由、預設或決定 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|---|
| Ⓒ 前半 | 1 | 沒有衝突 | 衝突 1 的 查辭典（Template Method） | — | 「這多道行為之間有部分重複」：S20、S21 沒有寫各辭典查詢共有的流程 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 衝突 2 的 請 AI 解釋（Template Method） | — | 「這多道行為之間有部分重複」：S87 只寫換供應商，沒有寫共有的流程 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 衝突 3 的 機器翻譯（Template Method） | — | 「這多道行為之間有部分重複」：S88 只寫抽換，沒有寫共有的流程 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 衝突 4 的 日文斷詞（Template Method） | — | 「這多道行為之間有部分重複」：S89 只寫抽換，沒有寫共有的流程 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 讀取 YouTube（Strategy） | — | 「且未來會持續擴充新的行為」「擴充新的〈行為〉時，不必修改既有的〈Context〉」：S90 是改版後舊的讀法不再用，沒有新舊並存的多種讀法 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 畫面呈現與操作（Strategy） | — | 「且未來會持續擴充新的行為」「擴充新的〈行為〉時，不必修改既有的〈Context〉」：S91 是改掉舊的呈現，沒有新舊並存 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 各部分獨立（Facade） | — | 「類別/介面之間的關係錯綜複雜」「Client 為了〈某意圖〉，被迫了解和與〈A, B, C, D〉的個介面互動」：S92 只要求改一部分不動其他部分 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 切詞（Strategy） | — | 「且未來會持續擴充新的行為」「擴充新的〈行為〉時，不必修改既有的〈Context〉」：沒有設計需求指名切詞方式（S89 指名的是斷詞工具） | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 查詢結果的處理（Chain of Responsibility） | — | 「且未來會持續擴充新的〈輸入參數〉類型及對應處理方式」「擴充新的〈輸入參數〉類型時，不必修改既有的〈Context〉」：S86–S92 沒有指名查詢結果的種類 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 開關狀態（State） | — | 「擴充新的〈狀態〉時，不必修改既有的〈Context〉」：S3 只有開與關，沒有設計需求指名開關的狀態 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 切換開關後的反應（Observer） | — | 「擴充新的〈觀察者〉時，不必修改既有的〈Context〉」：S3 沒有設計需求指名要增加反應 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 暫停狀態（State） | — | 「擴充新的〈狀態〉時，不必修改既有的〈Context〉」：S13–S16 沒有設計需求指名暫停狀態 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 統計期間（Strategy） | — | 「且未來會持續擴充新的行為」「擴充新的〈行為〉時，不必修改既有的〈Context〉」：S55 只有每天、每週、每月 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 只有一份的物件（Singleton） | — | 「被創建時，需消耗十分昂貴的資源」「存在多位 Client 可能併發依賴〈Instance〉而因此同時併發創建」：S2、S4 只寫狀態共用，沒有寫建立成本與併發建立 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 服務無法連線與多分頁（Proxy） | — | 「希望能不修改〈RealSubject〉的既有程式碼」「不必修改〈Subject〉介面的定義」：S53、S54、S61 只寫要加的行為，沒有寫既有程式或介面不能改 | — | — |
| Ⓒ 前半 | 2 | 沒有衝突 | 字幕句的切法：`SubtitleTrack.splitIntoSentences`（Strategy） | — | 「且未來會持續擴充新的行為」「擴充新的〈切法〉時，不必修改既有的〈SubtitleTrack〉」：這次沒有設計需求指名字幕句的切法；起點快照的 `SubtitleTrack.merge`（S7 最多合併 4 段）被 S93 取代，是把舊的改掉，不是新舊並存，增量擴充的第 1 項不成立 | — | — |
| Ⓒ 前半 | 2 | 沒有衝突 | 每行字數：`Language.charsPerLine`（各句型的「好比」） | — | 「且未來會持續擴充新的行為」：S93 只給三種文字的每行字數，沒有設計需求指名文字；起點快照沒有舊做法 | — | — |
| Ⓒ 前半 | 2 | 沒有衝突 | 顯示句的出現與消失時間：`DisplaySentence.startTime`、`endTime`（Strategy） | — | 同上：S94 只寫兩種算法，沒有設計需求指名時間的算法；起點快照依 S7 的整句時間顯示，被 S94 取代 | — | — |
| Ⓒ 前半 | 2 | 沒有衝突 | 請 AI 解釋的依據：`ExplanationQuery.askAi`、`AiService.explain`（Strategy） | — | 「且未來會持續擴充新的行為」：S103 只寫插件與網站兩種依據，沒有設計需求指名請 AI 的依據；AI 供應商的抽換是既有的 C2，這次沒有多出供應商 | — | — |
| Ⓒ 前半 | 2 | 沒有衝突 | 顯示字幕翻譯與設定改變後的更新：`BilingualSubtitle.show`、`applyDisplaySettings`（Observer） | — | 「〈多個類別，如 A, B, C〉都需要執行一些行為來響應此事件」：S105 只有插件字幕要響應，解釋面板的機器翻譯與解釋不受影響；「擴充新的〈觀察者〉時，不必修改既有的〈Context〉」：沒有設計需求指名要增加響應 | — | — |
| Ⓒ 前半 | 2 | 沒有衝突 | 切換狀態時加不加例句：`VocabularyCollector.switchStatus`（Strategy） | — | 「在〈切換狀態〉中可抽換多種行為之一」：S101 只是依切換方向與字幕是否自動翻譯多一個條件，不是可抽換的做法；也沒有設計需求指名 | — | — |
| Ⓒ 前半 | 2 | 沒有衝突 | 辭典的匯入：`Dictionary.import`（Strategy） | — | 「在〈匯入辭典〉中可抽換多種行為之一」：S109 一次指令匯入辭典，英文與日文辭典都要匯入，不是從中選一種；只剩「擴充新的〈辭典〉時，不必修改既有的〈Context〉」一句（辭典可抽換是既有 C1 的設計需求 S86），只有一個 Force | — | — |
| Ⓒ 前半 | 2 | 沒有衝突 | 分頁的空狀態：`Website.showEmptyTab`（Strategy） | — | 「且未來會持續擴充新的行為」：S108 只寫片語分頁的說明，沒有設計需求指名分頁的種類 | — | — |
| Ⓒ 前半 | 2 | 沒有衝突 | 只有一份：`PluginDisplaySettings`（Singleton） | — | 「被創建時，需消耗十分昂貴的資源」「存在多位 Client 可能併發依賴〈PluginDisplaySettings〉而因此同時併發創建」：S104、S106 只寫只有一份、所有分頁共用，沒有寫建立成本與併發建立 | — | — |
| Ⓒ 前半 | 3 | 沒有衝突 | 衝突 5 的 語音辨識（Template Method） | — | 「這多道行為之間有部分重複」：S180 只寫抽換辨識服務，S148 也只寫以當前學習語言辨識，沒有寫各套服務共有的流程 | — | — |
| Ⓒ 前半 | 3 | 沒有衝突 | 相同寫法的判斷：`AnswerComparison.isSameWording`（Strategy） | — | 「在〈判斷相同寫法〉中可抽換多種行為之一」：S149 的各種寫法都要視為相同，是全部都要檢查，不是從中選一種；「擴充新的〈寫法〉時，不必修改既有的〈AnswerComparison〉」：設計需求 S180 沒有指名寫法，起點快照也沒有比對的舊做法 | — | — |
| Ⓒ 前半 | 3 | 沒有衝突 | 跟讀的階段：`Shadowing` 的各個操作與 `buttons`（State） | — | 「擴充新的〈狀態〉時，不必修改既有的〈跟讀 Shadowing〉」：設計需求 S180 沒有指名跟讀的階段，起點快照沒有跟讀的舊做法，增量擴充的第 1 項不成立；只剩狀態型一個 Force（S139、S143、S145） | — | — |
| Ⓒ 前半 | 3 | 沒有衝突 | 自己核對的原因：`Shadowing.startRecording`、`recordingInterrupted`（各句型的「好比」） | — | 「且未來會持續擴充新的行為」：S151 只列出五種原因的說明與能不能重試，都是自己核對原因表的值，設計需求 S180 沒有指名自己核對的原因 | — | — |
| Ⓒ 前半 | 3 | 沒有衝突 | 跟讀作用中時其他類別的反應：`Shadowing.isActive`、`BilingualSubtitle.refresh`（Observer） | — | 「〈多個類別，如 A, B, C〉都需要執行一些行為來響應此事件」：S135、S142 只有字幕要立刻藏住或恢復，S140、S141 的滑鼠暫停、標色與解釋是之後被操作時才判斷跟讀是否作用中；「擴充新的〈觀察者〉時，不必修改既有的〈Shadowing〉」：設計需求 S180 沒有指名 | — | — |
| Ⓒ 前半 | 3 | 沒有衝突 | 按鍵與操作的對應：`Shadowing.pressKey`（Command） | — | 「我們希望能動態設定操作 1 & 2 的行為」：S139、S145、S152 寫明每個按鍵固定的操作，沒有要能設定；「當擴充新的〈Receiver〉」：設計需求 S180 沒有指名按鍵 | — | — |
| Ⓒ 前半 | 3 | 沒有衝突 | 使用條件的檢查：`Shadowing.unavailableReason`（Chain of Responsibility） | — | 「系統得先解析〈輸入參數〉的類型，每類對應的處理方式不同」：S132 是每個條件都要成立，不是依輸入的類型選一種處理；「擴充新的〈輸入參數〉類型」：設計需求 S180 沒有指名使用條件 | — | — |
| Ⓒ 前半 | 3 | 沒有衝突 | 暫存與補送跟讀句數：`UnsentShadowing.add`、`resend`（Proxy） | — | 「希望能不修改〈RealSubject〉的既有程式碼」：S159 只寫無法連線時暫存與補送，沒有要求不能修改送出或保存的程式；「不必修改〈Subject〉介面的定義」：同樣沒有寫 | — | — |
| Ⓒ 前半 | 3 | 沒有衝突 | 麥克風的權限：`Microphone.requestPermission`、`Shadowing.startRecording`（Proxy） | — | 「希望能不修改〈RealSubject〉的既有程式碼」：S144 只寫第一次按「開始錄音」時由瀏覽器要求權限，沒有要求不能修改麥克風的程式；「不必修改〈Subject〉介面的定義」：同樣沒有寫 | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 查辭典：`Dictionary.explain`（Strategy、Chain of Responsibility、Adapter） | — | Strategy「在〈查辭典〉中可抽換多種行為之一」「擴充新的〈行為〉時，不必修改既有的〈Context〉」：S86 換的是辭典的來源，換過去使用者做的事一樣，看到的仍是 S20 的母語辭典解釋，是同一種行為；S21 的英文與日文是依字幕語言查對應的那一套，不是互相抽換。Chain of Responsibility「且未來會持續擴充新的〈輸入參數〉類型及對應處理方式」：設計需求 S86 只指名辭典的來源，沒有指名字幕語言，只剩擴充性一個 Force。Adapter「使得〈Adaptee〉不相容、無法實作〈目標〉介面」：20261125-220826/R-05 寫查詢時只讀本機資料庫，S20 的查詢執行時沒有用到第三方。Ⓑ 的 R4 讓 `ExplanationQuery` 只依賴 `Dictionary` 介面，這個結構不是任何一張卡的 Form | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 請 AI 解釋：`AiService.explain`（Strategy） | — | 「在〈操作〉中可抽換多種行為之一，好比〈行為1〉, 〈行為2〉…（不同種行為）」「擴充新的〈行為〉時，不必修改既有的〈Context〉」：S87 寫的是換成另一家 AI 供應商，使用者一樣是要求後拿到一份依原句以母語寫的解釋（S20），感覺不出是哪一家，只是背後改由別人來提供，是同一種行為 | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 請 AI 解釋：`AiService.explain`（Proxy） | — | 「希望能不修改〈RealSubject〉的既有程式碼」「不必修改〈Subject〉介面的定義，也能輕鬆添加存取控制」：S23 只寫超過 15 秒沒有結果時當作失敗，S87 要求的是抽換服務，都沒有寫要在不改既有程式與介面的情況下添加控制 | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 機器翻譯：`MachineTranslator.translate`（Strategy） | — | 「在〈操作〉中可抽換多種行為之一，好比〈行為1〉, 〈行為2〉…（不同種行為）」「擴充新的〈行為〉時，不必修改既有的〈Context〉」：S88 只寫機器翻譯的服務要能抽換，換過去之後使用者看到的一樣是母語翻譯（S5、S21），只是背後改由別人來提供，是同一種行為 | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 機器翻譯：`MachineTranslator.translate`（Factory Method） | — | 「由於〈產品〉在使用上的一些限制，迫使你必須在 (1) 適當的時機才能創建它」「在擴充〈產品〉的種類時，不必修改〈Context〉」：S5、S9、S10 沒有寫翻譯器的建立有什麼限制，要有使用者操作才能建立這件事只寫在 20261125-220826/R-10，技術研究不能用來證明這一句；設計需求 S88 指名的是抽換翻譯服務，沒有指名擴充翻譯器的種類 | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 日文斷詞：`JapaneseTokenizer.tokenize`、`JapaneseTokenizer.readingOf`（Strategy） | — | 「在〈日文斷詞〉中可抽換多種行為之一」「擴充新的〈行為〉時，不必修改既有的〈Context〉」：設計需求 S89 要求換工具時點選單位與讀音的規則都不變，使用者感覺不出差別，是同一種行為由別人提供；S89 也只寫抽換，沒有寫增加 | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 語音辨識的服務：`SpeechRecognizer.recognize`（Strategy） | — | 「在〈辨識〉中可抽換多種行為之一，好比〈行為1〉,〈行為2〉…（不同種行為）」：S180 的抽換是換成另一套辨識服務，換過去後使用者仍是念一句、看到聽到的內容與沒辨識到的字（S148），感覺不出不同，是同一種行為；「擴充新的〈行為〉時，不必修改既有的〈Context〉」：同一個標準，S180 多的是另一個提供者，不是新的行為 | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 相同寫法的判斷：`AnswerComparison.isSameWording`（Strategy、Adapter） | — | Strategy「在〈判斷相同寫法〉中可抽換多種行為之一」：S149 的各種寫法都要視為相同，是全部都要檢查，不是從中選一種；「擴充新的〈寫法〉時，不必修改既有的〈AnswerComparison〉」：設計需求 S180 沒有指名寫法，起點快照也沒有比對的舊做法。Adapter「希望重複利用〈to-words〉的〈把數字轉成文字〉，來實現〈比對〉的意圖」：S149 只寫數字的文字與數字寫法視為相同，沒有寫要用外部的東西，20261221-205519/R-04 不能證明這一句；「不能修改〈目標〉介面」：原文沒有寫；只剩相容性一個 Force | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 跟讀的階段：`Shadowing` 的各個操作與 `availableActions`（State） | — | 「擴充新的〈狀態〉時，不必修改既有的〈跟讀 Shadowing〉」：設計需求 S180 沒有指名跟讀的階段，起點快照沒有跟讀的舊做法，增量擴充的第 1 項不成立；只剩狀態型一個 Force（S139、S143、S145） | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 自己核對的原因：`Shadowing.startRecording`、`recordingInterrupted`（Strategy） | — | 「且未來會持續擴充新的行為」「擴充新的〈行為〉時，不必修改既有的〈Context〉」：S151 只列出五種原因，設計需求 S180 沒有指名自己核對的原因，起點快照也沒有舊做法 | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 跟讀作用中時其他類別的反應：`ShadowingStatus.isActive`、`BilingualSubtitle.refresh`、`ExplanationView.close`（Observer、Proxy） | — | Observer「擴充新的〈觀察者〉or〈響應式行為〉時，不必修改既有的〈跟讀 Shadowing〉」：設計需求 S180 沒有指名要增加反應，起點快照也沒有舊做法；只剩響應式一個 Force（S135 藏住字幕、S141 關閉已開啟的面板、S142 恢復字幕）。Proxy「希望能不修改〈解釋檢視、單字庫〉的既有程式碼」「不必修改〈Subject〉介面的定義」：S141 只寫跟讀開啟時不得查詢與加入，沒有寫不能改；只剩存取控制一個 Force | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 按鍵與操作的對應：`PluginUi.pressShadowingKey`、`shadowingButtons`（Command） | — | 「我們希望能動態設定操作 1 & 2 的行為」：S139、S145、S152 寫明每個按鍵固定的操作，沒有要能設定；「當擴充新的〈Receiver〉」：設計需求 S180 沒有指名按鍵 | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 使用條件的檢查：`Shadowing.unavailableReason`（Chain of Responsibility、Proxy） | — | Chain of Responsibility「系統得先解析〈輸入參數〉的類型，每類對應的處理方式不同」：S132 是每個條件都要成立，不是依輸入的類型選一種處理；「擴充新的〈輸入參數〉類型」：設計需求 S180 沒有指名使用條件。Proxy「希望能不修改〈跟讀 Shadowing〉的既有程式碼」「不必修改〈Subject〉介面的定義」：S132 只寫條件，沒有寫不能改；只剩存取控制一個 Force | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 暫存與補送跟讀句數：`UnsentShadowing.add`、`resend`（State、Proxy） | — | State「會引起多道行為上的變化」：S159 只有送出一道行為受連不連得上影響；「擴充新的〈狀態〉時，不必修改既有的〈Context〉」：設計需求 S180 沒有指名。Proxy「希望能不修改〈LinguaFlow 服務〉的既有程式碼」「不必修改〈Subject〉介面的定義」：S159 只寫暫存與補送，沒有寫不能改；只剩存取控制一個 Force | — | — |
| Ⓒ 前半 | 4 | 沒有衝突 | 衝突 10 的 麥克風的權限（Adapter） | — | 「不能修改〈麥克風 Microphone〉介面」：設計需求 S180 只指名辨識服務會抽換，沒有寫麥克風；S144 也沒有寫。另外兩句已成立，不影響衝突 10 | — | — |
| Ⓑ | 1 | 設計決定 | 再把 `Shadowing` 的錄音拆成另一個類別 | S144–S151、S180 | 不拆：S180 點名的是跟讀流程，錄音的開始與停止是流程的一段，按鈕、重播與對答案都要一起判斷；計入與比對已依主體拆出 | 新增一個錄音流程類別，和 `Shadowing` 互相詢問能不能按 | Ⓑ |
| Ⓑ | 1 | 設計決定 | 麥克風收到的聲音怎麼交給辨識服務 | S144、S148 | 不畫：收音由 `SpeechRecognizer` 的實作自己開始與停止，`Microphone` 只管權限與有沒有麥克風 | `Microphone` 新增開始與停止收音，`SpeechRecognizer.recognize` 多一個聲音的參數 | Ⓑ |
| Ⓑ | 1 | 設計決定 | `ShadowingStatus` 只有一個查詢 | S140「影片因跟讀而停下時」 | `HoverPause` 也問 `isActive`：跟讀作用中而影片在播放時沒有平常的字幕可以移入，結果和只在停下時判斷相同 | 新增 `isPausedByShadowing()`，`HoverPause` 另依賴一個抽象 | Ⓑ |
| Ⓑ | 1 | 設計決定 | 使用條件由跟讀自己判斷，不和 `StudyTimer` 共用 | S132「這些條件與學習時間的計時條件相同」 | 不做：計時沒有要說明的原因，也多了播放中與暫記的條件，需求已滿足 | 抽出共用的使用條件類別，`StudyTimer.count` 與 `unavailableReason` 改呼叫它 | Ⓑ |
| Ⓒ 後半 | 2 | 設計決定 | `AnswerComparison` 要不要標成 C4 Strategy 的 Context | S149「日文中讀音相同但寫法不同的詞」、S89 的斷詞工具可抽換 | 不標：這一輪的衝突表只有衝突 5，C4 的抽象 `JapaneseTokenizer` 已經存在，`AnswerComparison` 只是多一個使用的一方，以 R59 改成同樣由外部給定就夠 | `AnswerComparison` 多一個 `«C4 Context»`，類別與線都不變 | Ⓒ 前半 |
| Ⓒ 後半 | 3 | 設計決定 | kuromoji 的 Adaptee 叫什麼 | 無 | 叫 `Kuromoji`，不用它真正的類別名 `Tokenizer`：主圖的 `SubtitleSentence.splitIntoWords`、`VocabularyBook` 的附註都以 `tokenizer` 稱呼 `JapaneseTokenizer`，加一個 `Tokenizer` 會讀成業務規則直接用第三方；函式庫名也是它自己的名稱，附註寫出它是 kuromoji 的 Tokenizer | 改名 `Tokenizer`，並把這兩處附註的 `tokenizer` 改寫成 `japaneseTokenizer` | Ⓒ 後半 |
| Ⓒ 後半 | 3 | 設計決定 | `AnthropicClient` 要列哪個操作 | S20、S87 | 列 `messages`：研究寫的是呼叫 Claude API 的 Messages（20261125-220826/R-07），`AnthropicClient` 上取得它的操作就是 `messages()`；程式為了備援模型走 `beta().messages()`，是同一種能力 | 另畫 SDK 的 `MessageService` 與它的 `create`，多一個第三方類別與一條線 | Ⓒ 後半 |
| Ⓒ 後半 | 3 | 設計決定 | `WebSpeechRecognizer` 也用到瀏覽器的麥克風，要不要連到 `MediaDevices` | S144、S148 | 不另畫第二個麥克風，也不加線：`MediaDevices` 是唯一代表瀏覽器麥克風的類別，C9 的卡只有一個 Adaptee，收音的音軌寫在 `WebSpeechRecognizer` 與 `MediaDevices` 的附註，模組圖以標 [Ⓓ] 的灰線畫出這個依賴 | 加一條 `WebSpeechRecognizer --> MediaDevices`，語音辨識插件會依賴麥克風模組 | Ⓒ 後半 |
| Ⓒ 後半 | 3 | 設計決定 | `BrowserMicrophone.hasPermission` 用的權限查詢要不要另畫一個 Adaptee | S144 | 不畫：它和 `MediaDevices` 都是瀏覽器的麥克風權限，C10 的卡只有一個 Adaptee，研究也只寫了 `getUserMedia`；附註只寫轉接的內容 | 新增灰色的 `Permissions` 與 `BrowserMicrophone --> "1" Permissions` | Ⓒ 後半 |
| Ⓒ 後半 | 3 | 設計決定 | `Shadowing ..> Microphone` 要不要照卡改成關聯 | S144 | 不改：這次限定既有的線不變，只補標 C10；`Shadowing` 認得的已經是目標介面，Adapter 能不能抽換不受影響 | 改成 `Shadowing --> Microphone`，並在 `Shadowing` 的附註寫麥克風由外部在建立時給定 | Ⓒ 後半 |
| Ⓓ | 1 | 設計決定 | 跟讀流程與比對要不要各自成一個 Level 0 | S180「抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則」 | 放在同一個模組：`Shadowing` 要叫 `AnswerComparison` 比對，`AnswerComparison` 又要讀 `ShadowingSentence` 的原文，分開會形成循環；兩者都不認得辨識服務，S180 仍然滿足 | 另成「比對」模組，`AnswerComparison` 改收詞的清單，不再認得 `ShadowingSentence` | Ⓑ |
| Ⓓ | 1 | 設計決定 | 跟讀句數要不要和跟讀分開 | S180「跟讀句數」、S179「與學習時間分開保存」 | 分開：紀錄、補送與統計由網站和本機服務使用，和跟讀的流程不是同一個變化 | 併進跟讀，網站與本機服務改為依賴跟讀模組 | Ⓓ |
| Ⓓ | 1 | 設計決定 | `ShadowingCounter` 放跟讀還是跟讀句數 | S156、S157 | 放在跟讀：判定要讀 `ShadowingSentence` 與 `Recording`，放進跟讀句數會和跟讀互相依賴；和計時判定 `StudyTimer` 放在字幕部分的做法相同 | 放進跟讀句數，兩個模組形成循環，要再抽出一層抽象 | Ⓓ |
| Ⓓ | 1 | 設計決定 | `ShadowingStatus` 放哪裡 | S135、S140、S141 | 放在設定與語言：字幕、解釋檢視與單字庫都要問，放在跟讀會讓這三個部分指回跟讀、形成循環 | 另成一個只有這個抽象的 Level 0 模組，設定檔與總覽多一個模組 | Ⓓ |
| Ⓓ | 1 | 設計決定 | `BrowserMicrophone` 放哪裡 | S144、S151；C-DOM-01 | 自成 Level 3 麥克風模組：它是邊界類別，不能留在 Level 0；S180 只說辨識服務會抽換，沒有說麥克風，所以不放進語音辨識插件 | 併進語音辨識插件，抽換辨識服務時麥克風的權限也要重寫 | Ⓓ |
| Ⓓ | 1 | 設計決定 | 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| Ⓓ | 2 | 設計決定 | 跟讀流程與比對要不要各自成一個 Level 0 | S180「抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則」 | 放在同一個模組：`Shadowing` 要叫 `AnswerComparison` 比對，`AnswerComparison` 又要讀 `ShadowingSentence` 的原文，分開會形成循環；兩者都不認得辨識服務，S180 仍然滿足 | 另成「比對」模組，`AnswerComparison` 改收詞的清單，不再認得 `ShadowingSentence` | Ⓑ |
| Ⓓ | 2 | 設計決定 | 跟讀句數要不要和跟讀分開 | S180「跟讀句數」、S179「與學習時間分開保存」 | 分開：紀錄、補送與統計由網站和本機服務使用，和跟讀的流程不是同一個變化 | 併進跟讀，網站與本機服務改為依賴跟讀模組 | Ⓓ |
| Ⓓ | 2 | 設計決定 | `ShadowingCounter` 放跟讀還是跟讀句數 | S156、S157 | 放在跟讀：判定要讀 `ShadowingSentence` 與 `Recording`，放進跟讀句數會和跟讀互相依賴；和計時判定 `StudyTimer` 放在字幕部分的做法相同 | 放進跟讀句數，兩個模組形成循環，要再抽出一層抽象 | Ⓓ |
| Ⓓ | 2 | 設計決定 | `ShadowingStatus` 放哪裡 | S135、S140、S141 | 放在設定與語言：字幕、解釋檢視與單字庫都要問，放在跟讀會讓這三個部分指回跟讀、形成循環 | 另成一個只有這個抽象的 Level 0 模組，設定檔與總覽多一個模組 | Ⓓ |
| Ⓓ | 2 | 設計決定 | `BrowserMicrophone` 放哪裡 | S144、S151；C-DOM-01 | 自成 Level 3 麥克風模組：它是邊界類別，不能留在 Level 0；S180 只說辨識服務會抽換，沒有說麥克風，所以不放進語音辨識插件 | 併進語音辨識插件，抽換辨識服務時麥克風的權限也要重寫 | Ⓓ |
| Ⓓ | 2 | 設計決定 | 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| Ⓓ | 2 | 設計決定 | 跟讀的操作怎麼交給畫面 | S139、S145、S152、S91 | 以列舉 `ShadowingAction` 回答目前可以做的操作，錄音的狀態另用 `RecordingStatus`：畫面自己決定五個按鈕、文字與按鍵，錄音的開始與停止要不要是同一個按鈕也由畫面決定 | 每個操作各一個能不能執行的查詢，`Shadowing` 多六個查詢，畫面逐一詢問 | Ⓑ |
| Ⓓ | 2 | 設計決定 | `ShadowingButton` 放哪裡 | S145、S152；C-DOM-01 | 放在 Level 3 插件畫面：文字、按鍵與順序只屬於呈現與操作方式，網站沒有跟讀 | 併進 `PluginUi`，少一個類別，五個按鈕的資料散在畫面的操作裡 | Ⓓ |
| Ⓓ | 3 | 設計決定 | 跟讀流程與比對要不要各自成一個 Level 0 | S180「抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則」 | 放在同一個模組：`Shadowing` 要叫 `AnswerComparison` 比對，`AnswerComparison` 又要讀 `ShadowingSentence` 的原文，分開會形成循環；兩者都不認得辨識服務，S180 仍然滿足 | 另成「比對」模組，`AnswerComparison` 改收詞的清單，不再認得 `ShadowingSentence` | Ⓑ |
| Ⓓ | 3 | 設計決定 | 跟讀句數要不要和跟讀分開 | S180「跟讀句數」、S179「與學習時間分開保存」 | 分開：紀錄、補送與統計由網站和本機服務使用，和跟讀的流程不是同一個變化 | 併進跟讀，網站與本機服務改為依賴跟讀模組 | Ⓓ |
| Ⓓ | 3 | 設計決定 | `ShadowingCounter` 放跟讀還是跟讀句數 | S156、S157 | 放在跟讀：判定要讀 `ShadowingSentence` 與 `Recording`，放進跟讀句數會和跟讀互相依賴；和計時判定 `StudyTimer` 放在字幕部分的做法相同 | 放進跟讀句數，兩個模組形成循環，要再抽出一層抽象 | Ⓓ |
| Ⓓ | 3 | 設計決定 | `ShadowingStatus` 放哪裡 | S135、S140、S141 | 放在設定與語言：字幕、解釋檢視與單字庫都要問，放在跟讀會讓這三個部分指回跟讀、形成循環 | 另成一個只有這個抽象的 Level 0 模組，設定檔與總覽多一個模組 | Ⓓ |
| Ⓓ | 3 | 設計決定 | `BrowserMicrophone` 放哪裡 | S144、S151；C-DOM-01 | 自成 Level 3 麥克風模組：它是邊界類別，不能留在 Level 0；S180 只說辨識服務會抽換，沒有說麥克風，所以不放進語音辨識插件 | 併進語音辨識插件，抽換辨識服務時麥克風的權限也要重寫 | Ⓓ |
| Ⓓ | 3 | 設計決定 | 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| Ⓓ | 3 | 設計決定 | 跟讀的操作怎麼交給畫面 | S139、S145、S152、S91 | 以列舉 `ShadowingAction` 回答目前可以做的操作，錄音的狀態另用 `RecordingStatus`：畫面自己決定五個按鈕、文字與按鍵，錄音的開始與停止要不要是同一個按鈕也由畫面決定 | 每個操作各一個能不能執行的查詢，`Shadowing` 多六個查詢，畫面逐一詢問 | Ⓑ |
| Ⓓ | 3 | 設計決定 | `ShadowingButton` 放哪裡 | S145、S152；C-DOM-01 | 放在 Level 3 插件畫面：文字、按鍵與順序只屬於呈現與操作方式，網站沒有跟讀 | 併進 `PluginUi`，少一個類別，五個按鈕的資料散在畫面的操作裡 | Ⓓ |
| Ⓓ | 4 | 設計決定 | 跟讀流程與比對要不要各自成一個 Level 0 | S180「抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則」 | 放在同一個模組：`Shadowing` 要叫 `AnswerComparison` 比對，`AnswerComparison` 又要讀 `ShadowingSentence` 的原文，分開會形成循環；兩者都不認得辨識服務，S180 仍然滿足 | 另成「比對」模組，`AnswerComparison` 改收詞的清單，不再認得 `ShadowingSentence` | Ⓑ |
| Ⓓ | 4 | 設計決定 | 跟讀句數要不要和跟讀分開 | S180「跟讀句數」、S179「與學習時間分開保存」 | 分開：紀錄、補送與統計由網站和本機服務使用，和跟讀的流程不是同一個變化 | 併進跟讀，網站與本機服務改為依賴跟讀模組 | Ⓓ |
| Ⓓ | 4 | 設計決定 | `ShadowingCounter` 放跟讀還是跟讀句數 | S156、S157 | 放在跟讀：判定要讀 `ShadowingSentence` 與 `Recording`，放進跟讀句數會和跟讀互相依賴；和計時判定 `StudyTimer` 放在字幕部分的做法相同 | 放進跟讀句數，兩個模組形成循環，要再抽出一層抽象 | Ⓓ |
| Ⓓ | 4 | 設計決定 | `ShadowingStatus` 放哪裡 | S135、S140、S141 | 放在設定與語言：字幕、解釋檢視與單字庫都要問，放在跟讀會讓這三個部分指回跟讀、形成循環 | 另成一個只有這個抽象的 Level 0 模組，設定檔與總覽多一個模組 | Ⓓ |
| Ⓓ | 4 | 設計決定 | `BrowserMicrophone` 放哪裡 | S144、S151；C-DOM-01 | 自成 Level 3 麥克風模組：它是邊界類別，不能留在 Level 0；S180 只說辨識服務會抽換，沒有說麥克風，所以不放進語音辨識插件 | 併進語音辨識插件，抽換辨識服務時麥克風的權限也要重寫 | Ⓓ |
| Ⓓ | 4 | 設計決定 | 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| Ⓓ | 4 | 設計決定 | 跟讀的操作怎麼交給畫面 | S139、S145、S152、S91 | 以列舉 `ShadowingAction` 回答目前可以做的操作，錄音的狀態另用 `RecordingStatus`：畫面自己決定五個按鈕、文字與按鍵，錄音的開始與停止要不要是同一個按鈕也由畫面決定 | 每個操作各一個能不能執行的查詢，`Shadowing` 多六個查詢，畫面逐一詢問 | Ⓑ |
| Ⓓ | 4 | 設計決定 | `ShadowingButton` 放哪裡 | S145、S152；C-DOM-01 | 放在 Level 3 插件畫面：文字、按鍵與順序只屬於呈現與操作方式，網站沒有跟讀 | 併進 `PluginUi`，少一個類別，五個按鈕的資料散在畫面的操作裡 | Ⓓ |
| Ⓓ | 5 | 設計決定 | 跟讀流程與比對要不要各自成一個 Level 0 | S180「抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則」 | 放在同一個模組：兩者都是 S180 要維持不修改的規則，沒有句子要求比對單獨交付或抽換；R68 之後 `AnswerComparison` 只收送文字與位置，分開已不會形成循環，但多一個模組沒有需求依據 | 另成「比對」模組，設定檔與總覽多一個模組，跟讀多一條依賴線 | Ⓓ |
| Ⓓ | 5 | 設計決定 | 跟讀句數要不要和跟讀分開 | S180「跟讀句數」、S179「與學習時間分開保存」 | 分開：紀錄、補送與統計由網站和本機服務使用，和跟讀的流程不是同一個變化 | 併進跟讀，網站與本機服務改為依賴跟讀模組 | Ⓓ |
| Ⓓ | 5 | 設計決定 | `ShadowingCounter` 放跟讀還是跟讀句數 | S156、S157 | 放在跟讀：判定要讀 `ShadowingSentence` 與 `Recording`，放進跟讀句數會和跟讀互相依賴；和計時判定 `StudyTimer` 放在字幕部分的做法相同 | 放進跟讀句數，兩個模組形成循環，要再抽出一層抽象 | Ⓓ |
| Ⓓ | 5 | 設計決定 | `ShadowingStatus` 放哪裡 | S135、S140、S141 | 放在設定與語言：字幕、解釋檢視與單字庫都要問，放在跟讀會讓這三個部分指回跟讀、形成循環 | 另成一個只有這個抽象的 Level 0 模組，設定檔與總覽多一個模組 | Ⓓ |
| Ⓓ | 5 | 設計決定 | `BrowserMicrophone`、`MediaDevices` 放哪裡 | S144、S151；C-DOM-01 | 自成 Level 3 麥克風模組：它們是外部的麥克風與它的轉接，不能留在 Level 0；S180 只說辨識服務會抽換，沒有說麥克風，所以不放進語音辨識插件 | 併進語音辨識插件，抽換辨識服務時麥克風的權限也要重寫 | Ⓓ |
| Ⓓ | 5 | 設計決定 | 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| Ⓓ | 5 | 設計決定 | 跟讀的操作怎麼交給畫面 | S139、S145、S152、S91 | 以列舉 `ShadowingAction` 回答目前可以做的操作，錄音的狀態另用 `RecordingStatus`：畫面自己決定五個按鈕、文字與按鍵，錄音的開始與停止要不要是同一個按鈕也由畫面決定 | 每個操作各一個能不能執行的查詢，`Shadowing` 多六個查詢，畫面逐一詢問 | Ⓑ |
| Ⓓ | 5 | 設計決定 | `ShadowingButton` 放哪裡 | S145、S152；C-DOM-01 | 放在 Level 3 插件畫面：文字、按鍵與順序只屬於呈現與操作方式，網站沒有跟讀 | 併進 `PluginUi`，少一個類別，五個按鈕的資料散在畫面的操作裡 | Ⓓ |
| Ⓓ | 5 | 設計決定 | 五個第三方類別（Adaptee）放哪裡 | S86–S89、S180；C-DOM-01 | 和轉接它的類別放在同一個模組：換一家供應商時兩個類別一起增刪，除了它的 Adapter 沒有別的類別用到（`MediaDevices` 例外，見下一列） | 第三方另成一個模組，每個插件都多一條依賴線，抽換一家供應商要動兩個模組 | Ⓓ |
| Ⓓ | 5 | 設計決定 | `WebSpeechRecognizer` 收音時用到 `MediaDevices` 要不要拆開 | S144、S148 | 不拆：只在模組圖畫標 [Ⓓ] 的灰線，主圖不加線；`MediaDevices` 是瀏覽器的標準介面，沒有需求會增刪它，依賴朝向穩定的一方，也沒有循環 | `SpeechRecognizer.recognize` 改收音軌，由 `Shadowing` 向 `Microphone` 取得後交給它，兩個目標介面都要多操作或參數，程式也要改 | Ⓒ 後半 |

## 七、沒有出處的元素

主圖上找不到 S#、R#、C#、Q# 出處的類別、操作與線（屬性不檢查）。

無
