# LinguaFlow — OOA 分析紀錄

- 需求來源：[需求.md](需求.md)
- 分析方法：物件導向分析：詳細思路圖
- 重跑 1（2026-12-23）：S192、S199，並新增 S219–S221；送回原因：Q1–Q3 已回答，需求改寫 FR-011、FR-018 並新增邊界-18、邊界-19、邊界-20（使用者）
- 重跑 2（2026-12-23）：S192、S219；送回原因：Q1 的答案改變，噪音音量只用拖曳調整、每次最少 1%，拖到底時停在 0% 或 100%，需求改寫 FR-011 與邊界-18（使用者）
- 合併 main 後的增量（2026-12-24）：S222–S224；合併前的 S131–S171 依合併後主圖平移成 S181–S221，R38–R54 平移成 R74–R90，內容不變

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
- 「設計需求」段：使用者確認沒有設計需求的兩筆紀錄（2026-12-23、2026-12-24）
- 「合併 main 後的範圍」段的第一行：說明原文出自哪裡

---

## 一、需求檔：20261223-190509-playback-controls

### S181

> 「FR-001：插件**必須**讓使用者以按鍵切換句子，一句是有人說話的一條顯示句（20261218-234241/FR-001）：`A` 回到上一句的開頭、`S` 回到本句的開頭、`D` 跳到下一句的開頭。字幕**不得**限定語言，不論它是不是當前學習語言。只有聲音標示或音樂符號的顯示句（例如「[Music]」「♪」）**不得**算成一句，切換時**必須**略過；同一條中還有說話或歌詞的內容時仍算一句。」

**① 標註原文**

FR-001：⟨〔插件**必須**讓使用者以按鍵切換句子〕類別P1⟩依賴L1，⟨一句是〔有人說話〕屬性P2 的一條顯示句⟩依賴L2（20261218-234241/FR-001）：〔`A`〕侷限P4 〔回到上一句的開頭〕行為P3、〔`S`〕侷限P6 〔回到本句的開頭〕行為P5、〔`D`〕侷限P8 〔跳到下一句的開頭〕行為P7。〔字幕**不得**限定語言，不論它是不是當前學習語言〕侷限P9。〔只有聲音標示或音樂符號的顯示句（例如「[Music]」「♪」）**不得**算成一句〕侷限P10，〔切換時**必須**略過〕侷限P11；〔同一條中還有說話或歌詞的內容時仍算一句〕侷限P12。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(b) 原文讓它依使用者的按鍵回到或跳到某一句的開頭） → 1.3 否，存在且唯一（插件只有這一套以按鍵切換句子的功能） → 開新物件 → 尚未分類 → 開新類別 | 類別 `QuickSwitch`（只有一個實例） |
| P2 | 1.2 否 → 1.4 開新屬性（衍生） | `DisplaySentence.isSpoken(): bool` |
| P3 | 1.5 行為 | `QuickSwitch.goToPrevious()` |
| P4 | 1.5 侷限 | `QuickSwitch.goToPrevious` 的限制：使用者按 A 時執行 |
| P5 | 1.5 行為 | `QuickSwitch.replayCurrent()` |
| P6 | 1.5 侷限 | `QuickSwitch.replayCurrent` 的限制：使用者按 S 時執行 |
| P7 | 1.5 行為 | `QuickSwitch.goToNext()` |
| P8 | 1.5 侷限 | `QuickSwitch.goToNext` 的限制：使用者按 D 時執行 |
| P9 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：不限定字幕語言，字幕不是當前學習語言時照樣可用 |
| P10 | 1.5 侷限 | `DisplaySentence.isSpoken` 的限制：原文只有聲音標示或音樂符號（例如「[Music]」「♪」）時為否 |
| P11 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：略過 `DisplaySentence.isSpoken` 為否的顯示句 |
| P12 | 1.5 侷限 | `DisplaySentence.isSpoken` 的限制：同一條中除了聲音標示或音樂符號，還有說話或歌詞的內容時為真 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | PluginUi — QuickSwitch | 依賴 | 2.1 從行為（轉達使用者的按鍵） → 2.2 否 | — |
| L2 | QuickSwitch — DisplaySentence | 依賴 | 2.1 從行為（切換句子） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class QuickSwitch {
    +goToPrevious()
    +replayCurrent()
    +goToNext()
  }
  class DisplaySentence {
    +isSpoken() bool
  }
  class PluginUi
  PluginUi ..> QuickSwitch : 轉達使用者的按鍵 [S181-L1]
  QuickSwitch ..> DisplaySentence : 切換句子 [S181-L2]
  style QuickSwitch fill:#ffe08a,stroke:#b38600,color:#000
```

### S182

> 「FR-002：本句是畫面上正在顯示的那一句；畫面上沒有字幕，或顯示的字幕不算一句（FR-001）時，是剛說完的那一句。上一句與下一句是本句的前一句與後一句。連續按下時，每一次**必須**以前一次切換到的句子為本句；切換後到該句的字幕出現之前，本句也是切換到的那一句。」

**① 標註原文**

FR-002：〔本句〕屬性P1 是〔畫面上正在顯示的那一句；畫面上沒有字幕，或顯示的字幕不算一句（FR-001）時，是剛說完的那一句〕侷限P2。⟨上一句與下一句是本句的〔前一句〕行為P3 與〔後一句〕行為P4⟩依賴L1。⟨連續按下時，〔每一次**必須**以前一次切換到的句子為本句〕侷限P5⟩關聯L2；⟨切換後到〔該句的字幕出現〕行為P7〔之前，本句也是切換到的那一句〕侷限P6⟩依賴L3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性（衍生） | `QuickSwitch.currentSentence(): DisplaySentence` |
| P2 | 1.5 侷限 | `QuickSwitch.currentSentence` 的限制：是畫面上正在顯示、且 `DisplaySentence.isSpoken` 為真的顯示句；畫面上沒有字幕，或顯示的那一條 `DisplaySentence.isSpoken` 為否時，是剛說完的那一句 |
| P3 | 1.5 行為（QuickSwitch.goToPrevious 的互動） | `SubtitleTrack.sentenceBefore(displaySentence: DisplaySentence): DisplaySentence`：整份字幕中排在它前面、有人說話的最近一條 |
| P4 | 1.5 行為（QuickSwitch.goToNext 的互動） | `SubtitleTrack.sentenceAfter(displaySentence: DisplaySentence): DisplaySentence`：整份字幕中排在它後面、有人說話的最近一條 |
| P5 | 1.5 侷限 | `QuickSwitch.currentSentence` 的限制：連續按下時，每一次都以前一次切換到的句子為本句 |
| P6 | 1.5 侷限 | `QuickSwitch.currentSentence` 的限制：切換後到該句的字幕出現之前，是切換到的那一句 |
| P7 | 1.5 行為（QuickSwitch.currentSentence 的互動） | `Playback.position(): number`：影片目前播放到的時間，用來判斷哪一條顯示句正在顯示、剛說完或還沒出現 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | QuickSwitch — SubtitleTrack | 依賴 | 2.1 從行為（找上一句與下一句） → 2.2 否 | — |
| L2 | QuickSwitch — DisplaySentence（前一次切換到的句子） | 關聯 | 2.2 是（補充 S181-L2；下一次按下時要以前一次切換到的句子為本句） → 2.3 HAS-A → 2.3.1 是（顯示句不因切換而存在） → 2.3.2 否（原文沒有說操作顯示句要經過快速切換） → 2.4（只記前一次切換到的 1 句，還沒切換過時沒有；快速切換要找到這一句；原文沒有顯示句要找到快速切換的地方） → 2.5 否 | QuickSwitch 1 → DisplaySentence（前一次切換到的句子）0..1 |
| L3 | QuickSwitch — Playback | 依賴 | 2.1 從行為（讀取播放位置以判斷本句） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class QuickSwitch {
    +currentSentence() DisplaySentence
  }
  class SubtitleTrack {
    +sentenceBefore(displaySentence: DisplaySentence) DisplaySentence
    +sentenceAfter(displaySentence: DisplaySentence) DisplaySentence
  }
  class Playback {
    +position() number
  }
  class DisplaySentence
  QuickSwitch ..> SubtitleTrack : 找上一句與下一句 [S182-L1]
  QuickSwitch "1" --> "0..1" DisplaySentence : 前一次切換到的句子 [S181-L2、S182-L2]
  QuickSwitch ..> Playback : 讀取播放位置以判斷本句 [S182-L3]
```

