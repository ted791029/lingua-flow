# LinguaFlow — OOA 分析紀錄

- 需求來源：[需求.md](需求.md)
- 分析方法：物件導向分析：詳細思路圖
- 重跑 1（2026-12-19）：S93、S97、S100、S108、S109，並新增 S125–S129；送回原因：Q13–Q15、Q17 已回答，需求改寫與新增 FR-004、FR-063、FR-027、邊界-16、邊界-17（使用者）
- 重跑 2（2026-12-19）：新增 S130；送回原因：需求新增 FR-064 首頁的總學習時數（使用者）

## 閱讀說明

- 標註：`〔詞〕類別P1` 是點，`⟨片語⟩關聯L1` 是線，編號對到本句的點表、線表；`〔詞〕✗` 是捨棄；沒有標記的是前面已經抽過的。
- 路徑：節點編號接答案，全形括號是依據；只有要判斷的地方才寫依據。
- 增量圖只畫本句新增的元素，**黃底**是本句新開的類別；線上的 `[S#-L#]` 對到產生它的句子。
- 基數 `A 1 → B 0..*`：每個 B 對應 1 個 A，每個 A 對應 0..* 個 B；`→` 單向、`—` 雙向。

| 節點 | 問什麼 |
|---|---|
| 1.1 | 具備特定意義的詞彙？ |
| 1.2 | 是可實際存在的實體？ |
| 1.3 | 不是抽象的分類名詞？（否：存在且唯一 → 物件） |
| 1.4 | 開新屬性 |
| 1.5 | 區分職責、行為、侷限 |
| 2.1 | 關係的時機：需求定義，或從行為發現 |
| 2.2 | 關係在行為之外仍存在？ |
| 2.3 | IS-A 或 HAS-A |
| 2.3.1 | 部分能獨立存在於整體之外？ |
| 2.3.2 | 擁有者有控制權？ |
| 2.4 | 基數與導覽方向 |
| 2.5 | 升級成關聯類別？ |

**略過的段落**（不是本系統的需求）

- 第 3 行：需求檔記下的模式
- 第 46 行：使用者確認沒有設計需求的紀錄

---

## 一、需求檔：20261218-234241-usage-feedback

### S93

> 「FR-001：開關為開啟且 YouTube 顯示字幕時，插件**必須**把目前的字幕重新切成字幕句，再切成顯示句，以顯示句為單位顯示原文，**不得**一次顯示多個字幕句。字幕句的切法：字幕有句末標點時依 20261125-220826/FR-007 的句末標點切開，包含一段字幕中間的句末標點，一句可跨越多段；縮寫（例如 Mr.、Dr.、e.g.）與數字中的小數點**不得**視為句末；相鄰兩段間隔超過 1 秒時也視為句子結束。整份字幕沒有句末標點時，自動產生的字幕**必須**在說話停頓 0.5 秒以上處切開，其他字幕以一段為一句。一個字幕句超過兩行（中文與韓文每行 16 字、日文每行 13 字、英文與其他語言每行 42 字）或在畫面上超過 7 秒時，**必須**在標點後、連接詞或介系詞前切成多條顯示句，每條最多兩行、最多 7 秒；找不到這些位置時，**必須**在最接近上限的兩個詞之間切開；否則一個字幕句就是一條顯示句。取代 20261125-220826/FR-007 的「每句最多合併 4 段」與「以整句顯示原文」。」

**① 標註原文**

開關為開啟且 YouTube 顯示字幕時，插件必須把目前的字幕〔重新切成字幕句〕行為P1，〔再切成〕行為P2〔顯示句〕類別P3，〔以顯示句為單位顯示〕侷限P5〔原文〕屬性P4，〔不得一次顯示多個字幕句〕侷限P5。字幕句的切法：〔字幕有句末標點時依 20261125-220826/FR-007 的句末標點切開，包含一段字幕中間的句末標點〕侷限P6，⟨一句可跨越多段⟩關聯L2；〔縮寫（例如 Mr.、Dr.、e.g.）與數字中的小數點不得視為句末〕侷限P7；〔相鄰兩段間隔超過 1 秒時也視為句子結束〕侷限P8。〔整份字幕沒有句末標點時，自動產生的字幕必須在說話停頓 0.5 秒以上處切開，其他字幕以一段為一句〕侷限P9 侷限P15。〔一個字幕句超過兩行〕侷限P10（〔中文與韓文每行 16 字〕屬性值P13 屬性值P17、〔日文每行 13 字〕屬性值P14、〔英文與其他語言每行 42 字〕屬性P11 屬性值P12 屬性值P18）〔或在畫面上超過 7 秒時，必須在標點後、連接詞或介系詞前切成多條顯示句，每條最多兩行、最多 7 秒〕侷限P10；〔找不到這些位置時，必須在最接近上限的兩個詞之間切開〕侷限P16；⟨否則一個字幕句就是一條顯示句⟩關聯L1。取代 20261125-220826/FR-007 的「每句最多合併 4 段」與「以整句顯示原文」。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `SubtitleTrack.splitIntoSentences(): SubtitleSentence[*]`（取代 20261125-220826/FR-007 的每句最多合併 4 段） |
| P2 | 1.5 行為 | `SubtitleSentence.splitIntoDisplaySentences(): DisplaySentence[*]` |
| P3 | 1.2 是（(b) 每條顯示句各自有要顯示的原文，各自最多兩行、最多 7 秒） → 1.3 是（一個字幕句可切成多條顯示句） → 開新類別 | 類別 `DisplaySentence` |
| P4 | 1.2 否 → 1.4 開新屬性 | `DisplaySentence.original: string` |
| P5 | 1.5 侷限 | `BilingualSubtitle.show` 的限制：以顯示句為單位顯示原文，一次不得顯示多個字幕句（取代 20261125-220826/FR-007 的「以整句顯示原文」） |
| P6 | 1.5 侷限 | `SubtitleTrack.splitIntoSentences` 的限制：字幕有句末標點時依 20261125-220826/FR-007 的句末標點切開，包含一段字幕中間的句末標點 |
| P7 | 1.5 侷限 | `SubtitleTrack.splitIntoSentences` 的限制：縮寫（例如 Mr.、Dr.、e.g.）與數字中的小數點不視為句末 |
| P8 | 1.5 侷限 | `SubtitleTrack.splitIntoSentences` 的限制：相鄰兩段字幕間隔超過 1 秒時也視為句子結束 |
| P9 | 1.5 侷限 | `SubtitleTrack.splitIntoSentences` 的限制：整份字幕沒有句末標點時，自動產生的字幕依說話的停頓切開，其他字幕以一段為一句 |
| 待確認 | P9 | Q13（預設），見待確認清單 |
| P10 | 1.5 侷限 | `SubtitleSentence.splitIntoDisplaySentences` 的限制：字幕句超過兩行（每行字數依文字每行字數表）或在畫面上超過 7 秒時，在標點後、連接詞或介系詞前切成多條，每條最多兩行、最多 7 秒；否則整個字幕句就是一條顯示句 |
| 待確認 | P10 | Q14（預設），見待確認清單 |
| P11 | 1.2 否 → 1.4 開新屬性（推論前提：語言用哪一種文字由語言本身決定，建立語言時給定，之後不變） | `Language.script: Script`；`Script` 宣告為列舉，值記在文字每行字數表 |
| 待確認 | P11 | Q15（預設），見待確認清單 |
| P12 | 1.2 否 → 1.4 屬性值（推論前提：拉丁文字的「字」指字元） | 文字每行字數表 +1 列 LATIN（每行 42 字，例如英文） |
| P13 | 1.2 否 → 1.4 屬性值 | 文字每行字數表 +1 列 CHINESE（每行 16 字） |
| P14 | 1.2 否 → 1.4 屬性值 | 文字每行字數表 +1 列 JAPANESE（每行 13 字） |
| P15 | 1.5 侷限 | 〔重跑 1：Q13 已回答〕`SubtitleTrack.splitIntoSentences` 的限制：自動產生的字幕在說話停頓 0.5 秒以上處切開（補充 P9） |
| P16 | 1.5 侷限 | 〔重跑 1：Q14 已回答〕`SubtitleSentence.splitIntoDisplaySentences` 的限制：找不到標點、連接詞或介系詞可切時，在最接近上限的兩個詞之間切開 |
| P17 | 1.2 否 → 1.4 屬性值 | 〔重跑 1：Q15 已回答〕文字每行字數表 +1 列 KOREAN（每行 16 字） |
| P18 | 1.2 否 → 1.4 屬性值 | 〔重跑 1：Q15 已回答〕文字每行字數表 +1 列 OTHER（英文與其他所有語言，每行 42 字；取代 P12 的 LATIN，每個語言都有一種文字） |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | SubtitleSentence — DisplaySentence | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（原文沒說顯示句離開字幕句就不存在） → 2.3.2 否（原文沒說操作顯示句要經過字幕句） → 2.4（每個字幕句至少一條顯示句，否則一個字幕句就是一條顯示句；每條顯示句屬於 1 個字幕句；字幕句切成顯示句後要知道它的各條；顯示句要知道所屬字幕句的依據尚未出現） → 2.5 否 | SubtitleSentence 1 → DisplaySentence 1..* |
| L2 | SubtitleSentence — CaptionSegment | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（字幕段來自 YouTube，不靠字幕句存在） → 2.3.2 否（原文沒說操作字幕段要經過字幕句） → 2.4（一句可跨越多段，不再限 4 段；一段字幕中間有句末標點時，這段分屬前後兩個以上的字幕句；字幕句要知道它來自哪些段；原文沒有字幕段要知道字幕句的地方；取代 20261125-220826 的 S7-L3「每句 1..4 段」） → 2.5 否 | SubtitleSentence 1..* → CaptionSegment 1..* |

