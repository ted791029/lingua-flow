# LinguaFlow 的 Ⓑ 精煉紀錄

R95 已由 plan 20261223-190509-playback-controls 的直接修用過（移除 `Shadowing.isEnabled`，見對照表第 5 輪），主圖上沒有留下標籤；這次從 R96 接續，避免同一個編號指兩件事。

## 第 1 輪

- 看的是：v2
- 範圍：和 v1 相比改過的元素，出處含 S225–S258，扣掉照 Form 畫的元素（C9、C10、C11、C12）
- 產生：R96–R103，存成 v3

### 驗收核對

| 情境 | 走到哪些元素 | 結果 |
|---|---|---|
| AC-01 | `PluginUi.showSettingsPanel` → `PluginDisplaySettings.getListeningInterference`、`hasNoise`；`chooseInterference` → `PluginUi` 轉達 → `VideoBlur.refresh` → `VideoSound.blur`、`restore`；廣告 → `Playback.isAdPlaying`；重新開啟 → `PluginDisplaySettings.remember` | R100：設定面板讀不到目前的選項；R102：選項與廣告改變時沒有元素執行 `VideoBlur.refresh` |
| AC-02 | `PluginDisplaySettings.adoptNoiseSettings` → `BackgroundNoise.refresh` → `play` → `NoiseOutput`；`Shadowing.turnOn`、`turnOff` → `ShadowingScreen.showShadowingSwitch` → `VideoBlur.refresh`、`BackgroundNoise.refresh` | R99：噪音是否正在播放沒有元素記著；R102：打開或關閉跟讀時沒有元素執行兩個 `refresh`；R103 改過後走得通 |
| AC-03 | `VideoBlur.refresh` → `VideoSound.blur` 沒有成功 → `BlurScreen.showBlurFailure`；`BackgroundNoise.refresh` 照常；`VideoBlur.retry` → `clearBlurFailure` | R98：拿不到有沒有模糊成功；R96：`BlurScreen` 沒有實作的類別；R101：失敗後才打開設定面板時不知道要顯示訊息 |

### 改動表

| R# | 原則 | 改動前 | 改動後 | 理由（症狀） |
|---|---|---|---|---|
| R96 | 依賴反轉 | `VideoBlur ..> VideoSound : 模糊影片的聲音與恢復原聲`、`VideoBlur ..> Browser : 准不准發出聲音` 指向具體的邊界類別；`BlurScreen` 沒有實作 | `VideoSound` 改成介面並新增 `isSoundAllowed(): bool`，由 `Browser` 實作；移除 `VideoBlur ..> Browser`，出處併到 `VideoBlur ..> VideoSound`；新增 `BlurScreen <\|.. PluginUi`；拿掉兩則「邊界」附註 | 業務類別 `VideoBlur` 依賴瀏覽器與影片聲音的具體類別（C-DOM-01 也不准它們留在 Level 0） |
| R97 | 依賴反轉 | `VideoBlur ..> Shadowing : 跟讀開啟時不模糊`、`BackgroundNoise ..> Shadowing : 跟讀開啟時不播放` | 新增抽象 `ShadowingSwitch`（`isEnabled(): bool`），`Shadowing` 實作；兩條線改指向它 | 字幕與學習輔助依賴跟讀的具體類別，而跟讀已依賴字幕與學習輔助，兩個部分會互相依賴 |
| R98 | 承接需求 | `VideoSound.blur()` 沒有回傳值 | `VideoSound.blur(): bool`；附註寫沒有成功時仍是原聲 | S228「無法模糊時」、S246，`VideoBlur.refresh` 拿不到有沒有成功（AC-03） |
| R99 | 承接需求 | `BackgroundNoise.play` 的附註要分辨有沒有在播放；`playingType` 已隨噪音的種類移除 | 新增 `BackgroundNoise.playing: bool`，播放成功時記下，`stop()` 時清除 | S193、S195、S196：沒有元素記著噪音是否正在播放，分不出要開始播放還是改變大小（AC-02） |
| R100 | 封裝：剛好的查詢 | 目前的選項與是否無法模糊都是私有屬性，沒有查詢 | 新增 `PluginDisplaySettings.getListeningInterference()`、`VideoBlur.isUnavailable()` | 設定面板要顯示目前的選項（S235、AC-01）與是否無法模糊（S228） |
| R101 | 承接需求 | `PluginUi.showSettingsPanel(settings, noiseUnplayable)` | 新增參數 `blurUnavailable: bool`、`shadowingEnabled: bool`；`showShadowingSwitch` 的附註補上面板開著時更新說明 | S228、S239 要在設定面板顯示訊息與說明，操作拿不到這兩個輸入（AC-03） |
| R102 | 承接需求 | `PluginUi ..> VideoBlur` 只有重試；沒有寫跟讀的開關改變時由誰執行 `refresh` | `PluginUi` 轉達選項、開關、廣告、跟讀與影片的改變給 `VideoBlur.refresh`，也轉達跟讀的改變給 `BackgroundNoise.refresh`；`showShadowingSwitch` 的附註寫出兩個 `refresh`；`VideoBlur` 補上主動物件的附註 | S225、S236「立即生效」、S238、S239 沒有承接的線與附註（AC-01、AC-02） |
| R103 | 封裝 | `+PluginDisplaySettings.adoptNoiseSettings(noiseEnabled: bool)` | 改 `-`；附註寫明讀取記住的設定、還沒有聽力干擾的選項時執行 | 沒有別的類別呼叫，只有自己讀取設定時用到 |

