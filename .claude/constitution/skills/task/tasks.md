# task › tasks.md

## C-TASK-01 -- Foundational 必須建立架構測試

**強度：MUST**
**作用位置**：`## Phase 2：Foundational`
**覆寫對象**：task 的「基礎任務規範」Rule 2、task 的「基礎任務規範」Rule 3

專案還沒有架構測試，或這個 plan 在 plan.md 新增了限界上下文、分層目錄、外部服務的 port 或 workspace，而既有的架構測試沒有涵蓋時，Foundational 必須有建立或更新架構測試的任務。這些任務用 techstack.md 依 C-TR-02 列出的工具，描述依「基礎任務規範」Rule 4 寫出完整路徑與執行指令，並逐條寫出下列檢查規則：

1. 依賴方向：`adapter/`、`ui/` → `application/` → `domain/`，反方向的引用都失敗。
2. 後端的 `domain/` 不得引用 `org.springframework`、`jakarta.persistence` 與 `com.fasterxml.jackson`。
3. `apps/extension`、`packages/core` 的 `domain/`、`application/`，不得引用 `react`、`wxt`、`chrome`／`browser` 全域物件與 DOM 型別。
4. `packages/core` 不得引用 `apps/extension` 與 `apps/website`；`apps/website` 不得有 `domain/`、`application/` 目錄。
5. 後端的限界上下文之間只能經由對方的 `application/` 互相引用，而且沒有循環。

架構測試的任務只建立這些檢查，不得撰寫任何業務程式；測試要在 Foundational 結束時就能執行，並在空的分層目錄上通過。已有的架構測試已涵蓋這個 plan 的所有目錄時，不列任務，在 Foundational 寫一句說明。

### Good Example

這個範例各端一個架構測試任務，逐條寫出檢查規則與執行指令；之後任何綠燈任務把 `@Entity` 加到領域物件上，後端測試都會失敗。

```markdown
## Phase 2：Foundational

- [ ] T006 建立 `apps/backend/src/test/java/linguaflow/architecture/LayerRulesTest.java`：以 ArchUnit 檢查（1）`..adapter..` → `..application..` → `..domain..` 的依賴方向；（2）`..domain..` 不引用 `org.springframework..`、`jakarta.persistence..`、`com.fasterxml.jackson..`；（5）`settings`、`lookup`、`vocabulary`、`studytime` 之間只經 `..application..` 引用且沒有循環；以 `mvn -f apps/backend/pom.xml test -Dtest=LayerRulesTest` 執行並在空目錄上通過
  - 📎 必讀：`plan.md › 專案結構 › 原始碼（repo 根目錄）` — 分層目錄與上下文以此為準
- [ ] T007 在 `eslint.config.js` 加入架構規則（`no-restricted-imports`、`no-restricted-globals`），並在根目錄 `package.json` 加上 script `arch`：檢查（1）`apps/extension/src/{adapter,ui}` → `application` → `domain`；（3）`apps/extension/src/{domain,application}` 與 `packages/core/src` 不引用 `react`、`wxt`、`chrome`；（4）`packages/core/src` 不引用 `apps/extension/`、`apps/website/`，`apps/website/src` 沒有 `domain/`、`application/`；以 `npm run arch` 執行並在空目錄上通過
  - 📎 必讀：`plan.md › 專案結構 › 原始碼（repo 根目錄）` — 分層目錄與 core 的位置以此為準
```

### Bad Example

這個範例的 Foundational 只有進入點與遷移骨架，沒有架構測試；嚴格版的分層只寫在 plan.md，implement 在綠燈中為了方便讓領域物件直接帶 `@Entity`、讓 `packages/core/` 引用 React，沒有任何測試會失敗。

```markdown
## Phase 2：Foundational

- [ ] T006 實作 `apps/backend/src/main/java/linguaflow/LinguaFlowApplication.java` 與 `apps/backend/src/main/resources/application.yml`
- [ ] T007 建立 `apps/backend/src/main/resources/db/migration/V1__init.sql` 的遷移骨架
```