**④ 本句增量圖**

```mermaid
classDiagram
  class SubtitleTrack {
    +splitIntoSentences() SubtitleSentence[*]
  }
  class SubtitleSentence {
    +splitIntoDisplaySentences() DisplaySentence[*]
  }
  class DisplaySentence {
    original: string
  }
  class Script
  <<enumeration>> Script
  class Language {
    script: Script
  }
  class CaptionSegment
  SubtitleSentence "1" --> "1..*" DisplaySentence : [S93-L1]
  SubtitleSentence "1..*" --> "1..*" CaptionSegment : [S93-L2]
  style DisplaySentence fill:#ffe08a,stroke:#b38600,color:#000
```

### S94

> 「FR-026：每條顯示句**必須**在它第一個字說出時出現，在最後一個字說完或下一條出現時消失。字幕有每個字的時間時（例如自動產生的字幕）依字的時間；沒有時依所在字幕段的時間，按字數比例推算。」

**① 標註原文**

每條顯示句必須〔在它第一個字說出時出現〕屬性P3 侷限P6，〔在最後一個字說完或下一條出現時消失〕屬性P4 侷限P6。⟨字幕有〔每個字的時間〕類別P1 屬性P2⟩關聯L1 時（例如自動產生的字幕）⟨〔依字的時間〕侷限P5⟩關聯L2；沒有時⟨〔依所在字幕段的時間，按字數比例推算〕侷限P5⟩關聯L3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(b) 每個字各自記錄說出與說完的時間） → 1.3 是（字幕中的每個字各有一筆） → 開新類別 | 類別 `WordTiming` |
| P2 | 1.2 否 → 1.4 開新屬性 | `WordTiming.startTime: number`、`WordTiming.endTime: number` |
| P3 | 1.2 否 → 1.4 開新屬性（衍生） | `DisplaySentence.startTime(): number` |
| P4 | 1.2 否 → 1.4 開新屬性（衍生） | `DisplaySentence.endTime(): number` |
| P5 | 1.5 侷限 | `DisplaySentence.startTime`、`DisplaySentence.endTime` 的算法：字幕有每個字的時間時，取第一個字說出與最後一個字說完的時間；沒有時依所在字幕段的時間，按字數比例推算 |
| P6 | 1.5 侷限 | `BilingualSubtitle.show` 的限制：每條顯示句在 `DisplaySentence.startTime` 出現，在 `DisplaySentence.endTime` 或下一條顯示句出現時消失 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | SubtitleTrack — WordTiming | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（原文沒說字的時間離開字幕就不存在） → 2.3.2 否（原文沒說操作字的時間要經過字幕） → 2.4（每份字幕有 0 到多筆字的時間，例如自動產生的字幕才有；每筆字的時間屬於 1 份字幕；字幕要知道自己有沒有每個字的時間；原文沒有字的時間要知道字幕的地方） → 2.5 否 | SubtitleTrack 1 → WordTiming * |
| L2 | DisplaySentence — WordTiming | 關聯 | 2.1 從行為（出現與消失） → 2.2 是（每次顯示這條都要依它的字的時間出現與消失） → 2.3 HAS-A → 2.3.1 是（原文沒說字的時間離開顯示句就不存在） → 2.3.2 否（原文沒說操作字的時間要經過顯示句） → 2.4（原文沒說每條顯示句有幾筆字的時間、每個字在幾條顯示句；顯示句要找到第一個字與最後一個字的時間；原文沒有字的時間要知道顯示句的地方） → 2.5 否 | DisplaySentence * → WordTiming * |
| L3 | DisplaySentence — CaptionSegment | 關聯 | 2.1 從行為（出現與消失） → 2.2 是（字幕沒有每個字的時間時，每次顯示都要依所在字幕段的時間推算） → 2.3 HAS-A → 2.3.1 是（原文沒說字幕段離開顯示句就不存在） → 2.3.2 否（原文沒說操作字幕段要經過顯示句） → 2.4（每條顯示句至少在 1 段字幕中；原文沒說每段字幕有幾條顯示句；顯示句要找到所在字幕段的時間；原文沒有字幕段要知道顯示句的地方） → 2.5 否 | DisplaySentence * → CaptionSegment 1..* |

**④ 本句增量圖**

```mermaid
classDiagram
  class WordTiming {
    startTime: number
    endTime: number
  }
  class DisplaySentence {
    +startTime() number
    +endTime() number
  }
  class SubtitleTrack
  class CaptionSegment
  SubtitleTrack "1" --> "*" WordTiming : [S94-L1]
  DisplaySentence "*" --> "*" WordTiming : [S94-L2]
  DisplaySentence "*" --> "1..*" CaptionSegment : [S94-L3]
  style WordTiming fill:#ffe08a,stroke:#b38600,color:#000
```

### S95

> 「FR-002：插件**必須**以字幕句為單位翻譯；從一個字幕句的第一條顯示句出現到最後一條結束，翻譯列**必須**持續顯示這句的翻譯，同一句的各條之間翻譯**不得**改變或消失；下一句開始時**必須**換成下一句的翻譯。翻譯尚未準備好、無法翻譯或翻譯失敗時依 20261125-220826/FR-009、20261125-220826/FR-010。」

**① 標註原文**

插件必須〔以字幕句為單位翻譯〕侷限P1；⟨從一個字幕句的第一條顯示句出現到最後一條結束⟩關聯L1，〔翻譯列必須持續顯示這句的翻譯，同一句的各條之間翻譯不得改變或消失〕侷限P2；〔下一句開始時必須換成下一句的翻譯〕侷限P3。翻譯尚未準備好、無法翻譯或翻譯失敗時依 20261125-220826/FR-009、20261125-220826/FR-010。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `SubtitleSentence.attachTranslation` 的限制：翻譯以整個字幕句為單位，同一句的各條顯示句共用這份翻譯 |
| P2 | 1.5 侷限 | `BilingualSubtitle.show` 的限制：從字幕句的第一條顯示句出現到最後一條結束，翻譯列持續顯示這句的翻譯，同一句的各條之間翻譯不改變也不消失 |
| P3 | 1.5 侷限 | `BilingualSubtitle.show` 的限制：下一個字幕句開始時換成下一句的翻譯 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | SubtitleSentence — DisplaySentence | 關聯 | 2.4（補充 S93-L1；顯示句出現時要找到所屬字幕句的翻譯，顯示句也要知道字幕句） | SubtitleSentence 1 — DisplaySentence 1..* |

**④ 本句增量圖**

```mermaid
classDiagram
  class SubtitleSentence
  class DisplaySentence
  SubtitleSentence "1" -- "1..*" DisplaySentence : [S93-L1、S95-L1]
```

### S96

> 「FR-003：使用者**必須**能在插件字幕原文上按住滑鼠左鍵，從一個詞拖曳到同一條顯示句的另一個詞後放開，把兩者之間（含兩端）相連的詞選為片語並開啟解釋面板；由左往右或由右往左拖曳都**必須**可以；按下與放開在同一個詞時視為點選該詞。這是 20261125-220826/FR-018「選取相連的單字作為片語」的操作方式。」

**① 標註原文**

