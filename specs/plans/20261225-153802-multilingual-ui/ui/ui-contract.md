# UI 契約：LinguaFlow 多語系介面

**Plan**：`20261225-153802-multilingual-ui`

## 共用約定

- 範圍：畫面的版面、操作與資料都不變，只改介面文字的來源、語言、語言標示、字型與放不下時的排法。各介面沒有寫到的部分一律沿用先前 plan 的契約。
- 介面對照：UI-01 是新增。UI-02 修改 20261223-190509 的 UI-01、UI-02、UI-04、UI-05 與 20261221-205519 的 UI-01、UI-02；UI-03 修改 20261223-190509 的 UI-03；UI-04 修改 20261221-205519 的 UI-04、UI-05；UI-05 修改 20261218-234241 的 UI-04；UI-06 修改 20261218-234241 的 UI-07；UI-07 修改 20261221-205519 的 UI-06；UI-08 修改 20261218-234241 的 UI-06。定位都不變。
- 翻譯檔：5 種內建語言的全部文字在 `ui/translations/zh-Hant.json`、`zh-Hans.json`、`en.json`、`ja.json`、`ko.json`，每份 313 段、代號與順序相同，實作時原樣放進 `packages/core/shared/translations/`。先前契約寫出的繁體中文等於 `zh-Hant.json` 中同一段的值；本契約不重抄文字，只寫代號。
- 代號的分組：`common.` 是插件與網站共用；`website.` 是網站（其下 `nav`、`error`、`settings`、`home`、`vocabulary` 依畫面分組）；`extension.` 是插件（其下 `switch`、`settings`、`quickSwitch`、`notice`、`subtitle`、`panel`、`shadowing` 依畫面分組）。看得到的文字用功能命名；只給螢幕閱讀器讀的名稱以 `Name`（或 `.name`）結尾；提示的說明以 `Detail` 結尾，可以怎麼做以 `HowTo` 結尾。
- 繁體中文相同而代號不同：同一段繁體中文在其他語言可能不同，不得因為繁體中文相同就合併代號。例如快速切換的「下一句」`extension.quickSwitch.next` 與跟讀的 `extension.shadowing.next`、`extension.settingsUnavailable` 與 `extension.shadowing.condition.noSettings`、`extension.notice.noContent` 與 `extension.shadowing.condition.noContent`。
- 變動內容：只使用 `{名稱}` 與 `{count, plural, …}` 兩種寫法。數量一律命名為 `count`，每種語言自行決定寫成 `{count}` 或 `plural`；其他名稱只能寫成 `{名稱}`。因此各語言「種類相同」是指：變動內容的名稱集合相同，而且只有 `count` 可以使用 `plural`。不使用 `number`、`date`、`select` 等其他語法。
- 變動內容的名稱與意思：`language`、`source`、`native` 是語言名稱；`text` 是單字或片語；`sentence` 是例句；`lemma` 是原形；`translation` 是將存入的翻譯；`status` 是狀態標記；`reason`、`howTo` 是另一段介面文字；`date`、`weekday`、`from`、`to`、`period` 是日期；`page`、`pages` 是頁次；`time` 是錄音時間；`heard` 是聽到的內容；`count` 是數量。
- 變動內容放進元素：文字中的變動內容需要自己的定位或 `lang` 時（例如學習語言標籤的語言名稱、`ext-shadowing-paused-reason`），把它的元素放在那段文字中 `{名稱}` 的位置，前後的文字由翻譯決定，不得假設它在開頭或結尾。
- 不拼接：一句話只用一個代號，不把兩段文字接成一句，也不把標點寫在程式中。原本拼接的地方改用的代號列在各介面；「狀態」不當變動內容插入句子，改成每種狀態各一段（`…Memorizing`、`…Mastered`），單字與片語也各一段（`word…`、`phrase…`）。
- 不進翻譯檔的內容：產品名稱 `LinguaFlow` 與插件開關上的 `LF`、按鍵名稱（`A`、`S`、`D`、`Space`、`Q`、`R`、`E`）、百分比（`60%`）、期間選項之間的「／」（`aria-hidden="true"`）、網站網址。`aria-label` 需要按鍵時，所有語言都是「按鍵名稱＋半形空格＋那段文字」。
- 語言的決定與補字：前端不自行決定介面語言。每段文字依「介面語言的文字、補上的英文、補上的繁體中文、隨產品附上的繁體中文」的順序取第一個有的；套用失敗視為沒有這一段。套用時依這段文字實際的語言處理單複數，不是依介面語言。
- 標示語言（NFR-007）：網站的 `html` 與插件每個 Shadow DOM 宿主的 `lang` 是介面語言。補上的文字，在包住它的元素標示它實際的語言；補上的文字用在 `placeholder`、`option` 時，`lang` 標在該元素；`aria-label` 與 `title` 不標，因為它們不使用畫面的字型。網站的 `document.title` 不另外標示。原文、例句、翻譯與解釋照先前的規則標示自己的語言。
- 句子中的語言名稱：以 `Intl.DisplayNames(介面語言)` 產生；補上的文字中的語言名稱用這段文字實際的語言產生。繁體中文的 `kn` 固定為「卡納達文」，其餘與現在的名稱相同。
- 選單中的語言名稱：每個 `option` 以該語言自己的名稱顯示（`Intl.DisplayNames(該語言)`，第一個字母依該語言改為大寫；`id` 固定為 `Bahasa Indonesia`），並標示 `lang`。選項、值與順序不變，不標示哪些語言沒有介面翻譯。
- 日期：以 `Intl.DateTimeFormat(介面語言)` 產生，日期用 `{ year: 'numeric', month: 'short', day: 'numeric' }`，星期用 `{ weekday: 'long' }`，月份用 `{ year: 'numeric', month: 'long' }`；語序與標點由翻譯檔決定。一週的開始沿用既有規則。
- 字型：`:lang(zh-Hans)`、`:lang(ja)`、`:lang(ko)` 各自重新定義 10 個 `--text-*-font-family`，只把其中的正黑體、蘋方、Noto Sans TC 換成 `specs/truth/ui/DESIGN.md`「字體」列出的字型。元素標了和外層不同的 `lang` 時，要在該元素重新套用它的角色的 `font-family`，才會換成對應的字型。
- 文字長度（NFR-005）：任何語言都不以省略號截斷、不縮小字級。按鈕的固定高度改為最小高度，文字放不下時換行；同一列放不下時整個項目換到下一列；沒有空格的長詞在詞中斷行；`select` 不超過所在的欄位。各介面列出需要改的元素。
- 錯誤訊息：只依錯誤代碼選文字，不顯示服務回覆的 `message`。取代 20261125-220826 共用約定的「失敗原因的說明文字」，對應如下。

  | 情況 | 網站 | 插件 |
  |---|---|---|
  | 連不上或逾時 | `common.error.unreachable` | `common.error.unreachable` |
  | `invalid_request` | `website.error.invalidRequest` | `common.error.service` |
  | `blank_translation` | `website.error.blankTranslation` | 不會發生 |
  | `entry_not_found` | `website.error.entryNotFound` | `extension.panel.entryDeleted` |
  | `language_conflict` | 標題 `website.settings.conflict`，說明為母語或學習語言的 `conflictDetail` | 不會發生 |
  | `not_learning_language` | 不會發生 | `extension.panel.noLongerLearning` |
  | AI 解釋失敗（任何代碼，連不上除外） | 標題 `common.ai.failed`，說明 `common.ai.failedDetail` | 同左 |
  | `internal_error` 與沒有列出的代碼 | `common.error.service` | `common.error.service` |

