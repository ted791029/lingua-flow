# linguaflow 的 OOA＋OOD 流程紀錄

- 主題：linguaflow
- 需求：需求.md
- 驗收：../features/acceptance/
- 主圖：ood-linguaflow.puml
- OOA：ooa-linguaflow.md
- 狀態：結束，最終版 v8

## 直接修

| R# | 發現於 | 問題 | 怎麼修 | 依據 |
|---|---|---|---|---|
| R60 | 驗收 | 憲法核對發現跟讀的按鍵、按鈕文字與順序、輸入裝置的判斷都在 Level 0：`Shadowing.pressKey`、`buttons`、`recordingButtonLabel` 與類別 `ShadowingButton`；換一個按鍵或改按鈕文字都要改 `Shadowing` | 按鍵對應與輸入判斷移到 `PluginUi.pressShadowingKey`，文字與順序移到 `PluginUi.shadowingButtons`，`ShadowingButton` 移到插件畫面模組；`Shadowing` 改用列舉 `ShadowingAction`、`RecordingStatus` 與 `availableActions`、`isPausedByShadowing`、`recordingStatus`、`isAnswerShown` 回答；`PluginUi.shadowingKeyHeld` 記下按住不放的按鍵是不是已由跟讀處理，按住 `Space` 重播後影片不會又被 YouTube 暫停；`ShadowingScreen.showShadowingButtons` 改成 `showShadowingActions`。驗收核對表 AC-01 的 `buttons`、`pressKey`、`showShadowingButtons` 由這些操作取代，重新走過 AC-01、AC-02、AC-04～AC-07 的按鈕、文字與能不能按，都走得通（AC-02 只剩原本的矛盾） | C-DOM-01、C-DREQ-01-6（S91）；S137–S139、S145、S152 |
| R61 | 驗收 | `Shadowing.unavailableReason` 回傳說明文字，`showShadowingUnavailable`、`showShadowingSuspended` 收的也是文字 | 改成列舉 `ShadowingCondition`（六個使用條件，依原文順序），文字由 `PluginUi` 決定；AC-03、AC-13 的說明文字寫在 `PluginUi.showShadowingUnavailable` | C-DREQ-01-6（S91）；S132、S143、Q1 |
| R62 | 驗收 | 這次新增的 `BilingualSubtitle.translationNotice` 回傳提示文字，`showTranslationNotice` 收的也是文字 | 改成 `BilingualSubtitle.translationStatus` 與列舉 `TranslationStatus`，`ShadowingScreen.showTranslationStatus`；文字由 `PluginUi` 決定。平常字幕的提示是前兩個 plan 已有的設計，不動 | C-DREQ-01-6（S91）；S165、S166、Q6 |
| R63 | 驗收 | `ShadowingScreen` 與 `Shadowing` 的附註寫了提示與說明的文字、紅點與計時的位置和格式、底線標示 | 附註移到 `PluginUi` 的對應操作；`ShadowingScreen` 只寫要傳達什麼，`Shadowing` 只寫規則 | C-DREQ-01-6（S91）；S131、S136、S147、S148、S150、S151 |
| R64 | 驗收 | AC-02 與 S138（FR-009）矛盾：S138 寫按「下一句」從下一句的開頭播放，會跳過前面的「[Music]」；AC-02 寫按「下一句」後影片播完「[Music]」、仍在播放。使用者決定照 AC-02 播過去 | `Shadowing.goToNext` 改成從目前停下的位置接著往後播放（`playback.resume()`），經過沒有對白的字幕不停下、也不算一句，播完下一個有對白的跟讀句才停下；同樣讀法的 `Shadowing.userPlayed`（S162「從下一句開始播放」）一起改。OOA 紀錄 S138、S162 重跑 1 補上侷限。類別、成員與依賴都沒有改。之後需求原文由 clarify-over-specs 改寫成同樣的讀法（FR-009、邊界-1），OOA 紀錄 S138、S162 重跑 2 換成新原文，`goToNext` 附註改成指向新的 FR-009 | S133、S138、S162；FR-003、故事 1 情境 9、AC-02；使用者決定；需求原文改寫 |
| R65 | 驗收 | 核對新加的 AC-17 時發現：重播、下一句、合併下一句、直接播放與拖動進度條讓影片從跟讀停下處再次播放時，沒有操作藏住提示與可以做的操作（`replay` 只藏住結果），AC-17「畫面沒有顯示跟讀的提示、按鈕與結果」走不通 | `Shadowing.replay`、`goToNext`、`mergeNext`、`userPlayed`、`userSeeked` 的附註加上開始播放時執行既有的 `shadowingScreen.hideShadowing()`，下次因跟讀停下時由 `stopAtSentenceEnd` 重新顯示；類別、成員與依賴都沒有改 | S136、S145、S152；Q3、AC-17 |
| R66 | 驗收 | `LinguaFlowService` 對 `Settings`、`VocabularyBook`，`Website` 對 `VocabularyBook` 的線，程式中不存在：設定與單字庫的規則在服務端，插件與網站只能以 API 取得內容（技術項） | 移除 [S79-L1]、[S79-L2]、[S40-L1、R7] 三條線，`LinguaFlowService` 附註寫明由服務保管；網站列出、刪除項目與詞彙量仍由服務端的 `VocabularyBook` 執行，操作不變 | plan.md 的結構決策；S26、S40、S79 |
| R67 | 驗收 | `ShadowingHistory` 對 `ShadowingRecord` 的關聯不成立：契約 `ShadowingSummary` 只回傳期間句數與總句數，前端拿不到逐筆紀錄（技術項） | 移除 [S161-L1]，附註寫明只拿得到各期間的句數；`totalCount`、`countIn` 不變 | `ShadowingSummary` 契約；S160、S161 |
| R68 | 驗收 | `AnswerComparison` 收 `ShadowingSentence`、回傳 `Word`，但比對在背景服務執行，內容腳本以訊息收送，只能傳文字與位置（技術項） | `unrecognizedWords` 改成收各條原文、聽到的內容與語言，回傳沒辨識到的位置，由 `Shadowing.showAnswer` 換成本句的單字；移除對 `Word`、`ShadowingSentence` 的線。重新走過對答案的驗收，標示的結果不變 | research.md 的 R-04；S148、S149、S154 |
| R69 | 驗收 | `VocabularyMarker` 對 `JapaneseTokenizer` 的線找不到需要它的行為：S19 的切詞由 `SubtitleSentence` 負責，標色只比對已切好的詞（技術項） | 移除這條線、建立時給定斷詞工具的附註與 C4 Context 標記；`SubtitleSentence`、`VocabularyBook`、`AnswerComparison` 對 `JapaneseTokenizer` 的線不變，抽換斷詞工具時標色仍不用改 | S19、S36、S89 |
| R70 | 驗收 | `DisplaySentence` 對 `CaptionSegment` 的線找不到需要它的行為：依所在字幕段推算的時間由 `SubtitleTrack` 接起各段後算出，顯示句建立時已有開始與結束時間（技術項） | 移除 [S94-L3]；`SubtitleTrack` 對 `CaptionSegment` 的線與 `DisplaySentence` 對 `WordTiming` 的線不變 | S94；20261218-234241/FR-026 |