使用者必須能在插件字幕原文上按住滑鼠左鍵，〔從一個詞拖曳到〕行為P1 ⟨〔同一條顯示句的另一個詞〕侷限P2⟩關聯L1 後放開，⟨〔把兩者之間（含兩端）相連的詞選為片語並開啟解釋面板〕行為P1⟩依賴L2；〔由左往右或由右往左拖曳都必須可以〕侷限P3；〔按下與放開在同一個詞時視為點選該詞〕侷限P4。這是 20261125-220826/FR-018「選取相連的單字作為片語」的操作方式。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `ExplanationView.selectPhrase(from: Word, to: Word)`：把兩個詞之間（含兩端）相連的詞選為片語並開啟解釋面板 |
| P2 | 1.5 侷限 | `ExplanationView.selectPhrase` 的限制：兩個詞必須在同一條顯示句 |
| 待確認 | P2 | Q16（預設），見待確認清單 |
| P3 | 1.5 侷限 | `ExplanationView.selectPhrase` 的限制：由左往右或由右往左拖曳都可以，起點的詞在終點的詞之前或之後皆可 |
| P4 | 1.5 侷限 | `ExplanationView.selectPhrase` 的限制：起點與終點是同一個詞時視為點選該詞，選取單字 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | DisplaySentence — Word | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（原文沒說詞離開顯示句就不存在） → 2.3.2 否（原文沒說操作詞要經過顯示句） → 2.4（原文沒說每條顯示句有幾個詞、每個詞在幾條顯示句；選取片語時要知道兩個詞是不是在同一條顯示句、之間有哪些相連的詞，顯示句要知道它的詞；原文沒有詞要知道顯示句的地方） → 2.5 否 | DisplaySentence * → Word * |
| L2 | ExplanationView — Word | 依賴 | 2.1 從行為（拖曳選取片語） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class ExplanationView {
    +selectPhrase(from: Word, to: Word)
  }
  class DisplaySentence
  class Word
  DisplaySentence "*" --> "*" Word : [S96-L1]
  ExplanationView ..> Word : 拖曳選取片語 [S96-L2]
```

### S97

> 「FR-006：滑鼠同時離開選取的內容（單字，或片語的所有詞）與解釋面板持續 0.3 秒時，插件**必須**自動關閉解釋面板；0.3 秒內回到選取的內容或面板時**不得**關閉；停在另一個詞上時依 FR-063 改為該詞，不關閉。關閉按鈕**必須**保留。取代 20261125-220826/FR-018 的「直到使用者關閉」與 20261125-220826/FR-025 的「面板不得因滑鼠移開而關閉」。」

**① 標註原文**

⟨〔滑鼠同時離開選取的內容（單字，或片語的所有詞）與解釋面板〕行為P4⟩依賴L1〔持續 0.3 秒時〕侷限P2，插件必須〔自動關閉解釋面板〕行為P1；〔0.3 秒內回到選取的內容或面板時不得關閉〕侷限P3；〔停在另一個詞上時依 FR-063 改為該詞，不關閉〕侷限P6。〔關閉按鈕必須保留〕侷限P5。取代 20261125-220826/FR-018 的「直到使用者關閉」與 20261125-220826/FR-025 的「面板不得因滑鼠移開而關閉」。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `ExplanationView.autoClose()` |
| P2 | 1.5 侷限 | `ExplanationView.autoClose` 的限制：滑鼠同時離開選取的內容（單字，或片語的所有詞）與解釋面板持續 0.3 秒時執行（取代 20261125-220826/FR-018 的「直到使用者關閉」與 20261125-220826/FR-025 的「面板不得因滑鼠移開而關閉」） |
| P3 | 1.5 侷限 | `ExplanationView.autoClose` 的限制：0.3 秒內滑鼠回到選取的內容或面板時不執行 |
| P4 | 1.5 行為（ExplanationView.autoClose 的互動） | `PluginUi.isPointerOnSelectionOrPanel(selection: Selection): bool` |
| P5 | 1.5 侷限 | `ExplanationView.close` 的限制：有自動關閉後仍保留關閉按鈕，使用者可隨時執行 |
| P6 | 1.5 侷限 | 〔重跑 1：需求改寫〕`ExplanationView.autoClose` 的限制：計時結束時滑鼠停在另一個詞上，依 FR-063 停留的規則改為該詞，不關閉 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | ExplanationView — PluginUi | 依賴 | 2.1 從行為（自動關閉） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class ExplanationView {
    +autoClose()
  }
  class PluginUi {
    +isPointerOnSelectionOrPanel(selection: Selection) bool
  }
  ExplanationView ..> PluginUi : 自動關閉 [S97-L1]
```

### S98

> 「FR-007：面板自動關閉時，等待中的 AI 解釋結果**必須**捨棄；已送出的加入或切換狀態**必須**照常完成並更新單字庫與標色。」

**① 標註原文**

面板自動關閉時，〔等待中的 AI 解釋結果必須捨棄〕侷限P1；已送出的〔加入〕侷限P2 或〔切換狀態〕侷限P3〔必須照常完成並更新單字庫與標色〕侷限P2 侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `ExplanationView.askAi` 的限制：解釋面板自動關閉時，等待中的 AI 解釋結果捨棄，不顯示 |
| P2 | 1.5 侷限 | `VocabularyCollector.add` 的限制：解釋面板自動關閉時，已送出的加入照常完成並更新單字庫與標色 |
| P3 | 1.5 侷限 | `VocabularyCollector.switchStatus` 的限制：解釋面板自動關閉時，已送出的切換狀態照常完成並更新單字庫與標色 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S99

> 「FR-008：面板自動關閉後，影片的繼續與暫停**必須**依 20261125-220826/FR-025 關閉面板時的規則：滑鼠不在插件字幕上且影片由插件暫停時繼續播放，滑鼠仍在字幕上時維持暫停。」

**① 標註原文**

面板自動關閉後，⟨影片的繼續與暫停必須依 20261125-220826/FR-025 關閉面板時的規則⟩依賴L1：〔滑鼠不在插件字幕上且影片由插件暫停時繼續播放〕侷限P1，〔滑鼠仍在字幕上時維持暫停〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限（引用 20261125-220826/FR-025：滑鼠不在插件字幕上且影片由插件暫停時繼續播放） | `HoverPause.panelClosed` 的限制：解釋面板自動關閉後也執行，滑鼠不在插件字幕上且影片由插件暫停時繼續播放 |
| P2 | 1.5 侷限（引用 20261125-220826/FR-025：滑鼠仍在字幕上時維持暫停） | `HoverPause.panelClosed` 的限制：解釋面板自動關閉後，滑鼠仍在插件字幕上時維持暫停 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | ExplanationView — HoverPause | 依賴 | 2.1 從行為（自動關閉） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class ExplanationView
  class HoverPause
  ExplanationView ..> HoverPause : 自動關閉 [S99-L1]
```

### S100

> 「FR-009：解釋面板的加入區**必須**只提供「記憶中」「已熟練」兩個按鈕。選取的內容不在單字庫時，按下其中一個**必須**以該狀態加入，並把這次的顯示句（FR-011）存為例句，不論加入的狀態，其餘規則依 20261125-220826/FR-028～20261125-220826/FR-030；已在單字庫時，目前狀態的按鈕**必須**標示為目前的狀態且不能按，按另一個**必須**切換為該狀態。按下加入時內容其實已在單字庫的，**不得**重複加入，也**不得**更改狀態與例句，面板與標色**必須**改為顯示實際的狀態。面板**不得**提供「再次加入」。取代 20261125-220826/FR-034 的「分別提供切換狀態與再次加入」。」

**① 標註原文**

解釋面板的〔加入區必須只提供「記憶中」「已熟練」兩個按鈕〕侷限P1。選取的內容不在單字庫時，按下其中一個必須以該狀態加入，並⟨〔把這次的顯示句（FR-011）存為例句，不論加入的狀態〕侷限P2⟩關聯L1，其餘規則依 20261125-220826/FR-028～20261125-220826/FR-030；已在單字庫時，〔目前狀態的按鈕必須標示為目前的狀態且不能按〕侷限P3，〔按另一個必須切換為該狀態〕侷限P4。〔按下加入時內容其實已在單字庫的，不得重複加入，也不得更改狀態與例句，面板與標色必須改為顯示實際的狀態〕侷限P6 侷限P7。〔面板不得提供「再次加入」〕侷限P5。取代 20261125-220826/FR-034 的「分別提供切換狀態與再次加入」。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `VocabularyCollector.offer` 的限制：加入區只提供「記憶中」「已熟練」兩個按鈕 |
| P2 | 1.5 侷限 | `VocabularyCollector.add` 的限制：不論加入的狀態，都把這次選取所在的顯示句存為例句（`VocabularyEntry.addExample`），其餘規則依 20261125-220826/FR-028～20261125-220826/FR-030 |
| P3 | 1.5 侷限 | `VocabularyCollector.offer` 的限制：選取的內容已在單字庫時，目前狀態的按鈕標示為目前的狀態且不能按 |
| P4 | 1.5 侷限 | `VocabularyCollector.switchStatus` 的限制：只能切換為目前狀態以外的另一個狀態 |
| P5 | 1.5 侷限 | `VocabularyCollector.offer` 的限制：面板不提供「再次加入」（取代 20261125-220826/FR-034 的「分別提供切換狀態與再次加入」） |
| P6 | 1.5 侷限 | 〔重跑 1：需求改寫〕`VocabularyBook.add` 的限制：內容其實已在單字庫時不重複加入，也不更改狀態與例句 |
| P7 | 1.5 侷限 | 〔重跑 1：需求改寫〕`VocabularyCollector.add` 的限制：內容其實已在單字庫時，面板與標色改為顯示它實際的狀態 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Selection — DisplaySentence | 關聯 | 2.1 從行為（加入） → 2.2 是（選取之後按下加入時，仍要取得這次的顯示句存為例句） → 2.3 HAS-A → 2.3.1 是（原文沒說顯示句隨選取消失） → 2.3.2 否（原文沒說操作顯示句要經過選取） → 2.4（每個選取在 1 條顯示句，S96 只能在同一條顯示句內選取；原文沒說每條顯示句被選取幾次；選取要知道這次的顯示句；原文沒有顯示句要知道選取的地方） → 2.5 否 | Selection * → DisplaySentence 1 |

**④ 本句增量圖**

```mermaid
classDiagram
  class Selection
  class DisplaySentence
  Selection "*" --> "1" DisplaySentence : [S100-L1]