### S183

> 「FR-003：切換後影片**必須**從該句的開頭開始播放，原本暫停的影片也是；開始播放的位置**不得**晚於該句第一個字說出的時間，可以提早，範圍依 SC-002，提早的期間**不得**顯示前一句的字幕；播完該句後**必須**照常往下播，**不得**自動停下。」

**① 標註原文**

FR-003：切換後影片**必須**〔從該句的開頭開始播放〕行為P1 侷限P2，〔原本暫停的影片也是〕侷限P3；〔開始播放的位置**不得**晚於該句第一個字說出的時間，可以提早，範圍依 SC-002〕侷限P4，⟨〔提早的期間**不得**顯示前一句的字幕〕侷限P5⟩依賴L1；〔播完該句後**必須**照常往下播，**不得**自動停下〕侷限P6。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為（QuickSwitch.goToPrevious、QuickSwitch.replayCurrent、QuickSwitch.goToNext 的互動） | `Playback.playFrom(position: number)`：從指定的時間開始播放 |
| P2 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：以 `Playback.playFrom` 從切換到的那一句的開頭開始播放 |
| P3 | 1.5 侷限 | `Playback.playFrom` 的限制：影片原本暫停時也開始播放 |
| P4 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：開始播放的位置不得晚於該句第一個字說出的時間（`DisplaySentence.startTime`），可以提早，範圍依 SC-002（最多提早 200 毫秒） |
| P5 | 1.5 侷限 | `BilingualSubtitle.show` 的限制：切換後提早播放、還沒到 `QuickSwitch.currentSentence` 開頭的期間，不顯示前一句的字幕 |
| P6 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：播完該句後照常往下播，不自動停下 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | BilingualSubtitle — QuickSwitch | 依賴 | 2.1 從行為（顯示字幕時判斷是否在提早播放的期間） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Playback {
    +playFrom(position: number)
  }
  class BilingualSubtitle
  class QuickSwitch
  BilingualSubtitle ..> QuickSwitch : 顯示字幕時判斷是否在提早播放的期間 [S183-L1]
```

### S184

> 「FR-004：本句是第一句時按 `A`，**必須**回到第一句的開頭並播放；本句是最後一句時按 `D`，影片的位置與播放狀態**必須**不變。影片還沒播到第一句時，`D` **必須**從第一句的開頭播放，`A` 與 `S` **不得**改變影片的位置與播放狀態。整份字幕沒有任何一句（FR-001）時，三個按鍵都**不得**改變影片的位置與播放狀態。」

**① 標註原文**

FR-004：〔本句是第一句時按 `A`，**必須**回到第一句的開頭並播放〕侷限P1；〔本句是最後一句時按 `D`，影片的位置與播放狀態**必須**不變〕侷限P2。〔影片還沒播到第一句時，`D` **必須**從第一句的開頭播放〕行為P3 侷限P4，〔`A` 與 `S` **不得**改變影片的位置與播放狀態〕侷限P5。〔整份字幕沒有任何一句（FR-001）時，三個按鍵都**不得**改變影片的位置與播放狀態〕侷限P6。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S181-P3 → 1.5 侷限 | `QuickSwitch.goToPrevious` 的限制：本句是第一句時，回到第一句的開頭並播放 |
| P2 | 補充 S181-P7 → 1.5 侷限 | `QuickSwitch.goToNext` 的限制：本句是最後一句時，影片的位置與播放狀態不變 |
| P3 | 1.5 行為（QuickSwitch.goToNext 的互動） | `SubtitleTrack.firstSentence(): DisplaySentence`：整份字幕中有人說話的第一條；沒有任何一句時沒有結果 |
| P4 | 補充 S181-P7 → 1.5 侷限 | `QuickSwitch.goToNext` 的限制：影片還沒播到第一句時，從第一句的開頭播放 |
| P5 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent` 的限制：影片還沒播到第一句時，影片的位置與播放狀態不變 |
| P6 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：整份字幕沒有任何一句 `DisplaySentence.isSpoken` 為真時，影片的位置與播放狀態不變 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class SubtitleTrack {
    +firstSentence() DisplaySentence
  }
```

### S185

> 「FR-005：以下任一情況**不得**觸發快速切換，按鍵**必須**照原本的用途：正在輸入文字（例如搜尋框、留言）；同時按著 `Ctrl`、`Alt`、`Shift` 或 `Win`；插件開關或「快速切換」為關閉；YouTube 字幕沒有打開或沒有內容；正在播放廣告。」

**① 標註原文**

FR-005：以下任一情況〔**不得**觸發快速切換〕行為P1 侷限P2，〔按鍵**必須**照原本的用途〕侷限P3：⟨〔正在輸入文字（例如搜尋框、留言）〕行為P4 侷限P5；〔同時按著 `Ctrl`、`Alt`、`Shift` 或 `Win`〕行為P6 侷限P7⟩依賴L1；⟨〔插件開關〕侷限P9⟩依賴L2 或⟨〔「快速切換」〕屬性P8 〔為關閉〕侷限P9⟩依賴L3；⟨〔YouTube 字幕沒有打開或沒有內容〕侷限P10⟩依賴L4；〔正在播放廣告〕侷限P11。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `QuickSwitch.isTriggerable(): bool` |
| P2 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：`QuickSwitch.isTriggerable` 為否時不執行 |
| P3 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：`QuickSwitch.isTriggerable` 為否時，按鍵照原本的用途，不被插件攔下 |
| P4 | 1.5 行為（QuickSwitch.isTriggerable 的互動） | `PluginUi.isTyping(): bool`：使用者是否正在輸入文字（例如搜尋框、留言） |
| P5 | 1.5 侷限 | `QuickSwitch.isTriggerable` 的限制：`PluginUi.isTyping` 為真時為否 |
| P6 | 1.5 行為（QuickSwitch.isTriggerable 的互動） | `PluginUi.isModifierPressed(): bool`：是否同時按著 Ctrl、Alt、Shift 或 Win |
| P7 | 1.5 侷限 | `QuickSwitch.isTriggerable` 的限制：`PluginUi.isModifierPressed` 為真時為否 |
| P8 | 1.2 否 → 1.4 開新屬性 | `PluginDisplaySettings.quickSwitchEnabled: bool` |
| P9 | 1.5 侷限 | `QuickSwitch.isTriggerable` 的限制：`PluginSwitch.isEnabled` 為否，或 `PluginDisplaySettings.quickSwitchEnabled` 為關閉時為否 |
| P10 | 1.5 侷限 | `QuickSwitch.isTriggerable` 的限制：`CaptionFeed.isSubtitleOn` 為否，或 `SubtitleTrack.hasContent` 為否時為否 |
| P11 | 1.5 侷限 | `QuickSwitch.isTriggerable` 的限制：`Playback.isAdPlaying` 為真時為否 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | QuickSwitch — PluginUi | 依賴 | 2.1 從行為（判斷是否正在輸入文字與按著修飾鍵） → 2.2 否 | — |
| L2 | QuickSwitch — PluginSwitch | 依賴 | 2.1 從行為（判斷插件開關） → 2.2 否 | — |
| L3 | QuickSwitch — PluginDisplaySettings | 依賴 | 2.1 從行為（判斷「快速切換」是否開啟） → 2.2 否 | — |
| L4 | QuickSwitch — CaptionFeed | 依賴 | 2.1 從行為（判斷字幕是否打開並讀取整份字幕） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class QuickSwitch {
    +isTriggerable() bool
  }
  class PluginUi {
    +isTyping() bool
    +isModifierPressed() bool
  }
  class PluginDisplaySettings {
    quickSwitchEnabled: bool
  }
  class PluginSwitch
  class CaptionFeed
  QuickSwitch ..> PluginUi : 判斷是否正在輸入文字與按著修飾鍵 [S185-L1]
  QuickSwitch ..> PluginSwitch : 判斷插件開關 [S185-L2]
  QuickSwitch ..> PluginDisplaySettings : 判斷「快速切換」是否開啟 [S185-L3]
  QuickSwitch ..> CaptionFeed : 判斷字幕是否打開並讀取整份字幕 [S185-L4]
```

