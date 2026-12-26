# LinguaFlow — OOA 分析紀錄

- 需求來源：[需求.md](需求.md)
- 分析方法：物件導向分析：詳細思路圖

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
- 第 41 行：沒有設計需求的預設假設，不是需求句

---

## 一、需求檔：20261225-154448-listening-interference

### S225

> 「FR-001：選「高斯模糊」時，插件**必須**讓影片的聲音只留下低沉的部分，使輔音與單字的邊界變得不清楚，語調與節奏仍聽得出來。選其他選項時，影片**必須**是原聲。」

**① 標註原文**

⟨〔選〕行為P2⟩依賴L1〔「高斯模糊」〕屬性P1 屬性P3〔時〕侷限P7，插件**必須**⟨〔讓影片的聲音〕類別P5〔只留下低沉的部分〕類別P4 行為P6 行為P8⟩依賴L2，〔使輔音與單字的邊界變得不清楚，語調與節奏仍聽得出來〕侷限P9。〔選其他選項時〕侷限P11，影片**必須**〔是原聲〕行為P10。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性 | `PluginDisplaySettings.listeningInterference: ListeningInterference`；`ListeningInterference` 宣告為列舉，值記在聽力干擾表 |
| P2 | 1.5 行為 | `PluginDisplaySettings.chooseInterference(listeningInterference: ListeningInterference)` |
| P3 | 1.2 否 → 1.4 開新屬性（衍生） | `PluginDisplaySettings.hasBlur(): bool`：由聽力干擾表的「高斯模糊」欄得到 |
| P4 | 1.2 是（(a) 使用者聽得到、施加在影片聲音上的干擾） → 1.3 是（「高斯模糊」稱呼的是一類干擾，不是指某一個已存在的東西） → 開新類別 | 類別 `VideoBlur` |
| P5 | 1.2 是（(a) 使用者聽得到、由 YouTube 播放而不是本系統開發的聲音），屬於外部邊界 → 開一個邊界類別 | 邊界類別 `VideoSound` |
| P6 | 1.5 行為 | `VideoBlur.refresh()`：依目前選到的選項決定模糊或原聲 |
| P7 | 1.5 侷限 | `VideoBlur.refresh` 的限制：`PluginDisplaySettings.hasBlur` 為真時執行 `VideoSound.blur` |
| P8 | 1.5 行為（VideoBlur.refresh 的互動） | `VideoSound.blur()`：只留下影片聲音中低沉的部分 |
| P9 | 1.5 侷限 | `VideoSound.blur` 的限制：輔音與單字的邊界變得不清楚，語調與節奏仍聽得出來 |
| P10 | 1.5 行為（VideoBlur.refresh 的互動） | `VideoSound.restore()`：恢復原聲 |
| P11 | 1.5 侷限 | `VideoBlur.refresh` 的限制：`PluginDisplaySettings.hasBlur` 為假時執行 `VideoSound.restore`，影片是原聲 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | VideoBlur — PluginDisplaySettings | 依賴 | 2.1 從行為（決定模糊或原聲時讀選到的選項） → 2.2 否 | — |
| L2 | VideoBlur — VideoSound | 依賴 | 2.1 從行為（模糊影片的聲音或恢復原聲） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class ListeningInterference
  <<enumeration>> ListeningInterference
  class PluginDisplaySettings {
    listeningInterference: ListeningInterference
    +chooseInterference(listeningInterference: ListeningInterference)
    +hasBlur() bool
  }
  class VideoBlur {
    +refresh()
  }
  class VideoSound {
    +blur()
    +restore()
  }
  VideoBlur ..> PluginDisplaySettings : 決定模糊或原聲時讀選到的選項 [S225-L1]
  VideoBlur ..> VideoSound : 模糊影片的聲音或恢復原聲 [S225-L2]
  style VideoBlur fill:#ffe08a,stroke:#b38600,color:#000
  style VideoSound fill:#ffe08a,stroke:#b38600,color:#000
