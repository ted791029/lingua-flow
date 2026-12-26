# linguaflow 審查摘要

- 最終版：v5，主圖 [ood-linguaflow.puml](../ood-linguaflow.puml)（快照 [v5-修-第1輪.puml](../ood-linguaflow-history/主圖/v5-修-第1輪.puml)）
- 模組圖：[總覽.mmd](../模組/總覽.mmd)、[L0-核心概念/單字庫.mmd](../模組/L0-核心概念/單字庫.mmd)、[L0-核心概念/學習時間.mmd](../模組/L0-核心概念/學習時間.mmd)、[L0-核心概念/插件的字幕與學習輔助.mmd](../模組/L0-核心概念/插件的字幕與學習輔助.mmd)、[L0-核心概念/查詢解釋.mmd](../模組/L0-核心概念/查詢解釋.mmd)、[L0-核心概念/解釋檢視.mmd](../模組/L0-核心概念/解釋檢視.mmd)、[L0-核心概念/設定與語言.mmd](../模組/L0-核心概念/設定與語言.mmd)、[L0-核心概念/跟讀.mmd](../模組/L0-核心概念/跟讀.mmd)、[L0-核心概念/跟讀句數.mmd](../模組/L0-核心概念/跟讀句數.mmd)、[L1-插件/AI 解釋插件.mmd](../模組/L1-插件/AI 解釋插件.mmd)、[L1-插件/YouTube 讀取插件.mmd](../模組/L1-插件/YouTube 讀取插件.mmd)、[L1-插件/日文斷詞插件.mmd](../模組/L1-插件/日文斷詞插件.mmd)、[L1-插件/機器翻譯插件.mmd](../模組/L1-插件/機器翻譯插件.mmd)、[L1-插件/語音辨識插件.mmd](../模組/L1-插件/語音辨識插件.mmd)、[L1-插件/辭典插件.mmd](../模組/L1-插件/辭典插件.mmd)、[L3-應用/插件畫面.mmd](../模組/L3-應用/插件畫面.mmd)、[L3-應用/本機服務.mmd](../模組/L3-應用/本機服務.mmd)、[L3-應用/瀏覽器的聲音輸出.mmd](../模組/L3-應用/瀏覽器的聲音輸出.mmd)、[L3-應用/網站畫面.mmd](../模組/L3-應用/網站畫面.mmd)、[L3-應用/麥克風.mmd](../模組/L3-應用/麥克風.mmd)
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

### 衝突 11 由瀏覽器發出噪音（第 5 輪）→ Adapter

- 衝突點：`NoiseOutput`、`Browser`（結構）
- Problem：`BackgroundNoise` 要用瀏覽器發出聲音的能力，但瀏覽器給的是音訊圖的零件，不能改成實作 `NoiseOutput`；`NoiseOutput <\|.. Browser` 這條實作線在瀏覽器上做不到，載入、循環與調整大小的接法也沒有類別承接

| Force | 分類 | 出處 |
|---|---|---|
| 由於〈瀏覽器 Browser〉是第三方的依賴，不允許〈背景噪音 BackgroundNoise〉修改其原始碼，使得〈瀏覽器 Browser〉不相容、無法實作〈噪音的輸出 NoiseOutput〉介面 | 相容性 | S214；R-03（瀏覽器給 `AudioContext`、載入與解碼音檔、可循環的音源節點與調整增益的節點；我們要「以這個大小播放這一種噪音，並知道有沒有成功」與「准不准發出聲音」） |
| 希望重複利用〈瀏覽器 Browser〉（某另一介面）的〈發出聲音〉，來實現〈背景噪音 BackgroundNoise〉的意圖 | 重複利用性 | S193、S214 |

### 衝突 12 按鍵的模式（第 6 輪）→ State

- 衝突點：`PluginUi.pressKey`
- Problem：同一個按鍵依跟讀開啟或關閉而有不同的行為，兩種做法都寫在 `PluginUi.pressKey` 的分支裡；main 原本只有跟讀的按鍵，這次多了快速切換，就要改 `PluginUi.pressKey`，把兩邊的條件與操作放在同一段判斷；照這個寫法，每多一種按鍵模式都要再改這個操作

