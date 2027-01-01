# Truth 異動紀錄：20261230-233539-subtitle-segmentation

記錄這個 plan 對 truth 的新增（ADD）、修改（MOD）與刪除（DEL）。對象的路徑相對於 `specs/truth/`；原因是本 plan 的需求編號、開發發現的 AC 編號，或「技術：」加一句說明。

## technical-research（techstack.md）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `techstack.md` ＞ 切句與顯示句 | 原本依句末標點、縮寫表、間隔與停頓切句，從句首取最接近上限的位置切成顯示句；改為加上換人說話的符號與各書寫系統的句末標點，過長的依標點、停頓、連接詞、其他詞界的順序選兩邊長度最接近的位置，英文避開 I、and、to 這類字後面 | FR-001、FR-003、FR-004、FR-005、FR-006、FR-015 |
| ADD | `techstack.md` ＞ 切句用的日文詞組 | 新增套件 `budoux`，取得日文的詞組 | FR-008 |
| ADD | `techstack.md` ＞ 切句用的詞界 | 新增以 `Intl.Segmenter` 核對日文詞組、切開不以空白分詞的語言 | FR-005、FR-008 |
| ADD | `techstack.md` ＞ 換人說話符號的去除 | 新增插件與網站共用的純函式，例句只在顯示與請 AI 解釋前處理 | FR-016、FR-019 |
| MOD | `techstack.md` ＞ 翻譯排程 | 排程與快取的單位由字幕句改為每條顯示句要翻譯的原文；整句的翻譯在譯文自己的標點分給各條 | FR-009、FR-010、FR-013、FR-059 |
| MOD | `techstack.md` ＞ 套件安裝清單 | `apps/extension` 的 dependencies 新增 `budoux@^0.11.0` | FR-008 |

## api-plan（contracts/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|

## data-plan（data/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|

## ui-direction（ui/PRODUCT.md、ui/DESIGN.md、ui/tokens.css、ui/tokens.json）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `ui/DESIGN.md` ＞ 設計方向的字幕說明 | 原本寫「整句翻譯小一號在下」，改為「翻譯小一號在下」；外觀不變 | FR-009 |
| MOD | `ui/DESIGN.md` ＞ 插件字幕 | 一般狀態的翻譯原本一律是整句翻譯、維持到這句的最後一條結束；改為這一條自己的、整句中對應的一段，或各條共用的整句翻譯，空檔維持前一條的翻譯 | FR-009、FR-010、FR-011、FR-059 |
| MOD | `ui/DESIGN.md` ＞ 跟讀結果 | 原本沒寫翻譯的範圍，改為與這一句在字幕上對應的翻譯相同，多段時依序接續 | FR-012 |

