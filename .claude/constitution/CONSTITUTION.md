# 專案憲法

**版本**：2.0.0 ｜ **最後修訂**：2026-12-18

本憲法只約束 SDD 流程中各 skill 的產出物內容與格式，不改變流程本身。

- `skills/<產出 skill>/<產出物>.md` 約束該 skill 的一份產出物；檔案不存在代表該產出物沿用 skill 內建規範。
- 任何寫入該產出物的 skill 都受同一份憲法檔約束，例如 clarify-over-specs 寫回 spec.md 時也遵循 `skills/specify/spec.md`。
- `shared/` 的共通條款不會自動生效，只有被產出物檔的「引用共通條款」列出時才約束該產出物。
- 覆寫內建 Rule 的條款必須在「覆寫對象」寫明被覆寫的 Rule。

## 目錄

| 產出物 | 憲法檔 | 條款 | 引用共通條款 |
| --- | --- | --- | --- |
| specs/truth/techstack.md | [skills/technical-research/techstack.md](skills/technical-research/techstack.md) | C-TR-01、C-TR-02 | — |
| domain/需求.md | [skills/domain-design/需求.md](skills/domain-design/需求.md) | C-DREQ-01 | — |
| specs/truth/domain/ | [skills/domain-design/domain.md](skills/domain-design/domain.md) | C-DOM-01 | — |
| plan.md | [skills/system-analysis/plan.md](skills/system-analysis/plan.md) | C-PLAN-01、C-PLAN-02、C-PLAN-03、C-PLAN-04、C-PLAN-05 | — |
| tasks.md | [skills/task/tasks.md](skills/task/tasks.md) | C-TASK-01 | — |

## 共通條款

| 條款 | 檔案 |
| --- | --- |

## 修訂紀錄

| 版本 | 日期 | 異動條款 | 起因需求 |
| --- | --- | --- | --- |
| 1.0.0 | 2026-12-05 | 新增 C-TR-01、C-TR-02、C-DREQ-01、C-DOM-01、C-PLAN-01、C-PLAN-02、C-PLAN-03、C-PLAN-04、C-TASK-01 | 三端都要套乾淨架構，DDD 套在後端、插件與前端共用的 core/，網站透過 core/ 使用；領域層完全不依賴 Spring、JPA、React、WXT、chrome API；辭典、AI 解釋、機器翻譯、日文斷詞四種外部服務都要能抽換；寫入走領域、唯讀查詢可走唯讀 port，不用領域事件、CQRS 與事件溯源。嚴格版要靠架構測試在程式層面擋下，domain 的模組也要能對到各端的目錄。 |
| 1.1.0 | 2026-12-17 | 新增 C-PLAN-05；修改 C-DOM-01 | 哪些給前端、哪些給後端不是 OOAD 要考慮的，應由 system-analysis 決定。C-DOM-01 的「每個模組只由一端實作」把下一步的工作提前塞進 OOAD，為了分端，類別圖從 59 個類別變成 72 個，`VocabularyEntry` 這類概念要另外畫一個插件端的類別。 |
| 2.0.0 | 2026-12-18 | 修改 C-PLAN-01、C-PLAN-02、C-PLAN-03、C-PLAN-05、C-TR-01、C-TR-02、C-TASK-01 | 「我分不出來那些是程式碼，哪些是測試」：根目錄的 `e2e/` 和 `backend/`、`core/`、`extension/`、`website/` 並排，看起來像另一個產品，測試工具也放在根目錄的 `scripts/`。根目錄要分成可部署的程式、共用套件與測試三類。 |
