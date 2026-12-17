# domain-design › specs/truth/domain/

## C-DOM-01 -- Level 0 依限界上下文分開，外部服務、YouTube 與畫面類別不得留在 Level 0

**強度：MUST**
**作用位置**：`ood-*-architecture.json › modules[*].id`、`ood-*-architecture.json › modules[*].title`、`ood-*-architecture.json › modules[*].classes`
**覆寫對象**：無（增補）

架構設定檔必須符合以下要求：

- C-DREQ-01-7 點名的每一個部分，各自是一個 Level 0 核心概念模組，模組的 `title` 寫出部分的名稱；不得把整個系統放在同一個 Level 0。
- 辭典、AI 解釋、機器翻譯、日文斷詞，每一種外部服務的具體類別都放在各自的 Level 1 插件模組，模組的 `title` 寫出它對應的 C-DREQ-01 設計需求句編號。Level 0 只能放這些服務的抽象（業務規則呼叫的介面或抽象類別），不得放它們的具體類別。
- 讀取 YouTube 播放器、字幕與音軌的類別，不得放在 Level 0。
- 只負責呈現與操作的畫面類別（例如滑鼠、解釋面板、網站、頁面、區塊），放在 Level 3 應用模組，不得放在 Level 0。

核對時，每一個 Level 0 模組的 `classes` 中，每一個類別，都必須是業務概念、資料、規則或上述抽象；不是時，回到 domain-design 的 Phase 3 重新分模組。

### Good Example

這個範例的 Level 0 依部分分開，查詢解釋的核心只留 `Dictionary` 抽象，辭典的具體類別在 P1，畫面類別在 Level 3；抽換辭典或改變面板的呈現時，只會動到 P1 或 A1，L0B 的規則不用改。

```json
{
 "id": "L0B",
 "title": "Level 0 核心概念模組：查詢解釋（C-DREQ-01-7）",
 "classes": ["Selection", "Dictionary", "DictionaryExplanation", "BaseForm", "AiExplanation"]
},
{
 "id": "P1",
 "title": "Level 1 辭典插件（C-DREQ-01-1：可抽換）",
 "classes": ["JmdictDictionary", "WiktionaryDictionary"]
},
{
 "id": "A1",
 "title": "Level 3 插件畫面（C-DREQ-01-6：呈現方式會變）",
 "classes": ["Mouse", "ExplanationPanel"]
}
```

### Bad Example

這個範例把所有類別都放在 Level 0，`AiService`、`JapaneseTokenizer` 這類具體服務和 `Mouse`、`VocabularyPage` 這類畫面類別混在核心模組；看不出單字庫、查詢解釋這些部分的界線，抽換 AI 供應商或改變頁面的操作方式都會動到核心模組。

```json
{
 "id": "L0",
 "title": "Level 0 核心概念模組：LinguaFlow",
 "classes": ["User", "Dictionary", "AiService", "JapaneseTokenizer", "MachineTranslation", "Mouse", "ExplanationPanel", "VocabularyPage", "VocabularyEntry"]
}
```
