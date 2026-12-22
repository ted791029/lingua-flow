# LinguaFlow — OOA 分析紀錄

- 需求來源：[需求.md](需求.md)
- 分析方法：物件導向分析：詳細思路圖
- 重跑 1（2026-12-22）：S138、S162；送回原因：使用者決定按「下一句」遇到沒有對白的字幕（例如「[Music]」）時播過去，依 FR-003、故事 1 情境 9 與 AC-02 釐清 FR-009 的「從下一句的開頭播放」（使用者）
- 重跑 2（2026-12-22）：S138、S162；送回原因：需求原文改寫（clarify-over-specs 把 FR-009、邊界-1 改成重跑 1 的讀法），引文與 ① 標註換成新原文，讀法不變，沒有新增的點與線（需求原文變更）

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

---

## 一、需求檔：20261221-205519-shadowing-mode

### S131

> 「FR-001：插件**必須**在播放器控制列提供「跟讀」開關，開啟後才進入跟讀模式，並看得出目前是開啟或關閉；使用者從未按過、或重新整理頁面後**必須**為關閉，換影片時**必須**維持原本的狀態。」

**① 標註原文**

⟨插件必須〔在播放器控制列提供「跟讀」開關〕行為P5⟩依賴L1，⟨〔開啟〕行為P2⟩依賴L2 〔後才進入〕侷限P6〔跟讀模式〕類別P1，並看得出〔目前是開啟或關閉〕屬性P4 行為P3；〔使用者從未按過、或重新整理頁面後必須為關閉〕侷限P7，〔換影片時必須維持原本的狀態〕侷限P8。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(b) 記錄目前是開啟或關閉） → 1.3 是（每個影片頁各有自己的跟讀，重新整理後重新開始） → 開新類別 | 類別 `Shadowing` |
| P2 | 1.5 行為 | `Shadowing.turnOn()` |
| P3 | 1.5 行為 | `Shadowing.turnOff()` |
| P4 | 1.2 否 → 1.4 開新屬性 | `Shadowing.enabled: bool` |
| P5 | 1.5 行為（Shadowing.turnOn 的互動） | `PluginUi.showShadowingSwitch(enabled: bool)`：在播放器控制列顯示「跟讀」開關與目前是開啟或關閉 |
| P6 | 1.5 侷限 | `Shadowing` 只有在 `enabled` 為真時才有跟讀的效果 |
| P7 | 1.5 侷限 | `Shadowing.enabled` 初始為關閉，重新整理頁面後也為關閉 |
| P8 | 1.5 侷限 | `Shadowing.enabled` 在換影片時維持原本的狀態 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Shadowing — PluginUi | 依賴 | 2.1 從行為（顯示跟讀開關） → 2.2 否 | — |
| L2 | PluginUi — Shadowing | 依賴 | 2.1 從行為（按下「跟讀」開啟或關閉） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +turnOn()
    +turnOff()
    enabled: bool
  }
  class PluginUi {
    +showShadowingSwitch(enabled: bool)
  }
  Shadowing ..> PluginUi : 顯示跟讀開關 [S131-L1]
  PluginUi ..> Shadowing : 按下「跟讀」開啟或關閉 [S131-L2]
  style Shadowing fill:#ffe08a,stroke:#b38600,color:#000
```

### S132

> 「FR-002：跟讀**只能**在以下條件同時成立時使用：插件開關為開啟、YouTube 字幕已打開且有內容、字幕語言是當前學習語言、不是 YouTube 自動翻譯的字幕、字幕語言與音軌語言相同、目前播放的音軌不是 YouTube 自動配音。這些條件與學習時間的計時條件（20261125-220826/FR-047）相同，音軌語言的取得方式依該需求，地區不同的同一語言依 20261125-220826/FR-057 視為相同；讀不到音軌語言或尚未選擇學習語言時視為不成立。任一條件不成立時**不得**開啟跟讀，關閉中的「跟讀」**必須**不能按，並說明是哪個條件不成立；跟讀已經開啟時依 FR-015。」

**① 標註原文**

〔跟讀只能在以下條件同時成立時使用：⟨插件開關為開啟⟩依賴L1、⟨YouTube 字幕已打開⟩依賴L2 且⟨有內容⟩依賴L3、字幕語言是⟨當前學習語言⟩依賴L4、不是 YouTube 自動翻譯的字幕、字幕語言與音軌語言相同、⟨目前播放的音軌不是 YouTube 自動配音⟩依賴L5〕侷限P2。〔這些條件與學習時間的計時條件（20261125-220826/FR-047）相同〕侷限P3，〔音軌語言的取得方式依該需求〕侷限P4，〔地區不同的同一語言依 20261125-220826/FR-057 ⟨視為相同⟩依賴L6〕侷限P5；〔讀不到音軌語言或尚未選擇學習語言時視為不成立〕侷限P6。〔任一條件不成立時不得開啟跟讀〕侷限P7，〔關閉中的「跟讀」必須不能按〕行為P8，並〔說明是哪個條件不成立〕行為P1；…

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性（衍生） | `Shadowing.unavailableReason(): string`：不成立的條件；全部成立時為空 |
| P2 | 1.5 侷限 | `Shadowing.unavailableReason` 的限制：插件開關為開啟、YouTube 字幕已打開且有內容、字幕語言是當前學習語言、不是自動翻譯的字幕、字幕語言與音軌語言相同、目前音軌不是自動配音，全部成立時才為空 |
| P3 | 1.5 侷限（引用 20261125-220826/FR-047：字幕有內容指整份字幕有內容；播放中切換音軌或字幕時依切換後的判定） | `Shadowing.unavailableReason` 的限制：兩句之間沒有字幕的空檔仍算有內容；切換音軌或字幕後依切換後的音軌與字幕判定 |
| P4 | 1.5 侷限（引用 20261125-220826/FR-047：音軌語言的取得順序） | `Shadowing.unavailableReason` 的限制：音軌語言依序取目前播放的音軌的語言、影片自動產生字幕的語言 |
| P5 | 1.5 侷限（引用 20261125-220826/FR-057：地區不同的同一語言歸為同一種） | `Shadowing.unavailableReason` 的限制：比對字幕語言、音軌語言與當前學習語言時，地區不同的同一語言視為相同（`Language.isSameAs`） |
| P6 | 1.5 侷限 | `Shadowing.unavailableReason` 的限制：兩種來源都讀不到音軌語言，或尚未選擇學習語言時，視為條件不成立 |
| P7 | 1.5 侷限 | `Shadowing.turnOn` 的限制：`Shadowing.unavailableReason` 不為空時不能執行，維持關閉 |
| P8 | 1.5 行為（Shadowing.unavailableReason 的互動） | `PluginUi.showShadowingUnavailable(reason: string)`：關閉中的「跟讀」不能按，並說明不成立的條件 |
| 待確認 | P1、P8 | Q1（預設），見待確認清單 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Shadowing — PluginSwitch | 依賴 | 2.1 從行為（判斷能不能使用） → 2.2 否 | — |
| L2 | Shadowing — CaptionFeed | 依賴 | 2.1 從行為（判斷能不能使用） → 2.2 否 | — |
| L3 | Shadowing — SubtitleTrack | 依賴 | 2.1 從行為（判斷能不能使用） → 2.2 否 | — |
| L4 | Shadowing — LanguagePreference | 依賴 | 2.1 從行為（判斷能不能使用） → 2.2 否 | — |
| L5 | Shadowing — AudioTrack | 依賴 | 2.1 從行為（判斷能不能使用） → 2.2 否 | — |
| L6 | Shadowing — Language | 依賴 | 2.1 從行為（比對語言） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +unavailableReason() string
  }
  class PluginUi {
    +showShadowingUnavailable(reason: string)
  }
  class PluginSwitch
  class CaptionFeed
  class SubtitleTrack
  class LanguagePreference
  class AudioTrack
  class Language
  Shadowing ..> PluginSwitch : 判斷能不能使用 [S132-L1]
  Shadowing ..> CaptionFeed : 判斷能不能使用 [S132-L2]
  Shadowing ..> SubtitleTrack : 判斷能不能使用 [S132-L3]
  Shadowing ..> LanguagePreference : 判斷能不能使用 [S132-L4]
  Shadowing ..> AudioTrack : 判斷能不能使用 [S132-L5]
  Shadowing ..> Language : 比對語言 [S132-L6]
```

### S133

> 「FR-003：開啟跟讀時，影片**必須**從目前這一句的開頭播放；目前沒有句子時從接下來的第一句開始。播完一句後影片**必須**自動暫停。本規格的「一句」是一個跟讀句：通常是一條顯示句（20261218-234241/FR-001），依 FR-036 自動併入或依 FR-025 合併時，是相連的多條顯示句；一個字幕句被切成多條顯示句時，**必須**每條各停一次。只有音樂、音效說明等沒有對白的字幕，**必須**直接播過去，不停下。」

**① 標註原文**

〔開啟跟讀時，影片必須從⟨目前這一句⟩關聯L1 的開頭播放；目前沒有句子時從接下來的第一句開始〕侷限P2。⟨〔從…開頭播放〕行為P3⟩依賴L3，⟨〔目前〕屬性P4 有沒有句子⟩依賴L4；這一句的〔開頭〕屬性P5。〔播完一句後〕屬性P6 侷限P8〔影片必須自動暫停〕行為P7。本規格的「一句」是一個〔跟讀句〕類別P1：⟨通常是一條顯示句…是相連的多條顯示句⟩關聯L2；〔一個字幕句被切成多條顯示句時，必須每條各停一次〕侷限P9。〔只有音樂、音效說明等沒有對白的字幕〕屬性P10，〔必須直接播過去，不停下〕侷限P11。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(b) 每一句各由不同的一條或相連的多條顯示句組成，各有自己的開頭與結束） → 1.3 是（一部影片有很多句） → 開新類別 | 類別 `ShadowingSentence` |
| P2 | 1.5 侷限 | `Shadowing.turnOn` 的限制：從目前這一句的開頭播放；目前沒有句子時從接下來的第一句開始 |
| P3 | 1.5 行為（Shadowing.turnOn 的互動） | `Playback.playFrom(time: number)` |
| P4 | 1.2 否 → 1.4 開新屬性（衍生） | `Playback.currentTime(): number`：影片目前播放到的時間，用來找出目前這一句 |
| P5 | 1.2 否 → 1.4 開新屬性（衍生） | `ShadowingSentence.startTime(): number`：第一條顯示句的開始時間 |
| P6 | 1.2 否 → 1.4 開新屬性（衍生） | `ShadowingSentence.endTime(): number`：最後一條顯示句的結束時間 |
| P7 | 1.5 行為 | `Shadowing.stopAtSentenceEnd()`：以 `Playback.pause` 暫停影片 |
| P8 | 1.5 侷限 | `Shadowing.stopAtSentenceEnd` 的限制：跟讀開啟且播放到目前這一句的 `ShadowingSentence.endTime` 時自動執行 |
| P9 | 1.5 侷限 | `Shadowing.stopAtSentenceEnd` 的限制：一個字幕句被切成多條顯示句時，每條各停一次 |
| P10 | 1.2 否 → 1.4 開新屬性（衍生） | `DisplaySentence.hasDialogue(): bool`：原文只有音樂、音效說明等時為否 |
| P11 | 1.5 侷限 | `Shadowing.stopAtSentenceEnd` 的限制：`DisplaySentence.hasDialogue` 為否的字幕直接播過去，不停下 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Shadowing — ShadowingSentence | 關聯 | 2.1 從行為（開啟跟讀） → 2.2 是（播完這一句時要自動暫停，播放期間要記住目前這一句） → 2.3 HAS-A → 2.3.1 是（原文沒說關閉跟讀後句子就不存在） → 2.3.2 否（原文沒說操作句子要經過跟讀） → 2.4（跟讀同一時間最多 1 個目前這一句，沒有句子時為 0；原文沒說一句對應幾個跟讀；原文沒有句子要找到跟讀的地方） → 2.5 否 | Shadowing * → ShadowingSentence（目前這一句）0..1 |
| L2 | ShadowingSentence — DisplaySentence | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（顯示句在沒有跟讀時也存在） → 2.3.2 否（原文沒說操作顯示句要經過跟讀句） → 2.4（每一句由 1 條或相連的多條顯示句組成；原文沒說一條顯示句屬於幾個跟讀句；原文沒有顯示句要找到跟讀句的地方） → 2.5 否 | ShadowingSentence * → DisplaySentence 1..* |
| L3 | Shadowing — Playback | 依賴 | 2.1 從行為（從句子開頭播放、播完暫停） → 2.2 否 | — |
| L4 | Shadowing — DisplaySentence | 依賴 | 2.1 從行為（找出目前或接下來的一句） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class ShadowingSentence {
    +startTime() number
    +endTime() number
  }
  class Playback {
    +playFrom(time: number)
    +currentTime() number
  }
  class Shadowing {
    +stopAtSentenceEnd()
  }
  class DisplaySentence {
    +hasDialogue() bool
  }
  Shadowing "*" --> "0..1" ShadowingSentence : 目前這一句 [S133-L1]
  ShadowingSentence "*" --> "1..*" DisplaySentence : [S133-L2]
  Shadowing ..> Playback : 從句子開頭播放、播完暫停 [S133-L3]
  Shadowing ..> DisplaySentence : 找出目前或接下來的一句 [S133-L4]
  style ShadowingSentence fill:#ffe08a,stroke:#b38600,color:#000
