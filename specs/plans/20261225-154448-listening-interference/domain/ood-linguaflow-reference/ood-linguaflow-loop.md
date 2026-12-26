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
| R104 | 驗收 | 使用者指出聽力干擾是下拉選項，同一時間只有一種生效，主圖卻有兩種同時作用的選項 | `ListeningInterference` 刪除 `BLUR_AND_NOISE`；`hasBlur`、`hasNoise` 只看一個值；附註拿掉同時作用、互不影響與各自顯示訊息 | S235、S236；S233、S234 已刪除 |

## 沒修好的問題

| 問題 | 在哪裡 | 試過什麼 |
|---|---|---|
| `check_forces.py` 有 1 項沒過：第 5 輪的 v3 比前一輪的 v8 舊、第 7 輪的 v3 比前一輪的 v4 舊。每個 plan 的快照都從 v1 重新起算，紀錄卻接續前一個 plan 的輪次；不影響設計 | `ood-linguaflow-forces.md` 第 5、7 輪 | 沒有改：第 5 輪是前一個 plan 寫的，較早的節不得改寫；第 7 輪看的確實是這個 plan 的 v3 |

## 預設表

| Q# | 發現於 | 原文 | 狀態 | 預設 | 另一個答案會改什麼 | 回到哪一步 |
|---|---|---|---|---|---|---|