### S186

> 「FR-006：按住按鍵不放時**只能**切換一次；大寫鎖定開啟時**必須**照樣可用。」

**① 標註原文**

FR-006：〔按住按鍵不放〕行為P1 〔時**只能**切換一次〕侷限P2；〔大寫鎖定開啟時**必須**照樣可用〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為（QuickSwitch.goToPrevious、QuickSwitch.replayCurrent、QuickSwitch.goToNext 的互動） | `PluginUi.isKeyHeld(): bool`：這次按下是否為按住不放的重複 |
| P2 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：按住按鍵不放時只切換一次，`PluginUi.isKeyHeld` 為真時不再切換 |
| P3 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：大寫鎖定開啟時照樣可用 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginUi {
    +isKeyHeld() bool
  }
```

### S187

> 「FR-008：解釋面板開著時觸發快速切換，**必須**先關閉面板再切換；依 FR-004 不改變影片時，面板**必須**維持開啟。等待中的 AI 解釋與已送出的加入依 20261218-234241/FR-007 處理。」

**① 標註原文**

FR-008：⟨〔解釋面板開著時觸發快速切換，**必須**先關閉面板再切換〕侷限P1⟩依賴L1；〔依 FR-004 不改變影片時，面板**必須**維持開啟〕侷限P2。〔等待中的 AI 解釋〕侷限P3 與〔已送出的加入〕侷限P4 依 20261218-234241/FR-007 處理。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：解釋面板開著（`ExplanationView.isOpen` 為真）時，先執行 `ExplanationView.close` 再切換 |
| P2 | 1.5 侷限（引用 S184：不改變影片的位置與播放狀態的情況） | `ExplanationView.close` 的限制：本句是最後一句時按 D、影片還沒播到第一句時按 A 或 S，或整份字幕沒有任何一句時，不因快速切換而執行，面板維持開啟 |
| P3 | 1.5 侷限（引用 20261218-234241/FR-007：等待中的 AI 解釋結果必須捨棄） | `ExplanationView.askAi` 的限制：面板因快速切換而關閉時，等待中的 AI 解釋結果捨棄 |
| P4 | 1.5 侷限（引用 20261218-234241/FR-007：已送出的加入或切換狀態必須照常完成並更新單字庫與標色） | `VocabularyCollector.add`、`VocabularyCollector.switchStatus` 的限制：面板因快速切換而關閉時，已送出的照常完成並更新單字庫與標色 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | QuickSwitch — ExplanationView | 依賴 | 2.1 從行為（切換前關閉解釋面板） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class QuickSwitch
  class ExplanationView
  QuickSwitch ..> ExplanationView : 切換前關閉解釋面板 [S187-L1]
```

### S188

> 「FR-009：影片因滑鼠移入字幕而暫停時觸發快速切換，**必須**視同使用者手動播放：滑鼠仍停在字幕上時**不得**再次暫停，直到滑鼠離開後再次移入（20261125-220826/FR-015）。」

**① 標註原文**

FR-009：⟨〔影片因滑鼠移入字幕而暫停時觸發快速切換，**必須**視同使用者手動播放〕侷限P1⟩依賴L1：〔滑鼠仍停在字幕上時**不得**再次暫停，直到滑鼠離開後再次移入〕侷限P2（20261125-220826/FR-015）。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限（推論前提：依 S184 不改變影片時沒有開始播放，不視同手動播放） | `HoverPause.userPlayed` 的限制：影片因滑鼠移入字幕而暫停時，快速切換使影片開始播放也視同使用者手動播放，同樣執行 |
| P2 | 1.5 侷限（引用 20261125-220826/FR-015：使用者手動播放後不得再次暫停，直到滑鼠離開後再次移入） | `HoverPause.pointerEntered` 的限制：快速切換後滑鼠仍停在字幕上時不再次暫停，直到滑鼠離開後再次移入 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | QuickSwitch — HoverPause | 依賴 | 2.1 從行為（切換時告知視同手動播放） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class QuickSwitch
  class HoverPause
  QuickSwitch ..> HoverPause : 切換時告知視同手動播放 [S188-L1]
```

### S189

> 「FR-020：插件的設定面板**必須**提供「快速切換」的開關，使用者從未操作過時為關閉；切換**必須**立即生效。」

**① 標註原文**

FR-020：〔插件的設定面板**必須**提供「快速切換」的開關〕行為P1 侷限P2，〔使用者從未操作過時為關閉〕侷限P3；〔切換**必須**立即生效〕侷限P4。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `PluginDisplaySettings.setQuickSwitchEnabled(enabled: bool)` |
| P2 | 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：設定面板提供「快速切換」的開關，並顯示目前是否開啟 |
| P3 | 補充 S185-P8 → 1.5 侷限 | `PluginDisplaySettings.quickSwitchEnabled` 在使用者從未操作過時為關閉 |
| P4 | 1.5 侷限 | `PluginDisplaySettings.setQuickSwitchEnabled` 的限制：切換後立即生效 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginDisplaySettings {
    +setQuickSwitchEnabled(enabled: bool)
  }
```

### S190

> 「FR-021：只有插件開關與「快速切換」都為開啟時，`A`、`S`、`D` 才**可以**觸發快速切換；「快速切換」為關閉時，這三個按鍵**必須**照原本的用途，插件的其他功能**不得**受影響。」

**① 標註原文**

…「快速切換」為關閉時，…〔插件的其他功能**不得**受影響〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S189-P1 → 1.5 侷限 | `PluginDisplaySettings.setQuickSwitchEnabled` 的限制：關閉時只有快速切換不作用，插件的其他功能不受影響 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S191

> 「FR-024：觸發快速切換時，插件**必須**在畫面上短暫顯示提示，約 1 秒後消失：`A` 為「上一句」、`S` 為「重播本句」、`D` 為「下一句」；本句是第一句時按 `A` 為「已經是第一句」；依 FR-004 不改變影片時**必須**說明原因，為「已經是最後一句」「還沒播到第一句」或「沒有可以切換的句子」。提示還在時再次按下，**必須**換成新的提示。依 FR-005 不觸發時**不得**顯示提示。」

