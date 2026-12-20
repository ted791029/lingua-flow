# LinguaFlow 設計系統

## 整體方向

像一卷英文課的錄音帶：淺色主題是錄音帶標籤的奶油色紙，深色主題是煙灰色的透明塑膠殼；標籤頂端一道橘紅加黃的條紋，標題與標籤用打字機字，首頁的學習時間顯示在像隨身聽計數器的黑色小窗裡。「記憶中」橘、「已熟練」綠只用在單字狀態；其餘是石墨色與紙色，影片與字幕永遠是主角。

- 插件的字幕疊在半透明的深色底上，不分淺色或深色主題；一次只顯示一條顯示句，原文在上、整句翻譯小一號在下；使用者關閉「顯示字幕翻譯」時只顯示原文。
- 插件的解釋面板、設定面板與提示，以及整個網站，跟著電腦的淺色或深色設定切換（`prefers-color-scheme`）；插件放在 YouTube 控制列上的開關與設定按鈕跟著控制列的深色底，不分主題。
- 招牌細節有兩個：「標籤條紋」畫在網站的內容區塊與插件解釋面板的頂端；「計數器」用在首頁學習時間卡片中當前學習語言的時間。條紋只是裝飾，不當文字色，也不用在按鈕與狀態上。
- 打字機字（Courier Prime）只用在頁面標題、區段標題、標籤、單字庫的單字與數字；字幕、例句、解釋與說明一律用好讀的黑體（Source Sans 3），長時間閱讀不吃力。
- 插件與網站都是操作型畫面：導覽、按鈕、輸入框、選單、對話框都用標準元件，主要按鈕像錄音機的黑色按鍵。

## 色彩

| token | 值 | 暗色值 | 用途 |
|---|---|---|---|
| `--color-paper` | `oklch(0.95 0.025 85)` | `oklch(0.31 0.008 260)` | **標籤紙**：網站的頁面底色；暗色時是煙灰色的塑膠殼 |
| `--color-surface` | `oklch(0.985 0.012 85)` | `oklch(0.36 0.01 260)` | **標籤白**：網站的列表、表單區塊、確認視窗與插件解釋面板、提示的底色 |
| `--color-ink` | `oklch(0.25 0.01 260)` | `oklch(0.94 0.02 85)` | **石墨**：主要文字與標題 |
| `--color-ink-muted` | `oklch(0.46 0.015 70)` | `oklch(0.78 0.02 80)` | **鉛筆**：次要文字、說明、插件解釋面板上將存的翻譯、「機器翻譯，僅供參考」標示 |
| `--color-line` | `oklch(0.82 0.03 80)` | `oklch(0.46 0.01 260)` | **標籤虛線**：列表項目之間的 `1px` 虛線與區塊之間的分隔，不用於輸入框邊框 |
| `--color-stripe-red` | `oklch(0.65 0.17 42)` | `oklch(0.68 0.16 42)` | **條紋橘紅**：標籤條紋的上半，只用於條紋 |
| `--color-stripe-yellow` | `oklch(0.86 0.13 90)` | `oklch(0.85 0.13 90)` | **條紋黃**：標籤條紋的下半，只用於條紋 |
| `--color-border-control` | `oklch(0.58 0.02 70)` | `oklch(0.64 0.01 260)` | **控制邊框**：輸入框、選單、次要按鈕的邊框，對底色至少 3:1 |
| `--color-primary` | `oklch(0.30 0.01 260)` | `oklch(0.90 0.03 85)` | **按鍵黑**：主要按鈕底色、連結、導覽的目前頁、開關開啟、鍵盤焦點外框；暗色時是奶油色按鍵 |
| `--color-on-primary` | `oklch(0.98 0.01 85)` | `oklch(0.25 0.01 260)` | 疊在 `--color-primary` 上的文字與圖示 |
| `--color-memorizing` | `oklch(0.52 0.14 48)` | `oklch(0.80 0.13 65)` | **橘色**：網站中「記憶中」的狀態文字與底線 |
| `--color-mastered` | `oklch(0.48 0.11 155)` | `oklch(0.80 0.13 155)` | **綠色**：網站中「已熟練」的狀態文字與底線 |
| `--color-danger` | `oklch(0.50 0.19 25)` | `oklch(0.77 0.15 25)` | **錄音紅**：錯誤標題、刪除按鈕、「確認刪除」；一定搭配文字 |
| `--color-counter-bg` | `oklch(0.18 0.005 260)` | — | **計數器窗**：首頁學習時間卡片中當前學習語言時間的黑色小窗，兩種主題相同 |
| `--color-counter-digit` | `oklch(0.86 0.15 92)` | — | **計數器數字**：計數器窗中的數字 |
| `--color-caption-scrim` | `oklch(0.20 0.008 260 / 0.85)` | — | **字幕底**：插件字幕框的半透明深色底，兩種主題相同 |
| `--color-caption-text` | `oklch(0.98 0.01 85)` | — | **字幕原文**：字幕原文的文字色 |
| `--color-caption-translation` | `oklch(0.88 0.05 90)` | — | **字幕翻譯**：字幕翻譯與字幕中的「正在準備翻譯」等提示，帶一點標籤紙的暖黃 |
| `--color-caption-memorizing` | `oklch(0.80 0.15 55)` | — | **字幕橘**：字幕中「記憶中」的單字文字色與片語底線色 |
| `--color-caption-mastered` | `oklch(0.83 0.15 155)` | — | **字幕綠**：字幕中「已熟練」的單字文字色與片語底線色 |

