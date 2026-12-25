# LinguaFlow 的 Ⓑ 精煉紀錄

第 1 輪是合併 main 之前做的，節裡的版號指合併前的快照。合併 main 之前的編號依合併後主圖平移：S131–S171 → S181–S221、R38–R54 → R74–R90、衝突 5（C5）→ 衝突 11（C11）；原本的編號見合併前的快照 `合併前/ood-linguaflow-history/`。

## 第 1 輪

- 看的是：v2
- 範圍：和 v1 相比改過的元素，出處含 S181–S217，扣掉照 Form 畫的元素（C1、C2、C3、C4）
- 產生：R74–R87，存成 v3

### 驗收核對

| 情境 | 走到哪些元素 | 結果 |
|---|---|---|
| AC-01 | `PluginUi.showSettingsPanel` → `PluginDisplaySettings.setQuickSwitchEnabled`；`PluginUi` → `QuickSwitch.isTriggerable` → `goToPrevious`／`goToNext`／`replayCurrent` → `switchTo` → `Playback.playFrom`、`QuickSwitchScreen.showSwitchHint` | R86：設定面板只拿到「顯示字幕翻譯」，也沒有寫要列出三個按鍵的功能；R75：是否開啟沒有查詢；R83：沒有依播放位置找本句的操作；R82：句子的開頭只有顯示句出現的時間 |
| AC-02 | `QuickSwitch.replayCurrent` → `HoverPause.userPlayed` → `ExplanationPanel.close` → `Playback.playFrom`；滑鼠離開再移入 → `HoverPause.pointerLeft`、`pointerEntered` | R77：快速切換依賴解釋檢視的具體類別；R84：三個按鍵各寫一次相同的步驟 |
| AC-03 | `QuickSwitch.currentSentence` → `SubtitleTrack.sentenceAt`、`sentenceBefore`、`sentenceAfter` → `DisplaySentence.isSpoken` | R83；其餘走得通 |
| AC-04 | `PluginUi` → `PluginDisplaySettings.setNoiseEnabled`、`chooseNoiseType`、`setNoiseVolume` → `BackgroundNoise.refresh` → `play`、`stop` → `NoiseOutput` | R80：影片暫停、恢復與設定改變時沒有操作承接；R79：選定的噪音沒有元素發出聲音 |
| AC-05 | `BackgroundNoise.refresh` → `loudness` → `VideoVolume.volume`、`isMuted` → `NoiseOutput.changeLoudness` | R76、R79、R80；「和更換種類前差不多大」不算缺口：四種噪音的響度在製作音檔時調成一致（`research.md` R-04） |
| AC-06 | `BackgroundNoise.play` 失敗 → `NoiseScreen.showNoiseFailure`；`PluginUi.showSettingsPanel` → `BackgroundNoise.isUnplayable`；`retry` → `refresh` → `clearNoiseFailure` | R79：播放失敗的結果拿不到；R86：失敗後才打開設定面板時不知道要顯示訊息 |

### 改動表