**① 標註原文**

FR-024：〔觸發快速切換時，插件**必須**在畫面上短暫顯示提示〕行為P1，〔約 1 秒後消失〕侷限P2：〔`A` 為「上一句」、`S` 為「重播本句」、`D` 為「下一句」〕侷限P3；〔本句是第一句時按 `A` 為「已經是第一句」〕侷限P4；〔依 FR-004 不改變影片時**必須**說明原因，為「已經是最後一句」「還沒播到第一句」或「沒有可以切換的句子」〕侷限P5。〔提示還在時再次按下，**必須**換成新的提示〕侷限P6。〔依 FR-005 不觸發時**不得**顯示提示〕侷限P7。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為（QuickSwitch.goToPrevious、QuickSwitch.replayCurrent、QuickSwitch.goToNext 的互動） | `PluginUi.showSwitchHint(message: string)` |
| P2 | 1.5 侷限 | `PluginUi.showSwitchHint` 的限制：提示約 1 秒後消失 |
| P3 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：切換時依序以「上一句」「重播本句」「下一句」執行 `PluginUi.showSwitchHint` |
| P4 | 補充 S184-P1 → 1.5 侷限 | `QuickSwitch.goToPrevious` 的限制：本句是第一句時，提示改為「已經是第一句」 |
| P5 | 1.5 侷限（引用 S184：不改變影片的位置與播放狀態的情況） | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：不改變影片時以提示說明原因：本句是最後一句時按 D 為「已經是最後一句」，影片還沒播到第一句時按 A 或 S 為「還沒播到第一句」，整份字幕沒有任何一句時三個按鍵都為「沒有可以切換的句子」 |
| P6 | 1.5 侷限 | `PluginUi.showSwitchHint` 的限制：前一則提示還在時，換成新的提示 |
| P7 | 1.5 侷限（引用 S185：不觸發快速切換的情況） | `PluginUi.showSwitchHint` 的限制：`QuickSwitch.isTriggerable` 為否時不執行 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginUi {
    +showSwitchHint(message: string)
  }
```

### S192

> 「FR-011：插件的設定面板**必須**提供「背景噪音」的開關、種類與音量：開關從未操作過時為關閉；種類有「白噪音」「咖啡廳人聲」「街道」「雨聲」，預設為「白噪音」；音量**必須**以拖曳調整並以百分比顯示，每次最少調整 1%，**不得**要求或提供輸入數字的方式，範圍 0%～100%，預設為 30%；音量拖到最左時**必須**停在 0%，拖到最右時**必須**停在 100%。」

**① 標註原文**

FR-011：〔插件的設定面板**必須**提供〕侷限P2〔「背景噪音」〕類別P1 的〔開關〕屬性P3 行為P4、〔種類〕屬性P5 行為P6 與〔音量〕屬性P7 行為P8：〔開關從未操作過時為關閉〕侷限P9；種類有〔「白噪音」〕屬性值P10〔「咖啡廳人聲」〕屬性值P11〔「街道」〕屬性值P12〔「雨聲」〕屬性值P13，〔預設為「白噪音」〕侷限P14；〔音量**必須**以拖曳調整並以百分比顯示，每次最少調整 1%，**不得**要求或提供輸入數字的方式〕侷限P15，〔範圍 0%～100%〕侷限P16，〔預設為 30%〕侷限P17；〔音量拖到最左時**必須**停在 0%，拖到最右時**必須**停在 100%〕侷限P18。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(a) 使用者聽得到的聲音） → 1.3 是（有白噪音、咖啡廳人聲、街道與雨聲，是一類聲音的稱呼） → 開新類別 | 類別 `BackgroundNoise` |
| P2 | 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：設定面板提供「背景噪音」的開關、種類與音量，並顯示目前的值 |
| P3 | 1.2 否 → 1.4 開新屬性 | `PluginDisplaySettings.noiseEnabled: bool` |
| P4 | 1.5 行為 | `PluginDisplaySettings.setNoiseEnabled(enabled: bool)`：改變 `PluginDisplaySettings.noiseEnabled` |
| P5 | 1.2 否 → 1.4 開新屬性（推論前提：四種噪音只差在播放的聲音，是每一種共用的固定內容） | `PluginDisplaySettings.noiseType: NoiseType`；`NoiseType` 宣告為列舉，值記在噪音種類表 |
| P6 | 1.5 行為 | `PluginDisplaySettings.chooseNoiseType(noiseType: NoiseType)` |
| P7 | 1.2 否 → 1.4 開新屬性 | `PluginDisplaySettings.noiseVolume: int` |
| P8 | 1.5 行為 | `PluginDisplaySettings.setNoiseVolume(noiseVolume: int)` |
| P9 | 1.5 侷限 | `PluginDisplaySettings.noiseEnabled` 在使用者從未操作過時為關閉 |
| P10 | 1.2 否 → 1.4 屬性值 | 噪音種類表 +1 列 WHITE_NOISE |
| P11 | 1.2 否 → 1.4 屬性值 | 噪音種類表 +1 列 CAFE_CHATTER |
| P12 | 1.2 否 → 1.4 屬性值 | 噪音種類表 +1 列 STREET |
| P13 | 1.2 否 → 1.4 屬性值 | 噪音種類表 +1 列 RAIN |
| P14 | 1.5 侷限 | `PluginDisplaySettings.noiseType` 預設為 WHITE_NOISE（白噪音） |
| P15 | 1.5 侷限 | `PluginDisplaySettings.noiseVolume` 以百分比顯示；`PluginDisplaySettings.setNoiseVolume` 的限制：以拖曳調整，每次最少 1%，不提供輸入數字的方式（重跑 2 改寫：使用者改為只用拖曳） |
| P16 | 1.5 侷限 | `PluginDisplaySettings.setNoiseVolume` 的限制：範圍 0%～100% |
| 待確認 | P16 | Q1（預設），見待確認清單 |
| P17 | 1.5 侷限 | `PluginDisplaySettings.noiseVolume` 預設為 30% |
| P18 | 1.5 侷限 | 〔重跑 2：Q1 的答案改變〕`PluginDisplaySettings.setNoiseVolume` 的限制：拖到底時停在 0% 或 100% |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class BackgroundNoise
  class PluginDisplaySettings {
    noiseEnabled: bool
    +setNoiseEnabled(enabled: bool)
    noiseType: NoiseType
    +chooseNoiseType(noiseType: NoiseType)
    noiseVolume: int
    +setNoiseVolume(noiseVolume: int)
  }
  class NoiseType
  <<enumeration>> NoiseType
  style BackgroundNoise fill:#ffe08a,stroke:#b38600,color:#000
```

### S193

> 「FR-012：背景噪音為開啟、插件開關為開啟且影片正在播放時，插件**必須**播放選定的噪音；影片暫停（含滑鼠移到字幕上的暫停）、緩衝、播放廣告或播放結束時**必須**停止，恢復播放時**必須**再次播放。插件開關或背景噪音為關閉時**不得**播放。」

**① 標註原文**