對比（以 ui-design 的 對比檢查.py 計算）：`--color-ink` 對 `--color-paper` 13.82:1（暗色 11.03:1）；`--color-ink-muted` 對 `--color-surface` 6.84:1（暗色 5.42:1）；`--color-on-primary` 對 `--color-primary` 12.87:1（暗色 11.86:1）；`--color-primary` 當連結文字對 `--color-surface` 13.05:1（暗色 8.05:1）；`--color-memorizing`、`--color-mastered`、`--color-danger` 對 `--color-surface` 5.58:1、5.93:1、6.35:1（暗色 5.66:1、6.11:1、4.78:1）；`--color-border-control` 對 `--color-surface` 4.11:1（暗色 3.22:1）；`--color-counter-digit` 對 `--color-counter-bg` 12.27:1；字幕原文、翻譯、橘、綠對 `--color-caption-scrim`（以不透明計算）17.08:1、12.62:1、9.05:1、11.35:1。

## 字體

| token | 角色 | 字型 | 字級 | 字重 | 行高 | 用途 |
|---|---|---|---|---|---|---|
| `--text-page-title` | 頁面標題 | `"Courier Prime", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", monospace` | `1.5rem` | 700 | 1.3 | 網站的「首頁」「單字庫」「設定」頁面標題 |
| `--text-section` | 區段標題 | `"Courier Prime", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", monospace` | `1.125rem` | 700 | 1.4 | 網站的區段標題、確認視窗標題、單字庫的單字或片語 |
| `--text-body` | 內文 | `"Source Sans 3", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", sans-serif` | `1rem` | 400 | 1.6 | 網站的列表文字、例句、說明，閱讀欄最寬 `70ch` |
| `--text-label` | 標籤 | `"Courier Prime", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", monospace` | `0.875rem` | 700 | 1.4 | 網站的按鈕、狀態標記、側邊選單、分頁標籤、篩選標籤與單字庫的欄名 |
| `--text-stat` | 統計數字 | `"Courier Prime", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", monospace` | `2rem` | 700 | 1.1 | 首頁計數器窗中的學習時間數字與詞彙量卡片的總數 |
| `--text-caption-original` | 字幕原文 | `"Source Sans 3", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", sans-serif` | `clamp(18px, 2.6cqi, 36px)` | 600 | 1.35 | 插件字幕的原文；`cqi` 以播放器寬度為準 |
| `--text-caption-translation` | 字幕翻譯 | `"Source Sans 3", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", sans-serif` | `clamp(15px, 2cqi, 28px)` | 400 | 1.4 | 插件字幕的翻譯與字幕中的提示 |
| `--text-panel-term` | 面板詞條 | `"Courier Prime", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", monospace` | `20px` | 700 | 1.3 | 插件解釋面板中選取的單字或片語 |
| `--text-panel-body` | 面板內文 | `"Source Sans 3", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", sans-serif` | `15px` | 400 | 1.55 | 插件解釋面板的原句、辭典解釋、機器翻譯、AI 解釋 |
| `--text-panel-label` | 面板標籤 | `"Courier Prime", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", monospace` | `13px` | 700 | 1.4 | 插件的開關、設定面板標題、提示、面板按鈕與狀態 |

