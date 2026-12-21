# 研究紀錄（Phase 0）：repo 根目錄分出產品程式與測試

**Plan**：`20261218-224352-repo-layout` | **日期**：2026-12-18 | **技術項**：[技術項.md](./技術項.md)

使用者於規劃階段指定的技術方向：

- 採 Turborepo 慣例的方案 B：根目錄分成 `apps/`（`backend`、`extension`、`website`）、`packages/`（`core`）與獨立的 `tests/`（`e2e`，`scripts/` 的測試工具一併搬入）。
- 只改路徑，分層、限界上下文、port 與禁止引用的規定**不變**。

---

## R-01 根目錄的分類與各 workspace 的位置

- **對應需求**：技術項「`specs/truth/techstack.md` 的套件安裝清單 Workspace 欄與「前端套件管理」列仍是 `backend`、`core`、`extension`、`website`、`e2e`，違反憲法 2.0.0 的 C-TR-01、C-TR-02 與 C-PLAN-01 的根目錄分類，應為 `apps/backend`、`packages/core`、`apps/extension`、`apps/website`、`tests/e2e`」、技術項「測試用的工具腳本 `scripts/cucumber-to-behave-json.mjs`（把 Cucumber 的 JSON 報告轉成 behave 格式）與 `scripts/repeat-acceptance.sh`（連續 10 次執行全部驗收情境）放在根層的 `scripts/`，違反憲法 2.0.0 的 C-PLAN-01（根層目錄只能是 `apps/`、`packages/`、`tests/`，測試用的工具腳本放在 `tests/` 底下）」
- **取代**：20261125-220826/R-18 的「單一版本庫」中各 workspace 的目錄（`backend`、`core`、`extension`、`website`、`e2e` 都在根目錄）；20261125-220826/R-18 其餘決策（Maven 與 npm workspaces 的分工、`.env`、共用的檢查工具與版本）不變。
- **決策**：仍是單一版本庫，根目錄只有三個目錄與設定檔、說明文件（C-PLAN-01）：

| 目錄 | 內容 | 套件管理 |
|---|---|---|
| `apps/backend` | 後端；產品程式在 `src/main/`，後端與資料庫端點的測試在 `src/test/` | Maven（`apps/backend/pom.xml`） |
| `apps/extension` | 插件 | npm workspace |
| `apps/website` | 網站 | npm workspace |
| `packages/core` | 插件與網站共用的領域型別與用例；套件名稱維持 `core` | npm workspace |
| `tests/e2e` | 前端端點的 step、測試支援程式、固定資料與效能量測腳本 | npm workspace |
| `tests/tools` | 測試用的工具腳本（例如把 Cucumber 的 JSON 報告轉成 behave 格式） | 不是 workspace，由 Node.js 直接執行 |

  - 根目錄 `package.json` 的 `workspaces` 依序為 `packages/core`、`apps/extension`、`apps/website`、`tests/e2e`，逐一列出路徑、不用萬用字元。
  - `apps/extension` 與 `apps/website` 仍以 `core@*` 相依，npm 依套件名稱連到本機的 `packages/core`（C-TR-01）。
  - 兩端以上共用的測試資料放在 `tests/test-data/`（C-PLAN-01）。
  - 所有以相對路徑指向其他目錄的設定（後端讀取 `specs/truth/features/` 的測試入口、後端提供的網站靜態檔目錄、各 workspace 的 `tsconfig.json` 繼承根目錄設定、Playwright 讀取 `specs/truth/features/frontend/`、插件建置產物的位置）都依新的深度改寫。
- **理由**：根目錄的 `e2e/` 與 `backend/`、`core/`、`extension/`、`website/` 並排時看不出哪些是測試；分成 `apps/`、`packages/`、`tests/` 之後，根層的目錄名稱就標明了用途，符合 C-PLAN-01、C-TR-01、C-TR-02。
  npm workspaces 接受多層的路徑：2026-12-18 以 npm 11.19.0 實測，`workspaces` 寫 `packages/core`、`apps/ext`，`apps/ext` 相依 `core@*` 時，`npm ls core` 顯示 `core@0.0.0 -> .\packages\core`，套件名稱不變就不必修改 `apps/extension`、`apps/website` 的相依寫法。
  E2E 放在 `tests/` 而不是 `apps/`，因為它同時驗證插件與網站，不屬於任何一個 app，也不會被部署。
- **已知限制**：搬移後各 workspace 的 `node_modules` 與建置產物（`.output`、`.wxt`、`dist`、`target`、`.features-gen`、`test-results`）要在新位置重新產生；`specs/truth/features/.verify-result.json` 記錄的是舊路徑的指令，重新執行全端點驗證後才會更新。
- **考慮過的替代方案**：只把 `e2e/` 搬到 `tests/e2e/`、其餘不動，改動最少，但根層的產品程式沒有歸類，C-PLAN-01 已要求 `apps/`、`packages/`；Nx 慣例的 `apps/extension-e2e/`，E2E 同時測插件與網站，綁在其中一個 app 旁邊不符合實際範圍，也會讓 `apps/` 底下再出現測試；後端測試拆成獨立的 Maven 模組放進 `tests/`，要另建父 POM 並讓測試模組依賴後端的產物，單人專案的效益不高，Maven 的標準位置 `src/test/` 已足以區分。