| R# | 原則 | 改動前 | 改動後 | 理由（症狀） |
|---|---|---|---|---|
| R74 | 封裝 | `BackgroundNoise` 的 unplayable，`PluginDisplaySettings` 的 quickSwitchEnabled、noiseEnabled、noiseType、noiseVolume 沒有可見度 | 全部 `-` | 屬性不是私有的 |
| R75 | 封裝：剛好的查詢 | `PluginDisplaySettings`、`BackgroundNoise` 沒有這些資料的查詢 | 新增 `PluginDisplaySettings.isQuickSwitchEnabled()`、`isNoiseEnabled()`、`getNoiseType()`、`getNoiseVolume()`、`BackgroundNoise.isUnplayable()` | `QuickSwitch`、`BackgroundNoise` 與設定面板要讀設定，設定面板要讀噪音是否無法播放 |
| R76 | 依賴反轉 | `QuickSwitch ..> PluginUi : 判斷輸入與修飾鍵、顯示提示`、`BackgroundNoise ..> PluginUi : 顯示與移除無法播放的訊息`、`BackgroundNoise ..> YouTube : 讀音量與靜音`、`BackgroundNoise ..> Browser : 准不准發出聲音` | 抽出 `QuickSwitchScreen`（isTyping、isModifierPressed、isKeyHeld、showSwitchHint）、`NoiseScreen`（showNoiseFailure、clearNoiseFailure）、`VideoVolume`（volume、isMuted）、`NoiseOutput`（isSoundAllowed）；`PluginUi`、`YouTube`、`Browser` 實作，兩個業務類別只依賴抽象 | 業務類別依賴插件畫面、YouTube 讀取與瀏覽器的具體類別 |
| R77 | 依賴反轉 | `QuickSwitch ..> ExplanationView : 切換前關閉解釋面板` | 抽出 `ExplanationPanel`（isOpen、close），`ExplanationView` 實作，`QuickSwitch` 只依賴抽象；`ExplanationView.close` 的附註寫明由它關閉畫面上的面板 | 字幕與學習輔助依賴解釋檢視的具體類別，而解釋檢視已經依賴 `DisplaySentence`，兩個部分會互相依賴 |
| R78 | 單一職責 | `PluginUi.showSwitchHint` 的附註寫 `isTriggerable()` 為否時不執行；`clearNoiseFailure` 的附註寫播放成功後執行 | 兩個判斷分別移到 `QuickSwitch` 與 `BackgroundNoise`，畫面的操作只寫顯示與移除什麼 | 邊界類別的附註寫了做不做、何時做的規則判斷 |
| R79 | 承接需求 | `BackgroundNoise.play`、`stop` 沒有元素發出聲音，也拿不到播放失敗的結果；不知道正在播放哪一種 | `NoiseOutput` 新增 `play(noiseType: NoiseType, loudness: number): bool`、`changeLoudness(loudness: number)`、`stop()`，由 `Browser` 實作；`BackgroundNoise` 新增 `playingType` 與連到 `NoiseType` 的線 | S193「播放選定的噪音」、S195 大小改變、S196「不得同時播放兩種」、S199「噪音無法播放時」，沒有承接的元素 |
| R80 | 承接需求 | 沒有操作在影片暫停、恢復、音量或設定改變時決定播放或停止；`PluginUi ..> BackgroundNoise` 只有重試 | 新增 `BackgroundNoise.refresh()`，由 `PluginUi` 轉達影片、音量、開關與設定的改變；`retry` 改為執行 `refresh` | S193 暫停時停止、恢復時再次播放，S196「立即生效」，S214 第一次操作頁面後開始，沒有承接的操作 |
| R81 | 封裝 | `+BackgroundNoise.play()`、`+stop()`、`+loudness()` | 全部 `-` | 加上 `refresh` 後只有自己呼叫 |
| R82 | 承接需求 | 附註寫開始播放的位置不晚於 `DisplaySentence.startTime()` | 新增 `DisplaySentence.speechStartTime(): number`，切換依它播放 | S183「不得晚於該句第一個字說出的時間」且最多提早 200 毫秒；「[Music] Hello everyone」（S203）從 `startTime()` 播放會先聽完整段音樂 |
| R83 | 承接需求 | `SubtitleTrack` 只能找某一句的前後與第一句 | 新增 `SubtitleTrack.sentenceAt(position: number): DisplaySentence` | S182 本句是正在顯示或剛說完的那一句，沒有操作能從播放位置找到它 |
| R84 | 萃取 | 三個按鍵的操作各自處理視同手動播放、關閉面板、從句子開頭播放與提示 | 合成私有的 `QuickSwitch.switchTo(displaySentence: DisplaySentence, hint: string)`，三個操作只決定目標句與提示 | 三個按鍵走同一條路卻各寫一次 |
| R85 | 封裝 | `BilingualSubtitle.show` 讀 `QuickSwitch.currentSentence()` 再判斷是否在提早播放的期間 | 新增 `QuickSwitch.isLeadingIn(): bool`，字幕只問結果；`currentSentence` 改 `-` | 字幕讀快速切換的本句，再替它做判斷；改完後 `currentSentence` 只有自己呼叫 |
| R86 | 承接需求 | `PluginUi.showSettingsPanel(showTranslation: bool)` | `showSettingsPanel(settings: PluginDisplaySettings, noiseUnplayable: bool)`；附註補上列出三個按鍵的功能與無法播放時顯示訊息 | S189、S192 要顯示快速切換與背景噪音目前的值，AC-01 要列出按鍵說明，AC-06 失敗後才打開面板，操作拿不到這些輸入 |
| R87 | 承接需求 | 沒有寫背景噪音關閉後，無法播放的訊息怎麼處理 | `BackgroundNoise.refresh` 的附註補上：插件開關或背景噪音關閉時清除 `unplayable` 並移除訊息 | Q3（預設：關閉後移除） |