```

### S101

> 「FR-010：已在單字庫的內容，只有在插件的解釋面板把「已熟練」切換為「記憶中」時，系統才**必須**把這次的顯示句（FR-011）存為例句，規則依 20261125-220826/FR-032 的不重複與 20261125-220826/FR-033 的最多 3 句；「記憶中」切換為「已熟練」、在網站切換狀態，以及 YouTube 自動翻譯的字幕上的切換，都**不得**增加例句。切換時翻譯**必須**維持原本的內容。取代 20261125-220826/FR-032 的「加入已存在的單字或片語時，更新狀態並多存一句例句」。」

**① 標註原文**

已在單字庫的內容，只有〔在插件的解釋面板把「已熟練」切換為「記憶中」時，系統才必須把這次的顯示句（FR-011）存為例句，規則依 20261125-220826/FR-032 的不重複與 20261125-220826/FR-033 的最多 3 句〕侷限P1；〔「記憶中」切換為「已熟練」〕侷限P2、〔在網站切換狀態〕侷限P4，以及〔YouTube 自動翻譯的字幕上的切換〕侷限P3，都不得增加例句。〔切換時翻譯必須維持原本的內容〕侷限P5。取代 20261125-220826/FR-032 的「加入已存在的單字或片語時，更新狀態並多存一句例句」。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `VocabularyCollector.switchStatus` 的限制：在插件的解釋面板從「已熟練」切換為「記憶中」時，把這次選取所在的顯示句存為例句（`VocabularyEntry.addExample`），依 20261125-220826/FR-032 不重複、20261125-220826/FR-033 最多 3 句（取代 20261125-220826/FR-032 的「加入已存在的單字或片語時，更新狀態並多存一句例句」） |
| P2 | 1.5 侷限 | `VocabularyCollector.switchStatus` 的限制：從「記憶中」切換為「已熟練」時不增加例句 |
| P3 | 1.5 侷限 | `VocabularyCollector.switchStatus` 的限制：在 YouTube 自動翻譯的字幕上切換時不增加例句 |
| P4 | 1.5 侷限 | `VocabularyEntry.switchStatus` 的限制：本身不增加例句，在網站切換狀態時不增加例句 |
| P5 | 1.5 侷限 | `VocabularyEntry.switchStatus` 的限制：切換時翻譯維持原本的內容 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S102

> 「FR-011：系統**必須**以選取內容所在的顯示句（FR-001）作為解釋面板顯示的原句與存進單字庫的例句。取代 20261125-220826/FR-018 的「所在的原句」與 20261125-220826/FR-030 的「把原句的原文存為例句」。」

**① 標註原文**

FR-011：系統必須以⟨選取內容所在的顯示句⟩關聯L1（FR-001）作為〔解釋面板顯示的原句〕侷限P1與〔存進單字庫的例句〕侷限P2。取代…。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `ExplanationView.lookUp` 的限制：解釋面板顯示的原句是選取內容所在的顯示句（取代所在的原句） |
| P2 | 1.5 侷限 | `VocabularyEntry.addExample` 的限制：存進單字庫的例句是選取內容所在的顯示句的原文（取代原句的原文） |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Selection — DisplaySentence | 關聯 | 2.4（補充 S100-L1；選取要知道所在的顯示句，也用來顯示解釋面板的原句） | Selection * → DisplaySentence 1 |

**④ 本句增量圖**

```mermaid
classDiagram
  class Selection
  class DisplaySentence
  Selection "*" --> "1" DisplaySentence : [S100-L1、S102-L1]
```

### S103

> 「FR-012：請 AI 解釋時，系統**必須**以顯示句為解釋的依據，並附上它所屬的字幕句與前後各一個字幕句作為上下文；解釋面板顯示的原句仍是顯示句。取代 20261125-220826/FR-020 的「請 AI 依原句以母語解釋」。網站單字庫的 AI 解釋仍依使用者選的一句例句（20261125-220826/FR-044）。」

**① 標註原文**

FR-012：⟨〔請 AI 解釋時，系統必須以顯示句為解釋的依據〕侷限P2⟩關聯L1，並附上⟨它所屬的字幕句⟩關聯L2與⟨前後各一個字幕句⟩關聯L3作為⟨〔上下文〕類別P1⟩依賴L4；解釋面板顯示的原句仍是顯示句。取代…。〔網站單字庫的 AI 解釋仍依使用者選的一句例句〕侷限P3（20261125-220826/FR-044）。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(b) 每次請 AI 解釋各自附上不同的所屬字幕句與前後字幕句） → 1.3 是（每次請 AI 解釋各有一份） → 開新類別 | 類別 `ExplanationContext`（AI 解釋的上下文） |
| P2 | 1.5 侷限 | `ExplanationQuery.askAi` 的限制：以選取內容所在的顯示句為解釋的依據，並附上 `ExplanationContext`（所屬的字幕句與前後各一個字幕句）；取代依原句以母語解釋 |
| P3 | 1.5 侷限 | `ExplanationQuery.askAi` 的限制：從網站單字庫請 AI 解釋時，仍依使用者選的一句例句 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | ExplanationContext — DisplaySentence | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（顯示句不靠上下文存在） → 2.3.2 否（原文沒有說操作顯示句要經過上下文） → 2.4（每份上下文以 1 條顯示句為依據；原文沒有說每條顯示句有幾份上下文；上下文要知道依據的顯示句；原文沒有顯示句要找到上下文的地方） → 2.5 否 | ExplanationContext * → DisplaySentence 1 |
| L2 | ExplanationContext — SubtitleSentence（所屬） | 關聯（衍生） | 2.1 需求定義 → 2.3 HAS-A（衍生：可由 L1 與顯示句所屬字幕句的線推得，不另畫） | — |
| L3 | ExplanationContext — SubtitleSentence（前後） | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（字幕句不靠上下文存在） → 2.3.2 否（原文沒有說操作字幕句要經過上下文） → 2.4（原文沒有說每個字幕句是幾份上下文的前後句；上下文要知道前後句；原文沒有字幕句要找到上下文的地方；每份上下文有前後各一個字幕句，推論前提：第一句沒有前一句、最後一句沒有後一句） → 2.5 否 | ExplanationContext * → SubtitleSentence（前後）0..2 |
| L4 | ExplanationQuery — ExplanationContext | 依賴 | 2.1 從行為（請 AI 解釋） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class ExplanationContext
  class DisplaySentence
  class SubtitleSentence
  class ExplanationQuery
  ExplanationContext "*" --> "1" DisplaySentence : [S103-L1]
  ExplanationContext "*" --> "0..2" SubtitleSentence : 前後 [S103-L3]
  ExplanationQuery ..> ExplanationContext : 請 AI 解釋 [S103-L4]
  style ExplanationContext fill:#ffe08a,stroke:#b38600,color:#000
```

### S104

> 「FR-013：插件**必須**在控制列的開關旁提供設定按鈕，按下時開啟設定面板；設定面板**必須**提供「顯示字幕翻譯」，使用者從未操作過時為開啟；按 Esc 或點設定面板以外的地方**必須**關閉設定面板。」

**① 標註原文**

