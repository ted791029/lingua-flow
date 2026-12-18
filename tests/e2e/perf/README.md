# 效能與準確度量測

在假 YouTube 頁面與插件測試版（假時鐘、假媒體取樣）上量測 SC 的門檻（R-17）。

執行：`npx playwright test -c tests/e2e/playwright.perf.config.ts`（在根目錄；與驗收 feature 共用全域設定，不產生 BDD 測試）。

## 結果（2026-12-18，本機 Chromium headless）

| 項目                                    | 對照    | 門檻       | 量到                                     | 腳本                        |
| --------------------------------------- | ------- | ---------- | ---------------------------------------- | --------------------------- |
| 翻譯與原文出現的時間差（20 次，p95）    | SC-001  | 200 毫秒內 | 0 毫秒                                   | `subtitleTiming.spec.ts`    |
| 跳轉後翻譯出現（20 次，最長）           | SC-002  | 1 秒內     | 18 毫秒                                  | `subtitleTiming.spec.ts`    |
| 滑鼠移入字幕到影片暫停（15 次，p95）    | SC-003  | 200 毫秒內 | 9 毫秒                                   | `hoverPause.spec.ts`        |
| 滑鼠移開到影片繼續（15 次，p95）        | SC-003  | 200 毫秒內 | 12 毫秒                                  | `hoverPause.spec.ts`        |
| 點選單字到辭典解釋顯示（15 次，p95）    | SC-004  | 1 秒內     | 87 毫秒                                  | `dictionaryLookup.spec.ts`  |
| 加入單字到標色更新                      | SC-005  | 1 秒內     | 224 毫秒                                 | `highlightUpdate.spec.ts`   |
| 切換狀態到標色更新                      | SC-005  | 1 秒內     | 81 毫秒                                  | `highlightUpdate.spec.ts`   |
| 連續播放 10 分鐘的計時誤差              | SC-007  | 2 秒內     | 約 0.7 秒                                | `studyTimeAccuracy.spec.ts` |
| 播放中強制關閉瀏覽器後遺失的時間        | SC-008  | 10 秒內    | 1 秒，補送重複計入 0 次                  | `studyTimeAccuracy.spec.ts` |
| 服務恢復連線後 1 分鐘內看得到計入的時間 | NFR-017 | 1 分鐘內   | 恢復後 1 分鐘（插件時鐘）已計入 300.5 秒 | `studyTimeAccuracy.spec.ts` |

## 量測方式與限制

- 時間在頁面內以 `performance.now()` 加每個畫面更新檢查一次量得，解析度約 16 毫秒。
- 學習時間以插件測試版的假時鐘每次推進 1 秒、影片位置每秒前進 1 秒，不等真實時間；誤差來自取樣與暫存的間隔。
- 強制關閉以關閉瀏覽器情境、保留使用者資料夾後重新開啟模擬；暫存的紀錄寫在 `chrome.storage.local`，重新開啟後載入影片頁時補送。
- 劇院與全螢幕模式在假 YouTube 頁面無法重現，不在量測範圍。
