# LinguaFlow 的 Ⓑ 精煉紀錄

## 第 1 輪

- 看的是：v2
- 範圍：和 v1 相比改過的元素，出處含 S93–S124，扣掉照 Form 畫的元素（C1、C2、C3、C4）
- 產生：R15–R28，存成 v3

### 驗收核對

| 情境 | 走到哪些元素 | 結果 |
|---|---|---|
| AC-01、AC-02 | `BilingualSubtitle.start` → `CaptionFeed.readSubtitle` → `SubtitleTrack.splitIntoSentences` → `SubtitleSentence.splitIntoDisplaySentences` → `DisplaySentence.startTime`／`endTime` → `BilingualSubtitle.show` → `SubtitleScreen.showSubtitle` | R21：`show` 只拿到字幕句，拿不到要顯示的顯示句；R18、R19：顯示句的時間與每行字數要讀別的類別的屬性；R16：`WordTiming` 的時間沒有查詢 |
| AC-03 | `PluginUi.showSettingsButton`、`showSettingsPanel` → `PluginDisplaySettings.setShowTranslation` → `BilingualSubtitle.show` | R27：切換後沒有操作讓字幕立即重新顯示；R16：`showTranslation` 沒有查詢；R17：`remember` 只有自己呼叫 |
| AC-04 | `PluginUi` → `ExplanationView.selectPhrase` → `PanelDisplay.showPanel`；`ExplanationView.autoClose` → `HoverPause.panelClosed` | R22：`selectPhrase` 拿不到所在的顯示句；R25：`autoClose` 依賴邊界類別 `PluginUi`；R26：自動關閉沒有關閉畫面上面板的操作，`HoverPause.panelClosed` 要的滑鼠位置 `ExplanationView` 拿不到 |
| AC-05 | `ExplanationView.autoClose`、`ExplanationView.askAi` | 走得通（R25、R26 改過後） |
| AC-06 | `ExplanationView.lookUp` → `PanelDisplay.showPanel`；`ExplanationView.askAi` → `ExplanationQuery.askAi` → `AiService.explain` | R24：`Selection` 仍連到 S18 的原句（字幕句）；R23：`AiService.explain` 拿不到上下文，附註仍寫依原句 |
| AC-07、AC-08 | `VocabularyCollector.offer`、`add`、`switchStatus` → `VocabularyBook.add`、`VocabularyEntry.switchStatus`、`addExample` | 走得通；R24 一併改 `VocabularyCandidate.getSentence` 的附註 |
| AC-09、AC-10 | `Website.showTab`、`showTabCounts`、`showEmptyTab` → `VocabularyBook.listEntries`、`countEntries`、`remove` | 走得通 |
| AC-11、AC-12、AC-13 | `Website`、`Settings`、`VocabularySize`、`StatisticsPeriod`、`LinguaFlowService` | 不算缺口：這次沒有改到的元素，20261125-220826 已走過 |
| AC-14 | `ExplanationQuery.lookUp` → `Dictionary.isAvailable`、`Dictionary.import` | R28：`import`、`isImported` 在介面上不是抽象，兩套辭典沒有實作，承接不了各自的匯入 |
| AC-01、AC-02、AC-15（v5 重新核對） | `SubtitleTrack.splitIntoSentences` → `SubtitleSentence.splitIntoDisplaySentences` → `Language.charsPerLine` → `BilingualSubtitle.show` | 走得通（R32、R33 改過後） |
| AC-03（v5 重新核對） | 和第 1 輪相同，`PluginDisplaySettings.setShowTranslation` → `BilingualSubtitle.applyDisplaySettings` | 走得通 |
| AC-04（v5 重新核對） | `PluginUi.showDragSelection` → `DisplaySentence.wordsBetween`；放開 → `ExplanationView.selectPhrase` → `PanelDisplay.showPanel`；`ExplanationView.autoClose` → `HoverPause.panelClosed` | R31：拖曳中標示沒有操作承接；R30：詞的文字與語言沒有查詢。面板位置是版面，主圖不描述 |
| AC-05（v5 重新核對） | `ExplanationView.pointerMoved` → `openDwelledWord` → `PointerPosition.isPointerOnWord` → `lookUp` → `PanelDisplay.showPanel`；`askAi` → `autoClose` | R29：沒有停留開啟與換詞的操作 |
| AC-06～AC-12（v5 重新核對，沒有 AC-13） | 和第 1 輪相同 | 走得通 |
| AC-14、AC-16、AC-19（v5 重新核對） | `Dictionary.import` → `isImported` → `isAvailable` → `ExplanationQuery.lookUp` → `Dictionary.explain`；AC-19 由 `Website` → `ExplanationView.lookUp` 進入 | R34：再次匯入的附註寫不重複，與 AC-16 相反；其餘走得通 |
| AC-17（v5 核對） | `VocabularyCollector.add` → `VocabularyBook.add` → `VocabularyBook.find` → `VocabularyActionDisplay.showEntryStatus`；`PluginUi` → `VocabularyMarker.highlight` → `MarkedWords.markedEntries` | R35：附註沒有寫維持並顯示實際的狀態 |
| AC-18（v5 核對） | `Website.showTab` → `VocabularyBook.countEntries` → `Website.showEmptyTab` | R36：附註沒有寫片語分頁沒有符合時的文字 |
| AC-20（v6 核對） | `UnsentStudyTime.resend` → `StudyTimeStore.save`；`Website` → `StudyTimeHistory.totalMinutes` → `Website.showTotalStudyTime`；`StatisticsPeriod.totalMinutes`、`previous` → `Website.showStatistics`；`Settings.chooseLearningLanguage` 換成日文後重新取得 | R37：沒有加總全部紀錄與顯示總學習時數的操作 |