- 取代 20261125-220826 共用約定的「訊息語言」與「語言名稱」中「繁體中文」「一律以繁體中文顯示」的部分，改依本節；標題與說明的分法、不顯示內部錯誤代碼、語言的清單與順序沿用。先前契約中的「{語言} 為繁體中文名稱」一律改為本節的「句子中的語言名稱」。
- 等待上限沿用 20261125-220826：插件 3 秒、網站 10 秒。
- 測試替換：沿用 20261125-220826。母語為繁體中文時，除語言選單外，看得到的文字與無障礙名稱都和修改前相同（NFR-011）。
- 原型：`ui/prototype/` 的 4 個頁面都以網址的 `lang`（`zh-Hant`、`zh-Hans`、`en`、`ja`、`ko`）切換介面語言，版面只有一份；`state` 寫成「語言-狀態」時語言也由它決定。全部狀態與語言的連結在 `states.html`。字幕翻譯、辭典與 AI 解釋是固定的繁體中文假資料，不隨介面語言改變，也不代表正式畫面的解釋語言。

## UI-01 插件：介面文字的取得、保留與套用

**路由**：插件；沒有獨立畫面，套用在 UI-02～UI-04
**定位**：插件每個 Shadow DOM 宿主的 `lang`

### 操作

| 操作 | 互動 | 需要內層提供 |
|---|---|---|
| 取得 | 載入影片頁（不論開關是否開啟）、換影片、重新打開開關時，和設定、單字庫的同步一起取得，不另外增加時機 | 依目前的母語決定的介面語言，以及依序的幾層文字：介面語言有的、只補缺少的英文、只補前兩層都缺少的繁體中文；每一層標明它的語言。尚未設定母語、母語沒有介面翻譯時也要有結果 |
| 保留 | 成功時整批取代保留的內容，不合併；失敗、逾時或內容不完整時保留的內容不變 | 無（存在插件的儲存空間） |
| 套用 | 這一次同步有結果後，整批套用到這個分頁的所有插件畫面並更新宿主的 `lang`；在下一次取得之前，這個分頁的文字不變，其他分頁或網站改了母語也不變 | 無（只改變畫面） |
| 等待 | 等待同步時，字幕原文、字幕翻譯、標色與播放照常；插件自己的介面文字最多等 3 秒才顯示。換影片與重新打開開關時已有文字，等待期間維持原本的文字，不清空 | 無 |
| 服務無法連線 | 以保留的內容顯示全部介面文字，包含「服務未啟動」的提示；保留的內容缺少某一段時（插件更新後新增），那一段用隨產品附上的繁體中文，不顯示代號 | 無 |
| 從未取得過 | 沒有保留的內容而取得失敗時，全部以隨產品附上的繁體中文顯示，宿主標示 `zh-Hant` | 無（備用文字和繁體中文翻譯檔是同一份） |
| 不影響播放 | 取得、解析或套用的任何一步失敗，都不暫停影片、不延後字幕，其他不需要服務的功能照常 | 無 |