```

### S134

> 「FR-036：只有 2 個單字以下的顯示句**必須**自動和下一條顯示句併成一句，播完才停下；不以空白分隔單字的語言（例如日文、中文）以詞計算，詞的切法與點選單字相同（20261125-220826/FR-019）；下一條也在 2 個單字以下時繼續往後併，直到併入超過 2 個單字的一條為止。後面沒有顯示句，或與下一條的間隔超過 3 秒時，**必須**在已併入的最後一條結束時停下。「重播」「對答案」與切換到下一句都**必須**以併成的整句為對象。」

**① 標註原文**

〔只有 2 個單字以下的顯示句〕侷限P2 必須〔自動和下一條顯示句併成一句〕行為P1，〔播完才停下〕侷限P3；〔不以空白分隔單字的語言（例如日文、中文）以詞計算，詞的切法與點選單字相同（20261125-220826/FR-019）〕侷限P4；〔下一條也在 2 個單字以下時繼續往後併，直到併入超過 2 個單字的一條為止〕侷限P5。〔後面沒有顯示句，或與下一條的間隔超過 3 秒時，必須在已併入的最後一條結束時停下〕侷限P6 屬性P7。〔「重播」〕行為P8〔「對答案」〕行為P9 與〔切換到下一句〕行為P10〔都必須以併成的整句為對象〕侷限P11。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `ShadowingSentence.absorbShortSentences(following: DisplaySentence[*])`：把後面相連的顯示句併入這一句 |
| P2 | 1.5 侷限 | `ShadowingSentence.absorbShortSentences` 的限制：顯示句只有 2 個單字以下時自動執行 |
| P3 | 1.5 侷限 | `Shadowing.stopAtSentenceEnd` 的限制：併成一句時，播完整句才停下，中間不停 |
| P4 | 1.5 侷限（引用 20261125-220826/FR-019：以有完整意思的詞為單位，動詞與它的詞尾變化視為同一個詞） | `ShadowingSentence.absorbShortSentences` 的限制：單字數以 `DisplaySentence.getWords` 計算；不以空白分隔單字的語言以詞計算，動詞與它的詞尾變化算一個詞 |
| P5 | 1.5 侷限 | `ShadowingSentence.absorbShortSentences` 的限制：下一條也在 2 個單字以下時繼續往後併，直到併入超過 2 個單字的一條為止 |
| P6 | 1.5 侷限 | `ShadowingSentence.absorbShortSentences` 的限制：後面沒有顯示句，或與下一條的間隔超過 3 秒時不再併入，在已併入的最後一條結束時停下 |
| P7 | 1.2 否 → 1.4 開新屬性（衍生） | `DisplaySentence.gapTo(next: DisplaySentence): number`：這一條結束到下一條開始的秒數 |
| P8 | 1.5 行為 | `Shadowing.replay()` |
| P9 | 1.5 行為 | `Shadowing.showAnswer()` |
| P10 | 1.5 行為 | `Shadowing.goToNext()` |
| P11 | 1.5 侷限 | `Shadowing.replay`、`Shadowing.showAnswer`、`Shadowing.goToNext` 的限制：以併成的整句為對象 |
| 待確認 | P1、P5、P6 | Q2（預設），見待確認清單 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class ShadowingSentence {
    +absorbShortSentences(following: DisplaySentence[*])
  }
  class DisplaySentence {
    +gapTo(next: DisplaySentence) number
  }
  class Shadowing {
    +replay()
    +showAnswer()
    +goToNext()
  }
```

### S135

> 「FR-004：跟讀開啟時，從一句開始播放到使用者按「對答案」為止，插件**不得**顯示原文、翻譯與翻譯相關的提示，重播時相同。」

**① 標註原文**

〔跟讀開啟時，從一句開始播放到使用者按「對答案」為止〕屬性P1，⟨插件〔不得顯示原文、翻譯〕行為P2⟩依賴L1〔與翻譯相關的提示〕侷限P3，〔重播時相同〕侷限P4。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性（衍生） | `Shadowing.isSubtitleHidden(): bool`：跟讀開啟時，從一句開始播放到按「對答案」為止為真 |
| P2 | 1.5 行為（BilingualSubtitle.show 的互動） | `SubtitleScreen.hideSubtitle()`：藏住畫面上的原文與翻譯 |
| P3 | 1.5 侷限 | `BilingualSubtitle.show` 的限制：`Shadowing.isSubtitleHidden` 為真時不顯示原文、翻譯與翻譯相關的提示 |
| P4 | 1.5 侷限 | `Shadowing.isSubtitleHidden` 的限制：重播時同樣為真，直到再按「對答案」 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | BilingualSubtitle — Shadowing | 依賴 | 2.1 從行為（顯示字幕） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +isSubtitleHidden() bool
  }
  class SubtitleScreen {
    +hideSubtitle()
  }
  class BilingualSubtitle
  BilingualSubtitle ..> Shadowing : 顯示字幕 [S135-L1]
```

### S136

> 「FR-006：按「重播」時，**必須**從本句的開頭再播一次，播完再次停下讓使用者跟讀；已顯示結果時，**必須**先藏住原文與翻譯，並恢復成剛停下時的提示與按鈕。」

**① 標註原文**

按「重播」時，〔必須從本句的開頭再播一次，播完再次停下讓使用者跟讀〕侷限P4；⟨已顯示〔結果〕類別P1⟩關聯L1 時，〔必須先藏住〕行為P5 侷限P6〔原文〕屬性P2 與〔翻譯〕屬性P3，並〔恢復成剛停下時的提示與按鈕〕行為P7 侷限P8。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(b) 每次的結果各有自己的原文與翻譯） → 1.3 是（每次對答案各有一個結果） → 開新類別 | 類別 `ShadowingResult` |
| P2 | 1.2 否 → 1.4 開新屬性 | `ShadowingResult.original: string` |
| P3 | 1.2 否 → 1.4 開新屬性 | `ShadowingResult.translation: string` |
| P4 | 1.5 侷限 | `Shadowing.replay` 的限制：從本句的 `ShadowingSentence.startTime` 再播一次，播完再次執行 `Shadowing.stopAtSentenceEnd` |
| P5 | 1.5 行為（Shadowing.replay 的互動） | `PluginUi.hideShadowingResult()`：藏住結果的原文與翻譯 |
| P6 | 1.5 侷限 | `Shadowing.replay` 的限制：已顯示結果時，先藏住原文與翻譯再播放 |
| P7 | 1.5 行為（Shadowing.stopAtSentenceEnd 的互動） | `PluginUi.showShadowingPrompt()`：顯示剛停下時的提示與按鈕 |
| P8 | 1.5 侷限 | `Shadowing.replay` 的限制：已顯示結果時，提示與按鈕恢復成剛停下時的樣子 |
| 待確認 | P7、P8 | Q3（預設），見待確認清單 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Shadowing — ShadowingResult | 關聯 | 2.1 從行為（對答案） → 2.2 是（按「重播」時要知道是否已顯示結果，才能先藏住） → 2.3 HAS-A → 2.3.1 是（原文沒說結果隨跟讀消失） → 2.3.2 否（原文沒說操作結果要經過跟讀） → 2.4（還沒對答案時沒有結果，對答案後有 1 個；原文沒說一個結果對應幾個跟讀；原文沒有結果要找到跟讀的地方） → 2.5 否 | Shadowing * → ShadowingResult 0..1 |

**④ 本句增量圖**

```mermaid
classDiagram
  class ShadowingResult {
    original: string
    translation: string
  }
  class PluginUi {
    +hideShadowingResult()
    +showShadowingPrompt()
  }
  class Shadowing
  Shadowing "*" --> "0..1" ShadowingResult : [S136-L1]
  style ShadowingResult fill:#ffe08a,stroke:#b38600,color:#000
```

### S137

> 「FR-007：按「對答案」時，**必須**顯示本句的原文與所屬字幕句的翻譯；「顯示字幕翻譯」為關閉時（20261218-234241/FR-014）只顯示原文。顯示結果後，按鈕的位置與按鍵**必須**不變，「對答案」**必須**不能按，直到影片再次播放；「跳過這句」改為「下一句」。」

**① 標註原文**

按「對答案」時，⟨〔必須顯示〕行為P1 侷限P2〔本句的原文〕屬性P3⟩依賴L1 與⟨〔所屬字幕句的翻譯〕屬性P4⟩關聯L2；⟨〔「顯示字幕翻譯」為關閉時（20261218-234241/FR-014）只顯示原文〕侷限P5 侷限P6⟩依賴L3。〔顯示結果後，按鈕的位置與按鍵必須不變〕侷限P7，〔「對答案」必須不能按，直到影片再次播放〕侷限P8；〔「跳過這句」改為「下一句」〕侷限P9。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為（Shadowing.showAnswer 的互動） | `PluginUi.showShadowingResult(result: ShadowingResult)` |
| P2 | 1.5 侷限 | `Shadowing.showAnswer` 的限制：結果包含本句的原文與所屬字幕句的翻譯 |
| P3 | 1.2 否 → 1.4 開新屬性（衍生） | `ShadowingSentence.original(): string`：依序相連各條顯示句的原文 |
| P4 | 1.2 否 → 1.4 開新屬性（衍生） | `ShadowingSentence.translations(): string[*]`：每個所屬字幕句的整句翻譯 |
| P5 | 1.5 侷限 | `Shadowing.showAnswer` 的限制：`PluginDisplaySettings.isTranslationShown` 為否時只顯示原文 |
| P6 | 1.5 侷限（引用 20261218-234241/FR-014：不顯示翻譯相關的提示；切換立即生效） | `PluginUi.showShadowingResult` 的限制：顯示字幕翻譯為關閉時也不顯示翻譯相關的提示；顯示結果期間切換時立即依新設定顯示 |
| P7 | 1.5 侷限 | `PluginUi.showShadowingResult` 的限制：顯示結果後，按鈕的位置與按鍵不變 |
| P8 | 1.5 侷限 | `Shadowing.showAnswer` 的限制：顯示結果後不能再執行，「對答案」不能按，直到影片再次播放 |
| P9 | 1.5 侷限 | `PluginUi.showShadowingResult` 的限制：「跳過這句」改為「下一句」 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | PluginUi — ShadowingResult | 依賴 | 2.1 從行為（顯示結果） → 2.2 否 | — |
| L2 | ShadowingSentence — SubtitleSentence | 關聯（衍生） | 2.1 需求定義 → 2.3 HAS-A（衍生：可由 S133-L2 的顯示句與它所屬的字幕句推得，不另畫） | — |
| L3 | Shadowing — PluginDisplaySettings | 依賴 | 2.1 從行為（對答案） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginUi {
    +showShadowingResult(result: ShadowingResult)
  }
  class ShadowingSentence {
    +original() string
    +translations() string[*]
  }
  class ShadowingResult
  class Shadowing
  class PluginDisplaySettings
  PluginUi ..> ShadowingResult : 顯示結果 [S137-L1]
  Shadowing ..> PluginDisplaySettings : 對答案 [S137-L3]
```

### S138

> 「FR-009：按「跳過這句」或「下一句」時，不論念了沒有，**必須**從停下的位置接著往後播放，播完下一句才停下；中間經過沒有對白的字幕（例如「[Music]」）**不得**停下，也不算一句。沒有下一句時按鈕**必須**不能按。」

**① 標註原文**

按「跳過這句」或「下一句」時，〔不論念了沒有，必須從停下的位置接著往後播放，播完下一句才停下；中間經過沒有對白的字幕（例如「[Music]」）不得停下，也不算一句〕侷限P1 侷限P4。〔沒有下一句〕屬性P2〔時按鈕必須不能按〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `Shadowing.goToNext` 的限制：不論念了沒有，都從下一句的 `ShadowingSentence.startTime` 播放 |
| P2 | 1.2 否 → 1.4 開新屬性（衍生） | `Shadowing.hasNext(): bool`：目前這一句之後還有沒有下一句 |
| P3 | 1.5 侷限 | `Shadowing.goToNext` 的限制：`Shadowing.hasNext` 為否時不能執行，按鈕不能按 |
| P4 | 1.5 侷限（引用 S133：沒有對白的字幕直接播過去；FR-003、故事 1 情境 9 與 AC-02 的讀法） | 〔重跑 1：按「下一句」遇到沒有對白的字幕要不要播過去，使用者已決定播過去〕`Shadowing.goToNext` 的限制：「從下一句的開頭播放」釐清為從目前停下的位置接著往後播放，中間經過沒有對白的字幕不停下、也不算一句，播完下一個有對白的跟讀句才停下；取代 P1 從下一句 `ShadowingSentence.startTime` 播放的讀法 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +hasNext() bool
  }