## dsl-refine（features/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「超過兩行的句子沒有標點與停頓可以切開時，必須在連接詞或介系詞之前切開」 | 新增這條規則與 2 個 Example | FR-005 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「沒有句末標點的長段必須優先在說話的停頓處切成不同的句子」 | 新增這條規則與 1 個 Example | FR-004 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「中文、日文與韓文的句末標點後面直接接著文字時，必須切成不同的句子」 | 新增這條規則與 3 個 Example | FR-001 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「日文不能在詞組中間切開」 | 新增這條規則與 2 個 Example | FR-008 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「英文長句都切在逗號或分號後時，每條必須只顯示自己的翻譯」 | 新增這條規則與 2 個 Example | FR-009 |
| MOD | `features/frontend/雙語字幕.feature` ＞ Rule「超過兩行的句子沒有標點、停頓、連接詞與介系詞可以切開時，必須在前後長度較平均的兩個詞之間切開」 | 改名：原為「超過兩行的句子沒有標點、連接詞與介系詞可以切開時，必須在最接近兩行上限的兩個詞之間切開」；Funny Animals 的切點由 "every single evening" 之後改為 "watching funny" 之後 | FR-005 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「整句的翻譯能照標點分給各條時，每條必須只顯示對應的那一段」 | 新增這條規則與 4 個 Example | FR-059 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「整句的翻譯必須在母語自己的標點處分開，以空格分隔片語的母語在空格處分開」 | 新增這條規則與 2 個 Example | FR-059 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「相鄰幾條的翻譯分不開時，這幾條必須共用包含它們內容的那一段」 | 新增這條規則與 1 個 Example | FR-059 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「插件字幕不能顯示換人說話的符號」 | 新增這條規則與 1 個 Example | FR-014 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「換人說話的地方必須切成不同的句子」 | 新增這條規則與 1 個 Example | FR-015 |
| ADD | `features/frontend/加入單字庫.feature` ＞ Rule「新存的例句不能有換人說話的符號」 | 新增這條規則與 1 個 Example | FR-016 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「每種文字的句末標點都必須視為句子結束」 | 新增這條規則與 1 個 Example | FR-001 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「數字中間的標點不能當成切開的位置」 | 新增這條規則與 1 個 Example | FR-002 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「有句末標點的長句沒有超過條數上限時，必須維持為同一句」 | 新增這條規則與 1 個 Example | FR-003 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「有句末標點的長句超過條數上限時，必須切成多個句子」 | 新增這條規則與 1 個 Example | FR-003 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「沒有句末標點的長段中間沒有停頓時，也必須切成多個句子」 | 新增這條規則與 1 個 Example | FR-004 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「沒有句末標點的人工字幕必須優先在原本的分段處切成不同的句子」 | 新增這條規則與 1 個 Example | FR-004 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「超過兩行的句子沒有標點可以切開時，必須在說話的停頓處切開」 | 新增這條規則與 1 個 Example | FR-005 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「英文的停頓在 I、and、to 這類字後面時，不能在這個停頓處切開」 | 新增這條規則與 1 個 Example | FR-005 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「英文同一類的位置有多個可以切開時，必須優先選不在 I、and、to 這類字後面的位置」 | 新增這條規則與 2 個 Example | FR-005 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「還有其他位置可以切時，不能留下只有一個單字的一條」 | 新增這條規則與 1 個 Example | FR-006 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「還有其他位置可以切時，不能留下顯示時間太短的一條」 | 新增這條規則與 1 個 Example | FR-006 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「說話時間超過上限的句子，即使沒有超過兩行也必須切成多條」 | 新增這條規則與 1 個 Example | FR-007 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「自動產生的字幕和下一段的時間重疊時，兩行放得下的句子必須維持為一條」 | 新增這條規則與 1 個 Example | FR-007 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「一條字幕顯示的時間不能超過上限」 | 新增這條規則與 1 個 Example | FR-007 |
| MOD | `features/frontend/雙語字幕.feature` ＞ Rule「超過兩行的句子必須切成多條依序顯示」 | 兩個 Store Story Example 的翻譯原為整句的翻譯，改為各條自己的翻譯 | FR-009 |
| ADD | `features/frontend/快速切換.feature` ＞ Rule「提早開始播放的期間，不能顯示前一條自己的翻譯」 | 新增這條規則與 1 個 Example | FR-009 |
| MOD | `features/frontend/雙語字幕.feature` ＞ Rule「整句的翻譯和原文順序相反時，各條必須共用整句的翻譯」 | 改名：原為「同一句切成多條時，翻譯列必須持續顯示整句的翻譯」；移除兩個 Store Story Example，改為 Family Bakery 的第一條與第二條 | FR-010、FR-059 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「各翻各的兩條之間有空檔時，翻譯列必須維持前一條的翻譯」 | 新增這條規則與 1 個 Example | FR-011 |
| MOD | `features/frontend/跟讀.feature` ＞ Rule「停在各翻各的長句時，對答案必須只顯示停下的那一條與它的翻譯」 | 改名：原為「停在被切開的長句時，對答案必須顯示停下的那一條與整句的翻譯」；翻譯由整句的改為這一條自己的 | FR-012 |
| ADD | `features/frontend/跟讀.feature` ＞ Rule「停在整句翻譯分給各條的長句時，對答案必須只顯示停下的那一條與對應的那一段翻譯」 | 新增這條規則與 1 個 Example | FR-012、FR-059 |
| ADD | `features/frontend/跟讀.feature` ＞ Rule「停在共用翻譯的長句時，對答案必須顯示停下的那一條與整句的翻譯」 | 新增這條規則與 1 個 Example | FR-012 |
| MOD | `features/frontend/合併下一句.feature` ＞ Rule「合併後對答案必須依序顯示合併的每一句與它的翻譯」 | 新增合併 Store Story 長句兩條的 Example，兩條各顯示自己的翻譯 | FR-012 |
| ADD | `features/frontend/合併下一句.feature` ＞ Rule「合併的各條共用同一段翻譯時，對答案必須只顯示一次這段翻譯」 | 新增這條規則與 1 個 Example | FR-012 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「各翻各的其中一條翻譯失敗時，這一條必須顯示原文與失敗的提示」 | 新增這條規則與 1 個 Example | FR-013 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「各翻各的其中一條翻譯失敗時，其他條必須照常顯示翻譯」 | 新增這條規則與 1 個 Example | FR-013 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「只有換人說話符號的字幕不能顯示」 | 新增這條規則與 1 個 Example | FR-014 |
| ADD | `features/frontend/雙語字幕.feature` ＞ Rule「單獨一個大於符號必須照原樣顯示」 | 新增這條規則與 1 個 Example | FR-014 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「解釋面板的原句不能有換人說話的符號」 | 新增這條規則與 1 個 Example | FR-016 |
| ADD | `features/frontend/查詢解釋.feature` ＞ Rule「請 AI 解釋時，送出的內容不能有換人說話的符號」 | 新增這條規則與 1 個 Example | FR-016 |
| ADD | `features/frontend/跟讀.feature` ＞ Rule「對答案時的原文不能有換人說話的符號」 | 新增這條規則與 1 個 Example | FR-016 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「單字庫顯示的例句不能有換人說話的符號」 | 新增這條規則與 1 個 Example | FR-019 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「單字庫隱藏例句中換人說話的符號時，不能修改存的例句」 | 新增這條規則與 1 個 Example | FR-019 |
| ADD | `features/frontend/管理單字庫.feature` ＞ Rule「在單字庫請 AI 解釋時，送出的例句不能有換人說話的符號」 | 新增這條規則與 1 個 Example | FR-019 |
| ADD | `features/frontend/翻卡複習.feature` ＞ Rule「卡片背面的例句不能有換人說話的符號」 | 新增這條規則與 1 個 Example | FR-019 |
| ADD | `features/frontend/卡片的翻譯與解釋.feature` ＞ Rule「在卡片背面請 AI 解釋時，送出的例句不能有換人說話的符號」 | 新增這條規則與 1 個 Example | FR-019 |
| MOD | `features/frontend/雙語字幕.feature` ＞ `# 預設值：` 註解 | 只改說明：預設值註解中 Store Story 長句的翻譯由整句的改為兩條各自的，步驟不變 | FR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片播放到第 {秒數} 秒」 | 新增把影片位置設到指定秒數的句型，用在沒有字幕的時間 | FR-007、FR-011、FR-014 |
| ADD | `features/frontend/dsl.md` ＞ 句型「影片依序播放到下列句子：」 | 新增以表格依序播放多句的句型 | FR-005、FR-008、FR-010 |
| ADD | `features/frontend/dsl.md` ＞ 句型「機器翻譯無法翻譯 {句子}」 | 新增讓指定的一段原文翻譯失敗的句型 | FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件字幕只顯示翻譯 {翻譯}」 | 新增兩條之間的空檔只剩翻譯列的斷言 | FR-011 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件字幕顯示原文 {句子}，翻譯列提示 {提示}」 | 新增這一條翻譯失敗時的斷言 | FR-013 |
| ADD | `features/frontend/dsl.md` ＞ 句型「插件字幕在句子 {句子} 出現之前沒有顯示翻譯 {翻譯}」 | 新增提早播放期間不顯示前一條翻譯的斷言 | FR-009 |
| ADD | `features/frontend/dsl.md` ＞ 句型「AI 收到的內容沒有換人說話的符號」 | 新增插件與網站請 AI 解釋時送出內容的斷言 | FR-016、FR-019 |
| ADD | `features/frontend/dsl.md` ＞ 句型「單字庫中 {文字} 存的例句是 {例句}」 | 新增比對存下的例句原文的斷言 | FR-016、FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「影片播放到句子 {句子}」 | 只改說明：顯示句的切法由引用 20261218-234241/UI-02 改為 20261230-233539/UI-01 | FR-018 |
| MOD | `features/frontend/dsl.md` ＞ 句型「影片播放到句子 {句子} 的中間」 | 只改說明：顯示句的切法由引用 20261218-234241/UI-02 改為 20261230-233539/UI-01 | FR-018 |
| MOD | `features/frontend/dsl.md` ＞ 句型「影片播完句子 {句子}」 | 只改說明：顯示句的切法由引用 20261218-234241/UI-02 改為 20261230-233539/UI-01 | FR-018 |
| MOD | `features/frontend/dsl.md` ＞ 句型「把進度條拖到句子 {句子} 的開頭」 | 只改說明：顯示句的切法由引用 20261218-234241/UI-02 改為 20261230-233539/UI-01 | FR-018 |
| MOD | `features/frontend/dsl.md` ＞ 句型「影片從句子 {句子} 的開頭播放」 | 只改說明：顯示句的切法由引用 20261218-234241/UI-02 改為 20261230-233539/UI-01 | FR-018 |
| MOD | `features/frontend/dsl.md` ＞ 句型「插件字幕顯示下列內容：」 | 只改說明：翻譯欄由所屬字幕句的整句翻譯改為這一條的翻譯 | FR-009 |
| MOD | `features/frontend/dsl.md` ＞ 句型「插件字幕在介面文字取得之前就顯示下列內容：」 | 只改說明：翻譯欄由所屬字幕句的整句翻譯改為這一條的翻譯 | FR-009 |
| MOD | `features/frontend/dsl.md` ＞ 句型「跟讀結果顯示下列內容：」 | 改測試寫法：翻譯由每個字幕句比對一次改為每段翻譯比對一次，留白的列表示和上一列共用，並比對數量 | FR-012 |
| MOD | `features/frontend/dsl.md` ＞ 句型「單字庫列出下列項目：」 | 改測試寫法：重新查詢的例句由直接比對改為去掉換人說話的符號後再比對 | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「單字庫項目 {文字} 顯示下列內容：」 | 改測試寫法：重新查詢的例句由直接比對改為去掉換人說話的符號後再比對 | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「卡片背面顯示下列內容：」 | 改測試寫法：重新查詢的例句由直接比對改為去掉換人說話的符號後再比對 | FR-019 |
| MOD | `features/frontend/dsl.md` ＞ 句型「畫面沒有顯示原文與翻譯」 | 只改說明：沒有查證斷言的理由由只適用跟讀改為跟讀與一般觀看都適用 | FR-007、FR-014 |
| MOD | `features/frontend/dsl.md` ＞ 切換紀錄的說明 | 改測試寫法：切換紀錄原本只記原文每次改變的文字，改為也記翻譯列的文字 | FR-009 |
| ADD | `features/用語表.md` ＞ 技術說法「連續兩個以上的 `>` 或 `＞`」 | 新增業務說法「換人說話的符號」 | FR-014 |
| ADD | `features/用語表.md` ＞ 語言「泰文」 | 新增母語可改成的語言與它的語言標籤 | FR-059 |