### 狀態

| 狀態 | 呈現 | 原型 | 驗收 AC |
|---|---|---|---|
| 成功 | 所有插件畫面以介面語言顯示 | `extension-video.html?lang=ja&state=ja-settings-open` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 成功（母語沒有介面翻譯） | 所有插件畫面以英文顯示，字幕仍翻成母語 | `extension-video.html?lang=en&state=en-settings-open` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 載入 | 沒有顯示插件的介面文字，字幕照常；最多 3 秒 | `extension-video.html?state=texts-loading` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 空狀態（從未取得過，服務無法連線） | 以繁體中文顯示「LinguaFlow 服務未啟動」的提示 | `extension-video.html?lang=zh-Hant&state=service-down` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 錯誤（服務無法連線，有保留的內容） | 以上次的介面語言顯示服務未啟動的提示，字幕照常播放與翻譯 | `extension-video.html?lang=ja&state=ja-service-down` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |

### 文案與無障礙

| 項目 | 文案 |
|---|---|
| 標示語言 | 宿主的 `lang` 是介面語言；提示等播報區在宿主之內，跟著相同的語言 |
| 新增的文字 | 無；本介面沒有自己的文字 |

## UI-02 插件：控制列、設定面板、字幕提示與快速切換提示的介面文字

**路由**：插件；YouTube 影片頁（`/watch`）
**定位**：`[data-testid="ext-switch"]`、`[data-testid="ext-settings-panel"]`、`[data-testid="ext-subtitle"]`、`[data-testid="ext-quick-switch-hint"]`

### 操作

| 操作 | 互動 | 需要內層提供 |
|---|---|---|
| 顯示介面文字 | 全部改用下方代號，語言與套用時機依 UI-01 | 無（UI-01 已取得） |
| 按鍵說明 | 設定面板的 `A`、`S`、`D` 說明放不下時，整個項目換到下一列，按鍵方塊不被壓縮；項目內的文字可以換行 | 無 |
| 設定面板的選單 | 種類的選單最寬為該列的 65%，左側的名稱放不下時換行 | 無 |
| 快速切換提示 | 文字可以換行並置中，最寬為播放器寬度減 24px | 無 |
| 播放器左上角的提示 | 提示的總高度超過播放器頂端 12px 到控制列上方 12px 的範圍時，在提示區內捲動，不超出播放器，也不蓋住控制列；這時提示區可以用鍵盤聚焦並捲動（`tabindex="0"`、`role="group"`，名稱是第一個提示的標題），沒有超過時不進 Tab 順序 | 無 |
| 沿用 | 開關、設定面板、字幕、快速切換與背景噪音的全部操作，見 20261223-190509 的 UI-01、UI-02、UI-04、UI-05 與它們沿用的契約；「跟讀」按鈕見 20261221-205519 的 UI-01 | — |

### 狀態

| 狀態 | 呈現 | 原型 | 驗收 AC |
|---|---|---|---|
| 成功 | 字幕與控制列；滑鼠移入時的說明以介面語言顯示 | `extension-video.html?lang=ja` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 成功（設定面板） | 三組設定都以介面語言顯示；英文的三個按鍵說明各佔一列，超過播放器高度時在標題下方捲動 | `extension-video.html?lang=en&state=settings-on` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 成功（快速切換提示） | 提示以介面語言顯示 | `extension-video.html?lang=en&state=hint-replay` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 載入 | 「正在準備翻譯」以介面語言顯示 | `extension-video.html?lang=en&state=loading` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 空狀態 | YouTube 字幕沒有打開、沒有字幕內容、尚未設定母語的提示以介面語言顯示 | `extension-video.html?lang=en&state=empty` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 錯誤 | 服務未啟動、服務發生錯誤、無法讀取設定、翻譯失敗的提示以介面語言顯示 | `extension-video.html?lang=en&state=en-service-down` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 錯誤（背景噪音） | 設定面板中的錯誤列與「重試」以介面語言顯示 | `extension-video.html?lang=en&state=noise-error` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |

### 文案與無障礙

| 項目 | 文案 |
|---|---|
| 插件開關 | 名稱 `extension.switch.name`；滑鼠移入的說明 `extension.switch.turnOn`、`turnOff`；看得到的 `LF` 不翻譯 |
| 設定按鈕與面板 | 按鈕的名稱、面板的標題與名稱都是 `extension.settings.title` |
| 設定的項目 | `extension.settings.showTranslation`、`quickSwitch`、`noise`、`noiseType`、`noiseWhite`、`noiseCafe`、`noiseStreet`、`noiseRain`、`noiseVolume` |
| 按鍵說明 | 三個項目 `extension.quickSwitch.previous`、`replay`、`next`；下一行 `extension.settings.shadowingKeys`（新增定位 `[data-testid="ext-settings-shadowing-keys"]`，現在的元素沒有定位） |
| 無法播放噪音 | `extension.settings.noiseFailed`、`common.retry`，重試的名稱 `extension.settings.noiseRetryName` |
| 快速切換提示 | `extension.quickSwitch.previous`、`replay`、`next`、`alreadyFirst`、`alreadyLast`、`notReached`、`noSentences` |
| 播放器左上角的提示 | 標題與說明成對：`extension.notice.unreachable`、`serviceError`、`captionsOff`、`noContent` 與各自的 `Detail`；關閉鈕 `extension.notice.closeName` |
| 無法讀取設定 | `extension.settingsUnavailable` 與 `Detail` |
| 字幕中的提示 | 標題與說明成對：`extension.noNative` 與 `extension.subtitle.noNativeDetail`；`extension.subtitle.preparing`、`unsupported`、`failed` 與各自的 `Detail`；需要按一下頁面時的說明是 `extension.subtitle.gestureDetail` |
| 開啟設定 | `extension.openSettings` |
| 語序 | `extension.subtitle.unsupportedDetail` 有 `{source}`（字幕語言）與 `{native}`（母語），各語言的前後順序不同 |
| 沿用 | 其餘定位、`role`、`aria` 屬性與焦點，見「操作」沿用列的契約 |