FR-013：插件必須在〔控制列的開關旁提供設定按鈕〕行為P1 侷限P2，〔按下時開啟設定面板〕行為P3 侷限P4；⟨設定面板必須提供〔「顯示字幕翻譯」〕類別P5 屬性P6 行為P7⟩依賴L1，〔使用者從未操作過時為開啟〕侷限P8；〔按 Esc 或點設定面板以外的地方必須關閉設定面板〕行為P9 侷限P10。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `PluginUi.showSettingsButton()`（設定按鈕是插件畫面的元件，不另開類別） |
| P2 | 1.5 侷限 | `PluginUi.showSettingsButton` 的限制：設定按鈕在控制列的開關旁 |
| P3 | 1.5 行為 | `PluginUi.showSettingsPanel(showTranslation: bool)`（設定面板是插件畫面的元件，不另開類別） |
| P4 | 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：按下設定按鈕時開啟 |
| P5 | 1.2 是（(b) 記錄「顯示字幕翻譯」是否開啟，使用者可以打開或關閉） → 1.3 否，存在且唯一（插件只有一份顯示設定） → 開新物件 → 尚未分類 → 開新類別 | 類別 `PluginDisplaySettings`（只有一個實例） |
| P6 | 1.2 否 → 1.4 開新屬性 | `PluginDisplaySettings.showTranslation: bool` |
| P7 | 1.5 行為 | `PluginDisplaySettings.setShowTranslation(showTranslation: bool)` |
| P8 | 1.5 侷限 | `PluginDisplaySettings.showTranslation` 在使用者從未操作過時為開啟 |
| P9 | 1.5 行為 | `PluginUi.closeSettingsPanel()` |
| P10 | 1.5 侷限 | `PluginUi.closeSettingsPanel` 的限制：按 Esc 或點設定面板以外的地方時執行 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | PluginUi — PluginDisplaySettings | 依賴 | 2.1 從行為（打開或關閉顯示字幕翻譯） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginUi {
    +showSettingsButton()
    +showSettingsPanel(showTranslation: bool)
    +closeSettingsPanel()
  }
  class PluginDisplaySettings {
    showTranslation: bool
    +setShowTranslation(showTranslation: bool)
  }
  PluginUi ..> PluginDisplaySettings : 打開或關閉顯示字幕翻譯 [S104-L1]
  style PluginDisplaySettings fill:#ffe08a,stroke:#b38600,color:#000
```

### S105

> 「FR-014：「顯示字幕翻譯」為關閉時，插件字幕**必須**只顯示原文，**不得**顯示翻譯與翻譯相關的提示（20261125-220826/FR-009、20261125-220826/FR-010 的提示）；切換**必須**立即生效。解釋面板的機器翻譯與解釋**不得**受影響。」

**① 標註原文**

FR-014：⟨〔「顯示字幕翻譯」為關閉時，插件字幕必須只顯示原文，不得顯示翻譯與翻譯相關的提示〕侷限P1⟩依賴L1（20261125-220826/FR-009、20261125-220826/FR-010 的提示）；〔切換必須立即生效〕侷限P2。〔解釋面板的機器翻譯與解釋不得受影響〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `BilingualSubtitle.show` 的限制：`PluginDisplaySettings.showTranslation` 為關閉時只顯示原文，不顯示翻譯與翻譯相關的提示（翻譯尚未準備好、無法翻譯、翻譯失敗的提示） |
| P2 | 1.5 侷限 | `PluginDisplaySettings.setShowTranslation` 的限制：切換後插件字幕立即依新的設定顯示 |
| P3 | 1.5 侷限 | `ExplanationView` 的機器翻譯與解釋不受 `PluginDisplaySettings.showTranslation` 影響 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | BilingualSubtitle — PluginDisplaySettings | 依賴 | 2.1 從行為（顯示字幕） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class BilingualSubtitle
  class PluginDisplaySettings
  BilingualSubtitle ..> PluginDisplaySettings : 顯示字幕 [S105-L1]
```

### S106

> 「FR-015：系統**必須**記住「顯示字幕翻譯」，換影片、開新分頁與重新開啟瀏覽器後維持不變，所有分頁共用同一個狀態；這個設定只在插件，**不得**出現在網站。」

**① 標註原文**

FR-015：〔系統必須記住「顯示字幕翻譯」〕行為P1，〔換影片、開新分頁與重新開啟瀏覽器後維持不變〕侷限P2，〔所有分頁共用同一個狀態〕侷限P3；〔這個設定只在插件，不得出現在網站〕侷限P4。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `PluginDisplaySettings.remember()` |
| P2 | 1.5 侷限 | `PluginDisplaySettings.remember` 的限制：記住的「顯示字幕翻譯」在換影片、開新分頁與重新開啟瀏覽器後維持不變 |
| P3 | 1.5 侷限 | `PluginDisplaySettings` 由所有瀏覽器分頁共用同一個狀態 |
| P4 | 1.5 侷限 | `PluginDisplaySettings` 只存在插件，網站不提供這個設定 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginDisplaySettings {
    +remember()
  }
```

### S107

> 「FR-019：單字庫頁**必須**以「單字」「片語」兩個分頁切換，一次只顯示一個分頁的列表，打開時預設為「單字」；每個分頁各自分頁列出（每頁 50 筆），顯示總筆數與目前頁次，切換分頁時各自保留頁次。取代 20261125-220826/FR-062 的「分成兩個區塊」。」

**① 標註原文**

FR-019：〔單字庫頁必須以「單字」「片語」兩個分頁切換〕行為P1，〔一次只顯示一個分頁的列表〕侷限P2，〔打開時預設為「單字」〕侷限P3；每個分頁各自分頁列出（每頁 50 筆），顯示總筆數與目前頁次，〔切換分頁時各自保留頁次〕侷限P4。取代…。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `Website.showTab(entryType: EntryType)`（分頁是單字庫頁的元件，不另開類別；取代分成兩個區塊） |
| P2 | 1.5 侷限 | `Website.showTab` 的限制：一次只顯示一個分頁的列表 |
| P3 | 1.5 侷限 | `Website.showTab` 的限制：打開單字庫頁時預設顯示「單字」分頁 |
| P4 | 1.5 侷限 | `Website.showTab` 的限制：切換分頁時，兩個分頁各自保留目前頁次 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class Website {
    +showTab(entryType: EntryType)
  }
```

### S108

> 「FR-020：篩選與搜尋**必須**同時套用到兩個分頁，切換分頁時保留條件；條件改變時兩個分頁都**必須**回到第 1 頁；每個分頁的標籤**必須**顯示符合目前條件的筆數。分頁內沒有內容時依 20261125-220826/FR-045 顯示空狀態，「片語」分頁的說明**必須**提到以拖曳選取加入片語；篩選或搜尋沒有結果時，「單字」分頁依 20261125-220826/FR-045，「片語」分頁**必須**改為顯示「沒有符合的片語」。取代 20261125-220826/FR-045 在「片語」分頁的文字。」

**① 標註原文**

FR-020：〔篩選與搜尋必須同時套用到兩個分頁，切換分頁時保留條件〕侷限P1；〔條件改變時兩個分頁都必須回到第 1 頁〕侷限P2；〔每個分頁的標籤必須顯示符合目前條件的筆數〕行為P3 侷限P4。〔分頁內沒有內容時依 20261125-220826/FR-045 顯示空狀態〕行為P5，〔「片語」分頁的說明必須提到以拖曳選取加入片語〕侷限P6；〔篩選或搜尋沒有結果時，「單字」分頁依 20261125-220826/FR-045，「片語」分頁必須改為顯示「沒有符合的片語」〕侷限P7。取代 20261125-220826/FR-045 在「片語」分頁的文字。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `Website.showTab` 的限制：篩選與搜尋條件同時套用到兩個分頁，切換分頁時保留條件 |
| P2 | 1.5 侷限 | `VocabularyBook.listEntries` 的限制：篩選或搜尋條件改變時，兩個分頁都回到第 1 頁 |
| P3 | 1.5 行為 | `Website.showTabCounts(wordCount: int, phraseCount: int)`（分頁標籤是單字庫頁的元件，不另開類別） |
| P4 | 1.5 侷限 | `Website.showTabCounts` 的限制：兩個數字都是符合目前篩選與搜尋條件的筆數 |
| P5 | 1.5 行為 | `Website.showEmptyTab(entryType: EntryType)` |
| P6 | 1.5 侷限 | `Website.showEmptyTab` 的限制：「片語」分頁的空狀態說明提到以拖曳選取加入片語 |
| P7 | 1.5 侷限（引用 20261125-220826/FR-045：篩選或搜尋沒有結果時顯示「沒有符合的單字」） | 〔重跑 1：需求改寫〕`Website.showEmptyTab` 的限制：篩選或搜尋沒有結果時，「單字」分頁顯示「沒有符合的單字」，「片語」分頁顯示「沒有符合的片語」 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class Website {
    +showTabCounts(wordCount: int, phraseCount: int)
    +showEmptyTab(entryType: EntryType)
  }
