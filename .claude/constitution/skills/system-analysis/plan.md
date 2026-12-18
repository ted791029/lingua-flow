# system-analysis › plan.md

## C-PLAN-01 -- 根目錄分出產品程式與測試，各端依乾淨架構分層

**強度：MUST**
**作用位置**：`## 專案結構 › ### 原始碼（repo 根目錄）`、`## 專案結構 › ### 原始碼（repo 根目錄） › 結構決策`
**覆寫對象**：無（增補）

原始碼樹根層的目錄只能是下表三個；根層的檔案只能是設定檔與說明文件，例如 `package.json`、`tsconfig.base.json`、`eslint.config.js`、`docker-compose.yml`、`.env.example`、`THIRD_PARTY_LICENSES.md`：

| 根層目錄 | 放什麼 |
|---|---|
| `apps/` | 各端可單獨建置與部署的程式：`apps/backend/`、`apps/extension/`、`apps/website/` |
| `packages/` | 被 `apps/` 引用、不單獨部署的共用套件：`packages/core/` |
| `tests/` | 不屬於單一端的測試：前端端點的 step definitions、測試支援程式與固定資料放在 `tests/e2e/`；測試用的工具腳本與兩端以上共用的測試資料也放在 `tests/` 底下 |

後端的測試照 Maven 慣例放在 `apps/backend/src/test/`，這是 `apps/` 底下唯一的測試目錄；`apps/` 與 `packages/` 的其他目錄不得放 step definitions、測試入口、測試支援程式與測試資料。插件測試版建置用的假 adapter 屬於插件的 `adapter/`（例如 `apps/extension/src/adapter/platform-test/`），留在插件內。

各端必須依下表分層，每個分層目錄都以註解寫出放在裡面的內容：

| 端 | 分層目錄 |
|---|---|
| 後端 | `apps/backend/src/main/java/linguaflow/` 底下，每個限界上下文（見 C-PLAN-02）分 `domain/`、`application/`、`adapter/`；跨上下文共用的值物件放 `shared/domain/`；進入點與組裝放在 `linguaflow/` 根層與 `config/` |
| 插件 | `apps/extension/src/` 底下分 `domain/`、`application/`、`adapter/`、`ui/`；`entrypoints/` 只做組裝 |
| 前端共用套件 | `packages/core/src/` 底下分 `domain/`、`application/`，不得有 `adapter/` 與 `ui/` |
| 網站 | `apps/website/src/` 底下只分 `adapter/`、`ui/`；不得有 `domain/` 與 `application/`，業務規則一律透過 `packages/core/` 的用例 |

結構決策必須寫出根層的分類：`apps/`、`packages/` 是產品程式，`tests/` 與 `apps/backend/src/test/` 是測試。結構決策還必須寫出依賴方向：`ui/`、`adapter/` → `application/` → `domain/`，插件與網站另外可依賴 `packages/core/`，`packages/core/` 不得依賴插件或網站。結構決策還必須寫出各端領域層禁止引用的框架：後端的 `domain/` 不得引用 Spring、JPA（`jakarta.persistence`）與 Jackson；插件與 `packages/core/` 的 `domain/`、`application/`，不得引用 React、WXT、`chrome`／`browser` API 與 DOM。JPA 實體只能放在後端的 `adapter/`，由 adapter 和 `domain/` 的物件互相轉換；呼叫後端 API 用的請求與回應型別只能放在前端的 `adapter/`，不得在 `domain/` 或 `packages/core/` 出現。

### Good Example

這個範例的根層只有 `apps/`、`packages/`、`tests/` 與設定檔，結構決策寫明哪些是產品程式、哪些是測試；各端照表分層，網站沒有自己的領域層，結構決策也寫出依賴方向與禁止引用的框架。讀者看根層就能分出程式與測試，task 可以依目錄排任務，架構測試也能照這段寫出檢查規則。