### 改動表

| R# | 原則 | 改動前 | 改動後 | 理由（症狀） |
|---|---|---|---|---|
| R15 | 封裝 | `Language` 的 script，`PluginDisplaySettings` 的 showTranslation，`DisplaySentence` 的 original，`WordTiming` 的 startTime、endTime 沒有可見度 | 全部 `-` | 屬性不是私有的 |
| R16 | 封裝：剛好的查詢 | `DisplaySentence`、`WordTiming`、`PluginDisplaySettings` 沒有查詢；`CaptionSegment.sourceType()` | 新增 `DisplaySentence.getOriginal()`、`getWords()`、`WordTiming.getStartTime()`、`getEndTime()`、`PluginDisplaySettings.isTranslationShown()`；刪掉 `CaptionSegment.sourceType()` | 畫面要讀顯示句的原文與詞、顯示句要讀字的時間、`BilingualSubtitle` 與設定面板要讀是否顯示翻譯；`sourceType()` 沒人呼叫，切句由擁有來源類型的 `SubtitleTrack` 自己判斷 |
| R17 | 封裝 | `+PluginDisplaySettings.remember()` | `-remember()` | 只有自己的 `setShowTranslation` 呼叫 |
| R18 | 封裝 | `DisplaySentence.startTime`／`endTime` 依所在字幕段的時間按字數比例推算 | 新增 `CaptionSegment.timeAt(charOffset: int): number`，顯示句只問結果 | 顯示句讀字幕段的開始、結束時間與文字，再替字幕段推算時間 |
| R19 | 封裝 | `SubtitleSentence.splitIntoDisplaySentences` 依 `Language.script` 查每行字數 | 新增 `Language.charsPerLine(): int`，字幕句只問結果 | 字幕句讀語言的文字再替語言查每行字數表 |
| R20 | 承接需求 | `Language "*" --> "1" Script : script [S93-P11]` | `Language "*" --> "0..1" Script`；`Script` 附註補上其他文字 | Q15（預設：其他文字只套用 7 秒的上限），三種文字以外的語言畫不出來 |
| R21 | 承接需求 | `BilingualSubtitle.show(sentence: SubtitleSentence)`、`SubtitleScreen.showSubtitle(original: string, translation: string)` | `show(sentence: SubtitleSentence, displaySentence: DisplaySentence)`、`showSubtitle(displaySentence: DisplaySentence, translation: string)`；新增 `BilingualSubtitle ..> DisplaySentence` | S93、S94「以顯示句為單位顯示」，`show` 拿不到要顯示的顯示句；S96 要在顯示句的詞上拖曳，畫面只拿到字串 |
| R22 | 承接需求 | `ExplanationView.selectPhrase(from: Word, to: Word)` | `selectPhrase(displaySentence: DisplaySentence, from: Word, to: Word)`；新增 `DisplaySentence.wordsBetween(from: Word, to: Word): Word[*]` 與 `ExplanationView ..> DisplaySentence` | S96「同一條顯示句的另一個詞」「兩者之間相連的詞」，`selectPhrase` 拿不到所在的顯示句 |
| R23 | 承接需求 | `ExplanationView.askAi(content, sentence)`、`ExplanationQuery.askAi(content, sentence, nativeLanguage)`、`AiService.explain(text, sentence, language)`，附註寫依原句 | 三個操作與 `ClaudeAiService.explain` 加上 `context: ExplanationContext`；新增 `BilingualSubtitle.contextOf(displaySentence: DisplaySentence): ExplanationContext`、`ExplanationContext.getSentences(): string[*]` 與三條依賴；附註改成依顯示句並參考上下文 | S103（FR-012 取代 S20 的依原句），請 AI 解釋的操作拿不到上下文，也沒有人建立上下文 |
| R24 | 承接需求 | `Selection "*" --> "1" SubtitleSentence : [S18-L4]` 與 `Selection "*" --> "1" DisplaySentence` 並存；`VocabularyCandidate.getSentence` 附註寫原句 | 刪掉連到字幕句的線，S18-L4 移到連到顯示句的線；附註改成所在的顯示句 | S102（FR-011 取代 S18 的所在原句），AC-06 原句是顯示句，舊線仍指向字幕句 |
| R25 | 依賴反轉 | `ExplanationView ..> PluginUi`，`PluginUi.isPointerOnSelectionOrPanel` | 抽出 `PointerPosition.isPointerOnSelectionOrPanel(selection: Selection): bool`，`PluginUi` 實作，`ExplanationView` 只依賴抽象 | Level 0 的 `ExplanationView` 依賴 Level 3 插件畫面的具體類別 |
| R26 | 承接需求 | `ExplanationView.autoClose` 直接依賴 `HoverPause`；`PanelDisplay` 沒有關閉面板 | 新增 `PanelDisplay.closePanel()`；刪掉 `ExplanationView ..> HoverPause`，S99-L1 移到 `PluginUi ..> HoverPause` | S97 自動關閉要讓畫面上的面板消失，沒有承接的操作；S99 的 `HoverPause.panelClosed(pointerOnSubtitle)` 要滑鼠位置，`ExplanationView` 拿不到，手動關閉時已由畫面轉達 |
| R27 | 承接需求 | 改「顯示字幕翻譯」後沒有操作讓字幕重新顯示 | 新增 `BilingualSubtitle.applyDisplaySettings()`，由 `PluginUi` 轉達 | S105「切換必須立即生效」，S118 開關關閉時開啟後才套用，沒有承接的操作 |
| R28 | 承接需求 | `Dictionary` 的 `+import()`、`+isImported()` 不是抽象，`EcdictDictionary`、`WiktionaryDictionary` 沒有實作 | 兩個操作改成 `{abstract}`，兩套辭典各自實作 | S109、AC-14 匯入的是各辭典自己的來源，介面上的操作承接不了；C1 的角色與繼承不變 |