```

### S226

> 「FR-003：模糊後的聲音**必須**跟著 YouTube 的音量與靜音改變，在 YouTube 提供的每一種播放速度下都**必須**有效。」

**① 標註原文**

模糊後的聲音**必須**〔跟著 YouTube 的音量與靜音改變〕侷限P1，〔在 YouTube 提供的每一種播放速度下都**必須**有效〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S225-P8 → 1.5 侷限 | `VideoSound.blur` 的限制：模糊後的聲音大小跟著 YouTube 的音量改變，YouTube 靜音時聽不到 |
| P2 | 補充 S225-P8 → 1.5 侷限 | `VideoSound.blur` 的限制：在 YouTube 提供的每一種播放速度下都有效 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S227

> 「FR-004：瀏覽器還不准插件發出聲音時，影片**必須**先以原聲播放，**不得**顯示無法使用的訊息；使用者第一次操作頁面後**必須**開始模糊。」

**① 標註原文**

⟨〔瀏覽器還不准插件發出聲音時，影片**必須**先以原聲播放〕侷限P1⟩依賴L1，〔**不得**〕侷限P4〔顯示〕行為P3〔無法使用的訊息〕類別P2；〔使用者第一次操作頁面後**必須**開始模糊〕侷限P5。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S225-P6 → 1.5 侷限 | `VideoBlur.refresh` 的限制：`Browser.isSoundAllowed` 為假時不模糊，影片先以原聲播放 |
| P2 | 1.2 是（(a) 使用者看得到的畫面），屬於外部邊界 → 開一個邊界類別 | 邊界類別 `BlurScreen`（設定面板上顯示高斯模糊訊息的部分，名稱依命名對照） |
| P3 | 1.5 行為 | `BlurScreen.showBlurFailure()` |
| P4 | 1.5 侷限 | `BlurScreen.showBlurFailure` 的限制：瀏覽器還不准插件發出聲音時不執行，不視為無法模糊 |
| P5 | 補充 S225-P6 → 1.5 侷限 | `VideoBlur.refresh` 的限制：瀏覽器原本不准發出聲音時，使用者第一次操作頁面後執行，開始模糊 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | VideoBlur — Browser | 依賴 | 2.1 從行為（模糊前看瀏覽器准不准發出聲音） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class BlurScreen {
    +showBlurFailure()
  }
  class VideoBlur
  class Browser
  VideoBlur ..> Browser : 模糊前看瀏覽器准不准發出聲音 [S227-L1]
  style BlurScreen fill:#ffe08a,stroke:#b38600,color:#000
```

### S228

> 「FR-005：無法模糊時，影片**必須**以原聲照常播放，設定面板**必須**顯示「無法使用高斯模糊」與「重試」。按「重試」**必須**再次嘗試模糊，成功後訊息**必須**消失，仍然失敗時訊息**必須**維持顯示。改選其他選項或關閉插件開關時，訊息**必須**消失；再次選「高斯模糊」或打開時**必須**重新嘗試。」

**① 標註原文**

〔無法模糊〕屬性P1時，〔影片**必須**以原聲照常播放〕侷限P2，⟨設定面板**必須**〔顯示「無法使用高斯模糊」與「重試」〕侷限P3⟩依賴L1。⟨〔按「重試」〕行為P4〔**必須**再次嘗試模糊〕侷限P5⟩依賴L2，〔成功後〕侷限P7〔訊息**必須**消失〕行為P6，〔仍然失敗時訊息**必須**維持顯示〕侷限P8。⟨〔改選其他選項或關閉插件開關時，訊息**必須**消失〕侷限P9⟩依賴L3；〔再次選「高斯模糊」或打開時**必須**重新嘗試〕侷限P10。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性 | `VideoBlur.unavailable: bool`：由 `VideoBlur.refresh` 改變，無法模糊時為真，模糊成功後為假 |
| P2 | 補充 S225-P6 → 1.5 侷限 | `VideoBlur.refresh` 的限制：無法模糊時影片以原聲照常播放 |
| P3 | 補充 S227-P3 → 1.5 侷限 | `BlurScreen.showBlurFailure` 的限制：無法模糊時執行，在設定面板顯示「無法使用高斯模糊」與「重試」 |
| P4 | 1.5 行為 | `VideoBlur.retry()` |
| P5 | 1.5 侷限 | `VideoBlur.retry` 的限制：使用者按「重試」時執行，再次嘗試模糊 |
| P6 | 1.5 行為（VideoBlur.refresh 的互動） | `BlurScreen.clearBlurFailure()`：移除「無法使用高斯模糊」與「重試」 |
| P7 | 1.5 侷限 | `BlurScreen.clearBlurFailure` 的限制：模糊成功後執行 |
| P8 | 1.5 侷限 | `VideoBlur.retry` 的限制：仍然失敗時「無法使用高斯模糊」與「重試」維持顯示 |
| P9 | 1.5 侷限 | `BlurScreen.clearBlurFailure` 的限制：改選其他選項或關閉插件開關時也執行 |
| P10 | 補充 S225-P6 → 1.5 侷限 | `VideoBlur.refresh` 的限制：再次選「高斯模糊」或打開插件開關時重新嘗試模糊 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | VideoBlur — BlurScreen | 依賴 | 2.1 從行為（無法模糊時顯示訊息，成功後移除） → 2.2 否 | — |
| L2 | PluginUi — VideoBlur | 依賴 | 2.1 從行為（按「重試」） → 2.2 否 | — |
| L3 | VideoBlur — PluginSwitch | 依賴 | 2.1 從行為（決定移除訊息或重新嘗試時看插件開關） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class VideoBlur {
    unavailable: bool
    +retry()
  }
  class BlurScreen {
    +clearBlurFailure()
  }
  class PluginUi
  class PluginSwitch
  VideoBlur ..> BlurScreen : 無法模糊時顯示訊息，成功後移除 [S228-L1]
  PluginUi ..> VideoBlur : 按「重試」 [S228-L2]
  VideoBlur ..> PluginSwitch : 決定移除訊息或重新嘗試時看插件開關 [S228-L3]