## 沒修好的問題

| 問題 | 在哪裡 | 試過什麼 |
|---|---|---|
| spec 的 NFR-005（對答案後原文與翻譯先顯示，標示與聽到的內容逾時就視為這一句連不上辨識服務）沒有收進 需求.md，主圖沒有承接逾時的規則 | `Shadowing.showAnswer`、自己核對原因 `RECOGNIZER_UNREACHABLE` | 沒有補，需求.md 不在這次可以修改的範圍；要承接時先補需求句，再由 Ⓑ 加上逾時的操作 |

## 預設表

| Q# | 發現於 | 原文 | 狀態 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|
| Q1 | OOA | S132 | 已解決 | 同時有好幾個條件不成立時，只說明原文條件順序中最前面的一個（使用者確認照預設） | — | — |
| Q2 | OOA | S134 | 已解決 | 短句後面接著沒有對白的字幕（例如「[Music]」）時不併入也不計單字數，往後找下一條有對白的顯示句，間隔也算到那一條（使用者確認照預設） | — | — |
| Q3 | OOA | S136 | 已解決 | 顯示結果後按「重播」，播完再次停下時才出現提示與按鈕（使用者確認照預設） | — | — |
| Q4 | OOA | S157 | 已解決 | 合併的句子計入後，拖到合併範圍內的另一句不算離開，再對答案不重複計入（使用者確認照預設） | — | — |
| Q5 | OOA | S173、S176 | 已解決 | 念到一半麥克風或辨識服務中斷時，不比對已聽到的內容，只顯示原文與翻譯；仍計入跟讀句數（使用者確認照預設） | — | — |
| Q6 | Ⓑ | S137、S165、S166 | 已解決 | 對答案時翻譯失敗或無法翻成母語，和平常的字幕相同，只顯示原文與「翻譯失敗」或「無法翻譯這個語言」（使用者確認照預設） | — | — |