字型引入方式：拉丁字母、數字與標點使用 Courier Prime（SIL Open Font License 1.1，400、700 兩個字重）與 Source Sans 3（SIL Open Font License 1.1，可變字重 400～600），以 `@font-face` 自行託管 woff2，`font-display: swap`；網站由 LinguaFlow 服務提供字型檔，插件打包在插件內，不向外部字型服務請求。中文使用電腦內建的正黑體或蘋方，不另外載入。全站數字使用 `font-variant-numeric: lining-nums`，統計、頁次與計數器另加 `tabular-nums`。字幕原文與面板中 `lang="ja"` 的內容，把中文字型改為 `"Yu Gothic UI", "Hiragino Sans", "Noto Sans JP"`，讓漢字以日文字形顯示。插件在 YouTube 頁面中，根字級被 YouTube 設為 10px，插件的字級一律用 `px` 與 `cqi`，不用 `rem`。

## 間距與版面

| token | 值 | 用途 |
|---|---|---|
| `--space-1` | `4px` | 圖示與文字之間、狀態標記與底線之間 |
| `--space-2` | `8px` | 同一元件內的元素、字幕原文與翻譯之間 |
| `--space-3` | `12px` | 按鈕與輸入框的左右內距、面板內各段之間 |
| `--space-4` | `16px` | 列表項目的上下內距、面板內距 |
| `--space-6` | `24px` | 網站區塊之間 |
| `--space-8` | `32px` | 網站頁面標題與內容之間 |
| `--page-max` | `960px` | 網站內容區最大寬度，在側邊選單右側的空間中置中 |
| `--sidebar-width` | `220px` | 網站左側選單的寬度（20261218-234241） |
| `--stripe-red` | `6px` | 標籤條紋橘紅段的高度 |
| `--stripe-yellow` | `4px` | 標籤條紋黃段的高度，緊接在橘紅段下方 |
| `--panel-width` | `360px` | 插件解釋面板的寬度，播放器寬度不足時縮為播放器寬度的 45% |
| `--control-height` | `40px` | 網站按鈕、輸入框、選單的高度；插件面板按鈕為 `32px` |

斷點：網站在 `960px` 以下時，首頁的兩張統計卡片由並排改為上下排，單字庫列表由四欄改為上下排（第一行是原文、翻譯與狀態，例句在下方），因為左側選單佔去 `--sidebar-width`；在 `720px` 以下時，左側選單改為排在內容上方的一列，篩選列由一列改為兩列；插件依播放器寬度（container query）縮放字幕字級，不另設斷點。

## 圓角

| token | 值 | 用途 |
|---|---|---|
| `--radius-control` | `3px` | 按鈕、輸入框、選單 |
| `--radius-surface` | `4px` | 網站的區塊、確認視窗、插件解釋面板、插件提示、計數器窗 |
| `--radius-caption` | `4px` | 插件字幕框 |
| `--radius-pill` | `999px` | 插件開關的軌道與圓鈕 |

## 陰影