```markdown
package.json                     # npm workspaces：packages/core、apps/extension、apps/website、tests/e2e
eslint.config.js                 # 含前端分層的 no-restricted-imports
docker-compose.yml               # MySQL，只綁定本機

apps/
├── backend/
│   └── src/
│       ├── main/java/linguaflow/
│       │   ├── LinguaFlowApplication.java   # 進入點
│       │   ├── config/                      # 組裝：把 adapter 注入 port
│       │   ├── shared/domain/               # 跨上下文共用的值物件：語言、比對鍵
│       │   └── vocabulary/
│       │       ├── domain/                  # 單字庫項目、例句、單字庫 repository 介面
│       │       ├── application/             # 加入、修改翻譯、刪除的用例；唯讀查詢 port
│       │       └── adapter/                 # REST 控制器、JPA 實體與 repository 實作、唯讀查詢實作
│       └── test/java/linguaflow/            # 後端與資料庫端點的 step、測試入口與架構測試
├── extension/src/                           # 插件：domain/、application/、adapter/、ui/、entrypoints/
└── website/src/
    ├── adapter/                             # 呼叫後端的 API 用戶端與回應型別，實作 packages/core/ 的 port
    └── ui/                                  # 頁面與元件
packages/
└── core/src/
    ├── domain/                              # 解釋、選取內容等前端共用的領域型別
    └── application/                         # 查詢解釋的用例與它需要的 port
tests/
├── e2e/                                     # 前端端點的 step、測試支援程式與固定資料
└── test-data/                               # 兩端各寫一份的規則共用的測試資料

**結構決策**：根層的 `apps/`、`packages/` 是產品程式，`tests/` 與 `apps/backend/src/test/` 是測試。…依賴方向一律是 `ui/`、`adapter/` → `application/` → `domain/`，插件與網站另外依賴 `packages/core/`，`packages/core/` 不依賴任何一端。後端的 `domain/` 不引用 Spring、JPA 與 Jackson，JPA 實體只放在 `adapter/`，由 adapter 和領域物件互相轉換；…
```

### Bad Example

這個範例把前端測試 `e2e/` 和測試工具 `scripts/` 放在根層，和 `backend/`、`core/`、`website/` 並排，讀者分不出哪些是產品程式、哪些是測試；後端又沿用「路由 → 服務 → 資料存取」的分法，網站另外建了 `pages/` 直接呼叫 API。implement 會讓領域物件帶著 `@Entity`，網站也會各自重寫一份已經寫在 `core/` 的解釋規則。

```markdown
backend/src/main/java/linguaflow/
├── vocabulary/                  # 單字庫：路由、服務、資料存取
core/src/
website/src/
├── api/                         # 呼叫後端與錯誤轉換
└── pages/                       # 設定、單字庫、統計
e2e/                             # 前端端點的 step、測試支援程式與固定資料
scripts/                         # 把測試報告轉成 behave 的 JSON 格式

**結構決策**：後端依功能分資料夾，每個功能內再分路由 → 服務 → 資料存取。
```

## C-PLAN-02 -- 後端依四個限界上下文分模組

**強度：MUST**
**作用位置**：`## 專案結構 › ### 原始碼（repo 根目錄）`、`## 專案結構 › ### 原始碼（repo 根目錄） › 結構決策`
**覆寫對象**：無（增補）

後端的 `apps/backend/src/main/java/linguaflow/` 底下必須以限界上下文分目錄，至少包含：`settings/`（設定與語言）、`lookup/`（查詢解釋：辭典、原形、AI 解釋；機器翻譯由後端提供時也放這裡）、`vocabulary/`（單字庫）、`studytime/`（學習時間）。不得另外開出依技術分類、跨上下文的業務目錄，例如 `service/`、`repository/`、`common/`。結構決策必須列出上下文之間的每一個依賴（例如「`vocabulary` → `lookup`：加入時取原形與讀音」），並寫明沒有循環。上下文之間只能呼叫對方 `application/` 的用例或唯讀 port。

### Good Example

這個範例四個上下文各一個目錄，結構決策列出唯一的跨上下文依賴；data-plan 與 task 都能直接看出哪張表、哪個任務屬於哪個上下文。

```markdown
apps/backend/src/main/java/linguaflow/
├── settings/                    # 設定與語言
├── lookup/                      # 查詢解釋：辭典、原形、AI 解釋
├── vocabulary/                  # 單字庫
└── studytime/                   # 學習時間

**結構決策**：…上下文依賴：`vocabulary` → `lookup`（加入時以 `lookup` 的用例取得原形與日文讀音）、`vocabulary` → `settings`（取母語）、`studytime` → `settings`（取學習語言）；沒有循環。
```

### Bad Example

這個範例保留跨上下文的 `common/`，把語言歸類、比對鍵和錯誤回應都放進去，也沒有列出上下文之間的依賴；每個上下文都依賴 `common/`，日後拆分或修改其中一個上下文時，看不出會影響哪些地方。