## UI-03 插件：解釋面板的介面文字

**路由**：插件；YouTube 影片頁（`/watch`）
**定位**：`[data-testid="ext-panel"]`

### 操作

| 操作 | 互動 | 需要內層提供 |
|---|---|---|
| 顯示介面文字 | 標題、按鈕、狀態與訊息用介面語言；原句、辭典解釋、機器翻譯與 AI 解釋維持先前規則的語言，並標示各自的 `lang`。母語沒有介面翻譯時，介面是英文，解釋仍是母語 | 無（UI-01 已取得） |
| 按鈕 | 固定高度改為最小高度 32px，文字放不下時換行 | 無 |
| 錯誤 | 加入、切換失敗時，說明依共用約定的「錯誤訊息」由代碼決定 | 失敗時的錯誤代碼；已不是學習語言時，要能知道是哪一種語言 |
| 沿用 | 開啟與關閉、查詢、機器翻譯、請 AI 解釋、加入與切換狀態，見 20261223-190509 的 UI-03 與它沿用的契約 | — |

### 狀態

| 狀態 | 呈現 | 原型 | 驗收 AC |
|---|---|---|---|
| 成功 | 辭典解釋、狀態與按鈕 | `extension-video.html?lang=en&state=panel` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 載入 | 「查詢中…」以介面語言顯示 | `extension-video.html?lang=en&state=panel-loading` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 空狀態 | 辭典沒有收錄、不是學習語言、尚未選擇學習語言或尚未設定母語的說明 | `extension-video.html?lang=en&state=panel-not-learning` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 錯誤 | 查詢、AI 解釋、加入或切換失敗的標題、說明與「重試」 | `extension-video.html?lang=en&state=panel-add-error` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |

### 文案與無障礙

| 項目 | 文案 |
|---|---|
| 面板 | 名稱 `extension.panel.name`；關閉 `extension.panel.closeName`；捲動區 `extension.panel.contentName`、`allName`；開啟的播報 `extension.panel.opened`（`{text}`） |
| 辭典 | `common.dictionary.*`；原形是一段 `common.dictionary.lemma`（`{lemma}`），取代「原形：」加內容 |
| 機器翻譯與 AI | `common.machineTranslation.*`、`common.ai.*`、`extension.panel.askAi`、`extension.panel.untranslatableDetail` |
| 加入 | 按鈕看得到的文字 `common.status.memorizing`、`mastered`，名稱 `extension.panel.addMemorizingName`、`addMasteredName`；將存入的翻譯是一段 `extension.panel.saveAs`（`{translation}`） |
| 已在單字庫 | `extension.panel.vocabularyStatus`（`{status}` 放入狀態標記的元素 `[data-testid="ext-panel-vocab-status"]`）；按鈕的名稱 `currentMemorizingName`、`currentMasteredName`、`switchToMemorizingName`、`switchToMasteredName` |
| 完成的播報 | `extension.panel.addedMemorizing`、`addedMastered`、`alreadyMemorizing`、`alreadyMastered`、`switchedMemorizing`、`switchedMastered` |
| 失敗 | 標題 `extension.panel.addFailed`、`common.updateFailed`、`common.dictionary.failed`、`common.ai.failed`；`common.retry` 的名稱依操作為 `extension.panel.retryAddName`、`common.retrySwitchStatus`、`common.dictionary.retryName`、`common.ai.retryName` |
| 不能加入 | `extension.panel.notLearning`（`{language}`）、`chooseLearning`、`autoTranslated`；尚未設定母語為 `extension.noNative` 與 `extension.panel.noNativeDetail` |
| 沿用 | 其餘定位、`role`、焦點與播報方式，見 20261223-190509 的 UI-03 與它沿用的契約 |

## UI-04 插件：跟讀與錄音的介面文字

**路由**：插件；YouTube 影片頁（`/watch`）
**定位**：`[data-testid="ext-shadowing"]`、`[data-testid="ext-recording"]`

### 操作

| 操作 | 互動 | 需要內層提供 |
|---|---|---|
| 顯示介面文字 | 全部改用下方代號，語言與套用時機依 UI-01；聽到的內容與原文仍標示字幕的語言 | 無（UI-01 已取得） |
| 按鈕列 | 每個按鈕的文字不斷行，一列放不下時整個按鈕換到下一列並置中；五個按鈕的順序不變。框內高度不夠時照 20261221-205519 的規定在框內捲動 | 無 |
| 沿用 | 跟讀與錄音的全部操作與按鍵，見 20261221-205519 的 UI-04、UI-05 | — |