```

### S139

> 「FR-011：`Space`、`Q`、`R` 與 `S` **只能**在影片因跟讀而停下時有跟讀的效果，此時**不得**同時觸發 YouTube 原本的功能；對應的按鈕不能按時，按鍵**不得**有任何作用，也**不得**觸發 YouTube 原本的功能。其他時候 `Space`、`Q` 與 `R` **必須**照原本的用途，`S` 依 FR-010。正在輸入文字、同時按著 `Ctrl`、`Alt`、`Shift` 或 `Win`、或正在播放廣告時，跟讀的按鍵都**不得**觸發；按住不放**只能**算一次。」

**① 標註原文**

〔`Space`、`Q`、`R` 與 `S`〕行為P1 只能在〔影片因跟讀而停下〕屬性P2〔時有跟讀的效果〕侷限P3，〔此時不得同時觸發 YouTube 原本的功能〕侷限P4；〔對應的按鈕不能按時，按鍵不得有任何作用，也不得觸發 YouTube 原本的功能〕侷限P5。〔其他時候 `Space`、`Q` 與 `R` 必須照原本的用途〕侷限P6，〔`S` 依 FR-010〕侷限P7。〔正在輸入文字、同時按著 `Ctrl`、`Alt`、`Shift` 或 `Win`、或正在播放廣告時，跟讀的按鍵都不得觸發〕侷限P8；〔按住不放只能算一次〕侷限P9。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `Shadowing.pressKey(key: string, typing: bool, modifierDown: bool, repeated: bool): bool`：執行按鍵對應的跟讀操作，回傳這次按鍵是否不再交給 YouTube |
| P2 | 1.2 否 → 1.4 開新屬性 | `Shadowing.pausedByShadowing: bool`：影片目前是因跟讀而停下 |
| P3 | 1.5 侷限（推論前提：按鍵與按鈕的對應取自 spec.md 的 FR-005，`Space` 是重播、`R` 是對答案、`S` 是跳過這句或下一句） | `Shadowing.pressKey` 的限制：`Shadowing.pausedByShadowing` 為真時才有跟讀的效果 |
| P4 | 1.5 侷限 | `Shadowing.pressKey` 的限制：有跟讀的效果時，不同時觸發 YouTube 原本的功能 |
| P5 | 1.5 侷限 | `Shadowing.pressKey` 的限制：影片因跟讀而停下、對應的按鈕不能按時，沒有任何作用，也不觸發 YouTube 原本的功能 |
| P6 | 1.5 侷限 | `Shadowing.pressKey` 的限制：影片不是因跟讀而停下時，`Space`、`Q` 與 `R` 照原本的用途 |
| P7 | 1.5 侷限（引用 FR-010，原文取自 spec.md：跟讀開啟時 `S` 只能作為「跳過這句」或「下一句」的按鍵） | `Shadowing.pressKey` 的限制：跟讀開啟、影片播放中按 `S` 不切換句子 |
| P8 | 1.5 侷限 | `Shadowing.pressKey` 的限制：正在輸入文字、同時按著 `Ctrl`、`Alt`、`Shift` 或 `Win`、或 `Playback.isAdPlaying` 為真時，不觸發跟讀的效果 |
| P9 | 1.5 侷限 | `Shadowing.pressKey` 的限制：按住不放只算一次 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +pressKey(key: string, typing: bool, modifierDown: bool, repeated: bool) bool
    pausedByShadowing: bool
  }
```

### S140

> 「FR-012：影片因跟讀而停下時，滑鼠移入或移出字幕的位置**不得**讓影片繼續播放。這是 20261125-220826/FR-013 的例外。」

**① 標註原文**

⟨〔影片因跟讀而停下時，滑鼠移入或移出字幕的位置不得讓影片繼續播放〕侷限P1⟩依賴L1。…

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限（20261125-220826/FR-013 滑鼠離開時繼續播放的例外） | `HoverPause.pointerEntered`、`HoverPause.pointerLeft` 的限制：`Shadowing.pausedByShadowing` 為真時不讓影片繼續播放 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | HoverPause — Shadowing | 依賴 | 2.1 從行為（滑鼠移入或移出字幕） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class HoverPause
  class Shadowing
  HoverPause ..> Shadowing : 滑鼠移入或移出字幕 [S140-L1]
```

### S141

> 「FR-013：跟讀開啟時**不得**查詢解釋或加入單字庫：滑鼠停在結果的原文上、點選或選取文字，都**不得**開啟解釋面板，原文也**不得**依單字庫的狀態標色。開啟跟讀時解釋面板已經開啟的，**必須**先關閉。這是 20261125-220826/FR-018、20261125-220826/FR-026 與 20261125-220826/FR-028 的例外；關閉跟讀後，以及跟讀依 FR-015 暫停作用、字幕恢復平常顯示的期間，**必須**恢復這些功能。」

**① 標註原文**

跟讀開啟時不得⟨查詢解釋⟩依賴L1 或⟨〔加入單字庫〕侷限P2⟩依賴L2：〔滑鼠停在結果的原文上、點選或選取文字，都不得開啟解釋面板〕侷限P1，⟨〔原文也不得依單字庫的狀態標色〕侷限P3⟩依賴L3。⟨〔開啟跟讀時解釋面板已經開啟的，必須先關閉〕侷限P4⟩依賴L4。…；〔關閉跟讀後，以及跟讀〕屬性P7 依 FR-015 〔暫停作用〕行為P5、〔字幕恢復平常顯示〕侷限P9〔的期間〕屬性P6，〔必須恢復這些功能〕侷限P8。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限（20261125-220826/FR-018、FR-026 的例外） | `ExplanationView.lookUp`、`ExplanationView.selectPhrase`、`ExplanationView.pointerMoved` 的限制：`Shadowing.isActive` 為真時，停留、點選或選取文字都不開啟解釋面板 |
| P2 | 1.5 侷限（20261125-220826/FR-028 的例外） | `VocabularyCollector.offer`、`VocabularyCollector.add` 的限制：`Shadowing.isActive` 為真時不執行 |
| P3 | 1.5 侷限 | `VocabularyMarker.highlight` 的限制：`Shadowing.isActive` 為真時不標色，包含結果的原文 |
| P4 | 1.5 侷限 | `Shadowing.turnOn` 的限制：`ExplanationView.isOpen` 為真時先執行 `ExplanationView.close` |
| P5 | 1.5 行為 | `Shadowing.suspend()`：`Shadowing.suspended` 改為真 |
| P6 | 1.2 否 → 1.4 開新屬性 | `Shadowing.suspended: bool` |
| P7 | 1.2 否 → 1.4 開新屬性（衍生） | `Shadowing.isActive(): bool`：跟讀開啟且沒有暫停作用 |
| P8 | 1.5 侷限 | `Shadowing.isActive` 的限制：關閉跟讀後與暫停作用期間為否，查詢解釋、加入單字庫與標色恢復 |
| P9 | 補充 S135-P1 → 1.5 侷限 | `Shadowing.isSubtitleHidden` 的限制：暫停作用期間為否，字幕恢復平常的顯示 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | ExplanationView — Shadowing | 依賴 | 2.1 從行為（開啟解釋面板） → 2.2 否 | — |
| L2 | VocabularyCollector — Shadowing | 依賴 | 2.1 從行為（加入單字庫） → 2.2 否 | — |
| L3 | VocabularyMarker — Shadowing | 依賴 | 2.1 從行為（標色） → 2.2 否 | — |
| L4 | Shadowing — ExplanationView | 依賴 | 2.1 從行為（開啟跟讀） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +suspend()
    suspended: bool
    +isActive() bool
  }
  class ExplanationView
  class VocabularyCollector
  class VocabularyMarker
  ExplanationView ..> Shadowing : 開啟解釋面板 [S141-L1]
  VocabularyCollector ..> Shadowing : 加入單字庫 [S141-L2]
  VocabularyMarker ..> Shadowing : 標色 [S141-L3]
  Shadowing ..> ExplanationView : 開啟跟讀 [S141-L4]
```

### S142

> 「FR-014：關閉跟讀或插件開關時，提示、按鈕與結果**必須**立刻消失，影片**必須**停在原處；只關閉跟讀時字幕**必須**恢復平常的顯示。關閉插件開關後再打開，跟讀**必須**為關閉。」

**① 標註原文**

〔關閉跟讀或插件開關時〕侷限P1，〔提示、按鈕與結果必須立刻消失〕侷限P2，〔提示、按鈕與結果〕行為P3 消失，〔影片必須停在原處〕侷限P4；⟨〔只關閉跟讀時字幕必須恢復平常的顯示〕侷限P5⟩依賴L1。〔關閉插件開關後再打開，跟讀必須為關閉〕侷限P6。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S131-P3 → 1.5 侷限 | `Shadowing.turnOff` 的限制：使用者關閉跟讀時執行，插件開關關閉時也執行 |
| P2 | 補充 S131-P3 → 1.5 侷限 | `Shadowing.turnOff` 的限制：跟讀的提示、按鈕與結果立刻消失 |
| P3 | 1.5 行為（Shadowing.turnOff 的互動） | `PluginUi.hideShadowing()`：移除跟讀的提示、按鈕與結果 |
| P4 | 補充 S131-P3 → 1.5 侷限 | `Shadowing.turnOff` 的限制：影片停在原處，不繼續播放 |
| P5 | 補充 S131-P3 → 1.5 侷限 | `Shadowing.turnOff` 的限制：只關閉跟讀、插件開關仍開啟時，字幕恢復平常的顯示 |
| P6 | 補充 S131-P2 → 1.5 侷限 | `Shadowing.turnOn` 的限制：插件開關關閉後再打開時不自動執行，跟讀維持關閉 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Shadowing — BilingualSubtitle | 依賴 | 2.1 從行為（恢復字幕平常的顯示） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginUi {
    +hideShadowing()
  }
  class Shadowing
  class BilingualSubtitle
  Shadowing ..> BilingualSubtitle : 恢復字幕平常的顯示 [S142-L1]
```

### S143

> 「FR-015：跟讀開啟中，FR-002 除插件開關以外的條件變成不成立時，跟讀**必須**暫停作用、字幕恢復平常的顯示並說明原因；影片因跟讀而停下時**必須**停在原處。暫停作用期間「跟讀」**必須**維持顯示為開啟，且可以關閉。條件恢復後，**必須**從目前這一句接著進行：影片停在原處時，依 FR-006 從本句的開頭重播一次，播完停下；影片正在播放時，播完這一句再停下。插件開關關閉時依 FR-014。播放廣告時**不得**因跟讀停下廣告，也**不得**顯示跟讀的提示、按鈕與結果；廣告結束後**必須**接著進行。」

**① 標註原文**

〔跟讀開啟中，FR-002 除插件開關以外的條件變成不成立時，跟讀必須暫停作用〕侷限P1、〔字幕恢復平常的顯示並說明原因〕侷限P2；〔影片因跟讀而停下時必須停在原處〕侷限P3。〔暫停作用期間「跟讀」必須維持顯示為開啟〕侷限P4，〔且可以關閉〕侷限P5。〔條件恢復後，必須從目前這一句接著進行〕行為P6：〔影片停在原處時，依 FR-006 從本句的開頭重播一次，播完停下〕侷限P7；〔影片正在播放時，播完這一句再停下〕侷限P8。〔插件開關關閉時依 FR-014〕侷限P9。〔播放廣告時不得因跟讀停下廣告〕侷限P10，〔也不得顯示跟讀的提示、按鈕與結果〕侷限P11；〔廣告結束後必須接著進行〕侷限P12。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S141-P5 → 1.5 侷限（引用 S132：插件開關以外的條件） | `Shadowing.suspend` 的限制：跟讀開啟中，下列任一條件變成不成立時執行：YouTube 字幕已打開且有內容、字幕語言是當前學習語言、不是 YouTube 自動翻譯的字幕、字幕語言與音軌語言相同（地區不同的同一語言視為相同）、目前播放的音軌不是 YouTube 自動配音；讀不到音軌語言或尚未選擇學習語言視為不成立 |
| P2 | 補充 S141-P5 → 1.5 侷限 | `Shadowing.suspend` 的限制：字幕恢復平常的顯示，並以 `Shadowing.unavailableReason` 說明是哪個條件不成立 |
| P3 | 補充 S141-P5 → 1.5 侷限 | `Shadowing.suspend` 的限制：影片因跟讀而停下時停在原處，不繼續播放 |
| P4 | 補充 S141-P5 → 1.5 侷限 | `Shadowing.suspend` 的限制：不關閉跟讀，「跟讀」維持顯示為開啟 |
| P5 | 補充 S131-P3 → 1.5 侷限 | `Shadowing.turnOff` 的限制：暫停作用期間也可以執行 |
| P6 | 1.5 行為 | `Shadowing.resume()`：`Shadowing.suspended` 改為否，從目前這一句接著進行 |
| P7 | 1.5 侷限（引用 S136：從本句的開頭再播一次，播完再次停下；已顯示結果時先藏住原文與翻譯，恢復成剛停下時的提示與按鈕） | `Shadowing.resume` 的限制：條件恢復時影片停在原處的，執行 `Shadowing.replay`，從本句的開頭重播一次，播完停下；已顯示結果時先藏住原文與翻譯，恢復成剛停下時的提示與按鈕 |
| P8 | 1.5 侷限 | `Shadowing.resume` 的限制：條件恢復時影片正在播放的，不重播，播完目前這一句再停下 |
| P9 | 補充 S141-P5 → 1.5 侷限（引用 S142：關閉插件開關時跟讀關閉） | `Shadowing.suspend` 的限制：插件開關關閉時不執行，改為執行 `Shadowing.turnOff` |
| P10 | 補充 S133-P7 → 1.5 侷限 | `Shadowing.stopAtSentenceEnd` 的限制：播放廣告時不執行，不停下廣告 |
| P11 | 1.5 侷限 | `Shadowing` 在播放廣告時不顯示跟讀的提示、按鈕與結果 |
| P12 | 1.5 侷限 | `Shadowing.resume` 的限制：廣告結束後也執行 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +resume()
  }
```

