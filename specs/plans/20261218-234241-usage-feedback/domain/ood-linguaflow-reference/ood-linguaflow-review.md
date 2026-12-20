# linguaflow 審查摘要

- 最終版：v6，主圖 [ood-linguaflow.puml](../ood-linguaflow.puml)（快照 [v6-修-第3輪.puml](../ood-linguaflow-history/主圖/v6-修-第3輪.puml)）
- 模組圖：[總覽.mmd](../模組/總覽.mmd)、[L0-核心概念/單字庫.mmd](../模組/L0-核心概念/單字庫.mmd)、[L0-核心概念/學習時間.mmd](../模組/L0-核心概念/學習時間.mmd)、[L0-核心概念/插件的字幕與學習輔助.mmd](../模組/L0-核心概念/插件的字幕與學習輔助.mmd)、[L0-核心概念/查詢解釋.mmd](../模組/L0-核心概念/查詢解釋.mmd)、[L0-核心概念/解釋檢視.mmd](../模組/L0-核心概念/解釋檢視.mmd)、[L0-核心概念/設定與語言.mmd](../模組/L0-核心概念/設定與語言.mmd)、[L1-插件/AI 解釋插件.mmd](../模組/L1-插件/AI 解釋插件.mmd)、[L1-插件/YouTube 讀取插件.mmd](../模組/L1-插件/YouTube 讀取插件.mmd)、[L1-插件/日文斷詞插件.mmd](../模組/L1-插件/日文斷詞插件.mmd)、[L1-插件/機器翻譯插件.mmd](../模組/L1-插件/機器翻譯插件.mmd)、[L1-插件/辭典插件.mmd](../模組/L1-插件/辭典插件.mmd)、[L3-應用/插件畫面.mmd](../模組/L3-應用/插件畫面.mmd)、[L3-應用/本機服務.mmd](../模組/L3-應用/本機服務.mmd)、[L3-應用/網站畫面.mmd](../模組/L3-應用/網站畫面.mmd)
- 依據：[ood-linguaflow-loop.md](ood-linguaflow-loop.md)、[ood-linguaflow-forces.md](ood-linguaflow-forces.md)、[ood-linguaflow-refine.md](ood-linguaflow-refine.md)、[ood-linguaflow-architecture.md](ood-linguaflow-architecture.md)

## 一、套了哪些模式

無（察覺紀錄沒有套成的衝突）

## 二、沒修好的問題

無

## 三、直接修了什麼

初步精煉之後當場修的改動；Ⓑ 自己的改動見精煉紀錄的改動表。

| 步驟 | R# | 問題 | 怎麼修 | 依據 |
|---|---|---|---|---|
| 驗收 | R29 | 需求新增滑鼠停留開啟解釋面板，主圖只有點選與拖曳；自動關閉計時結束時停在另一個詞上會關掉面板（AC-05） | 新增 `ExplanationView.pointerMoved(displaySentence, word, leftButtonDown)` 與私有的 `openDwelledWord(displaySentence, word)`、`ExplanationView "*" --> "0..1" Word`（滑鼠下的詞）、`PointerPosition.isPointerOnWord(word)`；改 `lookUp`、`askAi`、`autoClose` 的附註。規則放 `ExplanationView`：它已有目前的選取、面板開關與自動關閉，停留和自動關閉要一起判斷；另開類別會和它互相依賴。插件畫面只轉達滑鼠下的詞 | S97、S126、S128、S129 |
| 驗收 | R30 | 停留與拖曳開啟面板時要以詞的文字與語言查詢，`Word` 沒有文字的查詢、`DisplaySentence` 拿不到語言（AC-04、AC-05） | 新增 `Word.text`（私有）、`Word.getText()`、`DisplaySentence.getLanguage()` | S18、S81、S126 |
| 驗收 | R31 | 拖曳中標示涵蓋的詞沒有操作承接（AC-04）；`lookUp` 的附註仍寫跨兩句只留第一句 | 新增 `PluginUi.showDragSelection(displaySentence, from, to)` 與 `PluginUi ..> DisplaySentence`；`selectPhrase` 的附註寫明放開時才執行；`lookUp` 的附註改成片語無法跨兩條顯示句 | S125、S113、S114 |
| 驗收 | R32 | Q15 的預設被推翻：三種文字以外的語言沒有每行字數 | `Script` 的值 `LATIN` 改成 `OTHER`（42），新增 `KOREAN`（16）；`Language` 到 `Script` 由 0..1 改回 1，取代 R20；改 `Language.charsPerLine` 與 `Script` 的附註 | S93、Q15 |
| 驗收 | R33 | 停頓門檻與找不到切點時的切法已寫進需求，附註沒有寫出（AC-02、AC-15） | 改 `SubtitleTrack.splitIntoSentences`、`SubtitleSentence.splitIntoDisplaySentences` 的附註 | S93、Q13、Q14 |
| 驗收 | R34 | Q17 的預設被推翻：附註寫已匯入時不重複（AC-16） | `Dictionary.import`、`EcdictDictionary.import`、`WiktionaryDictionary.import` 的附註改成整批取代同一種語言原本的內容 | S109、Q17 |
| 驗收 | R35 | 加入時內容其實已在單字庫，附註沒有寫狀態與例句不變，也沒有寫面板與標色顯示實際的狀態（AC-17） | 改 `VocabularyCollector.add`、`VocabularyBook.add` 的附註，完成後以既有的 `book.find` 取得實際的狀態顯示；操作不變 | S100 |
| 驗收 | R36 | 片語分頁篩選或搜尋沒有結果時的文字沒有寫（AC-18） | 改 `Website.showEmptyTab` 的附註；操作不變 | S108 |
| 驗收 | R37 | 首頁要顯示總學習時數，主圖只有限期間內的 `StatisticsPeriod.totalMinutes` 與 `Website.showStatistics`（AC-20） | 新增類別 `StudyTimeHistory`（全部計入的紀錄，放進學習時間模組）與 `totalMinutes(language)`、`Website.showTotalStudyTime(minutes)`，以及 `StudyTimeHistory "1" --> "*" StudyTimeRecord`、`Website ..> StudyTimeHistory`。不併進 `StatisticsPeriod`：總學習時數不屬於任何期間，也不隨期間改變。時與分的顯示格式留在 `Website`，規則類別只回傳分鐘數 | S130 |

