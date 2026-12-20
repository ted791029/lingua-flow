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