| Force | 分類 | 出處 |
|---|---|---|
| 當〈插件畫面 PluginUi〉中處於不同的狀態下，會引起多道行為上的變化，好比〈跟讀開啟〉,〈跟讀關閉〉兩者狀態下的〈按下 S〉的行為不同，以及〈跟讀開啟〉,〈跟讀關閉〉兩者狀態下的〈按下 A、D〉的行為也不同（越多例子，代表變化越強） | 行為變動性（狀態型） | S139、S181、S222、S223 |
| 擴充新的〈按鍵模式〉時，不必修改既有的〈插件畫面 PluginUi〉 | 擴充性 | 增量擴充 S139→S181（同一句話：「處理使用者按下的這個按鍵，並回答要不要攔下」） |

### 衝突 13 由瀏覽器模糊影片的聲音（第 7 輪）→ Adapter

- 衝突點：`VideoSound`、`Browser`（結構）
- Problem：`VideoBlur` 要用瀏覽器處理影片聲音的能力，但瀏覽器給的是音訊圖的節點，不能改成實作 `VideoSound`；`VideoSound <\|.. Browser` 這條實作線在瀏覽器上做不到，第一次模糊才接上、失敗時維持原聲、之後切換兩條路徑的接法也沒有類別承接

| Force | 分類 | 出處 |
|---|---|---|
| 由於〈瀏覽器 Browser〉是第三方的依賴，不允許〈高斯模糊 VideoBlur〉修改其原始碼，使得〈瀏覽器 Browser〉不相容、無法實作〈影片的聲音 VideoSound〉介面 | 相容性 | S225、S227、S246；R-01、R-02（瀏覽器給接上影片聲音的來源節點、濾波與增益的節點，接上失敗時拋出錯誤，接上後不能還原；我們要「模糊，並知道有沒有成功」「恢復原聲」與「准不准發出聲音」） |
| 希望重複利用〈瀏覽器 Browser〉（某另一介面）的〈處理影片聲音〉，來實現〈高斯模糊 VideoBlur〉的意圖 | 重複利用性 | S225；R-01 |

## 二、沒修好的問題

| 步驟 | 問題 | 在哪裡 | 試過什麼 |
|---|---|---|---|
| 流程紀錄 | `check_forces.py` 有 1 項沒過：第 5 輪的 v3 比前一輪的 v8 舊、第 7 輪的 v3 比前一輪的 v4 舊。每個 plan 的快照都從 v1 重新起算，紀錄卻接續前一個 plan 的輪次；不影響設計 | `ood-linguaflow-forces.md` 第 5、7 輪 | 沒有改：第 5 輪是前一個 plan 寫的，較早的節不得改寫；第 7 輪看的確實是這個 plan 的 v3 |

## 三、直接修了什麼

初步精煉之後當場修的改動；Ⓑ 自己的改動見精煉紀錄的改動表。

| 步驟 | R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|---|
| Ⓒ 後半 | R59 | `AnswerComparison ..> JapaneseTokenizer` 只畫成依賴，看不出斷詞工具由誰給定；其他使用斷詞工具的 `SubtitleSentence`、`VocabularyMarker`、`VocabularyBook` 都由外部在建立時給定 | 改成 `AnswerComparison --> JapaneseTokenizer`，附註寫明由外部在建立時給定 | 依賴反轉；斷詞工具可抽換（設計需求 S89）、日文依讀音比對（S149、S170） |
| Ⓒ 後半 | R95 | 套完 State 後沒有元素再問 `Shadowing.isEnabled` | 從主圖刪掉 `Shadowing.isEnabled` 與它的附註；開啟或關閉改由 `ShadowingScreen.showShadowingSwitch` 傳達 | S222；Phase 3 Step 2 刪掉沒有人再用的元素 |
| 驗收 | R104 | 使用者指出聽力干擾是下拉選項，同一時間只有一種生效，主圖卻有兩種同時作用的選項 | `ListeningInterference` 刪除 `BLUR_AND_NOISE`；`hasBlur`、`hasNoise` 只看一個值；附註拿掉同時作用、互不影響與各自顯示訊息 | S235、S236；S233、S234 已刪除 |

## 四、驗收核對