### 狀態

| 狀態 | 呈現 | 原型 | 驗收 AC |
|---|---|---|---|
| 成功（停下） | 提示與五個按鈕 | `extension-video.html?lang=en&state=shadow-stopped` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 成功（顯示結果） | 原文、翻譯、聽到的內容與按鈕 | `extension-video.html?lang=en&state=shadow-result-missed` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 成功（錄音中） | 「停止錄音」與右下角的錄音時間 | `extension-video.html?lang=en&state=shadow-recording` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 成功（劇院與全螢幕） | 五個按鈕完整顯示，不蓋住控制列 | `extension-video.html?lang=en&state=shadow-full` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 載入 | 「正在辨識…」以介面語言顯示 | `extension-video.html?lang=en&state=shadow-result-pending` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 空狀態 | 沒有聽到聲音的說明 | `extension-video.html?lang=en&state=shadow-no-sound` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 錯誤（改成自己核對） | 原因與可以怎麼做寫成一段 | `extension-video.html?lang=en&state=shadow-denied` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |
| 錯誤（暫停作用） | 左上角的提示寫出原因與可以怎麼做 | `extension-video.html?lang=en&state=shadow-paused` | 非網頁：插件畫面疊在 YouTube 影片頁上，由瀏覽器插件注入，不能單獨開啟 |

### 文案與無障礙

| 項目 | 文案 |
|---|---|
| 「跟讀」按鈕 | 名稱 `extension.shadowing.name`；說明 `turnOn`、`turnOff`；不能使用時是一段 `extension.shadowing.unavailable`（`{reason}`、`{howTo}`），`{reason}` 放在 `[data-testid="ext-shadowing-unavailable-reason"]` |
| 暫停作用 | 標題 `extension.shadowing.paused`；說明是一段 `extension.shadowing.pausedDetail`（`{reason}`、`{howTo}`），`{reason}` 放在 `[data-testid="ext-shadowing-paused-reason"]` |
| 條件的原因 | 依 20261221-205519 UI-01「使用的條件」的順序：`extension.shadowing.condition.pluginOff`、`captionsOff`、`captionsLoading`、`noContent`、`noSettings`、`noLearning`、`captionLanguage`、`autoTranslated`、`audioPending`、`audioMismatch`、`audioUnknown`、`autoDubbed` |
| 條件的可以怎麼做 | 同名加 `HowTo`；其中四種共用既有的段落：`captionsOff` 用 `extension.notice.captionsOffDetail`、`noContent` 用 `extension.notice.noContentDetail`、`noSettings` 用 `extension.settingsUnavailableDetail`、`captionsLoading` 與 `audioPending` 用 `extension.shadowing.condition.waitHowTo` |
| 提示與按鈕 | `extension.shadowing.prompt`、`actionsName`；按鈕 `replay`、`startRecording`、`stopRecording`、`recordAgain`、`check`、`merge`、`skip`、`next`。`prompt` 中引號內的文字等於同一語言的 `check` |
| 結果 | `missed`、`missedName`；聽到的內容是一段 `heard`（`{heard}` 放在現有的內容元素，其餘文字放在 `[data-testid="ext-shadowing-heard-label"]`）；`heardLoading`、`noSound` 與 `Detail`、`translationFailedDetail` |
| 改成自己核對 | 一段 `extension.shadowing.selfCheck`（`{reason}`、`{howTo}`）；原因 `extension.shadowing.selfCheck.noPermission`、`noMicrophone`、`unreachable`、`unsupported` 與各自的 `HowTo` |
| 錄音時間 | 一段 `extension.shadowing.recordingTime`（`{time}`）；看得到的只有時間，其餘文字只給螢幕閱讀器讀 |
| 播報 | `extension.shadowing.announce.*`；沒辨識到的字數 `announce.missed`（`{count}`）有單複數 |
| 沿用 | 其餘定位、按鍵方塊、`role` 與焦點，見 20261221-205519 的 UI-01、UI-04、UI-05 |

## UI-05 網站：共用版面與側邊選單

**路由**：網站；每一頁（`/`、`/vocabulary`、`/settings`）
**定位**：`[data-testid="web-nav"]`

### 操作

| 操作 | 互動 | 需要內層提供 |
|---|---|---|
| 第一次載入與重新整理 | 取得介面文字後才繪製畫面，等待時不顯示任何文字，也不先顯示另一種語言。取代 20261218-234241「選單立即顯示」的部分；繪製後選單立即可用，頁面內容各自載入 | 與 UI-01 的「取得」相同 |
| 取得失敗 | 連不上、逾時（10 秒）或服務發生錯誤時，用這個瀏覽器上次取得的介面文字；沒有時用隨產品附上的繁體中文。畫面不另外顯示介面文字的錯誤，頁面內容的錯誤照各頁顯示 | 無（存在瀏覽器） |
| 保留 | 每次成功取得時整批取代上次的內容 | 無 |
| 切換頁面 | 不重新取得介面文字；分頁標題改為該頁的標題 | 無（網站內的路由） |
| 換介面語言 | 只在儲存母語後（UI-06）：拿到完整內容後一次換掉選單、頁面、訊息、`html` 的 `lang` 與分頁標題，不混用兩種語言，不重新整理，焦點與捲動位置不變 | 與 UI-01 的「取得」相同 |
| 放不下時 | 選單的連結可以換行；視窗寬度 720px 以下時，網站名稱與三個連結放不下一列就分成兩列，頁首跟著長高 | 無 |
| 沿用 | 側邊選單的其餘操作，見 20261218-234241 的 UI-04 | — |

