# Truth 異動紀錄：20261218-224352-repo-layout

記錄這個 plan 對 truth 的新增（ADD）、修改（MOD）與刪除（DEL）。對象的路徑相對於 `specs/truth/`；原因是本 plan 的需求編號、開發發現的 AC 編號，或「技術：」加一句說明。

## technical-research（techstack.md）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `techstack.md` ＞ 前端套件管理 | npm workspaces 由 `core`、`extension`、`website`、`e2e` 改為 `packages/core`、`apps/extension`、`apps/website`、`tests/e2e`，研究紀錄加上 20261218-224352/R-01 | 技術：`specs/truth/techstack.md` 的套件安裝清單 Workspace 欄與「前端套件管理」列仍是 `backend`、`core`、`extension`、`website`、`e2e`，違反憲法 2.0.0 的 C-TR-01、C-TR-02 與 C-PLAN-01 的根目錄分類，應為 `apps/backend`、`packages/core`、`apps/extension`、`apps/website`、`tests/e2e` |
| MOD | `techstack.md` ＞ 套件安裝清單 | Workspace 欄由 `backend`、`core`、`extension`、`website`、`e2e` 改為 `apps/backend`、`packages/core`、`apps/extension`、`apps/website`、`tests/e2e`，套件與版本不變 | 技術：`specs/truth/techstack.md` 的套件安裝清單 Workspace 欄與「前端套件管理」列仍是 `backend`、`core`、`extension`、`website`、`e2e`，違反憲法 2.0.0 的 C-TR-01、C-TR-02 與 C-PLAN-01 的根目錄分類，應為 `apps/backend`、`packages/core`、`apps/extension`、`apps/website`、`tests/e2e` |

## api-plan（contracts/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|

## data-plan（data/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|

## ui-direction（ui/PRODUCT.md、ui/DESIGN.md、ui/tokens.css、ui/tokens.json）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|

## dsl-refine（features/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
| MOD | `features/frontend/dsl.md` ＞ 執行方式 | 只改說明：影片、字幕軌、音軌與每句時間的來源由 `e2e/fixtures` 改為 `tests/e2e/fixtures`，啟動方式與替換的測試替身不變 | 技術：`specs/truth/features/frontend/dsl.md` 的執行方式與句型「開啟影片 {影片}」「插件字幕顯示下列內容：」把固定資料的位置寫成 `e2e/fixtures`，20261218-224352/R-01 把前端測試搬到 `tests/e2e` 後指向不存在的目錄 |
| MOD | `features/frontend/dsl.md` ＞ 句型「開啟影片 {影片}」 | 只改說明：參數 `{影片}` 的來源由 `e2e/fixtures` 改為 `tests/e2e/fixtures`，動作與等待不變 | 技術：`specs/truth/features/frontend/dsl.md` 的執行方式與句型「開啟影片 {影片}」「插件字幕顯示下列內容：」把固定資料的位置寫成 `e2e/fixtures`，20261218-224352/R-01 把前端測試搬到 `tests/e2e` 後指向不存在的目錄 |
| MOD | `features/frontend/dsl.md` ＞ 句型「插件字幕顯示下列內容：」 | 只改說明：翻譯的來源由 `e2e/fixtures` 改為 `tests/e2e/fixtures`，回應斷言與查證斷言不變 | 技術：`specs/truth/features/frontend/dsl.md` 的執行方式與句型「開啟影片 {影片}」「插件字幕顯示下列內容：」把固定資料的位置寫成 `e2e/fixtures`，20261218-224352/R-01 把前端測試搬到 `tests/e2e` 後指向不存在的目錄 |

## domain-design（domain/）

| 異動 | 對象 | 改動摘要 | 原因 |
|---|---|---|---|