### S144

> 「FR-016：瀏覽器還沒有麥克風權限時，使用者第一次按「開始錄音」**必須**由瀏覽器要求麥克風權限，允許後直接開始錄音，不允許時依 FR-023。插件**不得**另外顯示聲音傳送的說明或詢問是否同意；開啟跟讀時**不得**要求權限。」

**① 標註原文**

〔瀏覽器〕✗還沒有〔麥克風〕類別P1〔權限〕行為P2 時，使用者第一次按⟨「〔開始〕行為P4〔錄音〕類別P3」必須由瀏覽器〔要求麥克風權限〕行為P5⟩依賴L1，〔允許後直接開始錄音〕侷限P6，不允許時依 FR-023。插件〔不得另外顯示聲音傳送的說明或詢問是否同意〕侷限P7；〔開啟跟讀時不得要求權限〕侷限P8。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| ✗ | 1.1 否（只說明權限由誰提供，權限的查詢與要求已由 `Microphone` 表示） → 捨棄 | 捨棄「瀏覽器」 |
| P1 | 1.2 是（(a) 使用者電腦上的設備，經瀏覽器取得，不是本系統開發的），屬於外部邊界 → 開一個邊界類別 | 邊界類別 `Microphone`（包含瀏覽器的麥克風權限） |
| P2 | 1.5 行為（Shadowing.startRecording 的互動） | `Microphone.hasPermission(): bool` |
| P3 | 1.2 是（(a) 使用者按「開始錄音」後實際進行的一次錄音） → 1.3 是（每按一次各有一次錄音） → 開新類別 | 類別 `Recording` |
| P4 | 1.5 行為 | `Shadowing.startRecording()` |
| P5 | 1.5 行為（Shadowing.startRecording 的互動） | `Microphone.requestPermission(): bool`：由瀏覽器詢問使用者，回傳是否允許 |
| P6 | 1.5 侷限 | `Shadowing.startRecording` 的限制：還沒有麥克風權限時先執行 `Microphone.requestPermission`，允許後直接開始錄音，不必再按一次 |
| P7 | 1.5 侷限 | `Shadowing.startRecording` 的限制：不另外顯示聲音傳送的說明，也不詢問是否同意 |
| P8 | 補充 S131-P2 → 1.5 侷限 | `Shadowing.turnOn` 的限制：不要求麥克風權限 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Shadowing — Microphone | 依賴 | 2.1 從行為（開始錄音） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Microphone {
    +hasPermission() bool
    +requestPermission() bool
  }
  class Recording
  class Shadowing {
    +startRecording()
  }
  Shadowing ..> Microphone : 開始錄音 [S144-L1]
  style Microphone fill:#ffe08a,stroke:#b38600,color:#000
  style Recording fill:#ffe08a,stroke:#b38600,color:#000
```

### S145

> 「FR-038：影片因跟讀而停下時，插件**必須**在「重播」與「對答案」之間提供錄音按鈕（`Q`），樣式與按鍵的觸發條件依 FR-005、FR-011。開始與停止是同一個按鈕：還沒錄音時為「開始錄音」，錄音中為「停止錄音」，這次停下後已錄過音時為「重新錄音」。錄音中，其他跟讀的按鈕**必須**留在原位但不能按，停止錄音後恢復。顯示結果後錄音按鈕**必須**不能按，按「重播」播完停下後恢復為「開始錄音」。」

**① 標註原文**

〔影片因跟讀而停下時〕侷限P1，插件必須〔在「重播」與「對答案」之間提供錄音按鈕（`Q`）〕行為P2，樣式與〔按鍵的觸發條件依 FR-005、FR-011〕侷限P3 侷限P4 侷限P5 侷限P6 侷限P7 侷限P8。開始與停止是同一個按鈕：〔還沒錄音時為「開始錄音」，錄音中為「停止錄音」，這次停下後已錄過音時為「重新錄音」〕屬性P9；⟨〔錄音中〕屬性P10、這次停下後已錄過音⟩關聯L1，〔停止錄音〕行為P11 侷限P12。〔錄音中，其他跟讀的按鈕必須留在原位但不能按，停止錄音後恢復〕侷限P13 侷限P14 侷限P15。〔顯示結果後錄音按鈕必須不能按〕侷限P16，〔按「重播」播完停下後恢復為「開始錄音」〕侷限P17。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `Shadowing.startRecording` 的限制：影片因跟讀而停下時才能執行 |
| P2 | 1.5 行為 | `PluginUi.showRecordingButton(label: string, enabled: bool)`：在「重播」與「對答案」之間顯示錄音按鈕，按鍵為 `Q` |
| P3 | 1.5 侷限（引用 S139：只在影片因跟讀而停下時有跟讀的效果，此時不觸發 YouTube 原本的功能） | `Shadowing.startRecording` 的限制：`Q` 只在影片因跟讀而停下時觸發，此時不觸發 YouTube 原本的功能；其他時候 `Q` 照原本的用途 |
| P4 | 1.5 侷限（引用 S139：按鈕不能按時按鍵沒有作用） | `Shadowing.startRecording` 的限制：錄音按鈕不能按時，按 `Q` 沒有任何作用，也不觸發 YouTube 原本的功能 |
| P5 | 1.5 侷限（引用 S139：不得觸發的情況與按住不放） | `Shadowing.startRecording` 的限制：正在輸入文字、同時按著 `Ctrl`、`Alt`、`Shift` 或 `Win`、或正在播放廣告時，按 `Q` 不觸發；按住不放只算一次 |
| P6 | 1.5 侷限（引用 S139：只在影片因跟讀而停下時有跟讀的效果，此時不觸發 YouTube 原本的功能） | `Shadowing.stopRecording` 的限制：`Q` 只在影片因跟讀而停下時觸發，此時不觸發 YouTube 原本的功能 |
| P7 | 1.5 侷限（引用 S139：不得觸發的情況） | `Shadowing.stopRecording` 的限制：正在輸入文字、同時按著 `Ctrl`、`Alt`、`Shift` 或 `Win`、或正在播放廣告時，按 `Q` 不觸發 |
| P8 | 1.5 侷限（引用 S139：按住不放只能算一次） | `Shadowing.stopRecording` 的限制：按住 `Q` 開始錄音後沒有放開時不執行 |
| P9 | 1.2 否 → 1.4 開新屬性（衍生） | `Shadowing.recordingButtonLabel(): string`：這次停下後還沒錄音為「開始錄音」，錄音中為「停止錄音」，已錄過音為「重新錄音」 |
| P10 | 1.2 否 → 1.4 開新屬性 | `Recording.inProgress: bool` |
| P11 | 1.5 行為 | `Shadowing.stopRecording()` |
| P12 | 1.5 侷限 | `Shadowing.stopRecording` 的限制：執行後 `Recording.inProgress` 為否 |
| P13 | 補充 S134-P8 → 1.5 侷限 | `Shadowing.replay` 的限制：錄音中不能執行，按鈕留在原位，停止錄音後恢復 |
| P14 | 補充 S134-P9 → 1.5 侷限 | `Shadowing.showAnswer` 的限制：錄音中不能執行，按鈕留在原位，停止錄音後恢復 |
| P15 | 補充 S134-P10 → 1.5 侷限 | `Shadowing.goToNext` 的限制：錄音中不能以按鈕或按鍵執行，按鈕留在原位，停止錄音後恢復 |
| P16 | 1.5 侷限 | `Shadowing.startRecording` 的限制：顯示結果後不能執行 |
| P17 | 補充 S134-P8 → 1.5 侷限 | `Shadowing.replay` 的限制：播完停下後，錄音按鈕恢復為可以按的「開始錄音」 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Shadowing — Recording | 關聯 | 2.1 從行為（開始錄音） → 2.2 是（停止錄音時要找到這次錄音，停下後還要知道有沒有錄過音） → 2.3 HAS-A → 2.3.1 是（原文沒有說跟讀關閉後錄音就不存在） → 2.3.2 否（原文沒有說操作錄音要經過跟讀允許） → 2.4（還沒錄音時 0 次，錄過後 1 次；每次錄音屬於 1 個跟讀；跟讀要找到錄音；原文沒有錄音要找到跟讀的地方） → 2.5 否 | Shadowing 1 → Recording 0..1 |

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginUi {
    +showRecordingButton(label: string, enabled: bool)
  }
  class Shadowing {
    +recordingButtonLabel() string
    +stopRecording()
  }
  class Recording {
    inProgress: bool
  }
  Shadowing "1" --> "0..1" Recording : [S145-L1]
```

### S146

> 「FR-017：插件**只能**在使用者按「開始錄音」或「重新錄音」後錄音，**不得**自動開始。按「停止錄音」、影片再次播放、跟讀依 FR-015 暫停作用、關閉跟讀或插件開關、換影片或離開頁面時，**必須**立刻停止錄音。影片播放中與廣告期間**不得**錄音。」

**① 標註原文**

插件〔只能在使用者按「開始錄音」或「重新錄音」後錄音，不得自動開始〕侷限P1。〔按「停止錄音」、影片再次播放、跟讀依 FR-015 暫停作用、關閉跟讀或插件開關、換影片或離開頁面時，必須立刻停止錄音〕侷限P2。〔影片播放中與廣告期間不得錄音〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S144-P4 → 1.5 侷限 | `Shadowing.startRecording` 的限制：只在使用者按「開始錄音」或「重新錄音」時執行，不自動執行 |
| P2 | 補充 S145-P11 → 1.5 侷限 | `Shadowing.stopRecording` 的限制：使用者按「停止錄音」、影片再次播放、`Shadowing.suspend`、`Shadowing.turnOff`（含插件開關關閉）、換影片或離開頁面時立刻執行 |
| P3 | 補充 S144-P4 → 1.5 侷限 | `Shadowing.startRecording` 的限制：影片播放中與廣告期間不能執行 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S147

> 「FR-018：錄音期間，影片畫面的右下角**必須**顯示紅點與已錄音的時間，格式為「{分}:{秒，兩位數}」，每次開始錄音從 `0:00` 計；停止錄音時**必須**消失。沒有顯示計時的時候**不得**錄音。」

**① 標註原文**

錄音期間，〔影片畫面的右下角必須顯示紅點與已錄音的時間，格式為「{分}:{秒，兩位數}」〕行為P1，〔已錄音的時間〕屬性P2〔每次開始錄音從 `0:00` 計〕侷限P3；〔停止錄音時必須消失〕行為P4 侷限P5。〔沒有顯示計時的時候不得錄音〕侷限P6。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為（Shadowing.startRecording 的互動） | `PluginUi.showRecordingTime(duration: number)`：在影片畫面的右下角顯示紅點與已錄音的時間，格式為「{分}:{秒，兩位數}」 |
| P2 | 1.2 否 → 1.4 開新屬性 | `Recording.duration: number`（已錄音的秒數） |
| P3 | 1.5 侷限 | `Recording.duration` 在每次開始錄音時從 0 計 |
| P4 | 1.5 行為（Shadowing.stopRecording 的互動） | `PluginUi.hideRecordingTime()` |
| P5 | 補充 S145-P11 → 1.5 侷限 | `Shadowing.stopRecording` 的限制：停止時紅點與計時一併消失 |
| P6 | 補充 S144-P4 → 1.5 侷限 | `Shadowing.startRecording` 的限制：紅點與計時沒有顯示時不錄音 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginUi {
    +showRecordingTime(duration: number)
    +hideRecordingTime()
  }
  class Recording {
    duration: number
  }
