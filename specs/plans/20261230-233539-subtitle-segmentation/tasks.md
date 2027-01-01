---

description: "改善字幕切割與中英對齊的實作任務清單"
---

# 任務：改善字幕切割與中英對齊

[紅燈]／[綠燈]／[重構]／[重跑]／[驗證] 由 implement 交給 `/bdd red|green|refactor|rerun|verify`，沒有標記的任務由 implement 直接實作；Phase 依編號、Phase 內依列出順序執行；Phase 標頭的 NFR 約束、預計修改與必讀適用於該 Phase 的每個任務

## Phase 1：Setup

- [X] T001 在 `apps/extension/package.json` 的 dependencies 加入 `budoux@^0.11.0` 並更新 `package-lock.json`；在 `THIRD_PARTY_LICENSES.md` 加入 BudouX 的名稱、版本、來源網址與 Apache-2.0 授權
  - 📎 必讀：`techstack.md › 套件安裝清單` — 套件名稱與版本以此為準
  - 📎 必讀：`research.md › R-02` — 套件的使用範圍與授權的記錄方式以此為準

## Phase 2：Foundational

這次沒有共用的骨架要建立。既有的架構測試（`eslint.config.js`，以 `npm run arch` 執行）以 `domain/`、`application/`、`adapter/`、`ui/` 目錄為單位檢查，已涵蓋這個 plan 新增的 `apps/extension/src/adapter/phrase/budoux/` 與 `packages/core/src/domain/SpeakerChangeMark.ts`，不另列架構測試的任務。

## Phase 3：frontend/雙語字幕.feature

**驗收 AC**：AC-01、AC-02、AC-03

**NFR 約束**：NFR-001、NFR-002