### 留給 Ⓒ 的清單

| 變化 | 出處 | 目前在模型中的位置 |
|---|---|---|
| 切換到哪一句、顯示什麼提示，依按下的按鍵而不同 | S181、S191 | `QuickSwitch.goToPrevious`、`replayCurrent`、`goToNext` |
| 按下按鍵後的動作依所處的情況而不同（還沒播到第一句、第一句、最後一句、播放結束、沒有任何一句） | S184、S201、S202 | 三個操作的附註、`QuickSwitch.currentSentence` |
| 能不能觸發快速切換，依多個條件判斷 | S185、S190 | `QuickSwitch.isTriggerable` |
| 發出哪一種聲音，依噪音的種類而不同 | S192、S217 | `NoiseOutput.play`、`NoiseType` |
| 噪音播放、停止或等待，依影片、開關、瀏覽器與播放失敗而不同 | S193、S199、S214 | `BackgroundNoise.refresh`、`play`（R79、R80） |
| 影片、音量、插件開關與插件設定改變時，字幕、滑鼠暫停與背景噪音都要跟著改變 | S196、S200、S209 | `PluginUi` 轉達給 `BilingualSubtitle`、`HoverPause`、`BackgroundNoise.refresh`（R80） |
| 發出噪音的方式依瀏覽器提供的功能而不同 | S193、S214 | `NoiseOutput`、`Browser`（R79） |
| 切換一句要依序指揮滑鼠暫停、解釋面板、播放器與畫面 | S183、S187、S188、S191 | `QuickSwitch.switchTo`（R84） |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `PluginUi ..> QuickSwitch` 與 `QuickSwitch ..> QuickSwitchScreen`（`PluginUi` 實作） | 畫面要轉達按鍵並問要不要攔下，快速切換要問是否正在輸入並顯示提示；已降成依賴抽象（R76） |
| `PluginUi ..> BackgroundNoise` 與 `BackgroundNoise ..> NoiseScreen`（`PluginUi` 實作） | 畫面要轉達改變與重試，背景噪音要顯示與移除訊息；已降成依賴抽象（R76） |
| `ExplanationView` 實作 `ExplanationPanel`，又依賴 `DisplaySentence` | 都是解釋檢視指向字幕與學習輔助，方向單一（R77） |

### 待確認問題

| # | 狀態 | 說明 |
|---|---|---|
| Q1 | 預設 | 噪音音量調到 0%～100% 以外時不接受，維持原狀（OOA 預設） |
| Q2 | 預設 | 影片沒有在播放時按「重試」，依 FR-012 不播放，訊息維持，恢復播放時再次播放（OOA 預設） |
| Q3 | 預設 | 「無法播放背景噪音」顯示著時關閉背景噪音或插件開關，訊息還要不要顯示（本步開的預設：清除並移除訊息，再次開啟後重新播放；由 R87 承接） |

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 播放位置與從某處播放留在 `Playback` | S182「正在顯示的那一句」、S183「從該句的開頭開始播放」 | 不拆出新的抽象：它們和暫停、繼續、是否播放中都是影片的播放，實作的只有 `YouTube` 一個；音量只有背景噪音要用，所以另放 `VideoVolume` | `position`、`playFrom` 移到新的介面，`QuickSwitch` 多依賴一個抽象 | Ⓑ |
| 噪音設定留在 `PluginDisplaySettings`，類別不改名 | S218「在既有的『顯示字幕翻譯』之外，新增…」 | 不拆也不改名：需求把它們寫成同一份插件設定，一起記住、一起由所有分頁共用 | 拆出噪音設定的類別，或把類別改名為插件設定，字幕與畫面的線跟著改 | Ⓑ |
| 影片與設定改變由誰告知背景噪音 | S193、S196 | 沿用既有做法，由 `PluginUi` 轉達；要不要改成通知交給 Ⓒ | 改成影片與設定主動通知背景噪音 | Ⓒ 前半 |
| 設定面板怎麼開關、選到哪裡留在畫面 | S208「設定面板維持開啟」 | 不移：和 20261218-234241 的決定相同，這是畫面怎麼開關，不涉及業務資料 | 新增記住設定面板狀態的業務類別 | Ⓑ |

### 推論前提