```

### S148

> 「FR-019：使用者念過內容後按「對答案」時，插件**必須**以當前學習語言辨識，把辨識到的內容依順序與本句原文逐字比對，把沒有對應到的原文單字標為「沒辨識到」，並顯示它聽到的內容；不以空白分隔單字的語言，比對與標示以詞為單位，詞的切法依 FR-036。使用者多念的字只出現在它聽到的內容，不另外標示。沒有聽到任何內容時**不得**標示任何字。」

**① 標註原文**

〔使用者念過內容後按「對答案」時〕侷限P1，插件必須⟨〔以當前學習語言〕行為P3⟩依賴L2⟨〔辨識〕類別P2⟩依賴L1，把〔辨識到的內容〕屬性P4 ⟨〔依順序與本句原文逐字比對〕行為P5 侷限P6⟩依賴L3，把⟨沒有對應到的原文單字標為「沒辨識到」⟩關聯L4，並顯示〔它聽到的內容〕屬性P7；〔不以空白分隔單字的語言，比對與標示以詞為單位，詞的切法依 FR-036〕侷限P8。〔使用者多念的字只出現在它聽到的內容，不另外標示〕侷限P9。〔沒有聽到任何內容時不得標示任何字〕侷限P10。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S134-P9 → 1.5 侷限 | `Shadowing.showAnswer` 的限制：使用者念過內容時，以 `ShadowingSentence.compare` 比對，結果另外標出沒辨識到的字並顯示聽到的內容 |
| P2 | 1.2 是（(a) 本系統呼叫、把聲音轉成文字的外部服務），屬於外部邊界 → 開一個邊界類別 | 邊界類別 `SpeechRecognizer` |
| P3 | 1.5 行為（Shadowing.startRecording 的互動；推論前提：錄音期間就辨識，按「對答案」時使用已辨識的內容，因為停止錄音時就要知道有沒有聽到內容） | `SpeechRecognizer.recognize(language: Language): string`：以指定的語言辨識使用者念的聲音，回傳聽到的內容；語言用當前學習語言 |
| P4 | 1.2 否 → 1.4 開新屬性 | `Recording.heardText: string` |
| P5 | 1.5 行為（Shadowing.showAnswer 的互動） | `ShadowingSentence.compare(heardText: string): Word[*]`：回傳沒辨識到的原文單字 |
| P6 | 1.5 侷限 | `ShadowingSentence.compare` 的限制：依順序與本句原文逐字比對，沒有對應到的原文單字才是沒辨識到 |
| P7 | 1.2 否 → 1.4 開新屬性 | `ShadowingResult.heardText: string` |
| P8 | 1.5 侷限（引用 S134：以詞計算，詞的切法與點選單字相同） | `ShadowingSentence.compare` 的限制：不以空白分隔單字的語言，比對與標示以詞為單位，詞的切法與點選單字相同 |
| P9 | 1.5 侷限 | `ShadowingSentence.compare` 的限制：使用者多念的字不標示，只出現在聽到的內容 |
| P10 | 1.5 侷限 | `ShadowingSentence.compare` 的限制：沒有聽到任何內容時不標示任何字 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Shadowing — SpeechRecognizer | 依賴 | 2.1 從行為（辨識） → 2.2 否 | — |
| L2 | SpeechRecognizer — Language | 依賴 | 2.1 從行為（辨識） → 2.2 否 | — |
| L3 | ShadowingSentence — Word | 依賴 | 2.1 從行為（比對） → 2.2 否 | — |
| L4 | ShadowingResult — Word（沒辨識到的字） | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（單字是原文的一部分，沒有結果時也存在） → 2.3.2 否（原文沒有說操作單字要經過結果） → 2.4（每個結果有 0 到多個沒辨識到的字；原文沒有說一個單字會出現在幾個結果；結果要標出這些字；原文沒有單字要找到結果的地方） → 2.5 否 | ShadowingResult * → Word（沒辨識到的字）* |

**④ 本句增量圖**

```mermaid
classDiagram
  class SpeechRecognizer {
    +recognize(language: Language) string
  }
  class Recording {
    heardText: string
  }
  class ShadowingSentence {
    +compare(heardText: string) Word[*]
  }
  class ShadowingResult {
    heardText: string
  }
  class Shadowing
  class Language
  class Word
  Shadowing ..> SpeechRecognizer : 辨識 [S148-L1]
  SpeechRecognizer ..> Language : 辨識 [S148-L2]
  ShadowingSentence ..> Word : 比對 [S148-L3]
  ShadowingResult "*" --> "*" Word : 沒辨識到的字 [S148-L4]
  style SpeechRecognizer fill:#ffe08a,stroke:#b38600,color:#000
```

### S149

> 「FR-020：比對時以下寫法**必須**視為相同：大小寫與標點不同；縮寫與完整寫法（例如「I'm」與「I am」、「gonna」與「going to」）；數字、金額與時間的文字與數字寫法（例如「twenty-five dollars」與「$25」、「seven thirty」與「7:30」）；同一個詞的分寫與合寫（例如「every day」與「everyday」）；日文中讀音相同但寫法不同的詞（例如「出来る」與「できる」）。」

**① 標註原文**

⟨比對時〔以下寫法必須視為相同〕行為P1⟩依賴L1：〔大小寫與標點不同〕侷限P2；〔縮寫與完整寫法（例如「I'm」與「I am」、「gonna」與「going to」）〕侷限P3；〔數字、金額與時間的文字與數字寫法（例如「twenty-five dollars」與「$25」、「seven thirty」與「7:30」）〕侷限P4；〔同一個詞的分寫與合寫（例如「every day」與「everyday」）〕侷限P5；⟨〔日文中讀音相同但寫法不同的詞（例如「出来る」與「できる」）〕侷限P6⟩依賴L2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為（ShadowingSentence.compare 的互動） | `Language.isSameWording(original: string, heard: string): bool` |
| P2 | 1.5 侷限 | `Language.isSameWording` 的限制：只有大小寫與標點不同時視為相同 |
| P3 | 1.5 侷限 | `Language.isSameWording` 的限制：縮寫與完整寫法視為相同，例如「I'm」與「I am」、「gonna」與「going to」 |
| P4 | 1.5 侷限 | `Language.isSameWording` 的限制：數字、金額與時間的文字寫法與數字寫法視為相同，例如「twenty-five dollars」與「$25」、「seven thirty」與「7:30」 |
| P5 | 1.5 侷限 | `Language.isSameWording` 的限制：同一個詞的分寫與合寫視為相同，例如「every day」與「everyday」 |
| P6 | 1.5 侷限 | `Language.isSameWording` 的限制：日文中讀音相同但寫法不同的詞視為相同，例如「出来る」與「できる」 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | ShadowingSentence — Language | 依賴 | 2.1 從行為（比對） → 2.2 否 | — |
| L2 | Language — JapaneseTokenizer | 依賴 | 2.1 從行為（判斷讀音相同） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Language {
    +isSameWording(original: string, heard: string) bool
  }
  class ShadowingSentence
  class JapaneseTokenizer
  ShadowingSentence ..> Language : 比對 [S149-L1]
  Language ..> JapaneseTokenizer : 判斷讀音相同 [S149-L2]
```

### S150

> 「FR-022：錄音**不得**因為沒有聲音而自動停止；錄滿 60 秒時插件**必須**自動停止錄音。停止後，已經聽到的內容**必須**保留到按「對答案」時比對；還沒對答案就按「重新錄音」「重播」或「合併下一句」時，之前聽到的內容**必須**捨棄，只比對最後一次錄音聽到的內容。按「重新錄音」**不得**重播影片。錄音停止時完全沒有聽到內容，**必須**顯示「沒有聽到聲音」。」

**① 標註原文**

〔錄音不得因為沒有聲音而自動停止〕侷限P1；〔錄滿 60 秒時插件必須自動停止錄音〕侷限P2。〔停止後，已經聽到的內容必須保留到按「對答案」時比對〕侷限P3；還沒對答案就〔按「重新錄音」〕侷限P4〔「重播」〕侷限P5 或〔「合併下一句」〕行為P6 侷限P7 侷限P8 時，之前聽到的內容必須捨棄，只比對最後一次錄音聽到的內容。〔按「重新錄音」不得重播影片〕侷限P9。〔錄音停止時完全沒有聽到內容〕屬性P10，〔必須顯示「沒有聽到聲音」〕行為P11 侷限P12。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S145-P11 → 1.5 侷限 | `Shadowing.stopRecording` 的限制：不因為沒有聲音而自動執行 |
| P2 | 補充 S145-P11 → 1.5 侷限 | `Shadowing.stopRecording` 的限制：`Recording.duration` 滿 60 秒時自動執行 |
| P3 | 補充 S145-P11 → 1.5 侷限 | `Shadowing.stopRecording` 的限制：停止後 `Recording.heardText` 保留到 `Shadowing.showAnswer` 時比對 |
| P4 | 補充 S144-P4 → 1.5 侷限 | `Shadowing.startRecording` 的限制：重新錄音時捨棄之前聽到的內容，只比對最後一次錄音聽到的內容 |
| P5 | 補充 S134-P8 → 1.5 侷限 | `Shadowing.replay` 的限制：還沒對答案就執行時，捨棄之前聽到的內容 |
| P6 | 1.5 行為 | `Shadowing.mergeNext()` |
| P7 | 1.5 侷限 | `Shadowing.mergeNext` 的限制：還沒對答案就執行時，捨棄之前聽到的內容 |
| P8 | 1.5 侷限（引用 S145：錄音中其他跟讀的按鈕留在原位但不能按） | `Shadowing.mergeNext` 的限制：錄音中不能執行，按鈕留在原位，停止錄音後恢復 |
| P9 | 補充 S144-P4 → 1.5 侷限 | `Shadowing.startRecording` 的限制：重新錄音時不重播影片 |
| P10 | 1.2 否 → 1.4 開新屬性（衍生） | `Recording.hasHeardContent(): bool` |
| P11 | 1.5 行為（Shadowing.stopRecording 的互動） | `PluginUi.showNothingHeard()`：顯示「沒有聽到聲音」 |
| P12 | 補充 S145-P11 → 1.5 侷限 | `Shadowing.stopRecording` 的限制：`Recording.hasHeardContent` 為否時顯示「沒有聽到聲音」 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +mergeNext()
  }
  class Recording {
    +hasHeardContent() bool
  }
  class PluginUi {
    +showNothingHeard()
  }