| 情境 | 走到哪些元素 | 結果 |
|---|---|---|
| AC-01 | `PluginUi.showSettingsPanel` → `PluginDisplaySettings.getListeningInterference`、`hasNoise`；`chooseInterference` → `PluginUi` 轉達 → `VideoBlur.refresh` → `VideoSound.blur`、`restore`；廣告 → `Playback.isAdPlaying`；重新開啟 → `PluginDisplaySettings.remember` | R100：設定面板讀不到目前的選項；R102：選項與廣告改變時沒有元素執行 `VideoBlur.refresh` |
| AC-02 | `PluginDisplaySettings.adoptNoiseSettings` → `BackgroundNoise.refresh` → `play` → `NoiseOutput`；`Shadowing.turnOn`、`turnOff` → `ShadowingScreen.showShadowingSwitch` → `VideoBlur.refresh`、`BackgroundNoise.refresh` | R99：噪音是否正在播放沒有元素記著；R102：打開或關閉跟讀時沒有元素執行兩個 `refresh`；R103 改過後走得通 |
| AC-03 | `VideoBlur.refresh` → `VideoSound.blur` 沒有成功 → `BlurScreen.showBlurFailure`；`BackgroundNoise.refresh` 照常；`VideoBlur.retry` → `clearBlurFailure` | R98：拿不到有沒有模糊成功；R96：`BlurScreen` 沒有實作的類別；R101：失敗後才打開設定面板時不知道要顯示訊息 |

## 五、預設表

需求問題的預設（設計的事不進預設表，見第六節）。