**預計修改**：`apps/extension/src/domain/SubtitleTrack.ts`、`SubtitleSentence.ts`、`DisplaySentence.ts`、`TranslationUnit.ts`、`JapanesePhraseSplitter.ts`，`apps/extension/src/adapter/phrase/budoux/BudouxPhraseSplitter.ts`，`apps/extension/src/application/BilingualSubtitle.ts`、`subtitleTranslation.ts`、`Shadowing.ts`，`apps/extension/src/entrypoints/content/index.tsx`，`packages/core/src/domain/SpeakerChangeMark.ts`，`packages/core/src/index.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › SubtitleTrack、SubtitleSentence、DisplaySentence、TranslationUnit、BilingualSubtitle、SpeakerChangeMark` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-01、R-02、R-03、R-04` — 切法、詞組、翻譯的單位與去掉符號的規則以此為準
- `spec.md › NFR-001、NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T002 [紅燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「超過兩行的句子必須切成多條依序顯示」、Rule「英文長句都切在逗號或分號後時，每條必須只顯示自己的翻譯」、Rule「英文長句有切點不在逗號或分號後時，各條必須共用整句的翻譯」、Rule「英文以外的長句切成多條時，各條必須共用整句的翻譯」、Rule「各翻各的兩條之間有空檔時，翻譯列必須維持前一條的翻譯」、Rule「各翻各的其中一條翻譯失敗時，這一條必須顯示原文與失敗的提示」、Rule「各翻各的其中一條翻譯失敗時，其他條必須照常顯示翻譯」、Rule「沒有標點的自動產生字幕必須依說話的停頓切句」、Rule「沒有句末標點的長段必須優先在說話的停頓處切成不同的句子」、Rule「沒有句末標點的長段中間沒有停頓時，也必須切成多個句子」、Rule「沒有句末標點的人工字幕必須優先在原本的分段處切成不同的句子」、Rule「有句末標點的長句沒有超過條數上限時，必須維持為同一句」、Rule「有句末標點的長句超過條數上限時，必須切成多個句子」、Rule「中文、日文與韓文的句末標點後面直接接著文字時，必須切成不同的句子」、Rule「每種文字的句末標點都必須視為句子結束」、Rule「數字中間的標點不能當成切開的位置」、Rule「超過兩行的句子沒有標點可以切開時，必須在說話的停頓處切開」、Rule「超過兩行的句子沒有標點與停頓可以切開時，必須在連接詞或介系詞之前切開」、Rule「超過兩行的句子沒有標點、停頓、連接詞與介系詞可以切開時，必須在前後長度較平均的兩個詞之間切開」、Rule「英文的停頓在 I、and、to 這類字後面時，不能在這個停頓處切開」、Rule「英文同一類的位置有多個可以切開時，必須優先選不在 I、and、to 這類字後面的位置」、Rule「日文不能在詞組中間切開」、Rule「還有其他位置可以切時，不能留下只有一個單字的一條」、Rule「還有其他位置可以切時，不能留下顯示時間太短的一條」、Rule「說話時間超過上限的句子，即使沒有超過兩行也必須切成多條」、Rule「自動產生的字幕和下一段的時間重疊時，兩行放得下的句子必須維持為一條」、Rule「一條字幕顯示的時間不能超過上限」、Rule「插件字幕不能顯示換人說話的符號」、Rule「換人說話的地方必須切成不同的句子」、Rule「只有換人說話符號的字幕不能顯示」、Rule「單獨一個大於符號必須照原樣顯示」`：撰寫 31 條 Rule、43 個 Example 的 step definitions 與 Driver，確認因字幕仍以舊的切法切開、同一句的各條共用整句的翻譯，而且「>>」仍會顯示而失敗
- [X] T003 [綠燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「超過兩行的句子必須切成多條依序顯示」、Rule「英文長句都切在逗號或分號後時，每條必須只顯示自己的翻譯」、Rule「英文長句有切點不在逗號或分號後時，各條必須共用整句的翻譯」、Rule「英文以外的長句切成多條時，各條必須共用整句的翻譯」、Rule「各翻各的兩條之間有空檔時，翻譯列必須維持前一條的翻譯」、Rule「各翻各的其中一條翻譯失敗時，這一條必須顯示原文與失敗的提示」、Rule「各翻各的其中一條翻譯失敗時，其他條必須照常顯示翻譯」、Rule「沒有標點的自動產生字幕必須依說話的停頓切句」、Rule「沒有句末標點的長段必須優先在說話的停頓處切成不同的句子」、Rule「沒有句末標點的長段中間沒有停頓時，也必須切成多個句子」、Rule「沒有句末標點的人工字幕必須優先在原本的分段處切成不同的句子」、Rule「有句末標點的長句沒有超過條數上限時，必須維持為同一句」、Rule「有句末標點的長句超過條數上限時，必須切成多個句子」、Rule「中文、日文與韓文的句末標點後面直接接著文字時，必須切成不同的句子」、Rule「每種文字的句末標點都必須視為句子結束」、Rule「數字中間的標點不能當成切開的位置」、Rule「超過兩行的句子沒有標點可以切開時，必須在說話的停頓處切開」、Rule「超過兩行的句子沒有標點與停頓可以切開時，必須在連接詞或介系詞之前切開」、Rule「超過兩行的句子沒有標點、停頓、連接詞與介系詞可以切開時，必須在前後長度較平均的兩個詞之間切開」、Rule「英文的停頓在 I、and、to 這類字後面時，不能在這個停頓處切開」、Rule「英文同一類的位置有多個可以切開時，必須優先選不在 I、and、to 這類字後面的位置」、Rule「日文不能在詞組中間切開」、Rule「還有其他位置可以切時，不能留下只有一個單字的一條」、Rule「還有其他位置可以切時，不能留下顯示時間太短的一條」、Rule「說話時間超過上限的句子，即使沒有超過兩行也必須切成多條」、Rule「自動產生的字幕和下一段的時間重疊時，兩行放得下的句子必須維持為一條」、Rule「一條字幕顯示的時間不能超過上限」、Rule「插件字幕不能顯示換人說話的符號」、Rule「換人說話的地方必須切成不同的句子」、Rule「只有換人說話符號的字幕不能顯示」、Rule「單獨一個大於符號必須照原樣顯示」`：`SubtitleTrack.splitIntoSentences` 依各書寫系統的句末標點與換人說話的符號切句並切短過長的句子，`SubtitleSentence.splitIntoDisplaySentences` 依標點、停頓、連接詞、其他詞界的順序選切點、避開 I、and、to 這類字後面並附上 `TranslationUnit`，`BudouxPhraseSplitter` 提供日文詞組，`SpeakerChangeMark.removeFrom` 去掉符號，`BilingualSubtitle` 的排程、快取與顯示改以 `TranslationUnit` 為單位，讓這些 Rule 通過
- [X] T004 [重構] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「超過兩行的句子必須切成多條依序顯示」、Rule「英文長句都切在逗號或分號後時，每條必須只顯示自己的翻譯」、Rule「英文長句有切點不在逗號或分號後時，各條必須共用整句的翻譯」、Rule「英文以外的長句切成多條時，各條必須共用整句的翻譯」、Rule「各翻各的兩條之間有空檔時，翻譯列必須維持前一條的翻譯」、Rule「各翻各的其中一條翻譯失敗時，這一條必須顯示原文與失敗的提示」、Rule「各翻各的其中一條翻譯失敗時，其他條必須照常顯示翻譯」、Rule「沒有標點的自動產生字幕必須依說話的停頓切句」、Rule「沒有句末標點的長段必須優先在說話的停頓處切成不同的句子」、Rule「沒有句末標點的長段中間沒有停頓時，也必須切成多個句子」、Rule「沒有句末標點的人工字幕必須優先在原本的分段處切成不同的句子」、Rule「有句末標點的長句沒有超過條數上限時，必須維持為同一句」、Rule「有句末標點的長句超過條數上限時，必須切成多個句子」、Rule「中文、日文與韓文的句末標點後面直接接著文字時，必須切成不同的句子」、Rule「每種文字的句末標點都必須視為句子結束」、Rule「數字中間的標點不能當成切開的位置」、Rule「超過兩行的句子沒有標點可以切開時，必須在說話的停頓處切開」、Rule「超過兩行的句子沒有標點與停頓可以切開時，必須在連接詞或介系詞之前切開」、Rule「超過兩行的句子沒有標點、停頓、連接詞與介系詞可以切開時，必須在前後長度較平均的兩個詞之間切開」、Rule「英文的停頓在 I、and、to 這類字後面時，不能在這個停頓處切開」、Rule「英文同一類的位置有多個可以切開時，必須優先選不在 I、and、to 這類字後面的位置」、Rule「日文不能在詞組中間切開」、Rule「還有其他位置可以切時，不能留下只有一個單字的一條」、Rule「還有其他位置可以切時，不能留下顯示時間太短的一條」、Rule「說話時間超過上限的句子，即使沒有超過兩行也必須切成多條」、Rule「自動產生的字幕和下一段的時間重疊時，兩行放得下的句子必須維持為一條」、Rule「一條字幕顯示的時間不能超過上限」、Rule「插件字幕不能顯示換人說話的符號」、Rule「換人說話的地方必須切成不同的句子」、Rule「只有換人說話符號的字幕不能顯示」、Rule「單獨一個大於符號必須照原樣顯示」`：整理切點的選擇、`BilingualSubtitle` 的翻譯排程與 step，不改變行為

## Phase 4：frontend/合併下一句.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002

**預計修改**：`apps/extension/src/domain/ShadowingSentence.ts`、`ShadowingResult.ts`，`apps/extension/src/application/Shadowing.ts`、`BilingualSubtitle.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ShadowingSentence、ShadowingResult、TranslationUnit、Shadowing` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-03` — 對答案時翻譯的順序與去重複以此為準
- `spec.md › NFR-001、NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T005 [紅燈] 範疇：`specs/truth/features/frontend/合併下一句.feature ＞ Rule「合併後對答案必須依序顯示合併的每一句與它的翻譯」、Rule「合併的各條共用同一段翻譯時，對答案必須只顯示一次這段翻譯」、Rule「離開合併的句子後，對答案不能包含之前合併的句子」`：撰寫 3 條 Rule、6 個 Example 的 step definitions，確認因對答案仍列出所屬字幕句的整句翻譯而失敗
- [X] T006 [綠燈] 範疇：`specs/truth/features/frontend/合併下一句.feature ＞ Rule「合併後對答案必須依序顯示合併的每一句與它的翻譯」、Rule「合併的各條共用同一段翻譯時，對答案必須只顯示一次這段翻譯」、Rule「離開合併的句子後，對答案不能包含之前合併的句子」`：`ShadowingSentence.translations` 依序取出各條顯示句的 `TranslationUnit`，連續共用同一個的只列一次，`Shadowing` 以它取得翻譯與狀態，讓這些 Rule 通過
- [X] T007 [重構] 範疇：`specs/truth/features/frontend/合併下一句.feature ＞ Rule「合併後對答案必須依序顯示合併的每一句與它的翻譯」、Rule「合併的各條共用同一段翻譯時，對答案必須只顯示一次這段翻譯」、Rule「離開合併的句子後，對答案不能包含之前合併的句子」`：整理`ShadowingSentence` 的翻譯彙整與 step，不改變行為

## Phase 5：frontend/快速切換.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002

**預計修改**：`apps/extension/src/application/BilingualSubtitle.ts`、`QuickSwitch.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › BilingualSubtitle、QuickSwitch、TranslationUnit` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-03` — 空檔與提早播放時的翻譯以此為準
- `spec.md › NFR-001、NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T008 [紅燈] 範疇：`specs/truth/features/frontend/快速切換.feature ＞ Rule「提早開始播放的期間，不能顯示前一條自己的翻譯」`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因提早播放的期間翻譯列仍顯示前一條自己的翻譯而失敗
- [X] T009 [綠燈] 範疇：`specs/truth/features/frontend/快速切換.feature ＞ Rule「提早開始播放的期間，不能顯示前一條自己的翻譯」`：快速切換後、下一條的第一個字說出之前，翻譯列直接顯示要播放的那一條的翻譯，讓這些 Rule 通過
- [X] T010 [重構] 範疇：`specs/truth/features/frontend/快速切換.feature ＞ Rule「提早開始播放的期間，不能顯示前一條自己的翻譯」`：整理`BilingualSubtitle` 決定空檔翻譯的部分與 step，不改變行為

## Phase 6：frontend/跟讀.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002

**預計修改**：`apps/extension/src/domain/ShadowingSentence.ts`、`ShadowingResult.ts`，`apps/extension/src/application/Shadowing.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ShadowingSentence、ShadowingResult、Shadowing、TranslationUnit` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-03` — 對答案的翻譯以此為準
- `spec.md › NFR-001、NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T011 [紅燈] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「對答案時必須顯示這一句的原文與翻譯」、Rule「太短的句子併入下一句後，對答案必須一起顯示併入的句子」、Rule「太短的句子後面接著沒有對白的字幕時，必須跳過那條字幕，併入下一條有對白的句子」、Rule「停在各翻各的長句時，對答案必須只顯示停下的那一條與它的翻譯」、Rule「停在共用翻譯的長句時，對答案必須顯示停下的那一條與整句的翻譯」、Rule「對答案時的原文不能有換人說話的符號」、Rule「對答案時翻譯失敗，結果必須和平常的字幕一樣顯示原文與翻譯失敗的提示」、Rule「跟讀的按鈕必須能只用鍵盤操作」`：撰寫 8 條 Rule、14 個 Example 的 step definitions，確認因停在各翻各的長句時仍顯示整句的翻譯，句型「跟讀結果顯示下列內容：」的 step 也尚未改寫而失敗
- [X] T012 [綠燈] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「對答案時必須顯示這一句的原文與翻譯」、Rule「太短的句子併入下一句後，對答案必須一起顯示併入的句子」、Rule「太短的句子後面接著沒有對白的字幕時，必須跳過那條字幕，併入下一條有對白的句子」、Rule「停在各翻各的長句時，對答案必須只顯示停下的那一條與它的翻譯」、Rule「停在共用翻譯的長句時，對答案必須顯示停下的那一條與整句的翻譯」、Rule「對答案時的原文不能有換人說話的符號」、Rule「對答案時翻譯失敗，結果必須和平常的字幕一樣顯示原文與翻譯失敗的提示」、Rule「跟讀的按鈕必須能只用鍵盤操作」`：對答案只取停下的各條自己的翻譯單位，原文不含換人說話的符號，讓這些 Rule 通過
- [X] T013 [重構] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「對答案時必須顯示這一句的原文與翻譯」、Rule「太短的句子併入下一句後，對答案必須一起顯示併入的句子」、Rule「太短的句子後面接著沒有對白的字幕時，必須跳過那條字幕，併入下一條有對白的句子」、Rule「停在各翻各的長句時，對答案必須只顯示停下的那一條與它的翻譯」、Rule「停在共用翻譯的長句時，對答案必須顯示停下的那一條與整句的翻譯」、Rule「對答案時的原文不能有換人說話的符號」、Rule「對答案時翻譯失敗，結果必須和平常的字幕一樣顯示原文與翻譯失敗的提示」、Rule「跟讀的按鈕必須能只用鍵盤操作」`：整理跟讀結果的翻譯與 step，不改變行為

## Phase 7：frontend/加入單字庫.feature

**驗收 AC**：AC-03

**NFR 約束**：NFR-001、NFR-002

**預計修改**：`apps/extension/src/domain/SubtitleTrack.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › VocabularyCollector、SpeakerChangeMark` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-04` — 新存的例句不含符號的做法以此為準
- `spec.md › NFR-001、NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T014 [紅燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」、Rule「加入的單字必須以將存的翻譯存進單字庫」、Rule「加入的單字必須以辭典詞條的大小寫存入單字庫」、Rule「已熟練切回記憶中時，必須多存一句這次的例句」、Rule「記憶中切換為已熟練時，不能多存例句」、Rule「存進單字庫的例句必須是單字所在的顯示句」、Rule「新存的例句不能有換人說話的符號」`：撰寫 7 條 Rule、7 個 Example 的 step definitions，確認因新存的例句仍可能含「>>」，句型「單字庫列出下列項目：」的 step 也尚未改寫而失敗
- [X] T015 [綠燈] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」、Rule「加入的單字必須以將存的翻譯存進單字庫」、Rule「加入的單字必須以辭典詞條的大小寫存入單字庫」、Rule「已熟練切回記憶中時，必須多存一句這次的例句」、Rule「記憶中切換為已熟練時，不能多存例句」、Rule「存進單字庫的例句必須是單字所在的顯示句」、Rule「新存的例句不能有換人說話的符號」`：確認新存的例句取自已去掉符號的顯示句、不新增產品程式，讓這些 Rule 通過
- [X] T016 [重構] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「同一學習語言中文字相同（不分大小寫）的單字只能有一筆」、Rule「加入的單字必須以將存的翻譯存進單字庫」、Rule「加入的單字必須以辭典詞條的大小寫存入單字庫」、Rule「已熟練切回記憶中時，必須多存一句這次的例句」、Rule「記憶中切換為已熟練時，不能多存例句」、Rule「存進單字庫的例句必須是單字所在的顯示句」、Rule「新存的例句不能有換人說話的符號」`：整理單字庫列表的 step，不改變行為

## Phase 8：frontend/卡片的翻譯與解釋.feature

**驗收 AC**：無

**NFR 約束**：NFR-002

**預計修改**：`apps/website/src/ui/pages/ReviewPage.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Website、SpeakerChangeMark` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-04` — 以前存下的例句的處理以此為準
- `spec.md › NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T017 [紅燈] 範疇：`specs/truth/features/frontend/卡片的翻譯與解釋.feature ＞ Rule「在卡片儲存翻譯後，必須停在同一張並顯示新的翻譯」、Rule「在卡片填寫的翻譯必須存進單字庫」、Rule「在卡片背面請 AI 解釋時，送出的例句不能有換人說話的符號」、Rule「關閉解釋後，必須回到同一張卡片的背面」、Rule「填寫的翻譯還沒儲存就選擇忘記或記得時，不能留下輸入的翻譯」、Rule「查看解釋時，按鍵不能換下一張」、Rule「在卡片儲存翻譯失敗時，必須保留輸入的內容並提供重試」`：撰寫 7 條 Rule、8 個 Example 的 step definitions，確認因在卡片背面請 AI 解釋時，送出的例句仍含「>>」，句型「卡片背面顯示下列內容：」的 step 也尚未改寫而失敗
- [X] T018 [綠燈] 範疇：`specs/truth/features/frontend/卡片的翻譯與解釋.feature ＞ Rule「在卡片儲存翻譯後，必須停在同一張並顯示新的翻譯」、Rule「在卡片填寫的翻譯必須存進單字庫」、Rule「在卡片背面請 AI 解釋時，送出的例句不能有換人說話的符號」、Rule「關閉解釋後，必須回到同一張卡片的背面」、Rule「填寫的翻譯還沒儲存就選擇忘記或記得時，不能留下輸入的翻譯」、Rule「查看解釋時，按鍵不能換下一張」、Rule「在卡片儲存翻譯失敗時，必須保留輸入的內容並提供重試」`：複習頁請 AI 解釋時，送出與標示的例句先以 `SpeakerChangeMark.removeFrom` 去掉符號，讓這些 Rule 通過
- [X] T019 [重構] 範疇：`specs/truth/features/frontend/卡片的翻譯與解釋.feature ＞ Rule「在卡片儲存翻譯後，必須停在同一張並顯示新的翻譯」、Rule「在卡片填寫的翻譯必須存進單字庫」、Rule「在卡片背面請 AI 解釋時，送出的例句不能有換人說話的符號」、Rule「關閉解釋後，必須回到同一張卡片的背面」、Rule「填寫的翻譯還沒儲存就選擇忘記或記得時，不能留下輸入的翻譯」、Rule「查看解釋時，按鍵不能換下一張」、Rule「在卡片儲存翻譯失敗時，必須保留輸入的內容並提供重試」`：整理複習頁取得例句文字的部分與 step，不改變行為

## Phase 9：frontend/查詢解釋.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002

**預計修改**：`apps/extension/src/domain/SubtitleTrack.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › SubtitleTrack、SpeakerChangeMark、ExplanationContext` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-04` — 去掉符號的時機以此為準
- `spec.md › NFR-001、NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T020 [紅燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「解釋面板的原句不能有換人說話的符號」、Rule「請 AI 解釋時，送出的內容不能有換人說話的符號」`：撰寫 2 條 Rule、2 個 Example 的 step definitions，確認因解釋面板的原句與送給 AI 的內容仍含「>>」而失敗
- [X] T021 [綠燈] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「解釋面板的原句不能有換人說話的符號」、Rule「請 AI 解釋時，送出的內容不能有換人說話的符號」`：確認面板的原句與請 AI 解釋的內容取自已去掉符號的字幕句、不新增產品程式，讓這些 Rule 通過
- [X] T022 [重構] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「解釋面板的原句不能有換人說話的符號」、Rule「請 AI 解釋時，送出的內容不能有換人說話的符號」`：整理新增的 step，不改變行為

## Phase 10：frontend/管理單字庫.feature

**驗收 AC**：無

**NFR 約束**：NFR-002

**預計修改**：`apps/website/src/ui/components/VocabularyRow.tsx`，`apps/website/src/ui/Website.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Website、SpeakerChangeMark` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-04` — 以前存下的例句的處理以此為準
- `spec.md › NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T023 [紅燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature ＞ Rule「搜尋時必須列出含有該文字的項目」、Rule「在網站切換狀態後，項目必須以新的狀態留在目前的列表」、Rule「取消刪除時，單字庫不能改變」、Rule「修改後的翻譯必須取代單字原本的翻譯」、Rule「單字庫顯示的例句不能有換人說話的符號」、Rule「單字庫隱藏例句中換人說話的符號時，不能修改存的例句」、Rule「在單字庫請 AI 解釋時，送出的例句不能有換人說話的符號」、Rule「單字的翻譯不能改成空白」、Rule「單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列」、Rule「單字庫必須以單字與片語兩個分頁分開列出」、Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」、Rule「切換分頁時，篩選與搜尋條件必須保留」`：撰寫 16 條 Rule、17 個 Example 的 step definitions，確認因單字庫的例句仍顯示「>>」，句型「單字庫列出下列項目：」「單字庫項目 {文字} 顯示下列內容：」的 step 也尚未改寫而失敗
- [X] T024 [綠燈] 範疇：`specs/truth/features/frontend/管理單字庫.feature ＞ Rule「搜尋時必須列出含有該文字的項目」、Rule「在網站切換狀態後，項目必須以新的狀態留在目前的列表」、Rule「取消刪除時，單字庫不能改變」、Rule「修改後的翻譯必須取代單字原本的翻譯」、Rule「單字庫顯示的例句不能有換人說話的符號」、Rule「單字庫隱藏例句中換人說話的符號時，不能修改存的例句」、Rule「在單字庫請 AI 解釋時，送出的例句不能有換人說話的符號」、Rule「單字的翻譯不能改成空白」、Rule「單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列」、Rule「單字庫必須以單字與片語兩個分頁分開列出」、Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」、Rule「切換分頁時，篩選與搜尋條件必須保留」`：單字庫的例句與請 AI 解釋的例句先以 `SpeakerChangeMark.removeFrom` 去掉符號，不修改存的內容，讓這些 Rule 通過
- [X] T025 [重構] 範疇：`specs/truth/features/frontend/管理單字庫.feature ＞ Rule「搜尋時必須列出含有該文字的項目」、Rule「在網站切換狀態後，項目必須以新的狀態留在目前的列表」、Rule「取消刪除時，單字庫不能改變」、Rule「修改後的翻譯必須取代單字原本的翻譯」、Rule「單字庫顯示的例句不能有換人說話的符號」、Rule「單字庫隱藏例句中換人說話的符號時，不能修改存的例句」、Rule「在單字庫請 AI 解釋時，送出的例句不能有換人說話的符號」、Rule「單字的翻譯不能改成空白」、Rule「單字庫必須依文字由 A 到 Z 排列，不能依加入的先後排列」、Rule「單字庫必須以單字與片語兩個分頁分開列出」、Rule「日文的單字庫項目必須依假名讀音的五十音排列」、Rule「日文辭典有收錄的單字必須依辭典詞條的讀音排列」、Rule「取不到讀音的日文單字必須排在所在分頁的最後」、Rule「母語沒有可用的辭典時，日文單字必須依字面推得的讀音排列」、Rule「日文單字以原形的辭典解釋顯示時，必須依單字本身字面推得的讀音排列」、Rule「切換分頁時，篩選與搜尋條件必須保留」`：整理單字庫取得例句文字的部分與 step，不改變行為

## Phase 11：frontend/翻卡複習.feature

**驗收 AC**：無

**NFR 約束**：NFR-002

**預計修改**：`apps/website/src/ui/pages/ReviewPage.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Website、SpeakerChangeMark` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-04` — 以前存下的例句的處理以此為準
- `spec.md › NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T026 [紅燈] 範疇：`specs/truth/features/frontend/翻卡複習.feature ＞ Rule「翻面後，卡片必須顯示翻譯與例句」、Rule「卡片背面的例句不能有換人說話的符號」、Rule「保存失敗時，必須停在同一張並提供重試」、Rule「複習的操作必須都能以按鍵完成」、Rule「輸入文字時或同時按著 Ctrl、Alt、Win 時，按鍵不能觸發複習的操作」`：撰寫 5 條 Rule、11 個 Example 的 step definitions，確認因卡片背面的例句仍顯示「>>」而失敗
- [X] T027 [綠燈] 範疇：`specs/truth/features/frontend/翻卡複習.feature ＞ Rule「翻面後，卡片必須顯示翻譯與例句」、Rule「卡片背面的例句不能有換人說話的符號」、Rule「保存失敗時，必須停在同一張並提供重試」、Rule「複習的操作必須都能以按鍵完成」、Rule「輸入文字時或同時按著 Ctrl、Alt、Win 時，按鍵不能觸發複習的操作」`：卡片背面的例句顯示前去掉換人說話的符號，讓這些 Rule 通過
- [X] T028 [重構] 範疇：`specs/truth/features/frontend/翻卡複習.feature ＞ Rule「翻面後，卡片必須顯示翻譯與例句」、Rule「卡片背面的例句不能有換人說話的符號」、Rule「保存失敗時，必須停在同一張並提供重試」、Rule「複習的操作必須都能以按鍵完成」、Rule「輸入文字時或同時按著 Ctrl、Alt、Win 時，按鍵不能觸發複習的操作」`：整理卡片背面的例句與 step，不改變行為

## Phase 12：frontend/改成已熟練.feature

**驗收 AC**：無

**NFR 約束**：NFR-002

**預計修改**：`apps/website/src/ui/components/VocabularyRow.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › Website` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-04` — 比對例句的做法以此為準
- `spec.md › NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T029 [紅燈] 範疇：`specs/truth/features/frontend/改成已熟練.feature ＞ Rule「同意改成已熟練後，單字庫的狀態與詞彙量必須更新」、Rule「選擇繼續複習時，狀態必須維持記憶中」、Rule「沒有選擇要不要改成已熟練就離開時，狀態必須維持記憶中」`：撰寫 3 條 Rule、4 個 Example 的 step definitions，確認因句型「單字庫列出下列項目：」的 step 尚未改寫而失敗
- [X] T030 [綠燈] 範疇：`specs/truth/features/frontend/改成已熟練.feature ＞ Rule「同意改成已熟練後，單字庫的狀態與詞彙量必須更新」、Rule「選擇繼續複習時，狀態必須維持記憶中」、Rule「沒有選擇要不要改成已熟練就離開時，狀態必須維持記憶中」`：確認改寫後的 step 通過、不新增產品程式，讓這些 Rule 通過
- [X] T031 [重構] 範疇：`specs/truth/features/frontend/改成已熟練.feature ＞ Rule「同意改成已熟練後，單字庫的狀態與詞彙量必須更新」、Rule「選擇繼續複習時，狀態必須維持記憶中」、Rule「沒有選擇要不要改成已熟練就離開時，狀態必須維持記憶中」`：整理改寫後的 step，不改變行為

## Phase 13：frontend/設定.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002

**預計修改**：`apps/extension/src/domain/ShadowingSentence.ts`，`apps/website/src/ui/components/VocabularyRow.tsx`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ShadowingSentence、Website` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-03、R-04` — 跟讀的翻譯與比對例句的做法以此為準
- `spec.md › NFR-001、NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T032 [紅燈] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「學習語言不以空格分隔單字時，跟讀必須以詞判斷太短的句子」`：撰寫 2 條 Rule、4 個 Example 的 step definitions，確認因句型「單字庫列出下列項目：」「跟讀結果顯示下列內容：」的 step 尚未改寫而失敗
- [X] T033 [綠燈] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「學習語言不以空格分隔單字時，跟讀必須以詞判斷太短的句子」`：確認改寫後的 step 通過、不新增產品程式，讓這些 Rule 通過
- [X] T034 [重構] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「切換當前學習語言後，單字庫必須只列出新的學習語言的單字」、Rule「學習語言不以空格分隔單字時，跟讀必須以詞判斷太短的句子」`：整理改寫後的 step，不改變行為

## Phase 14：frontend/跟讀錄音.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002

**預計修改**：`apps/extension/src/domain/ShadowingSentence.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ShadowingSentence、ShadowingResult` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-03` — 對答案的翻譯以此為準
- `spec.md › NFR-001、NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T035 [紅燈] 範疇：`specs/truth/features/frontend/跟讀錄音.feature ＞ Rule「錄音後對答案，必須照樣顯示原文與翻譯」、Rule「改成自己核對時，對答案必須只顯示原文與翻譯」、Rule「念到一半麥克風中斷時，必須改成自己核對，不比對已聽到的內容」`：撰寫 3 條 Rule、5 個 Example 的 step definitions，確認因句型「跟讀結果顯示下列內容：」的 step 尚未改寫而失敗
- [X] T036 [綠燈] 範疇：`specs/truth/features/frontend/跟讀錄音.feature ＞ Rule「錄音後對答案，必須照樣顯示原文與翻譯」、Rule「改成自己核對時，對答案必須只顯示原文與翻譯」、Rule「念到一半麥克風中斷時，必須改成自己核對，不比對已聽到的內容」`：確認改寫後的 step 通過、不新增產品程式，讓這些 Rule 通過
- [X] T037 [重構] 範疇：`specs/truth/features/frontend/跟讀錄音.feature ＞ Rule「錄音後對答案，必須照樣顯示原文與翻譯」、Rule「改成自己核對時，對答案必須只顯示原文與翻譯」、Rule「念到一半麥克風中斷時，必須改成自己核對，不比對已聽到的內容」`：整理改寫後的 step，不改變行為

## Phase 15：重跑

- [X] T038 [重跑] 範疇：`specs/truth/features/frontend/加入單字庫.feature ＞ Rule「加入前，解釋面板必須在加入的操作旁顯示將存的翻譯」、Rule「解釋面板不能修改將存的翻譯」、Rule「加入單字庫後，插件字幕必須立即依狀態標示該單字」、Rule「在解釋面板切換狀態後，插件字幕必須立即改為新狀態的標示」、Rule「選取的內容已在單字庫時，解釋面板必須顯示它的狀態」、Rule「片語與單字的標示重疊時，兩者必須同時看得到」、Rule「重新整理影片頁後，插件字幕必須依單字庫標示」、Rule「沒有辭典的語言，解釋面板必須顯示標示過的機器翻譯」、Rule「字幕語言不是學習語言時，解釋面板必須說明不能加入的原因」、Rule「自動翻譯的字幕，解釋面板必須說明不能加入的原因」、Rule「長度相同的片語重疊時必須以句中先出現的片語標示」、Rule「解釋面板的加入區只能有記憶中與已熟練兩個按鈕」、Rule「選取的內容已在單字庫時，目前狀態的按鈕必須標示為目前的狀態且不能按」、Rule「加入時才發現內容已在單字庫，必須維持並顯示它實際的狀態」、Rule「解釋面板自動關閉時，已送出的加入或切換必須照常完成並更新標色」、Rule「當天加入的個數還沒超過建議時，解釋面板不能顯示提醒」、Rule「當天加入的個數超過建議時，解釋面板必須提醒一天建議學的個數」、Rule「當天加入的個數超過建議時，仍必須加入成功」、Rule「新的一天，加入的個數必須重新計算」、Rule「以已熟練加入時，解釋面板不能顯示加入個數的提醒」、Rule「切換狀態時，解釋面板不能顯示加入個數的提醒」`：句型「影片播放到句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
- [X] T039 [重跑] 範疇：`specs/truth/features/frontend/匯入辭典.feature`：句型「影片播放到句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
- [X] T040 [重跑] 範疇：`specs/truth/features/frontend/合併下一句.feature ＞ Rule「合併下一句時，必須直接從併入的句子的開頭播放」、Rule「播放合併的句子時，不能顯示原文與翻譯」、Rule「併入的句子播完時，影片必須停下」、Rule「合併到最後一句時，合併下一句與跳過這句必須不能按」、Rule「合併後必須以合併的全部句子比對念出的內容」、Rule「合併後重播必須從第一句連續播到最後一句」、Rule「跳過合併的句子時，必須接著播放合併範圍之後的句子」、Rule「離開合併的句子後，必須恢復成一句一停」`：句型「影片播完句子 {句子}」只改說明；句型「影片從句子 {句子} 的開頭播放」只改說明；句型「畫面沒有顯示原文與翻譯」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片從句子 {句子} 的開頭播放」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播完句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「畫面沒有顯示原文與翻譯」` — 改了什麼以此為準
- [X] T041 [重跑] 範疇：`specs/truth/features/frontend/學習時間.feature ＞ Rule「服務恢復連線後，重新打開插件開關必須就能使用」`：句型「影片播放到句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
- [X] T042 [重跑] 範疇：`specs/truth/features/frontend/快速切換.feature ＞ Rule「使用者從未操作過時，快速切換必須為關閉」、Rule「快速切換關閉時，插件設定仍必須列出每個按鍵與功能」、Rule「快速切換關閉時，按鍵不能切換句子」、Rule「插件開關關閉時，按鍵不能切換句子」、Rule「插件開關關閉時打開的快速切換，必須在打開插件開關後作用」、Rule「回到上一句時，影片必須從上一句的開頭播放」、Rule「跳到下一句時，影片必須從下一句的開頭播放」、Rule「重播本句時，影片必須從本句的開頭播放」、Rule「切換到的句子播完後，影片必須接著播放下一句」、Rule「影片暫停時，快速切換必須讓影片從切換到的句子開始播放」、Rule「連續觸發快速切換時，必須以前一次切換到的句子為本句」、Rule「按住按鍵不放時，只能切換一次」、Rule「大寫鎖定開啟時，快速切換必須照樣可用」、Rule「提早開始播放的期間，不能顯示前一句的字幕」、Rule「本句是第一句時，回到上一句必須從第一句的開頭播放」、Rule「本句是最後一句時，跳到下一句不能改變影片的位置與播放狀態」、Rule「影片播放結束後，本句必須是最後一句」、Rule「兩句之間沒有字幕時，本句必須是剛說完的那一句」、Rule「畫面上的字幕沒有人說話時，本句必須是剛說完的那一句」、Rule「切換句子時，必須略過沒有人說話的字幕」、Rule「同一條字幕同時有聲音標示與說話內容時，必須算成一句」、Rule「一句分成多條依序顯示時，每一條必須各算一句」、Rule「還沒播到第一句時，跳到下一句必須從第一句的開頭播放」、Rule「切換 YouTube 字幕的語言後，快速切換必須依切換後的字幕切換句子」、Rule「服務無法連線或翻譯無法使用時，快速切換仍必須可用」、Rule「在設定面板開啟時切換句子，設定面板必須維持開啟」、Rule「在輸入框輸入文字時，輸入的文字必須完整出現」、Rule「在輸入框輸入文字時，按鍵不能切換句子」、Rule「同時按著修飾鍵時，按鍵不能切換句子」、Rule「沒有字幕內容可用時，按鍵不能切換句子」、Rule「播放廣告時，按鍵不能切換句子」、Rule「沒有觸發快速切換時，按鍵必須照 YouTube 原本的用途」、Rule「觸發快速切換時，不能同時觸發 YouTube 對同一個按鍵的功能」、Rule「觸發快速切換時，畫面必須短暫顯示這次切換的提示」、Rule「沒有上一句或下一句可以切換時，提示必須說明原因」、Rule「提示還在時再次觸發快速切換，必須換成新的提示」、Rule「沒有觸發快速切換時，不能顯示提示」、Rule「快速切換改變影片時，解釋面板必須關閉」、Rule「快速切換沒有改變影片時，解釋面板必須維持開啟」、Rule「解釋面板因快速切換而關閉時，必須捨棄等待中的 AI 解釋」、Rule「解釋面板因快速切換而關閉時，已送出的加入必須照常完成」`：句型「影片播放到句子 {句子}」只改說明；句型「影片從句子 {句子} 的開頭播放」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片從句子 {句子} 的開頭播放」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
- [X] T043 [重跑] 範疇：`specs/truth/features/frontend/插件介面語言.feature ＞ Rule「服務無法連線時，插件字幕必須照常翻成母語」、Rule「母語沒有介面翻譯時，插件字幕仍必須翻成母語」、Rule「母語沒有介面翻譯時，插件必須以英文顯示」、Rule「介面文字無法取得時，插件字幕必須照常顯示原文與翻譯」、Rule「介面文字很慢才取得時，插件字幕不能延後顯示」`：句型「影片播放到句子 {句子}」只改說明；句型「插件字幕顯示下列內容：」只改說明；句型「插件字幕在介面文字取得之前就顯示下列內容：」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「插件字幕在介面文字取得之前就顯示下列內容：」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「插件字幕顯示下列內容：」` — 改了什麼以此為準
- [X] T044 [重跑] 範疇：`specs/truth/features/frontend/查詢解釋.feature ＞ Rule「點選單字後，解釋面板必須顯示選取的內容、原句與辭典解釋」、Rule「解釋面板不能自動顯示 AI 解釋」、Rule「請 AI 解釋時，解釋面板必須顯示依原句以母語寫的解釋」、Rule「解釋面板開啟時，影片必須維持暫停」、Rule「關閉解釋面板且滑鼠不在字幕上時，影片必須繼續播放」、Rule「辭典沒有收錄時，解釋面板必須顯示沒有收錄與標示過的機器翻譯」、Rule「AI 解釋失敗時，解釋面板必須提示失敗」、Rule「AI 解釋失敗時，解釋面板必須保留已顯示的機器翻譯」、Rule「點選日文動詞時，選取的內容必須包含它的詞尾變化」、Rule「點選有詞形變化的單字時，解釋面板必須顯示原形與原形的辭典解釋」、Rule「換到另一部影片時，解釋面板必須關閉」、Rule「服務無法連線而無法查詢辭典時，解釋面板必須提示查詢失敗」、Rule「母語沒有可用的辭典時，解釋面板必須以標示過的機器翻譯代替辭典解釋」、Rule「沒有可用的母語辭典又無法機器翻譯時，解釋面板必須提示無法翻譯」、Rule「拖曳選取時，插件字幕必須即時標示目前選到的詞」、Rule「拖曳選取放開滑鼠前，解釋面板不能開啟」、Rule「拖曳選取放開後，解釋面板必須以選到的片語開啟」、Rule「解釋面板必須出現在插件字幕框的上方，並左右對齊選取的內容」、Rule「在字幕上拖曳選取不能選到字幕以外的頁面文字」、Rule「在字幕上拖曳選取不能改變影片的播放狀態」、Rule「滑鼠離開選取的內容與解釋面板一段時間後，解釋面板必須自動關閉」、Rule「解釋面板自動關閉且滑鼠不在字幕上時，影片必須繼續播放」、Rule「滑鼠從選取的內容移進解釋面板時，面板必須維持開啟」、Rule「滑鼠在自動關閉之前回到解釋面板時，面板不能關閉」、Rule「解釋面板自動關閉時，必須捨棄等待中的 AI 解釋」、Rule「解釋面板的原句必須是選取內容所在的顯示句」、Rule「請 AI 解釋時，解釋必須參考原句前後的字幕句」、Rule「請 AI 解釋時，送出的上下文只能有所屬的字幕句與前後各一句」、Rule「顯示字幕翻譯關閉時，解釋面板仍必須顯示標示過的機器翻譯」、Rule「由右往左拖曳時，必須選出兩個詞之間相連的片語」、Rule「拖到字幕框外放開時，必須以拖曳中最後經過的詞為終點」、Rule「選取內容靠近播放器邊緣時，解釋面板必須往內移到播放器內」、Rule「解釋面板自動關閉時滑鼠仍在字幕上，影片必須維持暫停」、Rule「拖曳經過的詞必須在時限內標示為選取中」、Rule「滑鼠停在單字上不到開啟的時限時，解釋面板不能開啟」、Rule「滑鼠停在單字上達到開啟的時限時，解釋面板必須以該單字開啟」、Rule「解釋面板開啟時滑鼠停在另一個單字上，面板必須改以該單字為對象」、Rule「解釋面板改以另一個單字為對象時，必須捨棄等待中的 AI 解釋」、Rule「滑鼠停在選取片語中的單字上時，選取的內容不能改變」、Rule「解釋面板關閉後滑鼠沒有離開該單字時，面板不能再次開啟」、Rule「滑鼠離開單字後再停在該單字上，解釋面板必須再次開啟」、Rule「字幕換句而滑鼠沒有移動時，解釋面板不能開啟」、Rule「滑鼠移進解釋面板途中短暫經過別的單字時，面板必須維持原本的內容」、Rule「滑鼠停在單字上時，解釋面板必須在時限內開啟」、Rule「解釋面板的內容放不下時，必須能在面板內捲動看到全部內容」、Rule「解釋面板的內容放不下時，加入單字庫的按鈕必須不必捲動就能按到」`：句型「影片播放到句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
- [X] T045 [重跑] 範疇：`specs/truth/features/frontend/滑鼠暫停.feature`：句型「影片播放到句子 {句子}」只改說明；句型「插件字幕顯示下列內容：」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「插件字幕顯示下列內容：」` — 改了什麼以此為準
- [X] T046 [重跑] 範疇：`specs/truth/features/frontend/管理單字庫.feature ＞ Rule「在網站更改的狀態必須在開啟影片後反映到插件字幕」、Rule「刪除的單字在插件字幕上不能再標色」、Rule「在單字庫查看解釋時必須使用加入時辨識出的原形」`：句型「影片播放到句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
- [X] T047 [重跑] 範疇：`specs/truth/features/frontend/聽力干擾.feature ＞ Rule「沒有選高斯模糊時，影片的聲音必須是原聲」、Rule「以快速切換改變影片的位置後，影片的聲音必須照樣模糊」、Rule「跟讀開啟時，影片的聲音必須是原聲」、Rule「打開再關閉跟讀後，聽力干擾的設定必須維持不變」、Rule「關閉跟讀後，選好的高斯模糊必須恢復作用」、Rule「跟讀開啟時，插件設定必須說明聽力干擾沒有作用」、Rule「跟讀開啟時，插件設定不能顯示聽力干擾無法使用的訊息」、Rule「跟讀開啟時調整的聽力干擾，必須在關閉跟讀後作用」`：句型「影片播放到句子 {句子}」只改說明；句型「影片播完句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播完句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
- [X] T048 [重跑] 範疇：`specs/truth/features/frontend/背景噪音.feature ＞ Rule「選噪音後，播放中的影片必須只聽得到咖啡廳人聲」、Rule「跟讀開啟時，不能播放背景噪音」、Rule「關閉跟讀後，選好的噪音必須再次播放」、Rule「影片沒有在播放時，背景噪音必須停止」、Rule「影片恢復播放時，背景噪音必須再次播放」、Rule「沒有選噪音時，必須保留原本的噪音音量」`：句型「影片播放到句子 {句子}」只改說明；句型「影片播完句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播完句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
- [X] T049 [重跑] 範疇：`specs/truth/features/frontend/設定.feature ＞ Rule「尚未選擇學習語言時，解釋面板必須照常顯示選取的內容、原句與辭典解釋」、Rule「尚未選擇學習語言時，解釋面板必須說明不能加入的原因」、Rule「尚未選擇學習語言時，單字庫必須提示先選擇學習語言並提供前往設定的操作」、Rule「尚未選擇學習語言時，首頁的學習時間與詞彙量必須提示先選擇學習語言並提供前往設定的操作」、Rule「學習語言不能與母語相同」、Rule「選擇當前學習語言後，重新整理的影片頁必須能加入該語言的單字」、Rule「切換當前學習語言後，其他語言的單字在插件字幕上不能標色」、Rule「切換回原本的學習語言後，插件字幕必須恢復標示該語言保留的單字」、Rule「尚未設定母語時點選單字，解釋面板必須開啟並提示設定母語」、Rule「尚未設定母語時不能查詢解釋」、Rule「尚未設定母語時不能請 AI 解釋」、Rule「學習語言不以空格分隔單字時，對答案必須逐詞標出沒辨識到的內容」`：句型「影片播放到句子 {句子}」只改說明；句型「影片播完句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播完句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
- [X] T050 [重跑] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「打開跟讀時，影片必須從目前這一句的開頭播放」、Rule「對答案之前不能顯示原文與翻譯」、Rule「每播完一句，影片必須停下」、Rule「影片因跟讀停下時，必須在字幕的位置提示使用者憑記憶複誦」、Rule「影片因跟讀停下時，必須由左到右列出跟讀的按鈕與對應的按鍵」、Rule「對答案後，重播與下一句以外的跟讀按鈕必須不能按」、Rule「重播時必須從這一句的開頭播放」、Rule「顯示結果後重播時，提示與按鈕必須等播完再次停下才出現」、Rule「到下一句時，必須播完下一句才停下」、Rule「停下後直接播放影片時，必須接著播完下一句才停下」、Rule「關閉跟讀時，影片必須停在原處」、Rule「關閉跟讀時，跟讀的提示、按鈕與結果必須立刻消失」、Rule「關閉跟讀後，插件字幕必須恢復平常的顯示」、Rule「太短的句子必須和下一句一起播完才停下」、Rule「太短的句子與下一句間隔過久時，必須在這一句結束時停下」、Rule「被切成多條的長句必須每條各停一次」、Rule「沒有對白的字幕必須直接播過去，不能停下」、Rule「停在最後一句時，合併下一句與跳過這句必須不能按」、Rule「顯示字幕翻譯關閉時，對答案只能顯示原文」、Rule「跟讀停下時，滑鼠停在結果的單字上不能開啟解釋面板」、Rule「跟讀停下時，滑鼠移出結果不能讓影片繼續播放」、Rule「打開跟讀時，已開啟的解釋面板必須關閉」、Rule「關閉跟讀後，必須能照常查詢解釋」、Rule「跟讀暫停作用時，提示、按鈕與結果必須消失」、Rule「跟讀暫停作用時，必須說明原因」、Rule「影片因跟讀停下時跟讀暫停作用，影片必須停在原處」、Rule「跟讀暫停作用時，跟讀必須維持開啟且可以關閉」、Rule「跟讀的條件恢復後，必須從停下的那一句的開頭重播」、Rule「跟讀的條件恢復後重播完這一句時，必須回到剛停下時的樣子」、Rule「播放廣告時，跟讀不能停下廣告」、Rule「播放廣告時，不能顯示跟讀的提示、按鈕與結果」、Rule「廣告結束後，跟讀必須接著進行」、Rule「跟讀停下時，按 A 或 D 不能有任何作用」、Rule「跟讀開啟時，快速切換的按鍵不能觸發快速切換」、Rule「快速切換打開時，跟讀停下後以按鍵跳過這句必須播放下一句」、Rule「關閉跟讀後，快速切換必須恢復成打開跟讀前的狀態」、Rule「正在輸入文字時，跟讀的按鍵不能有作用」、Rule「跟讀播放中按 Space 必須照 YouTube 原本的功能暫停，不能出現跟讀的提示與按鈕」、Rule「關閉插件開關時，跟讀必須一併關閉」、Rule「跟讀的按鈕必須有含功能名稱與按鍵的文字標示」、Rule「不能按的跟讀按鈕必須以顏色以外的方式也看得出來」`：句型「影片播放到句子 {句子} 的中間」只改說明；句型「影片從句子 {句子} 的開頭播放」只改說明；句型「影片播完句子 {句子}」只改說明；句型「畫面沒有顯示原文與翻譯」只改說明；句型「插件字幕顯示下列內容：」只改說明；句型「影片播放到句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片從句子 {句子} 的開頭播放」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播完句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子} 的中間」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「插件字幕顯示下列內容：」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「畫面沒有顯示原文與翻譯」` — 改了什麼以此為準
- [X] T051 [重跑] 範疇：`specs/truth/features/frontend/跟讀句數.feature`：句型「影片播放到句子 {句子}」只改說明；句型「影片播完句子 {句子}」只改說明；句型「把進度條拖到句子 {句子} 的開頭」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播完句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「把進度條拖到句子 {句子} 的開頭」` — 改了什麼以此為準
- [X] T052 [重跑] 範疇：`specs/truth/features/frontend/跟讀錄音.feature ＞ Rule「使用者按下錄音按鈕之前不能錄音」、Rule「還沒有麥克風權限時，開始錄音必須由瀏覽器要求麥克風權限」、Rule「使用者允許麥克風後，必須直接開始錄音」、Rule「錄音中，除了停止錄音以外的跟讀按鈕都不能按」、Rule「錄音中必須顯示已錄音的時間」、Rule「停止錄音後，紅點與錄音時間必須消失」、Rule「停止錄音後，對答案之前不能顯示原文與翻譯」、Rule「對答案時必須只標出沒辨識到的字」、Rule「錄音後對答案，必須顯示聽到的內容」、Rule「寫法不同但意思相同的字不能標為沒辨識到」、Rule「日文讀音相同的字不能標為沒辨識到」、Rule「原文中同一個字出現兩次而只辨識到一次時，只能有一個標為沒辨識到」、Rule「原文中的音效說明不能列入比對」、Rule「錄音中沒有出聲時，不能自動停止錄音」、Rule「停止錄音後，跟讀的按鈕必須恢復可以按」、Rule「重新錄音時不能重播影片」、Rule「重新錄音時，錄音時間必須從頭計算」、Rule「重新錄音後，必須只比對最後一次錄的內容」、Rule「錄音達到時間上限時必須自動停止」、Rule「錄音停止時完全沒有聽到內容，必須提示沒有聽到聲音」、Rule「錄音中關閉跟讀時，必須立刻停止錄音」、Rule「使用者拒絕麥克風時不能錄音」、Rule「錄音中麥克風或語音辨識服務中斷時，必須立刻停止錄音」、Rule「不能錄音或辨識時，必須說明改成自己核對的原因」、Rule「語音辨識服務恢復後，必須能重新錄音」、Rule「語音辨識服務恢復後重新錄音，必須恢復比對念出的內容」、Rule「辨識服務不支援當前學習語言時，錄音按鈕必須留在原位但不能按」、Rule「辨識服務不支援當前學習語言時，必須說明只能自己核對」、Rule「錄音與辨識到的文字不能傳送給 LinguaFlow 服務」、Rule「錄音的開始與停止必須能由螢幕閱讀器得知」`：句型「影片播完句子 {句子}」只改說明；句型「畫面沒有顯示原文與翻譯」只改說明；句型「影片播放到句子 {句子}」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播完句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「畫面沒有顯示原文與翻譯」` — 改了什麼以此為準
- [X] T053 [重跑] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「開關關閉時，畫面必須只顯示 YouTube 原本的字幕」、Rule「開關開啟時，插件字幕必須同時顯示原文與母語翻譯」、Rule「開關開啟時，YouTube 原本的字幕不能顯示」、Rule「切換 YouTube 字幕語言後，插件字幕必須改顯示該語言的原文與翻譯」、Rule「在網站更改母語後，重新整理的影片頁必須以新的母語翻譯字幕」、Rule「沒有字幕可讀取時，影片必須照常播放」、Rule「重新打開 YouTube 字幕後，插件字幕必須恢復顯示原文與翻譯」、Rule「字幕沒有內容時，必須提示影片沒有字幕內容」、Rule「插件字幕必須一次只顯示一句，並在這句的第一個字說出時出現」、Rule「縮寫與小數點不能視為句末」、Rule「關閉顯示字幕翻譯後，插件字幕必須只顯示原文」、Rule「顯示字幕翻譯的設定必須在重新開啟瀏覽器後保留」、Rule「重新打開顯示字幕翻譯後，插件字幕必須立即顯示翻譯」、Rule「顯示字幕翻譯關閉時，插件字幕不能顯示翻譯相關的提示」`：句型「影片播放到句子 {句子}」只改說明；句型「插件字幕顯示下列內容：」只改說明，確認既有 step 不用改後重新執行
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「影片播放到句子 {句子}」` — 改了什麼以此為準
  - 📎 必讀：`truth-changes.md › features/frontend/dsl.md ＞ 句型「插件字幕顯示下列內容：」` — 改了什麼以此為準

## Phase 16：移除

這個 plan 沒有要移除的內容。

## Phase 17：技術項

**不另列任務**：

- 前端 dsl.md 有 5 個句型的句子參數依舊的切法「20261218-234241/UI：dsl-refine 已改寫句型，step 由 Feature Phase 的紅燈改寫，沒有其他要改的程式
- 前端 dsl.md 有 3 個句型把翻譯定義為所屬字幕句的整句翻譯，跟讀結果也以字幕句相同判：dsl-refine 已改寫句型，step 由 Feature Phase 的紅燈改寫，沒有其他要改的程式

## Phase 18：NFR 重構

**不另列任務**：

- NFR-001：切句是 `apps/extension/src/domain/` 的純函式，日文詞組的模型隨插件打包，架構測試禁止 `domain/` 使用瀏覽器的全域物件，沒有連線的程式
- NFR-002：每個 Example 都由 Feature Phase 自動驗證，最後由 Verify 執行全部驗收；重複執行多趟依使用者的偏好不排任務

- [X] T054 建立 `tests/e2e/perf/subtitleSegmentation.spec.ts`：讀取 `tests/e2e/perf/captions/`（以 `.gitignore` 排除，放研究時保存的真實字幕）的每份字幕，以產品的 `SubtitleTrack` 與 `BudouxPhraseSplitter` 切句，對照 SC-001、SC-002、SC-003、SC-004、SC-006 的門檻，並確認同一份字幕切兩次結果相同；不符或缺少字幕時失敗；在 `tests/e2e/perf/README.md` 加上這個腳本與字幕來源的說明；以 `npx playwright test -c tests/e2e/playwright.perf.config.ts subtitleSegmentation` 執行
  - 📎 必讀：`spec.md › SC-001、SC-002、SC-003、SC-004、SC-006` — 各項門檻以此為準
  - 📎 必讀：`research.md › R-01` — 試算的字幕與計算方式以此為準

## Phase 19：Polish

- [X] T055 在根目錄執行 `npm run lint`、`npm run typecheck` 與 `npm run format`，修正 `apps/extension`、`apps/website`、`packages/core` 與 `tests/e2e` 的程式碼問題
- [X] T056 執行 `npm run build -w extension`、`npm run build:test -w extension` 與 `npm run build -w website`，修正建置錯誤，並確認正式版 `apps/extension/.output/chrome-mv3` 不含 `linkedom` 與 `apps/extension/src/adapter/platform-test/` 的程式
- [X] T057 執行架構檢查 `npm run arch`：依 `specs/truth/domain/ood-linguaflow-architecture.json` 與 plan.md 的模組對照，確認 `eslint.config.js` 的規則涵蓋 `apps/extension/src/adapter/phrase/` 與 `packages/core/src/domain/`，缺少時補上規則；修正違反依賴方向的產品程式，不得以放寬規則讓檢查通過

## Phase 20：修正 frontend/雙語字幕.feature

**驗收 AC**：AC-02

**NFR 約束**：NFR-001、NFR-002

**預計修改**：`apps/extension/src/domain/translationSplit.ts`、`TranslationUnit.ts`、`DisplaySentence.ts`、`SubtitleSentence.ts`，`apps/extension/src/application/subtitleTranslation.ts`、`BilingualSubtitle.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › SubtitleSentence、DisplaySentence、TranslationUnit、BilingualSubtitle` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-03` — 把整句的翻譯分給各條的規則以此為準
- `spec.md › NFR-001、NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T058 [紅燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「超過兩行的句子必須切成多條依序顯示」、Rule「整句的翻譯能照標點分給各條時，每條必須只顯示對應的那一段」、Rule「整句的翻譯必須在母語自己的標點處分開，以空格分隔片語的母語在空格處分開」、Rule「相鄰幾條的翻譯分不開時，這幾條必須共用包含它們內容的那一段」、Rule「整句的翻譯和原文順序相反時，各條必須共用整句的翻譯」、Rule「沒有句末標點的人工字幕必須優先在原本的分段處切成不同的句子」、Rule「有句末標點的長句沒有超過條數上限時，必須維持為同一句」、Rule「有句末標點的長句超過條數上限時，必須切成多個句子」、Rule「數字中間的標點不能當成切開的位置」、Rule「英文的停頓在 I、and、to 這類字後面時，不能在這個停頓處切開」、Rule「英文同一類的位置有多個可以切開時，必須優先選不在 I、and、to 這類字後面的位置」、Rule「說話時間超過上限的句子，即使沒有超過兩行也必須切成多條」`：撰寫 12 條 Rule、17 個 Example 的 step definitions，新增 Kind Talk 的影片資料、日文與泰文的翻譯與泰文的語言標籤，確認因各條仍顯示整句的翻譯而失敗
- [X] T059 [綠燈] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「超過兩行的句子必須切成多條依序顯示」、Rule「整句的翻譯能照標點分給各條時，每條必須只顯示對應的那一段」、Rule「整句的翻譯必須在母語自己的標點處分開，以空格分隔片語的母語在空格處分開」、Rule「相鄰幾條的翻譯分不開時，這幾條必須共用包含它們內容的那一段」、Rule「整句的翻譯和原文順序相反時，各條必須共用整句的翻譯」、Rule「沒有句末標點的人工字幕必須優先在原本的分段處切成不同的句子」、Rule「有句末標點的長句沒有超過條數上限時，必須維持為同一句」、Rule「有句末標點的長句超過條數上限時，必須切成多個句子」、Rule「數字中間的標點不能當成切開的位置」、Rule「英文的停頓在 I、and、to 這類字後面時，不能在這個停頓處切開」、Rule「英文同一類的位置有多個可以切開時，必須優先選不在 I、and、to 這類字後面的位置」、Rule「說話時間超過上限的句子，即使沒有超過兩行也必須切成多條」`：`splitTranslation` 以各條原文的翻譯對位置，在翻譯自己的標點處把整句的翻譯分給各條，配不準時共用，讓這些 Rule 通過
- [X] T060 [重構] 範疇：`specs/truth/features/frontend/雙語字幕.feature ＞ Rule「超過兩行的句子必須切成多條依序顯示」、Rule「整句的翻譯能照標點分給各條時，每條必須只顯示對應的那一段」、Rule「整句的翻譯必須在母語自己的標點處分開，以空格分隔片語的母語在空格處分開」、Rule「相鄰幾條的翻譯分不開時，這幾條必須共用包含它們內容的那一段」、Rule「整句的翻譯和原文順序相反時，各條必須共用整句的翻譯」、Rule「沒有句末標點的人工字幕必須優先在原本的分段處切成不同的句子」、Rule「有句末標點的長句沒有超過條數上限時，必須維持為同一句」、Rule「有句末標點的長句超過條數上限時，必須切成多個句子」、Rule「數字中間的標點不能當成切開的位置」、Rule「英文的停頓在 I、and、to 這類字後面時，不能在這個停頓處切開」、Rule「英文同一類的位置有多個可以切開時，必須優先選不在 I、and、to 這類字後面的位置」、Rule「說話時間超過上限的句子，即使沒有超過兩行也必須切成多條」`：整理 `splitTranslation` 與 `TranslationUnit`，不改變行為

## Phase 21：修正 frontend/跟讀.feature

**驗收 AC**：無

**NFR 約束**：NFR-001、NFR-002

**預計修改**：`apps/extension/src/domain/ShadowingSentence.ts`、`ShadowingResult.ts`，`apps/extension/src/application/Shadowing.ts`

**📎 必讀**：

- `domain/ood-linguaflow.puml › ShadowingSentence、ShadowingResult、TranslationUnit、DisplaySentence、Shadowing` — 這個範疇要實作的類別、操作與附註以此為準
- `research.md › R-03` — 把整句的翻譯分給各條的規則以此為準
- `spec.md › NFR-001、NFR-002` — NFR 約束的原文以此為準
- `plan.md › 原始碼（repo 根目錄）` — 分層目錄、模組與目錄的對照以此為準

- [X] T061 [紅燈] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「停在整句翻譯分給各條的長句時，對答案必須只顯示停下的那一條與對應的那一段翻譯」`：撰寫 1 條 Rule、1 個 Example 的 step definitions，確認因對答案仍列出整句的翻譯而失敗
- [X] T062 [綠燈] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「停在整句翻譯分給各條的長句時，對答案必須只顯示停下的那一條與對應的那一段翻譯」`：`ShadowingSentence` 依序取出各條的 `getTranslation()`，顯示同一段的只列一次，讓這些 Rule 通過
- [X] T063 [重構] 範疇：`specs/truth/features/frontend/跟讀.feature ＞ Rule「停在整句翻譯分給各條的長句時，對答案必須只顯示停下的那一條與對應的那一段翻譯」`：整理 `ShadowingSentence` 的翻譯彙整，不改變行為

## Phase 22：移除

- [X] T064 移除兩條撤回的 Rule「英文長句有切點不在逗號或分號後時，各條必須共用整句的翻譯」、Rule「英文以外的長句切成多條時，各條必須共用整句的翻譯」只用到的測試資料與 step；`tests/e2e` 中其他 Rule 還在用的保留
  - 📎 必讀：`tasks.md › T003` — 撤回的兩條 Rule 由這個已完成的綠燈實作，要移除的程式以它的範疇與描述為準
  - 📎 必讀：`spec.md › FR-010、FR-059` — 取代這兩條 Rule 的需求以此為準

## Phase 23：技術項

**不另列任務**：

- research.md 的 R-01 寫縮寫表不變，但探索試用發現「Jan. 5」「A.I.」「U.K.」被當成句尾，不符合 FR-001；程式已加上「月份縮寫後面接數字」與「以句點分開的大寫字母」兩種，R-01 要補上：程式在試用階段已經修好，technical-research 已補上 R-01，沒有其他要改的程式

## Phase 24：Verify

- [X] T065 [驗證] 執行所有端點的完整測試並與上次結果比對