```

### S109

> 「FR-024：辭典的匯入**必須**由使用者手動執行一次指令；啟動時**不得**自動匯入。再次執行匯入時，**必須**以新的內容整批取代同一種語言原本的內容。尚未匯入辭典時，查詢**必須**比照沒有可用的辭典（20261125-220826/FR-021）。」

**① 標註原文**

FR-024：〔辭典的匯入〕行為P1〔必須由使用者手動執行一次指令；啟動時不得自動匯入〕侷限P2。〔再次執行匯入時，必須以新的內容整批取代同一種語言原本的內容〕侷限P5。〔尚未匯入辭典時〕屬性P3，〔查詢必須比照沒有可用的辭典〕侷限P4（20261125-220826/FR-021）。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `Dictionary.import()` |
| P2 | 1.5 侷限 | `Dictionary.import` 的限制：只在使用者手動執行指令時執行，LinguaFlow 服務啟動時不自動執行 |
| 待確認 | P1、P2 | Q17（預設），見待確認清單 |
| P3 | 1.2 否 → 1.4 開新屬性（衍生） | `Dictionary.isImported(): bool` |
| P4 | 1.5 侷限 | `Dictionary.isAvailable` 的限制：`Dictionary.isImported` 為否時，比照沒有可用的辭典 |
| P5 | 1.5 侷限 | 〔重跑 1：Q17 已回答〕`Dictionary.import` 的限制：再次執行時以新的內容整批取代同一種語言原本的內容 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class Dictionary {
    +import()
    +isImported() bool
  }
```

### S110

> 「邊界-1：一個字幕句只有一條顯示句時：原文與翻譯同時出現、同時消失。」

無新增（S95 已規定翻譯列從字幕句的第一條顯示句出現顯示到最後一條結束；只有一條時就是與原文同時出現、同時消失）。

### S111

> 「邊界-2：同一個字幕句的兩條顯示句之間有空檔時：空檔期間不顯示原文，翻譯列維持這句的翻譯。」

無新增（顯示句的出現與消失時機在 S94 抽出，空檔期間沒有顯示句即不顯示原文；翻譯列在同一句各條之間不得改變或消失在 S95 抽出）。

### S112

> 「邊界-3：一個 YouTube 字幕段含兩句以上時：拆成各自的顯示句；一句橫跨兩段時：合成一條顯示句（超過兩行或 7 秒時依 FR-001 再切）。」

無新增（一段字幕中間的句末標點切開、一句可跨越多段，以及超過兩行或 7 秒再切成多條顯示句，都在 S93 抽出）。

### S113

> 「邊界-5：使用者手動播放後拖曳、拖曳中換到下一條顯示句時：取消這次的選取，不開啟解釋面板。」

**① 標註原文**

邊界-5：〔使用者手動播放後拖曳、拖曳中換到下一條顯示句時：取消這次的選取，不開啟解釋面板〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `ExplanationView.lookUp` 的限制：使用者手動播放後拖曳選取，拖曳途中字幕換到下一條顯示句時，取消這次的選取，不開啟解釋面板 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S114

> 「邊界-6：片語橫跨兩條顯示句時：無法一次選取；已在單字庫的片語出現在兩條顯示句上時，兩條各自標示屬於它的部分。」

**① 標註原文**

邊界-6：片語橫跨兩條顯示句時：無法一次選取；〔已在單字庫的片語出現在兩條顯示句上時，兩條各自標示屬於它的部分〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `VocabularyMarker.highlight` 的限制：已在單字庫的片語橫跨兩條顯示句時，兩條各自標示屬於它的部分 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S115

> 「邊界-7：縮寫與小數點（Mr.、Dr.、e.g.、3.5）出現時：不視為句末。」

無新增（縮寫與數字中的小數點不得視為句末在 S93 抽出）。

### S116

> 「邊界-10：解釋面板自動關閉時正在送出加入或切換：照常完成並更新標色；失敗時不再顯示失敗訊息，單字庫與標色維持操作前的內容。」

**① 標註原文**

邊界-10：解釋面板自動關閉時正在送出加入或切換：照常完成並更新標色；〔失敗時不再顯示失敗訊息，單字庫與標色維持操作前的內容〕侷限P1 侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `VocabularyCollector.add` 的限制：解釋面板已自動關閉後才失敗時，不顯示失敗訊息，單字庫與標色維持操作前的內容 |
| P2 | 1.5 侷限 | `VocabularyCollector.switchStatus` 的限制：解釋面板已自動關閉後才失敗時，不顯示失敗訊息，單字庫與標色維持操作前的內容 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S117

> 「邊界-11：「顯示字幕翻譯」關閉且字幕語言與母語相同時：只顯示原文，與開啟時相同。」

無新增（「顯示字幕翻譯」關閉時只顯示原文在 S105 抽出；字幕語言與母語相同時只顯示原文是既有的規則）。

### S118

> 「邊界-12：插件開關關閉時：設定按鈕仍可使用，設定在開關開啟後才影響字幕。」

**① 標註原文**

邊界-12：插件開關關閉時：〔設定按鈕仍可使用〕侷限P1 侷限P2，〔設定在開關開啟後才影響字幕〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：插件開關關閉時仍可開啟 |
| P2 | 1.5 侷限 | `PluginDisplaySettings.setShowTranslation` 的限制：插件開關關閉時仍可執行 |
| P3 | 1.5 侷限 | `BilingualSubtitle.show` 的限制：插件開關關閉時改變的 `PluginDisplaySettings.showTranslation`，在開關開啟後才套用到字幕 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S119

> 「邊界-15：服務啟動中、資料庫還沒準備好時：插件與網站比照服務無法連線。」

**① 標註原文**

邊界-15：〔服務啟動中、資料庫還沒準備好時：插件與網站比照服務無法連線〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `ServiceStatus.isReachable` 的限制：LinguaFlow 服務啟動中、資料庫還沒準備好時，視為服務無法連線 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S120

> 「關鍵實體-字幕段：YouTube 字幕中的一段。主要屬性：原文、開始與結束時間、每個字的時間（自動產生的字幕才有）、語言、來源類型（人工、自動產生、自動翻譯）。只作為切句的來源，不直接顯示。」

**① 標註原文**

關鍵實體-字幕段：YouTube 字幕中的一段。主要屬性：原文、開始與結束時間、〔每個字的時間（自動產生的字幕才有）〕侷限P1、⟨語言⟩關聯L1、〔來源類型〕屬性P2（人工、自動產生、自動翻譯）。〔只作為切句的來源，不直接顯示〕職責P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `CaptionSegment` 只有來源類型為自動產生的字幕才有每個字的時間 |
| P2 | 1.2 否 → 1.4 開新屬性（衍生；推論前提：同一份字幕的每一段來源類型都與整份字幕相同） | `CaptionSegment.sourceType(): CaptionSourceType`（由所屬字幕的來源類型推得） |
| P3 | 1.5 職責 | `CaptionSegment` 的職責：作為切成字幕句的來源，不直接顯示 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | CaptionSegment — Language | 關聯（衍生） | 2.1 需求定義 → 2.3 HAS-A（衍生：可由既有的 SubtitleTrack — Language 與 SubtitleTrack — CaptionSegment 推得，不另畫；推論前提：同一份字幕的每一段語言相同） | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class CaptionSegment {
    +sourceType() CaptionSourceType
  }