| 前提 | 用在哪裡 |
|---|---|
| 影片播放結束時，`Playback.isPlaying` 為否（驗收時更正：緩衝時仍為是，原本寫成為否；緩衝改由 `Playback.isBuffering` 判斷，見流程紀錄 R88） | `BackgroundNoise.refresh`（R80） |
| 影片播放結束時，播放位置在最後一句之後 | `QuickSwitch.currentSentence` 以 `sentenceAt` 得到最後一句（S201、R83） |
| 使用者自己移動影片位置後，播放位置就不在提早播放的期間內 | `QuickSwitch.isLeadingIn` 為否，本句改由播放位置決定（R85） |
| 發出噪音的是瀏覽器，插件只告訴它種類與大小 | `NoiseOutput` 由 `Browser` 實作（R79） |
| 使用者在一個分頁改的設定，其他分頁的插件畫面會知道 | `PluginUi` 轉達給各分頁的 `BackgroundNoise.refresh`（S200、R80） |

## 第 2 輪

- 看的是：v3
- 範圍：和 v1（合併前的 main）相比改過的元素，出處含 S181–S224，扣掉照 Form 畫的元素（C11）；第 1 輪已診斷過的元素沒有再改，這一輪看合併後兩邊同時成立的地方，以及技術項交給主圖的 5 條依賴線
- 產生：R92–R94，存成 v4

### 驗收核對

| 情境 | 走到哪些元素 | 結果 |
|---|---|---|
| AC-01 | `PluginUi.showSettingsPanel` → `PluginDisplaySettings.setQuickSwitchEnabled`；`PluginUi.pressKey` → `QuickSwitch.isTriggerable` → `goToPrevious`／`goToNext`／`replayCurrent` → `switchTo` → `Playback.playFrom`、`QuickSwitchScreen.showSwitchHint`；在搜尋框輸入 asd → `pressKey` 判斷正在輸入文字 | 走得通（R93 改過後） |
| AC-02 | `PluginUi.pressKey` → `QuickSwitch.replayCurrent` → `HoverPause.userPlayed` → `ExplanationPanel.close` → `Playback.playFrom`；滑鼠離開再移入 → `HoverPause.pointerLeft`、`pointerEntered` | 走得通（R93 改過後） |
| AC-03 | `QuickSwitch.currentSentence` → `SubtitleTrack.sentenceAt`、`sentenceBefore`、`sentenceAfter` → `DisplaySentence.isSpoken` | 走得通 |
| AC-04、AC-05 | `PluginDisplaySettings.setNoiseEnabled`、`chooseNoiseType`、`setNoiseVolume` → `BackgroundNoise.refresh` → `loudness` → `NoiseOutput` | 走得通 |
| AC-06、AC-07、AC-08、AC-09 | `BackgroundNoise.play` 失敗 → `NoiseScreen.showNoiseFailure`；`retry`、`refresh` → `clearNoiseFailure`；`PluginDisplaySettings.setNoiseVolume` | 走得通 |

### 改動表

| R# | 原則 | 改動前 | 改動後 | 理由（症狀） |
|---|---|---|---|---|
| R92 | 承接需求 | `VocabularyCollector ..> VocabularyBook : 加入、查詢是否已在單字庫`、`VocabularyCollector ..> VocabularyEntry : 切換狀態`、`VocabularyCollector ..> LanguagePreference : 母語與當前學習語言`；附註寫 `book.add`、`book.find`、`entry.switchStatus`、`entry.addExample` | 移除三條線；`VocabularyCollector.add`、`switchStatus` 的附註改成請服務執行，規則仍由服務端的 `VocabularyBook`、`VocabularyEntry` 承接，語言隨 `VocabularyCandidate` 帶入 | 承接加入與切換的操作拿不到 `VocabularyBook`、`VocabularyEntry`：單字庫由服務保管，插件與網站以 API 操作（和 R66 同一個決定；S35、S38、S79；技術項第 4–6 行，已核對 `packages/core/src/application/VocabularyCollector.ts` 只用到 `VocabularyService` 與 `VocabularyItem`） |
| R93 | 萃取 | `PluginUi.pressShadowingKey` 處理跟讀的按鍵；快速切換的按鍵另由 `QuickSwitch.isTriggerable` 經 `QuickSwitchScreen.isTyping`、`isModifierPressed`、`isKeyHeld` 判斷，跟讀開啟與否再由合併時加的 `ShadowingSwitch.isEnabled`（R91，`QuickSwitch ..> ShadowingSwitch : 跟讀開啟時不觸發`、`ShadowingSwitch <\|.. Shadowing`）擋下 | 合成 `PluginUi.pressKey(key, typing, modifierDown, repeated): bool`；輸入文字、修飾鍵、按住不放與要不要攔下只判斷一次；移除 `QuickSwitchScreen` 的三個查詢與 `ShadowingSwitch`、`QuickSwitch ..> ShadowingSwitch`、`ShadowingSwitch <\|.. Shadowing`；`shadowingKeyHeld` 改名 `handledKeyHeld` | 同一次按鍵走同一條路，卻分成兩種處理：S139 與 S185、S186 要求的判斷各寫一次，按 S 時兩邊各自決定做不做，結果靠哪一邊先註冊決定（S222） |
| R94 | 承接需求 | `Shadowing.turnOn`、`turnOff` 的附註沒有寫傳達開關狀態 | 附註加上執行 `ShadowingScreen.showShadowingSwitch` | S131「看得出目前是開啟或關閉」，只有 `conditionsChanged` 會執行，開啟與關閉的當下沒有承接（程式已經這樣做） |