### 狀態

| 狀態 | 呈現 | 原型 | 驗收 AC |
|---|---|---|---|
| 成功 | 三個連結與分頁標題以介面語言顯示 | `settings.html?lang=ja&state=ja-current` | AC-08 |
| 成功（之後匯入的語言） | 三個連結以匯入的法文顯示，版面相同；原型只有內建語言，以英文的畫面代表 | `settings.html?lang=en&state=en-current` | AC-07 |
| 成功（某一段沒有翻譯） | 「單字庫」以補上的英文顯示並標示 `lang="en"`，其餘是介面語言 | `settings.html?lang=ja&state=text-missing` | 無：驗收情境只在匯入缺少文字的翻譯檔後短暫經過這個狀態 |
| 成功（視窗寬度 720px 以下） | 英文的選單分成兩列 | `home.html?lang=en&state=narrow` | 無：原型以 390px 寬的框呈現整頁，與正式畫面的視窗不同，無法逐一比對 |
| 載入 | 空白的頁面，只有背景色，沒有任何文字 | `home.html?state=interface-loading` | 無：只出現到介面文字取得為止，沒有驗收情境停在這個狀態 |
| 空狀態 | 不單獨出現；沒有任何介面文字時一律用隨產品附上的繁體中文 | — | — |
| 錯誤 | 以上次的介面語言（沒有時為繁體中文）顯示選單，頁面內容顯示各自的載入失敗 | `home.html?lang=ja&state=settings-error` | 無：沒有驗收情境讓網站在服務無法連線時停住 |

### 文案與無障礙

| 項目 | 文案 |
|---|---|
| 選單 | 名稱 `website.nav.name`；連結 `website.nav.home`、`vocabulary`、`settings`；各頁的 `h1` 用同一個代號 |
| 分頁標題 | `website.documentTitle`（`{page}` 為該頁的 `website.nav.*`） |
| 沿用 | 網站名稱、定位與 `aria-current`，見 20261218-234241 的 UI-04 |

## UI-06 網站：設定頁

**路由**：網站；`/settings`
**定位**：`[data-testid="web-settings-page"]`

### 操作

| 操作 | 互動 | 需要內層提供 |
|---|---|---|
| 顯示語言選單 | 母語與學習語言的選單，每個選項以該語言自己的文字顯示並標示 `lang`；選項與順序不變。第一個選項「請選擇」用介面語言 | 無（語言清單在前端） |
| 儲存母語 | 儲存成功後再取得一次介面文字，取得後一次換掉整個網站的文字（UI-05）並顯示完成訊息；到這時為止按鈕顯示「儲存中…」且停用，選單維持所選的語言。從儲存成功到換完在 1 秒內 | 儲存母語的結果；與 UI-01 的「取得」相同的介面文字 |
| 母語有介面翻譯 | 訊息用 `website.settings.native.changed`，以新的介面語言顯示 | 介面語言，用來和所選的母語比對 |
| 母語沒有介面翻譯 | 取得的介面語言不是所選的母語時，訊息改用 `website.settings.native.changedWithoutInterface`，以英文顯示；只顯示這一段，不再顯示「母語已改為」。只在儲存後顯示一次，離開或重新整理後不再出現 | 同上 |
| 儲存成功但無法取得介面文字 | 維持原本的介面語言，「目前的母語」改為新的母語，訊息用 `website.settings.native.interfaceUpdateFailed`，以原本的介面語言顯示；重新整理後再取得一次 | 失敗的結果 |
| 儲存失敗或被拒絕 | 介面語言不變，也不重新取得介面文字；錯誤以原本的介面語言顯示在該區塊內 | 錯誤代碼（母語與學習語言相同時為 `language_conflict`） |
| 更改學習語言 | 介面語言不變，不重新取得介面文字 | 無 |
| 沿用 | 查看設定、選擇與切換學習語言、重試，見 20261218-234241 的 UI-07 與 20261125-220826 的 UI-05 | — |

### 狀態