```

### S121

> 「關鍵實體-字幕句：由字幕段依 FR-001 重新切出的一個完整句子。主要屬性：原文、翻譯、起訖時間。翻譯的單位，也是 AI 解釋的上下文。」

**① 標註原文**

關鍵實體-字幕句：由字幕段依 FR-001 重新切出的一個完整句子。主要屬性：原文、翻譯、起訖時間。〔翻譯的單位，也是 AI 解釋的上下文〕職責P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 職責 | `SubtitleSentence` 的職責：翻譯的單位，也是 AI 解釋的上下文 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S122

> 「關鍵實體-顯示句：字幕句依長度與時間上限切成的顯示單位，最多兩行、最多 7 秒；短的字幕句本身就是一條顯示句（FR-001）。主要屬性：原文、出現與消失的時間、所屬的字幕句。解釋面板顯示的原句與存進單字庫的例句。」

**① 標註原文**

關鍵實體-顯示句：〔字幕句依長度與時間上限切成的顯示單位〕職責P1，最多兩行、最多 7 秒；短的字幕句本身就是一條顯示句（FR-001）。主要屬性：原文、出現與消失的時間、所屬的字幕句。解釋面板顯示的原句與存進單字庫的例句。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 職責 | `DisplaySentence` 的職責：字幕的顯示單位，也是解釋面板顯示的原句與存進單字庫的例句的來源 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S123

> 「關鍵實體-例句：單字庫項目的來源句，內容改為顯示句。主要屬性：原文、加入時間。每個單字庫項目最多 3 句。」

無新增（例句的原文、加入時間與每個單字庫項目最多 3 句是既有的元素；內容改為顯示句在 S102 抽出）。

### S124

> 「關鍵實體-插件顯示設定：「顯示字幕翻譯」是否開啟，所有分頁共用，只存在插件。」

無新增（「顯示字幕翻譯」是否開啟在 S104 抽出；所有分頁共用與只存在插件在 S106 抽出）。

### S125

> 「FR-004：拖曳過程中，插件**必須**即時以選取中的底色標示目前涵蓋的詞；放開前**不得**開啟解釋面板，滑鼠在詞上停留（FR-063）也**不得**開啟；拖到字幕框外放開時，**必須**以拖曳中最後經過的詞為終點。」

**① 標註原文**

⟨拖曳過程中，〔插件必須即時以選取中的底色標示目前涵蓋的詞〕行為P1⟩依賴L1；〔放開前不得開啟解釋面板〕侷限P2，〔滑鼠在詞上停留（FR-063）也不得開啟〕侷限P3；〔拖到字幕框外放開時，必須以拖曳中最後經過的詞為終點〕侷限P4。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | 〔重跑 1：需求新增〕`PluginUi.showDragSelection(displaySentence: DisplaySentence, from: Word, to: Word)`：即時以選取中的底色標示拖曳目前涵蓋的詞 |
| P2 | 1.5 侷限 | 〔重跑 1：需求新增〕`ExplanationView.selectPhrase` 的限制：放開滑鼠左鍵時才執行，放開前不開啟解釋面板 |
| P3 | 1.5 侷限 | 〔重跑 1：需求新增〕`ExplanationView.pointerMoved` 的限制：按住滑鼠左鍵期間不計時，不因停留開啟解釋面板 |
| P4 | 1.5 侷限 | 〔重跑 1：需求新增〕`PluginUi.showDragSelection` 的限制：拖到字幕框外放開時，以拖曳中最後經過的詞為終點 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | PluginUi — DisplaySentence | 依賴 | 〔重跑 1：需求新增〕2.1 從行為（標示拖曳中涵蓋的詞） → 2.2 否 | — |

**④ 本句增量圖**

重跑 1：

```mermaid
classDiagram
  class PluginUi {
    +showDragSelection(displaySentence: DisplaySentence, from: Word, to: Word)
  }
  class DisplaySentence
  PluginUi ..> DisplaySentence : 標示拖曳中涵蓋的詞 [S125-L1]
```

### S126

> 「FR-063：滑鼠停在插件字幕原文的一個詞上 0.3 秒時，插件**必須**以該詞為選取內容開啟解釋面板；不到 0.3 秒就離開時**不得**開啟。點選單字**必須**立即開啟，不必等待。面板開啟時停在選取內容以外的另一個詞上 0.3 秒，**必須**改以該詞為對象，原本等待中的 AI 解釋結果**必須**捨棄。按住滑鼠左鍵期間，以及滑鼠仍在目前選取的內容上時，停留**不得**改變選取的內容；面板關閉後滑鼠還沒離開該詞時，**不得**再次開啟。停留**不得**自動請 AI 解釋。補充 20261125-220826/FR-018 的點選單字。」

**① 標註原文**

〔滑鼠停在插件字幕原文的⟨一個詞⟩關聯L1 上 0.3 秒時，插件必須以該詞為選取內容開啟解釋面板；不到 0.3 秒就離開時不得開啟〕行為P1 行為P2。〔點選單字必須立即開啟，不必等待〕侷限P3。〔面板開啟時停在選取內容以外的另一個詞上 0.3 秒，必須改以該詞為對象〕侷限P4，〔原本等待中的 AI 解釋結果必須捨棄〕侷限P5。〔按住滑鼠左鍵期間，以及滑鼠仍在目前選取的內容上時，停留不得改變選取的內容〕侷限P6；〔面板關閉後滑鼠還沒離開該詞時，不得再次開啟〕侷限P7。〔停留不得自動請 AI 解釋〕侷限P8。補充 20261125-220826/FR-018 的點選單字。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | 〔重跑 1：需求新增〕`ExplanationView.pointerMoved(displaySentence: DisplaySentence, word: Word, leftButtonDown: bool)`：滑鼠移到一個詞上時開始計時 0.3 秒，離開時取消 |
| P2 | 1.5 行為（ExplanationView.pointerMoved 的互動） | 〔重跑 1：需求新增〕`ExplanationView.openDwelledWord(displaySentence: DisplaySentence, word: Word)`：停滿 0.3 秒時以該詞為選取內容開啟解釋面板 |
| P3 | 1.5 侷限 | 〔重跑 1：需求新增〕`ExplanationView.lookUp` 的限制：點選單字時立即開啟，不必等待 0.3 秒 |
| P4 | 1.5 侷限 | 〔重跑 1：需求新增〕`ExplanationView.openDwelledWord` 的限制：面板已開啟時改以該詞為對象 |
| P5 | 1.5 侷限 | 〔重跑 1：需求新增〕`ExplanationView.askAi` 的限制：改以另一個詞為對象時，原本等待中的 AI 解釋結果捨棄，不顯示 |
| P6 | 1.5 侷限 | 〔重跑 1：需求新增〕`ExplanationView.pointerMoved` 的限制：按住滑鼠左鍵期間，以及滑鼠仍在目前選取的內容上時不計時 |
| P7 | 1.5 侷限 | 〔重跑 1：需求新增〕`ExplanationView.pointerMoved` 的限制：面板關閉後滑鼠還沒離開該詞時不再計時 |
| P8 | 1.5 侷限 | 〔重跑 1：需求新增〕`ExplanationView.openDwelledWord` 的限制：不自動請 AI 解釋 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | ExplanationView — Word | 關聯 | 〔重跑 1：需求新增〕2.1 從行為（停留） → 2.2 是（兩次滑鼠移動之間要記得滑鼠下的詞，才知道換了詞沒有、關閉後離開了沒有） → 2.3 HAS-A → 2.3.1 是（原文沒說詞隨解釋面板消失） → 2.3.2 否（原文沒說操作詞要經過解釋面板） → 2.4（滑鼠下最多一個詞，也可能不在詞上；原文沒有詞要知道解釋面板的地方） → 2.5 否 | ExplanationView * → Word 0..1 |

**④ 本句增量圖**

重跑 1：

```mermaid
classDiagram
  class ExplanationView {
    +pointerMoved(displaySentence: DisplaySentence, word: Word, leftButtonDown: bool)
    +openDwelledWord(displaySentence: DisplaySentence, word: Word)
  }
  class Word
  ExplanationView "*" --> "0..1" Word : [S126-L1]
