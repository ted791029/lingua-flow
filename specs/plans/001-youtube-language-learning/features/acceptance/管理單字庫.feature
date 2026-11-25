Feature: 管理單字庫

  Background:
    # 預設值：母語是繁體中文，學習語言是英文與日文，沒有學習紀錄，插件開關已打開
    # 預設值：單字庫有英文 "apple"（記憶中）、英文 "home"（已熟練）、英文片語 "call it a day"（記憶中）、日文 "行きました"（記憶中）；"call it a day" 比 "apple" 早加入
    # 預設值：影片 "Morning Talk" 的 YouTube 字幕已打開並選擇英文，其中一句是 "I ate an apple this morning."
    Given 系統處於 "已有單字"

  Rule: 篩選與搜尋必須能找到單字，狀態的更改必須反映到字幕

    # 涵蓋：US5、FR-035、FR-039、FR-040、FR-041、FR-058
    Example: AC-13 篩選英文與記憶中並搜尋 app，把 apple 改為已熟練後回到影片
      When 開啟網站的單字庫
      And 篩選語言 "英文"
      And 篩選狀態 "記憶中"
      Then 單字庫列出下列項目：
        | 單字或片語    | 語言 | 狀態   |
        | apple         | 英文 | 記憶中 |
        | call it a day | 英文 | 記憶中 |
      When 搜尋 "app"
      Then 單字庫列出下列項目：
        | 單字或片語 | 語言 | 狀態   |
        | apple      | 英文 | 記憶中 |
      When 在單字庫把 "apple" 切換為 "已熟練"
      Then 單字庫列出下列項目：
        | 單字或片語 | 語言 | 狀態   |
        | apple      | 英文 | 已熟練 |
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
        | 單字或片語 | 語言 | 狀態   |
        | apple      | 英文 | 記憶中 |
      When 刪除單字庫項目 "apple"
      And 確認刪除
      Then 單字庫顯示 "沒有符合的單字"
      When 開啟影片 "Morning Talk"
      And 影片播放到句子 "I ate an apple this morning."
      Then 插件字幕沒有標示 "apple"

  Rule: 例句的翻譯必須能修改，解釋必須能在單字庫查看

    # 涵蓋：US5、FR-043、FR-044
    Example: AC-15 修改 apple 例句的翻譯後，查看 apple 的解釋並依例句請 AI 解釋
      # 預設值："apple" 有一句例句 "I ate an apple this morning."，翻譯是「我今天早上吃了一顆蘋果。」，標示為機器翻譯
      When 開啟網站的單字庫
      And 把 "apple" 的例句 "I ate an apple this morning." 的翻譯改為 "今早我吃了一顆蘋果。"
      Then 單字庫項目 "apple" 有下列例句：
        | 原文                         | 翻譯                 | 標示 |
        | I ate an apple this morning. | 今早我吃了一顆蘋果。 |      |
      When 在單字庫查看 "apple" 的解釋
      Then 單字庫顯示辭典解釋 "蘋果"
      When 在單字庫依例句 "I ate an apple this morning." 請 AI 解釋
      Then 單字庫顯示 AI 依例句寫的 "繁體中文" 解釋
