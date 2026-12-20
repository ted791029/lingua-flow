# linguaflow 的 OOA＋OOD 流程紀錄

- 主題：linguaflow
- 需求：需求.md
- 驗收：../features/acceptance/
- 主圖：ood-linguaflow.puml
- OOA：ooa-linguaflow.md
- 狀態：結束，最終版 v6

## 直接修

| R# | 發現於 | 問題 | 怎麼修 | 依據 |
|---|---|---|---|---|
| R29 | 驗收 | 需求新增滑鼠停留開啟解釋面板，主圖只有點選與拖曳；自動關閉計時結束時停在另一個詞上會關掉面板（AC-05） | 新增 `ExplanationView.pointerMoved(displaySentence, word, leftButtonDown)` 與私有的 `openDwelledWord(displaySentence, word)`、`ExplanationView "*" --> "0..1" Word`（滑鼠下的詞）、`PointerPosition.isPointerOnWord(word)`；改 `lookUp`、`askAi`、`autoClose` 的附註。規則放 `ExplanationView`：它已有目前的選取、面板開關與自動關閉，停留和自動關閉要一起判斷；另開類別會和它互相依賴。插件畫面只轉達滑鼠下的詞 | S97、S126、S128、S129 |
| R30 | 驗收 | 停留與拖曳開啟面板時要以詞的文字與語言查詢，`Word` 沒有文字的查詢、`DisplaySentence` 拿不到語言（AC-04、AC-05） | 新增 `Word.text`（私有）、`Word.getText()`、`DisplaySentence.getLanguage()` | S18、S81、S126 |
| R31 | 驗收 | 拖曳中標示涵蓋的詞沒有操作承接（AC-04）；`lookUp` 的附註仍寫跨兩句只留第一句 | 新增 `PluginUi.showDragSelection(displaySentence, from, to)` 與 `PluginUi ..> DisplaySentence`；`selectPhrase` 的附註寫明放開時才執行；`lookUp` 的附註改成片語無法跨兩條顯示句 | S125、S113、S114 |
| R32 | 驗收 | Q15 的預設被推翻：三種文字以外的語言沒有每行字數 | `Script` 的值 `LATIN` 改成 `OTHER`（42），新增 `KOREAN`（16）；`Language` 到 `Script` 由 0..1 改回 1，取代 R20；改 `Language.charsPerLine` 與 `Script` 的附註 | S93、Q15 |
| R33 | 驗收 | 停頓門檻與找不到切點時的切法已寫進需求，附註沒有寫出（AC-02、AC-15） | 改 `SubtitleTrack.splitIntoSentences`、`SubtitleSentence.splitIntoDisplaySentences` 的附註 | S93、Q13、Q14 |
| R34 | 驗收 | Q17 的預設被推翻：附註寫已匯入時不重複（AC-16） | `Dictionary.import`、`EcdictDictionary.import`、`WiktionaryDictionary.import` 的附註改成整批取代同一種語言原本的內容 | S109、Q17 |
| R35 | 驗收 | 加入時內容其實已在單字庫，附註沒有寫狀態與例句不變，也沒有寫面板與標色顯示實際的狀態（AC-17） | 改 `VocabularyCollector.add`、`VocabularyBook.add` 的附註，完成後以既有的 `book.find` 取得實際的狀態顯示；操作不變 | S100 |
| R36 | 驗收 | 片語分頁篩選或搜尋沒有結果時的文字沒有寫（AC-18） | 改 `Website.showEmptyTab` 的附註；操作不變 | S108 |
| R37 | 驗收 | 首頁要顯示總學習時數，主圖只有限期間內的 `StatisticsPeriod.totalMinutes` 與 `Website.showStatistics`（AC-20） | 新增類別 `StudyTimeHistory`（全部計入的紀錄，放進學習時間模組）與 `totalMinutes(language)`、`Website.showTotalStudyTime(minutes)`，以及 `StudyTimeHistory "1" --> "*" StudyTimeRecord`、`Website ..> StudyTimeHistory`。不併進 `StatisticsPeriod`：總學習時數不屬於任何期間，也不隨期間改變。時與分的顯示格式留在 `Website`，規則類別只回傳分鐘數 | S130 |

## 沒修好的問題

| 問題 | 在哪裡 | 試過什麼 |
|---|---|---|

## 預設表

| Q# | 發現於 | 原文 | 狀態 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|
| Q13 | OOA | S93 | 已解決 | 整份沒有句末標點的自動產生字幕，在說話停頓 0.5 秒以上處切開（使用者回答，FR-001，R33） | — | — |
| Q14 | OOA | S93 | 已解決 | 找不到標點、連接詞或介系詞可切時，在最接近上限的兩個詞之間切開（使用者回答，FR-001、AC-15，R33） | — | — |
| Q15 | OOA | S93 | 已解決 | 韓文每行 16 字，英文與其他所有語言每行 42 字，每個語言都有每行字數（使用者回答，推翻預設，FR-001，R32） | — | — |
| Q16 | OOA | S96 | 預設 | 拖曳後在字幕框內、但不在詞上放開時，以拖曳中最後經過的詞為終點（換到另一條顯示句取消選取、字幕框外放開以最後經過的詞為終點，需求已寫明：S113、S125） | `PluginUi.showDragSelection` 的附註，例如改成取消選取 | OOA |
| Q17 | OOA | S109 | 已解決 | 再次匯入時以新的內容整批取代同一種語言原本的內容（使用者回答，推翻預設，FR-024、AC-16，R34） | — | — |