| token | 值 | 用途 |
|---|---|---|
| `--shadow-panel` | `0 6px 20px oklch(0.18 0.005 260 / 0.28)` | 插件解釋面板與網站確認視窗，讓它浮在影片或頁面之上；其他元件不用陰影 |

## 動態

| token | 值 | 用途 |
|---|---|---|
| `--duration-feedback` | `120ms` | 按鈕、連結、開關的顏色與位置轉換 |
| `--duration-mark` | `200ms` | 加入或切換狀態後，字幕標色與網站狀態標記的顏色轉換 |
| `--duration-panel` | `160ms` | 解釋面板與確認視窗的淡入 |
| `--ease-out` | `cubic-bezier(0.2, 0, 0, 1)` | 所有轉換 |

只有一個設計過的時刻：加入或切換狀態成功後，字幕中的單字以 `--duration-mark` 轉成新狀態的顏色。字幕的出現與更換不加動畫，計數器的數字也不做跳動動畫，避免與影片的節奏衝突、也不催促。`prefers-reduced-motion: reduce` 時取消淡入與顏色轉換，直接顯示結果。

## 素材

- **圖示庫**：Lucide（ISC），2px 線條、24px 網格，以 16px 與 20px 顯示；用到的圖示以 SVG 原始碼放進插件與網站的程式中，不另外安裝圖示套件。
- **插圖風格**：不使用插圖；空狀態只放一句說明與下一步的操作。
- **照片來源**：不使用照片。

## 元件

### 標籤條紋

- **外觀**：區塊頂端一道 `--stripe-red` 高的 `--color-stripe-red`，緊接 `--stripe-yellow` 高的 `--color-stripe-yellow`，寬度與區塊相同；以背景漸層畫在區塊內，區塊的上內距另加條紋的高度。用在網站的內容區塊（首頁的統計卡片、單字庫列表、設定的區塊）、確認視窗與插件解釋面板。
- **狀態**：只有一般；不用在按鈕、提示、字幕與狀態標記上。

### 插件開關

- **外觀**：放在 YouTube 播放器下方控制列的右側、YouTube 自己的按鈕左邊，右邊緊接插件設定按鈕，兩者相隔 `6px`，隨控制列一起出現與隱藏；與 YouTube 控制列按鈕同高（`34px`）的膠囊形按鈕（`--radius-pill`），顯示介面文件規定的字樣（`--text-panel-label`），左側是 `8px` 的圓點表示開啟與否。
- **狀態**：關閉（透明底、`1.5px` 的 `--color-caption-text` 邊框、`--color-caption-text` 字，圓點為空心）、開啟（底色與邊框為 `oklch(0.90 0.03 85)`，字與圓點為 `oklch(0.25 0.01 260)`，圓點為實心）、鍵盤焦點（`2px` 的 `--color-caption-text` 外框，位移 `2px`）。

### 插件設定按鈕

- **外觀**：控制列上緊接在插件開關右邊的圖示按鈕，`34px` 見方、透明底、`--radius-control` 圓角，中間是 20px 的 Lucide `sliders-horizontal` 圖示，顏色為 `--color-caption-text`；`aria-label="LinguaFlow 設定"`，以 `aria-expanded` 表示設定面板是否開啟。
- **狀態**：一般、滑鼠移入（底色 `oklch(0.98 0 0 / 0.16)`）、設定面板開啟中（底色 `oklch(0.98 0 0 / 0.16)`）、鍵盤焦點（`2px` 的 `--color-caption-text` 外框，位移 `2px`）。

### 插件設定面板

