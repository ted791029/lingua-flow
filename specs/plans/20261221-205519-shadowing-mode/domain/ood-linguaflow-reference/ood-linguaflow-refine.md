# LinguaFlow 的 Ⓑ 精煉紀錄

## 第 1 輪

- 看的是：v2
- 範圍：和 v1 相比改過的元素，出處含 S131–S179，扣掉照 Form 畫的元素（C1、C2、C3、C4）
- 產生：R38–R58，存成 v3

### 驗收核對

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

### 改動表

| R# | 原則 | 改動前 | 改動後 | 理由（症狀） |
|---|---|---|---|---|
| R38 | 封裝 | `Shadowing` 的 enabled、pausedByShadowing、suspended、selfCheckReason，`ShadowingSentence` 的 counted，`ShadowingResult` 的 original、translation、heardText，`Recording` 的 inProgress、duration、heardText，`ShadowingRecord` 的 date 沒有可見度 | 全部 `-` | 屬性不是私有的 |
| R39 | 封裝 | `Shadowing` 的 `+unavailableReason()`、`+stopAtSentenceEnd()`、`+hasNext()`、`+suspend()`、`+resume()`、`+recordingButtonLabel()`、`+isMergeAvailable()`、`+showReadyTranslation()` | 全部改 `-` | 操作公開了，但只有自己呼叫 |
| R40 | 依賴反轉 | `Shadowing` 依賴邊界類別 `SpeechRecognizer`、`Microphone` | 兩者改成介面，新增邊界類別 `WebSpeechRecognizer`、`BrowserMicrophone` 實作，邊界的附註移過去 | 跟讀依賴外部服務與設備的具體類別（S180） |
| R41 | 依賴反轉 | `Shadowing ..> PluginUi : 顯示跟讀開關`；`PluginUi.showShadowingSwitch`、`PluginUi.showShadowingUnavailable`、`PluginUi.hideShadowingResult`、`PluginUi.showShadowingPrompt`、`PluginUi.showShadowingResult`、`PluginUi.hideShadowing`、`PluginUi.showRecordingTime`、`PluginUi.hideRecordingTime`、`PluginUi.showNothingHeard`、`PluginUi.showSelfCheckReason` | 抽出 `ShadowingScreen`，`PluginUi` 實作，附註隨操作移過去；`showShadowingResult` 附註裡依「顯示字幕翻譯」判斷的規則移到 `Shadowing.showAnswer` | 業務類別依賴插件畫面的具體類別；邊界類別的附註寫了規則判斷 |
| R42 | 萃取 | `Shadowing.isSubtitleHidden(): bool` 與 `Shadowing.isActive(): bool` | 只留 `isActive()`，為真時不顯示平常的字幕 | 兩者都在跟讀開啟且沒有暫停作用時為真，卻分成兩個查詢；對答案後原文由跟讀結果顯示，平常的字幕同樣不顯示 |
| R43 | 依賴反轉 | `BilingualSubtitle ..> Shadowing : 顯示字幕`、`HoverPause ..> Shadowing : 滑鼠移入或移出字幕`、`VocabularyMarker ..> Shadowing : 標色`、`ExplanationView ..> Shadowing : 開啟解釋面板`、`VocabularyCollector ..> Shadowing : 加入單字庫` | 抽出 `ShadowingStatus.isActive(): bool`，五者只依賴它，`Shadowing` 實作；`HoverPause` 改問跟讀是否作用中，不讀 pausedByShadowing | 單字庫、解釋檢視、字幕依賴跟讀的具體類別，`Shadowing` 又回頭依賴 `ExplanationView`、`BilingualSubtitle` |
| R44 | 依賴反轉 | `Shadowing ..> UnsentShadowing : 計入時暫存`、`UnsentShadowing ..> LinguaFlowService : 補送` | 抽出 `ShadowingSink.add`、`ShadowingStore.saveShadowing`，由 `UnsentShadowing`、`LinguaFlowService` 實作 | 跟讀句數依賴本機服務的具體類別，跟讀流程依賴暫存的具體類別 |
| R45 | 單一職責 | `StatisticsPeriod.shadowingCount(records, language)`、`StatisticsPeriod ..> ShadowingRecord` | `ShadowingHistory.countIn(period: StatisticsPeriod, language: Language): int`，`StatisticsPeriod` 只留 `contains(date: date): bool`；S160-L1 移到 `ShadowingHistory ..> StatisticsPeriod` | `StatisticsPeriod` 同時負責學習時間（S92）與跟讀句數（S180）兩個主體 |
| R46 | 單一職責 | `Shadowing.countSentence()` | 拆出 `ShadowingCounter.count(sentence: ShadowingSentence, recording: Recording)`，S156-L1、S159-L2 移過去，`Shadowing` 改呼叫它 | `Shadowing` 同時負責跟讀流程與跟讀句數兩個主體（S180） |
| R47 | 單一職責 | `ShadowingSentence.compare(heardText)`、`Language.isSameWording(original, heard)`、`Language ..> JapaneseTokenizer` | 拆出 `AnswerComparison`：`unrecognizedWords(sentence, heardText): Word[*]` 與私有的 `isSameWording(original, heard, language)`；S148-L3、S149-L1、S149-L2 移過去 | 比對是 S180 點名的主體，規則卻分在跟讀句與設定與語言的 `Language`；`Language` 也拿不到斷詞工具 |
| R48 | 封裝 | `Shadowing` 直接改 `Recording` 的 inProgress、duration、heardText 與 `ShadowingSentence.counted`，並讀 duration 判斷滿 60 秒 | `Recording` 新增 `hear`、`elapse`、`stop`、`isInProgress`、`isTimeUp`、`getDuration`、`getHeardText`；`ShadowingSentence` 新增 `isCounted`、`markCounted` | A 直接改 B 的屬性，並讀 B 的屬性替 B 判斷 |
| R49 | 封裝：剛好的查詢 | `ShadowingSentence.original(): string`；跟讀句、結果與紀錄沒有查詢 | 刪掉 `original()`，新增 `ShadowingSentence.getDisplaySentences()`、`getLanguage()`、`ShadowingResult.getHeardText()`、`ShadowingRecord.getDate()`、`getLanguage()` | 結果與比對要的是每一條顯示句與它的詞，相連的字串沒人呼叫；畫面與保存要讀結果與紀錄 |
| R50 | 承接需求 | `Shadowing` 只能從 `CaptionFeed` 取得字幕，`BilingualSubtitle` 沒有立刻藏住或恢復字幕的操作 | 新增 `BilingualSubtitle.displaySentences(): DisplaySentence[*]`、`refresh()` | S133、S137 的句子與翻譯在 `BilingualSubtitle` 手上，跟讀拿不到；S135、S142 要立刻藏住與恢復（AC-01） |
| R51 | 不和朋友的朋友說話 | `ShadowingSentence` 經 `DisplaySentence` 找到所屬字幕句 | 新增 `ShadowingSentence "*" --> "1..*" SubtitleSentence : 所屬字幕句`、`DisplaySentence.getSubtitleSentence()` | 要經過中間物件才找得到目標；S154 同一個字幕句只列一次，要認得是哪一個字幕句 |
| R52 | 萃取 | `showRecordingButton(label, enabled)`、`showMergeButton(enabled)`，其他三個按鈕沒有操作 | 新增 `ShadowingButton`（`-label: string`、`-key: string`、`-enabled: bool` 與各自的查詢 `getLabel()`、`getKey()`、`isEnabled()`）、`Shadowing.buttons()`、`ShadowingScreen.showShadowingButtons(buttons: ShadowingButton[*])` 取代兩個操作 | 五個按鈕都是文字、按鍵與能不能按，卻只有兩個各自有操作；S137、S138、S145 的不能按與改名沒有承接（AC-01、AC-04） |
| R53 | 承接需求 | `suspend`、`resume` 沒有人在條件改變時執行；關閉中的「跟讀」、換影片、結果期間切換翻譯也沒有操作承接 | 新增 `Shadowing.conditionsChanged()`、`videoChanged()`、`applyDisplaySettings()`、`ShadowingScreen.showShadowingSuspended(reason: string)`，由 `PluginUi` 轉達 | S132、S143、S146、S131、S137 已寫的反應沒有承接的操作（AC-03、AC-13） |
| R54 | 承接需求 | `Shadowing.microphoneLost(reason: string)`；`SpeechRecognizer` 沒有停止；`Shadowing "*" --> "1" SelfCheckReason : selfCheckReason` | `Shadowing.recordingInterrupted(reason: SelfCheckReason)`（私有）；新增 `SpeechRecognizer.stop()`；多重性改成 `0..1` | S176、AC-06 的辨識服務中斷沒有操作承接；S146 立刻停止錄音時辨識沒有停；S151 不是自己核對時沒有原因 |
| R55 | 承接需求 | `ShadowingResult` 的 original、translation 各是一個字串 | 原文改成 `ShadowingResult "*" --> "1..*" DisplaySentence`，翻譯改成 `translations: string[*]`；新增 `getDisplaySentences()`、`getTranslations()`、`isUnrecognized(word: Word): bool` | S154 依序顯示每個字幕句的翻譯，S169 同一個字出現兩次只標一個，字串分不出來（AC-02、AC-04） |
| R56 | 承接需求 | `showTranslationPreparing()` | `ShadowingScreen.showTranslationNotice(message: string)`、`BilingualSubtitle.translationNotice(sentence: SubtitleSentence): string` | S166 尚未設定母語的提示沒有操作承接；S165 與 Q6（預設：和平常的字幕相同）是同一種提示 |
| R57 | 承接需求 | `ShadowingRecord` 只有 date 與語言 | 新增 `-id: string`、`getId(): string` | S159 不得重複計入，同一天的兩句內容完全相同，分不出是重送還是另一句（AC-11） |
| R58 | 承接需求 | `unavailableReason`、`replay`、`showAnswer`、`userSeeked`、`userPlayed`、`absorbShortSentences` 等附註沒有寫 Q1–Q5 的預設與暫停作用期間的條件 | 附註補上；新增 `ShadowingSentence.contains(time: number): bool` | 附註少了 Q1–Q5 與 S143 的條件；Q4 要判斷新位置是否還在這一句 |