| 狀態 | 呈現 | 原型 | 驗收 AC |
|---|---|---|---|
| 成功 | 頁首、母語與學習語言兩個區塊，選單的選項是各語言自己的名稱 | `settings.html` | 無：驗收情境停在設定頁時都有其他狀態，由下方各列比對 |
| 成功（已換語言） | 整頁以新的介面語言顯示，完成訊息也是 | `settings.html?lang=ja&state=native-changed` | 無：驗收情境在這個狀態之後繼續操作 |
| 成功（還沒有這種介面） | 整頁以英文顯示，說明法文還沒有介面，字幕仍翻成法文 | `settings.html?lang=en&state=no-interface` | 無：驗收情境在這個狀態之後繼續操作 |
| 載入 | 「載入中…」以介面語言顯示 | `settings.html?lang=en&state=loading` | 無：載入中只出現到設定取得為止，沒有驗收情境停在這個狀態 |
| 載入（儲存中） | 按鈕顯示「儲存中…」且停用，整頁仍是原本的語言 | `settings.html?lang=en&state=saving` | 無：只出現到換完語言為止，沒有驗收情境停在這個狀態 |
| 空狀態 | 尚未設定母語、尚未選擇學習語言的說明；尚未設定母語時介面是繁體中文 | `settings.html?state=empty` | 無：沒有驗收情境停在尚未設定的狀態 |
| 錯誤（母語與學習語言相同） | 母語區顯示錯誤，介面語言不變 | `settings.html?lang=ja&state=ja-native-conflict` | AC-01 |
| 錯誤（無法更新介面文字） | 維持原本的介面語言，說明母語已儲存、介面文字無法更新 | `settings.html?state=interface-update-failed` | 無：沒有驗收情境讓取得介面文字單獨失敗 |
| 錯誤（儲存失敗） | 區塊內顯示失敗的標題、說明與「重試」 | `settings.html?lang=en&state=native-save-error` | 無：沒有驗收情境讓儲存母語因服務而失敗 |
| 錯誤（載入失敗） | 標題、說明與「重試」 | `settings.html?lang=en&state=error` | 無：沒有驗收情境讓網站在服務無法連線時停住 |

### 文案與無障礙

| 項目 | 文案 |
|---|---|
| 母語區 | `website.settings.native.title`、`description`、`current`（`{language}`）、`empty`、`selectName`、`save`、`retryName`、`conflictDetail` |
| 完成與說明訊息 | `website.settings.native.changed`、`changedWithoutInterface`、`interfaceUpdateFailed`（都有 `{language}`；`changedWithoutInterface` 出現兩次），顯示在既有的 `[data-testid="web-settings-message"]`（`role="status"`） |
| 學習語言區 | `website.settings.learning.title`、`description`、`current`、`empty`、`selectName`、`save`、`retryName`、`conflictDetail`、`chosen`、`switched` |
| 共用 | `website.settings.choose`、`saveFailed`、`conflict`、`load.failed`、`load.retryName`；`common.loading`、`common.saving`、`common.retry` |
| 目前的語言 | `current` 是完整的一段，`{language}` 的位置由翻譯決定；語言名稱用介面語言，選單用該語言自己的名稱 |
| 選單的長度 | `select` 不超過所在的欄位 |
| 移除 | 無 |
| 沿用 | 其餘定位、`role` 與焦點，見 20261218-234241 的 UI-07 與 20261125-220826 的 UI-05 |

## UI-07 網站：首頁

**路由**：網站；`/`
**定位**：`[data-testid="web-stats-page"]`

### 操作

| 操作 | 互動 | 需要內層提供 |
|---|---|---|
| 顯示介面文字 | 全部改用下方代號 | 無（UI-05 已取得） |
| 顯示總數 | 計數器窗內是數字，窗外是單位；所有語言都是數字在前、單位在後，單位的單複數依數字決定 | 無 |
| 顯示期間的日期 | 先產生日期，放進 `dayLabel` 或 `weekLabel`（月份只有一個日期，不用這兩段），期間包含今天時再放進 `today`、`thisWeek` 或 `thisMonth` | 無 |
| 日期放不下時 | 每個日期或星期本身不斷行；只在第二個變動內容之前換行，緊接在它前面的左括弧跟著移到下一行；「今天：」這類前綴以空白結尾的語言，前綴之後也可以換行 | 無 |
| 沿用 | 切換期間、前後移動、重試與到設定頁，見 20261221-205519 的 UI-06 與它沿用的契約 | — |

### 狀態

| 狀態 | 呈現 | 原型 | 驗收 AC |
|---|---|---|---|
| 成功 | 頁首、「學習時間與跟讀」與「詞彙量」 | `home.html?lang=en` | 無：沒有驗收情境停在首頁 |
| 成功（每週） | 日期為兩個日期，放不下時分成兩行 | `home.html?lang=en&state=week` | 無：沒有驗收情境停在首頁 |
| 載入 | 「載入中…」以介面語言顯示 | `home.html?lang=en&state=loading` | 無：沒有驗收情境停在首頁 |
| 空狀態 | 尚未選擇學習語言，或這段期間沒有紀錄的說明 | `home.html?lang=en&state=no-learning` | 無：沒有驗收情境停在首頁 |
| 錯誤 | 各卡片的失敗標題、說明與「重試」 | `home.html?lang=en&state=time-error` | 無：沒有驗收情境停在首頁 |

### 文案與無障礙