- **外觀**：貼在控制列上方、右緣對齊插件設定按鈕的右緣，與控制列相隔 `--space-2`，播放器太窄而會超出播放器左緣時往內移到距播放器邊緣 `8px` 以內；寬 `280px`，`--color-surface` 底、`--radius-surface` 圓角、`--shadow-panel`、上下 `--space-3` 左右 `--space-4` 內距，不加標籤條紋；頂端是「LinguaFlow 設定」（`--text-panel-label`、鉛筆色），下方相隔 `--space-2` 是一列「顯示字幕翻譯」（`--text-panel-body`、石墨色），列的右側是切換開關：`role="switch"`，軌道 `36px` × `20px`、`--radius-pill`，圓鈕 `16px`、與軌道相距 `2px`。以 `--duration-panel` 淡入。
- **狀態**：開啟（軌道 `--color-primary`、圓鈕 `--color-on-primary`、圓鈕在右）、關閉（軌道 `--color-border-control`、圓鈕 `--color-surface`、圓鈕在左）、切換（圓鈕以 `--duration-feedback` 移動）、鍵盤焦點（開關外 `2px` 的 `--color-primary` 外框，位移 `2px`）。

### 插件字幕

- **外觀**：`--color-caption-scrim` 底、`--radius-caption` 圓角、上下 `--space-2` 左右 `--space-3` 內距；原文 `--text-caption-original`、`--color-caption-text`，翻譯在下方相隔 `--space-2`，`--text-caption-translation`、`--color-caption-translation`；文字置中。
- **狀態**：一般（一條顯示句，最多兩行原文；整句翻譯從這句的第一條顯示句出現時顯示，維持到這句的最後一條結束）、只顯示原文（「顯示字幕翻譯」關閉時不畫翻譯列，翻譯相關的提示也不顯示，字幕框只包住原文）、標色（單字改為 `--color-caption-memorizing` 或 `--color-caption-mastered` 文字色；片語加 `2px` 底線，底線色依狀態，位移 `4px`，單字與片語重疊時兩者同時顯示）、滑鼠移入（字幕底不變，只出現文字游標，停留不到 0.3 秒不加底色）、選取中（停留或點選的詞，或按下左鍵後從起點到目前經過的詞，以 `oklch(0.90 0.03 85 / 0.20)` 底色即時顯示（`0.20` 讓標色字疊在選取底上仍達 4.5:1），放開後保留到解釋面板關閉）、翻譯尚未準備好或失敗（翻譯列改為提示文字，同一顏色）。

### 插件提示

- **外觀**：播放器左上角，`--color-surface` 底、`--radius-surface` 圓角、`--space-3` 內距、最寬 `320px`；標題 `--text-panel-label` 石墨色，說明 `--text-panel-body` 鉛筆色。
- **狀態**：資訊（左側 `3px` 的 `--color-primary` 邊條）、錯誤（左側 `3px` 的 `--color-danger` 邊條，標題用 `--color-danger`）。

### 插件解釋面板

- **外觀**：滑鼠停在一個詞上 0.3 秒、點選一個詞或拖曳選取片語後出現在整個字幕框的上方，面板下緣貼著字幕框的上緣，不蓋住任何一行字幕，水平置中於選取範圍，靠近播放器邊緣時往內移到距播放器左右邊緣各 `8px` 內；最大高度為字幕框上緣到播放器上緣減 `8px`，超過時詞條固定在頂端、操作列固定在底部，只捲動中間的原句與解釋，播放器較小時不必捲動就按得到加入按鈕；寬 `--panel-width`，`--color-surface` 底、頂端是標籤條紋、`--radius-surface` 圓角、`--shadow-panel`、`--space-4` 內距；由上而下是詞條（`--text-panel-term`，原形以鉛筆色的「原形：行く」標在下方）、原句、解釋各段（以 `--color-line` 虛線分隔）、操作列（只有「記憶中」「已熟練」兩個次要按鈕，旁邊以 `--text-panel-body`、鉛筆色寫出將存的翻譯，沒有翻譯時留白）；右上角是 20px 的關閉圖示按鈕。面板開啟時滑鼠停在另一個詞上 0.3 秒，就直接換成該詞的內容，不重播淡入；滑鼠同時離開選取內容與面板 0.3 秒後直接關閉，不加淡出。
- **狀態**：辭典解釋、機器翻譯（段落標題後方加「機器翻譯，僅供參考」，`--text-panel-label`、鉛筆色）、AI 載入中（段落顯示「AI 解釋中…」與停用的按鈕）、錯誤（標題用 `--color-danger`，旁邊是「重試」次要按鈕）、已在單字庫（詞條下方顯示狀態標記；操作列中與目前狀態相同的按鈕以 `aria-pressed="true"` 呈現 `--color-primary` 底、`--color-on-primary` 字並停用，另一個按鈕維持次要按鈕，按下即切換）、不能加入（操作列改為一行鉛筆色的原因說明）。

