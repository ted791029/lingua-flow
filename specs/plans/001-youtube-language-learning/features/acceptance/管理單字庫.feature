Feature: 管理單字庫

  Background:
    # 預設值：母語是繁體中文，當前學習語言是英文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "home"（已熟練，翻譯「家」，例句 "So long story short, we stayed home."）、英文片語 "call it a day"（記憶中，翻譯「今天到此為止」，例句 "Let's call it a day."）、英文 "apple"（記憶中，翻譯「蘋果」，例句 "I ate an apple this morning."）、日文 "行きました"（記憶中，翻譯「去」，例句 "映画を見に行きました。"）；英文依 "home"、"call it a day"、"apple" 的順序加入
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    Given 系統處於 "已有單字"

  Rule: 篩選與搜尋必須能找到單字，狀態的更改必須反映到字幕

    # 涵蓋：US5、FR-035、FR-039、FR-040、FR-041、FR-058
    Example: AC-13 篩選記憶中並搜尋 app，把 apple 改為已熟練後回到影片
      When 開啟網站的單字庫
      And 篩選狀態 "記憶中"
      Then 單字庫列出下列項目：
        | 原文          | 翻譯         | 狀態   | 例句                         |
        | apple         | 蘋果         | 記憶中 | I ate an apple this morning. |
        | call it a day | 今天到此為止 | 記憶中 | Let's call it a day.         |
      When 搜尋 "app"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |
      When 在單字庫把 "apple" 切換為 "已熟練"
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 已熟練 | I ate an apple this morning. |
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕標示下列內容：
        | 文字  | 狀態   |
        | apple | 已熟練 |

  Rule: 刪除單字必須先確認，刪除後字幕不能再標色

    # 涵蓋：US5、FR-035、FR-042、FR-045
    Example: AC-14 刪除 apple 時先取消，再次刪除並確認後回到影片
      When 開啟網站的單字庫
      And 搜尋 "apple"
      And 刪除單字庫項目 "apple"
      And 取消刪除
      Then 單字庫列出下列項目：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |
      When 刪除單字庫項目 "apple"
      And 確認刪除
      Then 單字庫顯示 "沒有符合的單字"
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕沒有標示 "apple"

  Rule: 單字的翻譯必須能修改，解釋必須能在單字庫查看

    # 涵蓋：US5、FR-043、FR-044
    Example: AC-15 把 apple 的翻譯改為蘋果；蘋果樹後，查看 apple 的解釋並依例句請 AI 解釋
      When 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 "蘋果；蘋果樹"
      Then 單字庫項目 "apple" 顯示下列內容：
        | 原文  | 翻譯         | 狀態   | 例句                         |
        | apple | 蘋果；蘋果樹 | 記憶中 | I ate an apple this morning. |
      When 在單字庫查看 "apple" 的解釋
      Then 單字庫顯示辭典解釋 "蘋果"
      When 在單字庫依例句 "I ate an apple this morning." 請 AI 解釋
      Then 單字庫顯示 AI 依例句寫的 "繁體中文" 解釋

  Rule: 單字的翻譯不能改成空白

    # 開發發現：ui-ux-plan；`spec.md` 的 FR-043 只寫能修改例句的翻譯，沒有寫改成空白時的結果；使用者改為修改單字的翻譯，表格改為 4 欄
    @開發發現
    Example: AC-21 把 apple 的翻譯改成空白
      When 開啟網站的單字庫
      And 把 "apple" 的翻譯改為 ""
      Then 單字庫顯示 "翻譯不能是空白"
      And 單字庫項目 "apple" 顯示下列內容：
        | 原文  | 翻譯 | 狀態   | 例句                         |
        | apple | 蘋果 | 記憶中 | I ate an apple this morning. |

  Rule: 修改單字的翻譯不能改變單字庫的排列順序

    # 開發發現：api-plan；`spec.md` 的 FR-039 只寫最近加入或更新的排在最前面，沒有寫修改翻譯（FR-043）算不算更新；使用者改為修改單字的翻譯、拿掉篩選語言，表格改為 4 欄，修改翻譯不算更新
    @開發發現
    Example: AC-24 修改較早加入的 call it a day 的翻譯後，篩選記憶中
      When 開啟網站的單字庫
      And 把 "call it a day" 的翻譯改為 "今天就做到這裡吧"
      And 篩選狀態 "記憶中"
      Then 單字庫列出下列項目：
        | 原文          | 翻譯             | 狀態   | 例句                         |
        | apple         | 蘋果             | 記憶中 | I ate an apple this morning. |
        | call it a day | 今天就做到這裡吧 | 記憶中 | Let's call it a day.         |