## 四、驗收核對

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

## 五、預設表

需求問題的預設（設計的事不進預設表，見第六節）。

| Q# | 發現於 | 原文 | 狀態 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|
| Q13 | OOA | S93 | 已解決 | 整份沒有句末標點的自動產生字幕，在說話停頓 0.5 秒以上處切開（使用者回答，FR-001，R33） | — | — |
| Q14 | OOA | S93 | 已解決 | 找不到標點、連接詞或介系詞可切時，在最接近上限的兩個詞之間切開（使用者回答，FR-001、AC-15，R33） | — | — |
| Q15 | OOA | S93 | 已解決 | 韓文每行 16 字，英文與其他所有語言每行 42 字，每個語言都有每行字數（使用者回答，推翻預設，FR-001，R32） | — | — |
| Q16 | OOA | S96 | 預設 | 拖曳後在字幕框內、但不在詞上放開時，以拖曳中最後經過的詞為終點（換到另一條顯示句取消選取、字幕框外放開以最後經過的詞為終點，需求已寫明：S113、S125） | `PluginUi.showDragSelection` 的附註，例如改成取消選取 | OOA |
| Q17 | OOA | S109 | 已解決 | 再次匯入時以新的內容整批取代同一種語言原本的內容（使用者回答，推翻預設，FR-024、AC-16，R34） | — | — |

## 六、沒套的候選與設計決定

衝突表上有、對照表沒有套成的衝突，察覺紀錄沒套的候選，以及精煉紀錄、對照表、架構紀錄的設計決定；設計決定由各步依判準決定，不是待確認的問題。