### 留給 Ⓒ 的清單

| 變化 | 出處 | 目前在模型中的位置 |
|---|---|---|
| 字幕句的切法依字幕有沒有句末標點、來源類型（自動產生的依停頓）而不同 | S93、Q13 | `SubtitleTrack.splitIntoSentences` |
| 顯示句每行字數依語言的文字而不同 | S93、Q15 | `Language.charsPerLine`（R19） |
| 顯示句出現與消失的時間依字幕有沒有每個字的時間而不同 | S94 | `DisplaySentence.startTime`、`endTime`（R18） |
| 請 AI 解釋的依據依來源而不同（插件：顯示句與上下文；網站：選的例句） | S103 | `ExplanationQuery.askAi`、`AiService.explain`（R23） |
| 字幕顯示翻譯與否依「顯示字幕翻譯」，設定改變時字幕要立即更新 | S105、S118 | `BilingualSubtitle.show`、`applyDisplaySettings`（R27） |
| 切換狀態時加不加例句依切換方向與字幕是否自動翻譯而不同 | S101 | `VocabularyCollector.switchStatus` |
| 匯入方式依辭典來源而不同 | S109 | `Dictionary.import`、`EcdictDictionary.import`、`WiktionaryDictionary.import`（R28） |
| 空狀態說明依分頁類型而不同 | S108 | `Website.showEmptyTab` |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `SubtitleSentence "1" -- "1..*" DisplaySentence` | 反方向的理由有兩個，寫不出唯一理由：顯示句出現時要找到所屬字幕句的翻譯（S95-L1）、上下文的所屬字幕句由顯示句推得（S103-L2）；沒有編 R#，兩個方向都保留 |
| `ExplanationView ..> PointerPosition` 與 `PluginUi ..> ExplanationView`（`PluginUi` 實作 `PointerPosition`） | 畫面把點選與拖曳轉達給解釋檢視，解釋檢視要問滑鼠是否還在選取的內容或面板上（S97）；已降成依賴抽象（R25） |
| `BilingualSubtitle ..> SubtitleScreen` 與 `PluginUi ..> BilingualSubtitle`（`PluginUi` 實作 `SubtitleScreen`） | 字幕要顯示在畫面上，畫面要轉達開關、設定改變與取得上下文（R21、R23、R27）；已經過抽象 |