## domain-design（domain/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| ADD | `domain/ood-linguaflow.puml` ＞ `TranslationUnit` | 翻譯的單位：一條顯示句自己的原文，或整個字幕句的原文；整個字幕句的翻譯能分開時，各條只得到對應的一段；翻譯從 `SubtitleSentence` 移到這裡 | FR-009、FR-010、FR-013、FR-059 |
| ADD | `domain/ood-linguaflow.puml` ＞ `SpeakerChangeMark` | 去掉連續兩個以上的「>」或「＞」，插件切句與網站顯示例句共用 | FR-014、FR-016、FR-019 |
| MOD | `domain/ood-linguaflow.puml` ＞ `SubtitleTrack` | `splitIntoSentences` 原本只依句末標點、間隔與停頓切開；改為加上各書寫系統的句末標點與換人說話的符號，過長的再切短 | FR-001、FR-002、FR-003、FR-004、FR-015 |
| MOD | `domain/ood-linguaflow.puml` ＞ `SubtitleSentence` | `splitIntoDisplaySentences` 原本切在最接近上限的位置；改為依標點、停頓、連接詞、其他詞界的順序選較平均的位置，英文避開 I、and、to 這類字後面，並附上 `TranslationUnit`；移除翻譯的屬性與三個操作，以及程式沒有用到的對 `CaptionSegment` 的關係 | FR-005、FR-006、FR-007、FR-008、FR-009 |
| MOD | `domain/ood-linguaflow.puml` ＞ `DisplaySentence` | 新增 `getTranslationUnit`、`getTranslation`、`sharesTranslationWith` | FR-009、FR-010、FR-012、FR-059 |
| MOD | `domain/ood-linguaflow.puml` ＞ `BilingualSubtitle` | 翻譯的排程、顯示與狀態由字幕句改為 `TranslationUnit`；`show` 只收顯示句；兩條之間的空檔維持前一條的翻譯；翻譯的單位由 `DisplaySentence` 取得 | FR-009、FR-011、FR-013 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ShadowingSentence` | `translations` 原本列出所屬字幕句的整句翻譯；改為列出各條顯示句的翻譯，同一段只列一次；翻譯由 `DisplaySentence` 取得，移除對 `SubtitleSentence` 的關係 | FR-012 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ExplanationContext` | 移除對 `DisplaySentence` 與 `SubtitleSentence` 的關係：它只存句子的文字，由 `BilingualSubtitle` 寫入 | 技術：關係和程式一致 |
| MOD | `domain/ood-linguaflow.puml` ＞ `ShadowingResult` | 顯示的翻譯由所屬字幕句的改為各條顯示句的 | FR-012 |
| MOD | `domain/ood-linguaflow.puml` ＞ `Website` | 新增對 `SpeakerChangeMark` 的依賴 | FR-019 |
| MOD | `domain/ood-linguaflow-architecture.json` | `TranslationUnit` 歸入插件的字幕與學習輔助，`SpeakerChangeMark` 歸入設定與語言 | FR-009、FR-019 |
| MOD | `domain/模組/L0-核心概念/插件的字幕與學習輔助.mmd` | 新增 `TranslationUnit` 與它的關係，`SubtitleSentence` 移除翻譯與對 `CaptionSegment` 的關係，`ExplanationContext` 移除對 `DisplaySentence` 與 `SubtitleSentence` 的關係 | FR-009 |
| MOD | `domain/模組/L0-核心概念/設定與語言.mmd` | 新增 `SpeakerChangeMark` | FR-014 |
| MOD | `domain/模組/L0-核心概念/跟讀.mmd` | `ShadowingSentence` 移除對所屬字幕句的關係，翻譯由 `DisplaySentence` 取得 | FR-012 |
| MOD | `domain/模組/L3-應用/網站畫面.mmd` | 新增 `Website` 對 `SpeakerChangeMark` 的依賴 | FR-019 |
| MOD | `domain/模組/L0-核心概念/單字庫.mmd`、`domain/模組/L0-核心概念/發音.mmd`、`domain/模組/L0-核心概念/複習.mmd`、`domain/模組/L1-插件/發音插件.mmd`、`domain/模組/L3-應用/本機服務.mmd` | 移除前一個 plan 的新增標色，內容不變 | 技術：模組圖只標出這次 plan 新增的內容 |
