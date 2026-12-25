# linguaflow 的 OOA＋OOD 流程紀錄

- 主題：linguaflow
- 需求：需求.md
- 驗收：../features/acceptance/
- 主圖：ood-linguaflow.puml
- OOA：ooa-linguaflow.md
- 狀態：結束，最終版 v5

## 直接修

| R# | 發現於 | 問題 | 怎麼修 | 依據 |
|---|---|---|---|---|
| R88 | 驗收 | `BackgroundNoise.refresh` 的附註只寫「影片正在播放、不是廣告」，漏了緩衝與播放結束（AC-04）；`Playback` 也沒有查詢能分辨緩衝 | `refresh` 的附註列出暫停（含滑鼠移到字幕上的暫停）、播放結束、緩衝、播放廣告都不算正在播放，要 `stop()`，恢復時再次 `play()`；`Playback` 新增 `isBuffering()`。不把 `isPlaying` 改成緩衝時為否：現有的實作是影片沒有暫停就為是，改了之後緩衝中滑鼠移入字幕不會暫停，`HoverPause` 的行為會變；`StudyTimer.count` 的附註已自行排除緩衝。`isPlaying` 的附註只寫明這個既有的答案，同時更正精煉紀錄的推論前提 | S193、AC-04 |
| R89 | 驗收 | `BackgroundNoise.play` 的附註沒有寫何時記下 `playingType`；失敗時也記下的話，重試會走到「已在播放選定的種類」，只改變大小，不會再次播放（AC-06） | `play` 的附註寫明播放成功才記 `playingType`，失敗時不記，之後的 `retry()` 與 `refresh()` 會再次 `noiseOutput.play()` | S199、AC-06 |
| R90 | 使用者 | `PluginDisplaySettings.setNoiseVolume` 的附註寫「不在 0%～100% → 不接受，維持原狀」；使用者改為只用拖曳調整，選不到範圍以外的值（AC-07） | 附註改為以拖曳調整、每次最少 1%，拖到底時停在 0% 或 100%；類別、操作與關係都不變 | S192、AC-07 |
| R91 | 合併 main | 跟讀與快速切換都用 A、S、D，合併時手動加上抽象 `ShadowingSwitch`，由 `QuickSwitch` 問跟讀是否開啟；沒有經過正式分析 | 已刪掉：R93 把兩邊的按鍵合成 `PluginUi.pressKey`，再由 C12 的按鍵模式分辨，`ShadowingSwitch`、`QuickSwitch ..> ShadowingSwitch` 與 `ShadowingSwitch <\|.. Shadowing` 都從主圖刪掉 | S222、R93、C12 |

## 沒修好的問題

| 問題 | 在哪裡 | 試過什麼 |
|---|---|---|

## 預設表

| Q# | 發現於 | 原文 | 狀態 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|
| Q1 | OOA | S192 | 已解決 | 噪音音量只用拖曳調整，拖到底時停在 0% 或 100%（使用者改寫先前「不接受、維持原狀」的答案，2026-12-23，AC-07，R90） | — | — |
| Q2 | OOA | S199 | 已解決 | 影片沒有在播放時按「重試」不播放噪音，訊息與「重試」維持顯示，影片恢復播放時再次播放（使用者回答照預設，2026-12-23，AC-08） | — | — |
| Q3 | Ⓑ | S193、S199 | 已解決 | 「無法播放背景噪音」顯示著時關閉背景噪音或插件開關，移除訊息，再次開啟後重新播放（使用者回答照預設，2026-12-23，AC-09，R87） | — | — |
| Q4 | OOA | S222 | 預設 | 跟讀開啟但暫停作用時（例如字幕被換成不是學習語言的語言），按 A、S、D 維持停用，不恢復成快速切換（還沒有問過使用者） | 恢復快速切換時，`PluginUi.showShadowingSuspended` 也更換成 `QuickSwitchKeyMode`，`Shadowing.resume` 要多傳達一次恢復作用，再換回 `ShadowingKeyMode`；類別與 C12 都不變 | OOA |
