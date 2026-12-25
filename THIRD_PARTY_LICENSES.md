# 第三方資料的來源與授權

LinguaFlow 的辭典資料在本機以匯入命令寫入資料庫（`--import-dictionary=<語言> --source=<檔案>`），辭典檔本身不納入版控，使用前請自行下載。

| 語言 | 資料                                                          | 來源                                                                               | 授權         | 使用的內容                                                                       |
| ---- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------- |
| 英文 | ECDICT `ecdict.csv`                                           | https://github.com/skywind3000/ECDICT                                              | MIT License  | 單字、音標、中文解釋、詞形變化；中文解釋以 opencc4j 轉成臺灣繁體                 |
| 日文 | kaikki.org 中文維基詞典擷取檔 `raw-wiktextract-data.jsonl.gz` | https://kaikki.org/zhwiktionary/rawdata.html（內容來自 https://zh.wiktionary.org） | CC BY-SA 4.0 | `lang_code` 為 `ja` 的詞條的詞性、解釋、讀音與轉址；解釋以 opencc4j 轉成臺灣繁體 |

依 CC BY-SA 4.0，日文辭典的解釋經過繁體轉換與截取後仍以相同授權提供，出處為中文維基詞典的貢獻者。

## 字型

網站與插件隨產品提供的字型，由下列 npm 套件在建置時打包，執行時不向外部字型服務請求。兩套字型的授權為 SIL Open Font License 1.1（OFL-1.1），可自由使用、散布與隨產品打包，但字型本身不得單獨販售。

| 字型          | 套件                        | 版本  | 來源                                                    | 授權    | 使用的內容                                           |
| ------------- | --------------------------- | ----- | ------------------------------------------------------- | ------- | ---------------------------------------------------- |
| Courier Prime | `@fontsource/courier-prime` | 5.3.1 | https://www.npmjs.com/package/@fontsource/courier-prime | OFL-1.1 | 標題與標籤；字重 400、700；`latin`、`latin-ext` 子集 |
| Source Sans 3 | `@fontsource/source-sans-3` | 5.3.2 | https://www.npmjs.com/package/@fontsource/source-sans-3 | OFL-1.1 | 內文；字重 400、600、700；`latin`、`latin-ext` 子集  |

## 函式庫

跟讀比對時，插件以 to-words 把阿拉伯數字寫成學習語言的文字寫法（20261221-205519/R-04）。介面文字以 ICU MessageFormat 撰寫，插件與網站以 intl-messageformat 套用，服務匯入翻譯檔時以 ICU4J 檢查（20261225-153802/R-01）。

| 函式庫             | 版本   | 來源                                   | 授權         | 使用的內容                     |
| ------------------ | ------ | -------------------------------------- | ------------ | ------------------------------ |
| to-words           | 7.7.x  | https://github.com/mastermunj/to-words | MIT          | 各語言的數字文字寫法           |
| intl-messageformat | 13.0.x | https://github.com/formatjs/formatjs   | BSD-3-Clause | 套用介面文字的變動內容與單複數 |
| ICU4J              | 79.1   | https://github.com/unicode-org/icu     | Unicode-3.0  | 解析介面文字的格式與變動內容   |

## 背景噪音

插件隨產品提供四種背景噪音的音檔（`apps/extension/src/adapter/noise/audio/`），執行時不向外部網站下載。製作步驟在 `apps/extension/tools/noise/build.mjs`，原始檔的 SHA-256 與選用片段在 `apps/extension/tools/noise/sources.json`。CC0 1.0 的授權內容見 https://creativecommons.org/publicdomain/zero/1.0/ 。

| 噪音       | 原始作品                            | 作者       | 來源                                                   | 授權     | 改作內容                                                                  |
| ---------- | ----------------------------------- | ---------- | ------------------------------------------------------ | -------- | ------------------------------------------------------------------------- |
| 白噪音     | 無（以 FFmpeg 的 `anoisesrc` 產生） | LinguaFlow | —                                                      | 自行產生 | 產生 60 秒，調整響度，編成 Opus                                           |
| 咖啡廳人聲 | 0105coffeehouse.wav                 | moxobna    | https://freesound.org/people/moxobna/sounds/46310/     | CC0 1.0  | 取 62 秒、轉成單聲道、頭尾交叉淡化成 60 秒、調整響度並限制峰值、編成 Opus |
| 街道       | High Street Evening Traffic         | Colonnades | https://freesound.org/people/Colonnades/sounds/805343/ | CC0 1.0  | 取 62 秒、轉成單聲道、頭尾交叉淡化成 60 秒、調整響度並限制峰值、編成 Opus |
| 雨聲       | steady night rain                   | chromakei  | https://freesound.org/people/chromakei/sounds/547892/  | CC0 1.0  | 取 62 秒、轉成單聲道、頭尾交叉淡化成 60 秒、調整響度並限制峰值、編成 Opus |