⟨〔背景噪音為開啟〕侷限P2⟩依賴L1、⟨〔插件開關為開啟〕侷限P3⟩依賴L2且⟨〔影片正在播放時〕侷限P4⟩依賴L3，插件**必須**〔播放選定的噪音〕行為P1；〔影片暫停（含滑鼠移到字幕上的暫停）、緩衝、播放廣告或播放結束時〕侷限P6**必須**〔停止〕行為P5，〔恢復播放時**必須**再次播放〕侷限P7。〔插件開關或背景噪音為關閉時**不得**播放〕侷限P8。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `BackgroundNoise.play()`：播放設定中選定的種類 |
| P2 | 1.5 侷限 | `BackgroundNoise.play` 的限制：背景噪音為開啟時才執行 |
| P3 | 1.5 侷限 | `BackgroundNoise.play` 的限制：插件開關為開啟時才執行 |
| P4 | 1.5 侷限 | `BackgroundNoise.play` 的限制：影片正在播放時才執行 |
| P5 | 1.5 行為 | `BackgroundNoise.stop()` |
| P6 | 1.5 侷限 | `BackgroundNoise.stop` 的限制：影片暫停（含滑鼠移到字幕上的暫停）、緩衝、播放廣告或播放結束時執行 |
| P7 | 1.5 侷限 | `BackgroundNoise.play` 的限制：影片恢復播放時再次執行 |
| P8 | 1.5 侷限 | `BackgroundNoise.stop` 的限制：插件開關或背景噪音為關閉時執行 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | BackgroundNoise — PluginDisplaySettings | 依賴 | 2.1 從行為（播放噪音時讀背景噪音的開關與種類） → 2.2 否 | — |
| L2 | BackgroundNoise — PluginSwitch | 依賴 | 2.1 從行為（播放噪音時看插件開關） → 2.2 否 | — |
| L3 | BackgroundNoise — Playback | 依賴 | 2.1 從行為（播放噪音時看影片是否正在播放） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class BackgroundNoise {
    +play()
    +stop()
  }
  class PluginDisplaySettings
  class PluginSwitch
  class Playback
  BackgroundNoise ..> PluginDisplaySettings : 播放噪音時讀背景噪音的開關與種類 [S193-L1]
  BackgroundNoise ..> PluginSwitch : 播放噪音時看插件開關 [S193-L2]
  BackgroundNoise ..> Playback : 播放噪音時看影片是否正在播放 [S193-L3]
```

### S194

> 「FR-013：噪音**必須**疊加在影片的聲音上，**不得**改變影片本身的聲音與音量。」

**① 標註原文**

噪音**必須**〔疊加在影片的聲音上〕侷限P1，〔**不得**改變影片本身的聲音與音量〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `BackgroundNoise.play` 的限制：疊加在影片的聲音上，兩者同時聽得到 |
| P2 | 1.5 侷限 | `BackgroundNoise.play` 的限制：不改變影片本身的聲音與音量 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S195

> 「FR-014：噪音的大小**必須**是 YouTube 目前的音量乘以噪音音量的百分比；YouTube 靜音或噪音音量為 0% 時**不得**聽得到噪音。調整 YouTube 的音量**不得**改變設定面板的噪音音量。」

**① 標註原文**

〔噪音的大小〕屬性P1**必須**是⟨〔YouTube 目前的音量〕行為P2⟩依賴L1〔乘以噪音音量的百分比〕侷限P3；〔YouTube 靜音〕行為P4〔或噪音音量為 0% 時**不得**聽得到噪音〕侷限P5。〔調整 YouTube 的音量**不得**改變設定面板的噪音音量〕侷限P6。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性（衍生） | `BackgroundNoise.loudness(): number` |
| P2 | 1.5 行為（BackgroundNoise.loudness 的互動） | `YouTube.volume(): number`：讀取 YouTube 目前的音量 |
| P3 | 1.5 侷限 | `BackgroundNoise.loudness` 的限制：YouTube 目前的音量 × 噪音音量的百分比 |
| P4 | 1.5 行為（BackgroundNoise.loudness 的互動） | `YouTube.isMuted(): bool`：讀取 YouTube 是否靜音 |
| P5 | 1.5 侷限 | `BackgroundNoise.loudness` 的限制：YouTube 靜音或噪音音量為 0% 時為 0，聽不到噪音 |
| P6 | 1.5 侷限 | `PluginDisplaySettings.setNoiseVolume` 的限制：只由使用者在設定面板調整時執行，調整 YouTube 的音量時不執行 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | BackgroundNoise — YouTube | 依賴 | 2.1 從行為（計算噪音的大小時讀音量與靜音） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class BackgroundNoise {
    +loudness() number
  }
  class YouTube {
    +volume() number
    +isMuted() bool
  }
  BackgroundNoise ..> YouTube : 計算噪音的大小時讀音量與靜音 [S195-L1]
```

### S196

> 「FR-015：開關、種類與音量的調整**必須**立即生效；更換種類時，原本的噪音**必須**停止，**不得**同時播放兩種噪音。」

**① 標註原文**

〔開關、種類與音量的調整**必須**立即生效〕侷限P1；〔更換種類時，原本的噪音**必須**停止〕侷限P2，〔**不得**同時播放兩種噪音〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginDisplaySettings.setNoiseEnabled`、`PluginDisplaySettings.chooseNoiseType`、`PluginDisplaySettings.setNoiseVolume` 的限制：執行後噪音立即依新的設定播放、停止或改變大小 |
| P2 | 1.5 侷限 | `BackgroundNoise.stop` 的限制：更換種類時先停止原本的噪音，再播放新的種類 |
| P3 | 1.5 侷限 | `BackgroundNoise.play` 的限制：同一時間只播放一種噪音 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S197

> 「FR-016：噪音**必須**循環播放，直到依 FR-012 停止。」

**① 標註原文**

噪音**必須**〔循環播放，直到依 FR-012 停止〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限（引用 S193：暫停、緩衝、廣告、播放結束，或任一開關關閉時停止） | `BackgroundNoise.play` 的限制：循環播放，直到執行 `BackgroundNoise.stop` |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S198

> 「FR-017：背景噪音**不得**要求影片有字幕，也**不得**限定學習語言。」

**① 標註原文**

背景噪音〔**不得**要求影片有字幕〕侷限P1，也〔**不得**限定學習語言〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `BackgroundNoise.play` 的限制：影片沒有字幕時照樣執行 |
| P2 | 1.5 侷限 | `BackgroundNoise.play` 的限制：不看學習語言 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S199

> 「FR-018：噪音無法播放時，影片**必須**照常播放，設定面板**必須**顯示「無法播放背景噪音」與「重試」；播放成功後訊息**必須**消失。影片沒有在播放時按「重試」，**不得**播放噪音，訊息與「重試」**必須**維持顯示，影片恢復播放時**必須**再次嘗試播放。訊息顯示時關閉背景噪音或插件開關，訊息**必須**消失，再次打開時**必須**重新嘗試播放。」

**① 標註原文**

〔噪音無法播放〕屬性P1時，〔影片**必須**照常播放〕侷限P2，⟨設定面板**必須**〔顯示「無法播放背景噪音」〕行為P3⟩依賴L1與⟨〔「重試」〕行為P4 侷限P5⟩依賴L2；〔播放成功後訊息**必須**消失〕行為P6 侷限P7。〔影片沒有在播放時按「重試」，**不得**播放噪音，訊息與「重試」**必須**維持顯示〕侷限P8，〔影片恢復播放時**必須**再次嘗試播放〕侷限P9。〔訊息顯示時關閉背景噪音或插件開關，訊息**必須**消失〕侷限P10，〔再次打開時**必須**重新嘗試播放〕侷限P11。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性 | `BackgroundNoise.unplayable: bool`：由 `BackgroundNoise.play` 改變，無法播放時為真，播放成功後為假 |
| P2 | 1.5 侷限 | `BackgroundNoise.play` 的限制：無法播放時不影響影片的播放 |
| P3 | 1.5 行為（BackgroundNoise.play 的互動） | `PluginUi.showNoiseFailure()`：在設定面板顯示「無法播放背景噪音」與「重試」 |
| P4 | 1.5 行為 | `BackgroundNoise.retry()` |
| P5 | 1.5 侷限 | `BackgroundNoise.retry` 的限制：使用者按「重試」時執行，再次執行 `BackgroundNoise.play` |
| 待確認 | P4、P5 | Q2（預設），見待確認清單 |
| P6 | 1.5 行為（BackgroundNoise.play 的互動） | `PluginUi.clearNoiseFailure()`：移除「無法播放背景噪音」與「重試」 |
| P7 | 1.5 侷限 | `PluginUi.clearNoiseFailure` 的限制：噪音播放成功後執行 |
| P8 | 1.5 侷限 | 〔重跑 1：Q2 已回答〕`BackgroundNoise.retry` 的限制：影片沒有在播放時不播放噪音，「無法播放背景噪音」與「重試」維持顯示 |
| P9 | 1.5 侷限 | 〔重跑 1：Q2 已回答〕`BackgroundNoise.play` 的限制：無法播放後影片恢復播放時再次執行 |
| P10 | 1.5 侷限 | 〔重跑 1：Q3 已回答〕`NoiseScreen.clearNoiseFailure` 的限制：訊息顯示時關閉背景噪音或插件開關也執行 |
| P11 | 1.5 侷限 | 〔重跑 1：Q3 已回答〕`BackgroundNoise.play` 的限制：再次打開背景噪音或插件開關時重新執行 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | BackgroundNoise — PluginUi | 依賴 | 2.1 從行為（無法播放時顯示訊息，成功後移除） → 2.2 否 | — |
| L2 | PluginUi — BackgroundNoise | 依賴 | 2.1 從行為（按「重試」） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class BackgroundNoise {
    unplayable: bool
    +retry()
  }
  class PluginUi {
    +showNoiseFailure()
    +clearNoiseFailure()
  }
  BackgroundNoise ..> PluginUi : 無法播放時顯示訊息，成功後移除 [S199-L1]
  PluginUi ..> BackgroundNoise : 按「重試」 [S199-L2]
```