```

### S229

> 「FR-006：選「噪音」時，插件**必須**播放咖啡廳人聲；**不得**再提供白噪音、街道與雨聲，也**不得**提供選擇種類的操作。」

**① 標註原文**

選〔「噪音」〕屬性P1〔時〕侷限P2，插件**必須**〔播放咖啡廳人聲；**不得**再提供白噪音、街道與雨聲〕侷限P3，也〔**不得**提供選擇種類的操作〕侷限P4。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性（衍生） | `PluginDisplaySettings.hasNoise(): bool`：由聽力干擾表的「噪音」欄得到 |
| P2 | 1.5 侷限 | `BackgroundNoise.play` 的限制：`PluginDisplaySettings.hasNoise` 為真時才執行 |
| P3 | 1.5 侷限 | `BackgroundNoise.play` 的限制：只播放咖啡廳人聲，不再提供白噪音、街道與雨聲 |
| P4 | 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：不提供選擇噪音種類的操作 |

**③ 線的萃取**：無。


**④ 本句增量圖**

```mermaid
classDiagram
  class PluginDisplaySettings {
    +hasNoise() bool
  }
```

### S230

> 「FR-007：「噪音音量」**必須**只在選「噪音」時顯示；調整方式、範圍與預設值依 20261223-190509/FR-011 的噪音音量，沒有顯示時**必須**保留原本的值。」

**① 標註原文**

〔「噪音音量」**必須**只在選「噪音」時顯示〕侷限P1；調整方式、範圍與預設值依 20261223-190509/FR-011 的噪音音量，〔沒有顯示時**必須**保留原本的值〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：`PluginDisplaySettings.hasNoise` 為真時才顯示「噪音音量」 |
| P2 | 補充 S225-P2 → 1.5 侷限 | `PluginDisplaySettings.chooseInterference` 的限制：改選其他選項時不改變 `PluginDisplaySettings.noiseVolume`，保留原本的值 |

**③ 線的萃取**：無。


**④ 本句增量圖**：無。

### S231

> 「FR-008：噪音播放與停止的時機、跟著 YouTube 音量的變化、循環、無法播放時的訊息與重試，**必須**依 20261223-190509/FR-012、20261223-190509/FR-014、20261223-190509/FR-016 與 20261223-190509/FR-018，其中「背景噪音為開啟」改為選「噪音」時，「關閉背景噪音」改為改選其他選項。」

**① 標註原文**

〔噪音播放與停止的時機〕侷限P1 侷限P2、跟著 YouTube 音量的變化、循環、〔無法播放時的訊息與重試〕侷限P3 侷限P4，**必須**依 20261223-190509/FR-012…與 20261223-190509/FR-018，其中「背景噪音為開啟」改為選「噪音」時，「關閉背景噪音」改為改選其他選項。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限（引用 20261223-190509/FR-012：背景噪音為開啟改為選「噪音」） | `BackgroundNoise.refresh` 的限制：`PluginDisplaySettings.hasNoise` 為真、插件開關為開啟且影片正在播放時才播放噪音，影片恢復播放時再次播放 |
| P2 | 1.5 侷限（引用 20261223-190509/FR-012：關閉背景噪音改為改選其他選項） | `BackgroundNoise.refresh` 的限制：改選其他選項或插件開關為關閉時停止噪音，不得播放 |
| P3 | 1.5 侷限（引用 20261223-190509/FR-018：關閉背景噪音改為改選其他選項） | `BackgroundNoise.refresh` 的限制：顯示「無法播放背景噪音」時改選其他選項或關閉插件開關，訊息消失 |
| P4 | 1.5 侷限（引用 20261223-190509/FR-018：再次打開改為再次選「噪音」） | `BackgroundNoise.refresh` 的限制：再次選「噪音」或打開插件開關時重新嘗試播放 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S232

> 「FR-009：插件更新後**必須**沿用原本的背景噪音設定：原本開啟時，不論種類都**必須**成為「噪音」；原本關閉或從未操作過時**必須**成為「關閉」；噪音音量**必須**不變。」

**① 標註原文**

〔插件更新後〕侷限P2**必須**〔沿用原本的背景噪音設定〕行為P1：〔原本開啟時，不論種類都**必須**成為「噪音」〕侷限P3；〔原本關閉或從未操作過時**必須**成為「關閉」〕侷限P4；〔噪音音量**必須**不變〕侷限P5。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為 | `PluginDisplaySettings.adoptNoiseSettings(noiseEnabled: bool)`：以原本的背景噪音開關決定聽力干擾的選項 |
| P2 | 1.5 侷限（推論前提：只沿用一次，之後以使用者選的選項為準） | `PluginDisplaySettings.adoptNoiseSettings` 的限制：插件更新後、還沒有聽力干擾的選項時執行 |
| P3 | 1.5 侷限 | `PluginDisplaySettings.adoptNoiseSettings` 的限制：原本開啟時，不論原本的種類，選項都成為 NOISE |
| P4 | 1.5 侷限 | `PluginDisplaySettings.adoptNoiseSettings` 的限制：原本關閉或從未操作過時，選項成為 OFF |
| P5 | 1.5 侷限 | `PluginDisplaySettings.adoptNoiseSettings` 的限制：不改變噪音音量 |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class PluginDisplaySettings {
    +adoptNoiseSettings(noiseEnabled: bool)
  }
```