| 項目 | 文案 |
|---|---|
| 頁首 | `website.nav.home`、`website.home.subtitle`、`website.learningLanguage`（`{language}`）、`website.home.noLearningLanguage` |
| 總數 | `website.home.total.time`、`shadowing`；單位 `hoursUnit`、`minutesUnit`、`sentencesUnit`（只有單位，依 `count` 選單複數，不顯示數字） |
| 期間的欄名與選項 | `website.home.period.kind`、`date`、`summary`、`group`、`day`、`week`、`month`；前後移動的名稱 `previousDay`、`previousWeek`、`previousMonth`、`nextDay`、`nextWeek`、`nextMonth` |
| 期間的日期 | `website.home.period.dayLabel`（`{date}`、`{weekday}`）、`weekLabel`（`{from}`、`{to}`）、`today`、`thisWeek`、`thisMonth`（`{period}`）；英文的星期在日期前面 |
| 期間的數字 | `timeLabel`、`minutes`（`{count}`）、`shadowingLabel`、`sentences`（`{count}`）；數字與單位是一段文字 |
| 學習時間 | `website.home.time.*` |
| 詞彙量 | `website.home.count.*`、`common.status.memorizing`、`mastered` |
| 尚未選擇學習語言 | `website.chooseLearning.title`、`website.openSettings` 與各卡片的 `noLearningDetail` |
| 沿用 | 其餘定位與無障礙，見 20261221-205519 的 UI-06 與它沿用的契約 |

## UI-08 網站：單字庫頁

**路由**：網站；`/vocabulary`
**定位**：`[data-testid="web-vocab-page"]`

### 操作

| 操作 | 互動 | 需要內層提供 |
|---|---|---|
| 顯示介面文字 | 全部改用下方代號；原文、存進單字庫的翻譯與例句不變，仍標示各自的語言 | 無（UI-05 已取得） |
| 查看解釋 | 標題與按鈕用介面語言；辭典與 AI 解釋維持先前規則的語言 | 無 |
| 放不下時 | 按鈕、分頁標籤、分頁列與篩選列的項目整個換到下一列；按鈕內的文字放不下時換行；項目內的錯誤說明不超出所在的欄位 | 無 |
| 錯誤 | 說明依共用約定的「錯誤訊息」由代碼決定 | 失敗時的錯誤代碼（`blank_translation`、`entry_not_found` 等） |
| 沿用 | 篩選、搜尋、分頁、修改翻譯、切換狀態、刪除與查看解釋，見 20261218-234241 的 UI-06 與它沿用的契約 | — |

### 狀態

| 狀態 | 呈現 | 原型 | 驗收 AC |
|---|---|---|---|
| 成功 | 列表；狀態與按鈕是介面語言，翻譯與例句不變 | `vocabulary.html?lang=en&state=en-list` | AC-02 |
| 成功（查看解釋） | 介面是英文，解釋是母語 | `vocabulary.html?lang=en&state=explain` | 無：沒有驗收情境停在查看解釋 |
| 成功（刪除確認） | 確認視窗的標題、說明與按鈕 | `vocabulary.html?lang=en&state=delete` | 無：沒有驗收情境停在刪除確認 |
| 載入 | 「載入中…」以介面語言顯示 | `vocabulary.html?lang=en&state=loading` | 無：載入中只出現到內容取得為止，沒有驗收情境停在這個狀態 |
| 空狀態 | 沒有內容、沒有符合的項目或尚未選擇學習語言的說明 | `vocabulary.html?lang=en&state=empty` | 無：沒有驗收情境停在沒有內容的單字庫 |
| 錯誤 | 載入、切換、修改或刪除失敗的標題、說明與「重試」 | `vocabulary.html?lang=en&state=toggle-error` | 無：沒有驗收情境讓網站在操作失敗時停住 |

### 文案與無障礙

| 項目 | 文案 |
|---|---|
| 頁首 | `website.nav.vocabulary`、`website.learningLanguage`（`{language}` 放在 `[data-testid="web-vocab-current-language"]`） |
| 載入失敗與沒有內容 | `website.vocabulary.load.*`、`noLearningDetail`、`empty.*`、`wordEmpty.*`、`phraseEmpty.*`、`wordNoMatch`、`phraseNoMatch`、`clearFilters` |
| 分頁標籤與篩選 | `website.vocabulary.tabs.*`、`filter.*`、`search.name`（輸入框的名稱與提示文字）；狀態的選項用 `common.status.*` |
| 列表 | `website.vocabulary.list.wordName`、`phraseName`、`total`（`{count}`，有單複數）；欄名 `column.*`；只給螢幕閱讀器讀的欄名 `cell.*`；狀態 `common.status.*` |
| 頁次 | `website.vocabulary.paging.*`；`position` 有 `{page}` 與 `{pages}`，日文與韓文的順序和繁體中文不同 |
| 切換狀態 | 按鈕 `website.vocabulary.toggle.toMemorizing`、`toMastered`，名稱 `toMemorizingName`、`toMasteredName`（`{text}`），播報 `doneMemorizing`、`doneMastered`（`{text}`） |
| 修改翻譯 | `website.vocabulary.translation.*`；英文看得到的按鈕是較短的 `Edit`、`Add`，完整的意思在 `editName`、`fillName`（`{text}`） |
| 刪除 | `website.vocabulary.delete.*`；`name`、`title`、`done` 有 `{text}` |
| 查看解釋 | `website.vocabulary.explain.*`、`common.dictionary.*`、`common.machineTranslation.*`、`common.ai.*`；`askAiName`、`aiSentence` 有 `{sentence}`，`aiSentence` 的例句放在 `[data-testid="web-explain-ai-sentence"]` |
| 沿用 | 其餘定位、焦點與播報，見 20261218-234241 的 UI-06 與它沿用的契約 |