### S200

> 「FR-022：系統**必須**記住「快速切換」的開關，以及背景噪音的開關、種類與音量，換影片、開新分頁與重新開啟瀏覽器後維持不變，所有分頁共用；這些設定只在插件，**不得**出現在網站。」

**① 標註原文**

系統**必須**〔記住「快速切換」的開關，以及背景噪音的開關、種類與音量，換影片、開新分頁與重新開啟瀏覽器後維持不變〕侷限P1，〔所有分頁共用〕侷限P2；〔這些設定只在插件，**不得**出現在網站〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginDisplaySettings.remember` 的限制：也記住「快速切換」的開關，以及背景噪音的開關、種類與音量，換影片、開新分頁與重新開啟瀏覽器後維持不變 |
| P2 | 1.5 侷限（推論前提：共用同一份設定，已開著的其他分頁也依新的設定） | `PluginDisplaySettings` 的「快速切換」與背景噪音設定只有一份，所有分頁共用 |
| P3 | 1.5 侷限 | `PluginDisplaySettings` 的「快速切換」與背景噪音設定只在插件，不出現在網站 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S201

> 「邊界-1：影片播放結束後按 `A` 或 `S` 時：以最後一句為本句切換並播放；按 `D` 時不動作，顯示「已經是最後一句」。」

**① 標註原文**

〔影片播放結束後按 `A` 或 `S` 時：以最後一句為本句切換並播放〕侷限P1；〔按 `D` 時不動作，顯示「已經是最後一句」〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent` 的限制：影片播放結束後以最後一句為本句，切換並播放 |
| P2 | 1.5 侷限 | `QuickSwitch.goToNext` 的限制：影片播放結束後不動作，顯示「已經是最後一句」 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S202

> 「邊界-2：整份字幕都沒有人說話（例如只有「[Music]」）時：按 `A`、`S`、`D` 都不動作，顯示「沒有可以切換的句子」。」

無新增（整份字幕沒有任何一句時三個按鍵都不動作在 S184 抽出；提示「沒有可以切換的句子」在 S191 抽出；「[Music]」不算一句在 S181 抽出）。

### S203

> 「邊界-3：一條字幕同時有聲音標示與說話內容（例如「[Music] Hello everyone」）時：算一句。」

無新增（同一條中還有說話內容時仍算一句在 S181 抽出）。

### S204

> 「邊界-4：第一句從影片的最開頭就開始時：從影片的開頭播放，不提早。」

**① 標註原文**

〔第一句從影片的最開頭就開始時：從影片的開頭播放，不提早〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：切換到從影片最開頭就開始的第一句時，從影片的開頭播放，不提早 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S205

> 「邊界-6：使用者切換 YouTube 的字幕語言或軌道後按下按鍵時：以切換後的字幕決定上一句、本句與下一句。」

**① 標註原文**

〔使用者切換 YouTube 的字幕語言或軌道後按下按鍵時：以切換後的字幕決定上一句、本句與下一句〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：使用者切換 YouTube 的字幕語言或軌道後，以切換後的字幕決定上一句、本句與下一句 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S206

> 「邊界-7：翻譯尚未準備好、翻譯失敗、「顯示字幕翻譯」為關閉或 LinguaFlow 服務無法連線時：快速切換照常可用。」

**① 標註原文**

〔翻譯尚未準備好、翻譯失敗、「顯示字幕翻譯」為關閉或 LinguaFlow 服務無法連線時：快速切換照常可用〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：翻譯尚未準備好、翻譯失敗、「顯示字幕翻譯」為關閉或 LinguaFlow 服務無法連線時照常執行 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S207

> 「邊界-8：解釋面板因快速切換而關閉、滑鼠仍停在原本的詞上時：不會自己再開啟面板，滑鼠離開該詞再停留才會開啟。」

**① 標註原文**

〔解釋面板因快速切換而關閉、滑鼠仍停在原本的詞上時：不會自己再開啟面板，滑鼠離開該詞再停留才會開啟〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `ExplanationView.pointerMoved` 的限制：面板因快速切換而關閉後，滑鼠仍停在原本的詞上時不再開啟，離開該詞再停留才開啟 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S208

> 「邊界-9：設定面板開著時按 `A`、`S`、`D`：照常切換，設定面板維持開啟，設定不變。」

**① 標註原文**

設定面板開著時按 `A`、`S`、`D`：〔照常切換〕侷限P1，〔設定面板維持開啟〕侷限P2，〔設定不變〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：設定面板開著時照常執行 |
| P2 | 1.5 侷限 | `PluginUi.closeSettingsPanel` 的限制：觸發快速切換時不執行，設定面板維持開啟 |
| P3 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：不改變 `PluginDisplaySettings` 的設定 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S209

> 「邊界-10：插件開關為關閉時：設定面板仍可調整「快速切換」與背景噪音，插件開關開啟後才作用。」

**① 標註原文**

插件開關為關閉時：〔設定面板仍可調整「快速切換」與背景噪音〕侷限P1，〔插件開關開啟後才作用〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginDisplaySettings.setQuickSwitchEnabled`、`PluginDisplaySettings.setNoiseEnabled`、`PluginDisplaySettings.chooseNoiseType`、`PluginDisplaySettings.setNoiseVolume` 的限制：插件開關為關閉時仍可執行 |
| P2 | 1.5 侷限 | `PluginSwitch.turnOn` 的限制：執行後，插件開關關閉期間調整的「快速切換」與背景噪音設定才作用 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S210

> 「邊界-11：背景噪音為關閉時：種類與音量仍可調整並會記住，不會發出聲音。」

**① 標註原文**

背景噪音為關閉時：〔種類與音量仍可調整並會記住〕侷限P1，不會發出聲音。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginDisplaySettings.chooseNoiseType`、`PluginDisplaySettings.setNoiseVolume` 的限制：背景噪音為關閉時仍可執行並記住 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S211