### 按鈕

- **外觀**：高 `--control-height`、`--radius-control` 圓角、左右 `--space-3` 內距、`--text-label`。主要按鈕像錄音機的按鍵，`--color-primary` 底、`--color-on-primary` 字；次要按鈕為透明底、`1px` 的 `--color-border-control` 邊框、石墨色字；危險按鈕為 `--color-danger` 底、`--color-on-primary` 字，只用於「確認刪除」；列表中的「刪除」是 `--color-danger` 字的次要按鈕。
- **狀態**：一般、滑鼠移入（主要按鈕底色為 `color-mix(in oklch, var(--color-primary), var(--color-paper) 15%)`，次要按鈕底色為 `--color-paper`）、按下、停用（不透明度 0.5，游標為 `not-allowed`）、等待中（停用，文字依介面文件換成等待中的說法）、鍵盤焦點（`2px` 的 `--color-primary` 外框，位移 `2px`）。

### 分段按鈕

- **外觀**：首頁學習時間卡片中「每天」「每週」「每月」這類互斥的選項，以相連的次要按鈕呈現，相鄰邊框重疊，只有兩端有 `--radius-control` 圓角。
- **狀態**：一般、選取中（`aria-pressed="true"`，`--color-primary` 底、`--color-on-primary` 字）、滑鼠移入、鍵盤焦點。

### 圖示按鈕

- **外觀**：只有一個 Lucide 圖示、沒有文字的按鈕，必須有 `aria-label`。網站的「上一個期間」「下一個期間」為 `--control-height` 見方的次要按鈕、20px 圖示；插件的關閉按鈕為 `32px` 見方、透明底、`--color-ink-muted` 圖示，滑鼠移入時底色為 `--color-paper`、圖示為石墨色。
- **狀態**：一般、滑鼠移入、停用、鍵盤焦點。

### 字幕中的按鈕

- **外觀**：字幕框內的操作（例如「開啟設定」），高 `28px`、透明底、`1px` 的 `--color-caption-translation` 邊框、`--color-caption-text` 字、`--radius-control` 圓角、`--text-panel-label`。
- **狀態**：一般、鍵盤焦點（`2px` 的 `--color-caption-text` 外框，位移 `2px`）。

### 輸入框與選單

- **外觀**：高 `--control-height`、`--color-surface` 底、`1px` 的 `--color-border-control` 邊框、`--radius-control` 圓角、`--text-body`；選單用原生 `<select>`。
- **狀態**：一般、焦點（邊框改為 `--color-primary`，加 `2px` 外框）、錯誤（邊框改為 `--color-danger`，下方以 `--color-danger` 的 `--text-label` 寫出錯誤標題）、停用。

### 網站導覽

- **外觀**：每一頁左側固定的選單，寬 `--sidebar-width`、高度為整個視窗，`--color-paper` 底、右邊一條 `1px` 的 `--color-line`，上下 `--space-6`、左右 `--space-4` 內距；頂端是「LinguaFlow」文字（`--text-section`），下方相隔 `--space-6` 由上而下是「首頁」「單字庫」「設定」三個連結，每個高 `--control-height`、左右 `--space-3` 內距、`--radius-control` 圓角、`--text-label`，彼此相隔 `--space-1`；以 `<nav aria-label="主要導覽">` 包住，目前頁加 `aria-current="page"`。內容區在選單右側的空間中，最寬 `--page-max`、置中。`720px` 以下改為內容上方的一列：左側是「LinguaFlow」，右側是三個連結，底下一條 `1px` 的 `--color-line`，內容排在它下方。
- **狀態**：一般（石墨色字、透明底）、目前頁（`--color-primary` 底、`--color-on-primary` 字，像按下的錄音機按鍵）、滑鼠移入（非目前頁時底色為 `--color-surface`）、鍵盤焦點（`2px` 的 `--color-primary` 外框，位移 `2px`）。