### S233

> 「〔刪除〕FR-011：選「高斯模糊＋噪音」時，兩種干擾**必須**同時作用；高斯模糊**只能**改變影片的聲音，**不得**改變噪音。」

無新增（標〔刪除〕，主圖上的元素由 ooa 移除）。

### S234

> 「〔刪除〕FR-012：其中一種無法使用時，另一種**必須**照常作用，設定面板**必須**只顯示無法使用的那一種的訊息與重試；兩種都無法使用時**必須**各自顯示。」

無新增（標〔刪除〕，主圖上的元素由 ooa 移除）。

### S235

> 「FR-013：插件的設定面板**必須**以一個「聽力干擾」下拉選單取代「背景噪音」的開關與種類，選項依序為「關閉」「高斯模糊」「噪音」，一次**只能**選一個，從未操作過時為「關閉」。高斯模糊與噪音**不得**同時作用。」

**① 標註原文**

插件的設定面板**必須**〔以一個「聽力干擾」下拉選單〕侷限P1〔取代「背景噪音」的開關與種類〕侷限P2，〔選項依序為「關閉」「高斯模糊」「噪音」〕侷限P3，〔一次**只能**選一個〕侷限P4，〔從未操作過時為「關閉」〕侷限P5。〔高斯模糊與噪音**不得**同時作用〕侷限P6。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：以一個「聽力干擾」下拉選單顯示目前的選項並供選擇 |
| P2 | 1.5 侷限 | `PluginDisplaySettings` 不再有背景噪音的開關與種類，設定面板也不再提供 |
| P3 | 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：選項依序為「關閉」「高斯模糊」「噪音」 |
| P4 | 1.5 侷限 | `PluginDisplaySettings` 的聽力干擾同一時間只有一個選項 |
| P5 | 1.5 侷限 | `PluginDisplaySettings` 的聽力干擾從未操作過時為 OFF |
| P6 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：高斯模糊與噪音不同時作用 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S236

> 「FR-014：更換選項**必須**立即生效：原本的干擾**必須**停止，新選項的干擾**必須**開始，影片繼續播放。」