```

### S151

> 「FR-023：使用者沒有錄音、沒有麥克風權限、沒有麥克風、辨識服務不支援當前學習語言或連不上辨識服務時，跟讀**必須**改成自己核對：照樣逐句停下，不錄音也不顯示紅色計時，按「對答案」依 FR-007 只顯示原文與翻譯。除了使用者自己沒有錄音以外，插件**必須**說明改成自己核對的原因與可以怎麼做。辨識服務不支援當前學習語言時，錄音按鈕**必須**留在原位但不能按；其他原因時，使用者**必須**能再按錄音按鈕重試。」

**① 標註原文**

〔使用者沒有錄音〕屬性值P2、〔沒有麥克風權限〕屬性值P3、〔沒有麥克風〕屬性值P4 行為P7、〔辨識服務不支援當前學習語言〕屬性值P5 行為P8 或〔連不上辨識服務〕屬性值P6 行為P9 時，跟讀必須〔改成自己核對〕屬性P1：〔照樣逐句停下〕侷限P10，〔不錄音也不顯示紅色計時〕侷限P11，〔按「對答案」依 FR-007 只顯示原文與翻譯〕侷限P12。〔除了使用者自己沒有錄音以外，插件必須說明改成自己核對的原因與可以怎麼做〕行為P13 侷限P14。〔辨識服務不支援當前學習語言時，錄音按鈕必須留在原位但不能按〕侷限P15；〔其他原因時，使用者必須能再按錄音按鈕重試〕侷限P16。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性 | `Shadowing.selfCheckReason: SelfCheckReason`（不是自己核對時沒有值）；`SelfCheckReason` 宣告為列舉，值記在自己核對原因表 |
| P2 | 1.2 否 → 1.4 屬性值 | 自己核對原因表 +1 列 NOT_RECORDED（使用者沒有錄音；不說明原因；錄音按鈕可以按） |
| P3 | 1.2 否 → 1.4 屬性值 | 自己核對原因表 +1 列 NO_PERMISSION（沒有麥克風權限，含 S144 不允許時；說明原因與可以怎麼做；錄音按鈕可以按） |
| P4 | 1.2 否 → 1.4 屬性值 | 自己核對原因表 +1 列 NO_MICROPHONE（沒有麥克風；說明原因與可以怎麼做；錄音按鈕可以按） |
| P5 | 1.2 否 → 1.4 屬性值 | 自己核對原因表 +1 列 LANGUAGE_UNSUPPORTED（辨識服務不支援當前學習語言；說明原因與可以怎麼做；錄音按鈕不能按） |
| P6 | 1.2 否 → 1.4 屬性值 | 自己核對原因表 +1 列 RECOGNIZER_UNREACHABLE（連不上辨識服務；說明原因與可以怎麼做；錄音按鈕可以按） |
| P7 | 1.5 行為（Shadowing.startRecording 的互動） | `Microphone.isAvailable(): bool` |
| P8 | 1.5 行為（Shadowing.startRecording 的互動） | `SpeechRecognizer.isSupported(language: Language): bool` |
| P9 | 1.5 行為（Shadowing.startRecording 的互動） | `SpeechRecognizer.isReachable(): bool` |
| P10 | 補充 S133-P7 → 1.5 侷限 | `Shadowing.stopAtSentenceEnd` 的限制：自己核對時照樣逐句停下 |
| P11 | 補充 S144-P4 → 1.5 侷限 | `Shadowing.startRecording` 的限制：沒有麥克風權限、沒有麥克風、辨識服務不支援當前學習語言或連不上時，不錄音也不顯示紅點與計時，改成自己核對，`Shadowing.selfCheckReason` 記成對應的原因 |
| P12 | 補充 S134-P9 → 1.5 侷限（引用 S137：顯示本句的原文與所屬字幕句的翻譯；「顯示字幕翻譯」關閉時只顯示原文；顯示後不能再對答案，直到影片再次播放；「跳過這句」改為「下一句」） | `Shadowing.showAnswer` 的限制：自己核對時不比對，只顯示本句的原文與所屬字幕句的翻譯，「顯示字幕翻譯」關閉時只顯示原文；顯示後按鈕的位置與按鍵不變，「對答案」不能按，直到影片再次播放，「跳過這句」改為「下一句」 |
| P13 | 1.5 行為（Shadowing.startRecording 的互動） | `PluginUi.showSelfCheckReason(reason: SelfCheckReason)`：說明改成自己核對的原因與可以怎麼做 |
| P14 | 1.5 侷限 | `Shadowing.selfCheckReason` 為使用者沒有錄音時不說明，其他原因都要說明原因與可以怎麼做 |
| P15 | 補充 S144-P4 → 1.5 侷限 | `Shadowing.startRecording` 的限制：辨識服務不支援當前學習語言時不能執行，錄音按鈕留在原位 |
| P16 | 補充 S144-P4 → 1.5 侷限 | `Shadowing.startRecording` 的限制：因其他原因改成自己核對時，可以再次執行來重試 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class SelfCheckReason
  <<enumeration>> SelfCheckReason
  class Shadowing {
    selfCheckReason: SelfCheckReason
  }
  class Microphone {
    +isAvailable() bool
  }
  class SpeechRecognizer {
    +isSupported(language: Language) bool
    +isReachable() bool
  }
  class PluginUi {
    +showSelfCheckReason(reason: SelfCheckReason)
  }
```

### S152

> 「FR-024：影片因跟讀而停下時，插件**必須**在「對答案」與「跳過這句」之間提供「合併下一句」（`E`），樣式與按鍵的觸發條件依 FR-005、FR-011。顯示結果後，或沒有下一句時，**必須**留在原位但不能按；顯示結果後按「重播」，播完停下時恢復可以按。」

**① 標註原文**

影片因跟讀而停下時，插件必須〔在「對答案」與「跳過這句」之間提供「合併下一句」（`E`）〕行為P1，樣式與〔按鍵的觸發條件依 FR-005、FR-011〕侷限P3。〔顯示結果後，或沒有下一句時，必須留在原位但不能按；顯示結果後按「重播」，播完停下時恢復可以按〕屬性P2 侷限P4。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `PluginUi.showMergeButton(enabled: bool)`：在「對答案」與「跳過這句」之間顯示「合併下一句」（`E`），不能按時留在原位 |
| P2 | 1.2 否 → 1.4 開新屬性（衍生） | `Shadowing.isMergeAvailable(): bool` |
| P3 | 1.5 侷限（引用 S139：跟讀按鍵的觸發條件） | `Shadowing.mergeNext` 的限制：以 `E` 執行時，只有影片因跟讀而停下時有效，且不得同時觸發 YouTube 原本的功能；按鈕不能按時沒有任何作用，也不觸發 YouTube 原本的功能；其他時候 `E` 照原本的用途；正在輸入文字、同時按著 `Ctrl`、`Alt`、`Shift` 或 `Win`、或正在播放廣告時不得執行；按住不放只算一次 |
| P4 | 1.5 侷限 | `Shadowing.mergeNext` 的限制：`Shadowing.isMergeAvailable` 為真時才能執行，也就是影片因跟讀而停下、不在錄音中（S145）、沒有顯示結果，而且有下一句；顯示結果後按「重播」，播完停下時恢復可以執行 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginUi {
    +showMergeButton(enabled: bool)
  }
  class Shadowing {
    +isMergeAvailable() bool
  }
```

### S153

> 「FR-025：按「合併下一句」時，**必須**把下一句併入目前的內容，並直接從併入的下一句的開頭播放，播完停下，**不得**重播前面的句子。對答案之前可以連續合併，每按一次多併一句。」

**① 標註原文**

按「合併下一句」時，必須〔把下一句併入目前的內容〕行為P1，並〔直接從併入的下一句的開頭播放，播完停下，不得重播前面的句子〕侷限P2。〔對答案之前可以連續合併，每按一次多併一句〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為（Shadowing.mergeNext 的互動） | `ShadowingSentence.merge(next: ShadowingSentence)`：把下一句的顯示句接在目前內容的後面 |
| P2 | 1.5 侷限 | `Shadowing.mergeNext` 的限制：併入後直接從併入的下一句開頭播放，播完停下，不重播前面的句子 |
| P3 | 1.5 侷限 | `Shadowing.mergeNext` 的限制：對答案之前可以連續執行，每次只多併一句 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class ShadowingSentence {
    +merge(next: ShadowingSentence)
  }
```

### S154

> 「FR-026：合併後，「重播」「對答案」與比對**必須**以合併的全部句子為對象：「重播」**必須**從合併的第一句開頭連續播到最後一句結束才停下；翻譯**必須**依序顯示這些句子所屬的字幕句，同一個字幕句只顯示一次。」

**① 標註原文**

合併後，〔「重播」「對答案」與比對必須以合併的全部句子為對象〕侷限P1：〔「重播」必須從合併的第一句開頭連續播到最後一句結束才停下〕侷限P2；〔翻譯必須依序顯示這些句子所屬的字幕句，同一個字幕句只顯示一次〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `Shadowing.showAnswer` 與 `ShadowingSentence.compare` 的限制：合併後以合併的全部句子為對象 |
| P2 | 1.5 侷限 | `Shadowing.replay` 的限制：合併後從第一句開頭連續播到最後一句結束才停下，中間不停 |
| P3 | 補充 S137-P4 → 1.5 侷限 | `ShadowingSentence.translations` 的限制：依句子的順序列出所屬字幕句的翻譯，同一個字幕句只列一次 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S155

> 「FR-027：按「跳過這句」或「下一句」時，**必須**到合併範圍之後的下一句。離開合併的句子後**必須**恢復成一句一停。」

**① 標註原文**

按「跳過這句」或「下一句」時，必須〔到合併範圍之後的下一句〕侷限P1。〔離開合併的句子後必須恢復成一句一停〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `Shadowing.goToNext` 的限制：目前的內容是合併的句子時，到合併範圍之後的下一句 |
| P2 | 1.5 侷限 | `Shadowing.stopAtSentenceEnd` 的限制：離開合併的句子後，恢復成每一句播完各停一次 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S156

> 「FR-028：使用者按「對答案」時，影片最後一次停下後的最後一次錄音有聽到聲音，系統**必須**把這一句計入跟讀句數；沒有聽到聲音，或以自己核對的方式跟讀而沒有錄音時，**不得**計入。跟讀停下的時間**不得**記錄，也**不得**計入學習時間；影片播放的部分（含重播）**必須**依 20261125-220826/FR-047、20261125-220826/FR-048 計入學習時間。」

**① 標註原文**

使用者按「對答案」時，〔影片最後一次停下後的最後一次錄音有聽到聲音〕侷限P3，系統必須⟨〔把這一句計入〕行為P2〔跟讀句數〕類別P1⟩依賴L1；〔沒有聽到聲音，或以自己核對的方式跟讀而沒有錄音時，不得計入〕侷限P4。〔跟讀停下的時間不得記錄〕侷限P5，〔也不得計入學習時間；影片播放的部分（含重播）必須依 20261125-220826/FR-047、20261125-220826/FR-048 計入學習時間〕侷限P6。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(b) 每一句各自依有沒有聽到聲音決定計入，計入的每一句都要記錄下來） → 1.3 是（每計入一句就有一筆） → 開新類別 | 類別 `ShadowingRecord`（計入跟讀句數的一句） |
| P2 | 1.5 行為 | `Shadowing.countSentence()` |
| P3 | 1.5 侷限 | `Shadowing.countSentence` 的限制：按「對答案」時執行，而且影片最後一次停下後的最後一次錄音有聽到聲音 |
| P4 | 1.5 侷限 | `Shadowing.countSentence` 的限制：沒有聽到聲音，或以自己核對的方式跟讀而沒有錄音時不得執行 |
| P5 | 1.5 侷限 | `ShadowingRecord` 不記錄跟讀停下的時間 |
| P6 | 1.5 侷限 | `StudyTimer.count` 的限制：跟讀停下的時間不計入學習時間；跟讀時影片播放的部分（含重播）依原本的計時條件計入 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | Shadowing — ShadowingRecord | 依賴 | 2.1 從行為（計入） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class ShadowingRecord
  class Shadowing {
    +countSentence()
  }
  Shadowing ..> ShadowingRecord : 計入 [S156-L1]
  style ShadowingRecord fill:#ffe08a,stroke:#b38600,color:#000
```

### S157

> 「FR-029：同一句在離開之前，不論重播與對答案幾次，**只能**計入 1 句；離開指到下一句、拖動進度條到其他句子、關閉跟讀或插件開關、換影片或離開頁面，之後再回到這一句時重新計算。合併的句子與依 FR-036 自動併入的句子一起對答案時**只能**計入 1 句；對過答案後按「重播」，停下後再合併下一句，仍視為同一句。」

**① 標註原文**

〔同一句在離開之前，不論重播與對答案幾次，只能計入 1 句〕屬性P1 侷限P2；離開指到下一句、〔拖動進度條〕行為P3 到其他句子、關閉跟讀或插件開關、換影片或離開頁面，〔之後再回到這一句時重新計算〕侷限P4。〔合併的句子與依 FR-036 自動併入的句子一起對答案時只能計入 1 句〕侷限P5；〔對過答案後按「重播」，停下後再合併下一句，仍視為同一句〕侷限P6。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性 | `ShadowingSentence.counted: bool` |
| P2 | 1.5 侷限 | `Shadowing.countSentence` 的限制：同一句離開之前只能計入 1 句，`ShadowingSentence.counted` 為真時不再計入 |
| P3 | 1.5 行為 | `Shadowing.userSeeked(time: number)` |
| P4 | 1.5 侷限 | `ShadowingSentence.counted` 在離開這一句後不保留：到下一句、拖動進度條到其他句子、關閉跟讀或插件開關、換影片或離開頁面都算離開，之後再回到這一句時重新計算 |
| P5 | 1.5 侷限 | `Shadowing.countSentence` 的限制：合併的句子與自動併入的句子一起對答案時只計入 1 句 |
| P6 | 1.5 侷限 | `ShadowingSentence.merge` 的限制：對過答案後按「重播」，停下後再合併下一句，仍視為同一句，`ShadowingSentence.counted` 維持原值 |
| 待確認 | P4 | Q4（預設），見待確認清單 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class ShadowingSentence {
    counted: bool
  }
  class Shadowing {
    +userSeeked(time: number)
  }
```

### S158

> 「FR-030：跟讀句數**必須**歸入跟讀的字幕語言，以及按「對答案」時使用者電腦的當地日期。」

**① 標註原文**

跟讀句數必須⟨歸入跟讀的字幕語言⟩關聯L1，以及〔按「對答案」時使用者電腦的當地日期〕屬性P1 侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性 | `ShadowingRecord.date: date` |
| P2 | 1.5 侷限 | `ShadowingRecord.date` 取按「對答案」時使用者電腦的當地日期 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | ShadowingRecord — Language | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（語言不靠跟讀句數紀錄存在） → 2.3.2 否（原文沒說使用語言要經過跟讀句數紀錄） → 2.4（每筆紀錄歸入 1 種字幕語言；原文沒說每種語言有幾筆；紀錄要知道歸入哪種語言，原文沒有語言要找到紀錄的地方） → 2.5 否 | ShadowingRecord * → Language 1 |

**④ 本句增量圖**

```mermaid
classDiagram
  class ShadowingRecord {
    date: date
  }
  class Language
  ShadowingRecord "*" --> "1" Language : [S158-L1]
```

### S159