| 步驟 | 輪 | 類型 | 候選或要決定的事 | 原文 | 理由、預設或決定 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|---|
| Ⓒ 前半 | 1 | 沒有衝突 | 字幕句的切法：`SubtitleTrack.splitIntoSentences`（Strategy） | — | 「且未來會持續擴充新的行為」「擴充新的〈切法〉時，不必修改既有的〈SubtitleTrack〉」：這次沒有設計需求指名字幕句的切法；起點快照的 `SubtitleTrack.merge`（S7 最多合併 4 段）被 S93 取代，是把舊的改掉，不是新舊並存，增量擴充的第 1 項不成立 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 每行字數：`Language.charsPerLine`（各句型的「好比」） | — | 「且未來會持續擴充新的行為」：S93 只給三種文字的每行字數，沒有設計需求指名文字；起點快照沒有舊做法 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 顯示句的出現與消失時間：`DisplaySentence.startTime`、`endTime`（Strategy） | — | 同上：S94 只寫兩種算法，沒有設計需求指名時間的算法；起點快照依 S7 的整句時間顯示，被 S94 取代 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 請 AI 解釋的依據：`ExplanationQuery.askAi`、`AiService.explain`（Strategy） | — | 「且未來會持續擴充新的行為」：S103 只寫插件與網站兩種依據，沒有設計需求指名請 AI 的依據；AI 供應商的抽換是既有的 C2，這次沒有多出供應商 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 顯示字幕翻譯與設定改變後的更新：`BilingualSubtitle.show`、`applyDisplaySettings`（Observer） | — | 「〈多個類別，如 A, B, C〉都需要執行一些行為來響應此事件」：S105 只有插件字幕要響應，解釋面板的機器翻譯與解釋不受影響；「擴充新的〈觀察者〉時，不必修改既有的〈Context〉」：沒有設計需求指名要增加響應 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 切換狀態時加不加例句：`VocabularyCollector.switchStatus`（Strategy） | — | 「在〈切換狀態〉中可抽換多種行為之一」：S101 只是依切換方向與字幕是否自動翻譯多一個條件，不是可抽換的做法；也沒有設計需求指名 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 辭典的匯入：`Dictionary.import`（Strategy） | — | 「在〈匯入辭典〉中可抽換多種行為之一」：S109 一次指令匯入辭典，英文與日文辭典都要匯入，不是從中選一種；只剩「擴充新的〈辭典〉時，不必修改既有的〈Context〉」一句（辭典可抽換是既有 C1 的設計需求 S86），只有一個 Force | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 分頁的空狀態：`Website.showEmptyTab`（Strategy） | — | 「且未來會持續擴充新的行為」：S108 只寫片語分頁的說明，沒有設計需求指名分頁的種類 | — | — |
| Ⓒ 前半 | 1 | 沒有衝突 | 只有一份：`PluginDisplaySettings`（Singleton） | — | 「被創建時，需消耗十分昂貴的資源」「存在多位 Client 可能併發依賴〈PluginDisplaySettings〉而因此同時併發創建」：S104、S106 只寫只有一份、所有分頁共用，沒有寫建立成本與併發建立 | — | — |
| Ⓑ | 1 | 設計決定 | 上下文由誰建立 | S103「附上它所屬的字幕句與前後各一個字幕句」 | `BilingualSubtitle.contextOf`：播放中依序持有整份字幕句的是它，畫面點選時已經在跟它互動 | 改由 `SubtitleTrack` 建立，畫面或解釋檢視要多依賴字幕整份 | Ⓑ |
| Ⓑ | 1 | 設計決定 | 設定面板與分頁的開關規則留在邊界類別 | S104、S107、S118 | 不移：`showSettingsPanel`、`closeSettingsPanel`、`showTab` 的附註只是畫面怎麼開關與切換，不涉及業務資料，診斷表「邊界類別的規則判斷」針對的是業務判斷 | 新增一個業務類別記面板與分頁的狀態，畫面改問它 | Ⓑ |
| Ⓑ | 1 | 設計決定 | 辭典匯入指令要不要畫成類別 | S109「由使用者手動執行一次指令」 | 不畫：指令和 Client 組裝一樣是程式進入點，只呼叫 `Dictionary.import` | 新增一個匯入指令類別與依賴 | Ⓑ |
| Ⓑ | 1 | 設計決定 | 設定改變時字幕更新的方式 | S105「切換必須立即生效」 | 沿用畫面轉達開關事件的做法，由 `PluginUi` 呼叫 `applyDisplaySettings`；要不要改成通知交給 Ⓒ | 改成設定主動通知字幕 | Ⓒ 前半 |
| Ⓓ | 1 | 設計決定 | 把 Client 的組裝抽成 Level 2 門面模組 | 無 | 不分出：沒有直接要求簡化使用方式的句子 | 新增門面模組與門面類別，總覽多依賴線 | Ⓓ |
| Ⓓ | 1 | 設計決定 | `LinguaFlowService` 放哪裡 | S79「保存設定、單字庫與學習時間的本機服務」；C-DOM-01 | 自成 Level 3 本機服務模組：它是邊界類別，不是業務概念、資料、規則或抽象 | 併入某個 Level 0 模組會違反 C-DOM-01 | Ⓓ |
| Ⓓ | 1 | 設計決定 | `MachineTranslator`、`JapaneseTokenizer`、`Word` 放哪個部分 | S88、S89、S92 | 放在設定與語言：字幕、查詢解釋、單字庫共用，放在任一使用者的部分會讓部分之間多出依賴或循環 | 各自另成一個 Level 0 模組，設定檔與總覽多兩個模組 | Ⓓ |
| Ⓓ | 1 | 設計決定 | `ExplanationContext` 放哪個部分 | S103「附上它所屬的字幕句與前後各一個字幕句作為上下文」 | 放在插件的字幕與學習輔助：它由顯示句與字幕句組成，由 `BilingualSubtitle` 建立；放進查詢解釋會讓查詢解釋與插件的字幕與學習輔助互相依賴 | 放進查詢解釋，兩個部分形成循環，要再抽一層上下文的抽象 | Ⓓ |
| Ⓓ | 1 | 設計決定 | `PluginDisplaySettings` 放哪個部分 | S106「這個設定只在插件，不得出現在網站」 | 放在插件的字幕與學習輔助，和 `PluginSwitch` 一起；放進設定與語言會讓網站共用的設定多出插件專用的設定 | 放進設定與語言，`BilingualSubtitle` 改依賴那個部分 | Ⓓ |

## 七、沒有出處的元素

主圖上找不到 S#、R#、C#、Q# 出處的類別、操作與線（屬性不檢查）。

無