**① 標註原文**

〔更換選項**必須**立即生效〕侷限P1：〔原本的干擾**必須**停止〕侷限P2，〔新選項的干擾**必須**開始〕侷限P3，〔影片繼續播放〕侷限P4。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginDisplaySettings.chooseInterference` 的限制：執行後立即生效 |
| P2 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：更換選項後，自己是原本的干擾時停止作用 |
| P3 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：更換選項後，自己是新選項的干擾時開始作用 |
| P4 | 1.5 侷限 | `PluginDisplaySettings.chooseInterference` 的限制：執行時影片繼續播放 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S237

> 「FR-015：系統**必須**記住選項與噪音音量，換影片、開新分頁與重新開啟瀏覽器後維持不變，所有分頁共用；這些設定只在插件，**不得**出現在網站。」

**① 標註原文**

系統**必須**〔記住選項與噪音音量，換影片、開新分頁與重新開啟瀏覽器後維持不變〕侷限P1，〔所有分頁共用〕侷限P2；〔這些設定只在插件，**不得**出現在網站〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginDisplaySettings.remember` 的限制：記住聽力干擾的選項與噪音音量，換影片、開新分頁與重新開啟瀏覽器後維持不變 |
| P2 | 1.5 侷限（推論前提：共用同一份設定，已開著的其他分頁也依新的設定） | `PluginDisplaySettings` 的聽力干擾與噪音音量只有一份，所有分頁共用 |
| P3 | 1.5 侷限 | `PluginDisplaySettings` 的聽力干擾與噪音音量只在插件，不出現在網站 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S238

> 「FR-016：插件開關為關閉或正在播放廣告時，**不得**有任何干擾；插件開關打開或廣告結束後，選好的干擾**必須**恢復。」

**① 標註原文**

〔插件開關為關閉〕侷限P1或⟨〔正在播放廣告時，**不得**有任何干擾〕侷限P2⟩依賴L1；〔插件開關打開或廣告結束後，選好的干擾**必須**恢復〕侷限P3。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：插件開關為關閉時不作用，影片是原聲、沒有噪音 |
| P2 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：正在播放廣告時不作用，廣告是原聲、沒有噪音 |
| P3 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：插件開關打開或廣告結束後，依選好的選項恢復作用 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | VideoBlur — Playback | 依賴 | 2.1 從行為（決定模糊或原聲時看是否正在播放廣告） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class VideoBlur
  class Playback
  VideoBlur ..> Playback : 決定模糊或原聲時看是否正在播放廣告 [S238-L1]
```

### S239

> 「FR-017：跟讀開啟時（20261221-205519），高斯模糊與噪音都**不得**作用，影片**必須**是原聲，包括跟讀的播放與重播，也**不得**顯示無法使用的訊息；設定面板**必須**保留選好的選項與噪音音量、仍可調整，並說明跟讀時聽力干擾沒有作用。關閉跟讀後，選好的干擾**必須**恢復，不需要重新選擇。」

**① 標註原文**

〔跟讀開啟時〕行為P1（20261221-205519），⟨高斯模糊⟩依賴L1與⟨噪音⟩依賴L2都〔**不得**作用，影片**必須**是原聲，包括跟讀的播放與重播〕侷限P2，也〔**不得**顯示無法使用的訊息〕侷限P3；設定面板**必須**〔保留選好的選項與噪音音量、仍可調整〕侷限P4，並〔說明跟讀時聽力干擾沒有作用〕侷限P5。〔關閉跟讀後，選好的干擾**必須**恢復，不需要重新選擇〕侷限P6。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 行為（VideoBlur.refresh、BackgroundNoise.refresh 的互動） | `Shadowing.isEnabled(): bool`：跟讀是否開啟 |
| P2 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：`Shadowing.isEnabled` 為真時不作用，影片是原聲、沒有噪音，包括跟讀的播放與重播 |
| P3 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：`Shadowing.isEnabled` 為真時不顯示「無法使用高斯模糊」與「無法播放背景噪音」 |
| P4 | 1.5 侷限 | `PluginDisplaySettings.chooseInterference`、`PluginDisplaySettings.setNoiseVolume` 的限制：跟讀開啟時仍可執行，打開跟讀不改變選好的選項與噪音音量 |
| P5 | 1.5 侷限 | `PluginUi.showSettingsPanel` 的限制：跟讀開啟時說明跟讀時聽力干擾沒有作用 |
| P6 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：關閉跟讀後依選好的選項恢復作用，不需要重新選擇 |

**③ 線的萃取**

| ID | 兩端 | 關係 | 路徑 | 基數 |
|---|---|---|---|---|
| L1 | VideoBlur — Shadowing | 依賴 | 2.1 從行為（決定模糊或原聲時看跟讀是否開啟） → 2.2 否 | — |
| L2 | BackgroundNoise — Shadowing | 依賴 | 2.1 從行為（決定播放或停止噪音時看跟讀是否開啟） → 2.2 否 | — |

**④ 本句增量圖**

```mermaid
classDiagram
  class Shadowing {
    +isEnabled() bool
  }
  class VideoBlur
  class BackgroundNoise
  VideoBlur ..> Shadowing : 決定模糊或原聲時看跟讀是否開啟 [S239-L1]
  BackgroundNoise ..> Shadowing : 決定播放或停止噪音時看跟讀是否開啟 [S239-L2]