```

### S127

> 「FR-027：解釋面板**必須**出現在整個插件字幕框的上方，貼著字幕框，左右對齊選取的內容，**不得**蓋住字幕；靠近播放器邊緣時，面板**必須**往內移到完全在播放器內；面板內容超過字幕框上方的空間時在面板內捲動。取代 20261125-220826 的解釋面板固定在播放器右上角。」

無新增（解釋面板的位置、往內移與面板內捲動都是版面；主圖的 `PanelDisplay.showPanel` 只描述面板的內容，沒有描述位置）。

### S128

> 「邊界-16：影片播放中字幕換成下一條，而滑鼠沒有移動時：不因停留開啟解釋面板，滑鼠移動後才重新計算停留。」

**① 標註原文**

邊界-16：〔影片播放中字幕換成下一條，而滑鼠沒有移動時：不因停留開啟解釋面板，滑鼠移動後才重新計算停留〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | 〔重跑 1：需求新增〕`ExplanationView.pointerMoved` 的限制：字幕換成下一條而滑鼠沒有移動時不執行，滑鼠移動後才重新計時 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S129

> 「邊界-17：滑鼠從第二行的詞往上移進面板、途中經過第一行的詞不到 0.3 秒時：面板仍以原本的詞為對象。」

**① 標註原文**

邊界-17：〔滑鼠從第二行的詞往上移進面板、途中經過第一行的詞不到 0.3 秒時：面板仍以原本的詞為對象〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | 〔重跑 1：需求新增〕`ExplanationView.openDwelledWord` 的限制：往面板移動、途中經過其他詞不到 0.3 秒時不執行，面板仍以原本的詞為對象 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S130

> 「FR-064：首頁的學習時間卡片**必須**顯示「總學習時數」：當前學習語言從第一筆紀錄到現在計入的時間總和，**不得**隨每天、每週、每月與查看的期間改變，切換學習語言時換成該語言的。時間**必須**先加總再四捨五入到分鐘；滿 60 分鐘時以「{時} 小時 {分} 分鐘」顯示，剛好整數小時時只顯示「{時} 小時」，不到 60 分鐘時顯示「{分} 分鐘」，沒有紀錄時顯示「0 分鐘」。尚未選擇學習語言時依 20261125-220826/FR-064。」

**① 標註原文**

首頁的學習時間卡片必須⟨〔顯示「總學習時數」〕行為P3⟩依賴L2：⟨當前學習語言〔從第一筆紀錄到現在計入的時間〕類別P1⟩關聯L1〔總和〕行為P2，〔不得隨每天、每週、每月與查看的期間改變〕侷限P4，〔切換學習語言時換成該語言的〕侷限P5。〔時間必須先加總再四捨五入到分鐘〕侷限P6；〔滿 60 分鐘時以「{時} 小時 {分} 分鐘」顯示，剛好整數小時時只顯示「{時} 小時」，不到 60 分鐘時顯示「{分} 分鐘」，沒有紀錄時顯示「0 分鐘」〕侷限P7。〔尚未選擇學習語言時依 20261125-220826/FR-064〕侷限P8。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(b) 有自己的全部紀錄，從第一筆到現在） → 1.3 否，存在且唯一（推論前提：本系統只有一位使用者的一份全部學習紀錄） → 開新物件 → 尚未分類 → 開新類別 | 〔重跑 2：需求新增〕類別 `StudyTimeHistory`（只有一個實例） |
| P2 | 1.5 行為 | 〔重跑 2：需求新增〕`StudyTimeHistory.totalMinutes(language: Language): int` |
| P3 | 1.5 行為 | 〔重跑 2：需求新增〕`Website.showTotalStudyTime(minutes: int)` |
| P4 | 1.5 侷限 | 〔重跑 2：需求新增〕`StudyTimeHistory.totalMinutes` 的限制：不受每天、每週、每月與查看的期間影響 |
| P5 | 1.5 侷限 | 〔重跑 2：需求新增〕`Website.showTotalStudyTime` 的限制：切換學習語言時換成該語言的總學習時數 |
| P6 | 1.5 侷限 | 〔重跑 2：需求新增〕`StudyTimeHistory.totalMinutes` 的限制：先加總再四捨五入到分鐘 |
| P7 | 1.5 侷限 | 〔重跑 2：需求新增〕`Website.showTotalStudyTime` 的限制：滿 60 分鐘顯示「{時} 小時 {分} 分鐘」，剛好整數小時只顯示「{時} 小時」，不到 60 分鐘顯示「{分} 分鐘」，沒有紀錄顯示「0 分鐘」 |
| P8 | 1.5 侷限（引用 20261125-220826/FR-064：顯示「請先選擇學習語言」與前往設定的操作） | 〔重跑 2：需求新增〕`Website.showTotalStudyTime` 的限制：尚未選擇學習語言時不顯示總學習時數，改為提示先選擇學習語言 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | StudyTimeHistory — StudyTimeRecord | 關聯 | 〔重跑 2：需求新增〕2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（原文沒說紀錄離開全部的學習紀錄就不存在） → 2.3.2 否（原文沒說操作紀錄要經過全部的學習紀錄） → 2.4（全部的學習紀錄有 0 到多筆，沒有紀錄時顯示 0 分鐘；加總時要知道每一筆；原文沒有單筆紀錄要知道全部紀錄的地方） → 2.5 否 | StudyTimeHistory 1 → StudyTimeRecord * |
| L2 | Website — StudyTimeHistory | 依賴 | 〔重跑 2：需求新增〕2.1 從行為（顯示總學習時數） → 2.2 否 | — |

**④ 本句增量圖**

重跑 2：

```mermaid
classDiagram
  class StudyTimeHistory {
    +totalMinutes(language: Language) int
  }
  class Website {
    +showTotalStudyTime(minutes: int)
  }
  class StudyTimeRecord
  StudyTimeHistory "1" --> "*" StudyTimeRecord : [S130-L1]
  Website ..> StudyTimeHistory : 顯示總學習時數 [S130-L2]
  style StudyTimeHistory fill:#ffe08a,stroke:#b38600,color:#000
```

---

## 知識表

### 文字每行字數表

每種文字的一條顯示句每行最多幾個字；每條顯示句最多兩行。

| 名稱 | 每行字數 | 出處 |
|---|---|---|
| 中文 (CHINESE) | 16 | S93-P13 |
| 韓文 (KOREAN) | 16 | S93-P17 |
| 日文 (JAPANESE) | 13 | S93-P14 |
| 英文與其他所有語言 (OTHER) | 42 | S93-P18 |

---

## 追溯索引

每個元素第一次被抽出的句子。

| 元素 | 出處 |
|---|---|
| `SubtitleTrack.splitIntoSentences()`、`SubtitleSentence.splitIntoDisplaySentences()`、`DisplaySentence`、`DisplaySentence.original`、`Script`、`Language.script`、SubtitleSentence — DisplaySentence 關聯、SubtitleSentence — CaptionSegment 關聯 | S93（補充：S95） |
| `WordTiming`、`WordTiming.startTime`、`WordTiming.endTime`、`DisplaySentence.startTime()`、`DisplaySentence.endTime()`、SubtitleTrack — WordTiming 關聯、DisplaySentence — WordTiming 關聯、DisplaySentence — CaptionSegment 關聯 | S94 |
| `ExplanationView.selectPhrase()`、DisplaySentence — Word 關聯、ExplanationView — Word 依賴 | S96 |
| `ExplanationView.autoClose()`、`PluginUi.isPointerOnSelectionOrPanel()`、ExplanationView — PluginUi 依賴 | S97 |
| ExplanationView — HoverPause 依賴 | S99 |
| Selection — DisplaySentence 關聯 | S100（補充：S102） |
| `ExplanationContext`、ExplanationContext — DisplaySentence 關聯、ExplanationContext — SubtitleSentence（前後） 關聯、ExplanationQuery — ExplanationContext 依賴 | S103 |
| `PluginUi.showSettingsButton()`、`PluginUi.showSettingsPanel()`、`PluginDisplaySettings`、`PluginDisplaySettings.showTranslation`、`PluginDisplaySettings.setShowTranslation()`、`PluginUi.closeSettingsPanel()`、PluginUi — PluginDisplaySettings 依賴 | S104 |
| BilingualSubtitle — PluginDisplaySettings 依賴 | S105 |
| `PluginDisplaySettings.remember()` | S106 |
| `Website.showTab()` | S107 |
| `Website.showTabCounts()`、`Website.showEmptyTab()` | S108 |
| `Dictionary.import()`、`Dictionary.isImported()` | S109 |
| `CaptionSegment.sourceType()` | S120 |
| `PluginUi.showDragSelection()`、PluginUi — DisplaySentence 依賴 | S125（重跑 1） |
| `ExplanationView.pointerMoved()`、`ExplanationView.openDwelledWord()`、ExplanationView — Word 關聯 | S126（重跑 1） |
| `StudyTimeHistory`、`StudyTimeHistory.totalMinutes()`、`Website.showTotalStudyTime()`、StudyTimeHistory — StudyTimeRecord 關聯、Website — StudyTimeHistory 依賴 | S130（重跑 2） |

## 待確認清單

| # | 出處 | 狀態 | 問題 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|
| Q16 | S96-P2 | 預設 | 使用者拖曳後在字幕框內、但不在詞上放開時，系統怎麼做？（原本另外兩個情況需求已寫明：拖曳中換到下一條顯示句時取消選取是 S113，拖到字幕框外放開時以最後經過的詞為終點是 S125） | 和字幕框外放開相同，以拖曳中最後經過的詞為終點 | P2 的侷限，例如改成取消選取 | OOA |

已解決：Q13（停頓 0.5 秒以上處切開，和預設相同，S93 重跑 1 補上侷限）、Q14（在最接近上限的兩個詞之間切開，和預設相同，S93 重跑 1 補上侷限）、Q15（韓文每行 16 字，英文與其他所有語言每行 42 字，每個語言都有每行字數，推翻預設，S93 重跑 1 補上屬性值）、Q17（再次匯入時以新的內容整批取代同一種語言原本的內容，推翻預設，S109 重跑 1 補上侷限）。