```markdown
apps/backend/src/main/java/linguaflow/
├── common/                      # 錯誤回應、來源檢查、語言歸類、比對鍵
├── settings/
├── vocabulary/
├── lookup/
└── studytime/
```

## C-PLAN-03 -- 四種外部服務只能透過 port 使用

**強度：MUST**
**作用位置**：`## 專案結構 › ### 原始碼（repo 根目錄）`、`## 專案結構 › ### 原始碼（repo 根目錄） › 結構決策`
**覆寫對象**：無（增補）

辭典、AI 解釋、機器翻譯、日文斷詞四種外部服務，每一種都必須在使用它的那一端，於 `application/` 或 `domain/` 定義一個 port 介面，並在 `adapter/` 底下以獨立的子目錄放正式實作。抽換服務只能透過新增 adapter 的子目錄並修改組裝（後端的 `config/`、插件的 `entrypoints/`、網站的 `main.tsx`）完成，不得修改 `domain/`、`application/` 或 `packages/core/`。結構決策必須用一張表列出每一種服務的「服務 → 所在端 → port 位置 → 正式 adapter 位置」。

### Good Example

這個範例四種服務各一列，抽換其中一種時只要新增一個 adapter 子目錄並改組裝；technical-research 決定機器翻譯在哪一端後，這張表就是唯一要改的地方。

```markdown
| 服務 | 所在端 | port | 正式 adapter |
|---|---|---|---|
| 辭典 | 後端 | `lookup/domain/DictionaryPort.java` | `lookup/adapter/dictionary/jmdict/`、`lookup/adapter/dictionary/wiktionary/` |
| AI 解釋 | 後端 | `lookup/application/port/AiExplanationPort.java` | `lookup/adapter/ai/claude/` |
| 機器翻譯 | 插件 | `apps/extension/src/application/port/TranslatorPort.ts` | `apps/extension/src/adapter/translator/chrome/` |
| 日文斷詞 | 插件 | `apps/extension/src/application/port/TokenizerPort.ts` | `apps/extension/src/adapter/tokenizer/kuromoji/` |
```

### Bad Example

這個範例只寫了一個 `platform/` 收容所有正式實作，結構決策沒有列出每種服務的 port；字幕的用例直接呼叫 Chrome 的 `Translator`，日後要換翻譯服務時，用例和斷句合併的程式都要改。

```markdown
├── platform/                    # 正式版的翻譯器、時鐘與媒體取樣、服務網址
```

## C-PLAN-04 -- 寫入走領域物件，唯讀查詢可走唯讀 port，不用事件與 CQRS

**強度：MUST**
**作用位置**：`## 專案結構 › ### 原始碼（repo 根目錄）`、`## 專案結構 › ### 原始碼（repo 根目錄） › 結構決策`
**覆寫對象**：無（增補）

改變資料的操作（例如加入單字庫、修改翻譯、刪除項目、更改設定、送出學習時間），一律由 `application/` 的用例載入 `domain/` 的物件，由領域物件執行規則後，再經 repository port 存回。唯讀查詢（例如單字庫列表、學習時間統計、詞彙量）可以在 `application/` 定義唯讀 port，由 `adapter/` 直接查出畫面需要的資料，不經過領域物件。結構決策必須列出哪些查詢走唯讀 port。原始碼樹與結構決策不得出現領域事件（例如 `events/` 目錄、`ApplicationEventPublisher`、事件匯流排）、完整 CQRS（例如命令與查詢各自的匯流排或另一個讀取用資料庫）或事件溯源（例如事件儲存表、以事件重建狀態）。

### Good Example

這個範例的結構決策分開列出寫入與唯讀查詢，並寫明不用事件；task 可以照這段為唯讀查詢排較輕的任務，不必為列表建立完整的領域物件。

```markdown
**結構決策**：…寫入一律經領域物件：加入單字庫、修改翻譯、刪除項目、更改設定、送出學習時間。唯讀查詢走唯讀 port：單字庫列表（`vocabulary/application/port/VocabularyListQuery.java`）、學習時間統計（`studytime/application/port/StudyTimeStatisticsQuery.java`）、詞彙量（`vocabulary/application/port/VocabularyCountQuery.java`）。不使用領域事件、CQRS 與事件溯源。
```

### Bad Example

這個範例為了更新統計而加上領域事件，又為列表另建讀取模型；只有一個人使用的本機服務多了事件發布、處理與讀取模型同步三處要維護，單字庫加入後統計也可能來不及更新。