### 留給 Ⓒ 的清單

| 變化 | 出處 | 目前在模型中的位置 |
|---|---|---|
| 語音辨識的做法依辨識服務而不同，之後會換成另一套 | S148、S151、設計需求 S180 | `SpeechRecognizer.recognize`、`WebSpeechRecognizer`（R40） |
| 判斷是不是相同寫法，做法依寫法的種類（縮寫、數字、分寫、讀音）與語言而不同 | S149、S170 | `AnswerComparison.isSameWording`（R47） |
| 跟讀的操作依目前的階段（關閉、播放中、停下、錄音中、顯示結果、暫停作用）而不同 | S135–S146、S152 | `Shadowing` 的各個操作與 `buttons`（R52） |
| 改成自己核對後要不要說明、能不能重試，依原因而不同 | S151 | `Shadowing.startRecording`、`recordingInterrupted`、自己核對原因表 |
| 跟讀作用中或停止作用時，字幕、滑鼠暫停、標色、解釋與加入單字庫跟著改變 | S135、S140–S143 | `Shadowing.isActive`、`BilingualSubtitle.refresh`（R43、R50） |
| 按鍵與按鈕對應的操作依按鍵而不同 | S139、S145、S152 | `Shadowing.pressKey` |
| 使用條件逐項檢查，回報第一個不成立的條件 | S132、Q1 | `Shadowing.unavailableReason` |
| 服務無法連線時暫存、恢復後補送 | S159 | `UnsentShadowing.add`、`resend`（R44） |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `Shadowing ..> BilingualSubtitle` 與 `BilingualSubtitle ..> ShadowingStatus`（`Shadowing` 實作 `ShadowingStatus`） | 跟讀要取得顯示句並讓字幕立刻藏住或恢復，字幕要知道跟讀是否作用中（S135、S142）；反方向已經過抽象（R43） |
| `Shadowing ..> ExplanationView` 與 `ExplanationView ..> ShadowingStatus`（`Shadowing` 實作 `ShadowingStatus`） | 開啟跟讀時要關閉面板，面板要知道能不能開（S141）；反方向已經過抽象（R43） |
| `Shadowing ..> ShadowingScreen` 與 `PluginUi ..> Shadowing`（`PluginUi` 實作 `ShadowingScreen`） | 跟讀要顯示在畫面上，畫面要轉達操作與狀態的改變；已經過抽象（R41） |
| `Shadowing` 依賴字幕部分的具體類別 `BilingualSubtitle`、`PluginSwitch`、`PluginDisplaySettings`、`SubtitleTrack`、`AudioTrack`、`DisplaySentence` | 方向單一，字幕的一方不認得跟讀；和解釋檢視使用 `DisplaySentence` 的做法相同 |