> 「FR-031：LinguaFlow 服務無法連線、關閉分頁或關閉瀏覽器時，尚未送出的跟讀句數**必須**暫存在插件，恢復後自動補送到跟讀當天，且**不得**重複計入。」

**① 標註原文**

〔LinguaFlow 服務無法連線、關閉分頁或關閉瀏覽器時〕侷限P6，⟨〔尚未送出的跟讀句數〕類別P1⟩關聯L1 必須⟨〔暫存在插件〕行為P2⟩依賴L2，〔恢復後自動〕侷限P5⟨〔補送〕行為P3 行為P4⟩依賴L3 ⟨到跟讀當天⟩關聯L4，且〔不得重複計入〕侷限P7。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(b) 原文讓它暫存、補送，並保有各筆還沒送出的跟讀句數） → 1.3 是（每個使用者的插件各有自己尚未送出的跟讀句數） → 開新類別 | 類別 `UnsentShadowing` |
| P2 | 1.5 行為 | `UnsentShadowing.add(record: ShadowingRecord)` |
| P3 | 1.5 行為 | `UnsentShadowing.resend()` |
| P4 | 1.5 行為（UnsentShadowing.resend 的互動） | `LinguaFlowService.saveShadowing(record: ShadowingRecord): bool` |
| P5 | 1.5 侷限 | `UnsentShadowing.resend` 的限制：服務恢復連線，或重新開啟分頁、瀏覽器後自動執行，補送到跟讀當天（`ShadowingRecord.date`） |
| P6 | 1.5 侷限 | `UnsentShadowing.add` 的限制：服務無法連線、關閉分頁或關閉瀏覽器時，還沒送出的跟讀句數都要留在插件，不得遺失 |
| P7 | 1.5 侷限 | `LinguaFlowService.saveShadowing` 的限制：同一筆跟讀句數重複送出時只計入一次 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | UnsentShadowing — ShadowingRecord | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（送出後紀錄仍存在） → 2.3.2 否（原文沒說操作紀錄要經過它） → 2.4（原文沒說尚未送出的有幾筆；補送時要找到每一筆，原文沒有紀錄要找到它的地方） → 2.5 否 | UnsentShadowing 1 → ShadowingRecord * |
| L2 | Shadowing — UnsentShadowing | 依賴 | 2.1 從行為（計入時暫存） → 2.2 否 | — |
| L3 | UnsentShadowing — LinguaFlowService | 依賴 | 2.1 從行為（補送） → 2.2 否 | — |
| L4 | LinguaFlowService — ShadowingRecord | 關聯 | 2.1 從行為（補送） → 2.2 是（補送後仍要保有已計入的紀錄，才能歸在跟讀當天且不重複計入） → 2.3 HAS-A → 2.3.1 是（送到服務之前紀錄已存在插件） → 2.3.2 否（原文沒說操作紀錄要經過服務） → 2.4（原文沒說有幾筆；服務要找到已計入的紀錄，原文沒有紀錄要找到服務的地方） → 2.5 否 | LinguaFlowService 1 → ShadowingRecord * |

**④ 本句增量圖**

```mermaid
classDiagram
  class UnsentShadowing {
    +add(record: ShadowingRecord)
    +resend()
  }
  class LinguaFlowService {
    +saveShadowing(record: ShadowingRecord) bool
  }
  class ShadowingRecord
  class Shadowing
  UnsentShadowing "1" --> "*" ShadowingRecord : [S159-L1]
  Shadowing ..> UnsentShadowing : 計入時暫存 [S159-L2]
  UnsentShadowing ..> LinguaFlowService : 補送 [S159-L3]
  LinguaFlowService "1" --> "*" ShadowingRecord : [S159-L4]
  style UnsentShadowing fill:#ffe08a,stroke:#b38600,color:#000
```

### S160

> 「FR-032：首頁的學習時間卡片**必須**另外以「跟讀 {N} 句」列出當前學習語言的跟讀句數，隨每天、每週、每月與查看的期間改變，沒有紀錄時顯示 0 句。學習時間與總學習時數（20261218-234241/FR-064）的算法**不得**因此改變。」

**① 標註原文**

首頁的學習時間卡片必須另外〔以「跟讀 {N} 句」列出〕行為P1⟨〔當前學習語言的跟讀句數，隨每天、每週、每月與查看的期間改變〕屬性P2⟩依賴L1，〔沒有紀錄時顯示 0 句〕侷限P3。〔學習時間與總學習時數（20261218-234241/FR-064）的算法不得因此改變〕侷限P4。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `Website.showShadowingCount(count: int)`：在學習時間卡片以「跟讀 {N} 句」顯示 |
| P2 | 1.2 否 → 1.4 開新屬性（衍生） | `StatisticsPeriod.shadowingCount(records: ShadowingRecord[*], language: Language): int`：期間內該語言的跟讀句數 |
| P3 | 1.5 侷限 | `Website.showShadowingCount` 的限制：沒有紀錄時顯示 0 句 |
| P4 | 1.5 侷限 | `StatisticsPeriod.totalMinutes` 與 `StudyTimeHistory.totalMinutes` 的限制：算法不因跟讀句數改變 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | StatisticsPeriod — ShadowingRecord | 依賴 | 2.1 從行為（算期間的跟讀句數） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Website {
    +showShadowingCount(count: int)
  }
  class StatisticsPeriod {
    +shadowingCount(records: ShadowingRecord[*], language: Language) int
  }
  class ShadowingRecord
  StatisticsPeriod ..> ShadowingRecord : 算期間的跟讀句數 [S160-L1]
```

### S161

> 「FR-037：首頁的學習時間卡片**必須**顯示「總跟讀句數」：當前學習語言從第一筆紀錄到現在的跟讀句數總和，以「{N} 句」顯示，沒有紀錄時顯示「0 句」。總跟讀句數**不得**隨每天、每週、每月與查看的期間改變，切換學習語言時換成該語言的。尚未選擇學習語言時依 20261125-220826/FR-064。」

**① 標註原文**

首頁的學習時間卡片必須⟨〔顯示「總跟讀句數」〕行為P3⟩依賴L2：⟨〔當前學習語言從第一筆紀錄到現在的跟讀句數〕類別P1⟩關聯L1〔總和〕屬性P2，〔以「{N} 句」顯示，沒有紀錄時顯示「0 句」〕侷限P4。〔總跟讀句數不得隨每天、每週、每月與查看的期間改變，切換學習語言時換成該語言的〕侷限P5。〔尚未選擇學習語言時依 20261125-220826/FR-064〕侷限P6。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 是（(b) 由從第一筆到現在的全部跟讀句數紀錄組成，要算出總和） → 1.3 是（每位使用者各有自己的全部紀錄） → 開新類別 | 類別 `ShadowingHistory` |
| P2 | 1.2 否 → 1.4 開新屬性（衍生） | `ShadowingHistory.totalCount(language: Language): int` |
| P3 | 1.5 行為 | `Website.showTotalShadowingCount(count: int)` |
| P4 | 1.5 侷限 | `Website.showTotalShadowingCount` 的限制：以「{N} 句」顯示，沒有紀錄時顯示「0 句」 |
| P5 | 1.5 侷限 | `ShadowingHistory.totalCount` 的限制：只算當前學習語言的全部紀錄，不隨每天、每週、每月與查看的期間改變，切換學習語言時換成該語言的 |
| P6 | 1.5 侷限（引用 20261125-220826/FR-064：尚未選擇學習語言時的顯示） | `Website.showTotalShadowingCount` 的限制：尚未選擇學習語言時不顯示句數，改用 `Website.showChooseLanguagePrompt` 顯示「請先選擇學習語言」與前往設定的操作 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | ShadowingHistory — ShadowingRecord | 關聯 | 2.1 需求定義 → 2.3 HAS-A → 2.3.1 是（原文沒說紀錄離開全部紀錄就不存在） → 2.3.2 否（原文沒說操作紀錄要經過它） → 2.4（原文沒說有幾筆，沒有紀錄時為 0；加總時要找到每一筆，原文沒有紀錄要找到它的地方） → 2.5 否 | ShadowingHistory 1 → ShadowingRecord * |
| L2 | Website — ShadowingHistory | 依賴 | 2.1 從行為（顯示總跟讀句數） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class ShadowingHistory {
    +totalCount(language: Language) int
  }
  class Website {
    +showTotalShadowingCount(count: int)
  }
  class ShadowingRecord
  ShadowingHistory "1" --> "*" ShadowingRecord : [S161-L1]
  Website ..> ShadowingHistory : 顯示總跟讀句數 [S161-L2]
  style ShadowingHistory fill:#ffe08a,stroke:#b38600,color:#000
```

### S162

> 「邊界-1：停下後使用者直接按 YouTube 的播放鍵時：停止錄音，依 FR-009 從停下的位置接著往後播放，播完下一句停下。」

**① 標註原文**

〔停下後〕侷限P2 使用者直接〔按 YouTube 的播放鍵〕行為P1 時：〔停止錄音，依 FR-009 從停下的位置接著往後播放，播完下一句停下〕侷限P3 侷限P4。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `Shadowing.userPlayed()` |
| P2 | 1.5 侷限 | `Shadowing.userPlayed` 的限制：影片因跟讀而停下時，使用者直接按 YouTube 的播放鍵才執行 |
| P3 | 1.5 侷限（推論前提：沒有下一句時，影片從停下處照常往後播放） | `Shadowing.userPlayed` 的限制：先停止錄音，再從下一句開始播放，播完停下 |
| P4 | 1.5 侷限（引用 S138-P4：和按「下一句」相同的讀法） | 〔重跑 1：按「下一句」遇到沒有對白的字幕要不要播過去，使用者已決定播過去〕`Shadowing.userPlayed` 的限制：從停下處接著往後播放，經過沒有對白的字幕不停下，播完下一個有對白的跟讀句才停下 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +userPlayed()
  }
```

### S163

> 「邊界-2：跟讀中使用者拖動進度條時：停止錄音並捨棄這一句的內容與合併，從新位置所在的那一句開始，播完停下。」

**① 標註原文**

跟讀中使用者拖動進度條時：〔停止錄音並捨棄這一句的內容與合併〕侷限P1，〔從新位置所在的那一句開始，播完停下〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `Shadowing.userSeeked` 的限制：停止錄音，並捨棄這一句已聽到的內容與合併 |
| P2 | 1.5 侷限（推論前提：新位置沒有句子時，依 S133 從接下來的第一句開始） | `Shadowing.userSeeked` 的限制：從新位置所在那一句的開頭播放，播完停下 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S164

> 「邊界-3：同一個字幕句被切成兩條顯示句時：每條各停一次；對答案時顯示整個字幕句的翻譯。」

無新增（「每條各停一次」在 S133 抽出；「對答案時顯示整個字幕句的翻譯」就是 S137 的所屬字幕句的翻譯）。

### S165

> 「邊界-4：翻譯還沒準備好就按「對答案」時：先顯示原文與「正在準備翻譯」，準備好後自動顯示翻譯。」

**① 標註原文**

〔翻譯還沒準備好〕屬性P1 就按「對答案」時：〔先顯示原文與「正在準備翻譯」〕行為P2 侷限P3，〔準備好後自動顯示翻譯〕行為P4 侷限P5。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性（衍生） | `ShadowingSentence.isTranslationReady(): bool` |
| P2 | 1.5 行為 | `PluginUi.showTranslationPreparing()`：顯示「正在準備翻譯」 |
| P3 | 1.5 侷限 | `Shadowing.showAnswer` 的限制：`ShadowingSentence.isTranslationReady` 為假時，先顯示原文與「正在準備翻譯」 |
| P4 | 1.5 行為 | `Shadowing.showReadyTranslation()` |
| P5 | 1.5 侷限 | `Shadowing.showReadyTranslation` 的限制：正在顯示這一句的結果，而且翻譯準備好時自動執行 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class ShadowingSentence {
    +isTranslationReady() bool
  }
  class PluginUi {
    +showTranslationPreparing()
  }
  class Shadowing {
    +showReadyTranslation()
  }
```

### S166

> 「邊界-5：尚未設定母語時：對答案只顯示原文，並依 20261125-220826/FR-012 提示。」

**① 標註原文**

〔尚未設定母語時：對答案只顯示原文，並依 20261125-220826/FR-012 提示〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限（引用 20261125-220826/FR-012：只顯示原文，並提示到網站設定母語） | `Shadowing.showAnswer` 的限制：尚未設定母語時只顯示原文，並提示到網站設定母語 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S167

> 「邊界-6：顯示結果期間：不會自動到下一句，等使用者操作。」

**① 標註原文**

顯示結果期間：〔不會自動到下一句，等使用者操作〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `Shadowing.goToNext` 的限制：顯示結果期間不會自動執行，等使用者操作 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S168

> 「邊界-8：使用者只念了一部分就按「對答案」時：沒念到的字標為沒辨識到。」

無新增（沒念到的字就是 S148 沒有對應到的原文單字，標為「沒辨識到」在 S148 抽出）。

### S169