### 頁首

- **外觀**：網站內容區頂端，左側是頁面標題（`--text-page-title`）與下方相隔 `--space-1` 的一行鉛筆色副標（`--text-body`），右側是學習語言標籤：「學習語言：英文」（`--text-label`、石墨色），`1px` 的 `--color-line` 邊框、`--radius-control` 圓角、上下 `--space-1` 左右 `--space-2` 內距；頁首與內容相隔 `--space-8`。`720px` 以下學習語言標籤排到標題下方。
- **狀態**：一般、尚未選擇學習語言（標籤文字改為「尚未選擇學習語言」，鉛筆色）。

### 狀態標記

- **外觀**：狀態文字「記憶中」或「已熟練」（`--text-label`），文字色為 `--color-memorizing` 或 `--color-mastered`，下方相隔 `--space-1` 一條同色的 `2px` 底線，像在標籤上手寫劃線；不加底色與外框。
- **狀態**：一般、剛切換（文字與底線以 `--duration-mark` 轉成新狀態的顏色）。

### 單字庫列表項目

- **外觀**：不包卡片，項目直接排在頂端有標籤條紋的 `--color-surface` 區塊中，以 `1px` 的 `--color-line` 虛線分隔，上下 `--space-4` 內距。寬度 `960px` 以上時每筆排成四欄：原文（單字或片語，`--text-section`，打字機字）、翻譯（`--text-body`，石墨色；沒有翻譯時依介面文件顯示）、狀態標記、例句（只有原文，`--text-body`，石墨色，每句一行，依加入順序由舊到新）；四欄的欄名「原文」「翻譯」「狀態」「例句」列在列表頂端（`--text-label`，鉛筆色），下方一條 `1px` 的 `--color-line`；「切換為{另一種狀態}」「查看解釋」「刪除」排在例句欄下方。`960px` 以下改為上下排：第一行是原文、翻譯與狀態標記，例句與操作在下方。
- **狀態**：一般、修改翻譯中（翻譯欄仍顯示目前的翻譯，下方出現輸入框與「儲存」「取消」）、翻譯有誤（輸入框的錯誤狀態，例如「翻譯不能是空白」）、失敗（該筆下方以 `--color-danger` 顯示失敗標題與「重試」）。

### 確認視窗

- **外觀**：置中，最寬 `420px`，`--color-surface` 底、頂端是標籤條紋、`--radius-surface` 圓角、`--shadow-panel`、`--space-6` 內距；背後蓋上 `oklch(0.18 0.005 260 / 0.45)`；標題 `--text-section`，說明 `--text-body`，按鈕靠右，依序是「取消」（次要）、「確認刪除」（危險）。
- **狀態**：一般、等待中、失敗（說明下方以 `--color-danger` 顯示「刪除失敗」，「確認刪除」換成「重試刪除」）。

### 統計卡片