### 待確認問題

| # | 狀態 | 說明 |
|---|---|---|
| Q1 | 預設 | 同時有好幾個條件不成立時，只說明原文條件順序中最前面的一個（OOA 預設，R58） |
| Q2 | 預設 | 沒有對白的字幕不併入也不計單字數，往後找下一條有對白的顯示句（OOA 預設，R58） |
| Q3 | 預設 | 按「重播」後，提示與按鈕播完再次停下時才出現（OOA 預設，R58） |
| Q4 | 預設 | 拖到合併範圍內的另一句不算離開這一句，不重複計入（OOA 預設，R58） |
| Q5 | 預設 | 念到一半中斷時不比對已聽到的內容，仍計入跟讀句數（OOA 預設，R54、R58） |
| Q6 | 預設 | 對答案時翻譯失敗或無法翻成母語，需求沒寫要顯示什麼（本步開的預設：和平常的字幕相同，只顯示原文與「翻譯失敗」或「無法翻譯這個語言」，R56） |

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 再把 `Shadowing` 的錄音拆成另一個類別 | S144–S151、S180 | 不拆：S180 點名的是跟讀流程，錄音的開始與停止是流程的一段，按鈕、重播與對答案都要一起判斷；計入與比對已依主體拆出 | 新增一個錄音流程類別，和 `Shadowing` 互相詢問能不能按 | Ⓑ |
| 麥克風收到的聲音怎麼交給辨識服務 | S144、S148 | 不畫：收音由 `SpeechRecognizer` 的實作自己開始與停止，`Microphone` 只管權限與有沒有麥克風 | `Microphone` 新增開始與停止收音，`SpeechRecognizer.recognize` 多一個聲音的參數 | Ⓑ |
| `ShadowingStatus` 只有一個查詢 | S140「影片因跟讀而停下時」 | `HoverPause` 也問 `isActive`：跟讀作用中而影片在播放時沒有平常的字幕可以移入，結果和只在停下時判斷相同 | 新增 `isPausedByShadowing()`，`HoverPause` 另依賴一個抽象 | Ⓑ |
| 使用條件由跟讀自己判斷，不和 `StudyTimer` 共用 | S132「這些條件與學習時間的計時條件相同」 | 不做：計時沒有要說明的原因，也多了播放中與暫記的條件，需求已滿足 | 抽出共用的使用條件類別，`StudyTimer.count` 與 `unavailableReason` 改呼叫它 | Ⓑ |

### 推論前提

| 前提 | 用在哪裡 |
|---|---|
| 短句和後面併成的整句才是一個跟讀句；開啟時影片在併入的後半，也從併成的整句開頭播放 | `Shadowing.turnOn`、`userSeeked` 找目前這一句（S133、S134） |
| 插件畫面知道插件開關、字幕、音軌、學習語言與廣告何時改變 | `PluginUi ..> Shadowing` 轉達 `conditionsChanged`、`videoChanged`（R53） |
| 錄音期間就取得已辨識的文字，按「對答案」時不必再等 | `SpeechRecognizer.recognize`、`Recording.hear`（沿用 OOA S148-P3） |
| 網站沒有跟讀 | `ShadowingStatus.isActive` 在網站為否，網站的解釋檢視不受影響（R43） |