```

### S240

> 「FR-018：聽力干擾**不得**要求影片有字幕，也**不得**限定影片的語言或學習語言。」

**① 標註原文**

聽力干擾〔**不得**要求影片有字幕〕侷限P1，也〔**不得**限定影片的語言或學習語言〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：影片沒有字幕時照樣作用 |
| P2 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：不看影片的語言，也不看學習語言 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S241

> 「邊界-1：插件開關為關閉時：沒有任何干擾，仍可調整「聽力干擾」與噪音音量，打開後才作用。」

**① 標註原文**

插件開關為關閉時：沒有任何干擾，〔仍可調整「聽力干擾」與噪音音量〕侷限P1，〔打開後才作用〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginDisplaySettings.chooseInterference`、`PluginDisplaySettings.setNoiseVolume` 的限制：插件開關為關閉時仍可執行 |
| P2 | 1.5 侷限 | `PluginSwitch.turnOn` 的限制：執行後，插件開關關閉期間調整的聽力干擾與噪音音量才作用 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S242

> 「邊界-2：影片暫停時更換選項：影片維持暫停，恢復播放時以新的選項作用。」

**① 標註原文**

影片暫停時更換選項：〔影片維持暫停〕侷限P1，〔恢復播放時以新的選項作用〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginDisplaySettings.chooseInterference` 的限制：影片暫停時執行，影片維持暫停 |
| P2 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：影片暫停時更換選項，恢復播放時以新的選項作用 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S243

> 「邊界-3：選到目前已選的選項時：聲音與設定都不變。」

**① 標註原文**

〔選到目前已選的選項時：聲音與設定都不變〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginDisplaySettings.chooseInterference` 的限制：選到目前已選的選項時，聲音與設定都不變 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S244

> 「邊界-4：連續快速更換選項時：以最後選的為準。」

**① 標註原文**

〔連續快速更換選項時：以最後選的為準〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `PluginDisplaySettings.chooseInterference` 的限制：連續快速執行時，以最後選的選項為準，模糊與噪音都依它作用 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S245

> 「邊界-5：影片沒有在播放時按「無法使用高斯模糊」的「重試」：影片維持暫停，仍嘗試模糊並更新訊息。」

**① 標註原文**

影片沒有在播放時按「無法使用高斯模糊」的「重試」：〔影片維持暫停〕侷限P1，〔仍嘗試模糊並更新訊息〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `VideoBlur.retry` 的限制：影片沒有在播放時執行，影片維持暫停 |
| P2 | 1.5 侷限 | `VideoBlur.retry` 的限制：影片沒有在播放時仍嘗試模糊，並依結果更新「無法使用高斯模糊」的訊息 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S246

> 「邊界-6：其他插件已經在處理影片的聲音，因此無法模糊時：依 FR-005 處理。」

**① 標註原文**