| Q# | 發現於 | 原文 | 狀態 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|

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
| Ⓒ 前半 | 5 | 沒有衝突 | 由瀏覽器發出噪音：`NoiseOutput`、`Browser`（Adapter） | — | 「不能修改〈目標〉介面」：S193、S214 沒有寫 `NoiseOutput` 不能修改；另外兩句已成立，是衝突 11 | — | — |
| Ⓒ 前半 | 5 | 沒有衝突 | 三個按鍵的切換：`QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext`（Strategy） | — | 「且未來會持續擴充新的行為」「擴充新的〈切換方式〉時，不必修改既有的〈QuickSwitch〉」：這次沒有設計需求指名切換方式，S181 只寫三個按鍵；起點快照沒有快速切換，沒有舊做法 | — | — |
| Ⓒ 前半 | 5 | 沒有衝突 | 按下按鍵時所處的情況：`QuickSwitch.currentSentence`（State） | — | 「擴充新的〈所處的情況〉時，不必修改既有的〈QuickSwitch〉」：沒有設計需求指名這些情況，起點快照沒有舊做法；只剩狀態型一個 Force（S184、S201） | — | — |
| Ⓒ 前半 | 5 | 沒有衝突 | 能不能觸發：`QuickSwitch.isTriggerable`（Proxy） | — | 「希望能不修改〈QuickSwitch〉的既有程式碼」「不必修改〈QuickSwitch〉介面的定義，也能輕鬆添加存取控制」：S185 只寫不得觸發的情況，沒有寫快速切換的程式或介面不能修改；只剩存取控制一個 Force | — | — |
| Ⓒ 前半 | 5 | 沒有衝突 | 噪音的種類：`NoiseOutput.play`、`NoiseType`（Strategy） | — | 「且未來會持續擴充新的行為」「擴充新的〈噪音〉時，不必修改既有的〈BackgroundNoise〉」：沒有設計需求指名噪音的種類，使用者確認維持四種（S192）；起點快照沒有背景噪音，沒有舊做法 | — | — |
| Ⓒ 前半 | 5 | 沒有衝突 | 噪音的播放、停止與等待：`BackgroundNoise.refresh`（State、Proxy） | — | State「擴充新的〈狀態〉時，不必修改既有的〈BackgroundNoise〉」：沒有設計需求指名這些狀態，起點快照沒有舊做法；Proxy「希望能不修改〈NoiseOutput〉的既有程式碼」「不必修改〈NoiseOutput〉介面的定義，也能輕鬆添加存取控制」：S214 只寫不准發出聲音時等待。兩張卡都只剩一個 Force | — | — |
| Ⓒ 前半 | 5 | 沒有衝突 | 插件開關、設定與影片改變後的反應：`PluginSwitch.turnOff`、`BackgroundNoise.refresh`、`HoverPause.switchedOff`（Observer） | — | 「擴充新的〈響應的類別〉or〈響應式行為〉時，不必修改既有的〈PluginSwitch〉」：沒有設計需求指名這些反應；起點快照上開關改變時字幕（S3）與滑鼠暫停（S16）會反應，這次多了背景噪音（S193），但顯示字幕、繼續播放與發出噪音是三件不同的事，屬於多附帶做一件事，增量擴充的第 1 項不成立；只剩響應式一個 Force | — | — |
| Ⓒ 前半 | 5 | 沒有衝突 | YouTube 的音量與播放位置：`VideoVolume`、`Playback.position`、`Playback.playFrom`（Adapter） | — | 「使得〈YouTube 播放器〉不相容、無法實作〈VideoVolume〉介面」：S182、S183、S195 要的播放位置、從某處播放、音量與是否靜音，播放器給的就是這些（R-02、R-03），沒有不合，另外兩句依判準不列 | — | — |
| Ⓒ 前半 | 5 | 沒有衝突 | 切換一句的步驟：`QuickSwitch.switchTo`（Observer） | — | 「擴充新的〈響應的類別〉or〈響應式行為〉時，不必修改既有的〈QuickSwitch〉」：沒有設計需求指名切換後的反應，起點快照沒有快速切換；只剩響應式一個 Force（S187、S188、S191） | — | — |
| Ⓒ 前半 | 5 | 沒有衝突 | 所有分頁共用一份：`PluginDisplaySettings`（Singleton） | — | 「被創建時，需消耗十分昂貴的資源」「存在多位 Client 可能併發依賴〈PluginDisplaySettings〉而因此同時併發創建〈PluginDisplaySettings〉」：S200 只寫所有分頁共用，沒有寫建立成本與併發建立 | — | — |
| Ⓒ 前半 | 6 | 沒有衝突 | 按下按鍵時做什麼：`PluginUi.pressKey`（Strategy） | — | 「擴充新的〈按鍵的用途〉時，不必修改既有的〈PluginUi〉」：依增量擴充成立時，同一個變化只留最多句需求能放進角色的那張，留下的是 State：S222、S223 寫的是跟讀開啟、關閉後跟著改變，State 的「不同的狀態」放得進，Strategy 沒有放「何時改變」的角色 | — | — |
| Ⓒ 前半 | 6 | 沒有衝突 | 按鍵與操作的對應：`PluginUi.pressKey`（Command） | — | 「我們希望能動態設定操作 1 & 2 的行為」：S139、S181、S222 寫明每種模式下每個按鍵固定的操作，沒有要能設定；「當擴充新的〈Receiver〉」：沒有設計需求指名按鍵的操作 | — | — |
| Ⓒ 前半 | 6 | 沒有衝突 | 衝突 12 的 按下按鍵時做什麼（Template Method） | — | 「開發同類型行為時，被迫以撰寫重複程式再加以改寫的方式實作，希望能只實作變動之處就好」：S139、S181、S222 只寫出現有兩種模式的做法，沒有設計需求直接要求擴充按鍵模式（使用者 2026-12-24 確認），增量擴充不算 | — | — |
| Ⓒ 前半 | 6 | 沒有衝突 | 跟讀開啟時，按鍵的作用依播放中或停下而不同：`PluginUi.pressKey`、`Shadowing.isPausedByShadowing`（State） | — | 「擴充新的〈播放中或停下〉時，不必修改既有的〈跟讀 Shadowing〉」：沒有設計需求指名，起點快照上播放中與停下的做法都已經有了（S139），這次沒有多一種做法，增量擴充的第 1 項不成立；只剩狀態型一個 Force | — | — |
| Ⓒ 前半 | 6 | 沒有衝突 | 跟讀開啟但暫停作用時按 A、S、D：`PluginUi.pressKey`、`Shadowing.isEnabled`（State） | — | 「會引起多道行為上的變化」「擴充新的〈暫停作用時的按鍵模式〉時，不必修改既有的〈插件畫面 PluginUi〉」：S143 寫暫停作用期間跟讀仍為開啟，S222 寫跟讀開啟時停用快速切換，依 OOA 的 Q4 預設維持停用，和〈跟讀開啟〉相同，不是另一種狀態。Q4 若改成恢復快速切換，則和〈跟讀關閉〉相同，仍只有兩種狀態，衝突 12 的兩個 Force 與 State 都不變，只改變更換狀態的時機 | — | — |
| Ⓒ 前半 | 6 | 沒有衝突 | 跟讀開啟時停用快速切換：`QuickSwitch.isTriggerable`、`PluginUi.pressKey`（Proxy） | — | 「希望能不修改〈QuickSwitch〉的既有程式碼」「不必修改〈QuickSwitch〉介面的定義，也能輕鬆添加存取控制」：S222 只寫必須停用，沒有寫快速切換的程式或介面不能修改；只剩存取控制一個 Force | — | — |
| Ⓒ 前半 | 7 | 沒有衝突 | 由瀏覽器模糊影片的聲音：`VideoSound`、`Browser`（Adapter） | — | 「不能修改〈目標〉介面」：S225、S227 沒有寫 `VideoSound` 不能修改；另外兩句已成立，是衝突 13 | — | — |
| Ⓒ 前半 | 7 | 沒有衝突 | 選項決定哪些干擾作用：`PluginDisplaySettings.hasBlur`、`PluginDisplaySettings.hasNoise`（Strategy） | — | Strategy「在〈套用聽力干擾〉中可抽換多種行為之一」「擴充新的〈干擾〉時，不必修改既有的〈PluginDisplaySettings〉」：兩種干擾做的事不同，一個改變影片的聲音、一個播放噪音，不是同一件事的多種做法（S225、S229）；沒有設計需求指名干擾的種類；起點快照已有背景噪音（S192），這次多了高斯模糊（S225），但設定面板要分辨是哪一種無法使用並各自重試（S228、S231），增量擴充的第 2 項不成立 | — | — |
| Ⓒ 前半 | 7 | 沒有衝突 | 影片的聲音是模糊、原聲、等待或無法模糊：`VideoBlur.refresh`（State、Proxy） | — | State「擴充新的〈狀態〉時，不必修改既有的〈VideoBlur〉」：沒有設計需求指名這些狀態，起點快照沒有高斯模糊，沒有舊做法；Proxy「希望能不修改〈VideoSound〉的既有程式碼」「不必修改〈VideoSound〉介面的定義，也能輕鬆添加存取控制」：S227 只寫不准發出聲音時先以原聲播放。兩張卡都只剩一個 Force | — | — |
| Ⓒ 前半 | 7 | 沒有衝突 | 選項、開關、廣告或跟讀改變後的反應：`PluginUi`、`VideoBlur.refresh`、`BackgroundNoise.refresh`（Observer） | — | 「擴充新的〈響應的類別〉or〈響應式行為〉時，不必修改既有的〈PluginUi〉」：沒有設計需求指名這些反應；起點快照上設定改變時背景噪音會反應（S196），這次多了高斯模糊（S236），但播放噪音與改變影片的聲音是兩件不同的事，屬於多附帶做一件事，增量擴充的第 1 項不成立；只剩響應式一個 Force | — | — |
| Ⓒ 前半 | 7 | 沒有衝突 | 作用、停止與失敗後重試的流程：`VideoBlur.refresh`、`BackgroundNoise.refresh`（Template Method） | — | 「這多道行為之間有部分重複」：模糊影片的聲音與播放噪音是兩件不同的事，只是停止與重試的條件相像（S228、S231）；「開發同類型行為時，被迫以撰寫重複程式再加以改寫的方式實作，希望能只實作變動之處就好」：沒有設計需求要求增加干擾 | — | — |
| Ⓒ 前半 | 7 | 沒有衝突 | 噪音的種類：`NoiseOutput.play`（Strategy） | — | 「在〈播放噪音 play〉中可抽換多種行為之一」：S229 只播放咖啡廳人聲，也不得提供選擇種類的操作；「擴充新的〈噪音〉時，不必修改既有的〈BackgroundNoise〉」：沒有設計需求指名噪音的種類 | — | — |
| Ⓒ 前半 | 7 | 沒有衝突 | 所有分頁共用一份：`PluginDisplaySettings`（Singleton） | — | 「被創建時，需消耗十分昂貴的資源」「存在多位 Client 可能併發依賴〈PluginDisplaySettings〉而因此同時併發創建〈PluginDisplaySettings〉」：S237 只寫所有分頁共用，沒有寫建立成本與併發建立 | — | — |
| Ⓑ | 1 | 設計決定 | 跟讀是否開啟要不要加進既有的 `ShadowingStatus` | S239「跟讀開啟時」、S251「仍算跟讀開啟」 | 不加，另開 `ShadowingSwitch`：既有五個使用者只問是否作用中（`isActive`），高斯模糊與背景噪音只問是否開啟，合在一起時兩邊都要依賴自己不用的操作 | `ShadowingStatus` 多一個 `isEnabled`，少一個介面與一條實作線 | Ⓑ |
| Ⓑ | 1 | 設計決定 | 高斯模糊與背景噪音共同的條件（插件開關、跟讀、廣告）要不要合成一個類別 | S238、S239 | 不合：共同的只有三個查詢，各自由擁有資料的類別回答；背景噪音還要看暫停、緩衝與音量，兩者的作用也不同；需求已滿足，沒有要增加第三種干擾 | 新增判斷條件的類別，兩個 `refresh` 改問它 | Ⓑ |
| Ⓑ | 1 | 設計決定 | `BackgroundNoise.source`、`license` 沒有人讀 | S254「主要屬性：噪音音量、來源、授權」 | 保留屬性、不加查詢：需求把它們列為噪音的資料，但沒有任何畫面或操作要讀 | 移除兩個屬性，或加上查詢給授權清單使用 | Ⓑ |
| Ⓒ 後半 | 2 | 設計決定 | `AnswerComparison` 要不要標成 C4 Strategy 的 Context | S149「日文中讀音相同但寫法不同的詞」、S89 的斷詞工具可抽換 | 不標：這一輪的衝突表只有衝突 5，C4 的抽象 `JapaneseTokenizer` 已經存在，`AnswerComparison` 只是多一個使用的一方，以 R59 改成同樣由外部給定就夠 | `AnswerComparison` 多一個 `«C4 Context»`，類別與線都不變 | Ⓒ 前半 |
| Ⓒ 後半 | 3 | 設計決定 | kuromoji 的 Adaptee 叫什麼 | 無 | 叫 `Kuromoji`，不用它真正的類別名 `Tokenizer`：主圖的 `SubtitleSentence.splitIntoWords`、`VocabularyBook` 的附註都以 `tokenizer` 稱呼 `JapaneseTokenizer`，加一個 `Tokenizer` 會讀成業務規則直接用第三方；函式庫名也是它自己的名稱，附註寫出它是 kuromoji 的 Tokenizer | 改名 `Tokenizer`，並把這兩處附註的 `tokenizer` 改寫成 `japaneseTokenizer` | Ⓒ 後半 |
| Ⓒ 後半 | 3 | 設計決定 | `AnthropicClient` 要列哪個操作 | S20、S87 | 列 `messages`：研究寫的是呼叫 Claude API 的 Messages（20261125-220826/R-07），`AnthropicClient` 上取得它的操作就是 `messages()`；程式為了備援模型走 `beta().messages()`，是同一種能力 | 另畫 SDK 的 `MessageService` 與它的 `create`，多一個第三方類別與一條線 | Ⓒ 後半 |
| Ⓒ 後半 | 3 | 設計決定 | `WebSpeechRecognizer` 也用到瀏覽器的麥克風，要不要連到 `MediaDevices` | S144、S148 | 不另畫第二個麥克風，也不加線：`MediaDevices` 是唯一代表瀏覽器麥克風的類別，C9 的卡只有一個 Adaptee，收音的音軌寫在 `WebSpeechRecognizer` 與 `MediaDevices` 的附註，模組圖以標 [Ⓓ] 的灰線畫出這個依賴 | 加一條 `WebSpeechRecognizer --> MediaDevices`，語音辨識插件會依賴麥克風模組 | Ⓒ 後半 |
| Ⓒ 後半 | 3 | 設計決定 | `BrowserMicrophone.hasPermission` 用的權限查詢要不要另畫一個 Adaptee | S144 | 不畫：它和 `MediaDevices` 都是瀏覽器的麥克風權限，C10 的卡只有一個 Adaptee，研究也只寫了 `getUserMedia`；附註只寫轉接的內容 | 新增灰色的 `Permissions` 與 `BrowserMicrophone --> "1" Permissions` | Ⓒ 後半 |
| Ⓒ 後半 | 3 | 設計決定 | `Shadowing ..> Microphone` 要不要照卡改成關聯 | S144 | 不改：這次限定既有的線不變，只補標 C10；`Shadowing` 認得的已經是目標介面，Adapter 能不能抽換不受影響 | 改成 `Shadowing --> Microphone`，並在 `Shadowing` 的附註寫麥克風由外部在建立時給定 | Ⓒ 後半 |
| Ⓒ 後半 | 4 | 設計決定 | 瀏覽器的能力畫到多細 | S214「瀏覽器在使用者操作頁面之前不准發出聲音時」 | 只畫四個能力：准不准出聲、發出聲音、改變大小、停止；`AudioContext`、音源節點、淡入淡出與快取是實作細節，留在 `BrowserNoiseOutput` 的實作與 `research.md` R-03 | 把音訊節點各畫成類別，`BrowserNoiseOutput` 多連幾個第三方類別 | Ⓒ 後半 |
| Ⓒ 後半 | 5 | 設計決定 | 換成哪一種模式由誰決定 | S222「跟讀開啟時…停用」「關閉跟讀後…恢復」 | 由目前的模式回答，`PluginUi` 只收下結果；照判準 Context 不依狀態分支，開啟與關閉已由 `Shadowing` 經 `ShadowingScreen.showShadowingSwitch` 傳達，不用改 `Shadowing` | 由 `Shadowing` 直接更換模式時，`Shadowing` 會認得按鍵，違反 R60 | Ⓒ 後半 |
| Ⓒ 後半 | 5 | 設計決定 | 播放中與因跟讀而停下要不要各成一個具體狀態 | S139、S222 | 不要：察覺紀錄第 6 輪已判定只有一個 Force；由 `ShadowingKeyMode.canPress` 問 `Shadowing.isPausedByShadowing` | 多兩個具體狀態，每次停下與播放都要更換模式 | Ⓒ 前半 |
| Ⓒ 後半 | 5 | 設計決定 | 暫停作用時由誰處理 A、S、D（Q4，還沒有問過使用者） | S143「維持顯示為開啟」、S222「跟讀開啟時…停用」 | 仍是 `ShadowingKeyMode`，`canPress` 回答否，三個按鍵都沒有插件的作用；和程式目前相同 | 恢復快速切換時，`PluginUi.showShadowingSuspended` 也更換成 `QuickSwitchKeyMode`，`Shadowing.resume` 要多傳達一次恢復作用，再換回 `ShadowingKeyMode`；類別與 State 都不變 | OOA |
| Ⓒ 後半 | 6 | 設計決定 | 瀏覽器處理影片聲音的能力畫到多細 | S225「只留下低沉的部分」 | 只畫接上與切換兩個能力，和 C11 的畫法一致：低通濾波、補償、限幅、兩條路徑的增益，以及記住哪個影片已接上，都是實作細節，留在 `BrowserVideoSound` 的實作與 `research.md` R-01、R-02 | 把音訊節點各畫成類別，`BrowserVideoSound` 多連幾個第三方類別 | Ⓒ 後半 |
| Ⓒ 後半 | 6 | 設計決定 | 影片的聲音要不要併進 `BrowserNoiseOutput` | S228「無法模糊時，影片必須以原聲照常播放」 | 不併：兩者各自接自己的音訊圖（R-01、R-02），噪音停止時的暫停不會讓影片停住 | 一個類別實作 `NoiseOutput` 與 `VideoSound`，少一個 Adapter | Ⓒ 後半 |
| Ⓓ | 1 | 設計決定 | 高斯模糊放哪個部分 | S92 點名六個部分，沒有聽力干擾；S235 把它列為插件的設定 | 和背景噪音一起放在插件的字幕與學習輔助：選項、插件開關與播放狀態都在這裡，也沒有句子要求聽力干擾獨立 | 聽力干擾另成一個 Level 0 模組，要先把選項與噪音音量從 `PluginDisplaySettings` 拆出，才不會跨部分互相依賴 | Ⓓ |
| Ⓓ | 1 | 設計決定 | `BrowserVideoSound` 放哪裡 | S225「讓影片的聲音只留下低沉的部分」；C-DOM-01 | 放進既有的 Level 3 瀏覽器的聲音輸出：它和 `BrowserNoiseOutput` 都轉接同一個 `Browser`，沒有句子說方式會抽換 | 放進 YouTube 讀取插件時，讀取方式改變會連帶動到模糊的作法，插件也要依賴 `Browser` | Ⓓ |
| Ⓓ | 1 | 設計決定 | `ShadowingSwitch` 放哪個部分 | S239「跟讀開啟時」；S92 | 放在使用它的插件的字幕與學習輔助：放進跟讀會讓兩個部分互相依賴 | 放進跟讀，形成循環；放進設定與語言時和 `ShadowingStatus` 並列，依賴方向也成立 | Ⓓ |
| Ⓓ | 1 | 設計決定 | 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |

## 七、沒有出處的元素

主圖上找不到 S#、R#、C#、Q# 出處的類別、操作與線（屬性不檢查）。

無
