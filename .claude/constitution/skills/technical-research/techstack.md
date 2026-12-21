# technical-research › specs/truth/techstack.md

## C-TR-01 -- 前端共用套件必須是獨立的 packages/core workspace

**強度：MUST**
**作用位置**：`## 套件安裝清單`、`## 執行環境` 的「前端套件管理」列
**覆寫對象**：無（增補）

`## 套件安裝清單` 必須有 `packages/core` workspace 的列，「前端套件管理」列的 npm workspaces 必須包含 `packages/core`。`packages/core` 的 `dependencies` 不得列出 React、WXT、`@types/chrome` 或任何框架與瀏覽器 API 的套件；`apps/extension` 與 `apps/website` 以 workspace 相依的方式使用套件名稱為 `core` 的 `packages/core`。

### Good Example

這個範例的 `packages/core` 沒有任何框架相依，只以 TypeScript 編譯；插件與網站以套件名稱 `core` 相依它，npm 會連到本機的 workspace，兩端都能共用其中的領域型別與用例，不會把 React 或 chrome API 帶進共用的業務規則。

```markdown
| `packages/core` | dependencies | — |
| `apps/extension` | dependencies | `core@*`、`react@^19.3.1`、`react-dom@^19.3.1`、`@sglkc/kuromoji@^1.1.0` |
| `apps/website` | dependencies | `core@*`、`react@^19.3.1`、`react-dom@^19.3.1`、`react-router@^8.5.3` |
```

### Bad Example

這個範例沒有 `packages/core` workspace，解釋檢視的規則只能分別寫在插件與網站；兩邊的「請 AI 解釋」行為會各自演變，同一條驗收標準要實作兩次。

```markdown
| `apps/extension` | dependencies | `react@^19.3.1`、`react-dom@^19.3.1`、`@sglkc/kuromoji@^1.1.0` |
| `apps/website` | dependencies | `react@^19.3.1`、`react-dom@^19.3.1`、`react-router@^8.5.3` |
```

## C-TR-02 -- 必須列出架構測試工具

**強度：MUST**
**作用位置**：`## 測試`、`## 套件安裝清單`
**覆寫對象**：technical-research 的「技術決策規範」Rule 6

`## 測試` 必須有「架構測試」的列：一列是檢查後端分層與框架引用的 Java 工具（例如 ArchUnit），一列是檢查 `apps/extension`、`apps/website`、`packages/core` 分層與套件引用的 TypeScript 工具（例如 dependency-cruiser，或 ESLint 的引用限制規則）。兩個工具的套件與版本都必須出現在 `## 套件安裝清單` 對應 workspace 的測試或開發相依中，讓 task 能依 C-TASK-01 排出架構測試任務。架構測試不對應任何端點資料夾，但仍必須列出；只服務架構測試的套件也可以引入。除了架構測試，其他不對應端點資料夾的測試層仍不得規劃。

### Good Example

這個範例的兩個架構測試工具都有研究紀錄與安裝位置；task 在 Setup 安裝、在 Foundational 撰寫規則，不必自行挑選工具。

```markdown
| 後端架構測試 | `com.tngtech.archunit:archunit` | 套件 | 1.5.1 | 20261125-220826/R-20 |
| 前端架構測試 | `eslint` 的 `no-restricted-imports` 與 `no-restricted-globals` | 套件 | ^10.15.0 | 20261125-220826/R-18、20261125-220826/R-20 |

| `apps/backend` | test | …、`com.tngtech.archunit:archunit@1.5.1` |
| `.` | devDependencies | `typescript@~6.0.3`、`eslint@^10.15.0`、… |
```

### Bad Example

這個範例只列了 BDD 測試工具，沒有架構測試；task 不能加入清單以外的套件，架構測試任務排不出來，領域層引用 Spring 或 React 時沒有任何檢查會失敗。

```markdown
| 後端驗收測試 | `io.cucumber:cucumber-java` | 套件 | 7.15.0 | 20261125-220826/R-15 |
| 前端驗收測試 | `playwright-bdd` | 套件 | ^9.2.1 | 20261125-220826/R-15 |
```