> 「邊界-12：影片變速播放時：噪音的速度與大小不變。」

**① 標註原文**

影片變速播放時：〔噪音的速度〕侷限P1〔與大小不變〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `BackgroundNoise.play` 的限制：影片變速播放時，噪音的速度不變 |
| P2 | 1.5 侷限 | `BackgroundNoise.loudness` 的限制：不受影片的播放速度影響 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S212

> 「邊界-13：影片的人聲比一般影片大聲或小聲時：噪音不會自動跟著調整，由使用者調整噪音音量。」

**① 標註原文**

〔影片的人聲比一般影片大聲或小聲時：噪音不會自動跟著調整〕侷限P1，由使用者調整噪音音量。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `BackgroundNoise.loudness` 的限制：不隨影片人聲的大小自動調整 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S213

> 「邊界-15：多個分頁同時播放影片時：每個分頁依自己的影片播放噪音。」

**① 標註原文**

〔多個分頁同時播放影片時：每個分頁依自己的影片播放噪音〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `BackgroundNoise.play` 的限制：多個分頁同時播放影片時，每個分頁依自己的影片執行，互不影響 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S214

> 「邊界-16：瀏覽器在使用者操作頁面之前不准發出聲音時：不視為播放失敗，使用者第一次點擊頁面或按鍵後開始播放噪音。」

**① 標註原文**

⟨〔瀏覽器〕類別P1〔在使用者操作頁面之前不准發出聲音時〕行為P2⟩依賴L1：〔不視為播放失敗〕侷限P3，〔使用者第一次點擊頁面或按鍵後開始播放噪音〕侷限P4。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(a) 本系統讀取、不是本系統開發的外部軟體），屬於外部邊界 → 開一個邊界類別 | 邊界類別 `Browser` |
| P2 | 1.5 行為（BackgroundNoise.play 的互動） | `Browser.isSoundAllowed(): bool`：讀取瀏覽器目前准不准頁面發出聲音 |
| P3 | 1.5 侷限 | `BackgroundNoise.play` 的限制：`Browser.isSoundAllowed` 為假時不播放，也不視為無法播放，不顯示「無法播放背景噪音」 |
| P4 | 1.5 侷限 | `BackgroundNoise.play` 的限制：瀏覽器原本不准發出聲音時，使用者第一次點擊頁面或按鍵後開始執行 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | BackgroundNoise — Browser | 依賴 | 2.1 從行為（播放噪音時看瀏覽器准不准發出聲音） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Browser {
    +isSoundAllowed() bool
  }
  class BackgroundNoise
  BackgroundNoise ..> Browser : 播放噪音時看瀏覽器准不准發出聲音 [S214-L1]
  style Browser fill:#ffe08a,stroke:#b38600,color:#000
```

### S215

> 「邊界-17：用快速切換重聽或跳過時：重聽的時間照常計入學習時間，跳過的部分不計（20261125-220826/FR-048）。」

**① 標註原文**

用快速切換重聽或跳過時：〔重聽的時間照常計入學習時間〕侷限P1，〔跳過的部分不計〕侷限P2（20261125-220826/FR-048）。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `StudyTimer.count` 的限制：用快速切換重聽的時間照常計入 |
| P2 | 1.5 侷限 | `StudyTimer.count` 的限制：用快速切換跳過的部分不計入 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S216

> 「關鍵實體-顯示句：畫面上的一條字幕（20261218-234241/FR-001），有人說話的才是快速切換的單位。主要屬性：原文、出現與消失的時間、前後的順序、是否有人說話。」

**① 標註原文**

顯示句：畫面上的一條字幕（20261218-234241/FR-001），有人說話的才是快速切換的單位。主要屬性：原文、出現與消失的時間、〔前後的順序〕侷限P1、是否有人說話。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | 同一份字幕的 `DisplaySentence` 有前後的順序，依出現的時間排列 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S217

> 「關鍵實體-背景噪音：疊加在影片聲音上的循環聲音。主要屬性：種類（白噪音、咖啡廳人聲、街道、雨聲）、來源、授權。」

**① 標註原文**

背景噪音：疊加在影片聲音上的循環聲音。主要屬性：種類（白噪音、咖啡廳人聲、街道、雨聲）、〔來源〕屬性值P1、〔授權〕屬性值P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 屬性值 | 噪音種類表的來源（每一種各一個，原文沒有給值） |
| P2 | 1.2 否 → 1.4 屬性值 | 噪音種類表的授權（每一種各一個，原文沒有給值） |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

知識表：噪音種類表（`NoiseType` 的可能值）多出「來源」「授權」兩欄。

### S218

> 「關鍵實體-插件設定：在既有的「顯示字幕翻譯」之外，新增「快速切換」是否開啟、背景噪音是否開啟、噪音種類、噪音音量（百分比）。所有分頁共用，只存在插件。」

無新增（「顯示字幕翻譯」是既有的設定；「快速切換」是否開啟在 S189 抽出；背景噪音是否開啟、噪音種類與噪音音量在 S192 抽出；所有分頁共用、只存在插件在 S200 抽出）。

### S219

> 「邊界-18：噪音音量拖到底時：往左停在 0%，往右停在 100%，繼續往外拖也不變。」

無新增（拖到底時停在 0% 或 100% 在 S192 抽出）。

### S220

> 「邊界-19：影片沒有在播放時按「重試」：不播放噪音，「無法播放背景噪音」與「重試」維持顯示，影片恢復播放時再次嘗試播放。」

無新增（影片沒有在播放時按「重試」的結果與恢復播放時再次播放在 S199 抽出）。

### S221

> 「邊界-20：顯示「無法播放背景噪音」時關閉背景噪音或插件開關：訊息消失，再次打開時重新嘗試播放。」

無新增（關閉背景噪音或插件開關時移除訊息、再次打開時重新播放在 S199 抽出）。

---

## 二、需求檔：合併 main 後的範圍

### S222

> 「20261221-205519/FR-010：跟讀開啟時，`A`、`S`、`D` 的快速切換功能**必須**停用：`A` 與 `D` **不得**有任何跟讀或切換句子的效果，`S` **只能**作為「跳過這句」或「下一句」按鈕的按鍵（FR-005、FR-011），影片播放中按 `S` **不得**切換句子。關閉跟讀後，這三個按鍵**必須**恢復成快速切換的功能，其中 `S` 是重播本句。插件列出按鍵說明的地方**必須**同時寫出兩種模式的功能。」

**① 標註原文**

⟨〔跟讀開啟時〕行為P1，〔`A`、`S`、`D` 的快速切換功能**必須**停用〕侷限P2⟩依賴L1：〔`A` 與 `D` **不得**有任何跟讀或切換句子的效果〕侷限P3，〔`S` **只能**作為「跳過這句」或「下一句」按鈕的按鍵（FR-005、FR-011）〕侷限P4，〔影片播放中按 `S` **不得**切換句子〕侷限P5。〔關閉跟讀後，這三個按鍵**必須**恢復成快速切換的功能，其中 `S` 是重播本句〕侷限P6。〔插件列出按鍵說明的地方**必須**同時寫出兩種模式的功能〕侷限P7。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為（QuickSwitch.isTriggerable 的互動） | `Shadowing.isEnabled(): bool`：跟讀是否開啟；依 20261221-205519/FR-015，條件不成立而暫停作用的期間仍為開啟 |
| 待確認 | P1、P2 | Q4（預設），見待確認清單 |
| P2 | 1.5 侷限 | `QuickSwitch.isTriggerable` 的限制：跟讀開啟時為否 |
| P3 | 1.5 侷限 | `PluginUi.pressShadowingKey` 的限制：跟讀開啟時按 `A`、`D` 沒有任何跟讀或切換句子的效果 |
| P4 | 1.5 侷限（引用 S139：只在影片因跟讀而停下時有跟讀的效果） | `PluginUi.pressShadowingKey` 的限制：跟讀開啟時 `S` 只執行跳過這句或下一句 |
| P5 | 1.5 侷限 | `PluginUi.pressShadowingKey` 的限制：跟讀開啟、影片播放中按 `S` 不切換句子 |
| P6 | 1.5 侷限 | `QuickSwitch.goToPrevious`、`QuickSwitch.replayCurrent`、`QuickSwitch.goToNext` 的限制：關閉跟讀後恢復成按 `A`、`S`、`D` 時執行 |
| P7 | 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：同時列出跟讀開啟與關閉兩種模式的按鍵功能 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | QuickSwitch — Shadowing | 依賴 | 2.1 從行為（判斷能不能觸發時看跟讀是否開啟） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +isEnabled() bool
  }
  class QuickSwitch
  QuickSwitch ..> Shadowing : 判斷能不能觸發時看跟讀是否開啟 [S222-L1]
```

