# LinguaFlow 的 Ⓒ 前半察覺紀錄

## 第 1 輪

- 看的是：v3
- 候選來源：Ⓑ 的「留給 Ⓒ 的清單」（`ood-linguaflow-refine.md` 第 1 輪）；原文 S104、S106 明寫只有一個實例、所有分頁共用的插件顯示設定；這次沒有設計需求
- 產生：沒有衝突，不畫衝突圖

### 候選的分型

| 候選 | 型 | 看到什麼 |
|---|---|---|
| 字幕句的切法：`SubtitleTrack.splitIntoSentences` | 行為型 | 有句末標點的依標點與 1 秒間隔切，整份沒有標點的自動產生字幕依停頓切，其他一段為一句（S93、Q13） |
| 每行字數：`Language.charsPerLine` | 行為型 | 每行字數依拉丁文字、中文、日文不同（S93 文字每行字數表、Q15） |
| 顯示句的出現與消失時間：`DisplaySentence.startTime`、`endTime` | 行為型 | 有每個字的時間時依字的時間，沒有時依字幕段時間按字數比例推算（S94） |
| 請 AI 解釋的依據：`ExplanationQuery.askAi`、`AiService.explain` | 行為型 | 插件依顯示句並附上下文，網站單字庫依選的例句（S103） |
| 顯示字幕翻譯與設定改變後的更新：`BilingualSubtitle.show`、`applyDisplaySettings` | 行為型 | 關閉時只顯示原文；切換後插件字幕立即依新設定顯示（S105、S118） |
| 切換狀態時加不加例句：`VocabularyCollector.switchStatus` | 行為型 | 只有在面板把已熟練切回記憶中、且不是自動翻譯的字幕才加例句（S101） |
| 辭典的匯入：`Dictionary.import` | 行為型 | 英文與日文辭典各自匯入自己的來源（S109） |
| 分頁的空狀態：`Website.showEmptyTab` | 行為型 | 片語分頁的空狀態說明提到以拖曳選取加入片語（S108） |
| 只有一份：`PluginDisplaySettings` | 創建型 | 只有一個實例、所有分頁共用（S104、S106） |

### 察覺表

| 衝突 | Force（照句型，〈〉為目前情境） | 定位 | 分類 | 出處 |
|---|---|---|---|---|

### 衝突表

| 衝突 | 衝突點 | Problem | 解方（模式） |
|---|---|---|---|

### 沒有衝突的候選

| 候選 | 句型的哪個空格填不出來 |
|---|---|
| 字幕句的切法：`SubtitleTrack.splitIntoSentences`（Strategy） | 「且未來會持續擴充新的行為」「擴充新的〈切法〉時，不必修改既有的〈SubtitleTrack〉」：這次沒有設計需求指名字幕句的切法；起點快照的 `SubtitleTrack.merge`（S7 最多合併 4 段）被 S93 取代，是把舊的改掉，不是新舊並存，增量擴充的第 1 項不成立 |
| 每行字數：`Language.charsPerLine`（各句型的「好比」） | 「且未來會持續擴充新的行為」：S93 只給三種文字的每行字數，沒有設計需求指名文字；起點快照沒有舊做法 |
| 顯示句的出現與消失時間：`DisplaySentence.startTime`、`endTime`（Strategy） | 同上：S94 只寫兩種算法，沒有設計需求指名時間的算法；起點快照依 S7 的整句時間顯示，被 S94 取代 |
| 請 AI 解釋的依據：`ExplanationQuery.askAi`、`AiService.explain`（Strategy） | 「且未來會持續擴充新的行為」：S103 只寫插件與網站兩種依據，沒有設計需求指名請 AI 的依據；AI 供應商的抽換是既有的 C2，這次沒有多出供應商 |
| 顯示字幕翻譯與設定改變後的更新：`BilingualSubtitle.show`、`applyDisplaySettings`（Observer） | 「〈多個類別，如 A, B, C〉都需要執行一些行為來響應此事件」：S105 只有插件字幕要響應，解釋面板的機器翻譯與解釋不受影響；「擴充新的〈觀察者〉時，不必修改既有的〈Context〉」：沒有設計需求指名要增加響應 |
| 切換狀態時加不加例句：`VocabularyCollector.switchStatus`（Strategy） | 「在〈切換狀態〉中可抽換多種行為之一」：S101 只是依切換方向與字幕是否自動翻譯多一個條件，不是可抽換的做法；也沒有設計需求指名 |
| 辭典的匯入：`Dictionary.import`（Strategy） | 「在〈匯入辭典〉中可抽換多種行為之一」：S109 一次指令匯入辭典，英文與日文辭典都要匯入，不是從中選一種；只剩「擴充新的〈辭典〉時，不必修改既有的〈Context〉」一句（辭典可抽換是既有 C1 的設計需求 S86），只有一個 Force |
| 分頁的空狀態：`Website.showEmptyTab`（Strategy） | 「且未來會持續擴充新的行為」：S108 只寫片語分頁的說明，沒有設計需求指名分頁的種類 |
| 只有一份：`PluginDisplaySettings`（Singleton） | 「被創建時，需消耗十分昂貴的資源」「存在多位 Client 可能併發依賴〈PluginDisplaySettings〉而因此同時併發創建」：S104、S106 只寫只有一份、所有分頁共用，沒有寫建立成本與併發建立 |

### 預設的候選

| Q# | 候選 | 原文 | 狀態 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|

### 被擋住的候選

| 候選 | 擋住的需求問題 | 哪個空格 |
|---|---|---|
