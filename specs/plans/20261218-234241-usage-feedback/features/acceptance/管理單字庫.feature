Feature: 管理單字庫

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    Given 系統處於 "已有單字"

  Rule: 單字庫必須以單字與片語兩個分頁切換，篩選條件必須在兩個分頁共用

    # 涵蓋：US8、FR-019、FR-020
    Example: AC-09 開啟單字庫後切到片語分頁並篩選記憶中，再切回單字分頁
      When 開啟網站的單字庫
      Then 單字庫目前的分頁為 "單字"
      And 單字庫的分頁標籤顯示下列筆數：
        | 分頁 | 筆數 |
        | 單字 | 2    |
        | 片語 | 1    |
      And 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                                 |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning.         |
        | home  | 家   | 已熟練 | So long story short, we stayed home. |
      When 切換到單字庫的 "片語" 分頁
      Then 單字庫列出下列項目：
        | 原文          | 翻譯         | 狀態   | 例句                 |
        | call it a day | 今天到此為止 | 記憶中 | Let's call it a day. |
      When 篩選狀態 "記憶中"
      And 切換到單字庫的 "單字" 分頁
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |
      And 單字庫的分頁標籤顯示下列筆數：
        | 分頁 | 筆數 |
        | 單字 | 1    |
        | 片語 | 1    |

  Rule: 分頁沒有內容時必須顯示該分頁的空狀態

    # 涵蓋：US8、FR-020
    Example: AC-10 搜尋 day 後在片語分頁刪除 call it a day，再清除搜尋條件
      When 開啟網站的單字庫
      And 搜尋 "day"
      Then 單字庫顯示 "沒有符合的單字" 與清除條件的操作
      And 單字庫的分頁標籤顯示下列筆數：
        | 分頁 | 筆數 |
        | 單字 | 0    |
        | 片語 | 1    |
      When 切換到單字庫的 "片語" 分頁
      And 刪除單字庫項目 "call it a day"
      And 確認刪除
      And 清除單字庫的搜尋條件
      Then 單字庫顯示 "在字幕上拖曳選取相連的詞，就能加入片語"

  Rule: 片語分頁沒有符合條件的內容時，必須提示沒有符合的片語

    # 開發發現：dsl-refine；`specs/plans/20261218-234241-usage-feedback/ui/ui-contract.md` 的 UI-06「沒有符合」在片語分頁顯示「沒有符合的片語」，`spec.md` 的 FR-020 沒有寫片語分頁沒有符合時的文字，20261125-220826/FR-045 寫篩選或搜尋沒有結果時必須顯示「沒有符合的單字」，兩者矛盾
    @開發發現
    Example: AC-18 在片語分頁搜尋 apple
      When 開啟網站的單字庫
      And 切換到單字庫的 "片語" 分頁
      And 搜尋 "apple"
      Then 單字庫顯示 "沒有符合的片語" 與清除條件的操作