### 待確認問題

| # | 狀態 | 說明 |
|---|---|---|
| Q13 | 預設 | 沒有句末標點的自動產生字幕，停頓達 0.5 秒時切開（OOA 預設） |
| Q14 | 預設 | 找不到標點、連接詞或介系詞可切時，在最接近上限的兩個詞之間切開（OOA 預設） |
| Q15 | 預設 | 三種文字以外只套用 7 秒的上限（OOA 預設）；R20 照它把 `Language` 到 `Script` 改成 0..1 |
| Q16 | 預設 | 拖曳到另一條顯示句時取消；放開時不在詞上以最後經過的詞為終點（OOA 預設） |
| Q17 | 預設 | 辭典已匯入時再次執行指令不重複匯入（OOA 預設） |

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 上下文由誰建立 | S103「附上它所屬的字幕句與前後各一個字幕句」 | `BilingualSubtitle.contextOf`：播放中依序持有整份字幕句的是它，畫面點選時已經在跟它互動 | 改由 `SubtitleTrack` 建立，畫面或解釋檢視要多依賴字幕整份 | Ⓑ |
| 設定面板與分頁的開關規則留在邊界類別 | S104、S107、S118 | 不移：`showSettingsPanel`、`closeSettingsPanel`、`showTab` 的附註只是畫面怎麼開關與切換，不涉及業務資料，診斷表「邊界類別的規則判斷」針對的是業務判斷 | 新增一個業務類別記面板與分頁的狀態，畫面改問它 | Ⓑ |
| 辭典匯入指令要不要畫成類別 | S109「由使用者手動執行一次指令」 | 不畫：指令和 Client 組裝一樣是程式進入點，只呼叫 `Dictionary.import` | 新增一個匯入指令類別與依賴 | Ⓑ |
| 設定改變時字幕更新的方式 | S105「切換必須立即生效」 | 沿用畫面轉達開關事件的做法，由 `PluginUi` 呼叫 `applyDisplaySettings`；要不要改成通知交給 Ⓒ | 改成設定主動通知字幕 | Ⓒ 前半 |

### 推論前提

| 前提 | 用在哪裡 |
|---|---|
| 插件畫面知道目前顯示的是哪一條顯示句與它的詞，點選與拖曳時把它們交給業務類別 | `SubtitleScreen.showSubtitle(displaySentence, …)`（R21）、`ExplanationView.selectPhrase(displaySentence, …)`（R22）、`BilingualSubtitle.contextOf`（R23） |
| 網站單字庫請 AI 時沒有上下文，只依選的例句 | `AiService.explain` 的 context 在網站為空（R23） |
| 每套辭典匯入的是自己的來源資料 | `EcdictDictionary.import`、`WiktionaryDictionary.import`（R28） |
| 第一句沒有前一句、最後一句沒有後一句 | `ExplanationContext.getSentences` 沒有的略過（R23，沿用 OOA S103-L3） |