〔其他插件〕✗〔已經在處理影片的聲音，因此無法模糊時〕侷限P1：〔依 FR-005 處理〕侷限P2 侷限P3 侷限P4 侷限P5。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| ✗ | 1.2 是（(a) 使用者另外安裝的插件），但在系統外，系統內不需要記錄它的屬性或行為 → 捨棄 | 捨棄「其他插件」 |
| P1 | 1.5 侷限 | `VideoBlur.refresh` 的限制：其他插件已經在處理影片的聲音時，視為無法模糊 |
| P2 | 1.5 侷限（引用 S228：以原聲照常播放並顯示訊息） | `VideoBlur.refresh` 的限制：因其他插件而無法模糊時，影片以原聲照常播放，設定面板顯示「無法使用高斯模糊」與「重試」 |
| P3 | 1.5 侷限（引用 S228：按「重試」再次嘗試） | `VideoBlur.retry` 的限制：因其他插件而無法模糊時也再次嘗試模糊，成功後訊息消失，仍然失敗時訊息維持顯示 |
| P4 | 1.5 侷限（引用 S228：改選或關閉插件開關時訊息消失） | `VideoBlur.refresh` 的限制：因其他插件而無法模糊時，改選其他選項或關閉插件開關，訊息消失 |
| P5 | 1.5 侷限（引用 S228：再次選到或打開時重新嘗試） | `VideoBlur.refresh` 的限制：因其他插件而無法模糊後，再次選「高斯模糊」或打開插件開關時重新嘗試 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S247

> 「邊界-7：以快速切換重聽或跳過句子時：選好的干擾繼續作用。」

**① 標註原文**

〔以快速切換重聽或跳過句子時：選好的干擾繼續作用〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：以快速切換重聽或跳過句子時，選好的干擾繼續作用 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S248

> 「邊界-8：切換為劇院模式或全螢幕時：選好的干擾繼續作用。」

**① 標註原文**

〔切換為劇院模式或全螢幕時：選好的干擾繼續作用〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：切換為劇院模式或全螢幕時，選好的干擾繼續作用 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S249

> 「邊界-9：多個分頁同時播放影片時：所有分頁使用同一個選項，各自作用在自己的影片。」

**① 標註原文**

多個分頁同時播放影片時：所有分頁使用同一個選項，〔各自作用在自己的影片〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：多個分頁同時播放影片時，每個分頁各自作用在自己的影片 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S250

> 「邊界-10：跟讀開啟時更換選項或調整噪音音量：記住新的設定，聲音不變，關閉跟讀後以新的設定作用。」

**① 標註原文**

跟讀開啟時更換選項或調整噪音音量：〔記住新的設定，聲音不變〕侷限P1，〔關閉跟讀後以新的設定作用〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S239-P4 → 1.5 侷限 | `PluginDisplaySettings.chooseInterference`、`PluginDisplaySettings.setNoiseVolume` 的限制：跟讀開啟時執行，記住新的設定，聲音不變 |
| P2 | 補充 S239-P6 → 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：跟讀開啟時改過設定的，關閉跟讀後以新的設定作用 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S251

> 「邊界-11：跟讀開啟但因條件不成立而暫停作用時（20261221-205519/FR-015）：仍算跟讀開啟，聽力干擾不作用。」

**① 標註原文**

〔跟讀開啟但因條件不成立而暫停作用時（20261221-205519/FR-015）：仍算跟讀開啟，聽力干擾不作用〕侷限P1。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S239-P1 → 1.5 侷限 | `Shadowing.isEnabled` 的限制：跟讀因條件不成立而暫停作用的期間仍為真，聽力干擾不作用 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S252

> 「邊界-12：顯示「無法使用高斯模糊」或「無法播放背景噪音」時打開跟讀：訊息消失，關閉跟讀後重新嘗試。」

**① 標註原文**

〔顯示「無法使用高斯模糊」或「無法播放背景噪音」時打開跟讀：訊息消失〕侷限P1，〔關閉跟讀後重新嘗試〕侷限P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 補充 S239-P3 → 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：訊息顯示時打開跟讀，訊息消失 |
| P2 | 補充 S239-P6 → 1.5 侷限 | `VideoBlur.refresh`、`BackgroundNoise.refresh` 的限制：無法模糊或無法播放後打開過跟讀的，關閉跟讀後重新嘗試 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S253

> 「關鍵實體-聽力干擾：使用者選擇的練習方式。主要屬性：選項（關閉、高斯模糊、噪音）、是否模糊影片的聲音、是否播放噪音。」

**① 標註原文**

聽力干擾：〔使用者選擇的練習方式〕職責P1。主要屬性：選項（關閉、高斯模糊、噪音）、是否模糊影片的聲音、是否播放噪音。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.5 職責 | `ListeningInterference` 的職責：使用者選擇的練習方式 |

**③ 線的萃取**：無。