### 留給 Ⓒ 的清單

| 變化 | 出處 | 目前在模型中的位置 |
|---|---|---|
| 按下按鍵後做什麼、要不要攔下，依跟讀開啟或關閉而不同：S 是跳過這句或下一句／重播本句，A、D 沒有作用／上一句、下一句，Space、Q、R、E 是跟讀的操作／照原本的用途 | S139、S145、S152、S181、S185、S222、S223 | `PluginUi.pressKey` 依 `Shadowing.isEnabled` 分支（R93） |
| 跟讀開啟時，按鍵的作用又依影片播放中或因跟讀而停下而不同 | S139、S222 | `PluginUi.pressKey`、`Shadowing.isPausedByShadowing` |

### 仍存在的耦合

| 耦合 | 為什麼還在 |
|---|---|
| `PluginUi ..> QuickSwitch`、`PluginUi ..> Shadowing` 與 `QuickSwitchScreen`、`ShadowingScreen`（`PluginUi` 實作） | 畫面要轉達按鍵，業務類別要顯示提示與跟讀的內容；業務類別只依賴抽象（R41、R76） |
| `BilingualSubtitle ..> ServiceStatus` | 技術項第 2 行寫程式中沒有需要它的行為，合併 main 後已經有：`BilingualSubtitle.syncSettings` 以 `serviceStatus.isReachable()` 分辨服務無法連線或回傳錯誤，保留 |
| `ExplanationView "*" --> "0..1" AiExplanation` | 技術項第 3 行寫面板不持有 AI 解釋，合併 main 後已經持有：`ExplanationView` 的 `aiExplanation` 記著目前內容的 AI 解釋，保留 |

### 待確認問題

| # | 狀態 | 說明 |
|---|---|---|
| Q1 | 已解決（使用者回答） | 噪音音量拖到底時停在 0% 或 100% |
| Q2 | 已解決（使用者回答） | 影片沒有在播放時按「重試」不播放，訊息維持 |
| Q3 | 已解決（使用者回答） | 關閉背景噪音或插件開關時移除無法播放的訊息 |
| Q4 | 預設（還沒有問過使用者） | 跟讀開啟但暫停作用時，按 A、S、D 要不要恢復成快速切換；預設維持停用，和 `Shadowing.isEnabled` 為真時相同 |

### 設計決定

| 要決定的事 | 原文 | 決定與理由 | 另一種做法會改什麼 | 回到哪一步 |
|---|---|---|---|---|
| 要不要在主圖補上程式裡的 `VocabularyService` | S38「加入失敗」、S79 | 不補：R66 對同一件事只移除線、在附註寫由服務執行，這裡照同樣的做法；需求已滿足 | 新增抽象 `VocabularyService`，`VocabularyCollector` 依賴它，`LinguaFlowService` 實作它，單字庫模組多一個類別 | Ⓑ |

### 推論前提

| 前提 | 用在哪裡 |
|---|---|
| 按住不放的按鍵第一次按下時已處理，之後條件改變（例如開始播放廣告）仍不交給 YouTube，直到放開 | `PluginUi.pressKey`、`handledKeyHeld`（R60 對跟讀已是這樣，R93 讓 A、S、D 也一樣；YouTube 沒有用到 A、S、D，使用者感覺不出差別） |