### 留給 Ⓒ 的清單

| 變化 | 出處 | 目前在模型中的位置 |
|---|---|---|
| 有哪些干擾要作用，依選到的選項而不同 | S225、S229、S235 | `PluginDisplaySettings.hasBlur`、`hasNoise` |
| 影片的聲音是模糊、原聲、等待或無法模糊，依選項、開關、廣告、跟讀與瀏覽器而不同 | S225、S227、S228、S238、S239 | `VideoBlur.refresh` |
| 選項、開關、廣告或跟讀改變時，高斯模糊與背景噪音都要跟著改變 | S236、S238、S239 | `PluginUi` 轉達給 `VideoBlur.refresh`、`BackgroundNoise.refresh`（R102） |
| 高斯模糊與背景噪音各自作用、停止、失敗後重試的流程相像 | S228、S231 | `VideoBlur.refresh`、`BackgroundNoise.refresh` |
| 模糊影片聲音的方式依瀏覽器提供的功能而不同 | S225、S227、S246 | `VideoSound`、`Browser`（R96） |
| 噪音的種類由四種改成只有咖啡廳人聲 | S229 | `NoiseOutput.play` |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `PluginUi ..> VideoBlur` 與 `VideoBlur ..> BlurScreen`（`PluginUi` 實作） | 畫面要轉達改變與重試，高斯模糊要顯示與移除訊息；已降成依賴抽象（R96） |
| `Shadowing` 實作 `ShadowingSwitch`，又依賴字幕與學習輔助的類別 | 都是跟讀指向字幕與學習輔助，方向單一（R97） |

### 待確認問題

| # | 狀態 | 說明 |
|---|---|---|

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 跟讀是否開啟要不要加進既有的 `ShadowingStatus` | S239「跟讀開啟時」、S251「仍算跟讀開啟」 | 不加，另開 `ShadowingSwitch`：既有五個使用者只問是否作用中（`isActive`），高斯模糊與背景噪音只問是否開啟，合在一起時兩邊都要依賴自己不用的操作 | `ShadowingStatus` 多一個 `isEnabled`，少一個介面與一條實作線 | Ⓑ |
| 高斯模糊與背景噪音共同的條件（插件開關、跟讀、廣告）要不要合成一個類別 | S238、S239 | 不合：共同的只有三個查詢，各自由擁有資料的類別回答；背景噪音還要看暫停、緩衝與音量，兩者的作用也不同；需求已滿足，沒有要增加第三種干擾 | 新增判斷條件的類別，兩個 `refresh` 改問它 | Ⓑ |
| `BackgroundNoise.source`、`license` 沒有人讀 | S254「主要屬性：噪音音量、來源、授權」 | 保留屬性、不加查詢：需求把它們列為噪音的資料，但沒有任何畫面或操作要讀 | 移除兩個屬性，或加上查詢給授權清單使用 | Ⓑ |

### 推論前提

| 前提 | 用在哪裡 |
|---|---|
| 換影片後畫面可能換成另一個影片元素，要再決定一次模糊或原聲（R-02） | `VideoBlur.refresh` 在影片改變時執行（R102） |
| 沿用舊設定只看記住的內容，不靠插件更新的事件（R-03） | `PluginDisplaySettings.adoptNoiseSettings` 在讀取設定時執行（R103） |
| YouTube 的音量、靜音與播放速度改變時，模糊後的聲音自己會跟著變（R-01） | `VideoBlur` 不依賴 `VideoVolume`，音量改變時不執行 `refresh`（R102） |