- **外觀**：首頁的「學習時間」與「詞彙量」兩張卡片，寬度 `960px` 以上時兩欄並排、相隔 `--space-6`，以下時上下排；每張是 `--color-surface` 底、頂端是標籤條紋、`--radius-surface` 圓角、`--space-6` 內距，不加陰影與外框，學習語言只寫在頁首、卡片內不重複。卡片標題 `--text-section`，下方相隔 `--space-4` 是內容：學習時間卡片由上而下是「總學習時數」一列（標籤以 `--text-label`、鉛筆色，數值以 `--text-stat`、`tabular-nums`、石墨色，不放計數器窗，下方相隔 `--space-4` 是一條 `--color-line` 虛線）、分段按鈕、上一個與下一個期間的圖示按鈕夾著期間文字（`--text-label`）、計數器；詞彙量卡片是總數（`--text-stat`、`tabular-nums`，不放計數器窗），下方依序是「記憶中」「已熟練」各一行，以狀態標記寫出狀態，後面是數字（`--text-label`、`tabular-nums`）。
- **狀態**：一般、載入中（卡片內容區顯示鉛筆色的「載入中…」）、尚未選擇學習語言（卡片內容改為「請先選擇學習語言」與「到設定頁」次要按鈕）、錯誤（卡片內容改為 `--color-danger` 標題、鉛筆色說明與「重試」次要按鈕，另一張卡片與側邊選單不受影響）。

### 分頁標籤

- **外觀**：單字庫列表區塊上方、篩選列下方一列「單字」「片語」兩個標籤，以 `role="tablist"`、`role="tab"` 與 `aria-selected` 標示；每個標籤高 `--control-height`、左右 `--space-3` 內距、透明底、`--text-label`，標籤名稱後相隔 `--space-1` 是符合目前條件的筆數（`tabular-nums`）；整列底下一條 `1px` 的 `--color-line`。
- **狀態**：一般（鉛筆色）、選取中（石墨色字，下方 `2px` 的 `--color-primary` 底線蓋住整列的分隔線）、滑鼠移入（石墨色字）、鍵盤焦點（`2px` 的 `--color-primary` 外框，位移 `2px`；左右方向鍵在兩個標籤間移動）。

### 分頁

- **外觀**：列表下方一列，依序是「上一頁」次要按鈕、頁次文字（`--text-label`、鉛筆色、`tabular-nums`）、「下一頁」次要按鈕與頁次選單；文案依介面文件。
- **狀態**：一般、第一頁或最後一頁時對應按鈕停用。

### 計數器

- **外觀**：首頁學習時間卡片中當前學習語言的時間像隨身聽的計數器：數字（`--text-stat`、`tabular-nums`、`--color-counter-digit`）放在 `--color-counter-bg` 的小窗裡，小窗左右 `--space-3`、上下 `--space-1` 內距、`--radius-surface` 圓角；單位「分鐘」等文字留在小窗外，用 `--text-label`；顯示的文字依介面文件，不補零。
- **狀態**：一般、沒有紀錄（小窗顯示 `0`，旁邊依介面文件寫出沒有紀錄的說明）。

### 載入、空狀態與錯誤

- **外觀**：佔住內容區，置中一段文字：載入中為鉛筆色的「載入中…」；空狀態為石墨色標題加鉛筆色說明與下一步的按鈕；錯誤為 `--color-danger` 標題、鉛筆色說明與「重試」次要按鈕。

## 要做與不要做

- 要：按鍵黑只用在操作與目前位置；橘與綠只用在單字狀態；條紋的橘紅與黃只用在標籤條紋。這些顏色都不用於其他裝飾。
- 要：網站中的狀態一律同時寫出狀態文字，不只靠顏色。
- 要：打字機字只用在標題、標籤、單字與數字；字幕、例句、解釋與說明用黑體。
- 要：插件的字級用 `px` 與 `cqi`，不用 `rem`。
- 不要：在字幕上加動畫、陰影、外框或標籤條紋，字幕的位置與大小由介面文件固定。
- 不要：用鼓勵性的裝飾，例如連續天數、徽章、進度環或彩帶；計數器只顯示時間，不做跳動或達標提示。
- 不要：把單字庫項目包成卡片，或在列表區塊外再加一層外框。
- 不要：加錄音帶的齒輪、轉盤、磁帶紋理或懷舊雜訊；錄音帶的感覺只來自標籤紙、條紋、打字機字與計數器。