### S223

> 「使用者-1（2026-12-24）：關閉跟讀後，只有「快速切換」原本是開啟時，`S` 才重播本句。」

**① 標註原文**

〔關閉跟讀後，只有「快速切換」原本是開啟時，`S` 才重播本句〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S222-P6 → 1.5 侷限 | `QuickSwitch.replayCurrent` 的限制：關閉跟讀後，`PluginDisplaySettings.quickSwitchEnabled` 為真時才執行；跟讀開啟與關閉都不改變這個設定 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S224

> 「使用者-2（2026-12-24）：設定面板的按鍵說明下方多一行「跟讀時，S 是跳過這句或下一句，A、D 沒有作用」。」

**① 標註原文**

〔設定面板的按鍵說明下方多一行「跟讀時，S 是跳過這句或下一句，A、D 沒有作用」〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S222-P7 → 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：三個按鍵的說明下方列出「跟讀時，S 是跳過這句或下一句，A、D 沒有作用」 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

---

## 知識表

### 噪音種類表

背景噪音可以選的四種聲音。每一種各有一個來源與一個授權（S217-P1、S217-P2），需求原文沒有給值；選用的錄音與授權記在 [research.md](../research.md) 的 R-04。

| 名稱 | 來源與授權 | 出處 |
|---|---|---|
| 白噪音 (WHITE_NOISE) | 原文沒有給值 | S192-P10、S217-P1、S217-P2 |
| 咖啡廳人聲 (CAFE_CHATTER) | 原文沒有給值 | S192-P11、S217-P1、S217-P2 |
| 街道 (STREET) | 原文沒有給值 | S192-P12、S217-P1、S217-P2 |
| 雨聲 (RAIN) | 原文沒有給值 | S192-P13、S217-P1、S217-P2 |

---

## 追溯索引

每個元素第一次被抽出的句子。

| 元素 | 出處 |
|---|---|
| `QuickSwitch`、`DisplaySentence.isSpoken()`、`QuickSwitch.goToPrevious()`、`QuickSwitch.replayCurrent()`、`QuickSwitch.goToNext()`、PluginUi — QuickSwitch 依賴、QuickSwitch — DisplaySentence 依賴 | S181（補充：S182、S184） |
| `QuickSwitch.currentSentence()`、`SubtitleTrack.sentenceBefore()`、`SubtitleTrack.sentenceAfter()`、`Playback.position()`、QuickSwitch — SubtitleTrack 依賴、QuickSwitch — Playback 依賴 | S182 |
| `Playback.playFrom()`、BilingualSubtitle — QuickSwitch 依賴 | S183 |
| `SubtitleTrack.firstSentence()` | S184（補充：S191） |
| `QuickSwitch.isTriggerable()`、`PluginUi.isTyping()`、`PluginUi.isModifierPressed()`、`PluginDisplaySettings.quickSwitchEnabled`、QuickSwitch — PluginSwitch 依賴、QuickSwitch — PluginDisplaySettings 依賴、QuickSwitch — CaptionFeed 依賴 | S185（補充：S189） |
| `PluginUi.isKeyHeld()` | S186 |
| QuickSwitch — ExplanationView 依賴 | S187 |
| QuickSwitch — HoverPause 依賴 | S188 |
| `PluginDisplaySettings.setQuickSwitchEnabled()` | S189（補充：S190） |
| `PluginUi.showSwitchHint()` | S191 |
| `BackgroundNoise`、`PluginDisplaySettings.noiseEnabled`、`PluginDisplaySettings.setNoiseEnabled()`、`NoiseType`、`PluginDisplaySettings.noiseType`、`PluginDisplaySettings.chooseNoiseType()`、`PluginDisplaySettings.noiseVolume`、`PluginDisplaySettings.setNoiseVolume()` | S192 |
| `BackgroundNoise.play()`、`BackgroundNoise.stop()`、BackgroundNoise — PluginDisplaySettings 依賴、BackgroundNoise — PluginSwitch 依賴、BackgroundNoise — Playback 依賴 | S193 |
| `BackgroundNoise.loudness()`、`YouTube.volume()`、`YouTube.isMuted()`、BackgroundNoise — YouTube 依賴 | S195 |
| `BackgroundNoise.unplayable`、`PluginUi.showNoiseFailure()`、`BackgroundNoise.retry()`、`PluginUi.clearNoiseFailure()`、BackgroundNoise — PluginUi 依賴 | S199 |
| `Browser`、`Browser.isSoundAllowed()`、BackgroundNoise — Browser 依賴 | S214 |
| `Shadowing.isEnabled()`、QuickSwitch — Shadowing 依賴 | S222（補充：S223、S224） |

## 待確認清單

| # | 出處 | 狀態 | 問題 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|
| Q4 | S222 | 預設 | 跟讀開啟但暫停作用時（20261221-205519/FR-015，例如字幕被換成不是學習語言的語言），按 A、S、D 要不要恢復成快速切換？兩份規格都沒有明寫 | 不恢復，維持停用：「跟讀」仍顯示為開啟（FR-015），FR-010 寫跟讀開啟時停用、關閉後才恢復；程式目前也是這樣 | 恢復快速切換時，S222-P1、P2 改成看跟讀是否正在作用（`Shadowing.isActive`），暫停作用與恢復作用時都要更換按鍵的處理 | OOA |

已解決：Q1（噪音音量只用拖曳調整，拖到底時停在 0% 或 100%，使用者改寫先前「不接受、維持原狀」的答案，S192 重跑 2 改寫侷限，AC-07）、Q2（影片沒有在播放時按「重試」不播放，訊息維持，恢復播放時再次播放，使用者回答照預設，S199 重跑 1 補上侷限，AC-08）、Q3（關閉背景噪音或插件開關時移除訊息，再次打開時重新播放，使用者回答照預設，S199 重跑 1 補上侷限，AC-09）。