**④ 本句增量圖**：無。

### S254

> 「關鍵實體-噪音：疊加在影片聲音上循環播放的咖啡廳人聲。主要屬性：噪音音量、來源、授權。」

**① 標註原文**

噪音：疊加在影片聲音上循環播放的咖啡廳人聲。主要屬性：噪音音量、〔來源〕屬性P1、〔授權〕屬性P2。

**② 點的萃取**

| ID | 路徑 | 結果 |
|---|---|---|
| P1 | 1.2 否 → 1.4 開新屬性 | `BackgroundNoise.source: string`：咖啡廳人聲的來源（原文沒有給值） |
| P2 | 1.2 否 → 1.4 開新屬性 | `BackgroundNoise.license: string`：咖啡廳人聲的授權（原文沒有給值） |

**③ 線的萃取**：無。

**④ 本句增量圖**

```mermaid
classDiagram
  class BackgroundNoise {
    source: string
    license: string
  }
```

### S255

> 「關鍵實體-插件設定：原有的背景噪音開關與種類改為一個聽力干擾的選項，噪音音量維持。所有分頁共用，只存在插件。」

無新增（「一個聽力干擾的選項」取代背景噪音的開關與種類在 S235 抽出；噪音音量不變在 S232 抽出；所有分頁共用、只存在插件在 S237 抽出）。

### S256

> 「受影響的既有功能-背景噪音：開關與種類合併成「聽力干擾」選單，移除白噪音、街道與雨聲，新增高斯模糊；「噪音音量」只在選「噪音」時顯示，原本的設定會自動沿用。」

無新增（「聽力干擾」選單取代開關與種類在 S235 抽出；移除白噪音、街道與雨聲在 S229 抽出；高斯模糊在 S225 抽出；「噪音音量」只在選「噪音」時顯示在 S230 抽出；沿用原本的設定在 S232 抽出）。

### S257

> 「受影響的既有功能-字幕：設定面板的「背景噪音」換成「聽力干擾」選單。」

無新增（設定面板以「聽力干擾」選單取代「背景噪音」在 S235 抽出）。

### S258

> 「受影響的既有功能-跟讀：跟讀開啟時沒有任何聽力干擾；原本開著背景噪音時，跟讀播放句子的期間仍聽得到噪音，之後不會。關閉跟讀後恢復選好的干擾。」

無新增（跟讀開啟時沒有任何聽力干擾、關閉跟讀後恢復在 S239 抽出；其餘是說明和原本行為的差別）。

---

## 知識表

聽力干擾 (Listening Interference)

| 名稱 | 高斯模糊 | 噪音 | 出處 |
|---|---|---|---|
| 關閉 (Off) | 無 | 無 | S225、S235-P3 |
| 高斯模糊 (Blur) | 有 | 無 | S225、S235-P3 |
| 噪音 (Noise) | 無 | 有 | S229、S235-P3 |

## 追溯索引

每個元素第一次被抽出的句子。

| 元素 | 出處 |
|---|---|
| `ListeningInterference`、`PluginDisplaySettings.listeningInterference`、`PluginDisplaySettings.chooseInterference()`、`PluginDisplaySettings.hasBlur()`、`VideoBlur`、`VideoSound`、`VideoBlur.refresh()`、`VideoSound.blur()`、`VideoSound.restore()`、VideoBlur — PluginDisplaySettings 依賴、VideoBlur — VideoSound 依賴 | S225（補充：S226、S227、S228、S230） |
| `BlurScreen`、`BlurScreen.showBlurFailure()`、VideoBlur — Browser 依賴 | S227（補充：S228） |
| `VideoBlur.unavailable`、`VideoBlur.retry()`、`BlurScreen.clearBlurFailure()`、VideoBlur — BlurScreen 依賴、PluginUi — VideoBlur 依賴、VideoBlur — PluginSwitch 依賴 | S228 |
| `PluginDisplaySettings.hasNoise()` | S229 |
| `PluginDisplaySettings.adoptNoiseSettings()` | S232 |
| VideoBlur — Playback 依賴 | S238 |
| `Shadowing.isEnabled()`、VideoBlur — Shadowing 依賴、BackgroundNoise — Shadowing 依賴 | S239（補充：S250、S251、S252） |
| `BackgroundNoise.source`、`BackgroundNoise.license` | S254 |

## 待確認清單

| # | 出處 | 狀態 | 問題 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|