```markdown
├── vocabulary/
│   ├── events/                  # VocabularyAdded、TranslationChanged 事件
│   └── readmodel/               # 單字庫列表的讀取模型，由事件更新
```

## C-PLAN-05 -- 必須列出模組與概念由哪一端實作

**強度：MUST**
**作用位置**：`## 專案結構 › ### 原始碼（repo 根目錄）`、`## 專案結構 › ### 原始碼（repo 根目錄） › 結構決策`
**覆寫對象**：system-analysis 的「專案結構規劃規範」Rule 4

`specs/truth/domain/` 的類別設計不分端，由哪一端實作只在 plan.md 決定。`specs/truth/domain/` 有架構設定檔時，結構決策必須有下列兩張表；沒有架構設定檔時不寫：

1. **模組對照**：架構設定檔的每個模組一列，欄位為「模組 → 端 → 目錄 → 理由」。端只能是後端、插件、`packages/core/`、網站，一個模組可以寫多個端；每個端都要寫出原始碼樹中存在的目錄，目錄依 C-PLAN-01～C-PLAN-03 的分層。理由寫出選這些端的依據（需求編號、research.md 的 R 編號或 techstack.md）。
2. **跨端概念**：主圖的一個類別，它的資料或規則要寫在兩個以上的端時，必須在這張表有一列；只在一個端的類別不列。欄位為「概念 → 後端 → 插件 → `packages/core/` → 網站 → 共同規則的測試資料」：
   - 概念欄寫主圖的類別名稱。
   - 各端的格子寫出那一端要有的資料與規則；那一端直接使用 `packages/core/` 的類別時寫「經由 `packages/core/`」，沒有時寫「—」。網站的格子不得寫規則（見 C-PLAN-01）。
   - 同一條規則在兩個以上的端各寫一份時，各端的格子都以「規則：」列出它，最後一欄寫出各端共用的同一份測試資料的路徑，路徑必須在原始碼樹中；沒有這種規則時寫「—」。

### Good Example

這個範例的辭典只在後端，一列就寫完；單字庫的 `VocabularyEntry` 在三端各有不同的內容，跨端概念寫出插件只需要哪些資料，以及哪一條規則兩端各有一份、以哪一份測試資料驗證。task 可以依表把任務排進各端的目錄，主圖上仍只有一個 `VocabularyEntry`。

```markdown
**結構決策**：…

| 模組 | 端 | 目錄 | 理由 |
|---|---|---|---|
| L0A 設定與語言 | 後端、插件、`packages/core/` | `settings/domain/`、`shared/domain/`；`apps/extension/src/domain/`；`packages/core/src/domain/` | 設定保存在後端；插件在服務無法連線時仍要比對語言（FR-058） |
| L0C 單字庫 | 後端、插件、網站 | `vocabulary/domain/`；`apps/extension/src/domain/`；`apps/website/src/adapter/` | 單字庫保存在後端；插件要以最近一次取得的內容標色（FR-058）；網站只顯示列表（FR-039） |
| P1 辭典插件 | 後端 | `lookup/adapter/dictionary/` | 辭典資料放在本機資料庫，由後端查詢（R-05） |

| 概念 | 後端 | 插件 | `packages/core/` | 網站 | 共同規則的測試資料 |
|---|---|---|---|---|---|
| `Language` | 語言標籤；規則：地區不同視為同一種語言 | 經由 `packages/core/` | 語言標籤；規則：地區不同視為同一種語言 | 經由 `packages/core/` | `tests/test-data/language.json`（R-04） |
| `VocabularyEntry` | 全部資料與規則；規則：語言相同且文字不分大小寫相同為同一筆 | 文字、語言、狀態、是不是片語；規則：語言相同且文字不分大小寫相同為同一筆 | — | 列表顯示用的欄位 | `tests/test-data/same-entry.json`（R-04） |
```

### Bad Example

這個範例只寫了「單字庫 → 後端」，沒有寫出插件也要有一份單字與同一筆的比對規則；標色與加入單字的任務會各自決定插件端要有哪些資料，兩端的比對規則也沒有共用的測試資料，後端把 Apple 與 apple 視為同一筆時，插件可能不標色。

```markdown
**結構決策**：…模組對照：L0A → `settings/domain/`、L0C → `vocabulary/domain/`、P1 → `lookup/adapter/dictionary/`。
```