> 「邊界-9：原文中同一個字出現兩次、只辨識到一次時：只有一個標為沒辨識到。」

**① 標註原文**

〔原文中同一個字出現兩次、只辨識到一次時：只有一個標為沒辨識到〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `ShadowingSentence.compare` 的限制：辨識到的一個字只能對應原文的一個字；原文中同一個字出現兩次、只辨識到一次時，只有一個標為沒辨識到 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S170

> 「邊界-10：日文的同音字（例如「橋」與「箸」）：讀音相同，念哪一個都不標為沒辨識到。」

**① 標註原文**

〔日文的同音字（例如「橋」與「箸」）：讀音相同，念哪一個都不標為沒辨識到〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `Language.isSameWording` 的限制：日文只看讀音，讀音相同就視為相同，意思不同的同音字（例如「橋」與「箸」）也是 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S171

> 「邊界-11：比對的內容含音效說明（例如「[laughs]」）時：音效說明不列入比對。」

**① 標註原文**

比對的內容含音效說明（例如「[laughs]」）時：〔音效說明不列入比對〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `ShadowingSentence.compare` 的限制：原文中的音效說明（例如「[laughs]」）不列入比對，也不標為沒辨識到 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S172

> 「邊界-12：最後一句停下時：「跳過這句」與「合併下一句」不能按，仍可重播與對答案。」

無新增（沒有下一句時「跳過這句」不能按在 S138 抽出，「合併下一句」不能按在 S152 抽出；重播與對答案原本就不受有沒有下一句限制）。

### S173

> 「邊界-13：錄音中拔除麥克風或收回權限時：停止錄音並說明原因，依 FR-023 改成自己核對。」

**① 標註原文**

〔錄音中拔除麥克風或收回權限〕行為P1 時：〔停止錄音並說明原因〕侷限P2，〔依 FR-023 改成自己核對〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `Shadowing.microphoneLost(reason: string)` |
| P2 | 1.5 侷限 | `Shadowing.microphoneLost` 的限制：錄音中拔除麥克風或收回權限時執行，停止錄音並說明原因與可以怎麼做 |
| P3 | 1.5 侷限（引用 S151：改成自己核對的做法） | `Shadowing.microphoneLost` 的限制：執行後改成自己核對，照樣逐句停下，不錄音也不顯示紅色計時，按「對答案」只顯示原文與翻譯；使用者能再按錄音按鈕重試 |
| 待確認 | P3 | Q5（預設），見待確認清單 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +microphoneLost(reason: string)
  }
```

### S174

> 「邊界-14：切換到其他分頁或視窗時：錄音繼續，直到使用者停止或錄滿 60 秒。」

**① 標註原文**

〔切換到其他分頁或視窗時：錄音繼續，直到使用者停止或錄滿 60 秒〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `Shadowing.stopRecording` 的限制：切換到其他分頁或視窗時不執行，錄音繼續到使用者停止或錄滿 60 秒 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S175

> 「邊界-15：切換當前學習語言時：首頁的跟讀句數與總跟讀句數換成該語言的紀錄，各語言分開累計。」

無新增（跟讀句數只算當前學習語言在 S160 抽出，總跟讀句數換成該語言的在 S161 抽出，各語言分開累計由 S158 的紀錄歸入字幕語言得到）。

### S176

> 「邊界-16：念到一半辨識服務中斷時：中斷前已聽到聲音，按「對答案」後仍計入跟讀句數。」

**① 標註原文**

〔念到一半辨識服務中斷時：中斷前已聽到聲音，按「對答案」後仍計入跟讀句數〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `Shadowing.countSentence` 的限制：念到一半辨識服務中斷時，只要中斷前已聽到聲音，按「對答案」後仍計入 |
| 待確認 | P1 | Q5（預設），見待確認清單 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S177

> 「關鍵實體-跟讀句：目前跟讀的對象，也就是需求中的「一句」（FR-003），由一條或相連的多條顯示句組成。主要屬性：包含的顯示句、起訖時間、所屬字幕句的翻譯。」

無新增（由一條或相連的多條顯示句組成、起訖時間在 S133 抽出；所屬字幕句的翻譯在 S137 抽出）。

### S178

> 「關鍵實體-跟讀結果：一次對答案的內容。主要屬性：原文、翻譯、沒辨識到的字、聽到的內容。只用於顯示，不保存。」

**① 標註原文**

跟讀結果：一次對答案的內容。主要屬性：原文、翻譯、沒辨識到的字、聽到的內容。〔只用於顯示，不保存〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `ShadowingResult` 只用於顯示，不保存 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S179

> 「關鍵實體-跟讀句數紀錄：使用者念出聲並對過答案的一句。主要屬性：語言、日期。不包含原文、錄音與辨識到的文字，與學習時間分開保存。」

**① 標註原文**

跟讀句數紀錄：使用者念出聲並對過答案的一句。主要屬性：語言、日期。〔不包含原文、錄音與辨識到的文字〕侷限P1，〔與學習時間分開保存〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `ShadowingRecord` 只有語言與日期，不包含原文、錄音與辨識到的文字 |
| P2 | 1.5 侷限 | `ShadowingRecord` 與學習時間（`StudyTimeRecord`）分開保存 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

---

## 二、設計需求句

### S180

> 「C-DREQ-01-8：語音辨識的服務之後要能抽換（例如換成另一套辨識服務），抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則。」

無新增（只有品質要求）。

---

## 三、設計需求

S180 是外部服務可抽換（對抽換開放、對業務規則的修改封閉）的要求，屬於 OOD 的範圍。OOA 只把品質要求記成侷限。

| 句 | 原文摘要 | 侷限 |
|---|---|---|
| S180 | C-DREQ-01-8：語音辨識的服務之後要能抽換（例如換成另一套辨識服務），抽換時不能修改跟讀流程、比對、跟讀句數與其他業務規則。 | 語音辨識的服務會換成另一套；跟讀流程、比對、跟讀句數與其他業務規則不隨服務改變 |

---

## 知識表

### 自己核對原因表

跟讀改成自己核對的每一種原因，各要不要說明，以及錄音按鈕能不能按來重試。

| 名稱 | 說明原因與可以怎麼做 | 錄音按鈕 | 出處 |
|---|---|---|---|
| 使用者沒有錄音 (NOT_RECORDED) | 不說明 | 可以按 | S151-P2 |
| 沒有麥克風權限 (NO_PERMISSION) | 說明 | 可以按 | S151-P3 |
| 沒有麥克風 (NO_MICROPHONE) | 說明 | 可以按 | S151-P4 |
| 辨識服務不支援當前學習語言 (LANGUAGE_UNSUPPORTED) | 說明 | 不能按 | S151-P5 |
| 連不上辨識服務 (RECOGNIZER_UNREACHABLE) | 說明 | 可以按 | S151-P6 |

---

## 追溯索引

每個元素第一次被抽出的句子。

| 元素 | 出處 |
|---|---|
| `Shadowing`、`Shadowing.turnOn()`、`Shadowing.turnOff()`、`Shadowing.enabled`、`PluginUi.showShadowingSwitch()`、Shadowing — PluginUi 依賴 | S131（補充：S142、S143、S144） |
| `Shadowing.unavailableReason()`、`PluginUi.showShadowingUnavailable()`、Shadowing — PluginSwitch 依賴、Shadowing — CaptionFeed 依賴、Shadowing — SubtitleTrack 依賴、Shadowing — LanguagePreference 依賴、Shadowing — AudioTrack 依賴、Shadowing — Language 依賴 | S132 |
| `ShadowingSentence`、`Playback.playFrom()`、`Playback.currentTime()`、`ShadowingSentence.startTime()`、`ShadowingSentence.endTime()`、`Shadowing.stopAtSentenceEnd()`、`DisplaySentence.hasDialogue()`、Shadowing — ShadowingSentence 關聯、ShadowingSentence — DisplaySentence 關聯、Shadowing — Playback 依賴、Shadowing — DisplaySentence 依賴 | S133（補充：S143、S151） |
| `ShadowingSentence.absorbShortSentences()`、`DisplaySentence.gapTo()`、`Shadowing.replay()`、`Shadowing.showAnswer()`、`Shadowing.goToNext()` | S134（補充：S145、S148、S150、S151） |
| `Shadowing.isSubtitleHidden()`、`SubtitleScreen.hideSubtitle()`、BilingualSubtitle — Shadowing 依賴 | S135（補充：S141） |
| `ShadowingResult`、`ShadowingResult.original`、`ShadowingResult.translation`、`PluginUi.hideShadowingResult()`、`PluginUi.showShadowingPrompt()`、Shadowing — ShadowingResult 關聯 | S136 |
| `PluginUi.showShadowingResult()`、`ShadowingSentence.original()`、`ShadowingSentence.translations()`、PluginUi — ShadowingResult 依賴、Shadowing — PluginDisplaySettings 依賴 | S137（補充：S154） |
| `Shadowing.hasNext()` | S138 |
| `Shadowing.pressKey()`、`Shadowing.pausedByShadowing` | S139 |
| HoverPause — Shadowing 依賴 | S140 |
| `Shadowing.suspend()`、`Shadowing.suspended`、`Shadowing.isActive()`、ExplanationView — Shadowing 依賴、VocabularyCollector — Shadowing 依賴、VocabularyMarker — Shadowing 依賴 | S141（補充：S143） |
| `PluginUi.hideShadowing()`、Shadowing — BilingualSubtitle 依賴 | S142 |
| `Shadowing.resume()` | S143 |
| `Microphone`、`Microphone.hasPermission()`、`Recording`、`Shadowing.startRecording()`、`Microphone.requestPermission()`、Shadowing — Microphone 依賴 | S144（補充：S146、S147、S150、S151） |
| `PluginUi.showRecordingButton()`、`Shadowing.recordingButtonLabel()`、`Recording.inProgress`、`Shadowing.stopRecording()`、Shadowing — Recording 關聯 | S145（補充：S146、S147、S150） |
| `PluginUi.showRecordingTime()`、`Recording.duration`、`PluginUi.hideRecordingTime()` | S147 |
| `SpeechRecognizer`、`SpeechRecognizer.recognize()`、`Recording.heardText`、`ShadowingSentence.compare()`、`ShadowingResult.heardText`、Shadowing — SpeechRecognizer 依賴、SpeechRecognizer — Language 依賴、ShadowingSentence — Word 依賴、ShadowingResult — Word（沒辨識到的字） 關聯 | S148 |
| `Language.isSameWording()`、ShadowingSentence — Language 依賴、Language — JapaneseTokenizer 依賴 | S149 |
| `Shadowing.mergeNext()`、`Recording.hasHeardContent()`、`PluginUi.showNothingHeard()` | S150 |
| `SelfCheckReason`、`Shadowing.selfCheckReason`、`Microphone.isAvailable()`、`SpeechRecognizer.isSupported()`、`SpeechRecognizer.isReachable()`、`PluginUi.showSelfCheckReason()` | S151 |
| `PluginUi.showMergeButton()`、`Shadowing.isMergeAvailable()` | S152 |
| `ShadowingSentence.merge()` | S153 |
| `ShadowingRecord`、`Shadowing.countSentence()`、Shadowing — ShadowingRecord 依賴 | S156 |
| `ShadowingSentence.counted`、`Shadowing.userSeeked()` | S157 |
| `ShadowingRecord.date`、ShadowingRecord — Language 關聯 | S158 |
| `UnsentShadowing`、`UnsentShadowing.add()`、`UnsentShadowing.resend()`、`LinguaFlowService.saveShadowing()`、UnsentShadowing — ShadowingRecord 關聯、Shadowing — UnsentShadowing 依賴、UnsentShadowing — LinguaFlowService 依賴、LinguaFlowService — ShadowingRecord 關聯 | S159 |
| `Website.showShadowingCount()`、`StatisticsPeriod.shadowingCount()`、StatisticsPeriod — ShadowingRecord 依賴 | S160 |
| `ShadowingHistory`、`ShadowingHistory.totalCount()`、`Website.showTotalShadowingCount()`、ShadowingHistory — ShadowingRecord 關聯、Website — ShadowingHistory 依賴 | S161 |
| `Shadowing.userPlayed()` | S162 |
| `ShadowingSentence.isTranslationReady()`、`PluginUi.showTranslationPreparing()`、`Shadowing.showReadyTranslation()` | S165 |
| `Shadowing.microphoneLost()` | S173 |

## 待確認清單

| # | 出處 | 狀態 | 問題 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|

已解決：Q1（同時有好幾個條件不成立時只說明最前面的一個，使用者確認照預設，不重跑）、Q2（短句後面接著沒有對白的字幕時不併入，使用者確認照預設，不重跑）、Q3（重播時提示與按鈕播完再次停下才出現，使用者確認照預設，不重跑）、Q4（拖到合併範圍內的另一句不算離開，使用者確認照預設，不重跑）、Q5（中斷時不比對已聽到的內容，使用者確認照預設，不重跑）。
